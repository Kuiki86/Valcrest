# F-030 Elementarschilde – KONZEPTIONELL GENEHMIGT
Bestandsabgleich: KONZEPT.md, ENTSCHEIDUNGEN_1.6.md, ZAUBER_BESTANDSAUDIT_1.6.md; Main c46ab8b9432612ee90de8580d900cd48de08b3a7, data/app/01-basis.js CORES, TRAITS; data/app/04-kampf.js Schildzweig. Bestehende refl_phys, refl_mag (doppelte Absorption Elementarschaden und 50% Reflexion), spiegel, dornen bleiben unverändert. Regenerierender Schild, Lebensbastion, F-029 und Sphärenkonter nicht duplizieren. Kein neuer Grundkern; 10 vorgeschlagene Fusionsprofile mit arkanschild. Arkan bleibt beim vorhandenen Kern. Vor Integration ungeklärte ältere Kernpaare prüfen.

| Profil | Zweiter Kern (ID) | Zusatzwirkung |
|---|---|---|
| Flammenschild | funke | Feuer/Wärmeschutz, Kontaktentzündung brennbarer Objekte |
| Frostschild | frostsplitter | Frostschutz, Nahkampfangreifer verlangsamen |
| Donnerschild | funkenkugel | Blitzschutz, Kontaktentladung an leitfähige Objekte |
| Steinschild | steinhaut | Erdschutz und verstärkte physische Nahkampfabsorption |
| Sturmschild | klingensturm | Windschutz und verstärkte physische Fernkampfabsorption |
| Naturwall | dornen | Naturschutz, Nahkampfangreifer festhalten |
| Sonnenschild | heiligeslicht | Lichtschutz, Lichtaura, Blendung, Lichtschaden an Untoten bei Kontakt |
| Schattenschild | loafluch | Schattenschutz, Lichtdämpfung |
| Blutschild | blutpakt | Blutschutz, neue Blutungen bei abgefangenem Treffer verhindern |
| Leerenschild | leerenblick | Leerenschutz, begrenzter Widerstand gegen Sphärenstörungen |

Vorgeschlagene Balancingwerte: F I–IV beide Kerne M2/3/4/5; Schildpunkte 10/14/18/22; Absorptionseffizienz passendes Element 2/2.5/3/4 (absorbierter Schaden pro verbrauchtem Schildpunkt); Dauer 2/3/4/5 Runden bzw. Minuten; Grundkosten 3–5 (Zweitkern 2 Mana) bzw. 4–7 (Zweitkern 3 Mana: Naturwall, Leerenschild) gemäß core.js mit arkanschild als Primärkern, vor weiteren Modifikatoren; 1 Aktion, selbst, keine Konzentration. Andere Schäden 1:1, Steinschild/Sturmschild jeweils 1.5 für passende physische Nah-/Fernkampfschäden. Spezialeffekte nur bei passendem Kontakt bzw. absorbiertem Treffer, höchstens einmal pro Schild und Runde, keine rekursiven Procs. Auraeffekte kontinuierlich solange Schild aktiv. Detailwerte für Statuschance/Entladung/Blendung/Lichtdämpfung noch offen; bestehende Licht-, Status- und Umweltmechaniken verwenden. Keine Multiplikation mit refl_mag, keine parallelen F-030 Profile oder unendliche Regeneration; Wechsel ersetzt F-030 Restbudget. Alt-Schildregeln unverändert, andere Schildquellen separat erhalten; Reihenfolge vor Integration festlegen. Nullzone unterdrückt, Dauer läuft; Gezielter Bann beendet; keine automatische Reflexion. Schäden/Resistenz nur einmal je Stufe der Pipeline; feste Rundung (ceil für Schildverbrauch), kein negativer Schildwert. Engine entscheidet, DM erzählt. Gemeinsame Shield/Absorption/Element Reaction/Status/Lighting/Effect Engines, keine zehn separaten Engines. Keine Implementierung/Git-Änderung; parallele Branches ungeprüft.

Nutzerabnahme: alle 15 Abnahmepunkte genehmigt, keine Änderungen. Konkrete Spezialeffektwerte weiterhin als Detailbalancing offen.
