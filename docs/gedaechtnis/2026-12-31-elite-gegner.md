# Elitegegner

**Gebaut:** Elitegegner gehören jetzt zu einer der 80 Familien und haben eine angesagte Meistertechnik, ein Merkmal, einen Wechsel bei halbem Leben und eigene Beute. Gruppen haben Anführer, selten wird ein Mensch zum Erzfeind und kommt wieder. Dazu 3 % Artefakt und 10 % passendes Echo (`eliteFund`). Entscheidung 246.

**Wo:** `data/app/04za-elite.js` (`ELITE_MT`, `ELITE_MK`, `eliteZug`, `eliteProbe`, `eliteFeindEnde`, `elitePrompt`), `npcRang` in `04i` (Normal und Elite dürfen Ausrüstung tragen). Regeln und Messwerte in `integration/npc-encounter/ELITE.md`, Test `elite-gegner`.

**Fallen:** `eliteProbe` läuft in `bossProbe`, also vor jeder Prüfung auf das Kampfende. Die Vorlage `S.srt` ist im ganzen Spiel an; Szenenfiguren erkennt `eliteVorlage` am Text der laufenden Szene. Kopien des Gestaltwechslers müssen Rang und Merkmal zeigen, sonst verraten sie sich. Bessere Waffen können ein Element haben, deshalb nimmt der Machtausbruch das Element der Variante.

**Selbst festgelegt (bitte prüfen):** alle Zahlen und Texte, die zehn Techniken und neun Merkmale, die Namen der Erzfeinde, dreimal ausweichen zum Lernen, Echos je Ort (`ELITE_ECHO_ORT`); Gegner ohne eigenes Bild zeigen jetzt das Bild ihrer Familie.

**Offen:**
- [ ] Erzfeind im Spiel beobachten: Bringt der Spielleiter ihn von selbst zurück?
