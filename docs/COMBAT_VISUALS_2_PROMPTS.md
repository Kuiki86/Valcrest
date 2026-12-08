# Valcrest Combat – Prompt-Liste Grafikproduktion

Stand 08.12.2026. Zwölf Atlanten mit je 4 Motiven: Atlas 01–09 sind die 36 Umgebungsobjekte CE-001 bis CE-036, Atlas 10–12 die Höhenmodule (Podeste, Treppen, Rampen, Leitern).

Abgleich: `data/combat-asset-manifest.js` (IDs, Zielpfade), `data/combat-visual.js` (Größe, Ebene, Anker), `docs/COMBAT_VISUALS_2_MASTERKATALOG.md` (Motive, Material).

## So benutzt du die Liste

1. Je Atlas den **Masterprompt** und darunter den **Atlasprompt** in den Bildgenerator geben.
2. Gib als Stilreferenz `assets/kampfgelaende-wege/vorschau.png` mit; zusätzlich für Bäume und hohe Objekte `baum_eiche.webp`, für Kisten `ux-cand-009.webp` und für den Boden `gras.webp`.
3. Wenn der Generator keine Transparenz liefert: einfarbig dunkelgrüner Hintergrund (#0f3a2a), der später freigestellt wird. Der Hintergrund darf nicht im Objekt vorkommen.
4. Ich schneide den Atlas in 4 Zellen von je 624×624 px, stelle frei und lege die Dateien unter dem Zielpfad ab. Erst nach deiner Sichtfreigabe wird `ready:true` gesetzt.

Zellen: TL = oben links, TR = oben rechts, BL = unten links, BR = unten rechts.

---

## Masterprompt (vor jeden Atlas setzen)

```
Ein 2×2-Atlas mit vier einzelnen, freigestellten, handgemalten Fantasy-Rollenspiel-Objekten im Stil der beigefügten Valcrest-Kampfgrafiken. Alle vier Zellen exakt gleich groß und quadratisch, keine Trennlinien, keine Schrift, keine Zahlen, keine Bodenplatten, keine gemeinsame Szene. Orthografische isometrische 2:1-Projektion, identische Blickrichtung (Kamera von vorne-oben, 30°) und identischer Maßstab wie die Referenz: ein Bodenfeld ist eine Raute im Verhältnis 2:1, die 624 px breit wäre. Jedes Objekt steht mittig in seiner Zelle, sein Fußpunkt (wo es den Boden berührt) liegt waagerecht mittig und bei 84 % der Zellenhöhe. Hohe Objekte dürfen nach oben in die Zelle ragen, aber nie über den Zellrand. Handgemalte Texturen mit sichtbaren Pinselstrichen, gedämpfte natürliche Farben, klare dunkle Silhouettenkante, neutrales weiches Licht von oben links. Keine eingebrannten farbigen Lichtkegel, kein Glühen außer wo ausdrücklich verlangt. Nur ein dezenter Kontaktschatten direkt am Fußpunkt. Transparenter Hintergrund. Hohe Auflösung, mindestens 1248×1248 px für den ganzen Atlas.
```

Sonderregeln, die in einzelnen Atlasprompts wiederholt werden:
- **2×1-Objekte** sind breiter, aber nicht höher als nötig: Sie liegen diagonal entlang der Rautenkante, der Fußpunkt bleibt in der Mitte der Unterkante.
- **2×2-Objekte** füllen die Zelle in der Breite fast vollständig aus, stehen aber trotzdem auf einem gemeinsamen Fußpunkt.
- **Bodenobjekte (ground)** sind flach auf der Raute, ohne Sockel, mittig in der Zelle (Anker 50 %/50 %).
- **Hängende Objekte (overhead)** werden von leicht unten gezeigt, schwebend, ohne Kette bis zum Bildrand, mittig (Anker 50 %/50 %).
- Zustände (beschädigt, gefroren, deaktiviert) erzeugt das Spiel per Filter. Bitte nur den intakten Zustand malen.

---

## Atlas 01 · Land und Natur (bereits vorbereitet)
```
TL CE-001 hay: kompakter goldbrauner gebundener Strohballen, sichtbare Halme und zwei Hanfschnüre, kein Feuer.
TR CE-002 fence: niedriges robustes mittelalterliches Holzzaun-Segment, zwei Pfosten, zwei Querlatten, verwittert, kein Tor.
BL CE-003 bush: dichter natürlicher grüner Busch, runde niedrige Silhouette, kein Baumstamm, keine Blüten.
BR CE-004 rock: massiver grauer Naturfels mit Moosflecken, breite flache Basis, kniehoch.
```
Dateien: `assets/combat2/objects/hay.webp`, `fence.webp`, `bush.webp`, `rock.webp`

## Atlas 02 · Hafen
```
TL CE-005 oil (Boden, flach): unregelmäßige dunkle Öllache auf der Bodenraute, schillernder Regenbogenglanz am Rand, keine Flammen, keine Pfütze aus Wasser, flach ohne Höhe, mittig.
TR CE-006 net (1 Feld): zusammengeworfenes Fischernetz aus grobem Hanf über einem kleinen Holzgestell, Korkschwimmer, ein paar Muscheln, hüfthoch.
BL CE-007 cart (2×1, liegt diagonal): zweirädriger Handelskarren aus Holz mit Deichsel, beladen mit Säcken und einer Kiste, Eisenbeschläge an den Rädern.
BR CE-008 sluice (2×1, liegt diagonal): kurzes Schleusentor aus dicken Eichenbohlen mit Eisenrahmen und Handkurbel, nasse Unterkante, ohne Wasser drumherum.
```
Dateien: `oil.webp`, `net.webp`, `cart.webp`, `sluice.webp`

## Atlas 03 · Hextech
```
TL CE-009 generator (2×2, groß): Hextech-Generator, Messinggehäuse mit Nieten und Rohrstutzen, in der Mitte ein gefasster blauer Kristall, der schwach leuchtet (nur der Kristall glüht), mannshoch, breiter Sockel.
TR CE-010 pipe (2×1, diagonal): Abschnitt dicker Messing- und Kupferrohre auf zwei niedrigen Eisenstützen, mit Flansch und Druckanzeige, kniehoch.
BL CE-011 valve (1 Feld): freistehendes Ventil mit großem roten Handrad auf einem kurzen Rohrstück aus Messing, kniehoch.
BR CE-012 furnace (2×2, groß): gemauerter Schmelzofen aus dunklen Ziegeln mit Eisentür, durch Schlitze sichtbare Glut (nur dort Orange), kurzer Schornstein, mannshoch.
```
Dateien: `generator.webp`, `pipe.webp`, `valve.webp`, `furnace.webp`

## Atlas 04 · Mobiliar (Arkanum-Priorität)
```
TL CE-013 bench (2×1, diagonal): lange schlichte Holzbank mit vier Beinen, abgenutzte Sitzfläche.
TR CE-014 table (2×1, diagonal): rechteckiger Eichentisch, darauf ein Kerzenständer ohne Flamme, ein Krug und Pergamente.
BL CE-015 bookshelf (1 Feld, hoch): hohes Bücherregal aus dunklem Holz, voll mit ledergebundenen Büchern und Schriftrollen, oben verziert, deutlich höher als breit.
BR CE-016 workbench (2×1, diagonal): Werkbank mit Schraubstock, Werkzeugen, Holzspänen und einer kleinen Messinglupe.
```
Dateien: `bench.webp`, `table.webp`, `bookshelf.webp`, `workbench.webp`

## Atlas 05 · Tempel (Arkanum-Priorität)
```
TL CE-017 altar (1 Feld): Steinaltar aus hellem Sandstein mit eingemeißelten Runen und weißem Tuch, hüfthoch, ohne Opfergaben.
TR CE-018 candle: gestrichen (Entscheidung 08.12.2026), Zelle leer lassen oder Atlas als 3 Motive rendern.
BL CE-019 holyWater (1 Feld): Weihwasserbecken aus weißem Stein auf einem Fuß, ruhiges klares Wasser in der Schale, hüfthoch.
BR CE-020 pillar (1 Feld, hoch): klassische Steinsäule mit Kapitell und Basis, leichte Risse, deutlich höher als breit, ohne Dach.
```
Dateien: `altar.webp`, `holyWater.webp`, `pillar.webp`

## Atlas 06 · Adel
```
TL CE-021 curtain (2×1, diagonal): schwerer purpurroter Samtvorhang an einer frei stehenden Messingstange mit zwei Füßen, Falten bis zum Boden.
TR CE-022 statue (1 Feld, hoch): Marmorstatue einer Ritterin in Rüstung mit Schwert auf einem Sockel, keine bekannte Figur, mannshoch.
BL CE-023 mirror (1 Feld, hoch): großer Standspiegel mit vergoldetem Rahmen auf Füßen, Spiegelfläche hell und neutral (keine Spiegelung einer Person).
BR CE-024 throne (1 Feld): hochlehniger Holzthron mit rotem Polster und geschnitzten Armlehnen, ohne Wappen.
```
Dateien: `curtain.webp`, `statue.webp`, `mirror.webp`, `throne.webp`

## Atlas 07 · Stadt (Laterne: Arkanum-Priorität)
```
TL CE-025 stall (2×2, groß): Marktstand mit gestreiftem Stoffdach auf vier Holzpfosten, Auslage mit Obstkörben und Tüchern.
TR CE-026 scaffold (2×2, groß): hölzernes Baugerüst aus Stangen und Brettern mit einer Leiter, zwei Ebenen hoch, offen und durchsichtig.
BL CE-027 lantern (1 Feld, hoch): schmiedeeiserne Straßenlaterne auf einem Pfahl, Glas mit kleiner Flamme, kein Lichtkegel auf dem Boden.
BR CE-028 fountain (2×2, groß): runder Steinbrunnen mit niedrigem Becken und kleiner Mittelsäule, Wasser im Becken, kein spritzendes Wasser.
```
Dateien: `stall.webp`, `scaffold.webp`, `lantern.webp`, `fountain.webp`

## Atlas 08 · Untergrund
```
TL CE-029 grate (1 Feld): rostiges Eisengitter als freistehendes Stück in einem Steinrahmen, man kann hindurchsehen, hüfthoch.
TR CE-030 rubble (1 Feld): Haufen aus zerbrochenen Steinen und Mörtelbrocken, niedrig und breit, staubig.
BL CE-031 mushroom (1 Feld): Gruppe großer Höhlenpilze mit fleckigen Hüten, zwei davon kniehoch, dezent biolumineszent nur an den Lamellen.
BR CE-032 tombstone (1 Feld): verwitterter Grabstein mit abgerundeter Oberkante, Moos, unleserliche Gravur (keine echte Schrift).
```
Dateien: `grate.webp`, `rubble.webp`, `mushroom.webp`, `tombstone.webp`

## Atlas 09 · Besonderheiten (Runenkreis: Arkanum-Priorität)
```
TL CE-033 rune (Boden, flach): in den Boden eingelegter Runenkreis aus hellem Stein, feine eingravierte Zeichen (Fantasie-Runen, keine echte Schrift), flach auf der Raute, kein Leuchten, mittig.
TR CE-034 chandelier (hängend): eiserner Radleuchter mit sechs Kerzen, von leicht unten gesehen, schwebend ohne Kette zum Bildrand, kleine Flammen ohne Lichtschein.
BL CE-035 gallows (2×1, diagonal): schlichter Holzgalgen mit Querbalken und kurzem Podest, ohne Seil und ohne Person.
BR CE-036 firework (1 Feld): Holzgestell mit drei bemalten Feuerwerksraketen und Zündschnüren, nicht gezündet.
```
Dateien: `rune.webp`, `chandelier.webp`, `gallows.webp`, `firework.webp`

---

## Höhenmodule

Diese Grafiken braucht das Spiel, damit die Höhenstufen 0–2 sichtbar werden (Regeln: `docs/COMBAT_2_SIZE_AND_HEIGHT_CONTRACT.md`). Zusätzlich zum Masterprompt gilt:

```
Höhenmodule: Jede Zelle zeigt genau ein Bauteil auf genau einer Bodenraute. Eine Stufe ist so hoch wie eine halbe Rautenhöhe (156 px bei 624 px Rautenbreite). Die Oberseite eines Podests ist eine vollständige, flache Raute, auf die später Bodentexturen gelegt werden: Sie bleibt schlicht und einfarbig. Sichtbar sind nur die beiden vorderen Seitenflächen. Treppen, Rampen und Leitern führen genau eine Stufe hoch und zeigen nach hinten rechts (Richtung oben rechts im Bild); die Spiegelung nach hinten links erzeugt das Spiel durch horizontales Spiegeln.
```

### Atlas 10 · Podeste
```
TL H-001 podium-stone-1: Steinpodest Stufe 1, Seitenflächen aus behauenen grauen Quadern, Oberseite glatte helle Steinraute.
TR H-002 podium-stone-2: Steinpodest Stufe 2 (doppelt so hoch wie Stufe 1), gleiches Material, untere Quaderreihe etwas dunkler.
BL H-003 platform-wood-1: Holzplattform Stufe 1 auf Balken (Tribüne/Bühne), Seitenflächen aus senkrechten Brettern, Oberseite Dielen-Raute.
BR H-004 platform-wood-2: Holzplattform Stufe 2 auf höheren Balken mit Querverstrebung, Oberseite Dielen-Raute.
```
Dateien: `assets/combat2/height/podium-stone-1.webp`, `podium-stone-2.webp`, `platform-wood-1.webp`, `platform-wood-2.webp`

### Atlas 11 · Treppen und Rampen
```
TL H-005 stairs-stone: Steintreppe mit vier Stufen, eine Stufe hoch, führt nach hinten rechts, seitliche Wangen aus Quadern.
TR H-006 stairs-wood: Holztreppe mit vier Stufen und schlichtem Handlauf rechts, eine Stufe hoch, nach hinten rechts.
BL H-007 ramp-stone: gepflasterte Steinrampe, eine Stufe hoch, nach hinten rechts, Pflaster quer zur Laufrichtung.
BR H-008 ramp-wood: Holzrampe aus Planken mit Querleisten, eine Stufe hoch, nach hinten rechts.
```
Dateien: `assets/combat2/height/stairs-stone.webp`, `stairs-wood.webp`, `ramp-stone.webp`, `ramp-wood.webp`

### Atlas 12 · Leitern und Kanten
```
TL H-009 ladder-wood-1: Holzleiter, angelehnt an eine Kante der Höhe 1, nach hinten rechts, ohne Wand dahinter.
TR H-010 ladder-iron-1: eiserne Steigleiter mit Bügeln, Höhe 1, nach hinten rechts, ohne Wand dahinter.
BL H-011 edge-rail: niedriges Geländer aus Holz für die Vorderkante eines Podests, über eine Rautenkante, ohne Podest darunter.
BR H-012 edge-broken: abgebrochene Podestkante mit herabgefallenen Steinen (Absturzkante), über eine Rautenkante, ohne Podest darunter.
```
Dateien: `assets/combat2/height/ladder-wood-1.webp`, `ladder-iron-1.webp`, `edge-rail.webp`, `edge-broken.webp`

---

## Abnahme je Atlas
- Perspektive, Maßstab und Fußpunkt passen zu den vorhandenen Bäumen und Kisten; den Browser-Check mit dem Fußpunkt-Test mache ich.
- Keine Schrift, keine Wappen, keine bekannten Figuren oder Marken.
- Kein Leuchten außer dort, wo es im Prompt steht.
- Freistellung sauber, ohne Farbsaum.
- Die Höhenmodule (Atlas 10–12) werden erst nach Freigabe im Spiel verdrahtet. Bis dahin zeigt das Brett Höhen über Helligkeit und ▲-Marken.

---

## Bodenfelder (Atlas B) – damit der Kampfboden aussieht wie im Render

Im Spiel gibt es bisher nur Gras als echte Bodentextur, alle anderen Orte zeigen einen Farbverlauf. Pro Boden wird eine Raute gebraucht.

```
Eine einzelne, nahtlos kachelbare Bodenraute für ein isometrisches Fantasy-Rollenspiel im Stil der beigefügten Valcrest-Grafik gras.webp. Format exakt 624×312 px, die Raute füllt das Bild genau (Ecken oben, rechts, unten, links mittig an den Bildrändern), außerhalb der Raute transparent. Draufsicht in 2:1-Isometrie, keine Objekte, keine Schatten von Objekten, keine Schrift, gleichmäßiges neutrales Licht, gedämpfte Farben, handgemalte Textur mit feinen Details, die Kanten müssen an Nachbarrauten ohne sichtbare Naht anschließen.
Boden: <MATERIAL>
```

| ID | Datei | Material (für <MATERIAL>) | Wo im Spiel |
|---|---|---|---|
| G-002 | `assets/combat2/ground/cobble.webp` | graues Kopfsteinpflaster mit Fugen und etwas Moos | Gildenring, Steinbezirk, Märkte, Straßen |
| G-003 | `assets/combat2/ground/marble.webp` | polierte helle Marmorplatten mit feinen Adern | Kronhügel, Tempel, Thronsaal |
| G-004 | `assets/combat2/ground/arcaneStone.webp` | dunkler blaugrauer Stein mit feinen eingelassenen Runenlinien, ohne Leuchten | Arkanum, Labore |
| G-005 | `assets/combat2/ground/metal.webp` | genietete Eisen- und Messingplatten, leicht verkratzt | Messingviertel, Werkstätten |
| G-006 | `assets/combat2/ground/mud.webp` | festgetretener nasser Schlamm mit Pfützenresten und Stroh | Gosse |
| G-007 | `assets/combat2/ground/dock.webp` | Hafensteg aus breiten nassen Holzplanken mit Eisennägeln | Hafen |
| G-008 | `assets/combat2/ground/sewer.webp` | feuchte grünliche Kanalziegel mit dunklen Fugen | Tiefe, Kanalisation |
| G-009 | `assets/combat2/ground/earth.webp` | trockene festgetretene Erde mit kleinen Steinen | Ställe, Friedhof, Arena, Höfe |
| G-010 | `assets/combat2/ground/wood.webp` | Holzdielen einer Taverne, warm, abgenutzt | Tavernen, Lager, Bibliotheken |
| G-011 | `assets/combat2/ground/rock.webp` | rauer Höhlenfels, uneben, grau | Höhlen, Minen, Krematorium |
| G-012 | `assets/combat2/ground/tile.webp` | glasierte helle Badfliesen, quadratisch | Badehäuser, Leichenhalle |

Gras (G-001, `assets/kampfgelaende-wege/gras.webp`) ist vorhanden.
