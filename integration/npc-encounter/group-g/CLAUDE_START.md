# Gruppe G · Magie und Kulte (ab NPC-032)

Grundlage: Arbeitsliste `../LISTE_NPC_032_BIS_080.md` und der Bildkatalog des Autors (beide 30.12.2026). Jede Familie wird einzeln abgenommen, bevor sie live geht.

- Werte: `variants.json`, im Spiel `data/app/04p-npc-gruppe-g.js`. Test: `node tests/npc-gruppe-g.cjs`, im Browser `tests/npc-gegner-browser.cjs`.
- Bilder: Alle 392 Porträts der Familien 032 bis 080 liegen zugeschnitten in `img/npc/<Nummer>/<variante>_m1.webp` und `_w1.webp` (384 × 384), Prüfsummen in `portrait-manifest.json`. Im Spiel erscheinen sie erst, wenn die Familie gebaut ist.

## NPC-032 Dämonenbeschwörer

- Der Bannkreis kostet einen ganzen Zug und liegt sichtbar auf dem Feld. Der Dämon kommt im nächsten Zug des Beschwörers. Höchstens einer je Beschwörer, höchstens sechs Gegner auf dem Feld.
- Verliert der Beschwörer zwischen zwei Gegnerphasen mindestens ein Viertel seiner LP oder ist er betäubt oder eingefroren, bricht das Ritual. Das Mana ist verloren. Auch Stille und Nullzone brechen es.
- Steht der Dämon schon, zögert er nach einem solchen Schlag einen Zug.
- Stirbt der Beschwörer, ist der Dämon eine Gegnerphase lang frei und greift den Nächsten an, auch andere Gegner. Danach vergeht er. Bei Flucht oder Aufgabe vergeht er sofort.
- Dämonen geben keine Erfahrung und keine Beute. Licht trifft sie 25 % stärker, Weihwasser wirkt wie auf jeden Dämon. Der Beschwörer selbst ist ein Mensch: Auf ihm ist Weihwasser nur Wasser.

| Variante | Anteil | Dämon | Preis | Besonderheit |
|---|---:|---|---|---|
| Impmeister | 35 % | Glutimp (4 + 2 × Stufe LP, 1W6 Feuer, Bewegung 4) | 3 Mana | billig neu zu rufen |
| Höllenbinder | 30 % | Kettenknecht (8 + 3 × Stufe LP, 1W6, Bewegung 2) | 6 Mana | Ketten halten eine Runde fest, Probe auf Stärke, alle drei Runden |
| Paktopferer | 20 % | Aschefresser (6 + 2 × Stufe LP, 1W8 Schatten, Bewegung 3) | 20 % eigene LP, sonst 6 Mana | opfert den Dämon unter der Hälfte der LP und heilt sich um dessen halbe LP |
| Portalknecht | 15 % | Glutimp | 6 Mana | Tor für drei Runden, das nacheinander Imps bringt; wer hineintritt, schließt es |

## Zu den Bildern

- NPC-044 Evakuierer: Die Frau trägt ein Kind auf dem Arm. Als Gegnerin wird dieses Porträt nicht verwendet; der Evakuierer bekommt nur das andere Bild, bis ein neues da ist.
- NPC-052 Drohnenführer: Hologramm und Funkgerät wirken moderner als der Rest von Valcrest. Frage an den Autor.
