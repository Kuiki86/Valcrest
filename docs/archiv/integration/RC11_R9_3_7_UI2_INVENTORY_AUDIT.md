# Valcrest R9.3.7 – UI 2.0 + RC11 remaining integration audit

Date: 2026-12-05

## Results (verified)

Reference branches at the start of this operation:
- main: f69f13a5d77848687414a74c4a0d26b2690b713f
- ui/modular-interface-v2: 7e516fafd1ad50a2745c1c5f34abd70c8ee0e042
- ui/integration-main-v2: 596b6745d17c233c4b9e0b2248768666b322ef97

Isolated work branch: `integration/rc11-r9-3-7-inventory-ui`. It was fast-forwarded into `ui/integration-main-v2` after the CI checks below. `main` was not changed.

## Identified / fixed gap

The central `VC_RC11_ASSETS.itemPath` resolver was already used by the shop preview, item information and wardrobe icon. However, the inventory grid's `invView` and the general `itemCard` still called the legacy `imgUrl('item_'+def)`. Therefore the five registered RC11 objects could fall back to icons in these areas despite having valid WebP files.

Fixed both by using the existing `itemPic(def)` function, which already prioritizes the RC11 resolver while retaining the legacy image fallback. Dynamic image source values are escaped. No layout or CSS changes. No RC11 acquisition gates removed.

## UI 2.0 coexistence

Compared actual functions on `ui/modular-interface-v2` and the integrated host. Confirmed exact equality for the checked base functions `vcTradeOpen`, `shopModal`, `vcMaterialPreview`, `vcShopService`, `vcCraftProfMilestones`, `invView` prior to the targeted image patch, and `txUI`. Different functions had explicitly intentional host/RC11 extensions (e.g. acquisition, image resolver, purchase protection).

The new `tests/rc11-ui2-compatibility.cjs` asserts existence of UI 2.0 merchant, inventory, crafting and visuals alongside RC11 hooks. This is a feature-contract test, **not** complete proof of browser interaction or full semantic parity of divergent branches.

## GitHub Actions evidence

Isolated verified run: https://github.com/Kuiki86/Valcrest/actions/runs/47450164214

- 10/10 host purchase checks
- 11/11 preview and persistence checks
- 8/8 transaction ledger checks
- 10/10 RC11 image resolver and renderer checks
- 7/7 UI 2.0 coexistence checks
- 37/37 RC11 rules tests
- 63/63 host checks, including 50,000 deterministic stress iterations

Total: 146 / 146 scripted assertions; stress iterations are tracked separately.

## Release blockers

- Real browser E2E that opens the live game, navigates the merchant modal and verifies item image/inventory.
- Browser multitab concurrent-commit safety beyond same-session transaction deduplication / saveGuard.
- Full semantic merge comparison with concurrent `main` and `ui/modular-interface-v2` changes after the captured base refs.
- Asset browser availability and all gameplay / economy balancing tests.
- Final coordinated main merge; `main` remains untouched.
