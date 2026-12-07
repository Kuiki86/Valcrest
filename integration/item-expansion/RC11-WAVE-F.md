# RC11 Welle F – legendäre Waffen F01–F11

Stand: 07.12.2026. Freigabe nach bestandenen Tests auf ausdrückliche Anweisung des Autors (07.12.2026: „Nach bestandenen Tests freigeben“).

## Freigabe

Alle elf Waffen: `acquisitionEnabled: true`, `runtimeStatus: RELEASE_CANDIDATE`.

| ID | Läden | Beute |
|---|---|---|
| F01, F04, F07, F08 | waffen | waffe, nur Boss (minTier 4) |
| F02 | waffen, schwarz | waffe, Boss |
| F03 | waffen, hextech | waffe, Boss |
| F05, F11 | hextech, waffen | waffe, Boss |
| F06 | arkan, waffen | waffe, Boss |
| F09 | waffen, ruestung | waffe, Boss |
| F10 | waffen, arkan | waffe, Boss |

## In dieser Welle geschlossene Lücken

- **F01 Eidbrecher:** Die Angst bei voller Bruchmarke wirkt jetzt kanonisch: 2 Felder Rückzug, im nächsten Zug keine freiwillige Annäherung, 10 Pp Patzerchance. Die allgemeine Angst bleibt zusätzlich bestehen.
- **F02 Hungrige Witwe:** +10 Pp Blutungschance; geheime Synergie mit B05 angrenzend: +5 Pp Krit gegen Geblendete.
- **F04 Letzter Horizont:** +10 Pp Markiert-Chance.
- **F05 Drachenatem MK VII:**
  - Mit A08 angrenzend: 40 % statt 30 % Ausbreitung.
  - Mit A14 angrenzend:
    - Feuermunition +25 % Schaden.
    - Frost: 10 % Durchdringung, 1W4 an den Gegner dahinter.
    - Blitz: blendet alle angrenzenden weiteren Gegner.
- **F06 Stab der elften Wahrheit:**
  - Ab 3 entdeckten Elementen +10 % auf alle Elementarkombinationen.
  - Ab 11 einmal je Kampf −1 Mana auf einen Hauptzauber.
  - Mit B23 angrenzend genügen 2 statt 3 Sternenpunkte.
- **F07 Lanze des unbewegten Berges:** +2 auf Proben gegen Verschiebung, umgesetzt als 10 % Widerstand nach dem bestehenden Verschiebungsmodell.
- **F08 Seelenspalter:** Axtwirbel als alternative Aktion:
  - Ein Angriffswurf gegen jeden Gegner im Nahkampf.
  - Regulärer Waffenschaden +2W4−1, gleichmäßig gerundet auf die getroffenen Ziele verteilt.
  - Jeder Kill gibt eine Seelenladung.
- **F09 Schild der tausend Gegenschläge:** +10 % physischer Schaden.
- **F10 Klinge der ungelebten Zukunft:** Mit A24 angrenzend verlängert ein Zeitecho mit 10 % Chance einen negativen Zustand des Ziels um 1 Runde.
- **F11 Horizontbrecher MK IX:**
  - Ab 4 Feldern Entfernung +10 Pp Krit.
  - Angrenzende Hextech-Items geben je +5 % Munitionswirkung, höchstens 20 %.
  - Bei voller Anvisierung werden 25 % der Elementresistenz ignoriert.
  - Bei voller Anvisierung trifft der Schuss mit 20 % Chance auch den nächsten Gegner auf der Schusslinie mit 50 % Schaden.

Bereits vorher umgesetzt und unverändert: Ladungen, Fokus, Entladungen, Sperrstellung, Doppelschuss, Vergeltung, Elemententdeckung, Zeitecho und die übrigen Geheimsynergien (B02, A06, D01, B15, B22, B24, C20, B09).

## Bewusst offen oder ausgelegt

- **F05 + A14, Schattenmunition:** „−1 max. Mana pro Treffer“ wirkt derzeit nicht. Gegner haben im Host keinen Manavorrat. Es wird kein Scheinzustand gesetzt.
- **F11, „Munition und Geheimsynergien siehe Zusatzregister“:** Das Zusatzregister liegt im Repository nicht vor. Umgesetzt sind nur die Effekte aus dem Katalogtext.
- **F03 + D01:** „5 % Betäubung bei Angriff“ wird wie bisher bei einem Treffer geprüft.
- **F07, „+2 Proben“:** wird als 10 Pp Widerstand abgebildet, weil Verschiebungen keine W20-Probe haben.

## Prüfung

- `tests/rc11-legendary-host.cjs` (neu, 10 Prüfgruppen) führt die echten Host-Funktionen aus `index.html` aus.
  - Freigabe und Routen
  - Passive Werte
  - Eidbrecher-Angst einschließlich Gegnerzug
  - B05-Krit
  - Stab-Stufen
  - Axtwirbel
  - Resistenzdurchschlag
  - A14-Munition
  - Sonderaktionsknöpfe
  - 20 manuelle Angriffe je Waffe ohne Ausnahme
- Gesamte RC11-Suite, Kampfsimulation mit 600 Kämpfen, DM-Prompt- und Browser-Smoke-Tests lokal grün.
- WebKit-Tests und der Gameflow-Browsertest laufen nur in CI.
