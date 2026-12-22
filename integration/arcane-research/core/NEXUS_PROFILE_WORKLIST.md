# Nexus research family worklist (#264)

Canonical data: `host/nexus-profile-index.cjs` (203 core/classic/fusion profiles).
Forms and variants remain out of the Nexus draw scope. Original registered spell
definitions, roles, native layer memberships, quote data and curriculum links are
retained. A registered quote or family membership is not proof of combat or
grant execution.

## Incremental workflow

- `node host/nexus-profile-progress.cjs --open`: open profiles grouped by observed native mechanism.
- Add `--family FAMILY` to select a group, or `--id ID` to select one profile.
- `node host/nexus-profile-progress.cjs --show --id ID`: read only the saved profile row.
- `node host/nexus-profile-progress.cjs --family FAMILY --write`: refresh selected profiles;
  unchanged fingerprints are reused. Stale unselected rows retain the historical evidence
  but do not count as current qualification. Omit the selection for full regeneration.
- `node --test --test-reporter=dot host/nexus-profile-progress.test.cjs`: compact full regression.

The checkpoint uses one profile per physical line. It is not shipped to the browser.
Every original task slot is validated at seeds 0, 7 and 23 with the existing solver
and placement planner (including costs, undo/reset, JSON roundtrip). Structural
suggestions without a semantic proposal are diagnostic only. A replacement must
keep the confirmed tier, puzzle count and difficulty bounds; documented gaps
cannot be filled solely by structural matching.

## Release boundaries

`NEXUS_APPROVED_PROFILES.json` is the explicit approved runtime source, initially
Funke and Frostsplitter. Never promote entries automatically from the checkpoint.
Native special unlock routes (Kraftwirken, Chronomantie, classical and personal
fusions) must use their real existing requirements, not the legacy plain grant
route. Review and test each new route before adding an approved revision.

The native workshop test matrix saves a per-profile, per-seed result artifact,
tied to the tested commit, covering real eligibility, native inventory, saved
state, reopening, the actual native study sequence and duplicate grant rejection.
`NEXUS_NATIVE_QUALIFICATION_HISTORY.json` preserves previous independently
successful native test cases, even when a later browser test failed. Neither
historical evidence nor a planner pass substitutes for current native CI.

New aspect relationships require the owner's approval. No new cores, no early
draw activation of unimplemented spells. Main remains unchanged.
