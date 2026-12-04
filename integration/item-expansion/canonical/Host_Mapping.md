# RC4 – Host-Abgleich (statisch, keine Enginefreigabe)
Quelle: https://github.com/Kuiki86/Valcrest/blob/main/index.html ; Blob f1487c9ba9b75da355737ba05152093dbe65c81a, Tree a8e4d0ce3761f063c4f7b45330f755aea1138cc5. Zeilen beziehen sich auf diesen Blob. Kein Commit und keine Änderung am Host.

## Befunde
- L803 Kettenhemd ac:3; L874 Plattenpanzer ac:5. B01 Basis-ac 4, Seltenheitsbonus gesondert (makeItem L1072: ac-Bonus [0,0,1,1,2]). B01 Basiswert bestätigt ableitbar, noch nicht implementiert.
- L637 RAR: Selten=2, Episch=3, Legendär=4. L1072 fixed/fr prüfen: gewöhnlicher Generator fügt zufällige Eigenschaften, Affixe und ggf. Procs hinzu. Unikate nicht automatisch als zufällige Beute registrieren.
- L778–792 Waffenbasisprofile siehe Waffenmapping.csv. Neue Formen und Spezialeffekte sind nicht Bestandteil dieser Basisprofile. F01, F04, F05, F06, F09 benötigen explizite Profilentscheidung. F11 ist Vorschlag auf Basis gewehr, nicht implementiert. F03 und F08 haben unregelmäßige Hostformen; tatsächliche Autorenform separat prüfen.
- L794–797 vier Runenkugeltypen feuer/frost/blitz/schatten. Weitere F11-Elemente nicht automatisch hinzufügen. L3140/3148 eine Munitionszuordnung m.ammo[it.uid], ein Hauptelement; F05 zwei Kammern brauchen echte Resolver-Erweiterung.
- L3025,3028–3030 GN=5, Chebyshev, Distanz zum nächsten Gegnerfeld. Max 4. B15/F04/F11 fünf Felder unerreichbar. Vorschlag: Schwelle min(5, GN-1), nur bei expliziter Autorfreigabe. Bis dahin BLOCKED. Keine globale Distanzänderung.
- L3044 acht Nachbarfelder im Kampf, getrennt von orthogonaler Rucksacknachbarschaft. L3058 gPush erzeugt Wand-/Deckungskollisionen mit Stun und Schaden; F01 Angst darf nicht automatisch diese Zusatzwirkungen erben. Eigener legaler Rückzug über gStepAway (L3047) prüfen.
- L3143–3147 d20, Kritschwelle, Vorteil und Angriffswurf; relative Trefferchance B15 ist kein pauschaler d20-Modifikator. Vorschlag zusätzlicher unabhängiger Erfolgsfilter nur nach regulärem Treffer (30% bzw. 15% Verfehlung). Kritbehandlung ausdrücklich prüfen. Keine Änderung der globalen Trefferformel.
- L3130 hurtHero: Widerstände, e2 hurt, Schild, Reflexion/Dornen, LP; L3111 hitEnemy. B22, A10, C19 müssen am richtigen Fenster eingehängt werden, keine parallele Engine.
- L3095 startCombat; L3281 enemyTurn; L3311 victory; L3330 deathSaves; L3335 flee. D01 Startschutz und C13 Wahn müssen alle Exitpfade einschließen.
- L1456–1545 Waffenmeisterschaft, insbesondere wmReact L1544 mit 50% Grundschaden. F07 separate ausdrücklich definierte Reaktion; keine kostenlose zusätzliche Reaktionskette.
- L1894–1909 persistMigrate/migrate; L1931 save; L1936 snapshot entfernt combat und kürzt log. C13 braucht separaten vollständigen Snapshot, nicht snapshot() unverändert nutzen.
- L1658 bp2Match und L1660 bp2M; L1090 M aggregiert Modifikatoren; L1061 maxMana. Neue Geometrie und Kapazitätsänderungen hier integrieren. Keine globale Cap-Anhebung.
- L3357 shopStock: bestehende Handelsprofile nicht automatisch mit allen neuen Unikaten füllen.

## Status
Statische Codeinspektion, kein Browserlauf, kein vollständiger Host-Export, keine Balancefreigabe. Alle 108 Items bleiben BLOCKED für Release. RC3-Autorenregister unverändert. Kein automatischer Alias oder Preiswechsel. Die neuen Vorschläge sind keine bestätigten Änderungen.
