//! A command line that is not valid UTF-8 fails with one FAIL line.

#![cfg(unix)]

use std::ffi::OsStr;
use std::os::unix::ffi::OsStrExt;
use std::process::Command;

#[test]
fn a_non_utf8_argument_prints_one_fail_line() {
    let bin = env!("CARGO_BIN_EXE_anikit");
    let bad = OsStr::from_bytes(b"frames-\xff.txt");
    let output = Command::new(bin)
        .arg("ascii")
        .arg(bad)
        .output()
        .expect("run the binary");
    assert_eq!(output.status.code(), Some(1));
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert_eq!(stderr.lines().count(), 1, "{stderr}");
    assert!(stderr.starts_with("FAIL "), "{stderr}");
    assert!(!stderr.contains("panicked"), "{stderr}");
}
