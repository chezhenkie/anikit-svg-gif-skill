#!/usr/bin/env bash
# Run the Rust checks that must pass before a cut.
#
#   bash e2e-smoke-tests/verify.sh
#
# fmt --check, clippy -D warnings and the workspace tests. Each step writes a
# MARK line to stdout and to e2e-smoke-tests/verify.log, which git ignores.
# CARGO names the cargo binary; CARGO_TARGET_DIR defaults to /tmp so a run
# from WSL does not write through the Windows mount.

set -u
set -o pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
log=${VERIFY_LOG:-"$root/e2e-smoke-tests/verify.log"}
cargo=${CARGO:-cargo}

if ! command -v "$cargo" >/dev/null 2>&1 && [ -n "${HOME:-}" ] && [ -f "$HOME/.cargo/env" ]; then
    . "$HOME/.cargo/env"
fi

if ! command -v "$cargo" >/dev/null 2>&1; then
    echo "verify: cargo not found; set CARGO to its path" >&2
    exit 1
fi

export CARGO_TARGET_DIR=${CARGO_TARGET_DIR:-/tmp/anikit-target}
cd "$root/rust" || exit 1

echo "verify: $cargo, log $log"

{
    echo "MARK fmt start"
    "$cargo" fmt --check
    fmt=$?
    echo "MARK fmt exit $fmt"

    echo "MARK clippy start"
    "$cargo" clippy --workspace --all-targets -- -D warnings
    clippy=$?
    echo "MARK clippy exit $clippy"

    echo "MARK test start"
    "$cargo" test --workspace
    tests=$?
    echo "MARK test exit $tests"

    echo "MARK done"
    exit $((fmt || clippy || tests))
} 2>&1 | tee "$log"
