# Combat Visuals 2.0 – Renderprompt CE-Atlas 01
Status: vorbereitet, Originalbild-Sichtabgleich vor Freigabe erforderlich.
Referenz: assets/kampfgelaende-wege/vorschau.png sowie baum_eiche.webp, ux-cand-009.webp, gras.webp. Vorhandene 2:1-Isometrie verbindlich; keine neue Kameraperspektive. 624×312 Bodenraute, quadratische Objektleinwand, Fußpunkt für hohe Objekte nach vorhandenen Baumankern (0.50,0.84). Für niedrige Objekte tatsächlichen Host-Anker prüfen.
## Masterprompt
Ein 2×2-Atlas mit vier isolierten handgemalten Fantasy-Rollenspiel-Umgebungsobjekten, passend zu den vorhandenen Valcrest-Kampfgrafiken. Alle vier Zellen exakt gleich groß, keine sichtbaren Trennlinien, keine Schrift, keine Nummern, keine Bodenplatten, keine gemeinsamen Szenen. Orthografische isometrische 2:1-Projektion, gleiche Blickrichtung und Maßstab wie Referenz. Natürliche Materialien, dezente neutrale Beleuchtung, klare Silhouetten, transparenter Hintergrund. Keine eingebrannten farbigen Lichtfelder. Jedes Objekt vollständig innerhalb seiner Zelle, kein Überschneiden. Schatten nur dezent am Fußpunkt. Ziel je Motiv 624×624 nach Extraktion; Arbeitsatlas mindestens 1248×1248 falls verfügbar. Keine Verzerrung beim Export.
| Zelle | CE-ID | Engine-ID | Motiv | Zielpfad |
|---|---|---|---|---|
| TL | CE-001 | hay | kompakter goldbrauner gebundener Strohballen, sichtbare Fasern und Schnur, kein Feuer | assets/combat2/objects/hay.webp |
| TR | CE-002 | fence | niedriges robustes mittelalterliches Holz-Zaunsegment, zwei Pfosten und Querlatten, kein Tor | assets/combat2/objects/fence.webp |
| BL | CE-003 | bush | dichter natürlicher grüner Busch, niedrige Silhouette, kein Baumstamm | assets/combat2/objects/bush.webp |
| BR | CE-004 | rock | massiver grauer Naturfels mit einzelnen Moosflecken, klare Basis | assets/combat2/objects/rock.webp |
## Abnahme
- Referenzbilder visuell vergleichen; keine bereits vorhandenen Objekte neu rendern.
- Vier quadratische Zellen ohne Motivüberschneidung extrahieren, Transparenz und tatsächliche Abmessungen prüfen.
- Darstellung im vorhandenen 5×5-Raster mit Figuren und Wegkacheln prüfen; keine Klickflächen blockieren.
- Manifest ready ausschließlich nach Datei- und Sichtprüfung setzen.
- Keine Änderung von Deckung, HP, Bewegungsregeln durch Grafik.
- Dokumentierte Exportgröße ist Zielwert, keine behauptete Renderauflösung.
## Restliste
CE-001–004 offen. CE-005–036 folgen gemäß bestehendem combat-asset-manifest.js. Keine neuen IDs.
