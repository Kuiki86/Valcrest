## Befund am gepinnten Host
- `data/app/04-kampf.js`: `mkEnemy` erzeugt generische Werte (LP, RK, Angriff, Schadenswürfel, Level/Tier); Familien-ID, Varianten-ID, Inventar und Ausrüstung werden vom Profilplan nicht nativ übernommen. `startCombat` nutzt bisher generische Begegnungen. **Kein Profilspawn nativ aktiviert.**
- RK: vorhandene Gegner-RK nicht zusätzlich um Rüstungs-RK erhöhen. Actor-neutralen Selektor nach neuer Regel (GES-Modifikator, legitime Boni, Level, RK-Grenze; überschüssiger Schutz) verwenden. Vergleichsmatrix alt/neu für ungepanzerte, gepanzerte, Schild- und Levelgrenzen; Trefferchance und Schutz separat protokollieren.
- `enemyTurn` hat generische Rollen; Prioritäten im JSON sind keine registrierten Aktionen. NPCs dürfen weder Spielerinventar noch Heldenmana, Reaktionsbudget oder globale Cooldowns mutieren. Gemeinsame Treffer-/Status-/Bewegungs-/Reaktions-Engines verwenden.
- `victory` nutzt generische Beuteberechnung. Ausrüstung, verbrauchte und verbleibende Munition, Geld, Schlüssel und Echo-Ausnahmen müssen per Instanz und einmalig aufgelöst werden. Kein Stack-/Quest-Duplikat; kein Loot nach Festnahme/Flucht ohne explizite Regel.
- Native reguläre Item-IDs in PR #454 Welle 1 existieren **nur im separaten Draft**. Nach dessen Abnahme die stabilen IDs übernehmen, nicht `makeItem` mit Labels oder Platzhaltern aufrufen. Geblockte Ausrüstung bleibt sichtbar; keine heimliche Gewichtsnormalisierung, kein Ersatz ohne Freigabe.
- Persistenz: Familie, Variante, Seed, Gear/Munition, Cooldowns, Aktionsflags und abgeleitete Werte an Gegnerinstanz; alte Saves weiterhin generisch lesbar; Save/Load während Begegnung und nach Abschluss testen.
- P0: Registry + spawn adapter, RK/Damage reconciliation, actor-neutral gear/actions, deterministic instance loot. P1: Familienmechaniken und Encounters; P2: Browser-/Save-/Altgegner-Regression. Keine Elite/Boss-Erweiterung vor eigenem PR.
## Porträtanbindung
Neue WebP in nativem `img/` (384 × 384), `IMGS` registriert, exakte Profilnamen im bestehenden `GTYPES`-Fallback vor generischen Typen; bereits vorhandene exakte Bilder und Boss-Sonderregeln bleiben vorrangig. `portrait-manifest.json` ordnet allen Varianten ein Familienporträt zu. Nicht jede Variante erhält individuelles Artwork. Mehrdeutige Namen Messerwerfer/Speerwerfer werden bewusst nicht als neue Name-Aliasse eingetragen; der spätere Spawnadapter muss die stabile Familien-ID zur Porträtwahl vor dem Namensfallback heranziehen.
Test: `node integration/npc-encounter/group-b/validate-portraits.cjs`; bestehende Designvalidatoren erneut ausführen. Kein Nachweis der nativen Kampfmechaniken oder Browserfreigabe.
## Familien-Gates B
| NPC | Native Abnahmefälle |
|---|---|
| 013 Bogenschütze | Spezialpfeile aus nativer Registry, Doppelschuss verbraucht zwei, Rückzug/Deckung/Distanz und Reservewaffe. |
| 014 Armbrustschütze | Kompatible Bolzen, Nachladen; durchschlagende Bolzen, Blutung nur bei nichtmetallischer Rüstung nach bestätigter Regel; Metallschutz und Fehlschlag prüfen. |
| 015 Jäger | Tiergefährte separat als Instanz, gültige Position, Besitz/Aggro, keine doppelte Beute; Wolffigur im Porträt ist illustrativ, kein Spawnversprechen. |
| 016 Hextech-Schütze | Runenmunition, Überhitzung, kompatible zufällige Hextech-Items mit nativen Boni ohne Stapelduplikation; keine im Host erfundene Bonus-ID. |
| 017 Fallensteller | Native Fallenobjekte, vorbereiteter Hinterhalt, Platzierung/Kollision/Einmalauslösung/Persistenz. |
| 018 Wurfwaffenkämpfer | Exklusive Reserveverteilung 30 % Dolch, 60 % Schlagring, 10 % nichts; Wurfbestand, Verbrauch, Wechsel und tatsächliche Restbeute. |
