# Gruppe A – native Ausrüstung, Prüfstufe 1

Referenz: #454 W15, Commit `8bdb39af9c10569c720faca2f256bca05e30511a` (nicht auf main). Gruppe A bleibt eigener Draft #452. Keine Änderung der freigegebenen 12 Familien, 46 Varianten und 64 gewichteten Waffenpfade.

## Ergebnis
62 von 64 Pfaden haben eine exakte native Definition mit kompatibler Handbelegung oder sind ausdrücklich unbewaffnet. Nicht umgewichten oder durch andere Waffen ersetzen:
- NPC-001 Improvisierte Waffe: 15 % gesperrt, genaue Definition fehlt.
- NPC-007 Handarmbrust: 10 % gesperrt, genaue Definition fehlt; bestätigte Einhandregel.

Alle anderen Familien: 100 % ihrer Waffenpfade zuordenbar (nicht gleichbedeutend mit vollständig freigegebenen Ausrüstungswürfen).

## Technische Grenze
- Der alte Planner bleibt standardmäßig unverändert/gesperrt. Der optionale Adapter prüft reale IDs, Handbelegung, Rüstung, Zusatzgegenstände, Munitionsregeln und explizite Gate-Freigaben.
- Native Vorbereitung verwendet makeItem und npcGearInit an einem abgetrennten Normalgegner. Reguläre Basisqualität 0 dient ausschließlich der expliziten Prüfstufe; keine neue Qualitätsverteilung.
- Unbekannte oder nicht freigegebene Regeln sperren das gewürfelte Ergebnis. Kein stiller Neuwurf, keine Umverteilung, keine Ersatzwaffe. Spezialmunition, Rüstungsverteilung, Gegenstandseffekte und DM-Schlüssel benötigen ihre eigenen Freigaben.
- Der Testbestand von 7 Pfeilen ist nur ein Fixture, keine Balancing-Entscheidung.
- Keine Änderung an Heldeninventar oder lebendem Gegner; keine Laufzeitaktivierung. UID-Kollision und illegale Offhand werden abgewiesen. RK, tatsächlicher Spawn, AI/Techniken sowie Save-/Loot-Lifecycle bleiben nächste Prüfstufe. Die native Referenz darf vor produktiver Aktivierung nicht ungemergter oder inkompatibler Code sein.
- Neue Waffen und deren Assets ausschließlich im getrennten Equipment-PR, sofern erforderlich.

## Reproduktion
`node integration/npc-encounter/group-a/native-equipment-gate.test.cjs` (66 Zusicherungen).
`node integration/npc-encounter/group-a/native-equipment-gate.test.cjs /pfad/zum/checkout-von-454` (106 Zusicherungen gegen echten Host; keine produktive Kampffreigabe).
