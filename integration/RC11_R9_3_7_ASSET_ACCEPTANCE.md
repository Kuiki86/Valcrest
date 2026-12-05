# Valcrest R9.3.7 — RC11 asset integration acceptance

Date: 2026-12-05

## GitHub evidence

- Work branch: `integration/rc11-r9-3-7-main-assets` (created from `ui/integration-main-v2` at `4bde577dd1de6710aca01e5bef94e2c9fa89d965`).
- Source `main`: `f69f13a5d77848687414a74c4a0d26b2690b713f`.
- Final tested commit: `0eb4c0b3087b9efebbb4b4664fd8df68b73c2988`.
- Cherry-free, exact-object asset import: 5 existing WebP Git blobs + `data/rc11-item-assets.js` + `integration/item-expansion/RC11_UI2_ACQUISITION_AUDIT.md`. Original Git blob identifiers were retained.
- Image resolver loaded by `index.html` before host code and used by `vcShopPic`, `itemPic` and `vcWardrobeIcon`. Existing icon/image fallbacks remain.
- Fast-forwarded verified commit into `ui/integration-main-v2` with expected-head protection; `main` unchanged.

## Tested scope

GitHub Actions run on the isolated branch:
https://github.com/Kuiki86/Valcrest/actions/runs/47449480151

And post-fast-forward integration branch verification:
https://github.com/Kuiki86/Valcrest/actions/runs/47449554330

- 10/10 purchase regression
- 11/11 preview and persistence guard
- 8/8 ledger and transaction assertions
- 8/8 image resolver / file / host renderer assertions; all 16 referenced files present and have RIFF/WEBP headers
- 37/37 RC11 rules
- 63/63 host regression, including 50,000 deterministic host stress runs

Total: 137 test assertions, plus 50,000 stress iterations. These counts reflect test-case assertions, **not** complete user-facing browser scenarios.

## Pending gates

- Actual browser E2E with clicks, inventory state, and image loaded on a game screen.
- Explicit cross-tab locking/conflict handling: latest-save revision detection is not atomic.
- Reconcile competing `index.html` edits from `main` and ongoing `ui/modular-interface-v2`; no blind whole-file replacement.
- Prices, drops and individually gated RC11 release still require economy/integration evaluation.
- `main` release remains blocked until the above gates and full regression pass.

No RC11 acquisition restriction was removed in this integration.
