# Letzte Normalgegner: Traumweber und Leerenwesen

**Gebaut:** Alle 80 Normalgegner der Liste sind im Spiel, je mindestens vier Varianten. Neu sind Traumweber (NPC-039, Schlaf) und Leerenwesen (NPC-071, Risse). Entscheidung 232.

**Wo:** `data/app/04t-npc-gruppe-k.js` (`npcSchlafTakt`, `npcTraumZug`, `npcRissZug`, `npcRissTakt`, `npcLoch`), Regeln in `integration/npc-encounter/group-k/CLAUDE_START.md`, Test `npc-gruppe-k`.

**Fallen:** `variants.json` entsteht aus `NPC_FAM`; ändert man eines, muss das andere mit. `gFree` in `04-kampf.js` kennt jetzt unbetretbare Löcher. `npcWiederkehr` läuft vor jeder Prüfung, ob der Kampf zu Ende ist: Dort stehen Gegner wieder auf. Der Variantenname „Flüsterer“ zählt nur allein (`genau`), damit ein Pferdeflüsterer keiner wird.

**Selbst festgelegt (bitte prüfen):** alle Werte und Anteile, siehe 232. Leerenwesen stehen nicht in den Ortshinweisen des Spielleiters, damit sie nicht zu früh auftauchen.

**Offen:**
- [x] Bosse gemeinsam mit dem Autor entwerfen, danach die Elite
- [x] Geisterrufer (Schamane) war zu stark: Wolf mit halben LP, Schild bleibt (Entscheidung 249)
- [x] Neues Bild für die Evakuiererin ohne Kind
- [x] Eine älter wirkende Barrikadenläuferin
