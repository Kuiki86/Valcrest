# Valcrest DM Benchmark V1.0

Isolated prototype. Production index.html unchanged. Source: index.html DMX (lines 1939–2035), buildPrompt/buildPrompt0 (2077–2200), dmSample and dmTier (2205–2222), as inspected at creation. The runner uses a compact manually derived prompt, NOT the live buildPrompt output or game-state validator. This measures controlled scenarios, not end-to-end integration.

## Run locally
Node 20+. Set the relevant API key in your local environment (GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY). Never commit keys or result files. Verify the actual model ID, free plan, remaining quota and billing configuration on the provider dashboard before each run. Groq and Gemini may charge on paid accounts; :free is enforced for OpenRouter but other providers cannot be verified automatically. No paid fallback or automatic retries.

Set DM_BENCH_QUOTA_CONFIRMED=yes only after verification. Example smoke test (model ID illustrative; verify availability):
```sh
DM_BENCH_QUOTA_CONFIRMED=yes node benchmarks/dm/runner.mjs gemini gemini-2.5-flash 3 1
```
Then run 25 cases, ideally 3 repetitions per model on separate days if quotas require. Default 10 seconds between successful calls; increase DM_BENCH_DELAY_MS to suit the account. HTTP failures are recorded; do not treat them as model-quality failures. Results include raw responses, strict JSON checks, usage when returned, and latency (non-streaming total, not time-to-first-token). Keep results local.

## Review protocol
Blind reviewers score each completed response from 0 to 4 on German prose/atmosphere (25%), character voice/emotion (15%), meaningful options/player agency (20%), canon and continuity (20%), semantic rule compliance (20%). 0=unusable, 1=major errors, 2=adequate, 3=good, 4=excellent. Weighted score = sum(weight * rating/4). Use two reviewers when possible. Report median and disagreement, not just mean. Compare identical cases and repetitions, and report missing/error cases separately. Automatic gates are partial structural checks and do not replace semantic review (particularly mana, failed rolls, secret lore, fabricated loot, surrender, heist and canon). Report gate pass rate separately; no rankings based on incomplete coverage. Suggested eligibility: all 25 cases covered, >=95% structural passes, zero critical state/agency violations in manual review. Thresholds are provisional.

## Next phase
Capture synthetic save states and actual buildPrompt output from the browser, pin the source commit, replay identical prompts through the real DMX adapter with explicit model IDs, then apply responses only to disposable copies using the actual game validation. Add multi-turn continuity, context-length stress, streaming and token-budget measurements. No live player saves. No provider keys in GitHub or browser exports. Do not merge based on the prototype alone.


## V1.1 runtime prototype
Ten synthetic fixtures use actual newGame, buildPrompt, dmTier, parseJSON, applyEffects and tx from an in-memory copy of index.html. The remaining 15 are compact V1.0 only. The runtime adapter is intentionally fail-closed on known source markers; no source changes or live save access. Browser requests are restricted to a short allowlist of local repository data files. No API keys enter this browser.

Install Playwright in a disposable checkout, not the production branch:
```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node benchmarks/dm/runtime.mjs selftest
node benchmarks/dm/runtime.mjs capture
# Replace CAPTURE.json with the actual capture filename; verify billing first.
DM_BENCH_CAPTURE=CAPTURE.json DM_BENCH_QUOTA_CONFIRMED=yes node benchmarks/dm/runner.mjs gemini gemini-2.5-flash 10 1
node benchmarks/dm/runtime.mjs replay REPORT.json
```
Review errors and completeness, not just pass counts. Runtime and compact scores are separate cohorts. SHA-256 pins index.html only, not external story datasets; record the checkout commit too. Runtime replay invokes the real transaction and effect functions but bypasses full UI, dmSample streaming/retries and pzFree; the fixture setup is synthetic and may not replicate all canon conditions. Do not treat this as end-to-end certification. The runtime harness and API runner have not yet been executed in this environment. No live results or model ranking are claimed. Next gate: run offline smoke tests, correct fixture/host compatibility, pin all input hashes, expand remaining fixtures and check negative controls before paying any API costs.
