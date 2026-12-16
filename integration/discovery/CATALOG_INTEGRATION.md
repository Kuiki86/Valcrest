# Shared catalog integration – Discovery 1.1 / Spellcraft 1.7.23
Only #143 changed. #142 remains the sole owner of spell/fusion profile definitions and execution. This audit reads its actual exports; it never creates a second catalog or changes a capability to implemented.
## Deliverables
- `catalog-audit.mjs`: strict structural validation, ordered cost roles, declared operation/parameter/context coverage, provenance consistency, impossible live flags rejected; immutable diagnostics. A complete structural catalog can include planned/prototype capabilities, but those are not executable.
- `catalog-source.host.mjs`: independent comparison against actual fusion_catalog.data and fusion_engine.list/forms; detects missing/extra IDs, kind and role drift; confirms each typed profile has a shared executor. Every open row has a next step and, where available, historical audit evidence. Historical tests are hints, not current deployment proof.
- Combined CI writes `discovery-catalog-audit.json` as a downloadable artifact. Source revision, exact IDs, category, ordered roles, cost metadata, school, gaps and next step are in the report. No private saves or user data.
## Implementation order for #142 (technical suggestion, no new game rule)
1. Map existing positively tested routes through the shared catalog and real engine; no new solver or scoring. Preserve distinct ALT identities and ordered costs.
2. Verify legacy host routes against native cast, cost, status, target and actual save behaviour. Include existing variants and forms; don't infer execution from names.
3. Inspect remaining shared-engine routes and map exact parameters, target, trigger and context. If missing capabilities remain, explicitly register planned/prototype with authoritative scope; never fabricate a working effect.
4. For each typed profile verify operation and parameter binding, applicable scenarios per 26a, cost/mastery consistency, school/asset/mentor references, save/reload and deployment proof. The catalog complete flag concerns structural coverage, not global execution permission; live requires separate proof and implemented capabilities.
5. On each #142 revision pin the new SHA in joint CI, rerun source inventory and full tests. No enabling Discovery before the real catalog and backend gates pass.
School assignment and visual integration are independently listed; a missing school must be resolved from approved data, not guessed. The generated list is an integration backlog, not new approval or player-visible catalogue.

## Source identity and exact cost evidence
The novelty comparator now lists `untypedRelated` from explicit existing core-pair identities. It keeps novelty unknown and never invents an effect. Alternate IDs remain separate. Malformed imports are projected with draft=null, so they cannot be accidentally compared as complete. The combined report also contains the actual source family, effect, group, origin, core prerequisites, ordered cost metadata and test quotations from fusion_engine.quote (harmony 0/50/100, min/max rank), not recalculated costs. Cost quotes prove catalog consistency only, not host execution or final balance.
