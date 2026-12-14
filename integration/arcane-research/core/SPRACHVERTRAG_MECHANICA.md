# Die Sprache des Arkanums · W17a.5 / W17b
14.12.2026 · Redaktionelle Umsetzung des Nutzerwunsches nach stärkerer Immersion. Keine neuen Spielregeln, keine neuen NPCs, Aufgaben oder SI-Umrechnungen. Magische Bezeichnungen sind Lesebezeichnungen der Formelzeichen, nicht neue Gegenstände oder Zauber.

## Sprachvertrag für alle acht Disziplinen
- In der Vorlesung zuerst ein sinnlich erfahrbarer Vorgang aus Valcrest, dann die Beobachtung, dann der Zusammenhang. Die Professoren sprechen zu Lehrlingen, nicht über Software.
- Fachbegriffe bleiben verständlich: ein magischer Name, danach bei erstmaliger Einführung die präzise fachliche Bedeutung (z. B. „Flächensiegel A, die wirksame Fläche des Kolbens“). Im Runenschlüssel stehen gebräuchliches Formelzeichen, arkaner Name und Fachbedeutung mit Einheit. Keine physikalisch falschen Gleichsetzungen (Kraft ≠ Druck, Energie ≠ Mana, Masse ≠ Gewichtskraft, Temperatur ≠ Wärme, Impuls ≠ Kraftstoß).
- Formeln, Zahlen, Einheiten, Skalierungen und Rechenregeln bleiben unverändert. Kein willkürlicher Ersatz von Newton, Pascal oder Joule durch erfundene Einheiten. Unveränderte SI-Einheiten sind im Runenschlüssel und an Messinstrumenten sichtbar. Lehrmarken in bereits normierten Modellen bleiben ausdrücklich Lehrmarken. Gleiche Zeichen können je nach Gleichung verschieden belegt sein; Bedeutungen nie stillschweigend zwischen Disziplinen übertragen (z. B. A in Arcana = Amplitude, A in Mechanica = Fläche).
- Technische Begriffe wie Host, Engine, Runtime, Solver, Seed, Prototyp, Effekt-ID und XP-Abrechnung stehen nur in Entwicklungsnotizen oder klar abgetrennten technischen Vorschauanzeigen. Fachliche Modellgrenzen gehören dagegen auch in die Lehre: „In dieser Kammer lassen wir Reibung außer Acht“, nicht „der Solver ignoriert Reibung“.
- Unterrichtsstil: Mutter Wispel führt mit Werkstücken und handfesten Erfahrungen; Corvin Hale ordnet Zusammenhänge und Formelzeichen. Ilvane bleibt Forschungsdirektorin; keine Änderung ihrer Zuständigkeiten.
- Schwierigkeit steigt curricular: erst sehen und erklären, dann messen, später Beziehungen anwenden und schließlich Konstruktionen unter konkurrierenden Bedingungen optimieren. Keine unnötige Formelpflicht in frühen Stufen.

## Runenschlüssel Mechanica (redaktionelle Festlegung)
| Formelzeichen | Arkaner Name | Fachliche Bedeutung | Einheit |
|---|---|---|---|
| F | Kraftsiegel | Kraft | N |
| F_G | Lastsiegel | Gewichtskraft | N |
| m | Massesiegel | Masse | kg |
| g | Erdzugmaß | lokale Fallbeschleunigung | m/s² |
| a | Triebsiegel | Beschleunigung | m/s² |
| l | Hebelarmsiegel | senkrechter Abstand zur Wirkungslinie | m |
| M | Drehwuchtsiegel | Drehmoment | N·m |
| s | Wegsiegel | Weg entlang der Wirkungslinie (bei Arbeit) | m |
| v | Wandersiegel | Geschwindigkeit | m/s |
| t | Zeitsiegel | Zeit | s |
| A | Flächensiegel | wirksame Fläche | m² |
| p | Drucksiegel | Druck | Pa (N/m²) |
| ρ | Dichtesiegel | Massendichte | kg/m³ |
| h | Tiefensiegel / Höhensiegel | vertikale Tiefe bzw. Höhe relativ zur Bezugsebene | m |
| V | Raumsiegel | Volumen | m³ |
| W | Werksiegel | mechanische Arbeit | J |
| E | Energiesiegel | Energie | J |
| η | Gütesiegel | Wirkungsgrad (Anteil nutzbarer Energie) | 1 bzw. % |
| I | Stoßsiegel | Kraftstoß | N·s |
| p⃗ | Schwungsiegel | Impuls (gerichtet); nicht Druck p | kg·m/s |
| μ | Reibungsmaß | Reibungskoeffizient | 1 |
| z | Zahnzahl | Anzahl Zähne | 1 |
| n | Drehtakt | Drehfrequenz | 1/s |
| k | Federmaß | Federkonstante | N/m |

Die Namen werden beim jeweiligen ersten Einsatz eingeführt, nicht alle auf einmal. „Druck“, „Hebel“, „Kolben“, „Kraft“, „Wasser“, „Zahnrad“ und „Dichte“ sind auch in einer Fantasywelt verständliche Fachwörter. Sie werden nicht künstlich versteckt. Hydraulik heißt in der erzählerischen Oberfläche **Kunst der Flüssigkeitskraft**, in den Scholien auch Hydraulik. Pneumatik heißt **Kunst der Luftkraft**. Gasdruck wird nicht mit inkompressibler Flüssigkeit gleichgesetzt.

## Prüfung aller 15 Lehreinheiten gegen Entscheidung 46 und den Hydraulik-Nachtrag
| ID / Originaltitel / Stufe | Lehrinszenierung | Formeln oder fachliches Prinzip (keine Änderung am kanonischen Lernziel) |
|---|---|---|
| MEC-001 Die Waage des Händlers (I) | Wispels Gewichte aus der Hafenwaage; zwei Arme ausbalancieren | M = F·l, Gleichgewicht der Drehmomente; vorhandenes weigh-Referenzmodell erhalten |
| MEC-002 Der Hebel des Titanen (I) | Einen verkanteten Stein mit Stange und Auflager lösen | F₁·l₁ = F₂·l₂ (ideal), Abstand senkrecht zur Kraftrichtung |
| MEC-003 Der Weg des geringsten Widerstands (I) | Gildenkiste über Holz, Pflaster und Rampe ziehen | Reibung, Bewegung, Arbeit W = F·s bei gleichgerichteter konstanter Kraft; Steigung und Reibung nicht verwechseln |
| MEC-004 Der Hafenkran (II) | Tragende Seilstränge zählen und Last heben; danach eine Flüssigkeitskraftbank vergleichen | Idealer Flaschenzug F = F_G/N, Zugweg N·Hub; N ist Anzahl tragender Stränge, nicht die Einheit Newton; Hydraulik nur Vergleich |
| MEC-005 Die Last des Riesen (II) | Last auf schmale und breite Fundamentsteine stellen, dann Wasserdruck an Tiefenmarken beobachten | F_G=m·g; p=F/A bei gleichmäßiger senkrechter Belastung; Δp=ρ·g·h bei konstanter Dichte und g |
| MEC-006 Die Zahnräder des Uhrmachers (II) | Uhrwerk der Gilden mit unterschiedlich großen Rädern abstimmen | n₂/n₁=z₁/z₂; Drehrichtung, Übersetzung und Drehmoment bei idealer Übertragung |
| MEC-007 Der fallende Stein (II) | Lehrsteine an einem Messgerüst fallen lassen | v=g·t, h=½g·t² aus Ruhe ohne Luftwiderstand |
| MEC-008 Die Flugbahn des Geschosses (III) | Harmlose Leuchtkugel auf eine Messscheibe lenken | Bewegungsanteile bei konstantem g, ohne Luftwiderstand; x=vₓt, y=vᵧt−½gt² bei Ursprung am Abschussort |
| MEC-009 Der Stoß des Titanen (III) | Lehrwagen und Polster auf einer Bahn vergleichen | p⃗=m·v⃗; I⃗=Δp⃗; Impulserhaltung für isoliertes System, nicht grundsätzlich kinetische Energieerhaltung |
| MEC-010 Die Brücke der Ingenieure (III) | Pfeiler einer Gildenbrücke abstützen, Fundamentflächen wählen | Kraft- und Drehmomentgleichgewicht; p=F/A als mittlerer Auflagedruck, lokale Spannung nicht identisch |
| MEC-011 Mechanische Kettenreaktion (III) | Zahnräder, fallende Gewichte, Rampen und Federn als Lehrmaschine | Lageenergie E=mgh; Bewegungsenergie E=½mv²; Federenergie E=½kx² (linear); keine Energievermehrung |
| MEC-012 Die Ätherische Hand (IV) | Zerbrechliches Lehrwerkstück mit Reichweiten-, Last- und Präzisionsgrenzen bewegen | Kraft, Reichweite, Präzision; F=m·a im geeigneten Modell; bestehende Zaubergrenzen bleiben autoritativ |
| MEC-013 Das Gravitationsfeld (IV) | Erdzugspfeile mehrerer Sphären auf einer Messkarte überlagern | Vektoraddition von Feldern/Kräften; F=m·g, gerichtete Größen, keine neue Zauberfeldregel |
| MEC-014 Die Maschine der Gilden (IV) | Flüssigkeitskraftbank aus Kolben, Leitungen, Pumpe und Ventilen | F₁/A₁=F₂/A₂; A₁s₁=A₂s₂ unter idealen Bedingungen; Kraftgewinn gegen Hub; Druckgrenzen |
| MEC-015 Das mechanische Meisterwerk (V) | Eine Hafenhebemaschine mit begrenzter Handkraft, Weg, Druck und Verlusten entwerfen | W=F·s; η=W_nutz/W_zu; mehrere gültige sichere Lösungen; keine realen Geräteauslegungsversprechen |

Die Formelauswahl und Szenarien sind redaktionell-didaktische Entwürfe. Minispiele und vollständige Mechanica-Texte werden erst W17b implementiert. Die genehmigten 15 Aufgaben und ihre Stufen bleiben erhalten. Die realen SI-Formeln und Lehrbedingungen sind explizite Unterrichtsreferenzen, nicht Zauberwerte.

## Ausgearbeitetes Muster · MEC-014
### Mutter Wispel
„Kommt her, Lehrlinge. Auf der breiten Messingplatte liegt ein Stein, den keiner von euch mit einer Hand heben könnte. Ich habe zwei Kolben durch eine mit Wasser gefüllte Leitung verbunden. Drückt auf den schmalen Kolben und seht, wie der breite sich hebt. Das Wasser ist in dieser Bank eingeschlossen, und wir lassen es weder entweichen noch sich merklich zusammendrücken.“

„Seht die Druckrune: Sie zeigt an beiden Kolben auf gleicher Höhe denselben zusätzlichen Druck. Auf der breiten Platte verteilt sich dieser Druck über eine größere Fläche. Darum trägt sie eine größere Kraft. Doch beobachtet den Hub! Ihr schiebt den schmalen Kolben ein gutes Stück hinein, und der breite hebt sich nur wenig. Der Gewinn an Kraft fordert seinen Preis im Weg.“

### Corvin Hale
„Schreibt das Kraftsiegel F über das Flächensiegel A. Ihr erhaltet das Drucksiegel p. p = F/A, gemessen in Pascal. In unserer ruhigen, verlustfreien Lehrbank gilt F₁/A₁ = F₂/A₂. Das Raumsiegel V bleibt beim Verschieben der Flüssigkeit erhalten: A₁·s₁ = A₂·s₂. Das ist die Kunst der Flüssigkeitskraft. Anders als in der Kunst der Luftkraft lassen wir die Flüssigkeit hier als praktisch nicht zusammendrückbar gelten. Reibung, Undichtheit und Höhenunterschiede nehmen wir erst in der nächsten Lehrbank hinzu.“

### Lehrversuch (Werte aus dem genehmigten Designnachtrag)
- Schmaler Kolben: Fläche 10 cm² = 0,001 m²; Kraft 100 N; Eingangshub 10 cm.
- Breiter Kolben: Fläche 50 cm² = 0,005 m²; zusätzlicher Druck 100 kPa; Ausgangskraft 500 N; Hub 2 cm.
- Werksiegel W: Beide Arbeiten betragen unter den genannten Idealbedingungen 10 J. Kein Energiegewinn.
- Vorhersage: Was geschieht mit der Hubhöhe, wenn der breite Kolben bei unverändertem Eingangshub doppelt so groß wird? Antwort: Sie halbiert sich, die ideale Ausgangskraft verdoppelt sich.
- Lehrbank: Wählt beide Kolben und prüft gleichzeitig Kraft, Hub und erlaubten Druck. Ein hoher Kraftwert genügt nicht, wenn der geforderte Hub ausbleibt. Die Sicherheitsgrenzen sind Laborparameter.

### Liber Arcanum
Die Kunst der Flüssigkeitskraft nutzt die Übertragung einer Druckänderung in einer eingeschlossenen Flüssigkeit (Pascalsches Prinzip). Druck ist Kraft je Fläche. Ein größerer Ausgangskolben liefert ideal mehr Kraft, aber einen geringeren Hub; die mechanische Arbeit wächst dadurch nicht. Die Druckgleichheit setzt hier gleiche Höhe, quasistatische Bedingungen und vernachlässigte Verluste voraus. Der Lehrversuch gewährt keine Zauberfreischaltung.

## Szenische Einstiege · W17a.6 (verbindlicher redaktioneller Standard)
Jede Lehreinheit beginnt mit einem eigenständigen, atmosphärischen Schauplatz (Richtwert 90–130 Wörter in Arcana). Keine bloße Ankündigung des Lernziels. Licht, Material, Geräusch, Bewegung und die Handlung der Lehrperson tragen den fachlichen Konflikt. Pro Szene ein beobachtbares Rätsel, das in die folgende Vorlesung überleitet; keine Lösung vorwegnehmen, keine erfundenen neuen Zauberwirkungen oder Weltregeln. Vorlesung und Runenschlüssel bleiben fachlich präzise. In Mechanica dominieren Werkstatt, Hafen, Gildenhandwerk und Messingmaschinen statt abstrakter Sphären; Mutter Wispel lässt die Lehrlinge erst beobachten oder an einem sicheren Lehrmodell handeln, bevor Corvin das Gesetz aufschreibt. Die folgenden szenischen Entwürfe sind Arbeitsgrundlage für W17b, keine bereits implementierten Lehreinheiten.

### Szenenplan Mechanica

**MEC-001 · Die Waage des Händlers.** Im Schein der Morgenlampen steht eine alte Hafenwaage auf Wispels Werkbank. Eine Messinglast hängt dicht an der Achse; ein leichteres Gewicht lässt den langen Arm dennoch sinken. Wispel legt zwei verschiebbare Gewichtsteine bereit: „Was wiegt hier schwerer – der Stein oder sein Platz?“

**MEC-002 · Der Hebel des Titanen.** Eine verkantete Steinplatte liegt auf einem kleinen Lehrgestell. Wispel legt eine Stange darunter und verschiebt den Auflagerstein. Die Lehrlinge beobachten, wie sich Kraftaufwand und Bewegungsweg verändern. „Nicht jeder Titan braucht gewaltige Arme. Manchmal genügt es, zu wissen, wo man ansetzt.“

**MEC-003 · Der Weg des geringsten Widerstands.** Eine Gildenkiste gleitet über eine glatte Holzbahn, ruckt aber auf rauem Pflaster. Wispel lässt eine Prüfrune den Zug messen und stellt daneben eine Rampe. Welche Strecke verlangt weniger Kraft, und welche weniger Arbeit?

**MEC-004 · Der Hafenkran.** Seilrollen knarren über einem Modellkai, während eine kleine Frachtkiste aus einem Schiffsrumpf gehoben wird. Wispel lässt die tragenden Seile zählen und den Zugweg verfolgen. Nebenan steht eine Flüssigkeitskraftbank: Zwei Maschinen können dieselbe Last heben, aber auf verschiedene Weise.

**MEC-005 · Die Last des Riesen.** Auf einem Bett aus weichem Ton hinterlassen zwei gleich schwere Lehrlasten unterschiedlich tiefe Spuren. Eine steht auf einem breiten Sockel, die andere auf einem schmalen. Wispel führt weiter zu einem klaren Wassergefäß mit Tiefenmarken: „Die Last allein verrät euch nicht, welchen Druck eine Fläche erträgt.“

**MEC-006 · Die Zahnräder des Uhrmachers.** Zwischen kleinen Messingrädern einer offenen Gildenuhr tanzen Reflexe. Ein Rad vollendet mehrere Drehungen, während sein Nachbar kaum einen Umlauf schafft. Wispel hält den Mechanismus an und markiert die Zähne mit Kreide. Welche Radpaarung liefert den geforderten Drehtakt?

**MEC-007 · Der fallende Stein.** Über einer gepolsterten Fallbank hängen zwei Lehrkörper. Eine Zeitrune zeichnet ihre Bewegung in gleichen Abständen auf einer Messrolle nach. Die Abstände wachsen. Wispel bittet die Lehrlinge, das Muster zu lesen, bevor Corvin das Erdzugmaß erklärt.

**MEC-008 · Die Flugbahn des Geschosses.** In einer abgeschirmten Lehrvitrine zieht eine harmlose Lichtmarke einen Bogen über ein Raster. Wispel verändert die Anfangsrichtung; die Spur landet an einer anderen Stelle. Welche Einstellung führt zur Zielmarke, und wie verändert eine Umlenkung den Weg?

**MEC-009 · Der Stoß des Titanen.** Auf einer glatten Lehrschiene stehen zwei kleine Wagen mit austauschbaren Gewichten. Ein Wagen trifft den anderen; Messrunen halten die Bewegungen vor und nach dem Stoß fest. Wispel zeigt auf die gegenläufigen Spuren und fragt, was von der Bewegung übertragen wurde.

**MEC-010 · Die Brücke der Ingenieure.** Eine Miniaturbrücke überspannt eine dunkle Rinne. Messmarken an den Pfeilern zeigen die Lastverteilung; weicher Ton unter den Fundamenten macht Auflagedruck sichtbar. Wispel legt eine Last an verschiedene Stellen. Die Konstruktion soll nicht nur tragen, sondern auch auf ihren Auflagen sicher stehen.

**MEC-011 · Mechanische Kettenreaktion.** Ein Gewicht zieht an einer Schnur, ein Rad setzt eine Feder in Bewegung, und eine kleine Messingkugel rollt zur nächsten Lehrmarke. Wispel hält die Kette an mehreren Stellen an. „Verfolgt die Kraft nicht blind. Sagt mir, wo die Energie gespeichert ist und wohin sie weitergegeben wird.“

**MEC-012 · Die Ätherische Hand.** Auf dem Tisch steht ein zerbrechliches Glaswerkstück. Eine markierte Lehrprojektion verschiebt es auf einer Messkarte zwischen Hindernissen; Kraft-, Reichweiten- und Präzisionsgrenzen sind getrennt sichtbar. Wispel fordert eine kontrollierte Bewegung, keine möglichst gewaltige Wirkung.

**MEC-013 · Das Gravitationsfeld.** Über einer dunklen Messkarte zeigen kleine Lichtpfeile den Erdzug mehrerer Lehrquellen. Corvin lässt einzelne Quellen ein- und ausblenden; die Pfeile der Summe ändern Richtung und Länge. Wispel stellt die Frage, in welche Richtung eine kleine Prüfmasse zunächst beschleunigen würde.

**MEC-014 · Die Maschine der Gilden.** Unter einer Glasleitung glänzt die Flüssigkeit zwischen zwei Messingkolben. Auf dem breiten liegt eine Last; Wispel drückt am schmalen. Der große Kolben hebt sich nur wenig, obwohl die Kraft deutlich wächst. Die Druckrunen und Wegmarken führen zur Kunst der Flüssigkeitskraft.

**MEC-015 · Das mechanische Meisterwerk.** Auf der Werkbank liegt der Auftrag einer Hafengilde: Eine Hebemaschine soll eine Fracht auf die markierte Höhe bringen. Seile, Rollen, Kolben und Lager liegen bereit. Wispel nennt die Grenzen für Handkraft, Weg, Druck und Verluste. Nicht die eindrucksvollste Maschine gewinnt, sondern ein Entwurf, der alle Vorgaben erfüllt.
