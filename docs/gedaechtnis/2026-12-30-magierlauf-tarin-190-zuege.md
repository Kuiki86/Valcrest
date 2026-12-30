# Magierlauf mit Tarin, 190 Züge (30.12.2026)

**Gebaut:** EP als Anteil der Stufe, Etappen-EP, Akt 2 ohne Stufengrenze, Akt 3 ab Stufe 10 (Entscheidungen 228 und 233). Jetzt dazu: Nebengeschichten folgen erst dem wirklich begonnenen Akt, zu früh verlorene kommen zurück; ein Sieg schließt den Kampfauftrag vom Aushang sofort ab; angebotene Lager (Hängematte, Koje, Zelt) sind Schlafplätze; „Ich verspreche …“ nimmt Aufträge an; „breche nach … auf“ ist eine Reise.

**Wo:** `actNo`, `epTeil`, `epGegner`, `vcSchlafZiel` (03), `sqAuto`, `sqZurueck` (06), `slpGo`, `RX_LAGER`, `RX_ACCEPT`, `auftragFertig`, `combatOk` (02), `spkOf` (05). Test: `magier-lauf-browser`.

**Fallen:** `STY().arc.act` springt weiter, sobald ein Akt fertig ist, auch wenn der nächste noch an der Stufe hängt. Für „welcher Akt läuft“ immer `actNo()` nehmen. Nach Kämpfen übernimmt das Spiel nur Geschichte, keine mechanischen Felder; der Auftrag ist die einzige Ausnahme.

**Selbst festgelegt (bitte prüfen):** alle EP-Anteile; Lager gelten nur, wenn der Erzähler sie als Option anbietet.

**Offen:**

- [ ] Seereise und Niewinter (Akt 2, n2c und n2d) haben keinen eigenen Ort: Auf dem Schiff steht „Arkanum“, Händler, Unterricht und Duellsaal bleiben nutzbar, und die Ortsregel verbietet dem Erzähler die Reise.
- [ ] Nicht begonnene Nebengeschichten verfallen beim Aktwechsel. Weil Akt 2 jetzt schon um Stufe 3 beginnt, trifft das früher als gedacht (M01, M07).
