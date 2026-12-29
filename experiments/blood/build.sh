#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
blood build vcbench --emit cdylib --target wasm32-unknown-unknown -o vc.wasm
test -s vc.wasm
