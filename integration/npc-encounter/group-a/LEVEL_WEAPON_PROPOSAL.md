# Gruppe A – lokale Level- und Waffenwert-Prüfung – Autorabnahme
Referenz #452 1d3e1845d623db4d064603aae82c5d6ee222fd1f und #454 5e12974df26a6cebff005ad24e632fb585594f48 mit isoliertem Profil-Overlay.
**Nicht zur Produktion freigegeben.** Skalierung und Waffenwerte vom Autor bestätigt. Native Anbindung lokal umgesetzt; produktive Freigabe offen. Kein weiterer Upload vor grüner CI.

## Abgenommene Regeln
- LP: bestätigte Level-1-LP + 3 pro höherer Stufe, wie die bisherige generische Normalgegner-Skalierung.
- Mana: bei Basis 0 weiterhin 0. Bei Paladin mit 12 Basis-Mana + 2 pro höherer Stufe (analog zur bisherigen Magierprogression keine neue Freischaltung).
- Attribute und Bewegung behalten die bestätigten Referenzwerte; Stufen verändern die RK nur gemäß gemeinsamer Regel. Kein pauschales Attributwachstum. Bestätigte Schläger-Variabilität ±2 Attribute / ±10% LP wird später deterministisch mit expliziter Verteilung und Seed umgesetzt; keine anderen Familien damit versehen.
- Mindestlevel aus Profilen weiterhin als vorgeschlagene Encounter-Gates; kein unterleveliges produktives Spawning. Level-1-Referenz aller 12 Familien ist nicht gleich Encounter-Freigabe.
- Waffendefinition und Instanz: tatsächliche Würfel aus IT, das dort hinterlegte Angriffsattribut (Finesse = max STR/GES wie Held), Schadensmodifikator aus Attribut + vorhandenem Item-Bonus, keine zweite pauschale Würfel-/Schadenskomponente. Basisproficiency wie vorhandener Held (`2 + floor((Level-1)/4)`) als Vorschlag für Normalgegner. Held-Abwehr bleibt `heldAtk` (−3), Gefährten behalten ihre bestehende Gegenrechnung. Unbewaffnet nur explizite Variantenauswahl; 1W4 wie nativer Faustschlag als Kandidat. Nach Wurf kein heimlicher Fallback auf Fäuste.
- Fernkampfreichweite/LOS/Munition aus vorhandenem nativen Resolver statt frei erfundener Reichweite. Dual-Wield, Technik-/Skillboni, Affixe ausser dem tatsächlich erzeugten Instanzbonus, Elemente, Bossregeln, Sonderangriff und aktive Schadensreduktion später separat anbinden.

## Lokal nachgewiesen

Die isolierte Testkopie setzt LP und Mana, Angriff, Schadensbonus und Waffenwürfel markierter Normalgegner. Die Stufenprojektion ist vom produktiven Spawn getrennt. Der Test native-level-weapon-plan.test.cjs prüft alle zwölf Familien und 64 gewichteten Waffenpfade. 62 Projektionen einschließlich ausdrücklich waffenloser Pfade stehen zur Verfügung. Die zwei übrigen bleiben gesperrt. Die 520 Prüfungen ersetzen keine Abnahme der produktiven Begegnungen.
