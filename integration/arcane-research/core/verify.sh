#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for t in test mechanica_test labs_test nexus_test nexus2_test construction_test qualification/oracles qualification/nexus-audit qualification/coverage qualification/reference-contracts qualification/content-audit visuals/test visuals/lab-art/test; do
  node "$t.js" >/dev/null
  printf 'PASS %s\n' "$t"
done
if [[ ${1:-} == --browser ]]; then
 for t in browser_test browser_deep_test browser_investigation_test browser_w18_test; do
  python "$t.py" >/dev/null
  printf 'PASS %s\n' "$t"
 done
 python visuals/browser_test.py >/dev/null
 printf 'PASS visuals/browser_test\n'
fi
