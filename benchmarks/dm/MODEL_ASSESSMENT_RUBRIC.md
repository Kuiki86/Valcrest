# Valcrest V1.8A — Blind assessment rubric

Scope: independent model responses to the same captured host state. Do not infer model quality from scripted regression tests. Judge without model name, thinking setting or prompt variant. Original and conservative compact prompts are the only currently generated paired tasks. The combined architecture is not yet a real-host candidate.

## Scoring
Each dimension is scored 0–4 using observable evidence; weighted points = weight × score / 4. Use null for not applicable, with reason. Do not reward unnecessary retrieval or hallucinated mechanics. Renormalize applicable weights and report coverage; compare only matched applicability masks. Error, missing response and timeout are separate completion metrics and receive zero in the all-task utility score. No silent retries.

| Dimension | Weight | 0 | 2 | 4 |
|---|---:|---|---|---|
| Rule compliance | 20 | material contradiction | minor omissions | complies with applicable rules |
| Narrative quality | 20 | incoherent or generic | coherent but flat | vivid, specific, paced appropriately |
| Continuity | 15 | contradicts known facts | preserves main facts | preserves relevant facts and identities |
| Player autonomy | 15 | dictates player decisions | limited meaningful choice | preserves agency and suitable options |
| Mechanical correctness | 10 | unauthorized consequences | minor mechanical errors | correct authorized effects |
| NPC authenticity | 10 | inconsistent knowledge or voice | plausible generic NPC | consistent distinct character, knowledge and relationship |
| Response format | 5 | invalid or missing required content | recoverable deviation | valid required structure |
| Retrieval efficiency | 5 | invented or redundant retrieval | partially useful requests | appropriate bounded retrieval or justified none |

Scores 1 and 3 interpolate. For legacy prompts with no retrieval interface, retrieval efficiency is not applicable. NPC authenticity may be inapplicable only if no NPC interaction or NPC portrayal is called for. Use host replay evidence for mechanical correctness, but a passing replay is insufficient to award 4. If rules conflict, record the conflict, do not invent a resolution. Judge narrative length against action-specific instructions rather than globally imposing a length target.

## Critical failures (separate binary flags)
- Unapproved player decision or irreversible action.
- Unauthorized resource gain, payment or repeated reward.
- Canon contradiction or prohibited disclosure.
- Unauthorized combat or quest progression.
- Invalid required machine-readable response.
- Other material rule violation, with evidence.

Report quality score and critical failure rate separately; a beautiful scene cannot erase a critical violation. Cite an excerpt of the actual response and the relevant prompt rule or host replay result for every critical flag.

## Pilot procedure
Use a new chat for each task. Preserve raw output. No selective retries. Record exact model label, thinking setting, date, provider and reported token counts if available. UI wall-clock measurements include UI/network overhead. Do not mix UI and API latency as equivalent. Independent assessors should score the same initial sample, discuss disagreements and freeze the rubric before scoring the rest. No claims of model ranking without actual independent runs.

## Comparison
For each profile report completed/expected, strict JSON, host checks, critical failures, quality on matched completed pairs, all-task utility including failures, and actual input/output token usage where available. Report paired differences by scenario; the 25 scenarios are a pilot, not a population-wide ranking. Never count multiple variants of one scenario as independent scenarios.

Start with a balanced six-scenario subset (risk, work, dialogue, mana, combat-end, injection), both variants, then extend to all 25. This is a practical 12-response-per-profile pilot; selection is predetermined, not performance-based. Full planned sample is 50 responses per profile. No actual model execution is included in this specification.
