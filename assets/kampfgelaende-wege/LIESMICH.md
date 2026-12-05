# Valcrest · Isometrisches Kampfgelände und Wege

Das Paket enthält **28 transparente WebP-Grafiken** für das isometrische 5×5-Kampffeld. Die 12 hochgeladenen Geländeobjekte `UX-CAND-009` bis `UX-CAND-020` liegen unverändert vor. Dazu kommen Gras, elf fertige Wegorientierungen und vier Baumhindernisse aus dem isometrischen Renderpaket.

| Inhalt | Dateien | Maße |
|---|---:|---|
| Hochgeladene Geländeobjekte | 12 | 627 × 627, 631 × 631 oder 632 × 632 px |
| Gras und Wege | 12 | 624 × 312 px |
| Eiche, Fichte, Birke und Totholz | 4 | 624 × 624 px |
| Kontaktbogen `vorschau.png` | 1 | 1260 × 756 px |
| Zusammengesetztes Netz `wege_beispiel.png` | 1 | 772 × 469 px |

`zuordnung.csv` verzeichnet jede Datei. Die Spalte `schluessel` nennt bei den Bildern die vorgeschlagenen Grafikschlüssel. Die Zuordnung zu existierenden Host-Feldtypen steht in den Hinweisen. `wege.json` enthält die Anschlussmasken und Baumanker sowie ein geprüftes Beispielraster.

## Einbaupunkte für Claude

Setze die Anbindung in der führenden Quelle der Web-App um und verwende den vorhandenen Asset-Import. Suche in der generierten App nach diesen Symbolen, um die entsprechenden Stellen in der Quelle zu finden.

| Stelle | Aufgabe |
|---|---|
| `gInit(c, near)` und Begegnungsdaten | Optional ein rechtzeitig festgelegtes Layout der Boden- und Objektgrafiken mitgeben. Wege als eigene visuelle Ebene führen. Vorhandene Geländetypen bleiben in `c.g.t`. |
| `btBoard(c,t,P)`, `gPos(x,y)` und `.gb-in` | 25 Bodenkacheln für das gewählte Layout rendern. Die Mitte jeder Raute liegt auf `gPos`. Die existierenden rautenförmigen Felder tragen die Klickflächen und dynamischen Markierungen. |
| Bestehende `deckung`- und `fass`-Darstellung in `btBoard` | Die heutigen Symbolmarker je nach bereitgestellter Grafik durch Kiste, Mauer, Barrikade oder Fass ergänzen. Wasser verwendet die Wassergrafik in der Zelle. |
| Baumobjekte | Stammfuß auf Zellmitte setzen. Anker in der Originalleinwand bei `(0.50, 0.84)`. Für die Erstintegration Bäume auf ausdrücklich blockierenden Feldern vom vorhandenen Typ `deckung` platzieren. |
| `gLegend` und `GTER` | Die tatsächlich verwendeten Gelände- und Objektmotive neben den vorhandenen Legendentexten anzeigen. Dynamische Laufweg- und Zielmarkierungen verwenden weiterhin das bestehende Overlay. |

Zeichne den Boden zuerst. Markierungen liegen über dem Boden. Sortiere Bäume, Deckungsobjekte und Figuren nach der Tiefe ihres Fußpunkts, bei Einzelzellen nach `x+y`. Figurengröße und Mehrfelder-Bosse verwenden weiter ihre bestehenden Fußpunkte. Objektbilder liegen außerhalb der abgeschnittenen Raute und erhalten `pointer-events: none`, damit die Feldknöpfe und die Zielwahl funktionieren. In der Kampfwiedergabe liest die Darstellung die Ansicht von `P.cur.pos`, sofern vorhanden. Optisch zerstörbare oder verdrängte Objekte müssen zum jeweiligen Wiedergabestand passen; ein statisches Layout kann für die komplette Wiedergabe wiederverwendet werden.

Der derzeitige Host verwendet `deckung`, `fass` und `wasser` als Geländetypen. Kiste, Mauer, Barrikade und blockierende Bäume können die vorhandene Deckungslogik nutzen. Feuer, Eis, Wurzeln, Kristall, magisches Feld, Abgrund und Ausgang bekommen eine Grafik, sobald ein Layout sie ausdrücklich ausweist. Eigenschaften wie Schaden, Sperre oder Szenenwechsel bleiben Sache der Begegnungsregeln. Für alte Spielstände und Begegnungen ohne Layout greift die bisherige Darstellung der Host-Geländetypen. Das Graslayout ist als Außenkarte für passende Begegnungen gedacht.

## Modulares Wegsystem

Die Rasterkoordinaten beginnen bei `(0,0)`. Anschlüsse werden in den logischen Rasterachsen beschrieben. Sie erscheinen in der isometrischen Ansicht diagonal.

| Richtung | Änderung `(x,y)` | Bildkante | Bit |
|---|---|---|---:|
| N | `(0,−1)` | oben rechts | 1 |
| E | `(+1,0)` | unten rechts | 2 |
| S | `(0,+1)` | unten links | 4 |
| W | `(−1,0)` | oben links | 8 |

1. Definiere die Wege als **explizite Verbindungen zwischen Nachbarzellen**. Ein Anschluss auf der Gegenseite wird bei derselben Verbindung gesetzt. Zwei parallele Wege können direkt nebeneinander liegen, ohne sich automatisch zu verbinden.
2. Summiere pro Zelle die Bits ihrer Verbindungen. Wähle die fertig ausgerichtete WebP-Datei aus `wege.json → kacheln`. Maske 0 ergibt Gras. Zwei Verbindungen ergeben Gerade oder Kurve, drei ein T-Stück, vier eine Kreuzung. Setze die Rauten ohne Lücke am vorhandenen Rasterursprung. Die Dateien stehen bereits in der passenden Projektion.
3. Am Kartenrand muss jede Verbindung nach außen ausdrücklich als Fortsetzung eingetragen sein. Für Sackgassen mit nur einem Anschluss liegen aktuell keine Endkacheln vor. Die Kartenprüfung meldet diese Masken. Für ein ungültiges Layout greift die bestehende Darstellung.
4. Eine Wegekachel ist optisch. Bewegungsbudget, Wasser, Deckung, Fassinteraktion und Zielwahl werden weiterhin über die bestehende Spiellogik abgewickelt. Ein optischer Ausgang ist nur mit einer zugewiesenen Begegnungsaktion interaktiv.

`wege_beispiel.png` zeigt das aus `wege.json` zusammengesetzte 5×5-Netz. Es enthält Geraden, eine Kurve, ein T-Stück und eine Kreuzung. Die vier Beispielbäume stehen auf Gras. Prüfe bei der Einbindung die grafischen Nähte, die Position von Stammfüßen, Klickziele auf schmalen Displays, Fasszustände in der Wiedergabe und die Sichtbarkeit der Dynamikmarkierungen im Kampf.

## Wegbeläge und Objektregeln

Der Wegverlauf und der Belag sind zwei getrennte Felder im Layout. Ein Kartenlayout wählt einen Belag für sein Wegenetz. Die Anschlussmaske bleibt bei einem Belagwechsel gleich. Der vorhandene Belag ist **Erdweg auf Gras**. Weitere Varianten wie Kies oder Pflaster können dieselbe Maskentabelle verwenden. Für einen neuen Belag muss jede im Layout verwendete Maske als passende Kachel vorliegen. Bis Übergangskacheln freigegeben sind, verwendet ein zusammenhängendes Beispielnetz einen einheitlichen Belag. Fehlt für den gewählten Belag eine benötigte Kachel, prüfe das vollständige Layout mit Erdweg als Ersatz. Einzelne fehlende Kacheln werden im Netz nicht stillschweigend ausgetauscht.

| Objekt | Auf einem Wegfeld zulässig |
|---|---|
| Eiche, Fichte, Birke und Totholz | Nein |
| Mauer | Nein |
| Fass | Ja |
| Barrikade | Ja |
| Durchgang (geliefertes Tor-Motiv `ux-cand-020.webp`) | Ja |

Ein Feld gilt für die Platzierung als Weg, sobald seine Anschlussmaske ungleich 0 ist. Die Prüfung gilt für jede von einem Objekt belegte Zelle. Prüfe dabei die konkrete Objektgrafik oder den semantischen Objekttyp. Mauer und Barrikade können intern beide als `deckung` auftreten, haben aber unterschiedliche Platzierungsregeln. In einem manuell erstellten Layout ist eine verbotene Kombination ein Fehler. Die automatische Platzierung überspringt solche Zellen und sucht ein passendes Feld abseits des Weges. Ist keines verfügbar, entfällt das optional generierte Objekt. Ein reserviertes Objekt aus Szenendaten bleibt ein Layoutfehler.

Fässer, Barrikaden und Durchgänge liegen als Objekte über der Bodenkachel. Ein Fass oder eine Barrikade kann den Weg durch die bestehenden Kampfregeln blockieren. Das Tor-Motiv zeigt einen Durchgang. Eine Flucht- oder Szenenwechselaktion erhält es nur durch die Begegnungsdaten.

## Abnahme dieser Zulieferung

Dateivollständigkeit, Decodierung, Alphakanäle und die reziproken Anschlüsse des Beispielrasters sind geprüft. Die 28 Motive wurden als Kontaktbogen auf schwarzem und weißem Grund geprüft. Die Web-App-Integration und Sichtprüfung im laufenden Spiel folgen beim Einbau.
