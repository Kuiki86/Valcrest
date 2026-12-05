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

CI für Preise, Erwerb und reale Host-Generatoren: https://github.com/Kuiki86/Valcrest/actions/runs/47451761244

- Kaufregression: **10/10**
- Kaufvorschau/Persistenz: **11/11**
- Transaktionsledger: **8/8**
- Grafiken/Renderer: **10/10**
- UI-2.0-Kompatibilitätsvertrag: **7/7**
- RC11-Wirtschaft und Erwerb: **14/14**
- Tatsächliche Händlerbestands- und Beutehostfunktionen: **5/5**
- RC11-Regeln: **37/37**
- Kampfhost/Stress: **63/63** (einschließlich **50.000** deterministischen Ereignissen)
- Gesamt: **165/165** Skriptprüfungen.

Erwerbsstichprobe: **400.000** deterministische Ziehungen (fünf Kandidaten × Händler/Beute × 40.000). Resultate lagen in den Toleranzen 15 % bei qualifiziertem Händlerbestand beziehungsweise 10 % bei qualifiziertem Beutewurf. Nicht geeignete Händlergruppen, Raritäten, Beutetypen, Gegnerränge und nicht registrierte Kandidaten bleiben ausgeschlossen.

Zusätzlicher Host-Test: **30.000** qualifizierte Neugenerierungen von Händlerbeständen sowie **40.000** Beutewürfe mit der isolierten Testfreigabe. Die gezählten Händlerquoten betragen 14,99 % (Hextech), 14,88 % (Rüstung) und 15,18 % (Arkan); qualifizierte Boss-Beutewürfe 10,63 % (Werkzeuge) und 10,37 % (Rüstungen). Unterqualifizierte Normalbeute lieferte 0 Treffer. Unveränderte Händlerbestände werden zwischengespeichert, pro Bestand höchstens ein RC11-Kandidat. Weitere 3.000 gesperrte Händlerbestände und 1.000 gesperrte Boss-Beutewürfe enthielten keinen RC11-Gegenstand.

Weiterer Test: Verkaufserlös liegt unter aktuellem Kaufpreis; bei `paid` gilt höchstens der tatsächlich gezahlte Betrag; bei `pool` maximal 80 % des investierten Herstellungswertes. Das sind isolierte Formelausführungen, **keine vollständige mehrtägige Progressions-/Einkommenssimulation**.

## Freigabegrenzen

- [x] Preise/Grundwerte und Erwerbskontexte verifiziert
- [x] 400.000 kontrollierte Regel-Ziehungen mit Testfreigaben
- [x] 70.000 weitere qualifizierte Host-Generierungen und 4.000 gesperrte Host-Kontrollen
- [x] Formelseitige No-Arbitrage-Grenzen geprüft
- [x] Rückwärtsregressionen und Stresstests grün
- [ ] Wirtschaft über mehrtägigen Spielverlauf, Händlerbestandsrefresh und Einkommensquellen simulieren
- [ ] Echte Browserkäufe inklusive Speichern/Laden
- [ ] Tabübergreifende atomare Transaktionskontrolle
- [ ] Einzelne RC11-Effekte gemäß Freigabevertrag vollständig abnehmen
- [ ] Gesamtmerge mit parallelen UI-/Hostentwicklungen

**Kein Produktiv-Release und keine Änderung von `main`.**
