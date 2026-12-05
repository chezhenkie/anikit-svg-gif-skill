//! Read-back memory against file size (part 03.4, part 08.3).
//!
//! The verifier streams the file, so a 32 MB output must not move the peak.

use std::io::{BufWriter, Write};
use std::path::{Path, PathBuf};

use anikit_core::inspect_file;

#[test]
fn verification_memory_does_not_grow_with_the_file() {
    if peak_rss_kb().is_none() {
        eprintln!("skipping: peak resident set is not readable on this target");
        return;
    }
    let dir = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join("verify-memory");
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).expect("create scratch dir");
    let small = dir.join("small.gif");
    let large = dir.join("large.gif");
    padded_gif(&small, 1 << 20);
    padded_gif(&large, 32 << 20);

    assert_eq!(
        inspect_file(&small).expect("inspect the small file").frames,
        0
    );
    let before = peak_rss_kb().unwrap();
    assert_eq!(
        inspect_file(&large).expect("inspect the large file").frames,
        0
    );
    let after = peak_rss_kb().unwrap();
    eprintln!("peak resident set: {before} KiB, then {after} KiB for a 32 MB file");
    let growth = after.saturating_sub(before);
    assert!(
        growth < 4096,
        "peak grew by {growth} KiB when verifying a 32 MB file"
    );

    let _ = std::fs::remove_dir_all(&dir);
}

/// A valid GIF whose comment extension pads it to about `bytes`.
fn padded_gif(path: &Path, bytes: u64) {
    let file = std::fs::File::create(path).expect("create gif");
    let mut out = BufWriter::new(file);
    out.write_all(b"GIF89a").expect("signature");
    out.write_all(&[2, 0, 2, 0, 0, 0, 0]).expect("header");
    out.write_all(&[0x21, 0xFE]).expect("comment extension");
    let block = [0u8; 255];
    let mut written = 13 + 2 + 1; // the trailer is reserved
    while written + 256 < bytes {
        out.write_all(&[255]).expect("block size");
        out.write_all(&block).expect("block payload");
        written += 256;
    }
    out.write_all(&[0]).expect("terminator");
    out.write_all(&[0x3B]).expect("trailer");
    out.flush().expect("flush");
}

#[cfg(target_os = "linux")]
fn peak_rss_kb() -> Option<u64> {
    let status = std::fs::read_to_string("/proc/self/status").ok()?;
    for line in status.lines() {
        if let Some(rest) = line.strip_prefix("VmHWM:") {
            return rest.split_whitespace().next()?.parse().ok();
        }
    }
    None
}

#[cfg(windows)]
fn peak_rss_kb() -> Option<u64> {
    #[repr(C)]
    struct Counters {
        cb: u32,
        page_faults: u32,
        peak_working_set: usize,
        working_set: usize,
        quota_peak_paged: usize,
        quota_paged: usize,
        quota_peak_non_paged: usize,
        quota_non_paged: usize,
        pagefile: usize,
        peak_pagefile: usize,
    }

    unsafe extern "system" {
        fn GetCurrentProcess() -> isize;
        fn K32GetProcessMemoryInfo(process: isize, counters: *mut Counters, size: u32) -> i32;
    }

    // SAFETY: the call only fills the structure passed to it, and its size is
    // the size of the structure the API expects.
    unsafe {
        let mut counters: Counters = std::mem::zeroed();
        counters.cb = std::mem::size_of::<Counters>() as u32;
        if K32GetProcessMemoryInfo(GetCurrentProcess(), &mut counters, counters.cb) == 0 {
            return None;
        }
        Some(counters.peak_working_set as u64 / 1024)
    }
}

#[cfg(not(any(target_os = "linux", windows)))]
fn peak_rss_kb() -> Option<u64> {
    None
}
