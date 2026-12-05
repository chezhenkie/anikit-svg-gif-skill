//! Command line entry point: argument parsing, route dispatch and messages.

mod cli;
mod png;

#[cfg(test)]
#[path = "../../../testsupport/browser.rs"]
mod browser_support;

use std::process::ExitCode;

fn main() -> ExitCode {
    let mut args = Vec::new();
    for arg in std::env::args_os().skip(1) {
        match arg.into_string() {
            Ok(arg) => args.push(arg),
            Err(arg) => {
                eprintln!("FAIL the argument {arg:?} is not valid UTF-8");
                return ExitCode::from(1);
            }
        }
    }
    match cli::run(&args) {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("FAIL {err}");
            ExitCode::from(1)
        }
    }
}
