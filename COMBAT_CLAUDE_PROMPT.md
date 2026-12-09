# Valcrest – Claude Engineering Handoff: Combat 2.x
> Arbeitsauftrag für Claude Code / andere Coding Agents. Branch: `combat/2.0-environment-core`. Dieses Dokument ist eine Arbeitsanweisung, keine Freigabe und kein Ersatz für den tatsächlichen Code.

## 1. Auftrag und Arbeitsweise
Entwickle Combat 2.x modular, rückwärtskompatibel und testgetrieben weiter. Ziel: lebendige, taktische, ortsabhängige Arenen mit interaktiver Umgebung, Elementreaktionen, Wetter, Licht, Höhen, kreativen Aktionen und dramatischer KI-Erzählung. Der Host entscheidet über Mechanik, die KI erzählt und schlägt ausschließlich validierbare Aktionen vor. Keine parallele zweite Kampfengine.
- Vor jeder Welle: git status, aktuellen Branch/HEAD, Änderungen anderer Agents, vorhandene Dokumentation und CI prüfen. Dieses Dokument kann veralten; Code und aktuelle Testergebnisse haben Vorrang. Nicht auf historischen SHA zurücksetzen.
- Kleine zusammenhängende Änderungen, gezielte Tests, dann Gesamtsuite. Keine unnötigen Refactors, keine großen Dateien wiederholt komplett lesen; zuerst rg, git diff und gezielte Zeilenbereiche.
- Bestehende IDs, Spielstände, öffentliche APIs und Datenverträge erhalten. Neue Mechaniken als wiederverwendbare Registry/Module, keine Einzellösungen pro Objekt.
- Nur auf dem Combat-Branch arbeiten; kein Merge nach main, kein Deployment und kein Überschreiben fremder Arbeit ohne ausdrückliche Freigabe. Kein force-push. Bei Konflikten stoppen und dokumentieren.
- Keine Erfolgsbehauptung ohne ausgeführte Tests und tatsächliche Commit-/CI-Ergebnisse. Fehlende Assets, offene CI und Blocker klar benennen.

## 2. Einstieg und Architektur (verifiziert am 07.12.2026)
| Datei | Aufgabe |
|---|---|
| data/combat-environment.js | 46 registrierte Objekttypen, Materialeigenschaften, Bezirks-/Ortsprofile, deterministische Platzierung, Konnektivität |
| data/combat-environment-persistence.js | Umgebungszustand und Persistenz |
| data/combat-arena-adapter.js | Arena-Anbindung |
| data/combat-tactical.js | Taktische Mechanik |
| data/combat-elements.js, combat-element-geometry.js | Elementinteraktionen und Geometrie |
| data/combat-reaction-bridge.js, combat-hazards.js | Reaktionen und Gefahren |
| data/combat-interactions.js, combat-interaction-bridge.js | Objektinteraktionen und Host-Anbindung |
| data/combat-intent.js, combat-ai.js, combat-enemy-tactics.js | Aktionsabsichten, Gegnerverhalten |
| data/combat-dm-context.js, combat-creative-context.js, combat-creative-action.js | Kontext und kreative Aktionen |
| data/combat-narration.js, combat-host-bridge.js | Narrative Verträge, Host, Kampffinale |
| data/combat-visual.js | Read-only-Projektion cell(arena,x,y), geometry(type) |
| data/combat-asset-manifest.js | Freigabe und Zuordnung der Grafikdateien |
| data/combat-atmosphere.js, combat-weather.js, combat-lighting.js | Atmosphäre, Wetter, Beleuchtung |
| index.html | Bestehender Host; vcTerrainVisual, vcC2LightMap, gCombat2RecoverFinale; Änderungen eng begrenzen |

Dateinamen in Tabellenzellen ohne erneuten data/-Präfix liegen ebenfalls unter data/. Module unterstützen Browser-Globals und CommonJS; dieses Muster beibehalten. Skripte und Release-Stamp-Anbindung bei neuen Modulen prüfen.

## 3. Unverhandelbare Mechanikregeln
- Host ist einzige Autorität für Positionen, LP, Mana, Aktionen, Würfe, Beute, EP, Zustände, Sicht und Reichweite. KI-Ausgaben niemals direkt als verbindliche Zustandsänderung anwenden.
- Kein doppeltes Ausführen oder Gewähren von Belohnungen nach Retry, Reload, Fehler oder Kampfende. Kampffinale muss persistent, idempotent und wiederherstellbar bleiben.
- Verborgene/nicht entdeckte Objekte und Effekte nicht in sichtbare Projektionen oder unzulässigen KI-Kontext leaken.
- Platzierung deterministisch bei gleichem Seed. Spawn, Ausgang, Wege und Erreichbarkeit schützen. Bäume/Mauern nicht auf Wegen; Ausnahmen ausschließlich über bestehende roadAllowed-/Platzierungsregeln, z.B. Barrikaden.
- Materialeigenschaften und Reaktionslogik global wiederverwenden. Zustandsübergänge und Zerstörung konsistent mit Deckung, Bewegung, Sicht und Licht behandeln.
- Boss-Spezialattacken besonders dramatisch erzählen: erkennbare Vorbereitung, Bedrohung, sichtbare Auswirkungen und nachvollziehbare Gegenmaßnahmen. Keine erzählerische Erfindung zusätzlicher Schadenswerte oder Effekte. Host-Ergebnis bleibt verbindlich.
- Kreative Spieleraktionen validieren (Ziel, Reichweite, Kosten, Zustand, Plausibilität), dann deterministisch ausführen. Ablehnungen nachvollziehbar darstellen.

## 4. Visuals 2.0 – aktueller Vertrag
Historische Referenzen: 2f46ce0 (Geometrietests), 8c7338e (Host-Anbindung). Prüfe HEAD auf Folgeschritte.
geometry(type) liefert ein eingefrorenes Objekt: width, height (positive ganzzahlige grafische Grundfläche); anchorX/Y in [0,1]; scale > 0; layer = ground|object|overhead; elevation (derzeit 0). Standard: 1×1, .5/.84, scale 1, object. Wasser/Eis/Öl/Runen sind ground, Kronleuchter overhead; einige Objekte haben 2×1 oder 2×2 Grafikvorschläge.
- cell() ist reine Projektion, keine Mutation der Arena. Aktuell nur Ursprungsfeld, auch wenn Grafik 2×2 ist. Niemals aus grafischer Größe automatisch mechanische Belegung ableiten.
- Nur freigegebene Manifestbilder nutzen neue Geometrie-CSS. Alte Bilder und Fallbacks unverändert lassen. Keine Anfragen für pending Assets; keine kaputten Bildpfade.
- Bei neuen Bildern Bodenanker tatsächlich im Browser überprüfen; die CSS-Implementierung ist noch kein Beweis für korrekte Position. Ebenen, grafische Mehrfeldgröße und Höhe sind noch nicht vollständig umgesetzt.
- Klickflächen, Auswahl, Labels, Bewegungsmarkierungen und Licht-/Effektüberlagerungen getrennt behandeln. Dekorative Overlays pointer-events:none; keine verdeckten Aktionen. Prüfe Clipping, Z-Order und responsive Darstellung auf Mobilgeräten.

## 5. Grafikpipeline – keine Doppelproduktion
Manifest enthält am Referenzstand 36 pending Einträge CE-001 bis CE-036 in neun 2×2-Atlanten (Natur, Hafen, Hextech, Mobiliar, Tempel, Adel, Stadt, Untergrund, Besonderheiten). path(type) gibt nur bei ready:true einen Pfad zurück. Sollpfad assets/combat2/objects/<type>.webp. Bestehende Legacy-Zuordnungen stehen in combat-visual.js.
1. Registry, Manifest und tatsächliche Dateien abgleichen; fehlende Bilder von vorhandenen, aber nicht freigegebenen unterscheiden. Bestehende brauchbare Grafiken wiederverwenden. IDs, Atlasnummern, Zeilen und Spalten nicht umnummerieren.
2. Nur fehlende Motive produzieren. Einheitlicher Valcrest-Stil: detailreiche Fantasy-/Hextech-Spielgrafik, warme Lampen und kühles magisches Blau, lesbare Silhouette, einheitliche leicht erhöhte isometrische Perspektive, keine Schrift/Wasserzeichen. Objekt vollständig im eigenen 2×2-Atlasfeld, keine Überschneidung; transparenter Hintergrund bzw. sauber freistellbar, keine eingebackenen Bodenkacheln.
3. Atlas exakt nach Manifest schneiden; Einzelsprites als optimierte WebP mit Alpha ablegen, Inhalt, Ränder, Abmessungen, Dateigröße, Transparenz und Zuordnung überprüfen. Rohatlas und Integrationsdateien nachvollziehbar dokumentieren. Keine Dummybilder als fertig markieren.
4. Nur tatsächlich vorhandene, geprüfte Sprites auf ready:true setzen; Manifeständerung mit Dateien und Tests zusammen committen. Defekte Bilder sollen Fallback auslösen, ohne Spielmechanik zu verändern.
5. Wenn kein Bildgenerator/Upload verfügbar ist: Renderbrief mit IDs, Motiven, Atlaspositionen, Dateinamen und Restliste vorbereiten; fehlende Grafik ausdrücklich offen lassen.

Arkanum-Priorität: Bücherregal (bookshelf), Licht-/Hextech-Kugellampen, Generator (generator), Runenkreis (rune), Ritualaltar (altar), Fackelständer. Vor neuer ID bestehende lantern, lightCrystal, candle, rune, altar und generator auf Wiederverwendung prüfen. bookshelf ist derzeit geometrisch Standard 1×1; 2×1 und ein 2×2-Altar/Runenplattform sind Vorschläge, keine freigegebenen Mechanikwerte. Bestehende Manifest-Reihenfolge respektieren, auch wenn Arkanum zuerst getestet wird.

## 6. Roadmap – nächstes Arbeitspaket zuerst
A. ✅ Erledigt 07.12.2026: 5458993 (Routing nur fremde Hosts) reichte nicht, Fehler trat bei 6e2152c erneut auf. Ursache behoben in 9eeab10 (siehe Welle A3); Run 47936916216 zweimal grün inkl. WebKit Mobil. Ursprünglicher Befund: Browser-CI stabilisieren. Run 47917044346 / Combat 2 foundation #190: Foundation erfolgreich; Chromium Desktop/Mobil und WebKit Desktop erfolgreich; WebKit Mobil scheiterte bei tests/combat-lighting-browser.cjs:111 an Fetch-Zugriffskontrolle für index.html?vc_update während Reload. Retry der fehlgeschlagenen Jobs wurde angestoßen. Aktuelles Ergebnis abrufen. HTTP-Server war erreichbar. Nicht blind Fehlerfilter ergänzen, Versionsprüfung deaktivieren oder Assertions entfernen. Bei Reproduktion die Lebensdauer von Update-Fetch/AbortController und Reload-/Routing-Race prüfen; kleinsten sicheren Fix mit gezielter Regression wählen. Unabhängige iPad-Update- und Persistenzschutzregeln erhalten.
B. Teilweise erledigt 07.12.2026 (siehe Abschnitt 9): Inventur, Fallback für defekte Bilder, Browsertest, Renderbrief 02–09; Sprites offen. Ursprünglich: Asset-Inventur und erste freigegebene Grafik-Welle; Browser-Test mit echten Sprites, Anchor, Scale, fehlendem Bild und Legacy-Fallback. Bei Bedarf Renderbrief an Bild-Agent.
C. Grafisch umgesetzt 07.12.2026 (Welle C1), Abnahme mit echten Sprites offen. Ursprünglich: Visuelle Mehrfeldgrößen, Ebenen und Z-Order als rein grafische Funktion vollständig anwenden; Browser-Hit-Tests auch bei Überhang. Keine Änderung der Spielregeln.
D. In Arbeit 08.12.2026 (Welle D1): Größen-Audit, Größenvertrag als Modul, Höhenvertrag als Entwurf in `docs/COMBAT_2_SIZE_AND_HEIGHT_CONTRACT.md`; Entscheidungen offen. Ursprünglich: Vertical Warfare separat entwerfen und implementieren. 8×8 Arena als bevorzugte zu prüfende Zielgröße (nicht global hartcodieren). Bestehende Arenagrößen unterstützen; zentrale dimensionsbasierte Koordinaten. Mechanische Footprints, Höhenstufen, begehbare Flächen, Auf-/Abstieg, Sichtlinie, Deckung, Bewegungskosten, Reichweite, Zielwahl und KI als zusammenhängender Vertrag. Vor Implementierung konkrete Regeln/Balance dokumentieren; unbestätigte Zahlen nicht als endgültig festschreiben.
E. Platzierungs- und Konnektivitätsprüfung auf tatsächlicher mechanischer Belegung, Spawn/Exit, zerstörte Objekte, mehrfeldrige Kollisionen, Kanten, Rückwärtskompatibilität und Persistenz erweitern.
F. Erweiterte Element-/Höheninteraktionen, Gegner- und Boss-Taktik, dramatische Erzählung mit strukturierten Fakten; anschließend breite Browser-/Simulationsregression und Review zur Freigabe.

## 7. Test- und Freigabevertrag
- Zuerst gezielte Node-Tests (z.B. node tests/combat-visual.cjs, tests/combat-environment.cjs, tests/combat-environment-persistence.cjs), dann alle im tatsächlichen Combat-Workflow registrierten Tests, einschließlich node tests/rc11-combat-simulation.cjs 60 --expanded.
- Browser: tests/combat-lighting-browser.cjs mit Playwright Chromium und WebKit, 1280×800 und 390×844; lokalen HTTP-Server und aktuelle Workflow-Anweisungen verwenden. Echte Reloads, Finale-Recovery, Klickflächen, Layout, Assets und unerwartete pageerrors prüfen. Neue Tests in CI einhängen.
- Geometrietests aktuell: alle 46 Typen, gültige Anker/Skalierung/Layer, eingefrorene Definition, unbekannte Typen, unveränderte Belegung und Arena. Diese Garantien erhalten, bis mechanische Mehrfeldlogik ausdrücklich separat eingeführt ist.
- Release Stamp Regression sowie relevante Host-/Persistenz-/UI-Regressionen prüfen. Keine Tests deaktivieren, um grüne CI zu erzielen.
- Commit nur gezielte Dateien; bei fremden Änderungen nicht pauschal git add -A. Nach Push tatsächliche Checks dokumentieren. Main/Live bleiben bis zur Freigabe unverändert.

## 8. Token-effiziente Übergabe nach jeder Welle
Berichte knapp auf Deutsch: Ziel, real geänderte Dateien, Commit-SHA/Branch, Tests mit Ist-Ergebnis (bestanden/fehlgeschlagen/nicht ausgeführt), bekannte Risiken, nächste konkrete Aufgabe. Aktualisiere diese Übergabe oder verlinke eine bereits vorhandene Roadmap statt parallele Statusdokumente zu duplizieren. Keine erfundenen Ergebnisse, keine riesigen Code-Dumps. Wenn eine Information fehlt, zuerst gezielt im Repository suchen; nur bei echten Design-/Zugriffsblockern nachfragen.

## 9. Wellenprotokoll
### Welle B1 (07.12.2026, Claude)
- Ziel: Asset-Pipeline prüfbar machen, ohne pending Grafiken zu aktivieren.
- Geändert: `index.html` (Manifest-Bilder: `onerror` blendet Bild aus und zeigt verborgenes Fallback-Label; Legacy-Bilder unverändert), `tests/combat-visual-assets-browser.cjs` (neu, in `.github/workflows/combat-2.yml` nach dem Lichttest), `docs/COMBAT_VISUALS_2_RENDERPROMPT_ATLAS02-09.md` (neu).
- Inventur: 46 Typen = 10 Legacy-Bilder + 36 CE-Einträge; 0 ready; kein vorhandenes Bild für CE-001–036 wiederverwendbar.
- Tests lokal: alle 24 Node-Tests aus `combat-2.yml` plus `rc11-combat-simulation.cjs 60 --expanded` bestanden. Browsertest Chromium 1280×800 und 390×844 bestanden (Ankerabweichung 0,00 px Box und sichtbarer Fußpunkt). WebKit lokal nicht installiert; Ergebnis aus CI siehe Commit.
- Risiken: Fußpunkt nur mit quadratischem Referenzsprite gemessen; nicht-quadratische Sprites (2×1) erst mit echter Grafik prüfen.
- CI: Commit fea4cd2, Combat 2 foundation (foundation, browser-lighting inkl. WebKit) und Release stamp grün.
- Nächste Aufgabe: Sprites aus Atlas 01 bzw. Arkanum-Priorität erzeugen lassen (Renderbrief), dann ready setzen.

### Welle C1 (07.12.2026, Claude)
- Ziel: Ebenen, Z-Order, Überhang und grafische Mehrfeldgröße für freigegebene Manifestbilder, rein grafisch.
- Geändert: `index.html`: neue Funktion `vcC2SpriteLayer(arena)` rendert freigegebene Manifest-Sprites in einer eigenen Ebene `.vc-c2-sprites` außerhalb der abgeschnittenen Rauten (Position `gPos`, Tiefe: ground 2, object 10+x+y wie Figuren, overhead 60+x+y; Größe 68 % Feldbreite × max(width,height) × scale; Anker aus `geometry`). `vcTerrainVisual(...,layered)` zeigt für diese Objekte im Feld nur Label und verborgenes Fallback; `btBoard` nutzt den Ebenenmodus. Legacy-Bilder und Spielregeln unverändert; Projektion mutiert die Arena nicht. `tests/combat-visual-assets-browser.cjs` um Ebenen-, Z-Order-, Überhang-, Hit- und Fallbacktests erweitert.
- Tests lokal: 24 Node-Tests + Simulation bestanden; Browsertest Chromium 1280×800 und 390×844 bestanden (Fußpunktabweichung 0,00 px, Feld unter Sprite bleibt klickbar). WebKit: CI.
- Risiken: Feldlabels liegen unter hohen Sprites der Ebene; Mehrfeld-Sprites sind quadratisch angenommen (Atlaszellen quadratisch). Erst mit echten Sprites visuell abnehmen.
- Nächste Aufgabe: Paket D (Vertical Warfare) erst Regelvertrag dokumentieren (`docs/COMBAT_2_VERTICAL_WARFARE.md` prüfen), keine Zahlen festschreiben ohne Freigabe; Paket E Konnektivitätstests.

### Welle A3 (07.12.2026, Claude)
- Befund: Bei 6e2152c erneut `Fetch API cannot load …index.html?vc_update… due to access control checks` in WebKit (Reload-Test). Ursache: `pageshow` und `focus` starteten bei jedem frischen Laden sofort eine Update-Prüfung, die der nächste Reload abbrach.
- Fix (`index.html`, PWA-Block): ereignisgesteuerte Prüfungen (pageshow, focus, visibilitychange) erst nach der geplanten ersten Prüfung (1,5 s nach load); bfcache-Rückkehr (`pageshow.persisted`) prüft sofort. Versionsprüfung, Intervall, iPad-Update- und Speicherschutz unverändert. Ein vorheriger Versuch (6561fbf, Abbruch bei pagehide) war wirkungslos und ist zurückgenommen.
- Tests: CI Combat 2 foundation Run 47936916216 Versuch 1 und 2 grün (Chromium und WebKit, Desktop und Mobil); `pwa-update-browser.cjs` lokal Chromium bestanden, iPad-WebKit-Teil nur lokal nicht ausführbar und auf diesem Branch nicht im CI (Workflow läuft nur für PRs auf main) – vor Merge prüfen.

### Welle D1 (08.12.2026, Claude)
- Ziel: Schritt A des Vertical-Warfare-Plans (Größen-Audit, Größenvertrag) und Höhenvertrag als Entwurf, ohne Spieländerung.
- Neu: `data/combat-arena-geometry.js` (Formate 5×5–12×12, Breite/Höhe getrennt, alte Arenen 5×5, Projektion, Heldenstart, Geländereihen, Ausgänge; für 5×5 identisch mit Host), `tests/combat-arena-geometry.cjs` (in `combat-2.yml`), `docs/COMBAT_2_SIZE_AND_HEIGHT_CONTRACT.md` (Audit aller 5×5-Annahmen, Vertrag, Höhenregeln als Vorschlag, offene Entscheidungen).
- Nicht verdrahtet: Host, Adapter und Persistenz unverändert.
- Tests lokal: `combat-arena-geometry.cjs` 5/5; übrige Combat-Tests unverändert (keine Host-Änderung).
- Offene Entscheidungen (Nutzer): Höhenstufen 0–3 und Treppenkosten, Leiterregel, Höhenvorteil Fernkampf, Formatzuordnung je Ort.
- Nächste Aufgabe nach Freigabe: Schritt B (Host liest Maße aus dem Modul, 5×5 unverändert), dann Regression C.

### Welle D2 (08.12.2026, Claude)
- Entscheidungen des Autors: Höhen 0–2, Treppe +1, Leiter beendet Bewegung (Angriff erlaubt), Fernkampf von oben +1 Treffer, zuerst 8×8 nur große Außenorte. Eingetragen in `docs/COMBAT_2_SIZE_AND_HEIGHT_CONTRACT.md`.
- Schritt B umgesetzt: Host liest Arenamaße pro Kampf (`c.g.aw/ah`, alt = 5×5), alle `GN`-Annahmen ersetzt, Feld-/Figurengröße skaliert; Standard bleibt 5×5 (`gArenaFormat`), 8×8 nur per Testschalter `VC_C2_FORCE_ARENA`.
- Tests: `combat-arena-geometry.cjs` 6/6 (inkl. Host-Verdrahtung, kein `GN` mehr außerhalb des Fallbacks), neuer `tests/combat-arena-format-browser.cjs` (echter Kampf 5×5 und 8×8: Felderzahl, Grenzen, keine Überlappung, Figurengröße, Bewegungsklick, Speichern/Neuladen mit Format) Chromium Desktop/Mobil bestanden; alle Combat-Node-Tests und Simulation 60 erweitert bestanden; WebKit über CI.
- Gefundener und behobener Fehler: Figuren-Skalierungsfaktor war doppelt so groß.
- Nächste Aufgabe: Regression C (Simulation mit 8×8, Gegnerreihen, Fluchtkanten, Mehrfeldboss), dann Liste großer Außenorte bestätigen und 8×8 freischalten; danach Höhenimplementierung.

### Welle C-Regression 1 (08.12.2026, Claude)
- `tests/rc11-combat-simulation.cjs`: lädt jetzt `combat-arena-geometry.js`, neuer Schalter `--arena=BxH`; CI-Schritt `60 --expanded --arena=8x8` ergänzt.
- 5×5: Simulationsausgabe byte-identisch mit dem Stand vor Schritt B (2e7fd2a): 38 Siege, 22 Niederlagen, 0 Timeouts, 286 Runden.
- 8×8 (erzwungen): 44 Siege, 16 Niederlagen, 0 Timeouts, 336 Runden, keine Fehler/Warnungen. Kämpfe dauern ~17 % länger und sind leichter, vermutlich weil Gegner in Reihe 0–2 starten (5–7 Felder vom Helden) und Nahkämpfer länger anlaufen.
- Offene Entscheidung vor Freischaltung: Gegnerstartreihen für 8×8 (z. B. relativ zum Helden statt vom oberen Rand) und Liste großer Außenorte.

### Welle C2 (08.12.2026, Claude)
- Entscheidungen des Autors umgesetzt: 8×8 für große Außenorte (Profile market, arena, forest, garden, farm, cemetery), Gegnerstart relativ zum Helden (Nahkampf 3–4, Fernkampf 5–6 Reihen).
- `index.html`: `gCombatPlace()` (gemeinsam für Formatwahl und Arena-Adapter), `gArenaFormat(c)`, relative Startreihen, Persistenz nur bei gleicher Größe.
- Tests: Browsertest prüft Marktplatz → 8×8; Geometrietest prüft Verdrahtung; alle Combat-Node-Tests, Simulation 5×5 und 8×8 bestanden.
- Befund: 8×8 ist leichter (47/13 gegen 38/22), auch mit nahem Start. Entscheidung des Autors: so lassen, Schwierigkeit hängt vom Gegner ab.
- Nächste Aufgabe: Höhenumsetzung (Stufen 0–2, Treppe/Rampe +1, Leiter beendet Bewegung, Fernkampf von oben +1). Vorher klären, woher Höhen kommen (Orte mit Podesten/Treppen); Grafikmodule für Treppen/Kanten fehlen noch.
- Nicht in main, nicht live.

### Welle D3 (08.12.2026, Claude)
- Höhenregeln umgesetzt: `data/combat-elevation.js` (neu), Host `gStepCost`, `gHigh`, `gLv`, Bewegung Held/Gegner, Stoß, Fernkampf +1 von oben, Sichtlinie mit Stufen, Stufenmarken auf dem Brett. Details: Vertrag Abschnitt 9.
- Tests: `tests/combat-elevation.cjs` (neu, 10 Tests, Modul und echte Host-Funktionen), Browsertest um Stufenmarken erweitert; alle Combat-Node-Tests bestanden; Simulation 5×5 unverändert.
- Höhen erscheinen noch in keiner Arena (nur Tests). Nächste Aufgabe: Höhenprofile je Ort (Entscheidung Autor) und Grafikmodule für Treppe/Rampe/Kante (Renderbrief).

### Welle D4 (08.12.2026, Claude)
- Entscheidungen: Sturz 1W6 je Ebene; Fernkampfzauber (nicht Berührung) +5 % Kritchance (von oben).
- Umgesetzt: `gPush` bewegt nach unten mit Sturzschaden, nach oben gestoppt; Zauber-Trefferwurf mit natürlicher 20 von oben = Krit (trifft, doppelter Schaden am Hauptziel). `gSpellCritRange`.
- Tests: `combat-elevation.cjs` 11/11, `combat-spell-sight.cjs` um Kritfälle erweitert; alle Combat-Node-Tests bestanden; Simulation 5×5 unverändert.

### Welle E1 (08.12.2026, Claude) – Review-Nachbesserungen und Branch-Aktualisierung
- Merge `main` → Branch (82f3159): 7 Token-Konflikte in `index.html` und 2 im Simulationstest gelöst; vorher scheiternde Tests (dm-v2-capture-prompts, dm-v2-shadow, r9-5-dm-shadow-host, r9-5-main-preservation, rc11-host-regression) grün. Zauberlicht: RC11-Vertrag für kampfweite Dunkelheit, 10 % nur für Arena-Dunkelheit.
- Neu: `data/combat-balance.js`, Zoom großer Arenen, Fernkampf-KI mit Höhe, `gCoverPenalty`/`gLegacyCoverActive` (eine Deckungsregel, korrigierte RK-Anzeige).
- Neu: `docs/COMBAT_VISUALS_2_PROMPTS.md` – Prompts für 36 Objekte und 12 Höhenmodule.
- Tests: alle Node-Tests außer bekannten umgebungsabhängigen (dm-v40-* ohne Argumente, location-context auch auf main rot, WebKit lokal nicht installiert) bestanden; Browser Chromium Desktop/Mobil inkl. Zoom; Simulation 5×5 38/22, 8×8 47/13, keine Fehler.
- Nächste Aufgabe: Sprites gemäß Prompt-Liste erzeugen und abnehmen; Höhenmodule verdrahten; Höhenprofile je Ort.

### Welle E2 (08.12.2026, Claude) – Gelände in einer Quelle, nur 5×5
- Altes Gelände (deckung/fass/wasser) → `crate`/`barrel` (Öl)/`water` im Arena-Adapter (`legacy`-Parameter), kanonische Projektion `ValcrestEnvironment.terrain` (Adapter, Reaktionsbrücke, Persistenz, `gBlast`), jeder Kampf mit Arena, Migration alter laufender Kämpfe in `gEnsure`.
- `largeArenasEnabled:false` in der Balancetabelle: nur 5×5 im Spiel.
- Tests: Adapter-Migration (200 Seeds), Host-Migration und Fassexplosion, Browser prüft „jeder Kampf hat Arena, Gelände = Projektion“ und Markt = 5×5; alle Node-Tests grün (außer bekannten umgebungsabhängigen), Chromium-Browsertests grün.
- Simulation 5×5: 41/19, 303 Runden (vorher 38/22, 286) – gewollte Folge der Überführung.

## 10. Projektausrichtung ab 08.12.2026 (Autor)
- **Regelstopp:** Es kommen keine neuen Kampf- oder Spielregeln mehr hinzu. Einzige Weiterentwicklung: die Karte (wird mit ChatGPT erarbeitet).
- **Fokus:** Verbessern, Regeln vereinfachen (auch zusammenstreichen), Überarbeitung von UI und UX.
- Neue Mechaniken in Pull Requests sind damit abzulehnen; Vereinfachungen brauchen Simulation vorher/nachher und Freigabe des Autors.

### Welle E3 (08.12.2026, Claude) – DM-Regelbündel
- Neu: `data/combat-dm-rules.js` – eine Stelle, die dem DM erklärt, was bestätigte Kampfdaten bedeuten; keine Mechanik. Verletzungsschwere relativ zu max. LP: bis 10 % Kratzer, bis 25 % leicht, bis 50 % mittel, darüber schwer, auf 0 LP tödlich. Glossar nur mit den Zeilen, die im Kampf vorkamen (Höhe, Objekte, Wasser, Öl, Dunkelheit, Wetter, Sturz).
- Sturz: Kampflog „Wache: schwere Verletzung.“ und Highlight `fall` mit Kategorie für das Kampffinale; das Finale trägt sein Glossar (`rules`) mit, auch nach Neuladen.
- Tests: `tests/combat-dm-rules.cjs` (neu), Host-Test Sturz → Finale; gesamte Node-Suite grün.

### Welle T1 (08.12.2026, Claude) – Monolith Schritt 1 und gemeinsame Testumgebung
- `index.html` (1,38 MB) → 133 KB; der Spielcode liegt unverändert in `data/app/core.js` (Inhalt byte-gleich, Simulation byte-identisch). Pages kopiert `data/` bereits; Service Worker cached `data/app/core.js`; `tools/stamp-release.cjs` hängt beim Release `?v=<sha>` an alle `data/…` Skripte mit `data-vc-release-source` (kein Mischen alter und neuer Dateien nach dem Update).
- `tests/helpers/game-source.cjs`: liefert das Spiel als ein Dokument (App-Skripte an Ort und Stelle eingesetzt) – alle 48 Tests, die `index.html` lasen, nutzen es. Browsertests mit Hooks können dieses Dokument ausliefern.
- `tests/helpers/host.cjs`: gemeinsame Spielumgebung für Verhaltenstests (lädt Module in der Reihenfolge von `index.html`, deterministischer Zufall, `combat()` für einen fertigen Kampf).
- Umgestellt: `combat-arena-geometry.cjs` prüft Projektion, Heldenstart, Geländereihen, Formatwahl, alte Saves und Gegnerstart jetzt am Verhalten (12 → 3 Textprüfungen, Rest ist Verdrahtung: CSS-Variablen, Skriptreihenfolge, keine GN-Reste); `combat-elevation.cjs` nutzt die gemeinsame Umgebung.
- Nächster Schritt Monolith: `core.js` an den Abschnittsmarken in Dateien teilen (erledigt in Welle T2).

### Welle E4 (08.12.2026, Claude) – Stichworte statt Glossar
- Autorvorgabe: Der DM braucht nur Wetter, Licht und Umgebung als Stichworte und improvisiert den Rest. `combat-dm-rules.js` liefert dafür `keywords()` (Version 2); Glossar und `digest()` entfallen, die Schwere-Kategorien bleiben.
- Das Kampffinale (`rules`) trägt jetzt die Tupel-Legende plus eine Zeile, z. B. „Stichworte: Umgebung: Kopfsteinpflaster, Kiste, Ölfass, Wasser, erhöhte Stellen · Licht: dunkel · Wetter: Regen · Verletzungen: Wache schwere Verletzung (Sturz über 2 Ebenen).“ Quellen: Bodenmaterial der Atmosphäre, Objekte auf dem Feld, `c.lighting.dark`, Wetter, Höhenkarte, Sturzaktionen.
- Messung (gleicher Sturz-Kampf): `rules` 556 → 279 Zeichen (−50 %, grob −70 Token je Finale); keine Regelsprache mehr im Prompt.
- Tests: `combat-dm-rules.cjs` prüft die Stichwortzeile (Inhalt, keine Regelbegriffe, Bereinigung von Trennzeichen), `combat-elevation.cjs` prüft Verletzung, Höhe und Licht im Finale. Combat-Suite grün (lokal nur Chromium, WebKit läuft in CI).

### Welle T2 (08.12.2026, Claude) – Monolith Schritt 2: Spielcode in neun Dateien
- `data/app/core.js` → `data/app/01-basis.js` … `09-start.js` (Basis/Daten/Systeme, Speicher+DM, Fortschritt/Welt, Kampf, Orte/Darstellung, Nebengeschichten/Rätsel, Systeme/Klang, Oberfläche, Start). Inhalt unverändert bis auf entfernte Block-Klammer und Leerzeilen an den Schnitten; einzige Verschiebung: der asynchrone Lader für `data/img_extra.json` steht jetzt in `09-start.js` (er greift auf spätere Dateien zu).
- Vorab geprüft (Parser-Analyse, Werkzeug nicht im Repo): keine Namensgleichheit mit den übrigen Skripten, keine Kollision mit gesperrten `window`-Namen (`top`, `location` …), kein Zugriff beim Laden auf Funktionen/Konstanten späterer Dateien, keine Neuzuweisung von Funktionsnamen.
- Seite lädt die neun Dateien in Namensreihenfolge (`data-vc-release-source`, Release-Stempel gilt für alle), Service Worker cached alle neun. Echte Seite in Chromium: keine Fehler.
- Tests: `game-source.html()` setzt alle App-Dateien als ein Skript ein und exportiert `END` (Hook-Einfügepunkt); 5 Browser-Tests nutzen `END` statt der alten Block-Endmarke; 2 Host-Tests schließen keinen Block mehr; neuer Test `tests/app-files.cjs` (Seite/Service Worker/Dateien stimmig, jede Datei einzeln gültig, Startcode zuletzt). Simulation (60 erweitert, 5×5 und 8×8) byte-identisch, Node-Suite grün bis auf bekannte Umgebungsfälle (dm-v40 ohne Argumente, location-context), Browser lokal grün in Chromium.

### Welle E5 (08.12.2026, Claude) – Kampfablauf in Reihenfolge
- Autorvorgabe: Im Stichwort muss erkennbar sein, welche Attacken und Effekte in welcher Abfolge liefen. `combat-dm-rules.js` Version 3: `sequence()` hängt an die Stichwortzeile „Ablauf: R1: Held – Feuerball (feuer) → Wache: kritischer Treffer; Ölfass fängt Feuer; … | R2: …“.
- Reihenfolge: Aktionen tragen Runde (`r`) und Ledger-Position (`at`), Umweltereignisse Runde und `q`; daraus wird je Runde verschränkt. Direkt wiederholte gleiche Aktion → „×n“; eine spätere Wiederholung bleibt ein eigener Schritt (früher wurde sie ans Ende verschoben und die Reihenfolge ging verloren). Stürze stehen im Ablauf (eigene „Verletzungen“-Angabe entfällt). HP-Schnappschuss-Ereignisse (Schaden/Heilung) bleiben aus dem Ablauf heraus, weil sie die Treffer eine Runde später wiederholen; im Datenpaket bleiben sie.
- Alte Saves ohne Runden: Ablauf in gespeicherter Reihenfolge ohne „R“.
- Tests: `combat-dm-rules.cjs` (Verschränkung, ×n, unbekannte Codes, alte Saves), `combat-narration.cjs` (Reihenfolge, Zählen), `combat-elevation.cjs` (Sturz im Ablauf). Simulation byte-identisch, Node-Suite und Finale-Browsertests grün.

### Welle G1 (08.12.2026, Claude) – 18 Objektgrafiken eingeschaltet
- Autorfreigabe 08.12.2026: alle 18 nachbearbeiteten Sprites (`assets/combat2/objects/*.webp`) sind im Manifest `ready` (Liste `approved` in `data/combat-asset-manifest.js`). Typen mit bestehender Altgrafik (Kiste, Fass, Wasser) behalten diese.
- Browser-Test prüft jetzt: genau 18 freigegeben, jede Datei lädt in 624×624, keine Anfragen für nicht freigegebene Sprites. Vorschau: `docs/combat2-grafiken-eingeschaltet.png` (Hafen, Messingviertel, 390 px).
- Bodenkacheln (Atlas B): Autor rendert mit ChatGPT; bis zur Lieferung Farbflächen.

### Welle Q1 (08.12.2026, Claude) – Ankerlose legendäre Gegenstände
- Autorentscheidung: C01, C03, C16, C25, F04, F08 vorerst nur über Midnight Obscura, Wahrscheinlichkeit sinnvoll. Umsetzung `data/rc11-rules.js`: eigener Wurf `OBSCURA_ORPHAN_RATE` 8 % pro Obscura-Nacht (einmal im Spielmonat), danach wie bisher 2 % für verankerte. Vorher teilten sich alle 40 die 2 % (je ankerlosem ≈ 0,05 % pro Monat).
- IX-C01 bleibt gesperrt (Mechanik offen, `acquisitionEnabled` false). Test `rc11-quest-bindings.cjs` misst beide Raten.

### Welle H1 (08.12.2026, Claude) – Höhenprofile je Ort (nur 5×5)
- Autorentscheidung: Höhen an wenigen festen Orten – Hafen/Docks, Burghof/Hof, Markt, Gosse (terrassierte Gebäude, Sackgassen mit Hufeisen-Erhöhung, auf der Meuchler lauern), Messingviertel (Fabriken mit unterschiedlichen Ebenen, Baustelle). Nicht: Arena, andere Bezirke, Innenräume.
- Neu `data/combat-height-profiles.js` (reiner Inhalt, Regeln bleiben in `combat-elevation.js`): je Ort zwei Layouts als Textkarte (Hafen: Kaimauer, Frachtstapel · Hof: Wehrgang, Freitreppe · Markt: Bühne, Brunnenrand · Gosse: Terrassen, Sackgasse mit Hufeisen · Messing: Fabrik mit Laufsteg, Baustelle mit Gerüst), zufällig gespiegelt. Zuordnung: Ortsprofil `market` oder „…markt“ → Markt; Ortsname „…hof“/„Hof der …“ (ohne Friedhof, Hofarchiv) → Hof; sonst Bezirk hafen/gosse/messing; Innenraum-Profile (Taverne, Bad, Bibliothek …) bleiben flach. Ein Ort „Baustelle“ existiert im Ortsregister nicht; das Gerüst-Layout kommt im Messingviertel zufällig vor (bei Ortsnamen mit „Baustelle“ immer).
- Host (`gInit`): Heldenreihe immer Ebene 0; Altgelände-Objekte nicht auf Treppen-/Leiterenden; Fernkämpfer und Gegner mit „Meuchler/Assassine“ im Namen starten zuerst auf den Lauerfeldern (erhöht); 2×2-Einheiten nur auf ebenem Grund. Sicherheitsnetz: passt ein Boss nicht auf ebenen Grund oder schneiden Objekte einen Teil des Feldes ab, bleibt dieser Kampf flach. DM-Stichwort nennt das Layout, z. B. „Kaimauer (erhöhte Stellen)“.
- Simulation (600 erweitert, Ort erzwungen, Siege): flach (Hain) 72 %, Gosse 69 %, Hafen 66 %, Messing 65 %; keine Fehler. Standard-Simulation unverändert (spielt nicht an diesen Orten).
- Sichtbarkeit: Höhen sind im Bild bisher nur als Kantenmarken und Kachelton erkennbar (`docs/combat2-hoehen-vorschau.png`); Treppen/Mauern brauchen die Höhenmodul-Grafiken H-001–H-012 (Prompts in `docs/COMBAT_VISUALS_2_PROMPTS.md`).
- Tests: `tests/combat-height-profiles.cjs` (alle Layouts erreichbar, auch gespiegelt; Zuordnung; Sicherheitsnetz; Host: Gosse mit Profil, Fernkämpfer oben, Boss eben, andere Bezirke flach), in CI.

### Welle U1 (08.12.2026, Claude) – Höhen sichtbar, Feld ohne Beschriftungen
- Erhöhte Felder werden angehoben gezeichnet (0,45 Kachelhöhen je Ebene, `GZ_LIFT` in `gPos`); Kachel, Figuren, Objekte und Effekte des Feldes wandern gemeinsam. Darunter Seitenwände als CSS-Block (`.gzb1/.gzb2`, Farbe aus dem Boden). Flache Felder: Positionen byte-gleich wie vorher. Brett bekommt bei Höhen mehr Kopfraum (`.gb-z`).
- Treppe/Rampe (⇡) und Leiter (☷) werden am unteren Ende markiert, bis die Höhen-Grafiken H-001–H-012 da sind.
- Autorwunsch: keine Namensschilder mehr an Objekten auf dem Feld. Antippen eines Feldes zeigt kurz Objekt(e) mit LP, Effekte, Höhe und Übergang („Fass · 8 LP“); Bewegen per Antippen funktioniert unverändert. Zustand „Intakt“ wird nicht mehr angezeigt.
- Vorschau: `docs/combat2-hoehen-vorschau.png`, `docs/combat2-antippen.png`. Tests: Geometrie prüft angehobene Positionen, flache unverändert; Browser- und Node-Suite grün.

### Welle U2 (08.12.2026, Claude) – Kampfbildschirm mobil (Audit, Autorentscheidungen)
- Erzähl-Kasten unter „Fliehen“ war unlesbar (dunkle Schrift auf dunklem Filigran-Rahmen des UI-Skins): Schrift jetzt hell (`#btBox.bt-box`).
- Im Kampf stehen Brett, Statuskarten, Aktionen und „Fliehen“ zuerst und passen auf 390×844 ohne Scrollen; „Geschichte bis hierher“ und der DM-Einrichtungshinweis folgen darunter. Hinweistext auf eine Zeile gekürzt.
- Klartext statt Kürzel: „4 Felder entfernt“, „55 % Treffer · ~3 Schaden“, „Rüstung 12“ statt „RK 12“.
- Objekte ohne Grafik (Laterne, Statue, Brunnen …) als kleines rundes Symbol statt Textkasten (`VC_C2_GLYPH`); Name per Antippen.
- Legende: veraltete Sätze entfernt (Feldbeschriftungen, alte +2 RK, „Combat 2.0“), neuer Abschnitt „Höhen“ (erhöhtes Feld, Treppe/Rampe ⇡, Leiter ☷, Sturz).
- Verdeckt eine Figur eine andere dahinter (z. B. vorne erhöht), wird die vordere durchscheinend (`.bt-cover`, Prüfung nach jeder Brettänderung).
- Vorher/Nachher: `docs/combat2-ui-vorher-nachher.png`. Browser- und Node-Suite grün (lokal ohne WebKit).

### Welle G2 (08.12.2026, Claude) – Gossenhäuser
- Lieferung „Valcrest_Combat_Gossenhaeuser_Stufe2“ (README unter `docs/grafik-lieferungen/2026-12-08-gossenhaeuser-stufe2.md`), vom Autor mit dem Merge freigegeben. Eingebaut: die sieben 0°-Originale G-201–G-207 als `houseLiving`, `houseTenement` (2×2), `houseRow`, `houseWorkshop` (2×1), `houseNarrow`, `houseCorner`, `houseAdobe` (1×1). Nicht eingebaut: die 90°-Kandidaten (generative Neuinterpretationen, zwei mit Randresten aus dem Paar-Render) und die Paar-Referenzen.
- Regeln laut Lieferung: nur Gosse, Höhe 2, unzerstörbar, unverschiebbar, keine Schadenszustände; im Katalog wie eine Mauer (volle Deckung, blockiert). Jedes Feld der Grundfläche ist ein Engine-Objekt (`part`), das Bild kommt einmal vom Ankerfeld (`foot`), zentriert auf die Grundfläche. Dächer nicht begehbar (offen, braucht Freigabe).
- Platzierung `data/combat-gosse-houses.js`: 70 % der Gossenkämpfe, hintere Reihen 0–2, nur Bodenebene, nie auf Figuren, Objekten, Treppen-/Leiterenden oder Lauerfeldern, nur wenn jedes offene Feld erreichbar bleibt; läuft nach dem Höhen-Sicherheitsnetz. Häufigkeit (400 Kämpfe): 1×1 oft, 2×1 ~5 %, 2×2 ~4 % (wenig Platz auf 5×5). Nicht in der Ortspersistenz (`scenery`).
- Darstellung: Maßstab so, dass die Grundfläche die Felder füllt; Fußpunkt Mitte der Grundraute. Ein Haus, das eine Figur dahinter verdeckt, wird durchscheinend (wie Figuren). Fix nebenbei: verborgene Ersatzsymbole unter Grafiken waren durch die neue Symbol-CSS sichtbar (`[hidden]`).
- Simulation Gosse (600): 71 % Siege (vorher 69 %), keine Fehler. Tests: `tests/combat-gosse-houses.cjs` (Katalog, Platzierung, Engine-Belegung, keine Persistenz, Host), Zählungen in Manifest-/Browsertests angepasst.

### Welle G3 (08.12.2026, Claude) – Gesamtpaket: restliche Objekte und Höhenmodule
- Lieferung „Valcrest_Combat_Gesamtpaket“ (README unter `docs/grafik-lieferungen/2026-12-08-gesamtpaket.md`). Bodenkacheln (Atlas B) waren nicht enthalten; die Häuser sind identisch mit G2.
- 17 Umgebungsobjekte eingebaut (Kerze gestrichen): bereinigt (Alpha < 16, lose Bildreste unter Vorhang, Runenkreis, Statue, Gerüst entfernt), auf 624×624 mit Fuß bei 552 bzw. mittig (Runenkreis Boden, Kronleuchter overhead). Damit haben alle 35 Objekte eine Grafik; das Ersatzsymbol greift nur noch bei Ladefehlern. Größen in `combat-visual.js` (Brunnen, Gerüst, Marktstand 2×2; Vorhang, Galgen 2×1, wie bisher nur optisch).
- Höhenmodule H-001–H-010 als `assets/combat2/height/`: `stone-1/2`, `wood-1/2` (Podest/Plattform je Ebene), `stairs-*`, `ramp-*`, `ladder-wood/iron`. Die Lieferung war nicht einheitlich skaliert (Steinpodest 1 zu flach, Podest 2 zu niedrig, Treppen/Rampen zu hoch); Podeste: nur der senkrechte Wandteil auf 0,225 bzw. 0,45 Kachelbreiten gebracht (Deckfläche und Fuß unverzerrt), Treppen/Rampen gleichmäßig gestaucht. Eisenleiter: dunkler Freistellungsrand entfernt. H-011/H-012 (Geländer, Abbruchkante) noch nicht eingesetzt (reine Deko).
- Darstellung: Jedes Höhenlayout hat ein Material (`material` stone|wood, `ladder` wood|iron in `combat-height-profiles.js`; Hafen-Frachtstapel, Bühne, Laufsteg, Baustelle Holz, Laufsteg mit Eisenleiter). Erhöhte Felder zeigen das Modul statt der gezeichneten Wände, die Kachel darüber wird durchsichtig (Hervorhebungen bleiben). Treppe/Rampe/Leiter werden am unteren Feld gezeichnet; die Grafik steigt zur hinteren linken Kante (x−1), gespiegelt zur hinteren rechten (y−1); andere Richtungen behalten ⇡/☷. Neuer Helfer `gPosLv` (Position mit fester Ebene). Autor-Rückmeldung „Treppen 15–30° im Uhrzeigersinn drehen“: verglichen mit Drehung 15/22/30°; umgesetzt als Scherung 20° (`skewY`), weil eine Drehung die senkrechten Mauern kippt.
- Vorschau: `docs/combat2-hoehenmodule.png`, `docs/combat2-objekte-gesamtpaket.png`. Tests: Modul-Dateien je Material/Ebene/Übergang (`combat-height-profiles.cjs`), Manifest 42 freigegeben, Overhead-Sprites mittig. Browser- und Node-Suite grün.

### Welle G4 (08.12.2026, Claude) – Schatten und weicher Boden (CSS, kein WebGL)
- Autorwunsch: Objekte mit Schatten, besser ins Spielfeld integriert; weiche Übergänge zwischen Kacheln, sobald Bodenkacheln da sind.
- Kontaktschatten: weiche Ellipse am Fußpunkt jedes stehenden Objekts (Größe aus der Grundfläche, `--vc-foot` im Sprite-Layer), unter Figuren ebenfalls. Schlagschatten: `drop-shadow` nach rechts unten (Licht von hinten links) an Objekten, Höhenmodulen und Treppen/Leitern; Boden- und Overhead-Objekte (Runenkreis, Wasser, Kronleuchter) ohne Kontaktschatten.
- Bodenschicht `.gfloor`: je Feld ein Bodenstück `.gf`, 1,2× größer als das Feld, Maske aus vier Verläufen (innen deckend, über die Kante ausblendend). Die Feld-Buttons darüber sind durchsichtig (Hervorhebungen und Tippen bleiben). Je Feld kann künftig ein eigener Boden stehen (`arena.tiles[].ground` → `ValcrestCombatAssets.ground`); dann laufen verschiedene Böden weich ineinander. Heute sichtbar: weicher Spielfeldrand, keine harten Rautenkanten.
- Test: `combat-arena-format-browser` prüft die Bodenfarbe jetzt an der Bodenschicht, ein Bodenstück je Feld und durchsichtige Feld-Buttons. Vorschau `docs/combat2-schatten.png`.

### Welle G5 (08.12.2026, Claude) – Integrationsaudit: Bodenkacheln, Treppen klein/groß
- Lieferung „Valcrest_Combat_Integrationsaudit“ (README und Geometrievertrag unter `docs/grafik-lieferungen/2026-12-08-*`). Vom Autor mit „ab ins Spiel“ freigegeben; eingebaut nur `kandidaten/`, nicht `pruefen/` und `referenzen/`.
- Bodenkacheln: 92 Kandidaten in neun Sets je Bodenmaterial (`assets/combat2/ground/<material>/`): mud→B01 Gosse, cobble→B01b Pflaster, dock→B02 Hafen, metal→B03 Messing, arcaneStone→B04 Arkanum, tile→B05 Kirchenbezirk, marble→B06 Marmor, grass→B09 Hain, sewer→B10 Kanalisation; earth/wood/rock ohne Set (Farbe). Je Feld eine feste Variante aus Arena-Seed und Feld (`ValcrestCombatAssets.groundTile`), Schmuckkacheln (Gitter, Anker, Runen, Pfützen, Pfade) etwa 1 von 8. Gezeichnet in der weichen Bodenschicht aus G4.
- Treppen/Rampen: Kandidaten NE/NW je klein und groß (`stairs|ramp-<stone|wood>-<1|2>-<ne|nw>.webp`), SE/SW gesperrt (Ersteller) → dort weiter ⇡/☷. Ersetzt die gescherten Einzelgrafiken aus G3. Fuß = Mitte der Grundraute, `scaleY(.9)` (Vertrag 156 px je Ebene, Brett 140 px).
- Regelergänzung (Autor: „klein und groß sind für 1-stufig und 2-stufig“): Treppe und Rampe überbrücken bis zu zwei Ebenen, +1 Bewegung je Ebene (`rise` in `combat-balance.js`); Leiter bleibt eine Ebene. Layouts: Terrassen mit großer Treppe in der Mitte (0→2), Burghof-Wehrgang auf Ebene 2 mit großer Treppe.
- Nicht übernommen: Objekt-Kandidaten des Pakets (die Objekte sind seit G3 eingebaut), Leitern (nur Einzelgrafik), Gossenhaus-Drehungen (gesperrt).
- Tests: große Übergänge (Kosten 2, nie Leiter), Dateien je Material/Größe/Richtung; Browser- und Node-Suite grün. Vorschau `docs/combat2-boeden.png`, `docs/combat2-grosse-treppen.png`.

### Welle E6 (08.12.2026, Claude) – DM-Hänger: Verbindungswächter, V2.2 fest an
- Ursache: Ein hängender Anbieterstream wurde nicht erkannt; 180 s Timeout × 3 Versuche hielten „Der Dungeonmaster schreibt …“ bis ca. 9 min stehen. Die Schalter V2.2/V4.0 waren nicht die Ursache.
- `dmxOnce` (`data/app/02-speicher-dm.js`): `DMX_WATCH` – erste Daten nach 30 s, Funkstille im Stream 35 s, gesamt 120 s; Abbruch mit Code `stall` und verständlicher Meldung. `dmSample` zeigt nach 12 s „Der Dungeonmaster braucht länger als sonst …“. Gemessen mit gestubbtem Anbieter: klare Fehlermeldung nach ca. 97 s statt 9 min.
- V2.2-Prompt ist immer aktiv (kein Schalter mehr). V4.0 und der Modellbenchmark liegen eingeklappt unter „Entwicklung: Testengine und Benchmark“, bis der Benchmark gemessen ist (`dm-v40-quality/responses.jsonl` ist leer, 78 Anfragen offen).
- Offen: V4.0-Benchmark ausführen, dann über Standard entscheiden. WebKit-Teile der Browsertests lokal nicht ausführbar (kein WebKit), CI prüft sie.

### Welle A7 (09.12.2026, Claude) – 7×7-Arenen (Entscheidung der Autorin)
- Plätze (market, arena), Hallen (throne, library, warehouse, chapel), Wiesen/Gärten (garden, farm), Wald und Friedhof: 7×7, aber nur ab 3 lebenden Gegnern (`arena.largeMinEnemies`); sonst 5×5. Duelle, Visionen und Simulation bleiben 5×5.
- Höhenprofile (H1) gelten weiter nur für 5×5; 7×7-Arenen sind eben.
- Handy: Zoom ist an (wie bei 8×8), Kacheln bleiben antippbar.
