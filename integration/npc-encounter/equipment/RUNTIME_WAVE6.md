# Welle 6 – Kontaktfallen (28.12.2026)

Draft #454, kein Main/Live, keine neuen registrierten Item-IDs. Native Anschlussarbeit für NPC-015 und NPC-017.

- Giftfalle: 1W4 physisch via hurtHero (inklusive vorhandener Schutzmechanik), Vergiftung 3R via heroCond.
- Blendfalle: Blendung 1R via heroCond, kein Schaden. Vorhandene längere Zustände werden nicht verkürzt, vorhandene Resistenz bleibt wirksam.
- Expliziter NPC-Intent npcTrapIntent={uid,x,y,revision}. Nur lebender normaler Familiengegner, freie benachbarte Zelle, kein Festgehaltensein, gültiger vorhandener Werkzeugeintrag; volle reguläre Gegneraktion. Kein automatischer Spawn. Aufstellen überträgt die UID unwiderruflich aus dem Gear-Besitz ins Encounter-Feld npcTraps (armed/spent). Doppelte UID, belegte Zelle, ungültige Revision und fehlender Planner lassen den Besitz unverändert. Spent bleibt bis Encounter-Ende als Receipt.
- Vorhandenes Wild-Hunting-Modul wird über den Jägerhandwerk-Export kampfFallenTrigger verwendet; echte Receipt-Felder werden validiert. Der Planner selbst liefert keinen Schaden und keine Kampfplatzierung.
- Reguläre gHeroMove-Pfadfelder werden nach Bewegungsabschluss und nach der NPC-001-Erstbewegungsreaktion, vor Gelegenheitsangriffen, ausgewertet. Flugformen lösen nicht aus. Keine automatische Auslösung bei Teleport, Zwangsbewegung, anderen Akteuren oder Schleichen; kein KI-Autopilot, keine UI und keine Entschärfung. Gift/Blend unterbrechen den Weg nicht. Physischer Schaden wird über den nativen Besitzer als Quelle behandelt.
- Eisenfalle (bewegungsunfähig), Schlingenfalle (Niederwerfen-Probe), Brandfalle (unbestätigte Brandchance) und Netzfalle (Fläche/Festsetzen) weiterhin vollständig gesperrt. Kein Ersatz durch Betäubung oder Slow, da diese nicht das bestätigte Verhalten abbilden. Für Brandchance, Flächenradius und Platzierungsreichweite sind vor Freigabe belastbare Werte erforderlich. Benachbarte freie Zelle + voller Gegnerzug sind vorläufige konservative Arbeitsannahmen.
- Die zwei unterstützten Typen sind ausschließlich mit nicht-produktiven Item-Fixtures belegt. Native Save-Rundreise im Browser, Spawn/Loadout, Spielerinventar, Loot, Renderer, Entschärfung, vorbereiteter Hinterhalt und Erfassung weiterer Akteure fehlen.

## Prüfungen
88 gezielte Node-VM-Checks mit echten extrahierten Host-Funktionen und dem echten Jägerhandwerk/Wild-Hunting-Planner. JSON-Rundreise, Aktion, Verbrauch, Einmal-Auslösung, Resistenz, Durchgang und Sperren. Kein Browser-E2E.
