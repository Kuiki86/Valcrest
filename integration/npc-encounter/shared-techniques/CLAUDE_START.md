# Gemeinsame NPC-/Helden-Techniken – verbindlicher Entwicklungsvertrag

Nutzerentscheidung 28.12.2026: NPC-Techniken sollen später auch dem Helden gelehrt werden können. Gilt für alle Gegnergruppen, auch spätere Elite/Bosse, soweit anatomisch/ausrüstungs-/magisch erlernbar. Keine automatische Übernahme von Boss-Skripten, Speziesmerkmalen, Aggro-/Fraktionsregeln, KI-Gewichtungen oder angeborenen Passiven als Spielertechnik; diese Fälle einzeln zur Entscheidung stellen.

## Quellen und Anschluss
- #452 Gruppe A und #453 Gruppe B bleiben eigenständige Drafts. `techniques.json` enthält familienbezogene Quell-Aliase, nicht 147 neue globale Techniken. Gleichnamige Varianten mit abweichenden Werten sind bewusst getrennt, z.B. Finte/Riposte/Nachladen. A: bestätigtes APPROVED_DESIGN.md plus Variantenprioritäten; B: abilities mit unveränderten Effekten/CD. Quell-Head-SHAs im Katalog.
- #454 Equipment: gemeinsame Inventar-/Munition-/Wurf-/Fallentechnik; Ressourcen immer aus tatsächlich handelnder Instanz. Keine neue Waffe oder zweite Zauber-/Status-/RK-Engine.
- Main `data/app/01-basis.js`: WMT, WMP, WMW, wmList, wmRun, wmRank, wmWeg, wmU. Native Spielerfreigabe über Waffenmeisterschaft, bestandene Prüfung oder Weg. Native Run-/Legal-Funktionen derzeit H()/C()/S()-gebunden; niemals unverändert in NPC-Kontext aufrufen.
- `data/app/03-fortschritt-welt.js`: squireBowReward / squireDuelReward, transaktionale Prüfung, persistierte S.lanze.bogen/duell, keine doppelte Belohnung. Lehrmeister/Prüfungen anschließen an existierenden Lern- und Save-Host; keine zweite XP-/Charakterprogression. Neue Lehrer, Kosten, Mindeststufe/Rang und Prüfungsdetails bleiben Abnahmeentscheidungen.
- `data/app/04-kampf.js`: attack/attack0, enemyTurn, hitEnemy/hurtHero, gHeroMove, Reaktions- und Positionshost. Shells für Held/NPC, ein gemeinsamer Effekthandler. Spellcraft-Kerne und Echoes bleiben getrennte bestehende Systeme.

## Pflichtfelder bei Weiterentwicklung
1. Ein kanonischer Technikschlüssel nach Paritätsprüfung, Quellalias, gemeinsamer Effekt/Legalität/Trigger, Zielrelation und Waffe/Reichweite. Abweichende NPC-Werte nur als explizit bestätigter Parameter desselben Effekts oder getrennte Technik, kein stilles Überschreiben des bestehenden Heldensystems.
2. Schauspieler-spezifische Voraussetzungen und Ressourcen; cooldown/once/action/reaction aus nativem Host, nicht parallel. Reaktion darf nicht zusätzliche Reaktion rekursiv auslösen. Keine Gratisaktion durch Wurf oder durch Lernvorgang.
3. Hero-Lernangebot (Meister/Schule/Prüfung/Lehrschrift als Vorschlag), Lerngate, einmaliger persistenter Nachweis und vorhandene Technik-UI mit Info. Gegnerbesitz allein schaltet keine Technik frei. Alte Saves ohne neuen Nachweis bleiben unverändert. Bereits erlernte native Technik behält ihre Freigabe und erhält keine doppelte Belohnung.
4. Gemeinsame Positiv-/Negativtests für Held und NPC: Treffer/Miss, Kosten, Cooldown, Immunitäten, RK/Schutz, Waffe/Munition, Sicht, Reichweite, Gegenreaktionen, Lernen/Save/Reload/Grants. Nur nach Freigabe aktivieren.
5. Native Kandidaten im Katalog sind Vergleichspunkte: z.B. Rüstungsbrecher im aktuellen Heldensystem senkt RK, bestätigter NPC senkt Schutz. Daher nicht automatisch mappen. Existierende Heldentechnik bleibt bis Freigabe unangetastet.

## Prüfung
`node integration/npc-encounter/shared-techniques/validate.cjs` (Daten und fail-closed); sobald Gruppe A/B zusammen verfügbar sind, beide variants.json als Argumente übergeben. Neue Gruppen verpflichtend ergänzen. Keine Runtime-Aktivierung in diesem Draft, kein Merge/Live. 
