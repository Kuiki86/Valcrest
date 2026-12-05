# Valcrest R9.4 – Combined Host / Browser Regression

**Date:** 2026-12-05
**Work branch:** `integration/rc11-r9-4-gameflow`
**Base:** `ui/integration-main-v2` at `5aea0e6692b90301db14f479bcb991ec026d6d3e`.

## Test architecture

- Real Chromium on Ubuntu 24.04 loading production HTML and runtime files over a local web server.
- A temporary Playwright response bridge initializes an isolated deterministic test character and state without modifying production `index.html`.
- Actual DOM actions for handwork recipe preview + manufacture, merchant item preview + purchase and weapon combat action.
- Real host function calls for loot, entering combat, craft rejection during combat, and persistence of the combined state.
- Previous seven browser scenarios are run in the same workflow as the new cross-system journey.
- `data/rc11-rules.js` remains locked: the single test-shop item receives a temporary browser-only release, not a production catalog change.

## Combined scenario

1. Browser boot + test character initialized at the Gildenring workshop with `Schmied` level 1 and enough ore.
2. Open `r0` recipe via rendered UI, click manufacture, verify ore consumption and `wetzstein` received.
3. Relocate to Hextech merchant, purchase temporarily permitted `IX-A04` via rendered UI, assert debit/stock/inventory.
4. Trigger an actual low-tier `rollLoot('werkzeug','normal')`; verify inventory increment, unchanged currency, and no impermissible RC11 loot.
5. Start real combat host with one enemy in darkness; verify enemy count, round and `lighting.dark`.
6. Attempt crafting in combat; confirm no material or item changes.
7. Click a real weapon-attack control in the combat UI; navigate to the enemy if needed.
8. Exit the controlled fixture battle; save and restore the combined crafting + purchase + loot state and verify items/currency/ore.

This is a deterministic contract scenario, **not** a full combat victory/defeat playthrough or an economic multi-day simulation.

## Evidence and gate status

- Existing Chromium merchant/inventory E2E (7 cases): https://github.com/Kuiki86/Valcrest/actions/runs/47452783382
- First R9.4 combined E2E (6 scenarios) passed: https://github.com/Kuiki86/Valcrest/actions/runs/47453305455
- Extended combat click and all R9.4 flows **passed**: https://github.com/Kuiki86/Valcrest/actions/runs/47454232957 — **7/7 combined browser scenarios**. Earlier failed attempts exposed test-fixture assumptions (modal remained open, combat round can start at 2, initial enemy position was out of reach). The final isolated fixture closes the modal, accepts the host round and seeds an adjacent target for the actual attack button. No production host gameplay logic was altered.
- Existing RC11 Node regression (165 cases + 50,000 deterministic host stress runs): https://github.com/Kuiki86/Valcrest/actions/runs/47452783385

## Remaining gates

- Actual combat victory/defeat with rewards, combat status and aftermath
- Longer crafting/economy/market progression, multiple days and save conflict cases
- Multi-tab atomic write coordination and load conflict recovery
- Parallel R10/R11 and DM branch three-way reconciliation before release
- Mobile browser visual checks and cross-browser runs
- Production RC11 effect approvals and final main merge

No production catalog unlock, no `main` modification.

## R9.4 Victory Extension – Verified

- CI: https://github.com/Kuiki86/Valcrest/actions/runs/47455377181 — all browser tests passed (7 merchant/asset/persistence + 8 full gameflow checkpoints).
- The actual combat attack button defeats a deterministic 1-HP opponent, triggering the production `endCheck` → `victory` path. Experience and copper rise; combat ends; the victory log appears.
- The same combined run persists crafted item, purchased RC11 item, normal loot, reward currency and materials after combat, then restores from localStorage.
- This fixture controls enemy health/armor and browser RNG, but does not bypass the production attack/victory/reward functions.
- Previous CI run 47453545443 revealed a merchant dialog that intercepted combat clicks; the UI test fixture now closes it. Run 47453770512 exposed a brittle round-equals-one assertion; the verified test correctly accepts an initialized later combat round. Both issues were resolved in the test fixture, without changing production gameplay code.
- Remaining: real multi-tab atomicity; combat defeat/death flow; progression over multiple days; full release branch synchronization with current `main` and parallel R10/R11/DM work.
