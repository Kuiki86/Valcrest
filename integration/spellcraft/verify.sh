#!/usr/bin/env bash
# Run in a temporary copy so regenerated evidence never overwrites a developer's files.
set -euo pipefail
base=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -R "$base/valcrest_spellcraft_work" "$base/Valcrest_Research_1.5" "$tmp/"
cd "$tmp/valcrest_spellcraft_work"
python3 build_registry.py
python3 build_visual_profiles.py
node audit_candidates.js --write
node audit_balance14.js --write
: > AUDIT_TRACE_1.7.15.jsonl
export SPECIALIST_TRACE="$tmp/specialist.jsonl"
VALCREST_AUDIT_TRACE="$PWD/AUDIT_TRACE_1.7.15.jsonl" NODE_OPTIONS="--require=$PWD/audit_trace.js --require=$base/ports/specialist.contract.cjs" bash run_tests.sh > TESTS_ALL_1.7.15.txt || { tail -20 TESTS_ALL_1.7.15.txt; exit 1; }
node "$base/ports/specialist.contract.cjs"
node "$base/ports/specialist-report.cjs" > "$tmp/profiles.md"
cmp "$tmp/profiles.md" "$base/ports/SPEZIALPROFILE.md"
python3 build_execution_audit.py
node test_fusion_runtime.js
node ../Valcrest_Research_1.5/test.js > TESTS_RESEARCH_1.7.15.txt
node ../Valcrest_Research_1.5/hextech/test.js > TESTS_HEXTECH_1.7.15.txt
for f in TESTS_{ALL,RESEARCH,HEXTECH}_1.7.15.txt; do echo "$f $(grep -c PASS "$f")"; done
for f in registry.json visual_profiles.json visual_profiles.browser.js EXECUTION_AUDIT_1.7.15.json ZAUBERKATALOG_AUDIT_1.7.15.csv FUSIONSABGLEICH_1.7.15.md BALANCE_1.7.14.md; do
 cmp "$f" "$base/valcrest_spellcraft_work/$f"
done
cd ../Valcrest_Research_1.5/electrica
python3 build.py
python3 "$base/verify-generated.py" "$base/ARCHIV_T7.json" "$PWD"
for t in test*.js; do node "$t"; done
if [[ -n "${CHROME:-}" ]]; then python3 focus_test.py; fi

# The Discovery contract is optional for isolated development, but never for release qualification.
if [[ "${SPELLCRAFT_REQUIRE_DISCOVERY:-0}" == 1 ]]; then
 [[ -f "$base/../discovery/registry.mjs" && -f "$base/../discovery/revocation.mjs" && -f "$base/../discovery/spellcraft-bridge.mjs" ]] || { echo "Required Discovery checkout missing" >&2; exit 1; }
fi
node --test "$base/ports/ports.test.cjs" "$base/ports/specialist-lifecycle.contract.cjs" "$base/ports/waves14-16.test.cjs" "$base/ports/structure-lifecycle.contract.cjs" "$base/ports/attribute-lifecycle.contract.cjs" "$base/ports/control-lifecycle.contract.cjs" "$base/ports/final-lifecycle.contract.cjs" "$base/ports/wave13-coverage.contract.cjs" "$base/ports/profile-qualification.contract.cjs" "$base/ports/research-progress.contract.cjs" "$base/ports/research-rules.contract.cjs"
if [[ -n "${CHROME:-}" ]]; then python3 "$base/ports/workshop-view.contract.py"; fi
host=$(cd "${SPELLCRAFT_HOST:-$base/../..}" && pwd)
if [[ "${SPELLCRAFT_REQUIRE_HOST:-0}" == 1 && ! -f "$host/tests/helpers/host.cjs" ]]; then echo "Required native host checkout missing" >&2; exit 1; fi
if [[ -f "$host/tests/helpers/host.cjs" ]]; then
 node "$base/ports/host.contract.cjs" "$host"
 node "$base/ports/native-spells.contract.cjs" "$host"
 node "$base/ports/native-preview.contract.cjs" "$host"
 node "$base/ports/native-research-access.contract.cjs" "$host"
 # Decision 52: experimental CAS transport is deliberately not a release gate.
 # Keep its failing cross-tab test available, not marked passed or removed.
 if [[ "${SPELLCRAFT_TEST_DEFERRED_CAS:-0}" == 1 ]]; then
  [[ -n "${CHROME:-}" ]] || { echo "CHROME required for deferred CAS test" >&2; exit 1; }
  python3 "$base/ports/local-save.contract.py" "$host"
 else
  echo "DEFERRED (decision 52): experimental local CAS browser test; known cross-tab race, not enabled in game"
 fi
fi
if [[ -f "$base/../discovery/revocation.mjs" && -f "$base/../discovery/spellcraft-bridge.mjs" ]]; then
 node --test "$base/ports/revoke.test.cjs" "$base/ports/final-revoke.contract.cjs"
fi
if [[ -f "$base/../discovery/registry.mjs" ]]; then
 # Decision 57 way 1: question choices only from known executable spells.
 node "$base/ports/discovery-question-catalog.contract.mjs" "$base/../discovery"
 if [[ -f "$host/tests/helpers/host.cjs" ]]; then
  node "$base/ports/discovery.contract.mjs" "$base/../discovery" "$host"
  node "$base/ports/native-persistent.contract.mjs" "$base/../discovery" "$host"
  if [[ -n "${CHROME:-}" ]]; then python3 "$base/ports/native-arena-browser.contract.py" "$host"; python3 "$base/ports/native-workshop-browser.contract.py" "$host"; fi
  # Decision 57: free study in the real game (needs the pinned research source).
  if [[ -n "${CHROME:-}" && -n "${ARCANE_RESEARCH_SHA:-}" ]]; then python3 "$base/ports/native-study-browser.contract.py" "$host"; fi
  # Decision 57 part 2: Liber Inventorum with the local Discovery host in the real game.
  if [[ -n "${CHROME:-}" && -n "${ARCANE_RESEARCH_SHA:-}" ]]; then python3 "$base/ports/native-discovery-browser.contract.py" "$host"; fi
  # Decision 59: rediscovery of an unknown native core as an experimental spell.
  if [[ -n "${CHROME:-}" && -n "${ARCANE_RESEARCH_SHA:-}" ]]; then python3 "$base/ports/native-rediscovery-browser.contract.py" "$host"; fi
  # Decision 60: personal Spellcraft spells in the native combat (family: element shields).
  node --test "$base/ports/personal-combat.contract.cjs"
  # Decision 93: rank V by core level 25 and the master examination.
  node --test "$base/ports/rank-v.contract.cjs"
  node --test "$base/ports/impulse-geometry.contract.cjs"
  node --test "$base/ports/story-spells.contract.cjs"
  if [[ -n "${CHROME:-}" && -n "${ARCANE_RESEARCH_SHA:-}" ]]; then python3 "$base/ports/native-personal-browser.contract.py" "$host"; fi
 else
  node "$base/ports/discovery.contract.mjs" "$base/../discovery"
 fi
 if [[ -f "$host/tests/helpers/host.cjs" ]]; then
  revision=${SPELLCRAFT_HOST_REVISION:-$(git -C "$host" rev-parse HEAD)}
  node "$base/ports/control.contract.cjs" "$host"
  node "$base/ports/lesson-order.contract.cjs" "$host"
  node "$base/ports/matrix.contract.cjs" "$host" "$base/../discovery" "$revision"
  if [[ -n "${CHROME:-}" ]]; then python3 "$base/ports/views.contract.py" "$host"; fi
 fi
fi
