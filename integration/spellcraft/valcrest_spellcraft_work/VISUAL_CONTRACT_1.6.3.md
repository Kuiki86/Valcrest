# Spellcraft 1.6.3 — VFX-Übergabevertrag

Nutzerentscheidung: Jeder Zauber benötigt einen eigenen sichtbaren Effekt. Die vorhandene Effektebene von Claude wird wiederverwendet; kein zweiter Renderer. Keine Änderung am Git-Repository.

## Befund am Host (gelesener Main-Stand)
- `data/combat-visual.js`: `ValcrestCombatVisual.cell(arena,x,y)` projiziert sichtbare Umgebungsobjekte und laufende Zonen separat als `{objects,effects}`. Die Zonenliste enthält Feuer, Eis, Elektrizität, arkane Entladung, Nässe, Öl, Rauch, Dampf, Scherben, Trümmer. `geometry()` beschreibt reine Darstellungsgeometrie.
- `index.html`: lädt `combat-visual.js`, `combat-asset-manifest.js`, `combat-atmosphere.js`, `combat-weather.js` und `combat-lighting.js`.
- Eine dedizierte API für Zauberanimationen im aktuellen Renderer oder Claudes parallelem Branch konnte nicht verifiziert werden. Keine erfundene Host-API verwenden.
- Quellen: https://github.com/Kuiki86/Valcrest/blob/main/data/combat-visual.js und https://github.com/Kuiki86/Valcrest/blob/main/index.html.

## Implementierter isolierter Adapter
`visual_profiles.json`: 57 Grundzauber, 10 bestehende Elementarfusionen, 52 registrierte konkrete Paare, 2 Varianten, insgesamt 121 individuelle Effekt-IDs und Motivkombinationen. Keine der 77 offenen Altprofilzuordnungen oder der vier verworfenen Konzepte wird aktiviert. Diese benötigen bei Freigabe eigene Profile bzw. Profilvarianten.

Jedes Profil enthält Palette, cast, travel (optional), impact, persistent (optional). Motive sind semantische Art-Direction-IDs, KEINE bereits vorhandenen Sprite-Dateinamen. `artStatus=direction_only` und `renderStatus=not_integrated` bleiben bis zur Produktion/Integration gesetzt. Auch Varianten wie Tierprofile, Formen und Runen benötigen später eigene visuelle Parameter; kein Anspruch auf vollständig ausgerenderte Kombinationen.

`spell_visual_bridge.js` ist CommonJS/Browser-UMD. Browser benötigt die JSON-Daten zuerst als `globalThis.ValcrestSpellVisualProfiles`; ein JS-Wrapper liegt bei. `project(event,{isVisible})` erwartet ausschließlich bereits durch die Engine bestätigte und für den Betrachter gefilterte Ereignisse. `event`: `{id,spellId,phase,committed:true,visible:true,cells:[{x,y,z?}]}`. Eindeutige Event-ID je Phase/Instanz, kein Trust in UI oder DM. `isVisible` muss vom Host kommen; Koordinaten und Sichtbarkeit sind vor Veröffentlichung zu autorisieren. Der Adapter erzeugt keine Mechanik, kein Timing und keine Spielereignisse. `projectFrame` dedupliziert Events innerhalb eines Frames, nicht über Frames. Host besitzt Zeitleiste, Effektlebensdauer, Abbruch, Enttarnung und Wiedergabe. Hidden-Ereignisse/Koordinaten werden nicht projiziert; Host muss zusätzlich Wahrnehmungsberechtigungen (z.B. unsichtbare Zauberquelle) vorab prüfen. Fehlgeschlagene Zauber werden hier nicht dargestellt; ein späterer fizzle-Effekt braucht ein separat autorisiertes Ereignis.

`composeCell(base,frame,x,y,z=0)` ergänzt das bestehende Ergebnis von `CombatVisual.cell` um `spellEffects`, ohne `objects`/`effects` zu ändern. Dies ist ein neutraler Adaptervorschlag, noch nicht Claudes tatsächliche Renderer-API. Keine Änderung an mechanischer Feldbelegung oder Spielzeit.

## Für Claude
1. Tatsächliche Effektebene und vorhandene Assets auf seinem aktuellen Branch prüfen; IDs auf existierende Partikel/Animationen mappen. Keine parallele Canvas- oder Animationsengine.
2. Engine meldet bestätigte cast/travel/impact/persistent-Ereignisse, mit tatsächlichen Ziel- und Kollisionskoordinaten, Höhen und Sichtbarkeitsregeln. Bei Bann, Tod, Konzentrationsverlust etc. persistent-Events aus dem aktuellen Frame entfernen. Keine doppelte Darstellung bestehender Umweltzonen (z.B. brennendes Feld).
3. Cast, travel und impact visuell unterscheidbar machen; optional persistente Effekte. Form beeinflusst Geometrie, Rune verändert zusätzliche sichtbare Eigenschaften, Meisterschaft skaliert Darstellung begrenzt. Bestehende Licht- und Wetterengine für echte Lichtwirkung verwenden. VFX selbst verändern weder LP noch Lichtmechanik.
4. Einzelprofile: Feuerball Kugel+Explosion; Sonic Boom Druckfront mit Luftverzerrung, Rückstoß und Desorientierung nach autorisiertem Treffer; Zeitstasis Uhrkreis+Stasishülle; Sphärensprung zwei getrennte Risse; Polaritätsfeld Feldlinien+autorisierter Waffenflug; Lichtlenkung echte Strahlenwege; Licht-/Schattenelementare eigene Körper und dynamische Auren. Keine durch VFX erfundene Bewegung. Bei Unsichtbarkeit kein sichtbares dauerhaftes Schimmern für Gegner ohne entsprechende Wahrnehmung.
5. VFX-Qualitätsoptionen, reduzierte Bewegung, mobile Performance und Layer-Reihenfolge (Boden, Objekt, Einheit, Effekt, UI) an tatsächlichen Renderer anpassen; Effekte niemals Spielzustand oder Bedienbarkeit blockieren. Browserregression und Asset-Abnahme offen.

## Teststand
21/21 Adaptertests, 37/37 Registertests; 42.016 Kostenvergleiche erneut bestanden. Kein Host-/Browser-Test. Bestehende 1.5-Testlogs aus Vorgängerpaket sind historisch, nicht neu ausgeführt.
