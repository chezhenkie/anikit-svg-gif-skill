//! Reading a file back: frame count, summed delay and size.
//!
//! This is the check that makes a printed path trustworthy. It parses the file
//! we wrote and refuses a mismatch, so a truncated or over-long write is caught
//! before the temp file replaces the target. The parse streams: image data is
//! skipped in small reads, so memory does not follow the file size.

use std::fs::File;
use std::io::{BufReader, Cursor, ErrorKind, Read, Seek, SeekFrom};
use std::path::Path;

use crate::apng::crc32_update;
use crate::{Error, Result};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OutputInfo {
    pub frames: u32,
    pub total_ms: u32,
    pub width: u32,
    pub height: u32,
}

/// Read a GIF back.
pub fn inspect_file(path: &Path) -> Result<OutputInfo> {
    let file = File::open(path)
        .map_err(|err| Error::io(format!("cannot open {}: {err}", path.display())))?;
    inspect_reader(&mut BufReader::new(file))
}

pub fn inspect(bytes: &[u8]) -> Result<OutputInfo> {
    inspect_reader(&mut Cursor::new(bytes))
}

fn inspect_reader<R: Read + Seek>(reader: &mut R) -> Result<OutputInfo> {
    let mut header = [0u8; 13];
    fill(
        reader,
        &mut header,
        "file is too short to be a GIF",
        "cannot read the output",
    )?;
    if &header[0..6] != b"GIF89a" && &header[0..6] != b"GIF87a" {
        return Err(Error::verify("missing GIF signature"));
    }
    let width = u16::from_le_bytes([header[6], header[7]]) as u32;
    let height = u16::from_le_bytes([header[8], header[9]]) as u32;
    let packed = header[10];
    if packed & 0x80 != 0 {
        let table = 1u64 << ((packed & 0x07) + 1);
        skip(reader, table * 3, "truncated colour table")?;
    }

    let mut frames = 0u32;
    let mut total_ms = 0u32;
    let mut delay_ms = 0u32;
    let mut trailer_seen = false;
    loop {
        let mut tag = [0u8; 1];
        match reader.read_exact(&mut tag) {
            Ok(()) => {}
            Err(err) if err.kind() == ErrorKind::UnexpectedEof => break,
            Err(err) => return Err(Error::io(format!("cannot read the output: {err}"))),
        }
        match tag[0] {
            0x3B => {
                trailer_seen = true;
                break;
            }
            0x21 => {
                let mut label = [0u8; 1];
                fill(
                    reader,
                    &mut label,
                    "truncated extension block",
                    "cannot read the output",
                )?;
                if label[0] == 0xF9 {
                    let mut control = [0u8; 5];
                    fill(
                        reader,
                        &mut control,
                        "truncated graphic control extension",
                        "cannot read the output",
                    )?;
                    if control[0] != 4 {
                        return Err(Error::verify("graphic control extension is not 4 bytes"));
                    }
                    delay_ms = u16::from_le_bytes([control[2], control[3]]) as u32 * 10;
                    let mut end = [0u8; 1];
                    fill(
                        reader,
                        &mut end,
                        "truncated graphic control extension",
                        "cannot read the output",
                    )?;
                    if end[0] != 0 {
                        return Err(Error::verify("graphic control extension is not terminated"));
                    }
                } else {
                    skip_sub_blocks(reader)?;
                }
            }
            0x2C => {
                let mut descriptor = [0u8; 9];
                fill(
                    reader,
                    &mut descriptor,
                    "truncated image descriptor",
                    "cannot read the output",
                )?;
                let local = descriptor[8];
                if local & 0x80 != 0 {
                    let table = 1u64 << ((local & 0x07) + 1);
                    skip(reader, table * 3, "truncated colour table")?;
                }
                let mut minimum = [0u8; 1];
                fill(
                    reader,
                    &mut minimum,
                    "truncated image data",
                    "cannot read the output",
                )?;
                skip_sub_blocks(reader)?;
                frames += 1;
                total_ms += delay_ms;
                delay_ms = 0;
            }
            other => {
                return Err(Error::verify(format!("unexpected block 0x{other:02X}")));
            }
        }
    }

    if !trailer_seen {
        return Err(Error::verify("GIF has no trailer"));
    }

    Ok(OutputInfo {
        frames,
        total_ms,
        width,
        height,
    })
}

fn skip_sub_blocks<R: Read + Seek>(reader: &mut R) -> Result<()> {
    loop {
        let mut size = [0u8; 1];
        fill(
            reader,
            &mut size,
            "truncated block",
            "cannot read the output",
        )?;
        if size[0] == 0 {
            return Ok(());
        }
        skip(reader, size[0] as u64, "truncated block")?;
    }
}

/// Read an APNG back: the animation control count, the frame control delays,
/// the header size, and every chunk checksum. Image data streams through the
/// checksum in small reads.
pub fn inspect_apng_file(path: &Path) -> Result<OutputInfo> {
    let file = File::open(path)
        .map_err(|err| Error::io(format!("cannot open {}: {err}", path.display())))?;
    inspect_apng_reader(&mut BufReader::new(file))
}

pub fn inspect_apng(bytes: &[u8]) -> Result<OutputInfo> {
    inspect_apng_reader(&mut Cursor::new(bytes))
}

fn inspect_apng_reader<R: Read + Seek>(reader: &mut R) -> Result<OutputInfo> {
    const SIGNATURE: [u8; 8] = [0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A];
    let mut signature = [0u8; 8];
    fill(
        reader,
        &mut signature,
        "missing PNG signature",
        "cannot read the output",
    )?;
    if signature != SIGNATURE {
        return Err(Error::verify("missing PNG signature"));
    }
    let mut width = 0u32;
    let mut height = 0u32;
    let mut header_seen = false;
    let mut control: Option<u32> = None;
    let mut frames = 0u32;
    let mut total_ms = 0u32;
    let mut frame_open = false;
    let mut frame_has_data = false;
    let mut end_seen = false;
    let mut sequence = 0u32;
    let mut buffer = [0u8; 8192];

    loop {
        let mut chunk = [0u8; 8];
        match reader.read_exact(&mut chunk) {
            Ok(()) => {}
            Err(err) if err.kind() == ErrorKind::UnexpectedEof => break,
            Err(err) => return Err(Error::io(format!("cannot read the output: {err}"))),
        }
        let length = u32::from_be_bytes([chunk[0], chunk[1], chunk[2], chunk[3]]) as u64;
        let kind: [u8; 4] = [chunk[4], chunk[5], chunk[6], chunk[7]];
        let mut crc = crc32_update(0xFFFF_FFFF, &kind);
        let keep = matches!(kind.as_slice(), b"IHDR" | b"acTL" | b"fcTL") && length <= 26;
        let mut payload = Vec::new();
        if keep {
            payload
                .try_reserve_exact(length as usize)
                .map_err(|_| Error::verify("PNG chunk is too large"))?;
        }
        let mut sequence_bytes = [0u8; 4];
        let mut sequence_filled = 0usize;
        let mut remaining = length;
        while remaining > 0 {
            let take = remaining.min(buffer.len() as u64) as usize;
            fill(
                reader,
                &mut buffer[..take],
                "truncated PNG chunk",
                "cannot read the output",
            )?;
            crc = crc32_update(crc, &buffer[..take]);
            if keep {
                payload.extend_from_slice(&buffer[..take]);
            }
            if sequence_filled < 4 {
                let copy = (4 - sequence_filled).min(take);
                sequence_bytes[sequence_filled..sequence_filled + copy]
                    .copy_from_slice(&buffer[..copy]);
                sequence_filled += copy;
            }
            remaining -= take as u64;
        }
        let mut stored_bytes = [0u8; 4];
        fill(
            reader,
            &mut stored_bytes,
            "truncated PNG chunk",
            "cannot read the output",
        )?;
        let stored = u32::from_be_bytes(stored_bytes);
        if (crc ^ 0xFFFF_FFFF) != stored {
            return Err(Error::verify("PNG chunk checksum does not match"));
        }
        match kind.as_slice() {
            b"IHDR" => {
                if payload.len() != 13 {
                    return Err(Error::verify("PNG header is not 13 bytes"));
                }
                if payload[8] != 8 || payload[9] != 2 {
                    return Err(Error::verify("APNG must be 8-bit truecolor"));
                }
                width = u32::from_be_bytes([payload[0], payload[1], payload[2], payload[3]]);
                height = u32::from_be_bytes([payload[4], payload[5], payload[6], payload[7]]);
                header_seen = true;
            }
            b"acTL" => {
                if payload.len() != 8 {
                    return Err(Error::verify("animation control is not 8 bytes"));
                }
                control = Some(u32::from_be_bytes([
                    payload[0], payload[1], payload[2], payload[3],
                ]));
            }
            b"fcTL" => {
                if payload.len() != 26 {
                    return Err(Error::verify("frame control is not 26 bytes"));
                }
                if frame_open && !frame_has_data {
                    return Err(Error::verify("a frame has no image data"));
                }
                let stored = u32::from_be_bytes([payload[0], payload[1], payload[2], payload[3]]);
                if stored != sequence {
                    return Err(Error::verify(format!(
                        "frame control sequence {stored} should be {sequence}"
                    )));
                }
                sequence += 1;
                let frame_width =
                    u32::from_be_bytes([payload[4], payload[5], payload[6], payload[7]]);
                let frame_height =
                    u32::from_be_bytes([payload[8], payload[9], payload[10], payload[11]]);
                if frame_width != width || frame_height != height {
                    return Err(Error::verify("frame size differs from the header"));
                }
                let numerator = u16::from_be_bytes([payload[20], payload[21]]) as u64;
                let denominator = u16::from_be_bytes([payload[22], payload[23]]) as u64;
                if denominator == 0 {
                    return Err(Error::verify("frame delay has a zero denominator"));
                }
                total_ms += ((numerator * 1000 + denominator / 2) / denominator) as u32;
                frames += 1;
                frame_open = true;
                frame_has_data = false;
            }
            b"IDAT" => {
                if frame_open {
                    frame_has_data = true;
                }
            }
            b"fdAT" => {
                if length < 4 {
                    return Err(Error::verify("frame data is shorter than its sequence"));
                }
                let stored = u32::from_be_bytes(sequence_bytes);
                if stored != sequence {
                    return Err(Error::verify(format!(
                        "frame data sequence {stored} should be {sequence}"
                    )));
                }
                sequence += 1;
                frame_has_data = true;
            }
            b"IEND" => {
                end_seen = true;
                break;
            }
            _ => {}
        }
    }

    if !header_seen || !end_seen {
        return Err(Error::verify("PNG is missing a header or trailer"));
    }
    if !frame_open || !frame_has_data {
        return Err(Error::verify("APNG has no frames"));
    }
    let Some(control) = control else {
        return Err(Error::verify("APNG has no animation control"));
    };
    if control != frames {
        return Err(Error::verify(format!(
            "animation control names {control} frames, found {frames} frame controls"
        )));
    }

    Ok(OutputInfo {
        frames,
        total_ms,
        width,
        height,
    })
}

fn fill<R: Read>(reader: &mut R, buffer: &mut [u8], short: &str, io: &str) -> Result<()> {
    match reader.read_exact(buffer) {
        Ok(()) => Ok(()),
        Err(err) if err.kind() == ErrorKind::UnexpectedEof => Err(Error::verify(short)),
        Err(err) => Err(Error::io(format!("{io}: {err}"))),
    }
}

fn skip<R: Seek>(reader: &mut R, count: u64, short: &str) -> Result<()> {
    reader
        .seek(SeekFrom::Current(count as i64))
        .map(|_| ())
        .map_err(|_| Error::verify(short))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_a_non_gif() {
        assert!(inspect(b"not a gif at all").is_err());
        assert!(inspect(&[]).is_err());
    }

    #[test]
    fn rejects_a_non_png() {
        assert!(inspect_apng(b"not a png at all").is_err());
        assert!(inspect_apng(&[]).is_err());
    }

    #[test]
    fn a_trailing_comment_is_skipped_without_growing() {
        // 13-byte header, one comment extension, terminator, trailer.
        let mut bytes = Vec::new();
        bytes.extend_from_slice(b"GIF89a");
        bytes.extend_from_slice(&[2, 0, 2, 0, 0, 0, 0]);
        bytes.extend_from_slice(&[0x21, 0xFE]);
        bytes.extend_from_slice(&[3, b'a', b'b', b'c', 0]);
        bytes.push(0x3B);
        let info = inspect(&bytes).unwrap();
        assert_eq!((info.width, info.height), (2, 2));
        assert_eq!(info.frames, 0);
    }
}
