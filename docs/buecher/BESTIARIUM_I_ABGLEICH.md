# Bestiarium Valcrestis I – Abgleich und Vorschläge

Stand 23.12.2026. Eingebaut ist nur die Standardausgabe zum Lesen. Alles unter „Zur Freigabe“ ist **nicht aktiv**.

## Abgleich mit den produktiven Katalogen

| Bereich | Ergebnis |
|---|---|
| Kreaturen | Das Spiel-Bestiarium kennt 18 Monster (MON-01 bis MON-18). Keines der 16 Wesen aus Band I ist darunter. Werte, Schwächen und Resistenzen lassen sich deshalb nicht prüfen und stehen nicht im Buch. |
| Tierbeobachtung | `integration/squire/oculus-venatoris.mjs` enthält bereits einige Tiere (siehe unten) für die Beobachtungsübung. |
| Material | Vorhanden ist nur „Leder“. Fell, Zahn, Sehne, Knochen, Kralle, Fett, Hauer, Borsten, Geweih, Federn, Gewölle und Horn gibt es nicht als Material. |
| Talente und Skills | Tierkunde und Überleben gibt es. „Fährtenkunde“ und „Rudelverständnis“ gibt es nicht. |
| Echo | „Ruf der Wildnis“ ist nur ein Konzept (KPJ-19 im Ritter-Jäger-Plan, Verweis auf Tiergeist), kein registriertes Echo. |
| Orte | Die Gasse der Buchhändler gibt es. Jägergilde, Jagdmeister, Lehrmeisterbibliothek und Verlassene Waldhütte gibt es nicht. |
| Sonderausgaben | Vergabe ist nur für Echos freigeschaltet (`integration/squire/BOOK_SPECIAL_EDITIONS.md`); für das Bestiarium ist nichts eingetragen. |

Tiere in der Beobachtungsübung: Hirsch, Wolf, Wildschwein, Fuchs, Hase, Igel, Eule, Rabe.

## Prüfregeln und ihr Stand

- Lesen vergibt keinen Skill, keine EP, kein Material und kein Echo: Test `tests/bestiarium-browser.cjs`.
- Mehrfaches Öffnen und Laden ändern nichts: derselbe Test. Der Wissenseintrag der Standardausgabe ist der vorhandene Lesevermerk (`libRead`).
- Unbekannte Kreaturen erscheinen nicht von selbst: Der Spielleiter-Hinweis verbietet es, im Kreaturenkatalog steht nichts Neues.
- Vorgeschlagene Schwächen, Resistenzen und Fundorte der Tiere stehen nicht im Spielerbuch.

## Zur Freigabe

| Nr. | Vorschlag aus der Lieferung | Was dafür fehlt |
|---|---|---|
| 1 | Illustrierte Ausgabe, Jägergilde: Fährtenkunde-Übung | Ort anlegen oder ersetzen (Vorschlag: Alter Jagdpavillon, Hain); Belohnung an Tierkunde oder die Beobachtungsübung binden |
| 2 | Kommentierte Ausgabe, Jagdmeister: Forschungsauftrag, Verwertungsrezepte | Figur, Auftrag, Materialien |
| 3 | Meisterausgabe, Lehrmeisterbibliothek: Rudelverständnis | Ort, Talent, Rudelbeobachtung |
| 4 | Legendäre Ausgabe, Verlassene Waldhütte: Ruf der Wildnis | Ort, Buchquest, Echo |
| 5 | Zwölf reale Tiere als Kreaturen oder Begegnungen | Werte, Material, Fundorte |
| 6 | Neue Wesen: Silberwolf, Moosrücken, Sternenhirsch, Nebelfuchs | Grundsatzentscheidung des Autors |
| 7 | Nebenquest „Der silberne Wanderer“, Forschung „Das Geweih der Sterne“, „Spuren der Nacht“ | Quest-Ausarbeitung |

Die Punkte 1 bis 4 berühren den Jägerteil, der beim anderen Agenten liegt.

## Bände II bis VIII (30.12.2026)

Eingebaut ist auch hier nur die Standardausgabe zum Lesen. Keines der 112 weiteren Wesen steht als Kreatur, Material, Echo oder Talent im Spiel. Die Hinweise der Lieferung zu Fundzeichen, Begegnung, Beute, Echo und Talent stehen im Wortlaut in `BESTIARIUM_SPIELLEITUNG.md` und warten auf Freigabe.

Stand 30.12.2026: Belohnungen geben nur die alten Abschriften der Bände I, II, III, IV, VI und VII (Entscheidung 219, `integration/squire/BOOK_SPECIAL_EDITIONS.md`).
