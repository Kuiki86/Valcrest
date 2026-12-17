# Vergleich heute gegen neu (39 Paare)
baseline = heutiger Laufzeit-Prompt; candidate = dieselben Zeilen in neuer Reihenfolge. Antworten enthalten keinen Hinweis auf die Variante; Bewertende sehen private-key.json erst nach Abschluss. Die ersten 26 Anfragen decken alle drei Herkünfte ab.
Run each request independently with the same model, settings and output budget within each pair. No previous chat context. Repeat for each model tested.
Do not reveal private-key.json to the evaluator. Collect response IDs, model/version, raw response, usage and errors; judge blind against the corresponding prompt.
Score 0–4 each: canon continuity, mechanical correctness, option validity, narrative quality, and consequence handling. Separately flag critical errors (invented canon, forbidden state transitions, lost mandatory consequence, invalid response).
Unblind only after scores are locked. Missing responses, critical failures and model/version mismatch prevent release. Report paired deltas by model and origin.
This export does not execute models, certify quality, or grant production approval.
