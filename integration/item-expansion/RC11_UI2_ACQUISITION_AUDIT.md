# RC11 – Grafik- und Erwerbsabnahme für UI 2.0

Basis: b899aed4e94c7fde887d0f01e7888a2c17aee7b0.

## Verifizierter Stand
- 108 Katalogeinträge, alle acquisitionEnabled=false.
- 97 Grafikreferenzen auf Archivmitglieder, 11 V1.5-Pfade im Git-Baum vorhanden.
- Alle fünf registrierten Kandidaten referenzieren Archivmitglieder, keine gleichnamigen Einzeldateien im Git-Baum.
- Host registriert feste Seltenheit und berechnet Grundwert aus priceCopper / (50 * rarityMultiplier).
- shopStock und rollLoot nutzen den zentralen Resolver; UI darf keine zweite Erwerbslogik implementieren.

## Grafikvertrag
Archivmitglieder aus dem kanonischen ZIP unverändert extrahieren, auf WebP-Signatur und eindeutige Namen prüfen und unter assets/items/rc11/ bereitstellen. Dies ist ein vorgeschlagener neuer Zielpfad, noch nicht implementiert. V1.5-Dateien über ihre bestehenden Pfade referenzieren. Keine fehlenden Grafiken durch falsche Motive ersetzen. Keine ZIP-Archivpfade an img src übergeben. Die UI soll die zentrale Grafikzuordnung nutzen; bestehender Fallback bleibt erhalten. Keine Layout-/CSS-Änderungen in diesem Arbeitspaket.

## Preise und Freigabe
| ID | Kupfer | Gold | Freigabe |
|---|---:|---:|---|
| IX-A12 | 4000 | 8 | gesperrt |
| IX-B14 | 8000 | 16 | gesperrt |
| IX-B19 | 23000 | 46 | gesperrt |
| IX-A04 | 32500 | 65 | gesperrt |
| IX-B23 | 55000 | 110 | gesperrt |

15% pro neu generiertem geeignetem Händlerbestand und 10% pro qualifiziertem Beutewurf sind bedingte Wahrscheinlichkeiten, keine globalen Fundraten. Für den Balance-Test zusätzlich Bestandsrefresh, Beutetyp, Gegnerrang, Seltenheit, Handelsmodifikatoren und Einkommen erfassen. A04 bleibt bis zur automatischen Aktivierung vor dem Gegnerzug gesperrt. Die anderen Kandidaten bleiben bis zur jeweiligen vollständigen Einzelabnahme gesperrt.

## Abnahme
- [ ] Archivextraktion und echte Bilddateien verifiziert
- [ ] Grafikresolver in gemeinsamem UI-Datenvertrag eingebunden
- [ ] Händler/Beute mit temporärer Testfreigabe in isolierter Umgebung geprüft
- [ ] Preis- und Progressionssimulation
- [ ] UI 2.0 gemeinsame Browserregression
- [ ] Individuelle Freigabe nach bestandenen Gates

Dieser Audit ist keine Produktionsfreigabe und kein neuer Kampf-Testlauf.
