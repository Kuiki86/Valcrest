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
