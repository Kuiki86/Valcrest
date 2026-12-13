# Execution audit 1.7.7
Scope: isolated Node runtime, synthetic trusted-host fixtures. Positive observation means successful local cast / reaction preparation / ritual start in automated test, not all side effects, UI, world behavior or live availability.
- Baseline 1.7.2 manifest verified before updates. Only new working snapshots 1.7.3–1.7.7 and documentation added; original registries and historical engine snapshots remain unchanged.
- 965 prior Spellcraft groups + 14 (1.7.3) + 8 (1.7.4) + 10 (1.7.5) + 14 (1.7.6) + 14 (1.7.7) = 1025 passing Spellcraft groups, plus 35 research and 20 Hextech = 1080. The earlier formula/shield exhaustive groups remain part of the regression, not additional group counts. Raw logs in TESTS_ALL_1.7.3/4/5/6/7.txt and TESTS_RESEARCH/HEXTECH_1.7.7.txt.
- 121 registered spell/profile IDs, of which 67 of 76 new concept-approved profiles positively observed (63 central casts, 2 prepared reactions, 2 ritual beginnings); 9 approved cores without local casts; 45 legacy host-unverified; 77 pending old-profile assignments disabled. 20 knight/paladin/hunter concepts remain development roadmap, not new active IDs.
- 1995 observed successful module invocations including nested wrappers; not distinct cast transactions. Zero canonical mana formula mismatches. Rebuild audit using commands below. Original individual semantic VFX profiles = 121; no rendered graphics or live renderer integration.
- Missing rule sheets for 002/008/009, 003/005/018, 006/010/012 prevent exact implementation. Foundation planners do not count as casts. 1.7.3/1.7.4/1.7.5 remain partial. 1.7.6/1.7.7 have positive local cast routes but still host-dependent behavior and balance (see contracts).

From this directory:
```
: > AUDIT_TRACE_1.7.7.jsonl
VALCREST_AUDIT_TRACE="$PWD/AUDIT_TRACE_1.7.7.jsonl" NODE_OPTIONS="--require=$PWD/audit_trace.js" bash run_tests.sh > TESTS_ALL_1.7.7.txt
python3 build_execution_audit.py
```
Node v22.16.0. No live, browser, touch or GitHub CI tests. No git operation or remote change.
