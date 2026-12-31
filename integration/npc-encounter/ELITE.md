# Elitegegner: Auswahl des Autors (31.12.2026, 08:46)

„Wie dein vorschlag“: A Meistertechnik, B Merkmal und E besondere Beute für alle, C Anführer nur für Gruppen wie Wache, Bande oder Kult, D Erzfeind nur für Menschen und selten. Dazu immer: Ausrüstung und Fähigkeiten der eigenen Familie und ein Wechsel der Kampfweise bei halbem Leben.

## Regeln, wie gebaut

`data/app/04za-elite.js`, Test `elite-gegner`. Zustand am Gegner: `e.ez`. S = Stufe.

**Grundlage.** Ein Elitegegner, den der Spielleiter nennt, wird wie ein Normalgegner einer der 80 Familien zugeordnet und tritt immer voll ausgerüstet an: 25 % mehr LP, +1 Angriff, eigene Waffe von besserer Güte. Passt keine Familie, behält er die alten Werte und bekommt trotzdem Meistertechnik und Merkmal. Duelle, Turniere, Arena, Bestiarium und Gegner mit `npc:false` bleiben, wie sie waren.

**A Meistertechnik.** Eine Runde vorher angesagt, alle drei bis vier Runden, 2W8 + S/2 (unter S 5: 2W6, ab S 14: 3W8), halber Schaden bei gelungener Geschicklichkeitsprobe. Gibt es mit zwei Schritten keinen Ausweg, setzt er sie nicht ein.

| Technik | Felder | Wer | Danach |
|---|---|---|---|
| Erderschütterer | Kreuz um den Helden | Schläger, Berserker, Schmied, Oger, Konstrukt, Äxte und Hämmer | verlangsamt; verfehlt: offen |
| Klingenkreis | alle Felder neben ihm | Klingen | blutet; verfehlt: offen |
| Sturmlauf | Linie bis zum Rand | Stangenwaffen, Reiter, Meervolk | stößt zurück; verfehlt: offen |
| Schemenstich | Kreuz um den Helden | Diebe, Meuchler, Spione, Vampire | blutet |
| Pfeilschauer | sieben Felder | Bögen | – |
| Kernschuss | Linie bis zum Rand | Armbrüste, Feuerwaffen | – |
| Machtausbruch | Kreuz, Element des Zauberers | Zauberkundige, Dämonen, Geister | ein Treffer ab 20 % seiner LP bricht ihn ab |
| Schildramme | Linie, drei Felder | Schildträger | stößt zurück, verlangsamt; verfehlt: offen |
| Raubtiersprung | Kreuz | Werwolf, Ghul, Ratte, Spinne, Mönch | blutet; verfehlt: offen |
| Großer Wurf | 3 × 3, ein Feld bleibt frei | Alchemisten, Sappeure, Köche, Ingenieure | – |

„Offen“: bis zum Ende der nächsten Runde 30 % mehr Schaden.

**B Merkmal**, zufällig, steht am Gegner: Gepanzert (Waffen −25 %), Magiefest (Zauber −25 %), Blutrünstig (heilt die Hälfte), Flink (+2 RK bis er festgehalten oder verlangsamt wird), Unbeugsam (nicht zu betäuben, einzufrieren, einzuschüchtern), Stachelig (Nahkampftreffer: 1W4 + S/4 zurück), Giftig (35 %), Zäh (steht einmal mit 20 % wieder auf), Zählebig (4 % je Runde, außer brennend oder vergiftet).

**Halbes Leben**, einmal: Nahkämpfer schlagen härter zu und decken sich schlechter; Schützen springen zurück und zielen besser; Zauberkundige bekommen einen Schild und halbe Mana zurück; Schildträger +1 RK und einen Schild. Die Meistertechnik kommt eine Runde schneller.

**C Anführer.** Bandit, Stadtwache, Söldner, Pirat, Kultist, Schmuggler, Plünderer, Kommandant, Bannerträger, Kerkermeister, Rebell, Ork, Goblin, Kobold bringen einen Mitläufer mit, ab S 8 zwei (halbe Stufe, halber Schaden). Im Umkreis von zwei Feldern um den Anführer schlagen sie voll zu. Fällt er, fliehen sie oder geben auf, ebenso Leute seiner Familie, die der Spielleiter dazugestellt hat.

**D Erzfeind.** 15 % der menschlichen Elitegegner, die allein genannt werden, ab Heldenstufe 3, höchstens einer zur gleichen Zeit, frühestens alle fünf Tage einer. Figuren aus der laufenden Szene, bekannte Personen und der Rivale werden keiner. Er bekommt einen Namen. Unter 25 % LP sucht er einen Ausweg und ist eine Runde später fort, außer er wird gestellt oder festgehalten. Entkommt er, flieht der Held oder verliert, kommt er nach zwei bis vier Tagen wieder: eine Stufe über dem Helden, mit einer Narbe vom Element des letzten Treffers, ab dem zweiten Mal mit zweitem Merkmal und zwei Stufen darüber. Beim vierten Kampf flieht er nicht mehr. Der Spielleiter bekommt nur einen Hinweis, wann er auftauchen darf; Werte, Name und Ausgang führt das Spiel (`S.feinde`, Karte im Heldenbogen).

**E Beute.** Seine eigene Waffe fällt sicher (Güte 1, ab S 8 Güte 2, ab S 12 zu 20 % Güte 3). Wer keine hat, lässt etwas anderes zurück. Wer der Meistertechnik in gewonnenen Kämpfen insgesamt dreimal ausgewichen ist, beherrscht sie selbst (Techniken im Heldenbogen, Pause fünf Runden).

**Artefakt und Echo** (Autor, 09:37: „Elite Gegner haben 3% chance auf artefakt und 10% auf zufälliges echo was zum ort oder gegnertyp pass“). Gilt für jeden besiegten oder gefassten Elitegegner, auch aus dem Bestiarium.
- 3 %: eines der 15 frei findbaren Artefakte, das der Held noch nicht hat. Questgegenstände und die einzigartigen Artefakte bleiben ihren Fundorten vorbehalten.
- 10 %: ein Echo, das er noch nicht kennt, zur Hälfte nach dem Gegner (Element, Waffenart, Meistertechnik), zur Hälfte nach dem Ort. Keine Legenden; die bleiben Bossen. Ersetzt bei Elitegegnern die alte Chance auf ihre Signatur (3 % und mehr mit Weisheit) und auf das Familien-Echo (3 %). Gegenstände, die die Echo-Chance erhöhen, wirken weiter.

| Ort | Echos zu |
|---|---|
| Kronhügel | Klingen, Schild, Etikette, Überzeugen |
| Arkanum | Arkan, Magie, Arkanes Wissen |
| Gildenring | Glück, Überzeugen, Nachforschung |
| Messingviertel | Blitz, Feuerwaffen |
| Hafen | Wind, Frost, Akrobatik |
| Gosse | Glück, Gassenwissen, Heimlichkeit, Täuschung |
| Tiefe | Schatten, Erde, Leere |
| Hainmauer | Natur, Tierkunde, Überleben |
| Steinbezirk | Schutz, Geschichte, Einschüchtern |
| Kirchenbezirk | Licht, Leben, Religion, Medizin |

## Gemessen (alle Varianten je fünf Kämpfe, Testheld nur mit Langschwert)

| Stufe | ignoriert alles | achtet | gerüstet | früher (alt), gerüstet |
|---|---|---|---|---|
| 5 | 70 % | 83 % | 92 % | 100 % |
| 10 | 75 % | 85 % | 91 % | 99 % |
| 15 | 68 % | 81 % | 88 % | 96 % |

Damit stehen Elitegegner zwischen Normalgegnern und Bossen. Zauberkundige sind für einen reinen Schwertkämpfer am schwersten.
