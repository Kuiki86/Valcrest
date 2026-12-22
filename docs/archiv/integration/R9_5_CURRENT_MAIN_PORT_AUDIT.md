# R9.5 port to current main – release reconciliation

Base main: `cd4bb78d4a9f343a285183e2f1a8d3b2ba4a6cdb` (2026-12-05).
Previous source: `integration/r9-5-main-reconciliation` at merge `00e77b3c428e55cc2021d9a3897101c5379e0175`.

The new branch is built from main (not by replacing its index.html). It retains latest RC11 inventory calculation `vcRC11InventoryItem`, current `assets/` paths, scene and road asset relocations, UI V2, and all additional main files.

Selected R9.5 code ported:
- Same-origin localStorage snapshot baselines, change/fork conflict detection, per-slot Web Lock serialization and load/import rebase.
- Optional DM V2 shadow diagnostics; guarded in-flight DM responses and revision-sensitive transactions.
- Standalone DM V2 helper modules, tests, R9.5 preservation, RC11 Chromium E2E and mobile WebKit smoke coverage.

Not integrated as live functionality: the full DM V2 host prompt pipeline, real provider-reported usage instrumentation/UI, and remaining SIP/KOG/SBR/NCL/DRR host contracts. Standalone files alone do not enable these.

Release blockers remain: cross-device cloud compare-and-swap is **not implemented**; mobile device visual acceptance not completed; browser without Web Locks has detection only, not atomic writes; RC11 item acquisition flags must not be changed without approval.

Merge to main only after successful CI and explicit readiness decision. Avoid overwriting any newer production files.
