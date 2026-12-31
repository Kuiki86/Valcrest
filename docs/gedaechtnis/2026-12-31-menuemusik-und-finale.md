# Menümusik und Finale im Endkampf

**Gebaut:** Das Menü hat ein eigenes Lied und einen Knopf „Musik an/aus“. Im Kampf gegen das Gefäß läuft bis zum letzten Abschnitt das Menüthema, dann das Finale, nie die übliche Bossmusik. Entscheidung 251.

**Wo:** `data/app/07-systeme-klang.js` (`TRACKS.menue`, `TRACKS.finale`, `endMusik`, `ambient`, `klangE`, `menueMusikAn`), Knopf in `titleView` (08), `render` (05) ruft `ambient` jetzt auch im Menü auf. Tests `musik-zuordnung`, `musik-wechsel-browser`.

**Fallen:** Im Menü ist `S` leer; Klangeinstellungen stehen deshalb zusätzlich in `localStorage` (`vc-klang`, `vc-menuemusik`). Browser sperren Ton bis zur ersten Berührung, am Handy zählt oft erst das Loslassen. `play()` antwortet spät: Wer inzwischen ausgeschaltet hat, darf nicht wieder eingeblendet werden. Die echten Liedtitel nicht im Spiel zeigen, sie verraten etwas.

**Selbst festgelegt (bitte prüfen):** siehe Entscheidung 251.

**Offen:**
- [x] Die ersten zwei Abschnitte haben jetzt ein eigenes Lied (Entscheidung 256)
- [ ] Wird der letzte Abschnitt in Echtzeit gebaut (Roadmap Nr. 15), bleibt das Finale dort
