//! Structural comparison against the frozen Python images fixture.
//!
//! Part 08 records frame count, delays, size and pixel hashes. The route is
//! compared on everything except the hashes: the port resamples with its own
//! Lanczos pass and palette, so pixels differ by design (09, row 18).

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::process::{Command, Output};

use anikit_core::inspect_file;

#[path = "../../../testsupport/decode.rs"]
mod decode;

const BIN: &str = env!("CARGO_BIN_EXE_anikit");

fn fixture() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/images")
}

fn scratch(name: &str) -> PathBuf {
    let dir = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(name);
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).expect("create scratch dir");
    dir
}

/// One recorded frame: its delay, the Python hash and the Rust baseline hash.
type Recorded = (u32, String, String);

fn manifest() -> (HashMap<String, String>, Vec<Recorded>) {
    let text = std::fs::read_to_string(fixture().join("manifest.txt")).expect("manifest");
    let mut keys = HashMap::new();
    let mut frames = Vec::new();
    for line in text.lines() {
        if let Some(rest) = line.strip_prefix("frame ") {
            let mut delay = 0u32;
            let mut hash = String::new();
            let mut rust_hash = String::new();
            for field in rest.split_whitespace().skip(1) {
                if let Some(value) = field.strip_prefix("delay_ms=") {
                    delay = value.parse().expect("frame delay");
                } else if let Some(value) = field.strip_prefix("rust_hash=") {
                    rust_hash = value.to_string();
                } else if let Some(value) = field.strip_prefix("hash=") {
                    hash = value.to_string();
                }
            }
            frames.push((delay, hash, rust_hash));
        } else if let Some((key, value)) = line.split_once('=') {
            keys.insert(key.to_string(), value.to_string());
        }
    }
    (keys, frames)
}

fn blessing() -> bool {
    std::env::var("ANIKIT_BLESS_FIXTURES").is_ok_and(|value| value == "1")
}

fn run(args: &[&str]) -> Output {
    Command::new(BIN)
        .args(args)
        .output()
        .expect("run the anikit binary")
}

#[test]
fn images_fixture_matches_the_recorded_structure() {
    let dir = scratch("images-fixture");
    let out = dir.join("out.gif");
    let input = fixture().join("input");
    let output = run(&[
        "images",
        input.to_str().unwrap(),
        "-o",
        out.to_str().unwrap(),
        "--width",
        "320",
        "--height",
        "180",
        "--mode",
        "crossfade",
        "--fps",
        "12",
        "--hold",
        "0.5",
        "--transition",
        "0.25",
    ]);
    assert!(
        output.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    assert!(String::from_utf8_lossy(&output.stdout).contains("12 frames"));

    let (keys, frames) = manifest();
    assert_eq!(frames.len(), keys["frame_count"].parse::<usize>().unwrap());

    let info = inspect_file(&out).unwrap();
    assert_eq!(info.frames.to_string(), keys["frame_count"]);
    assert_eq!(info.total_ms.to_string(), keys["total_ms"]);
    assert_eq!(info.width.to_string(), keys["width"]);
    assert_eq!(info.height.to_string(), keys["height"]);

    let (width, height, decoded) = decode::canvases(&out);
    assert_eq!((width as u32, height as u32), (320, 180), "canvas");
    assert_eq!(decoded.len(), frames.len());
    let mut hashes = Vec::with_capacity(decoded.len());
    for (index, (buffer, delay)) in decoded.iter().enumerate() {
        assert_eq!(*delay, frames[index].0, "frame {index} delay");
        assert!(!buffer.is_empty());
        hashes.push(decode::canvas_hash(buffer));
    }
    if blessing() {
        decode::bless(&fixture().join("manifest.txt"), &hashes);
    } else {
        for (index, hash) in hashes.iter().enumerate() {
            assert_eq!(
                *hash, frames[index].2,
                "frame {index} differs from the Rust baseline; rerun with ANIKIT_BLESS_FIXTURES=1 if the change is intended"
            );
        }
    }
    assert_ne!(decoded[0].0, decoded[1].0, "frames must differ");
    assert!(!dir.join("out.tmp.gif").exists());

    // The third image carries EXIF orientation 6, so its hold shows the red
    // half on top and the blue half at the bottom. Frame 8 is that hold.
    let hold = &decoded[8].0;
    let at = |x: usize, y: usize| {
        let i = (y * 320 + x) * 4;
        [hold[i], hold[i + 1], hold[i + 2]]
    };
    let top = at(160, 30);
    let bottom = at(160, 150);
    assert!(top[0] > 150 && top[2] < 100, "top {top:?}");
    assert!(bottom[2] > 150 && bottom[0] < 100, "bottom {bottom:?}");

    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn an_empty_folder_reports_no_images() {
    let dir = scratch("images-empty");
    std::fs::write(dir.join("notes.txt"), b"not an image").unwrap();
    let output = run(&[
        "images",
        dir.to_str().unwrap(),
        "-o",
        dir.join("out.gif").to_str().unwrap(),
    ]);
    assert_eq!(output.status.code(), Some(1));
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(stderr.contains("no images"), "stderr: {stderr}");
    assert!(!dir.join("out.gif").exists());
    let _ = std::fs::remove_dir_all(&dir);
}

/// A one-frame PNG of 16 by 16 distinct RGB triples: 256 colours against a
/// budget of 8. The run must still write the file and print the count with
/// both fixes on stderr.
#[test]
fn a_palette_budget_overrun_prints_the_count_and_both_fixes() {
    use anikit_core::{Dither, Frame, FrameSink, OutputFormat, StreamOptions, stream_output};

    let dir = scratch("images-palette-warning");
    let input = dir.join("input");
    std::fs::create_dir_all(&input).unwrap();
    let mut frame = Frame::new(16, 16).unwrap();
    for y in 0..16u32 {
        for x in 0..16u32 {
            frame.set_pixel(x, y, [(x * 16) as u8, (y * 16) as u8, 8]);
        }
    }
    let options = StreamOptions {
        format: OutputFormat::Apng,
        width: 16,
        height: 16,
        loop_count: 0,
        colors: 255,
        dither: Dither::None,
        total_ms: 200,
    };
    let png = input.join("frame-1.png");
    let mut stream = stream_output(&png, &[], options).unwrap();
    stream.push(0, 0, &frame).unwrap();
    stream.finish().unwrap();

    let out = dir.join("out.gif");
    let output = run(&[
        "images",
        input.to_str().unwrap(),
        "-o",
        out.to_str().unwrap(),
        "--mode",
        "sequence",
        "--fps",
        "10",
        "--hold",
        "0.2",
        "--width",
        "16",
        "--height",
        "16",
        "--colors",
        "8",
    ]);
    assert!(
        output.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    assert!(out.is_file(), "the run writes the file anyway");
    let stderr = String::from_utf8_lossy(&output.stderr);
    let line = stderr
        .lines()
        .find(|line| line.starts_with("WARN palette samples hold "))
        .unwrap_or_else(|| panic!("no budget warning, stderr: {stderr}"));
    assert!(line.contains("the palette keeps 8"), "{line}");
    assert!(line.contains("pre-quantise"), "{line}");
    assert!(line.contains(".png for truecolor"), "{line}");
    let count: usize = line["WARN palette samples hold ".len()..]
        .split(' ')
        .next()
        .and_then(|value| value.parse().ok())
        .unwrap_or_else(|| panic!("no count in {line}"));
    assert!(count > 8, "the count must exceed the budget, got {count}");
    let _ = std::fs::remove_dir_all(&dir);
}

/// A still PNG the images route can read, written as a one-frame APNG.
fn solid_png(path: &Path, rgb: [u8; 3]) {
    use anikit_core::{Dither, Frame, FrameSink, OutputFormat, StreamOptions, stream_output};

    let mut frame = Frame::new(8, 8).unwrap();
    frame.fill(rgb);
    let options = StreamOptions {
        format: OutputFormat::Apng,
        width: 8,
        height: 8,
        loop_count: 0,
        colors: 255,
        dither: Dither::None,
        total_ms: 100,
    };
    let mut stream = stream_output(path, &[], options).unwrap();
    stream.push(0, 0, &frame).unwrap();
    stream.finish().unwrap();
}

/// Three one-frame stills at one frame each: plan frame 0 is red and frame 2
/// is blue. The preview must follow the index, refuse one past the plan and
/// refuse an index that has no preview path.
#[test]
fn a_preview_frame_selects_the_plan_frame() {
    let dir = scratch("images-preview-frame");
    let input = dir.join("input");
    std::fs::create_dir_all(&input).unwrap();
    solid_png(&input.join("1.png"), [255, 0, 0]);
    solid_png(&input.join("2.png"), [0, 255, 0]);
    solid_png(&input.join("3.png"), [0, 0, 255]);

    let preview = |frame: &str, out: &Path, still: &Path| {
        run(&[
            "images",
            input.to_str().unwrap(),
            "-o",
            out.to_str().unwrap(),
            "--mode",
            "sequence",
            "--fps",
            "10",
            "--hold",
            "0.1",
            "--width",
            "8",
            "--height",
            "8",
            "--preview",
            still.to_str().unwrap(),
            "--preview-frame",
            frame,
        ])
    };

    let first = dir.join("first.png");
    let third = dir.join("third.png");
    let output = preview("0", &dir.join("a.gif"), &first);
    assert!(
        output.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    let output = preview("2", &dir.join("b.gif"), &third);
    assert!(
        output.status.success(),
        "stderr: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    assert_ne!(
        std::fs::read(&first).unwrap(),
        std::fs::read(&third).unwrap(),
        "the preview must follow --preview-frame"
    );

    let missing = dir.join("missing.png");
    let output = preview("3", &dir.join("c.gif"), &missing);
    assert_eq!(output.status.code(), Some(1));
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(
        stderr.contains("outside the 3-frame plan"),
        "stderr: {stderr}"
    );
    assert!(!missing.exists() && !dir.join("c.gif").exists());

    let output = run(&[
        "images",
        input.to_str().unwrap(),
        "-o",
        dir.join("d.gif").to_str().unwrap(),
        "--preview-frame",
        "1",
    ]);
    assert_eq!(output.status.code(), Some(1));
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(stderr.contains("needs --preview"), "stderr: {stderr}");
    assert!(!dir.join("d.gif").exists());

    let _ = std::fs::remove_dir_all(&dir);
}
