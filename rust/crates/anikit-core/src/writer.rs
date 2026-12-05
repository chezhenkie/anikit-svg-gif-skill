//! File plumbing shared by the writers: the temp name beside the target and
//! the readback check that runs before the temp file replaces it.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};

use crate::inspect::{inspect_apng_file, inspect_file};
use crate::output::{OutputFormat, OutputSummary};
use crate::{Error, Result};

/// Check the file on disk against the summary, then move it into place.
pub(crate) fn verify_and_rename(
    temp: &Path,
    path: &Path,
    summary: &OutputSummary,
    format: OutputFormat,
) -> Result<()> {
    let info = match format {
        OutputFormat::Gif => inspect_file(temp)?,
        OutputFormat::Apng => inspect_apng_file(temp)?,
        OutputFormat::Svg => {
            return Err(Error::verify("SVG files are written by the tween route"));
        }
    };
    if info.frames != summary.frames {
        return Err(Error::verify(format!(
            "frame count {} does not match {}",
            info.frames, summary.frames
        )));
    }
    if info.width != summary.width || info.height != summary.height {
        return Err(Error::verify(format!(
            "size {}x{} does not match {}x{}",
            info.width, info.height, summary.width, summary.height
        )));
    }
    if info.total_ms.abs_diff(summary.total_ms) > 10 {
        return Err(Error::verify(format!(
            "duration {} ms does not match {} ms",
            info.total_ms, summary.total_ms
        )));
    }
    std::fs::rename(temp, path)?;
    Ok(())
}

/// A unique temp file beside the target: the stem, `tmp`, the process id, a
/// sequence and a subsecond hex value, e.g. `out.tmp.1234.0.1a2b3c4d.gif`.
pub fn temp_path(path: &Path) -> PathBuf {
    let stem = path.file_stem().and_then(|s| s.to_str()).unwrap_or("out");
    let extension = path.extension().and_then(|s| s.to_str()).unwrap_or("gif");
    let pid = std::process::id();
    let sequence = TEMP_SEQUENCE.fetch_add(1, Ordering::Relaxed);
    let nanos = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|time| time.subsec_nanos())
        .unwrap_or(0);
    path.with_file_name(format!(
        "{stem}.tmp.{pid}.{sequence}.{nanos:08x}.{extension}"
    ))
}

/// Create a temp file that must not already exist, so two writers cannot share
/// one name.
pub fn create_temp(path: &Path) -> Result<std::fs::File> {
    std::fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(path)
        .map_err(|err| Error::io(format!("cannot create {}: {err}", path.display())))
}

/// Write bytes to a fresh temp file.
pub fn write_temp(path: &Path, bytes: &[u8]) -> Result<()> {
    use std::io::Write;
    let mut file = create_temp(path)?;
    file.write_all(bytes)
        .map_err(|err| Error::io(format!("cannot write {}: {err}", path.display())))?;
    file.flush()
        .map_err(|err| Error::io(format!("cannot write {}: {err}", path.display())))
}

static TEMP_SEQUENCE: AtomicU64 = AtomicU64::new(0);

#[cfg(test)]
mod tests {
    use super::*;
    use crate::encode::GifEncoder;
    use crate::palette::Palette;
    use std::fs::File;

    fn scratch(name: &str) -> PathBuf {
        let dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("../../target/test-tmp")
            .join(name);
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn a_count_mismatch_is_refused_and_nothing_is_renamed() {
        let dir = scratch("writer-verify");
        let temp = dir.join("check.tmp.gif");
        let target = dir.join("check.gif");
        let palette = Palette::from_colors(vec![[0, 0, 0], [255, 255, 255]]).unwrap();
        let mut encoder = GifEncoder::new(File::create(&temp).unwrap(), 2, 2, &palette, 0).unwrap();
        encoder.write_frame(&[0, 1, 1, 0], 100).unwrap();
        let summary = encoder.finish().unwrap();

        let wrong = OutputSummary {
            frames: summary.frames + 1,
            ..summary
        };
        assert!(verify_and_rename(&temp, &target, &wrong, OutputFormat::Gif).is_err());
        assert!(!target.exists());
        assert!(temp.exists(), "a refused check keeps the temp file");

        verify_and_rename(&temp, &target, &summary, OutputFormat::Gif).unwrap();
        assert!(target.exists());
        assert!(!temp.exists());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn an_existing_temp_name_is_not_reused() {
        let dir = scratch("writer-exclusive");
        let temp = dir.join("held.tmp.gif");
        write_temp(&temp, b"first").unwrap();
        assert!(write_temp(&temp, b"second").is_err());
        assert_eq!(std::fs::read(&temp).unwrap(), b"first");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn two_temp_names_for_one_target_differ() {
        let target = Path::new("out.gif");
        let first = temp_path(target);
        let second = temp_path(target);
        assert_ne!(first, second);
        assert!(first.to_string_lossy().contains(".tmp."));
        assert_eq!(first.extension().and_then(|ext| ext.to_str()), Some("gif"));
    }

    #[test]
    fn a_gif_without_its_trailer_is_refused() {
        let dir = scratch("writer-trailer");
        let temp = dir.join("cut.tmp.gif");
        let target = dir.join("cut.gif");
        let palette = Palette::from_colors(vec![[0, 0, 0], [255, 255, 255]]).unwrap();
        let mut encoder = GifEncoder::new(File::create(&temp).unwrap(), 2, 2, &palette, 0).unwrap();
        encoder.write_frame(&[0, 1, 1, 0], 100).unwrap();
        let summary = encoder.finish().unwrap();

        let bytes = std::fs::read(&temp).unwrap();
        assert_eq!(
            *bytes.last().unwrap(),
            0x3B,
            "the writer ends with the trailer"
        );
        std::fs::write(&temp, &bytes[..bytes.len() - 1]).unwrap();
        let err = verify_and_rename(&temp, &target, &summary, OutputFormat::Gif).unwrap_err();
        assert!(err.to_string().contains("trailer"), "{err}");
        assert!(!target.exists());
        let _ = std::fs::remove_dir_all(&dir);
    }
}
