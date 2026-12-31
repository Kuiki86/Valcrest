# Feines Kleid als Standard (30.12.2026)

- **Gebaut:** Alle Spieler sehen das feine Kleid ab dem ersten Bild. Das alte bleibt unter Optionen, „Aussehen“, wählbar.
- **Wo:** `index.html` (Skript `/*KLEID*/` am Ende des Kopfs), `data/app/08z-feines-kleid.js` (`kleidFein`, `kleidSetze`), `data/ui-fein.css`, `data/ui-fein-rucksack.css`, `data/ui-fein-spiele.css`. Speicherwert `vc-kleid`: `fein` oder nicht gesetzt = neu, leer = bewusst altes Kleid.
- **Fallen:** Nexus und Forschungswerkstatt (`#modal.nexus`) sind ganze Seiten mit eigener Kopfzeile. Regeln für `#mbox` mit `:not(.nexus)` schreiben, sonst verdeckt der Titel den Schließen-Knopf.
- **Fallen:** Im feinen Kleid liegt das Feldbild des Rucksacks auf `::before`, Gegenstände sind SVG-Bilder. Die Kopfzeile ist eingeklappt, Prüfungen müssen sie vor einem Klick öffnen (`.hdr-tog`).
- **Fallen:** Unschärfe hinter Fenstern (`backdrop-filter`) bremst Safari. Hinter Spielen, Büchern und ganzen Seiten ist sie aus.
- **Selbst festgelegt (bitte prüfen):** Wer das alte Kleid schon bewusst gewählt hatte, behält es.
- **Offen:**
  - [x] Schriften mit dem Spiel ausliefern statt aus dem Netz
  - [ ] Altes CSS zusammenlegen, wenn das alte Kleid entfällt
