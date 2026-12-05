# Valcrest R9.3.8 – Wirtschafts- und Erwerbsregression

Stand: 2026-12-05. Isolierter Branch: `integration/rc11-r9-3-8-economy`; Ausgangspunkt: `ui/integration-main-v2`.

## Produktionsfreigaben

- Alle **108/108** Einträge in `data/rc11-rules.js` behalten `acquisitionEnabled=false`.
- Die fünf registrierten Kandidaten A04, A12, B14, B19, B23 werden ausschließlich in einer **flüchtigen Testkopie des Regelquelltextes** auf `true` gesetzt. Kein Produktions- oder Katalogpatch erfolgt.
- Das Produktionsregister `rc11RegisterCandidates`, die unveränderten Regel-Funktionen `acquisitionCandidates`/`acquisitionPick`, sowie die echten `priceOf`-`rawPrice`-`floorPrice`- und `sellOf`/`sellOf0`-Ausdrücke werden aus dem Spielhost ausgeführt.

## Exakte Kandidatenpreise (Basiswert, Kupfer)

| Kandidat | Grundpreis (Kupfer) | Händlergruppe | Beutetyp / Mindeststufe |
| --- | ---: | --- | --- |
| IX-A12 | 4.000 | hextech | werkzeug, selten / normal |
| IX-B14 | 8.000 | ruestung | ruestung, selten / normal |
| IX-B19 | 23.000 | ruestung oder arkan | ruestung, episch / elite |
| IX-A04 | 32.500 | hextech | werkzeug, legendär / boss |
| IX-B23 | 55.000 | arkan | ruestung, legendär / boss |

Kandidatenpreise entsprechen dem kanonischen Katalog und der Produktionspreisberechnung. Dynamische Marktaufschläge, Ruf, Charisma, Handelsfähigkeit und Berufsboni verändern den Preis, der Mindestpreis bleibt wirksam.

## Erfolgreiche Test-Gates

CI: https://github.com/Kuiki86/Valcrest/actions/runs/47451526897

- Kaufregression: **10/10**
- Kaufvorschau/Persistenz: **11/11**
- Transaktionsledger: **8/8**
- Grafiken/Renderer: **10/10**
- UI-2.0-Kompatibilitätsvertrag: **7/7**
- RC11-Wirtschaft und Erwerb: **14/14**
- RC11-Regeln: **37/37**
- Kampfhost/Stress: **63/63** (einschließlich **50.000** deterministischen Ereignissen)
- Gesamt: **160/160** Skriptprüfungen.

Erwerbsstichprobe: **400.000** deterministische Ziehungen (fünf Kandidaten × Händler/Beute × 40.000). Resultate lagen in den Toleranzen 15 % bei qualifiziertem Händlerbestand beziehungsweise 10 % bei qualifiziertem Beutewurf. Nicht geeignete Händlergruppen, Raritäten, Beutetypen, Gegnerränge und nicht registrierte Kandidaten bleiben ausgeschlossen.

Weiterer Test: Verkaufserlös liegt unter aktuellem Kaufpreis; bei `paid` gilt höchstens der tatsächlich gezahlte Betrag; bei `pool` maximal 80 % des investierten Herstellungswertes. Das sind isolierte Formelausführungen, **keine vollständige mehrtägige Progressions-/Einkommenssimulation**.

## Freigabegrenzen

- [x] Preise/Grundwerte und Erwerbskontexte verifiziert
- [x] 400.000 kontrollierte Ziehungen mit Testfreigaben
- [x] Formelseitige No-Arbitrage-Grenzen geprüft
- [x] Rückwärtsregressionen und Stresstests grün
- [ ] Wirtschaft über mehrtägigen Spielverlauf, Händlerbestandsrefresh und Einkommensquellen simulieren
- [ ] Echte Browserkäufe inklusive Speichern/Laden
- [ ] Tabübergreifende atomare Transaktionskontrolle
- [ ] Einzelne RC11-Effekte gemäß Freigabevertrag vollständig abnehmen
- [ ] Gesamtmerge mit parallelen UI-/Hostentwicklungen

**Kein Produktiv-Release und keine Änderung von `main`.**
