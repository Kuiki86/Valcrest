# Erster Band: Chronicles of Time

**Gebaut:** Akt 1 bis 4 sind der erste Band, das Portal heißt überall „Akt 4“. Der Epilog kennt alle vier Akte und unterscheidet besiegt, überredet und verbannt. Entscheidung 257.

**Wo:** `BAND`, `SCHLUSS_NAME`, `schlussVerlauf`, `schlussStadt` (08zd), `aktName` (06), `S.flags.gefaessMensch` (gesetzt in `BOSSNEU.gefaess.folge`, 04z). Test `schluss-browser`, Abschnitt 10.

**Fallen:** `hauptFertig()` heißt nur „Akt 3 ist zu Ende“, nicht „Band 1 ist zu Ende“. Für das Ende des Bandes gilt `portalFertig()`.

**Selbst festgelegt (bitte prüfen):** Der Bandtitel erscheint nur auf der letzten Seite.

**Offen:**
- [ ] Siegelsteine für das Portal im Arkanum (#541) öffnen sich mit `hauptFertig`; gemeint war vom Autor das zweite Abenteuer, also `portalFertig`
