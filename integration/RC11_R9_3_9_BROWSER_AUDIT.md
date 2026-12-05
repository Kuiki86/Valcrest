# Valcrest R9.3.9 – Chromium browser E2E

Date: 2026-12-05. Isolated branch: `integration/rc11-r9-3-9-browser`. Production `main` unchanged.

## Browser harness

- `.github/workflows/rc11-browser.yml` runs on pinned Ubuntu 24.04 with Node 22 + Playwright Chromium.
- The test runs a real local HTTP server and loads the **actual `index.html` and RC11 WebP assets**.
- A temporary test bridge is injected into the game's existing lexical scope by intercepting the HTML response in Playwright. The bridge seeds deterministic characters/shop state and exposes readback functions. It is not present in the committed production `index.html` and cannot change production acquisition flags.
- Purchases are performed by clicking the rendered `[data-a="buy"]` button, including a deliberate DOM manipulation to test the host guard.

## Browser scenarios

1. Real Chromium startup and script loading.
2. RC11 offer blocked; manually enabling the disabled purchase button cannot bypass the production host's acquisition guard.
3. Isolated test-mode release produces a visible purchase button; the real RC11 WebP is decoded and has positive naturalWidth.
4. Actual purchase removes merchant stock, adds exactly one item to inventory and debits the expected copper.
5. The purchased item and debit survive a localStorage save and in-page restore.
6. Purchased item is placed and its actual WebP renders in the inventory grid.
7. Second tab shares the same origin's saved purchase (does **not** prove atomic concurrent writes).

First attempt (infrastructure failure): https://github.com/Kuiki86/Valcrest/actions/runs/47452273326 – Playwright Chromium unsupported on Ubuntu 26.04, fixed via 24.04 runner.
Second attempt: https://github.com/Kuiki86/Valcrest/actions/runs/47452325728 – first 5 browser scenarios passed; sixth hung because the test bridge was scoped to the first page, fixed to browser-context routing.
Third attempt: https://github.com/Kuiki86/Valcrest/actions/runs/47452493027 – all 6 initial browser scenarios passed.
Final extended inventory run: https://github.com/Kuiki86/Valcrest/actions/runs/47452693698 – **7/7 real Chromium scenarios passed**, including a loaded WebP inside the actual inventory grid.

## Release blockers

- Real multi-tab write collision: present `saveGuard` detects newer revisions but provides no atomic cross-tab lock.
- Full browser inventory-grid/character workflow and small-screen layout visual verification.
- Integration against parallel UI, DM and R10 host developments.
- Economy progression over several in-game days; all 108 RC11 catalog entries still locked in production.
- Production `main` merge still needs coordinated release approval.
