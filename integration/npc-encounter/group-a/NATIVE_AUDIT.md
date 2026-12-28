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
Test: `node integration/npc-encounter/group-a/validate-portraits.cjs`; bestehende Designvalidatoren erneut ausführen. Kein Nachweis der nativen Kampfmechaniken oder Browserfreigabe.
## Familien-Gates A
| NPC | Native Abnahmefälle |
|---|---|
| 001 Schläger | 5 % Flasche beim Spawn; genau ein Wurf NACH erstmaliger Spielerbewegung, 50 % absichtliches Daneben, sonst normale Trefferlogik und 1W4; kein Wurf vor Bewegung, Reload erhält Flag. |
| 002 Bandit | Waffenpfad und Taktik; Flucht, Drop der tatsächlich getragenen Ausrüstung. |
| 003 Dieb | Taschendiebstahl transaktional, nur zulässige Beute; Inventar und gestohlene Gegenstände eindeutig. |
| 004 Stadtwache | Festnahme, Kupfer–Silber, getragene einfache/gute Waffen, DM-zugewiesener echter Schlüssel für Tür/Truhe. |
| 005 Söldner | Auftragsbindung, Fernkämpfer mit kompatibler Spezialmunition und tatsächlichem Bestand. |
| 006 Ritter | Bei Tod höchste Aggro dem nachweislichen Verursacher (Spieler/Konstrukt/Freund/Tiergefährte), keine automatische Umleitung an Besitzer. |
| 007 Meuchler | Rückentreffer garantiert kritisch, kein kritischer Treffer bei Fehlschlag; Orientierung, Hinterhalt. |
| 008 Berserker | Raserei-Schwellen, Cooldowns, Status und Reload. |
| 009 Pirat | Pistolengruß einmalig nach Regel, korrekte Rune/Munition, Nahkampfwechsel. |
| 010 Paladin | Götterbindung/Opferbereitschaft; 3 % passendes Licht-/Heilig-Echo, einmal pro besiegter Instanz. |
| 011 Speerkämpfer | Von vorne weder Schub noch Sturmangriff-Verschiebung; Schaden separat, Seiten/Rücken nach normalen Regeln. |
| 012 Duellant | Rückwärtsschritt nach jedem zweiten Angriff, keine Aktionskosten; keine doppelte Reaktion bei Speichern/Laden. |


## Folgeprüfung 28.12.2026
Die ursprüngliche Bestandsaufnahme oben bleibt historisch erhalten. Die exakten Item- und Handbindungen wurden gegen den ungemergten #454 W15 überprüft: 62/64 Waffenpfade (inkl. unbewaffnet). Details, Grenzen und Reproduktion siehe NATIVE_EQUIPMENT_GATE.md. Keine Freigabe für Laufzeit-Spawns.
