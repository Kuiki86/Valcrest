# Bosse, Paket 1 (Entwurf freigegeben am 30.12.2026)

Im Spiel `data/app/04v-bosse-eins.js` (Technik, Eisenbart, Kurbelkopf, Gorrak, Stille Klinge) und `data/app/04w-bosse-finale.js` (Rattenkönig, Oberhaupt, Kern). Tests `boss-paket-eins` und `boss-paket-finale`.

**Für alle:** LP wie bei jedem Boss ((6 + 3 × Stufe) × 2,6). Schwere Angriffe werden eine Runde vorher angesagt; ihre Felder leuchten rot. Wird der Boss in dieser Runde betäubt, verpufft die Ansage. Flächen treffen bei gelungener Geschicklichkeitsprobe halb. Gefolge hat die halbe Stufe, trifft halb so hart und läuft davon, wenn der Anführer fällt. Reden ist eine Probe, jeder Versuch macht sie um 2 leichter. Kraftangriff und Raserei der übrigen Bosse gelten hier nicht. S = Stufe.

| Boss | Erster Abschnitt | Zweiter Abschnitt | Letzter Abschnitt | Schwach gegen | Zweites Ende |
|---|---|---|---|---|---|
| **Käpt’n Eisenbart Vorn** | bis 65 %: ruft Enterpiraten (höchstens zwei zugleich, drei insgesamt), +1W4 neben seinem Mann | bis 30 %: Gewitter auf drei Felder, 2W8 + S/2, im Wasser betäubt es, trifft auch seine Leute | Donnersprung 3W8 + S/2, danach eine Runde außer Atem: 50 % mehr Schaden, kein Zug | Erde | Aufgeben: festgenommen, gleiche Frucht und gleicher Ruf |
| **Kurbelkopf im Mech** | bis 50 %: Panzer nimmt 30 % vom Waffenschaden, Kanone fegt eine Reihe, 2W10 + S/2 | Überdruck: nach drei Runden Explosion, Umkreis zwei, 4W8 + S/2 | ab 25 % oder nach der Explosion steigt der Professor aus: ein Fünftel der LP, Pistole 1W8 | Erde | Überreden: `ueberredet` |
| **Gorrak Schädelspalter** | bis 65 %: Wut bis 5 (je 5 % mehr), Schädelspalter 3W8 + S/2 + Wut; daneben bleibt die Axt stecken: Wut weg, 40 % mehr Schaden | bis 30 %: Kriegshorn, zwei Ork-Krieger | Blutrausch: heilt sich um die Hälfte seines Schadens | keines; Festhalten oder Verlangsamen stoppt die Wut | keins; Zweikampf fordern (Runde 1 und 2): kein Horn, 20 % härtere Hiebe |
| **Stille Klinge** | bis 65 %: zwei Schatten, aus dem echten kommt ein Stich 2W8; Licht oder ein Treffer über 6 % der LP verhindert ihn | bis 30 %: zwei Trugbilder, vergiftete Klinge | Todesstoß nach zwei Runden, 5W8 + S; 12 % der LP Schaden brechen ihn ab | Licht | Kesh erinnern, nur Gossenkind und nur ohne Verrat; Sorrow wird nach der Niederlage verhaftet |
| **Rattenkönig** (HG24-S04) | bis 65 %: zwei Leibwächter decken ihn (40 % weniger) | bis 30 %: zwei Seile, Fallgitter 2W8 und Rattenflut 2W6, am Rand kappbar | Schuldschein: ein Drittel deines Schadens trifft in angesagten Runden dich, nie tödlich | keines | sein Angebot annehmen, ohne Probe; weiter im Urteilshof |
| **Oberhaupt** (HK24-S03) | bis 60 %: Hieb (70 % härter), Parade (halber Waffenschaden, Gegenstich), Finte (40 % mehr Schaden) | bis 25 %: je Haus eigene Regel | 20 % härter, 25 % verwundbarer | keines | Ergebung annehmen, ohne Probe |
| **Kern der Anlage** (HN24-S05) | steht still; Rinnen 2W8 + S/2 auf zwei Reihen, Wurzeln heilen und halten fest, Schild nimmt 40 % | ab 65 % Überlast | unter 30 % entladen die Rinnen alle zwei Runden | was sein Element schlägt, es wechselt | alle drei Systeme aus: stabilisiert; 0 LP: zerstört |

- **Schalter und Seile:** Am Rand des Felds, Knopf unter Taktik, wenn man daraufsteht. Mech und Kern (Intelligenz oder Geschick) verlieren beim Gelingen ihren Zug. Mech: Hebel = steht fest, Hiebe halb. Druckventil = keine Kanone, kein Überdruck. Stromkreis = 25 % mehr Schaden statt Panzer. Kern: Jedes ausgeschaltete System macht die übrigen 12 % stärker, den Energiestoß aber 20 % schwächer.
- **Häuser:** Corvus (Morvaine) kündigt zwei Hiebe an, einer ist echt, 2W10; der Blick darauf ist eine Weisheitsprobe und kostet keine Runde. Hedda (Ashgrove) hat eine Lanze mit Reichweite zwei, 3W6. Balthas (Drakemoor) holt zwei Söldner; auszahlen kostet 120 Kupfer je Stufe. Odilia (Vell) kämpft mit Gift und Blendpulver. Der Name erreicht den Spielleiter erst, wenn das Haus in der Geschichte enthüllt ist.
- **Was die Geschichte schon erledigt hat:** Der Spielleiter trägt es in `erledigt` ein: `leibwache`, `netz` beim Rattenkönig, `rinnen`, `wurzeln`, `schild` beim Kern. Diese Teile fehlen im Kampf. Ist der Kern ganz entkoppelt, streicht das Spiel den Kampf.
- **Platzhalterbilder** (`BOSS_BILD`): der Professor zu Fuß und der Kern. Alle anderen Bosse haben seit dem 31.12.2026 ihr Bild vom Autor. Ein eigenes Bild `img/gegner_<name>.webp` geht automatisch vor.

## Gemessen (30.12.2026, je 120 Kämpfe, Testheld nur mit Langschwert)

Anteil gewonnener Kämpfe. „Achtet nicht“ ignoriert jede Ansage, „achtet“ weicht aus und nutzt die nötigen Schalter, „gerüstet“ hat dazu Kettenhemd und zwei Tränke. Vorher lagen Eisenbart, Kurbelkopf, Gorrak und die Stille Klinge bei 0 bis 2 %.

| Boss | Stufen | achtet nicht | achtet | gerüstet | mit der Schwäche |
|---|---|---|---|---|---|
| Eisenbart | 9, 12 | 28–46 % | 55–67 % | 99–100 % | 63–83 % |
| Kurbelkopf | 9, 12 | 26–32 % | 74–75 % | 99–100 % | 94 % |
| Gorrak | 9, 12 | 4–19 % | 66–78 % | 98–99 % | – |
| Stille Klinge | 9, 12 | 68 % | 56 % | 96–98 % | 82–85 % |
| Rattenkönig, alles noch da | 12, 15 | 12–13 % | 20–32 % | 98 % | – |
| Corvus | 12, 15 | 65–68 % | 77–79 % | 98–100 % | – |
| Hedda | 12, 15 | 55–70 % | 75–77 % | 99–100 % | – |
| Balthas, Söldner nicht bezahlt | 12, 15 | 24–37 % | 25–35 % | 93–97 % | – |
| Odilia | 12, 15 | 66–69 % | 57–68 % | 96–98 % | – |
| Kern | 12, 15 | 0 % | 97–98 % | 98 % | alle Systeme abschalten: 56–66 % |
