# Regeln: Spielermodelle in neuer Kleidung

Ziel: Das Modell bleibt zu 100 % gleich, nur die Kleidung wechselt. Werkzeug: `tools/figuren/kleide.py`, die einzelnen Kleider stehen in `tools/figuren/stuecke.py`, die Meisterroben in `tools/figuren/roben.py`, Novizen- und Adeptenroben in `tools/figuren/einfach.py`, die Kleider der zweiten Heldin in `tools/figuren/zweite.py`, die Festkleidung in `tools/figuren/fest.py`, alles für die dritte Heldin in `tools/figuren/dritte.py`, das Silberornat in `tools/figuren/ornat.py`.

## 1. Das Modell wird nie gezeichnet

1. Es gibt genau vier Modelle, jedes mit einem festen Grundbild: `char_basis_m`, `char_basis_w` (rotes Haar, Zopf), `char_basis_w2` (dunkles langes Haar), `char_basis_w3` (blondes langes Haar, Blüte).
2. Gesicht, Haar, Hals, Hände, Füße, Haltung und Körpermaß kommen immer aus dem Grundbild. Sie werden nicht nachgezeichnet, nicht von einem Bildgenerator neu erzeugt, nicht verschoben und nicht umgefärbt.
3. Die Tunika und Hose des Manns sowie die Unterwäsche der Heldinnen sind Grundkleidung und gehören nicht zum Modell. Sie dürfen verschwinden, unter neuer Kleidung aber nirgends hervorschauen.
4. Ältere Kleiderbilder zeigen nur ähnliche Gesichter. Sie dienen als Vorlage für Stoff und Schnitt, nie für Kopf oder Hände.
5. Das Haar endet nie an einer Schnittkante. Fällt das offene Haar der zweiten Heldin hinter ein Kleid, laufen die Strähnen weiter, bis der Stoff sie verdeckt (`haar_weiter` in `kleide.py`). Schwarze Reste des alten Hintergrunds am Haarrand nimmt `haarsaum.py` weg; dabei ändert sich nur der Umriss, keine Farbe.

## 2. Aufbau in Lagen

Von hinten nach vorn:

1. **Hinten:** Ärmelfutter, Kragen hinter dem Hals, Polster, Umhangrückseite.
2. **Modell:** das unveränderte Grundbild. Körperteile, die ganz im Kleid stecken, werden ausgeblendet.
3. **Vorn:** das Kleidungsstück ohne jeden Rest von Haut oder Haar der Vorlage.
4. **Davor:** Haar, das über die Brust fällt (der Zopf von `w`), wieder aus dem Grundbild.

## 3. Drei Wege zu einem Kleid

| Weg | Wann | Beispiel |
|---|---|---|
| **A Übertragen** | Das Stück gibt es an einem anderen Modell. Ausschneiden, an Passpunkten auf den neuen Körper ziehen. | `char_robe_blut_m_m`, `char_robe_m_w2` |
| **B Umfärben** | Gleicher Schnitt, anderer Stoff. Falten und Licht bleiben, Farbe und Fäden werden neu gesetzt. | zurzeit keines |
| **C Neu gestalten** | Es gibt nur eine Beschreibung. Ein vorhandener Schnitt wird zum neuen Stoff, dazu Borten, Stickerei, Hemd und Schmuck. | `char_robe_blut_m_w` |

**Schulroben** sind Weg C mit festem Ablauf: Eine gemalte Meisterrobe einer anderen Schule gibt den Schnitt. Stoff, Metall und Steine bekommen je eine eigene Farbrampe, die alten Zeichen auf Brust oder Vorderbahn weichen einem neuen Zeichen der Schule. Zwei Schulen mit gleichem Schnitt müssen sich in Farbe und Zeichen klar unterscheiden. Alle drei Ränge einer Schule teilen Farben und Zeichen: die Novizenrobe schlicht mit einem Zeichen, die Adeptenrobe mit Schulterumhang und Steinen, die Meisterrobe am reichsten.

**Dritte Heldin:** Alles ist Weg A von der zweiten Heldin. Eigene Stücke des Werkzeugs laufen Lage für Lage über gemeinsame Passpunkte. Bei gemalten Rüstungen und Roben sind Kopf, Hände und bloße Haut vorab abgegrenzt (`tools/figuren/masken/`), an ihre Stelle tritt das Grundbild. Ihre lange Strähne liegt immer vor dem Kleid (`LOCKE`). Dunkles Haar der Vorlage zwischen Arm und Taille wird blond. Bei Kronen und Kapuze steht die Figur etwas tiefer im Bild (`MASSSTAB`), damit der Kopfschmuck Platz hat.

**Festkleidung** ist Weg A mit dem Gegenstandsbild als Vorlage: Das Bild aus dem Inventar (`item_gar_<Nummer>`) wird selbst angezogen, damit Inventar und Figur dasselbe Kleid zeigen. Der Rumpf läuft über Passpunkte, jeder Ärmel über Querschnitte entlang des Arms, Schulternähte teilen sich ihre Punkte. Kurze Stücke bekommen Hose und Stiefel des eigenen Modells, offene ein Hemd. Kein Kragen und keine Naht liegt vor dem Gesicht (`GESICHT`).

**Der Mann** wurde mit zu langem Hals gemalt. Seit dem 26.12.2026 steht sein Kopf in jedem Bild 17 Zeilen tiefer (bei 512 × 768), Gesicht und Körper sind unverändert. Neu gelieferte Bilder mit langem Hals bringt `python3 tools/figuren/hals.py <Name>` einmal auf dieselbe Höhe. Die Vorlagen `vorlagen/lang_*` zeigen ihn noch vorher und dienen nur als Schnittmuster.
- *Große Rüstungen* (`mann.py`): Er trägt die gemalte Rüstung des Ladenbilds selbst. `vorlagen/ix-bNN.webp` ist das Ladenbild, mit Real-ESRGAN vierfach vergrößert und verkleinert abgelegt. Von ihm sind nur Kopf und Hals zu sehen. Was der Bildrand oben abgeschnitten hatte, wird gespiegelt ergänzt und rund abgeschlossen (`KAPPEN`).
- *Schulroben und Festkleidung* (`mannroben.py`): die Schnitte der zweiten Heldin, an Schultern, Taille und Hände des Manns gezogen (Weg A).

**Silberornat** ist für die dritte Heldin gemalt und wird von den anderen getragen (Weg A). Der Mann bekommt eine geschlossene Fassung: den Schnitt seiner Adeptenrobe in Schwarz, darüber Gürtel, Ketten und Rockbahn des Ornats. Sein Bild baut auf `char_robe_a_m` auf und wird mit dem neuen Grundbild neu gemacht.

**Schleier-Schnitt** (`schleier.py`): vom Autor gelieferte, fertig gemalte Figuren in der Haltung des Grundbilds. Gesicht und Haar kommen aus dem Grundbild, der Körper bleibt gemalt, weil die Gewänder Haut zeigen, wo das Grundbild Unterwäsche trägt. Prüfen: Das Gesicht liegt höchstens 2 Punkte daneben, kein Kragen und kein Hut wird vom Haar des Grundbilds abgeschnitten.

Zuerst A, dann B, dann C. Frei erfundene Schnitte ohne gemalte Vorlage gibt es nicht: Sie fallen im Stil ab.

## 4. Schneiden und Anpassen

1. Koordinaten immer auf dem Blatt 1024 × 1536. Gemalt wird in der Größe des Grundbilds.
2. Die Vorlage wird mit Raster vergrößert angesehen, die Schnittlinien werden von Hand gesetzt. Haar, Haut, Ringe und Lücken zwischen Arm und Rumpf kommen heraus.
3. Passpunkte mindestens an: Kragen, Halsausschnitt, Schultern, Achseln, Ellbogen innen und außen, Manschetten, Taille, Hüfte, Knie, Saum, Schuhspitzen und Fersen.
4. Das Kleid folgt dem Körper, nie umgekehrt. Ist es zu eng, wird das Kleid weiter.
5. Löcher, die eine entfernte Hand oder ein Zopf der Vorlage hinterlässt, werden als Stoff gemalt: dunkles Futter mit weichen Falten, Saum fortgesetzt oder die andere Hälfte des Kleids gespiegelt.
6. Ein offener Ausschnitt bekommt ein Hemd oder einen Einsatz.
7. Von der ersten auf die zweite Heldin: Die fertige Robe wird mit gemeinsamen Passpunkten angepasst (schmalere Taille, kürzere Beine, engerer Stand). Die Schuhe der Vorlage fallen am Saum weg, dahinter kommen ihre eigenen Stiefel. Wo der Zopf lag, wird die andere Hälfte gespiegelt und an die Nähte angeschmiegt.

## 5. Licht und Stoff

1. Alle Figuren haben warmes Feuerlicht von links und kaltes blaues Licht von rechts. Neue Kleidung bekommt beide Kanten (`randlicht`).
2. Neue Farben laufen über Helligkeitsrampen: tiefe Schatten, satte Mitte, helle Kante. Kein flaches Überfärben.
3. Gold und Silber sind Fäden: gebrochene Helligkeit, kleiner Schatten auf dem Stoff, nie reines Gelb oder Weiß.
4. Muster stammen möglichst aus vorhandenen gemalten Stücken.
5. Keine Logos, Wasserzeichen oder fremden Bilder. Schriftzeichen nur als erfundene Runen.

## 6. Prüfungen

Das Werkzeug bricht ab, wenn eine der ersten drei Prüfungen scheitert.

1. **Modell gleich:** Jeder sichtbare Punkt des Modells stimmt mit dem Grundbild überein, Abweichung 0.
2. **Kleid weit genug:** Ausgeblendete Haut steht höchstens 10 Punkte breit über das Kleid hinaus. Bei Festkleidung mit Stiefeln sind es 26 (`spiel`), weil die Stiefel schmaler sind als die nackten Füße.
3. **Speichern:** Verlustfreies WebP, nach dem Laden erneut verglichen. Nur der Stoff wird auf Stufen von 6 Tönen gerundet, bei großen Bildern auf höchstens 12. Höchstens 700 KB.
4. **Ansehen, vergrößert:** Gesicht und Kragen, Hals, beide Hände, Achseln, Taille, Saum und Füße. Gesucht werden Reste der Vorlage, Lücken, harte Nähte und Grundkleidung.
5. **Ansehen, in Spielgröße:** neben zwei vorhandenen Figuren. Fällt das Bild auf, ist es nicht fertig.

`tools/bilder-verkleinern.py` lässt diese Figuren unberührt.

## 7. Einbinden

1. Dateiname `img/char_<Schlüssel>_<m|w|w2>.webp`, Festkleidung `char_gar_<Nummer>_<Modell>`.
2. Namen in `IMGS` in `data/app/07-systeme-klang.js` eintragen, sonst zeigt das Spiel das Bild nicht.
3. Aufruf: `cd tools/figuren && AUS=../../img python3 kleide.py --webp <Name>`. Ohne Namen entstehen alle. Ohne `--webp` entsteht nur ein PNG zum Ansehen in `/tmp/kl`.

## 8. Grenzen

- Nur die Haltung des Grundbilds.
- Rückansichten von Rüstungen und Roben fehlen als Vorlage. Sie brauchen eigene Vorarbeit.
- Unterwäsche wird mit diesem Werkzeug nicht erzeugt.
- Was unter dem Kleid liegt, etwa der Hinterkopf im Kragen, ist gemalt und kann nicht verglichen werden.

## 9. Was fehlt (Stand 26.12.2026)

1. Zweite Heldin: Grundbilder und Schulroben vollständig. Dritte Heldin: Rüstungen, Roben und Festkleidung vollständig, Unterwäsche alle 24 Sets, vorn und hinten, dazu die Rückansicht des Grundbilds (`tools/figuren/waesche.py`).
2. Mann: Rüstungen, Schulroben und Festkleidung vollständig.
3. Festkleidung `gar_01` bis `gar_16` für alle vier Figuren vollständig.
4. Schulroben der ersten Heldin: vollständig, 19 Schulen mit je drei Rängen.
6. Schleier-Schnitt: W1, W2 und W3 besitzen je 19 schulbezogene Vorderansichten (57 Robenränge pro Figur). Die blonde W3 nutzt `img/char_schleier_robe_<Schule>_w3.webp` und die bestehende Schneiderin; allgemeine Roben und männliche Figuren bleiben unverändert. Die W3-Vorlagen sind in der W3-Schleier-Lieferung archiviert, einschließlich der ergänzten violetten Illusionsrobe.
5. Rückansichten (vorerst zurückgestellt).

## 10. Gegenstandsbilder für die Läden

Jeder Gegenstand hat ein eigenes Bild `img/item_<Schlüssel>.webp`. Werkzeuge in `tools/gegenstaende/`:

- `kleidung.py`: Schulroben, aus der gezeichneten Figur gelöst, vor dunklem Grund.
- `umfaerben.py`: Kampfmagier-Harnische, Erzmagier-Ornate, Flickenwams, Novizengewand, kleiner Rucksack.
- `rendern.py`: Juwelen (`item_juwel_<Art>`), Runenwetzstein, Giftstein, Duellantenband, Bebensiegel, Audikinese-Stein und Wolldecke, in Blender gebaut.
