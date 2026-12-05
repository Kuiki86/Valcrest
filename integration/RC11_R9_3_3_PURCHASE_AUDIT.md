# Valcrest R9.3.3 — RC11 Händler-Kaufregression

## Scope and isolation
Target: `ui/integration-main-v2`. Do not modify `main` or parallel UI 2.0 work. R9.3.2 host commit `fdb8cef`, preview `6ec1de7`, rules `763e1ca` are the baseline.

## Automated checks
Run from the repository root:

```bash
node tests/rc11-shop-purchase-regression.cjs
node tests/rc11-rules.test.cjs
node tests/rc11-host-regression.cjs
```

The first script extracts **the actual production `case 'buy'`** from `index.html`, supplies deterministic dependencies, and asserts both purchase outcome **and no side effects** on rejected attempts. Its scenarios cover:

| Scenario | Expected |
| --- | --- |
| RC11 gate rejects | No purchase, no money or stock change |
| RC11 rule module absent | Fail closed |
| RC11 gate allows | One purchase, exact debit and stock removal |
| Offer UID has changed | Reject |
| Price has changed | Reject |
| Balance insufficient | Reject |
| Merchant unavailable | Reject before transaction wrapper |
| Non-RC11 item, RC11 module absent | Normal sale works |

The test additionally requires the preview to call `canAcquire` and disable `buy` when blocked, and verifies the RC11 master rules remain closed for unreleased entries.

## Verification levels
- **Confirmed:** Test source committed to the integration branch, linked to the production purchase action.
- **Not yet confirmed:** Execution in Node/CI; connector writes alone do not execute tests.
- **Not covered yet:** Full browser DOM click-through, asynchronous transaction races, shop changes *after* initial availability check, runtime asset presentation.

## Acceptance gate
Do **not** merge to main solely on syntax or static inspection. A green run of all three scripts plus an end-to-end browser purchase/preview check is needed. The live purchase action uses merchant availability, RC11 eligibility, UID, price, funds and the `txUI` wrapper; merchant and location are rechecked inside the transaction callback; inventory identity, price and funds remain rechecked there.

## Parallel work
UI 2.0 may continue separately. Keep shared purchasing enforcement in the host, never in the preview alone. Keep this audit synchronized with subsequent CI evidence; do not merge until the latest suite and browser flow are green.

## R9.3.5 CI evidence — preview and persistence

- GitHub Actions [run 47448089178](https://github.com/Kuiki86/Valcrest/actions/runs/47448089178), job `rc11`, Node.js 22.
- **10/10** production purchase action regression checks passed.
- **11/11** production preview and saveGuard assertions passed. Preview checks cover blocked RC11, absent RC11 module, explicitly permitted acquisition, insufficient funds, normal items, missing stock, and unavailable merchant. SaveGuard checks newer/equal/older revision and different run ID.
- **37/37** RC11 rule tests passed.
- **63/63** host tests passed, including **50,000** deterministic stress iterations.
- The purchase preview tests render actual `vcShopPreview` output with injected dependencies; **they are not real browser clicking tests**.
- `saveGuard` protects against overwriting a **newer already-persisted revision from the same run**, but does not atomically serialize concurrent transactions across tabs. Equal revisions and distinct run IDs intentionally pass this check; a true cross-tab race requires a separate locking or conflict-resolution protocol.
- The tested branch remains `ui/integration-main-v2`; `main` is unaffected.

### Remaining release gates

1. Browser end-to-end test loading the actual game and clicking purchase controls.
2. Multi-tab concurrency/conflict resolution beyond the current revision guard.
3. Reconcile integration branch with new `main` commits and parallel UI 2.0 without overwriting either implementation.
4. Verify asset URLs and availability for RC11 merchant entries after integration.
