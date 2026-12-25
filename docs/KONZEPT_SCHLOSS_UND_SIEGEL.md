# Schlösser und Siegel (Lock & Seal Engine)

Stand 24.12.2026. Grundlage ist der Auftrag „Valcrest – Lock & Seal Engine 1.0“ des Autors. Schritt 1 (Entscheidung 147) und die weiteren Runenkreise (Entscheidung 148) sind gebaut.

## Was es im Spiel schon gab

| Bestand | Wo | Umgang |
|---|---|---|
| Zwei Resonanzverschlüsse, geöffnet per Probe mit dem Resonanzschlüssel | `RC11_RESONANCE_LOCKS`, `S.rc11Locks` | weiter die einzige Quelle für „offen“ |
| Dietrich, +2 Fingerfertigkeit | `IT.dietrich` | wirkt über die Fertigkeit auf die Zeitfenster |
| Trick „Schlossknacker“ bei Zinken-Jost | `TRICKS.schloss` | Übungsschloss als zweiter Weg |
| Siegel des Helden, Siegelbrecher bis Rang +1 | Entscheidung 86 | noch nicht verbunden |
| Türzustände und Truhen der Welt | `data/app/05-orte-darstellung.js` | verbunden an festen Orten (Entscheidung 155) |

## Runen

Alle zwölf gewöhnlichen Runen aus dem Entwurf sind im Spiel: `spaltung`, `echo`, `kette`, `umkehr`, `blutzoll`, `siphon`, `weite`, `stille`, `verzoegerung`, `bindung`, `resonanz`, `ueberladung`. „Harmonie“ ist kein eigener Eintrag. Die Meisterrunen heißen Sphärische Verbindung, Brillanz und Cataclym.

Sie verändern Zauber und werden **nicht** zu Schlossprüfungen, sonst hätte eine Rune zwei Bedeutungen. Wächterrune und Arkane Siegelrune (009) sind Zauber. Die Kreise heißen deshalb anders:

| Entwurf | Name im Spiel | Stand |
|---|---|---|
| Bewegungsrune | Gleichlauf | gebaut |
| Spiegelrune | Spiegel | gebaut |
| Gegenpol-Variante | Gegenpol | gebaut |
| Wächterrune | Wächterbahn | gebaut |
| Sphärenrune | Sphärensprung | gebaut |
| Puls, Trägheit, Umkehr, Erinnerung, Schleier, Doppelgänger, Zeit, Resonanz, Chaos | – | nicht freigegeben |

## Ränge IV und V

Gebaut nach den Ideen des Autors, siehe Entscheidung 151: schmalerer Zielbereich, Farbwechsel, Lauerer, Schlick, Labyrinth. Seit Entscheidung 155 auch an festen Orten der Stadt.

## Fertigkeiten, Talente und Zauber (gebaut, Entscheidung 152)

| Was | Wirkung |
|---|---|
| Fingerfertigkeit, Arkanes Wissen | wie heute: Zeitfenster und Zielbereich bis 30 % größer |
| Schlossgespür | I: Federart jedes Stifts sichtbar; II: falsche Kerbe leuchtet; III: Hilfsklammern auch ab Rang III |
| Runenlesen | I: alle Kreise vorab sichtbar; II: Tor, Lauerer und Farbwechsel kündigen sich früher an; III: nächste Farbe steht im Stein |
| Runenschreiber | ab Stufe 4 zählt ein magisches Siegel einen Rang niedriger, mit der Meisterschaft „Siegelmeister“ (Stufe 6) zwei |
| Chronomantie | für Mana läuft einige Sekunden alles langsamer außer Dietrich und eigenem Kristall |
| Siegelbrecher | reicht der Rang, bricht das Siegel sofort; liegt er darunter, folgen die Runenkreise der Differenz |

## Schlösser an festen Orten (gebaut, Entscheidung 155)

27 Truhen, Türen und Schränke stehen in `SCHLOSS_WELT` (`data/app/08f-schloesser.js`). Dietriche können brechen, Fehler machen Lärm, jedes Schloss bringt 2 EP und keine eigene Beute. Ob ein magisches Siegel eine Falle trägt, entscheidet der Spielleiter.

## Nächste Schritte, jeweils nach Freigabe

1. Eigene Siegel anbinden.
