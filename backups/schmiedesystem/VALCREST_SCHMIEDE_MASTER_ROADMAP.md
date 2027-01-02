# Valcrest Schmiede – Master-Roadmap und Chat-Übergabe
Stand V43, 2. Januar 2027. Referenz-Commit main: 9182e916fa5ec6d78e25408d504839cf3f8e3c4d.
Repo: Kuiki86/Valcrest. Backup-Branch: backup/schmiedesystem. Draft-PR #553.
**Nur Backup. Niemals mergen, deployen oder main beschreiben ohne neue ausdrückliche Autorenfreigabe.**
**Aktuelle Architekturentscheidung V42: kein zusätzlicher Gameserver, keine neue Speicherarchitektur. Historische serverseitige Prüfaufträge sind ab V42 durch lokale native Transaktions- und Integritätsprüfungen ersetzt.**

## 0. Start im nächsten Chat / für Claude
1. Öffne Draft-PR #553 (https://github.com/Kuiki86/Valcrest/pull/553), Ordner
   backups/schmiedesystem. Prüfe, welche ZIP-Version am neuesten ist, und
   rekonstruiere V43 aus dem V35-Vollpaket, dann V36-, V37-, V38-, V39-, V40-, V41-, V42- und V43-Differenzpatch in genau dieser Reihenfolge auf dasselbe Arbeitsverzeichnis. Archivdateien nicht überschreiben.
2. Lies diese Roadmap, ROADMAP.md, MATERIAL_DESIGN.md, MATERIAL_ABGLEICH_V10.md,
   MATERIAL_V07.md bis V09.md, FORGE_V11.md, NATIVE_FORGE_V12.md,
   DECORATION_V13.md, GEM_NATIVE_V14.md, PROFESSION_BOUNDARY_V15.md, RENDER_DECORATION_V16.md, STORY_SCENES_V17.md, SCENE_ART_V18.md. Alle sind im aktuellen Vollpaket enthalten.
3. Vergleiche main erneut mit dem referenzierten Commit, insbesondere IT/MATS,
   Persistenz, Buch-/Lehrsystem und Spellcraft. Autorisierte neue Änderungen
   anderer Entwickler auf main sind maßgeblich; nichts zurücksetzen.
4. npm test im entpackten valcrest_itemkit ausführen. Lokale Browser-Demo
   mit python -m http.server 8000 und /forge-demo.html. Browser-Test nur bei
   vorhandenem Chromium/Playwright. Nicht als native Integration ausgeben.
5. Arbeite die nächste offene Phase ab. Sichere neue vollständige ZIP-Version
   als weiteren Commit auf demselben Backup-Branch; bestehende ZIPs bewahren.
   Keine produktiven Dateien in diesem Backup-PR hinzufügen.
6. Ergebnisbericht: tatsächliche Änderungen, Tests, Abweichungen,
   offene Autorentscheidungen, keine unbewiesenen Fertigmeldungen.

## 1. Ziel und Designentscheidungen
Eigenständiges, spielbares modular aufgebautes Schmiede-Handwerk für Valcrest.
Inspiration: handwerklicher Spielablauf und austauschbare Teile, keine Kopie
von Jacksmith, Asciilands oder Tinkers Construct. Entwerfen, Gießen, Schmieden,
Abschrecken/Anlassen, Schleifen, Montage, Runengravur, Wappen/Verzierungen,
Fassung, Schmuckstein. Material, Wertigkeit, Reinheit und Verarbeitungsqualität
getrennt; positive Boni können verloren gehen, natürliche negative Traits
bleiben. Qualitätsgrenzen Q0–19 misslungen, 20–39 Grundwerte, 40–59 halbe
skalierbare Boni, 60–74 volle Bauteilboni, höherwertige Passiven ab 75–100.
Erster manueller Erfolg schaltet Würfelmodus rezeptbezogen frei; Würfelmodus
soll keine epischen/legendären Schmiedestücke erzeugen. Schmied-Beruf
verbindlich; Buch-/Lehrergeheimnisse und Werkstattorte. Vorhandene native
Berufe Juwelier/Runenschreiber sinnvoll verzahnen, keine zweite Berufswirtschaft.
**Verbindliche Autorentscheidung V15:** Edelsteine herstellen, schleifen,
veredeln bzw. aufwerten gehört ausschließlich zum vorhandenen Juwelier.
Die Schmiede fertigt Fassungen und setzt vorhandene native Juwelen ein;
keine eigene Edelsteinherstellung, Schliffpflicht, Rangsteigerung oder
Rohsteinrezepte. Die native Entnahme bleibt mit unverändertem Rang erhalten.
**Autorentscheidung V17:** Drei Ausstattungsklassen als gerenderte
Geschichtsszenen mit Werkbank-Hotspots; Klick öffnet eine eigene Seite
wie Buchnavigation. Gosse ohne Verzierungen oder Runen. Händler ebenfalls
als Wimmelbild im Geschichtsfenster mit tatsächlichem Bestand.
PixiJS v8 für Bauteil-/Verzierungs-Layer, Inventar-Ansicht und Händler-Wimmelbild,
mit nativer Inventarinstanz als einzige Wahrheit. Fallback für schwache Geräte
und barrierefreie Listendarstellung. Touch/iPad und Offline sind Pflicht.

## 2. Materialentscheidungen (nicht neu nummerieren)
25 bestätigte Einträge: 001 Kupfer, 002 Zinn, 003 Bronze, 004 Eisen, 005 Stahl,
006 Silber, 007 Gold, 008 Titan, 009 Obsidian, 010 Mithril, 011 Adamantit,
012 Sternenerz, 013 Frostsilber, 014 Orichalkum, 015 Sternenstahl,
016 Runentitan, 017 Mondsilber, 018 Resonanzgold, 019 Sturmbronze,
020 Geisterstahl, 021 Schattenstahl, 022 Blutstahl, 023 Nullstahl,
024 Phönixstahl, 025 Lebensholz.
Gestrichen aus NEUEM Materialkatalog: Drachenknochen, Hexmessing,
Memoriummetall, Drachenstahl, Drachenbluterz, Leereneisen. Keine existierenden
Spielgegenstände aus diesem Grund löschen.
Wichtige Autorentscheidungen:
- Silber: Treffer auf Geisterwesen hält es 1 Runde körperlich; auslösender
  Treffer wirkt, erneuert, stapelt nicht. Mondsilber separat prüfen.
- Gold: angrenzende Hextech-Gegenstände im Rucksack +5 % Stärke je
  eigenständigem Goldgegenstand, max. +60 %, orthogonal; keine Chance-/
  Ladungs-Verstärkung. Multizellen und Konflikte mit vorhandenen Auren prüfen.
- Titan: Boni auf Bewegungs- und Konter-Spezialattacken.
- Obsidian: nur Klingen/Schneiden (Spitzen gesondert klären); im Fantasyspiel
  Guss und Hammerschritt. Splitter bei geringer Haltbarkeit: 16–25% → 5%,
  6–15% → 15%, 1–5% → 30%; Träger und umliegende Gegner je 50% Trefferchance,
  1W4 physischer Schaden, Klinge danach zerstört, Verbundträger bleibt.
- Mithril absorbiert Magie, begrenzte Speicherung; Nullzone unterdrückt.
- Elementarmetalle pauschal akzeptiert, exakte Effektwerte noch nicht alle
  schriftlich freigegeben. MATERIAL_DESIGN.md enthält den vollständigen
  vorhandenen Detailstand, nicht durch allgemeine Ersatzwerte überschreiben.
- Reale Basis + magischer Zusatz: Bronze 90/10, Sternenstahl 70/20/10,
  Runentitan 90/6/4 (plus Arkanstaub); Mond-Silber/Orichalkum etc.
  Alchemistische Zusätze, Abschreckmittel, Formgedächtnis als Designprinzipien.
- V11-Rezepte und Werte sind vorläufige Spielbalance; erst Quellen und
  Preise/Verfügbarkeit prüfen und dem Autor größere Änderungen vorlegen.
Rohstoffbestand H().mats/MATS; Geld H().cu; fertige Gegenstände IT/S.inv.items.
Eisenerz erz ist KEIN fertiges Eisen; Edelstein edelstein ist NICHT Juwel
gem.g/t; Arkankristall MATS ist NICHT Manakristall-Juwel.
V10 schützt vorhandene Glutstahl-Klinge x0, Donnerhammer x1, Reifpanzer x2,
Sternring x7, Plasmakugeln x8, Sturmrevolver x9, Resonanzstein x12 und
bestehende Gegenstände IX-B19, IX-C25. Keine Rezept-IDs oder Boni ersetzen.

## 3. Ist-Stand / vorhandene Module
V01–V06: catalog.json, assets/, renderer.mjs, item-lock.mjs, layered-v2.mjs,
families.mjs, pixi-adapter.mjs, texture-cache.mjs, merchant.mjs, parts-v06.mjs.
Legacy-Demo mit einzelnen englischen Materialschlüsseln und Platzhalter-SVGs;
keine Live-Migration. Vier Waffenfamilien (Schwert/Axt/Speer/Hammer).
V07–V09: material-catalog.json, material-quality.mjs, material-combat.mjs,
material-status.mjs, material-abilities.mjs, material-resources.mjs,
material-event-processor.mjs, material-resonance.mjs, material-durability.mjs,
material-nullzone.mjs, material-companions.mjs. Lokale Teilmechaniken; nicht
alle Werte vollständig, keine native Eventausführung. Status-/Schadenstyp-
IDs und Kraft-/Konzentrationseffekte noch abgleichen. Begleiter nur Teil-KI.
V10: native-material-map.mjs + material-native-links.json, Abgleich 25
Materialien/16 Gems/7 vorhandene Produkte, alte Aliase und Registerprüfungen.
V11: forge-recipes.mjs + forge-production.mjs, 16 ausführbare Entwurfsrezepte,
Chargen, Wissensgates, Reservierung, Phasenbewertung, vier Familien, Würfel-
Freischaltung; forge-demo.html/mjs, Original-Timing-Demo.
V12: native-forge-host.mjs, forge-native-install.js, Host-Ports für native tx,
Run-ID, Revision, H().mats, IT, makeItem, autoPlace, advMin, profXP, Wissen.
Standardmäßig deaktivierte Installationsvorlage. Live-Save-/UI-Integration
nicht ausgeführt; native Mengen und Chargenmetadaten erfordern lot-aware Handel.
V13: forge-fusion-catalog.json (144 echte freigegebene Fusionsprofile =
134 Kernpaare + 10 klassische, 59 Grundkernprofile separat); forge-decoration.mjs,
forge-decoration-host.mjs, decoration-native-reference.js, decoration-pixi.mjs,
16 gem_native_*.svg. 12 native Runen, 16 native GEMS, 2 Fassungs-/3 Gravuranker
für Schwert, Quality-/Ownership-Gates, Transaktionen, Pixi-Overlay-/Cache-Mock.
Keine native Runen-/Fusionsausführung; V13 ohne gemFx-Patch.
V14: native-gem-v14.mjs, native-gem-patch.mjs, Quelltextfixture und
Tests. GemFx-Quelltexttransformation auf echten main-Dateien getestet;
1920 Vergleichskombinationen grün. Noch nicht live eingebunden.
V15: V14-Schliffmodul und Schliffpflicht aus aktivem Schmiedepaket entfernt;
Prototyp ausschließlich in historischer V14-ZIP archiviert.
64 native Typ-/Rang-Kombinationen und Berufsgrenzen getestet.
V16: vier Familien mit 24 Ankern, Ornament-Tx, 92 Basisassets im nativen
Composite-Layerplan, Pixi-v8-Adapter und Canvas-Fallback, lokale
decoration-demo.html. 2320 Offline-Rastervergleiche ohne sichtbaren Überstand
bei Alpha >40, 16 Demo-Aktionen im DOM/Canvas-Harness. Native UI offen.
V17: 3 Ausstattungsprofile/4 native Orte, Werkbank-Hotspot-Router,
Geschichtsszenen-Mount, native UID-/Preis-Händlervorschau und job-location-
Bindung. V18: drei originale WebP-Geschichtsszenen (1672×941), 12
kalibrierte Hotspots und lokale Szenen-/Seitenwechsel-Demo. Bild-/
Dimensionsprüfung, DOM-Klicks und Fehlerfallback erfolgreich; native
storyView-Einhängung, Händlerbilder und Browser-QA noch offen.

## 4. Technische Roadmap (in Abhängigkeitsreihenfolge)
### A. Daten und Materialregeln – teilweise erledigt
[ ] Vollständige Materialeffekt-Tabelle: je Material/Slot Q-Schwellen,
negativer Trait, Schadensart, Resistenz, Spellcraft-Hook, Status-ID, Dauer,
Auslöser, Stack-Cap, Nullzone, Loot/Preis, Wissensquelle und Test.
[ ] Alle Werte aus bestätigten Entscheidungen abgleichen; offene
Elementarmetallwerte, 017–025, Verbundstoffe und Raffination finalisieren.
[ ] Verbindliche Register-IDs und Händlerpreise; neue Zutaten forge_roh_*
nicht ungefragt einführen, vorhandene MATS-Rohstoffe zuerst prüfen.
[ ] Wissensprofile mit echten Buchseiten/Lehrereignissen verknüpfen:
bestehende Gilden-Handwerk-Bände IV–VI sind Kontext, KEINE Freischaltung
für neue Rezepte ohne neue genehmigte Lehrdaten.
Abnahme: 25 durchgängige Materialprofile, keine ID-Kollision, alle
Inputs/Outputs registriert, Rezeptrouten und Werte nachvollziehbar.

### B. Native Wirtschaft und Persistenz – V12 Port vorhanden, Integration offen
[ ] Alle MATS-Mutationen für neue forge_* Werkstoffe lot-aware machen:
Händlerankauf/-verkauf, Loot, Craft, Experiment, Alchemie, Buchgeschenke,
Zerlegung. H().mats einzige Mengenautorität; Chargen nur Qualitätsmetadaten.
Keine Qualitätsexploits durch Verkaufen/Zurückkaufen, Save/Reload, Abbruch.
[ ] Native tx + persistInit, run_id, revision, saveGuard, vcSaveFork, Save/Flush
im echten Host prüfen. Feature-Flag aus bis Freigabe. Keine parallele Save-Schema.
[ ] Native Werkstatt-/Zeit-/Berufs-/EP-/Raritäts-Policy festlegen; V12 fertige
Waffen vorläufig rar=0/noSalv, nicht als Endbalance übernehmen.
[ ] Native Waffen-/Schild-/Rüstungs-Def, Instanzfelder, Auftragssystem,
Reparatur, Handel und tatsächliche Platzierung/Überlauf mitführen.
[ ] Atomare Rückgabe, Zerlegung, Austausch von Einzelteilen, keine Gratis-
Materialgewinnung; Erhaltung gem-/Rune-/Verzauberungs-/Mastery-Metadaten.
Abnahme: alte Saves öffnen ohne Änderung, neue Saves Reload identisch,
Doppelclick, Stale, Rollback, Mehrfenster, Inventar voll, Verlust/Verkauf,
Abbruch vor/nach Bearbeitung, Wiederherstellung getestet.

### C. Schmiede-Spiel & alle Gegenstandsfamilien
[ ] Aus Timing-Prototyp echte abwechslungsreiche Phasen: Temperaturfenster,
Gussform/Fluss, gezielte Hammerschläge, Härten/Anlassen, Schleifen, Montage.
[ ] Guss-/Schlag-Zwang Obsidian, Werkstoff-spezifische Prozessrouten,
benötigte Werkzeuge, Rezeptwissen, Ausdauer/Spielzeit, Fehlerfeedback.
[ ] Touch-/Tastatur-/Barrierefrei-Modus, faire Schwierigkeit (kein bloßer
Zufall), erste erfolgreiche manuelle Herstellung -> Würfel, EP/Legendär
nur echte manuelle Leistung; Rarität und Masterwork-Policy bestätigen.
[ ] Familien erweitern: Dolch/Kurz-/Langschwertformen, Hieb-/Stangenwaffen,
Bogen/Armbrust/Hextech nur mit nativen Munitions-/Sonderregeln, Schilde,
Rüstungen, Foki/Stäbe/Schmuck. Slots/Anker/Gewicht/Materialrestriktionen.
[ ] Eigene hochwertige Valcrest-Layer-Assets mit einheitlichen Koordinaten,
Masken, Farbfamilien, Winkel, transparenten Rändern. Renderer-Keys
deterministisch; vorhandene Item-Icons als Fallback.
Abnahme: alle zulässigen Kombinationen rendern ohne Überlappungsartefakte,
illegalen Slot blockieren, hohe Qualität hat spielerische Bedeutung.

### D. Magische Dekoration – V13 Grundlagen, nächste praktische Etappe
[x] Berufsgrenze V15: Schmiede nimmt ausschließlich fertige native Juwelen
(GEMS 16, GEMT 4) entgegen. GEMS, GEMT, gemMerge und native Juwelier-
Rezepte unverändert. Kein Schliff im Schmied; keine neuen Juwelier-
Mechaniken im Rahmen dieses Projekts. sockCount/gemFx/GEM_EXT respektieren.
[ ] Native UI gemIn/gemOut für geschmiedete Instanzen künftig über
Decoration-Tx; native Kapazität respektieren, feste IT.sockN nicht erhöhen,
max 4, kein unautorisierter extraSock, Extraktion erhält gem.g/t.
[~] Native gemFx mit skalarem Faktor an genau EINER Stelle erweitern (V14 geprüfter Patch, Installation offen);
native Resonanz/Meisterschaft/Cap/Rundung und qualitative Fälle prüfen.
Q<40 null, Q40–59 halb, Q60+ voll, Materialboni gezielt. Keine qfx-Doppelung.
[ ] Fassung, Einsetzarbeit, Gravur, Wappen, Ornament mit Qualitäts-/Reinheits-
Metadaten je Slot. Juwelier-Rang unverändert. Zinn +5pp Bonuserhalt Montage, Gold/Kupfer Fassungsbonus
korrekt abbilden. Eigenständige, spielbare Minigame-UI für Dekoration (V16 lokale Demo
vorhanden; native Werkbank und echte Transaktionen offen).
[ ] Runen: 12 native RUNES sind Zaubermodifikatoren, nicht automatisch
On-Hit-Passiven. Jede erlaubte Trigger-/Form-/Mana-/Aktions-/Abklingzeit-
Kombination schriftlich definieren und im Spellcraft-Host ausführen.
[ ] Fusionsgravur: V13 exakte 144 Profile/IDs/Rollen. Runentitan,
Q90/95/98/100 -> Rank I/II/III/IV vorläufig, durch permanent erforschten Rang
gedeckelt, experimentell verboten, Nullzone/unterbrochen/zerbrochen aus.
Kein automatisches Freischalten/Zaubern, kein zweiter Fusion-Executor.
Native Auswahl, Cast-Kosten, Ziel, Kernrolle, Rank und Prerequisite prüfen.
Abnahme: kein doppelter Gem-Effekt, Entsockeln unverändert, alle IDs gegen
native Kataloge, keine unberechtigte Fusion, in Nullzone keine Fusionswirkung.

### E. Kampf-/Gefährtenintegration
[ ] Bestehende zentrale Treffer-/Schaden-/Status-/Schutz-/Initiative-
Funktionen verwenden. Native item technique IDs und Konter-/Bewegungs-
Spezialattacken, keine zweite Attacke-Engine. Materialeffekte je Ereignis
einmal, Reihenfolge pre-hit, post-hit, Schadensminderung, Schild, tatsächlicher
Schaden, Status, Heilung, Tod, Haltbarkeit, passive Procs.
[ ] Silberanker gegen Geisterwesen korrekt für Treffer und nächsten Zug.
Obsidian Splitter passive mit exaktem Restdurability, Träger + Umfeld,
Klinge bricht, keine doppelte Kritfehlschlag-Zerstörung.
[ ] Mithril Magiespeicher, Sternenerz Ladung, Geister-/Blutstahl Fähigkeiten,
Nullstahl/Nullzone, Magische Wunde: native Status-Registry, Dauer,
Dispel, Resistenz, Mana-Mehrkosten, Tooltip, Persistenz.
[ ] Geistergefährten/Lebensholz-Wächter als native Beschwörung/Unit,
Eigentum, HP, AI/Pfadfindung, Runden, Reichweite, Tod, Loot, Kampfende,
Save/Load und Nullzone. Keine frei erfundene Kampf-KI neben vorhandener.
[ ] Gold-/Resonanzgold-Rucksacksystem über echte mehrzellige Platzierung
shapeOf/occ, orthogonale Nachbarn, +5% bis +60% Hextech; bestehende
RC11-Netze/Auren nicht doppelt zählen.
[ ] Neues/Altes Item ohne material metadata verhält sich wie vorher;
Renderer und Spielwerte für gebrochene/zerlegte Komponenten synchron.
Abnahme: deterministische Kampf-Fälle, Multi-Hit, AoE, Geister, Nullzone,
Runde/Tod, Lagerinventar und bestehende Buffs/Status-Regression.

### F. PixiJS und Händler-Wimmelbilder
[ ] Pixi v8 als injizierte/offline gebündelte Komponente (kein globaler
Rendererwechsel), Cache/Destroy/Asset-Hash/Lifecycle, Canvas-Fallback.
[~] V16 Item-Composite für vier Waffenfamilien deterministisch rendern: Schaft, Klinge, Kopf, Griff,
Parierstange, Knauf, Materialtextur, Ornament, Rune, Fassung, Stein.
Renderer skalierbar für Inventar, Werkbank, Händler, Loot, Tooltip.
[~] V17 Szenenrouter und DOM-Mount vorhanden, Händlerstand als echte interaktive Szenerie: Item-Instanz-UID,
Klick-/Touch-Hotspots, Kategorien (Waffen, Rüstung, Ressourcen, Gem,
Hextech), Preisschild, Auswahl, Kauf/Verkauf über native Transaktionen,
Echtbestand, Such-/Listenfallback, Überlauf, kein künstlicher Bestand.
[ ] Valcrest-Stil: Pergament/gedämpfte Naturfarben, feine Konturen;
kein greller generischer Glow. Assets modular und legal/eigenständig.
Abnahme: Render-Screenshots aller Familien, Zoom/Touch/iPad,
Memory/Texture-Lifecycle, keine leeren/klickfalschen Waren,
Offline/Service Worker und native Händlerpreise.

### G. Release, Integration, Freigabe
[ ] Erst nach A–F inkrementell in isolierten Arbeitsbranch integrieren,
Feature-Flag standardmäßig aus, nicht im Backup-PR.
[ ] Native Testabläufe: alte Saves verschiedener Klassen; Handwerk
Schmied/Juwelier/Runenschreiber; Quest-/Shop-/Order-/Loot-/Recycling;
Kampf und Echos; Nexus/Discovery; Performance/Save/Offline/iPad.
[ ] Statistische Balancing-Tests für Q, Erfolg, Preis und Proc-Caps.
[ ] Admin_dev-only Debug/Test-Menüs gemäß Autorvorgabe.
[ ] Integration/Asset-Manifest, Changelog, Migration/Notfallrollback,
Testmatrix mit Status und echter Browserprüfung, Autorentscheidung.
[ ] Erst mit expliziter Freigabe normalen PR erstellen und mergen/deployen.

## 5. Aktuell wichtigste Risiken und offene Entscheidungen
- Native Wirtschaft kennt Chargenmetadaten noch nicht; bestehende
Verkaufs-/Kaufkombinationen können Qualität falsch erhalten. Vor Aktivierung
alle betroffenen Mutationseingänge lot-aware machen.
- V12 native rar=0, V13 extraSock nur bei Hostfreigabe; Endrarität,
Meisterstück, Sockelzahl, Materialspezialbonusse noch abstimmen.
- V14 gemFx-Patch bereit, tatsächliche Live-Wirkung noch nicht abgenommen; Rune/Fusion-Cast und Status-/Gefährten-Hooks fehlen.
- V11 Rezept-/Zeit-/EP-/Ausschusswerte sind provisorisch, nicht abgesegnet.
- V16 deckt Schwert/Axt/Speer/Hammer ab; Schilde, Rüstungen, Foki und
finales Artwork fehlen. SVGs sind Prototypen. Kein echter Pixi-/Browser-Test.
- Browser-Binärdatei im Arbeitscontainer fehlt; Node/DOM-/Pixi-Mock-
Tests sind keine native visuelle oder spielerische Vollabnahme.
- Keine zusätzlichen parallel laufenden Speichersysteme, keine
automatische Migration oder überschreibende Branch-Aktion.
- Keine weiteren irreversiblen Aktionen ohne ausdrückliche Freigabe.

## 6. Referenzdateien in main (prüfen, nicht blind kopieren)
data/app/01-basis.js: MATS/MP/IT, GEMS/GEMT, RUNES, FUSION, sockCount,
gemFx, makeItem, autoPlace, tx, Persistenz.
data/app/02-speicher-dm.js: Save/Flush, Mehrfenster, Wissen.
data/app/03-fortschritt-welt.js: advMin, RCPX, Nexus, Bibliothek.
data/app/04a-spellcraft-grundlagen.js: spellcraftPersonalKnown/Rank.
data/app/04g-fusionszauber.js: native klassische Fusions-Felder.
data/app/05-orte-darstellung.js: RCP, profHere/profLv/profXP, doCraft.
data/app/08-oberflaeche.js: sockUI, gemIn, gemOut.
integration/arcane-research/core/NEXUS_APPROVED_PROFILES.json:
203 genehmigte Profile (59 Grundkern, 134 Paarfusion, 10 klassische).
integration/spellcraft/valcrest_spellcraft_work/registry.json,
fusion_profiles.js, fusion_catalog.js, fusion_engine.js.
integration/spellcraft/ports/catalog.js, nexus-fusion-policy.js,
nexus-fusion-requirements.cjs: autoritative Kernrollen, Requirements,
Ranks und Lernpolitik.
integration/item-expansion/canonical/Items_Aktuell.json (RC11).
data/books/bibliotheca-valcrestis/catalog.json (Gilden-Handwerk IV–VI).

## 7. Definition of Done
Ein lokaler Prototyp gilt nicht als live integriert. Ein Modul ist erst
abgenommen, wenn es in der echten Valcrest-Version ohne Regression
funktioniert, seine native Mechanik und Persistenz geprüft sind, seine
Assets überprüft sind, der Autor offene Entscheidungen bestätigt hat
und Tests/Commit nachvollziehbar dokumentiert wurden.

## 8. Nächster Schritt ab V18
Drei originale Schmiedeszenen und tatsächliche Hotspots vorhanden (V18).
Native Story-Einhängung,
Werkbank-Transaktionsinstallation sowie Renderer in Inventar,
Werkbank, Tooltip und Handel mit echten Item-UIDs und Icon-Fallback.
Rang-/Qualitäts-tooltip, Native-Tests; anschließend weitere Familien und
Kampf-Hooks. Alle offenen Punkte aus A–G bleiben maßgeblich. V18
verändert keine produktiven Dateien.

## V19 – Arkane Meisterfassung und Schmelzofen-Rendering
- V18 vollständig übernommen. Drei Schmiedestufen, zwölf kalibrierte Arbeitsplätze, Produktionskette, Verzierungs- und Juweliergrenze, Material- und Fusionsdaten bleiben bestehen.
- Meisterfassung: tatsächliche acht Goldnieten als Zielanker; Stahl- und Messing-Dreiflügelschieber über dem Außenring, gegenläufig. Kollisionsprüfung aus Alpha-Masken. Unterschiedliche Mindestschlagkräfte, drei Hämmer beeinflussen drei Wellen, Qualitätsverlust bei gelber/roter Resonanz und Fehlversuchen. Öffnungsfenster für alle Nieten geprüft.
- Renderer: 11 PNG-Layer plus Glühen, Wellen, dynamische Impulse, Zielmarkierungen. Canvas-Spieltest und injizierbarer PixiJS-8-Adapter. Mobil-Zoom, ruhiger Modus. Meisterfassung über Gildenring-Verzierungsbank im Szenen-Demo erreichbar, freie Prototyp-Navigation ebenfalls vorhanden.
- Schmelzofen: neues Valcrest-Hintergrundbild, zwei anklickbare Messinstrumente mit grünem Zielfenster, Glut/Funken, Start/Fixieren; Renderer greift auf unveränderte echte Produktionsdemo-Handler zurück. Weitere Produktionsschritte behalten den bisherigen Werkzeug-/Item-Renderer. Kein zweiter Qualitätsalgorithmus.
- Offline-Hub und Buildskript mit eingebetteten Assets, vier Demos. Lokaler Arbeitsstand, keine Live-Integration, kein PR-Merge. Meisterfassung noch ohne verbindliche Übergabe der Qualität an native Fassungstransaktion; Runen- und Juwelier-APIs bleiben unangetastet. PixiJS- und echter Browser-Laufzeittest ausstehend; Core-, Masken- und DOM-Harness-Tests grün.

## V20 – Ruhige, sequenzielle Meisterfassung
Pro Werkstück zufälliges, gespeichertes Seed-Muster: feste Schraubenreihenfolge und Hammerzuordnung, vor Start auf lösbaren Resonanzverlauf mit Q>=80 geprüft. Nur der nächste freie Zielpunkt leuchtet statisch. Kupfer, Bronze und Gold: eine Scheibe und farbige Hammerhilfe. Silber/Stahl: zwei Scheiben und farbige Hilfe. Orichalkum/Mithril/Runentitan: zwei Scheiben, weißer Zielring; Schraubensymbol bestimmt Hammer. Material-Tiering ist vorläufiger Balancingvorschlag. Die drei Hammersymbole sind Schlitz (Treibhammer), Kreuz (Planierhammer), Dreieck (Resonanzhammer). Falscher Hammer: −5 Qualität und kein Fortschritt; falsche Reihenfolge wird abgelehnt. Pointer-Touch auf Schrauben, Handy-Zoom, ruhiger Modus. Stabile Glühkreise statt fortlaufenden Blinkens; Wellenimpuls ausschließlich nach tatsächlichem Schlag. Canvas/Pixi nutzen denselben Spielzustand und dieselbe Maskenlogik. 100 Seeds in automatisiertem End-to-End-Test gelöst; Touch-Handler im DOM-Harness getestet. Reale Browser-/Pixi-Laufzeit und native Transaktion bleiben ausstehend.

## V21 – Touch-Temperatur und Resonanz-Zugschlag
- Schmelztemperatur: rendererunabhängiger Impuls-/Abkühlungskern `forge-temperature.mjs`, 145 ms Mindestabstand der Luftstöße, Ober-/Untergrenze 0–100. Beim Tippen auf den Blasebalg steigt die Geschwindigkeit, ohne Pumpen fällt die Temperatur. Direktes Antippen der Temperaturanzeige fixiert den aktuellen Wert, auch eine Verfehlung zählt. Das unveränderte Produktionsmodul bewertet die beiden Werte; keine zweite Qualitätsformel. Luftzufuhr und weitere Phasen bleiben vorerst unverändert; die normale Schmelzszene verwendet keine Start-/Schlagknöpfe. Assistenzmodus bleibt optional.
- Meisterfassung: alle drei Hämmer farbig eingefasst; ausschließlich aktiver, freier Zielring in Hammerfarbe; Meisterstufe weiß, Hammerwahl anhand der drei Resonanzen. Keine neuen Schraubensymbole. Ziehen vom Zielpunkt, loslassen; 180 logische Pixel entsprechen 100 %, Startpräzision bis 7 px perfekt, über 35 px daneben. Haltezeit 1,5 s für einfache, 1,3 s für fortgeschrittene und 1,1 s für Meistermaterialien. Abdeckung beim Loslassen erneut geprüft. Prognose für drei Wellen während der Geste. Seed und Materialregeln beibehalten.
- V21 ist ein lokaler Teststand; Pixi-Adapter aktualisiert, aber nicht mit Valcrest-Live-Host verifiziert. Weitere unterschiedliche Schmelzphasen separat abstimmen.

## V22 – Einzelansicht und Fehlhammer
- Eine einzige große, mobile Canvas-Szene (800×1000 logische Pixel): drei Wellen oben, drei farbige Hammer-Sprites direkt darunter, die drehende Fassung darunter. Keine Wiederholung von Werkzeugen/Wellen, kein Zoom-Doppelbild, keine Regler. Der Pixi-Adapter verwendet dieselbe neue Anordnung.
- Ein mit ausreichender Kraft auf den richtigen freien Haltepunkt ausgeführter Schlag zählt auch mit falschem Hammer. Resonanzwirkung bleibt erhalten; zusätzlicher Qualitätsabzug 5 Punkte (plus ggf. Resonanz-/Präzisionsabzug). Zu schwache, ungenaue, überlange oder verdeckte Schläge bleiben Fehlversuche ohne Fortschritt.
- Farbige Ringe: feste gesteuerte Hammerzuordnung. Weiße Meisterringe: bester Hammer anhand aktueller Resonanzen und gezogener Stärke (rote Wellen vor gelben, dann Gesamtabstand zu 50 % minimieren; Gleichstand akzeptiert). Musterreihenfolge bleibt seed-fest. Keine zufällige unsichtbare Antwort.
- 100 Muster erfolgreich lösbar; Test für Fehlhammerfortschritt und Einzelflächen-Touch bei 50 % Anzeigeskalierung. Kein nativer Pixi-/Gerätetest.

## V23 – Dekorativer Werkbank-Hintergrund
- Ursprüngliche Holz-/Messingoptik rund um die Drehscheiben wiederhergestellt: Zahnradrelief, gravierte magische Ornamente und metallischer Außenring. Wiederverwendung des vorhandenen Board-Assets (statischer Ausschnitt), reproduzierbar mit `resonance/build-inlay.mjs`.
- Neue nicht-interaktive Renderlage `workbench_inlay` (z=0); die beweglichen Sprites, Drehmasken, Hammer-Hitboxen, acht Haltepunkte, Qualität, Zeit und Touch-Zugmechanik bleiben exakt unverändert. Funktioniert im Canvas-Renderer und als zusätzliche Texturlage im Pixi-Adapter. Kein Live-Patch.

## V24 – Runenschreiben als magischer Schreibfluss
- Vier Glyphenfamilien entsprechen den 24 vorhandenen Rune-Overlay-Varianten (je sechs Positionen): gekreuzte Linien, Raute, Zickzack und Kreuz. Abhängig von Material und festem Auftragsseed variiert Tempo/Toleranz; Vorlage ist im Spiel sichtbar, aktiven Strich startet man am leuchtenden Funken. Finger kontinuierlich mitführen und am Ende lösen; goldene Spur bei genauer Führung, rotkupfern bei Abweichung. Mehrstrichformen werden in Reihenfolge graviert. Kein Schlagknopf/Regler im Touchmodus.
- `rune-writing.mjs`: deterministischer, rendererunabhängiger Challenge- und Replay-Score. 40-ms-Abtastung, positions- und zeitabhängige Qualität, Zeitlimit, fehlende/zu weit auseinanderliegende Samples zählen nicht. `rune-writing-view.mjs`: Canvas-Touch-Eingabe mit Pointer Capture und Animation; keine parallele Geräteansicht. Die Waffe/Setup werden während der Gravur ausgeblendet und danach wieder angezeigt.
- `planRune` prüft die tatsächliche Spur mit Material und Variante und nutzt weiter die bestehende Bauteilqualitätsgrenze, Runentitan-Regel und Tintenverbrauch. Optionaler Host-Schalter `requireRuneTrace`; alte Traces und Tastaturassistenz bleiben für Kompatibilität, Host muss bei späterer Integration den Schalter setzen. Neue Fusionen und andere Verzierungsphasen bleiben unverändert. Kein Live-Patch; Pixi-Adapter für das neue Runenschreiben noch nicht erstellt (Canvas-Prototyp).
- Tests: 72 Varianten/Material-Kombinationen, frühes Loslassen, Stillstand, Replays, Planner, mobile Touch-Koordinaten und bestehende Produktions-/Verzierungstests.

## V25 – Einsteiger ohne Drehplatte, Meister-Funken
- Kupfer/Bronze: 0 bewegliche Abdeckscheiben, stets freie Schrauben, farbige Hammerhilfe, Haltezeit 1,8 s. Gold: 1 Scheibe; bisherige weitere Materialstufen unverändert.
- Weißer Zielring: bei Freigabe des nächsten Haltepunkts funkelt die zum passenden Hammer gehörende Welle für 850 ms (Hammer-Rahmenfarbe, kurze Sternfunken). Bei erneuter Freigabe nach Verdeckung wiederholt sich der Hinweis; keine Daueranimation oder Wiederholung durch Hammerwechsel. Nur Meistermodus. Canvas und Pixi verwenden denselben rein visuellen Hinweiszustand.
- Empfehlung und Fehlhammerbewertung verwenden dieselbe Resonanzbewertung bei erforderlicher Mindestschlagkraft. Dadurch bleibt die kurz gezeigte Hammerwahl trotz Zugstärkenänderung korrekt; tatsächliche Resonanzänderung/Qualitätsabzüge richten sich weiter nach der ausgeführten Schlagstärke. Gleichwertige Hammerwahl wird akzeptiert.
- Tests: alle Einsteigerpunkte offen, keine Hinweise bei farbigen Zielringen, einmaliger Impuls, Ablauf, erneute Freigabe und 100 lösbare Muster. Gerätetest/Pixi-Laufzeit noch offen. Keine Live-Integration.

## V26 – Guss repariert und Bestandsprüfung
- Die Schmelzansicht verwendete bisher für Guss weiterhin zwei generische Messinstrumente; der Tiegel war nicht bedienbar. V26 besitzt einen eigenen interaktiven Gussbereich (in vorhandener Ofengrafik, funktionale Canvas-Vektorillustration).
- Tiegel antippen, nach unten ziehen zur Dosierung des Gussflusses, halten zum Füllen, im grünen Zielbereich loslassen. Die tatsächliche mittlere Gussrate und der Füllstand fließen als x/y in die unveränderte Produktionsbewertung ein. Zielanzeige für beide Werte; 18s Zeitgrenze, 100 % Überlaufgrenze. Abbruch der Pointer-Geste setzt nur diesen Gussversuch zurück. Bestehende Assistenz-Timing-Fallbacks bleiben.
- Separates lokales Übungsziel „Guss direkt üben“ überspringt ausschließlich im Offline-Prototyp die beiden Erwärmungsrunden. Kein nativer Shortcut oder Materialverbrauch.
- 169 Durchfluss-/Füllstand-Kombinationen und durchgängiger Canvas-Touch-Test (Start, Erhitzen zweimal, Gießen zweimal, Abkühlen zweimal, fertige Bronze sowie Abbruch und Übungsstart) bestanden. Keine echte Geräte-/Pixi-Laufzeitprüfung.

### Minispiel-Bestandsaufnahme (V26)
| Arbeitsschritt | Aktueller Offline-Stand | Weiterer Bedarf |
|---|---|---|
| Schmelztemperatur | Eigenes Blasebalg-Impulsspiel | Native Einbindung, weitere Material-/Phasenrouten |
| Schmelz-Luftzufuhr | Generischer Timing-Zeiger | Eigenes Spiel gestalten |
| Gießen | Eigener Touch-Zug / Füllstand V26 | Gussformen/Materialabhängigkeit, hochwertige Sprites, native Replay-Validierung |
| Abkühlen/Härten/Anlassen | Zwei Timing-Zeiger | Eigenständige Abschreck-/Anlassmechanik und Medien |
| Schmieden am Amboss | Timing-Prototyp (Treffpunkt/Kraft) | Echtes Hammer-/Formspiel |
| Holz-/Lederformgebung | Timing-Prototyp | Eigenständiges Zieh-/Formspiel |
| Magische Bindung (Lebensholz) | Prozessregel und Timing | Eigene Mechanik + Szene |
| Feinschliff/Polieren | Timing-Prototyp | Eigene Mechanik |
| Montage | Timing-Prototyp; echte Teileverwaltung | Visuelles Einpassen/Verbinden |
| Fassung/Resonanz | Eigenes Meister-Minispiel V25 mit 0–2 Scheiben, 3 Wellen/Hämmern | Native Verbindung zur Fassungs-Transaktion; einfache Fassung in Dekorationsdemo noch 3 Zielpunkte |
| Juwel einsetzen | 3-Zielpunkte-Interaktion; fertige native Juwelen | Eigenes Einsetzspiel; Schliff verbleibt beim Juwelier |
| Rune gravieren | Eigenes Schreibfluss-Spiel V24 | Pixi-Adapter / native Replay-Validierung |
| Ornament | 3-Zielpunkte-Interaktion | Eigenes Verzierungs-/Gravierspiel |
| Runenfusion | Katalog, Besitz-/Rang-/Qualitätsprüfung | Eigene Fusionsinteraktion und nativer Spellcraft-Hook |

Produktionssystem, Chargen und 16 Entwurfsrezepte, Werkstoff-/Qualitätsregeln, 4 Waffenfamilien, Layer-System und 3 Schmiedeszenen existieren. Nicht alle Waffen-/Rüstungsfamilien, Schadens-/Kampf-Hooks, Lehrer/Bücher, Händler-Wimmelbilder oder Spielstandmigration sind integriert; alles weiterhin ein lokales Paket.

## V27 – Ofen und Guss als große, perspektivische Szenen
- Eigenständige hochwertige Ofen- und Gusswerkbankbilder (WebP, 1536 × 1024), perspektivisch eingebauter Holzbälge-Blasebalg und eingehängter Kessel; beweglicher transparenter Tiegel als eigenes PNG. Blasebalg bleibt Teil des Hintergrunds, Druckfeedback durch Leuchtimpuls; mechanische Kompressionsanimation noch offen.
- Ein gemeinsamer logischer 1000 × 1000 Canvas: Szene nimmt die oberen 667 Einheiten ein, beide Instrumente liegen darunter und erstrecken sich nahezu über die volle Breite. Touch-Hotspots aus derselben Layoutdefinition, auch bei mobiler Skalierung.
- Temperaturphase: Blasebalg auf dem Bild antippen, Temperatur in den grünen Zielbereich bringen, dann direkt die gesamte aktive Temperaturanzeige antippen. Im Ziel: grün leuchtende Umrandung und „JETZT HIER TIPPEN“. Zweite Anzeige wartet bis zur Fixierung, anschließend analog antippen. Außerhalb des Zielbereichs bleibt Fixieren möglich, aber der bestehende Qualitätsscore bewertet die Abweichung.
- Guss: Tiegel ziehen und halten, sobald Durchfluss und Füllstand stimmen loslassen. Tiegelrotation, Gussstrahl und perspektivische Füllfläche sind gerendert; der Produktionsscore bleibt unverändert.
- Lokale Offline-Vorschau, Canvas- und Produktions-Regressionstests. Native Geräte-/Pixi-Laufzeit und Integration ins Geschichtsfenster weiterhin offen; keine Live-Änderung.

## V28 – aktive Wärmebehandlung und handwerkliche Produktionsspiele
### Erhitzen / Lüften
- Temperatur speichert den während der Runde erreichten Maximalwert. Oberhalb der oberen grünen Grenze entsteht ein irreversibler Abzug von 0,8 Q-Punkten je normiertem Überschreitungspunkt (aufgerundet, max. 35 je Runde); selbst späteres Abkühlen entfernt den Abzug nicht. Anzeige rot und Überhitzungshinweis. Temperatur weiter direkt über die Messanzeige fixieren.
- Statt des bisherigen zweiten Zufallszeigers: echtes Drehventil auf der Ofenszene; antippen öffnet die große Interaktion. Finger kreisförmig im Uhrzeigersinn führen. Gegenrichtung kann die bereits erzielte Öffnung nicht reduzieren und wiederholtes Hin-und-her-Drehen erweitert die Öffnung nicht. Maximal eine Umdrehung; pro Versuch zufällig unveränderlicher Durchlassfaktor 0,80–1,28, tatsächliche Luftmenge 0–100. Messanzeige unten antippen fixiert. Abweichung vom grünen Fenster vermindert ausschließlich Haltbarkeit (0,65 Punkte je Abweichungspunkt, aufgerundet, maximal 35 je Runde).
- Dünne goldene Silhouettenkontur an Blasebalg und Ventil, kein großer Zielkreis am Blasebalg. Mechanische Blasebalganimation bleibt offen.
- Haltbarkeit separat von Verarbeitung/Reinheit/Bonusfaktor. Verluste innerhalb eines Auftrags addieren; mindestens 25 % des eingehenden Faktors je Auftrag, anschließend Faktor über Chargen, Teile und fertigen Gegenstand (Minimum der Bauteile). Alte Datensätze ohne Faktor bleiben 100 %. Beispiel: zwei Luftfehler à 20 Punkte ergeben 60 % der Basis-Haltbarkeit. craftedMaxDurability übersetzt Faktor auf einen kanonischen Basis-Maximalwert; tatsächliche native Anwendung und Host-verifiziertes Gestenreplay noch offen.

### Abschrecken
- Eigene gerenderte Szene mit Tauchbad, fünf wählbaren Medien. Werkstoffabhängiges Medium und zufälliges festes Tempo-Ziel innerhalb materialspezifischer Profile; siehe COOLING_KNOWLEDGE_V28.md. Keine echten metallurgischen Rezepte. Zusätzliche Übungswahl Bronze, Stahl, Mithril, Runentitan und Phönixstahl. Medium vor dem ersten Eintauchen wählbar, danach fest. Kein Juwelier-Eingriff.
- Werkstück greifen, nach unten ziehen und halten. Je tiefer, desto schneller. Hochziehen reduziert Tempo; Finger loslassen hebt Werkstück an; die Abkühlrunde endet automatisch bei 12 % Restwärme oder nach 24 Sekunden. Fehler werden über die ganze Zeit integriert, zu schnelle und zu langsame Abschnitte heben sich nicht auf. Falsche Flüssigkeit und unvollständiges Abkühlen kosten Qualität und Haltbarkeit.
- Katalog ist vorgeschlagen, Buch-/Lehrertexte und native Medienbestände müssen später mit Valcrest abgeglichen/freigeschaltet werden.

### Weitere Handarbeit – originäre Gesten statt zweiter Timing-Zeiger
- Amboss: leuchtenden Zielpunkt am Rohling antippen, nach oben ziehen für Kraft, innerhalb 2,2 s loslassen. Positionsfehler, Schlagstärke und Zeit zählen. Vier Schläge je Schmiederunde.
- Formgebung: Holz-/Lederkontur in richtiger Reihenfolge mit dem Finger nachfahren, wechselnde gekrümmte Pfade, Präzision und Abdeckung. Drei Züge.
- Feinschliff: acht abrasive Zonen auf der Schneide; jede braucht einen Hin- und Rückzug. Überhöhte Geschwindigkeit zählt nicht; unpolierte Stellen mindern Qualität. Zwei Durchgänge.
- Montage: aus reservierten Bauteilen die aktive Komponente (bei Langschwert Parierstange, Griff, Knauf) in die goldene Zielkontur ziehen und loslassen. Echte SVG-Teile aus Layerkatalog, vereinfachter sichtbarer Rohling, Sitzgenauigkeit. Drei Verbindungen.
- Magische Bindung: lebendes Holz, Funken im Kreis mit gleichmäßigem Tempo zur Zielspur führen; wechselnde Richtung, Zeit und Präzision. Drei Durchgänge; eigene lokale Übung.
- Alle fünf Handarbeitsaufgaben gehen über forge-handwork.mjs (Logik) und forge-handwork-view.mjs (Canvas). Art: Ofen/Tiegel aus V27, neue Quench-, Amboss- und Werkbankbilder. Materialstufen verschärfen Toleranzen; prototypische Overlays auf gemalten Szenen, nicht finale Spriteanimationen.
- Alle Produktionsphasen jetzt mit eigener manueller Interaktion im lokalen Hub. Fertige Meisterfassung und Runenschreiben unangetastet. Bestehende einfache Juwel-Einsetzung/Ornamente/Runenfusion bleiben noch separat zu verbessern: bewegliche Fassungslaschen für fertige Juwelen (keine Herstellung), kontrollierte Gravur/Verzierung nach vorgegebenen Bahnen und zwei Resonanzfrequenzen aus validierten echten Fusionskernen synchronisieren. Keine neue Fusionstabelle erfinden.
- Native Host nimmt keine vom Spieler gemeldeten thermischen oder Handarbeits-Scoringwerte an. Replay/Validierung ist vor der echten Integration erforderlich; optionale alte Präzisionsassistenz im lokalen Hub bleibt als Übungsmodus nutzbar.
- Teststand: vollständige Node-Regressionen, reine Simulation, mobiles 400px-Koordinatenmodell und echtes NAPI-Raster mit den tatsächlichen Ereignishandlern; echte Chromium-Tests sind mitgeliefert, aber Laufzeit hier nicht ausführbar (Chromium-Programm fehlt). Native Geräte-/Pixi-/Live-Integration offen.

## V29 – Ventil, adaptive Abkühlkurve, geordnete Politur und Reaktionsschmieden
- Umstellung Hitzeprozess: zuerst Ventil wählen, im Uhrzeigersinn öffnen und Luftzufuhr oben fixieren; erst dann Blasebalg/Temperatur unten. Ein vorheriger Pumpversuch hat keinen Effekt. Gesperrte Werte bleiben fixiert. Der ursprüngliche Produktionsvertrag x=Temperatur/y=Luftmenge bleibt unverändert. V28-Haltbarkeits-/Überhitzungsregeln bleiben aktiv.
- Eigenes gerendertes Messingventil mit transparentem Hintergrund (forge_valve_v29.png). Drehung um festen Mittelpunkt, sowohl kleines Ventil an der Ofenleitung als auch große Detailansicht; kein gerendertes Ventil fest in den Hintergrund eingebrannt.
- Materialabhängige Schwierigkeiten 0–3 in forge-difficulty.mjs; anfängliche/letzte Kühlung abhängig von Runde und verbleibender Hitze: Bronze stabil, Eisen/Stahl leicht verschiebend, Mithril etc. stärker, Adamantit/Runentitan/Phönixstahl sehr stark. Ungerade Runden schnell nach langsam, gerade umgekehrt. Bei schwierigeren Stoffen schrumpft Toleranz mit Fortschritt. Die grüne Anzeige und Bewertung nutzen dasselbe Modell, kleine Integrationsschritte; korrekte Geschwindigkeit bleibt physisch erreichbar im Spielmodell.
- Falsches Kühlmittel erzeugt ab Eintauchen eine sichtbare und mechanische Störung: Wasser Dampfstöße, Öl Schaum/Wärmestau, Mondwasser Frostkruste, Mana Manaschwankungen, Alchemistenbad ätzende Blasen. Individuelle pulsierende Geschwindigkeitsfaktoren, zusätzliche Fehler während der Reaktion und dauerhafte Qualität-/Haltbarkeitsverluste. Alles fiktive abstrakte Spielwerte.
- Polieren: vollständig leerer, gerenderter Werkbankhintergrund (forge_polish_v29.webp), ohne feste Klinge. 92 eigene hochauflösende transparente Renderlayer aus dem vorhandenen Bauteilkatalog; anhand der Alpha-Maske vermessene Positionen. Aktueller Slot/Shape bestimmt Bild, Maßstab, Ausrichtung, Polierzonen; keine doppelte Bauteil-Mutation. 3–5 Zonen, einfache Reihenfolge links/rechts (bei Stufe 1 auch hoch/runter), bei schweren Materialien deterministisch gemischt, Richtungspfeile/Startpunkte und rechts-/linksdrehende Kreiszüge. Nur aktiver, nummerierter Bereich zählt; falsche Starts oder unvollständiges Loslassen kosten Qualität; Wiederholung bis Zeitgrenze. Mehrere getrennte Fingerzüge pro Runde. Prüfsumme über Verlauf wird lokal ausgewertet; native Replayvalidierung weiter ausstehend.
- Schmieden: Hammer wird nicht über Zielpunkte bewegt, leuchtende Zielpunkte erscheinen auf Rohling. Erst Amboss antippen, dann vier Treffer; zeitversetzte Anzeige, je Material 3600/2400/1500/1050 ms Reaktionszeit. Auf Stufe 2–3 jeder zweite Treffer geladen (violetter Doppelring mit eigenem Diamant-Aufladesymbol). Finger auf Punkt halten, Ring erreicht grünes Zeitfenster, lösen. Falscher, verspäteter, zu kurz/zu lang geladener oder verpasster Treffer mindert Score; Halten außerhalb des Punktes hilft nicht. Native Valcrest-Zauberaufladegrafik war in diesem Paket nicht verfügbar; verwendetes Symbol ist ein neuer Vorschlag. Kein PR/Merge.
- Direkte Übungen für alle Produktionsphasen; Materialwahl (Bronze, Stahl, Mithril, Runentitan, Phönixstahl, Adamantit) und Polierbauteil (Klinge, Parierstange, Griff, Knauf) im lokalen Test.
- Tests: 368 Shape/Difficulty-Polierkombinationen (92×4), beide Kreisrichtungen, verpasste und geladene Schläge, Ventil-Reihenfolge, Kühlkurven und falsche Medien. Raster- und Pointer-Harness bei 400px, alle vorhandenen Regressionen. Tatsächlicher Mobilbrowser/Pixi-Laufzeit und natives Ergebnisreplay weiterhin offen. Die hochaufgelösten Itemlayer sind Renderderivate der bestehenden modularen Grafik, keine neuen finalen photorealistischen Einzelteilillustrationen.

## V30 – Präzisionslupe beim Runenschreiben
- Live-Lupe mit tatsächlicher vergrößerter Rune, gelb/roter Bewegungsspur, cyanfarbenem Funken und feinem Fadenkreuz genau auf der registrierten Fingerspitze. Kein Zusatzfinger, keine Buttons. Sichtbar während einer aktiven Spur; beim Lösen/Abbruch verschwindet sie.
- Messingrahmen, grüne bzw. kupferrote Rückmeldung anhand derselben Toleranz wie in V29. 1,1–2,5-fache Vergrößerung; starke Abweichung außerhalb des Sichtfelds zeigt einen cyanfarbenen Richtungspfeil. Automatische freie Ecke, mit Hysterese zur Vermeidung unnötiger Positionssprünge.
- Renderer zeichnet denselben Rune-Field-Layer zweimal (einmal normal, einmal mit kreisförmiger Maske und Transformation). Die reine Funktion runeLoupeLayout kann auch von einem Pixi-Adapter benutzt werden. Keine Änderung an Trace-Vertrag, Materialschwierigkeit, Zeitlimit, Bewertungslogik, Rune-Fusionskernen oder Juweliergrenzen.
- Test: 605 Geometrie-Fälle plus 400px-Pointer-Harness (richtiger/falscher Pfad, Abschluss und Cleanup); NAPI-Raster zeigt tatsächlich gerendertes Spiel. Native Touch-Geräte und Pixi-Adapter bleiben zur späteren Integration zu prüfen. Kein PR oder Merge.

## V31 – Runenschreiber-Beruf und magische Schreibwerkbank
- Getrenntes, ausschließlich serverseitig vertrauenswürdiges Berufsprofil (0–5) und individuell erlernte Buchzeichen. Stufe 0 kennt anfangs kein Zeichen. Jedes gelesene Runenbuch gewährt genau sein registriertes Funktionszeichen, auch oberhalb der eigenen Berufsstufe; keine weiteren Vorteile oder Zauber/Kerne werden damit erlernt. Lehrplan als Vorschlag in rune-scribe.mjs: I Echo/Bindung, II Weite/Stille, III Spaltung/Kette/Verzögerung, IV Umkehr/Siphon/Resonanz, V Blutzoll/Überladung. 24 bestehende optische Varianten bleiben reine Darstellungsvarianten; individuelle finale Rune-Symbolgrafiken stehen noch aus.
- II +15 % Zeit pro Strich; III Präzisionslupe und Live-Fehlerrückmeldung; IV +20 % relative Präzisionstoleranz; V nachträgliche Autokorrektur bei Rohqualität >=55, jedem Strich >=55 und mindestens 85 % der Strichdauer. 40 % des Fehlbetrags bis 100 %, höchstens +10 Prozentpunkte, niemals bei übersprungenen/zu schlechten Strichen; finale Qualität bleibt durch Bauteilqualität gedeckelt. Alle Vorteile kumulativ. Kein Beruf = normaler Funke und neutrale Spur ohne Lupe, farbigen Fehlerhinweis oder Korrektur.
- Native Host übernimmt Profil ausschließlich aus getState()/runeScribe-Adapter, nie aus Request. Normales Runenzeichnen braucht echtes Replay; die alte Drei-Punkte-Übung ist nur noch in ausdrücklich markierten Legacy-Testfixtures erlaubt, nicht im normalen Demo- oder Hostpfad. Separate Freischaltung von echten Fusionskernen unverändert. learnRuneFromBook erwartet vertrauenswürdige Buchregistrierung/Lesenachweis; echte Buch- und Berufs-IDs, Persistenz und EP-Verknüpfung müssen bei Integration gemappt werden, kein erfundener nativer API-Vertrag.
- Neue leere hochauflösende Schiefertafel aus Bildrender (rune_slate_v31.webp), Dunkelholz-/Messingrahmen. Alle Glyphen, Spuren, rotierende/pulsierende Funkenpartikel, Lupeninhalt und Abschlusswelle sind dynamische Canvas-Layer; Meisterkorrektur glättet den sichtbaren Strich und hat violette Partikelwelle. Keine dauerhaft eingebrannten Ziele. Effekte ändern nicht die Replay-Bewertung.
- Offline-Demo: Testprofil wählbar, einzelne Buchfreischaltungen ausdrücklich simuliert; Start gesperrt wenn keine Rune bekannt, keine Tastatur-/Reglerumgehung der Rune. Keine Änderung des Juwelierberufs. Native Integration und Mobilgerät/Pixi-Rendering weiter offen; kein Push/PR/Merge.

## V32 – Qualitätabhängiges Runenfeuer
- Bei Abschluss entzündet sich die tatsächlich nachgezogene (ggf. meisterkorrigierte) Linie entlang des gesamten Pfads. 380 ms Zündung, dann flackernde Flammen und aufsteigende Partikel; 1,85 s Ergebniszeit. Kein statisches Feuerbild oder neue Symbole. Eigene wiederverwendbare reine Effektparameter in rune-fire.mjs und Canvas-Adapter; Pixi-Migration kann dieselben Parameter und Pfadpunkte übernehmen.
- 0–19: Fehlschlag, schwache Glut statt Feuer; 20–39 rotorange; 40–59 bernstein; 60–79 türkis; 80–94 violett; 95–100 goldweiß. Helligkeit, Leuchthof und Flammenhöhe steigen kontinuierlich über alle 101 Qualitätswerte. Diese Farbstufen sind ein visueller Vorschlag, keine neue Seltenheitsmechanik.
- Die Anzeige basiert auf finalRuneQuality, also derselben durch Bauteilqualität und ggf. Runentitanbonus begrenzten Endqualität wie das Item. Keine Änderung der eigentlichen Handwerkswertung, Buchfreischaltungen oder Berufsvorteile. Replay-Auswertung bleibt unabhängig vom visuellen Effekt.
- Neu: PNG-Vergleich und GIF des tatsächlichen Renderers unter previews/. Vollständiges Paket mit allen 281 Spielassets und Quellen. Reine Effekt- und Pfadtests, bestehende Rune-/Touch-/Produktionsregressionen.
- Auf Wunsch in bestehenden Backup-Branch backup/schmiedesystem (Draft-PR #553) sichern; keine Änderungen an main, kein Merge/Deploy. Native Anbindung weiterhin offen.

## V33 – Rote Verzierungswerkbank und Metallblechgravur
- Direkter HTML-Spieltest startet nach dem Laden unmittelbar im Goldblech-Gravierspiel, ohne Auswahlmaske/iframe. Abbrechen öffnet die Werkzeuge und Variantenauswahl; übrige Verzierungsaufgaben und Runenschreiben bleiben zugänglich. Im Hub und regulären Modul übernimmt die neue Gravur den bisherigen Ornament-Dreipunktmodus.
- Bestehendes gerendertes rotes Werkbankbild forge_workbench_v28.webp; neues separates transparentes Goldblech ornament_plate_v33.png. Andere Metalle nutzen per Canvas Filter gefärbtes Blech; alle Striche und Funken sind dynamisch. Keine vorgerenderte Gravur auf der Platte.
- 20 benannte geometrische Ornamentmuster, 4 Formfamilien (Wellen, Blätter, Rauten, Ringe), je mehrere geordnete Striche. Ein aktiver goldener Start-/Folgepunkt, echter Touchpfad, erfasste Spur mit Gravurnut, 12 s je Strich, materialspezifische Toleranz. Keine Rune/kein magischer Berufsbonus für weltliche Ornamente. Geordnete Abdeckung und Präzision bestimmen Qualität, gedeckelt durch Werkstück und Material. Vorzeitiges Lösen zählt als unvollständig; kein automatisches Nachzeichnen.
- Ornamentmuster und 20 überarbeitete SVG-Overlays nutzen dieselbe Pfadquelle, bestehende Anker und Asset-IDs bleiben erhalten. Die Variante wird somit nach Abschluss an der verwendeten Waffe dargestellt. Test: 2320 Raster-Kombinationen mit 100 % Überdeckung; 80 reine Muster/Material-Tests und Touch-Harness.
- planOrnament verlangt Ornament-Replay; nativer Transaktionsadapter akzeptiert ornamentTrace, alte Punktprüfung nur in explizit markierten Legacy-Testfixtures. Keine freie Qualitätseingabe, keine Änderung der bisherigen Materialkosten. UI-Render nutzt gleiche Endqualitätsgrenze.
- Edelstein-Einsetzen und einfache Fassung verbleiben als alte Übung, Resonanz-Meisterfassung bleibt getrennt, Runenschreiben V32 unverändert. Nächster Schritt: separate Einsetz-/Fassungsmechanik auf roter Werkbank, danach Fusion. Native Valcrest-/Pixi-/Mobilgeräteprüfung weiterhin offen. Kein Merge oder Live-Deployment.

## V34 – Edelstein-Einfassung auf der roten Werkbank (01.01.2027)

- Die Edelsteine stammen aus dem bestehenden Juwelier- und Inventarsystem. Kein Schleifen, Fusionieren oder Erzeugen im Schmiedemodul.
- Drei Touch-Phasen: fertigen Stein in die tatsächliche Fassung ziehen, durch Bewegung am Außenring ausrichten (goldene und grüne Orientierungspunkte), Krallen der Reihenfolge nach durch kurzes Halten und Loslassen im grünen Druckfenster schließen.
- Native Ränge 1–4: 3/4/6/8 Krallen. Ab Rang 2 fest geseedete Reihenfolge, ab Rang 3 individuelle Druckdauer, Rang 4 bewegte Fassung (Position während Druckgeste fixiert). Stahl/Mithril/Runentitan engeres Druckfenster. Platzierungs- und Winkelgrenzen ebenfalls rangabhängig.
- Falsche Reihenfolge, verfehlte Platzierung, falsche Ausrichtung und zu wenig/zu viel Druck verringern die Qualität. Starker Überdruck verursacht Haarrissanzeige und kann den Versuch beenden; bei misslungener Einfassung bleibt der native Juwelengegenstand unverändert erhalten. Dauerhafte Beschädigung des Juwelenrangs ist **nicht** implementiert, da dies eine separate native Inventarregel benötigt.
- gem-inlay.mjs: deterministische Challenge, Replay der Rohaktionen (Koordinaten, Zeit, Drehpfad, Druckdauer), terminale Zustände, Qualität. Kein vom Client übermittelter Qualitätsscore. gem-inlay-view.mjs: reine Canvas-Ansicht (Pointer Events, dynamische separate Krallen und farbige Stein-Facetten), gerenderte Goldfassung in assets/scenes/gem_mount_v34.png und bestehende rote Werkbank. Keine Pixi-Abhängigkeit; bestehende Layer-/Pixi-Gegenstandsdarstellung bleibt.
- forge-decoration.mjs: planGem prüft den Replay und begrenzt Installationsqualität durch Bauteil-/Fassungsqualität; native Juwelen-ID und -Rang erhalten, existing gemEffectFactor unverändert. forge-decoration-host.mjs: gemTrace im transaktionalen Payload. Legacy-Punktspiel ausschließlich über explizites legacyGemPreview-Flag für frühere Testfixtures, nicht Standard.
- Direkter HTML-Spieltest: vorbereitete Übungsfassung, keine Änderung an realem Inventar. Andere Arbeiten weiterhin über Schnellzugriff und Auswahl erreichbar. Vollständiger Schmiede-Spieltest verwendet normale Fassungs-/Juwelenauswahl.
- Prüfungen: gem-inlay-test.mjs, build-v34-gem-proof.mjs, DOM- und Standalone-Harness; echter Touch-Browsertest gem-inlay-browser-test.cjs. Live-Integration/Deployment/Git-Backup weiterhin separat; keine automatische Migration oder Freischaltung.
- V34 Prüfstand: gesamtes npm test erfolgreich; tatsächlicher Canvas-Rastertest mit 390 px Touch-Koordinaten erfolgreich. Browser-Start in dieser Umgebung nicht möglich (Chromium-Binärdatei fehlt); CDP-Test liegt zur Ausführung in einer geeigneten Umgebung bei.

## V35 – freier Teilebau, echte Montage, Materialatlanten und Perspektiv-Juwelen (01.01.2027)

### Fertigung und Montage
- Kein Montagespiel mehr in der Fertigungskette. Montagebank ist eine Teileauswahl: für Schwert Klinge/Parierstange/Griff/Knauf; Axt, Speer, Hammer haben ihre eigenen Slots. Nur tatsächliche, vorhandene und kompatible Teilinstanzen wählbar. Ausgewählte IDs atomar verbrauchen; keine neue Qualitätsprüfung, keine heimliche Nachfertigung. Live-Vorschau = dieselbe Statistikfunktion wie Commit. Ausgewählte Teilqualität bleibt unverändert.
- Pro Charakter und exakt `part:family:slot:variant:material` wird in `S.forge.mastery` der beste erfolgreich erreichte effektive Q-Wert und die zugehörige Haltbarkeit gespeichert. Nur manuelle Fertigung kann den Rekord erhöhen. Schwächere Wiederholung senkt Rekord nicht. Keine Freischaltung anderer Materialien/Formen/Slots. Bestehende alte diceUnlocked-Flags enthalten keine Rekordqualität und werden nicht als solche migriert; alte vorhandene Teile sind weiter montierbar.
- Nachfertigung: registrierte Rezeptrohstoffe exakt reservieren, native W20-Probe. SG = 8 + Materialschwierigkeit×2 + floor(Bestqualität/20) (Balanceentwurf), nat.20 Erfolg, nat.1 Misserfolg. Native Bonusberechnung aus Beruf, effektivem Berufs-Attribut, Meister und Vermächtnis. Erfolg erzeugt exakt den erreichten Q-Wert, begrenzt durch neue Chargengüte/Reinheit/Haltbarkeit; bessere Materialien erhöhen ihn nicht. Misserfolg verliert wie native doCraft ceil(Hälfte) pro Rohstoff, Rest zurück in genau die Lose. Kein neuer Rekord durch Probe. Refining-Dice unverändert.
- Werkstatt UI: Werkbank-Hotspot direkt zu passender Ansicht, freie Auswahl von Familie, Teil, Form, Material; Rekordliste, Minispiel bzw. Probe, Montageauswahl mit gerenderter Live-Waffe; lokaler expliziter Übungsbestand simuliert bereits erfolgreiche Fertigungen ohne echten Spielstand.
- Qualitäts-/Gewichtsstatistik in forge-assembly.mjs: gewichtete Qualität über Teile, schwächstes Haltbarkeitsglied (Obsidian-Klinge natürliche Halbierung), native Grundwürfel aus IT, bestätigte Materialschadensregeln in DESIGN. Gewichtsindex und Slotgewichtung sind neue vorläufige Werte, Initiative/Anforderung aus dokumentierten Materialregeln. Formen bleiben geometrische/visuelle Varianten; keine frei erfundenen Form-DPS-Werte.

### Render
- 27 Materialtexturen in 3 generierten 3×3-Quellatlanten, daraus anhand existierender Teil-Silhouetten/Anker **1844** erlaubte Form/Material-Kombinationen in **252** 3×3-WebP-Atlanten à 768×1536. Zinn nur Legierung; Obsidian nur Klinge, Holz/Leder nur zulässige Slots. Jede Zelle 256×512 transparent, identische Anker, kein individueller Versatz. Reproduzierbar mit build-part-atlases.mjs ohne weitere Bildgenerierung. Keine frei erfundenen Waffengeometrien.
- part-atlas.mjs liefert den Frame nach tatsächlichen Recipe-IDs. forge-composite-canvas.mjs liest genau den Bildausschnitt, forge-composite.mjs vorbereitet PIXI v8 Texture-Frames mit gemeinsamem Atlas-Cache und gezieltem Freigeben; SVG-Fallback bei fehlendem Atlas. Der Rendersatz ist auch offline eingebettet.
- Neue Juwelenwerkbank: gerenderte leicht schräge Fassung, 16 individuelle fertige Juwelen-Assets, 2 Krallen-Zustandsassets, ursprünglicher Sprite-Sheet als Quelle. Gemeinsame Y-Projektion für Position, Winkel und Touch-Hitbox; Farb-/Rang-ID bleibt nativ. Waffeninventar verwendet weiterhin frontal ausgerichtete Ornament-/Juwelen-Layer (nicht die perspektivischen Werkbanksprites). Keine Juwelenerstellung beim Schmied.

### Native Connector-Abgleich (aktuelle main-Dateien gelesen)
- forge-native-connectors.mjs enthält sechs verifizierte aktuelle Git-Blob-SHAs und drei eindeutig vorhandene Patch-Anker: 01-basis.js M().wpn[uid] für flachen Schadensbonus; 04-kampf.js attack0 vor nativen Waffenprozent-Modifikatoren; 08-oberflaeche.js itemLines für Schmiedestatistik.
- Native IT: langschwert 1W8, streitaxt 1W10, speer 1W8, hammer 2W6; Host prüft tatsächliche IT-Würfel gegen Preview. Native makeItem erzeugt auch für rar0 zufällige q (85–115) und +/-1 Schaden. Ausschließlich neue gefertigte Waffen: diesen Zufalls-Q-Anteil neutralisieren, Rarität/Affixe/IT unverändert. Flacher Schmiedebonus gehört in M().wpn, nicht it.bonus (doCraft überschreibt bei Upgrades); native ItemInfo zeigt zusätzliche Schmiedewerte.
- native-forge-host.mjs: S.forge.mastery pro Run/Revision, H().mats bleibt einzige Rohstoffmengenautorität, neue atomare op=assemble mit Native-Level (3/3/2/5), nativer Factory/autoPlace/tx/save. Bereits begonnene alte Montage auf process=[] migrieren. forge-native-install.js rechnet Probe nach tatsächlich gelesenem doCraft mit profLv, PROF, rc11EffectiveStat, md, MASTERS, vermCraft, rnd; bindet S.loc. Keine parallele Währung oder Items.
- forge-native-stats.js und forge-native-connectors.mjs sind **Einbauadapter**, nicht automatisch auf main geladen. Native Edit-Plan bricht bei geänderten/mehrfachen Ankern ab. Drei Anker im gelesenen Code jeweils exakt einmal vorhanden. Native Kampfprozesse für alle Materialpassiven, Initiativ-/Anforderungs-/Haltbarkeits-Hooks, neue forge_* MATS-Registrierung, lot-aware Wirtschaft, Freischaltung realer Buch-/Lehrquellen, native Touch-Replay-Anbindung aller Schmiedephasen und vollständige Spielstand-/Browser-Regression bleiben LIVE-Einbauaufgaben. Alte RCP/RCPX, normale Waffen und native Juwelier-IDs nicht ändern. Keine produktive Integration/kein Merge/kein Deploy.
- Prüfstand: npm test grün, V35 Replay-/Mastery-/Inventory-/Atlas-Fixtures und Canvas-Rasterproof grün. Chromium lokal nicht verfügbar (V34-Browserstartfehler), kein echter Valcrest-Live-Playtest. Alle Renderdateien sind im Backup enthalten.


## V36 – Fantasy-Waffen, Materialregister und abgeleitete Stats
Stand 02.01.2027. Backup-/Integrationskandidat; kein Merge, keine Live-Installation.

### Anforderungen und umgesetzter Umfang
- Originale, handwerklich detaillierte Fantasy-Formen; die Benutzerreferenzen dienen als Stilrichtung, nicht als zu kopierende Assets. Geometrie, Materialstruktur, Ornament, Heftkern, separate Wicklung, Fassung, geschliffener Edelstein, Rune und Elementemission bleiben getrennte Ebenen.
- 4 neue Raster-Quellatlanten in assets/v36/source. build-v36-assets.mjs extrahiert und normalisiert Zellen auf 512×1024 mit den V35-Ankerkoordinaten im Maßstab 2. 12 Klingen, 16 Parierstangen, 8 individuelle Knäufe (16 Rezept-IDs durch zwei Proportionen je Grundform), 8 Stoff-/Lederwicklungen und 16 eigenständige Edelsteinschliffe. 48 Qualitätssprites aus den jeweiligen Grundformen mit abgestuftem Glanz/Farbkontrast (keine 48 separat generierten Schliffzeichnungen). Rang I/II/III+IV werden auf 3 optische Stufen abgebildet; native vier Juwelenränge unverändert. Juwelier fertigt/verbessert Steine, Schmied setzt nur ein.
- forge-visual-v36.mjs: wiederverwendbarer Sword-Canvas-Renderer mit echtem Quellmaterialatlas, Luminanz- und Bevel-Erhalt, Materialfarbprofilen, Mikrostruktur, Alpha-Maskierung und zeitabhängiger elementarer Emission. Runenlicht aus Qualitätswert und Affinitätsfarbe, Gold-/Farbstein-Layer, acht Heftwicklungen. Emission wird an konkrete Klingen-Alpha-Maske begrenzt; kein Vollschwert pro Material nötig. Nur tatsächliche aktive Materialaffinität bzw. wirksam eingesetzter nativer Elementstein aktiviert Emission; Nullzone unterdrückt sie. Optik erfindet keine Kampfboni.
- Materialstudie: Stahl, Phönixstahl und Frostsilber mit identischer Form; Schattenstahl, Mithril, Orichalkum mit anderen Originalformen. 6 tatsächlich komponierte Gegenstände, kein AI-Vollschwert. Einzellayer transparent. V35-Atlanten als Fallback.
- Montagebank nutzt V36 für Schwertvorschau; sonstige Familien V35. createPixiSwordV36 liefert Sprite, tick und dispose (Canvas-Texturquelle; noch kein GLSL-Filter; Pixi-WebGL-/WebGPU, Animationsloop und Performance-/Browserprofil offen). Die V36-Gem-Sprites werden im Einsetz-Minispiel geladen; normale Waffenpreview der Verzierungswerkbank nutzt noch V35. Native Bildschirmintegration offen.
- Aktuelle sichtbare Einschränkungen: einige helle Saumreste oder weichere Klingenspitzen; schmale bzw. gebogene Klingen benötigen per-Form-Glyphenanker bzw. Clipping. Emission ist erste prozedurale Stiliteration. Runen behalten die ursprünglichen Glyphen, ornamentale Neuzeichnung ist offen. Die zwölf nackten Griffkerne sind V35-Formen. Acht weitere individuelle Knäufe fehlen. Andere Waffenfamilien noch V35.
- Wicklung optional: tatsächliche Kosten 1 Leder bzw. 1 Stoff & Garn aus nativer Materialmenge; acht Stil-IDs statt neuer Rohstoff-IDs. Vorläufig rein kosmetisch, keine erfundenen Zusatzwerte.

### Abgeleitete Werte, Produktions- und Kampfverträge
- forge-assembly.mjs berechnet kanonische Statliste aus realen Teilen in Vorschau und Fertigstellung: native Definition und Würfelzahl, flacher und prozentualer Materialschaden, gewichtete Qualität/Reinheit, schwächstes Haltbarkeitsglied (Obsidian halbiert), Gewichtsindex, Initiative, Stärkeanforderungsdifferenz, slotbezogene Qualitätsfaktoren.
- forge-v36-traits.mjs enthält Bonusdeskriptoren aus dokumentierten Entscheidungen. Mindestqualität, Quelle/Slot und Wirkungsbereich explizit. Nicht jeder Deskriptor ist schon ein nativ ausgeführter Effekt. Offene Elementarmetallwerte, weitere Form-/Wicklungsboni und native Waffenbalance nicht erfinden.
- forge-v36-stat-sheet.mjs ergänzt native Gem-ID/Rang und einmaligen Einsetzfaktor, Runen-/Fusionsreferenzen, Ornament-Info, Affinitäten, Wicklung. Native GEM-FX und Fusionskerne bleiben Autorität, keine zweite Wertetabelle. Montagewerteliste stammt aus ausgewählten realen Teilen; Render vom Kampf getrennt.
- forge-v36-combat-port.mjs bildet bestehende material-combat-Logik auf die ausgerüstete Hauptkomponente ab, inkl. realer nativer Haltbarkeit, und stellt effectHooks mit eindeutiger stärkster Quelle pro nicht part-spezifischem Hook bereit (z. B. Gold-Hextech pro eigenständiger Waffe nicht je Goldbauteil). Native Vor-/Nachschadensanschlüsse noch nicht installiert. V35-Materialschaden nicht doppelt rechnen. Alle Supportkomponenten und Nullzone vor Freigabe gegen echte Kampfhooks testen.
- forge-grip-wrap.mjs: acht Stile, native stoff/leder, Los-ID-Validierung, Qualität aus Vorrat. Produktion reserviert ein reales Los atomar bei Montage; falscher Typ abgelehnt; abgebrochene Montage gibt unbenutztes Material zurück. Native Host übernimmt geprüfte Wrap-ID und Los-ID; persistiert Auswahl in item.forge.wrap. Normale Waffen unverändert.
- V35 Mastery-Rekorde und alte Rezepte bleiben kompatibel (keine neuen Form-IDs). Die neuen Waffensilhouetten unter vorhandenen Form-IDs sind bewusste Designentscheidung; vor Freigabe entscheiden, ob alte Formen zusätzlich erhalten bleiben oder Altbestand visuell migriert.

### Materialregister: aktuelles main geprüft
- data/app/01-basis.js, Blob 56f9f3dc0ba0bb9d46b49e04293ee3ce8cb43cb0, Z.459–466: MATS enthält Eisenerz (erz), Holz, Leder, Stoff & Garn, Edelstein, Hextech-Feinteile, Arkanstaub, Tinte, Splitter, Elementessenzen, Arkankristall, Bindungsessenz, weitere normale Ressourcen. MP und MATPRICE/ECO existieren; GATHER in Tiefe/Messing umfasst bisher erz. Erz ist nicht automatisch Eisenbarren oder Stahl.
- data/books/bibliotheca-valcrestis/special-editions.json (d34eddfbbb3bbeeb3bf40868e022ef8c311adce4): 20 editions geprüft. Materialbelohnungen nutzen glas, ess_frost, teile, erz, staub, ess_licht, saatgut, nachtkraut, kraeuter; keine neuen Metall-/Legierungs-IDs. Gilden-Handwerk IV–VI (Quellenhashes in Audit) bestätigen Erz/Materialvorräte und Juwelier-Zuständigkeit; keine alternativen Metall-IDs. RC11 rules/item-assets stichprobenartig geprüft. Git-Code-/PR-Suche lieferte teilweise 429 bzw. leere Ergebnisse; vollständiges separates Supplementarchiv nicht abschließend enumeriert. Deshalb keine Freigabe neuer Materialien.
- 27 Material-ID-Einträge: 2 strukturelle Grundmaterialien bereits vorhanden (Holz/Leder); 25 weitere Schmiede-/Legierungsmaterialien nicht als separate MATS-IDs nachgewiesen. Zinn nur Legierungsbestandteil. 5 Kandidaten forge_roh_kohlenstoff, forge_roh_nickel, forge_roh_aluminium, forge_roh_vanadium, forge_roh_palladium bislang nicht bestätigt. Bestehende Essenzen/Eisenerz/Arkanstaub etc. werden wiederverwendet; Stoff & Garn für Wicklung ebenfalls nativ.
- native-material-audit-v36.json: Quellenpfade, Blob-SHAs, extrahierte IDs, Supplement-Materialbelohnungen. native-material-registration-plan-v36.json: Status und 16 Legierungsrezept-Readiness-Checks. supplementsVerified:false ist absichtlich fail-closed.
- forge-material-registry-v36.mjs: Abgleich anhand ID, normalisiertem exaktem Label und typisiertem, registriertem Supplement-Eintrag, Erkennung mehrdeutiger Treffer, explizite Preis-/Bezugsfreigabe, atomare MATS/MP-Registrierung, keine automatische Händlerbestückung. Rohstoffmap-Resolver für Rezepte und Readiness; keine Erfindung weiterer IDs. Native Host nutzt optional materialStockId aus freigegebener Map, lehnt Aliaskollision ab, verbucht ausschließlich H().mats. Nicht live aufgerufen.

### Priorisierte verbleibende technische Roadmap mit Abnahmekriterien
1. **Register/Supplemente finalisieren (Live-Blocker):** Gesamtregister inkl. geladener Supplemente/Item-/Loot-/Economy-Packs auf Erz, Metall, Legierungsreagenzien und bestehende Bezeichnungen prüfen. Separate Supplementpfade vom Repository oder Benutzer verifizieren. Nur dann Alias-Mapping, Materialpreis in Kupfer, Quelle, Händler/Beute, GATHER und Erlernbarkeit pro fehlender Ressource freigeben. Kein Fallback von Erz zu wertvollem Spezialmetall. Tests: doppelte IDs/Namen, vollständige Rezept-Abdeckung, fehlender Preis, nicht registriertes Material, Lot-Qualität, Händlerkauf/-verkauf und Rückerstattung. Native Startadapter nach MATS/MP und vor Save-Migration installieren. Altspielstand ohne Felder muss funktionieren.
2. **Waffenart vollständig ausbauen:** übrige 8 Knäufe, 12 unbewickelte Griffkerne, 3 weitere Waffenfamilien (Axt/Hammer/Speer) mit hochwertigen Teilatlanten; zusätzliche Familien nur nach nativer IT-Liste. Varianten mit identischem Anker, Perspektive, Verbindungspunkt und Prüfmuster. Für jede Klinge Silhouetten-/Emissionsmaske, individuelle Gravurpositionen für schmale/gebogene Formen, sauberer Abschluss an Parierstange/Knauf. Alle Renderinglayouts automatisiert mit Alpha bounds und Kombinationen prüfen.
3. **Element-/Materialshader finalisieren:** je tatsächlicher Affinität unterschiedliche Animation (Feuer Glutadern/Partikel, Frost Eiskristalle, Blitz diskrete Entladungen, Natur Blattadern, Licht goldene Strahlen, Schatten violette Verwerfungen, Blut pulsierende Adern, Leere verzerrte Leuchtkante); statische Fallback-Icons, reduzierte Bewegung, Qualitätshelligkeit, Nullzone und Bruchzustand. Pixi v8 WebGL/WebGPU optional native Filter mit Ressourcen-Caching und Dispose. Touch-/iPad- und DPR-QA, mobile Atlas-Speichergrenzen.
4. **Juwelier / Runenschreiber:** 16 eindeutige Schliffe und 3 sichtbare Grade mit konsistenter Perspektive für Inventar/Fassung/Minigame; Rang IV optische Eigenheit optional nach Freigabe. Juwelier allein erschafft/verbessert Steine, Schmied setzt nur ein. Runenformen künstlerisch neu zeichnen unter stabilen Rune-IDs, Lehre/Bücher, Glutstärke nach Qualität, keine neue Fusionstabelle. Native Fusionsindex/ownership/Rang abfragen und Störungen korrekt behandeln.
5. **Montage- und Statik-Finalisierung:** native Würfel, Waffenwerte, Anforderung, Gewicht gegen echte IT-/Equipment-Anzeige prüfen. Statliste mit lokalisierten Bonusnamen und Tooltip für Herkunft, aktive/verlorene Boni, Q-Schwellen, native Gem-Werte als einzelne authoritative Beiträge, Runen/Fusion, Haltbarkeit in absoluten Spielwerten und Reparatur. Formvarianten erst nach User-Abnahme mit mechanischen Unterschieden. effectHooks für source-aware Aggregation und eindeutiges pro-Item-Limit nutzen. Probe-Fertigung erhält exakten Rekord, Material verliert Qualität nur nach bestehenden Regeln.
6. **Kampf und Status:** native Ziel-/Treffer-/Schaden-/Schadensreduktion-/Status-/Mana-/Inventar-Hooks für Silberanker (1 Runde körperlich), Splitterereignis, magische Wunde, Mithrilabsorption, Gold-Hextech-Adjazenz bis 60 %, Titan Bewegungs-/Kontertechniken, weitere dokumentierte Passiven; eindeutig vor/nach Schaden auslösen. Keine doppelten Gem-Effekte, keine unbeabsichtigte Stapelung je Bauteil. Native Status IDs gegen Registry abgleichen; Tests pro normal/Elite/Geist/Nullzone/zerbrochenes Teil, Rundentakt/Save/Load. Elementarmetall-Kampfwerte finalisieren und genehmigen.
7. **Handwerks-Minispiele** (V28–35 bewährte Logik erhalten): echte native Touch-Gesten-/Replay-Ergebnisauswertung, server-/hostseitige Qualitätsberechnung, ungültige Replaydaten abweisen; Temperatur-/Ventil-/Abkühl-, Guss-, Hammer-, Polier- und Runen-/Fassungsphasen jeweils Materialabhängigkeit. Neues Holzspiel mit sichtbar veränderlichem Rohling, Zugmesser/Materialabtrag, Griffrotation und Wickelspannung; bisher nur Konturfolge, noch keine dynamische Rohling-Geometrie. Herstellung jeder Form/Material-Kombination einmal erforderlich, Montage bleibt spielfrei.
8. **Weltverzahnung:** 3 Schmiedestufen an echte Szenen-IDs, Slum ohne magische Verzierung, Wimmelbild im Geschichtsfenster mit Touch-Hotspots; Werkbank- und Buchseiten-Navigation. Berufs-/Ort-/Inventar-/Zeit-/Quest-/XP- und Händlerdaten nativ, kein paralleles Spiel. Gildenlehrer, Bücher, Händlerstände und Beutequellen sinnvoll anbinden; Preise und Zugangsregeln abstimmen. Admin-Übungsdaten nur im admin_dev-Kontext.
9. **Vollständiger Integrations- und Regressionstest:** lokale Node-Tests + Pixelproofs; danach echtes Chromium, Android Touch/iPad, Pixi, End-to-End in Valcrest, alte Saves, Save nach Meisterwerk, Reparatur, Händlerpreis, Kampf und Buchfreischaltungen; Native Connector-Anker gegen aktuellen main-Patch prüfen. Alle Tests dokumentieren; keine produktive Integration vor expliziter Freigabe.
10. **Übergabe und Backup:** V35 bleibt unverändert wiederherstellbar. V36-Differenzpaket enthält neue Module, Rendersatz, Assetquellen, Tests, Audit und Roadmap. Roadmap auf Git-Draft-Backup aktualisieren, anschließend Pakethash verifizieren; niemals den Backup-Draft mergen. Separater Integrations-PR erst nach explizitem Auftrag.

### Aktueller V36-Prüfstand
V35- und native Host-Test bestanden; V36-Fixture prüft blockierte Materialregistrierung vor Supplementfreigabe, Namenskollisionen, Alias-Reuse, freigegebene isolierte Testregistrierung, Losabbuchung und falsche Wicklung, Material-Statliste/Qualitätsgrenzen, Silberanker über existierenden Combat-Port, 48 Gem-Sprites und 44 neue Rasterteil-IDs. Rasterproof erzeugt 6 Materialbeispiele. Keine realen Live-Spielstände geschrieben, kein Merge/Deploy.



# Valcrest Schmiede V37 — Abnahme und Übergabe (02.01.2027)

Voraussetzung: V35 + V36 Patch, dann V37 Patch darüber kopieren. Keine Migration von Live-Spielständen; nicht mergen. V37 ändert keine gespeicherten Teile-IDs. Alte Ornamentvarianten 17–20 an Klingen bleiben kompatibel.
 
| Nr. | Arbeitsbereich | Stand nach V37 / nächste Abnahme |
|---|---|---|
| 1 | Materialregister | Native Grundressourcen und Buchmaterialbelohnungen wie in V36 belegt. Supplementarchiv nicht vollständig enumeriert; neue IDs bleiben gesperrt. Kein erfundener Preis/Bezugsweg. |
| 2 | Teile | 12 individuelle flache Klingenanschlüsse, 16 dynamisch angepasste Kragen, 8 weitere echte Knaufmotive, 12 neue unbewickelte Griffkerne, 48 Ornamente. Für Axt/Speer/Hammer bleiben die V35-Atlanten; hochwertige neue Atlanten offen. |
| 3 | Renderer | Materialtextur, Masken, dynamische Elementadern, Runenleuchten; pro Klinge gemessene Spannweiten. Nullzone entfernt FX. V37 verbessert Maskierung und Wicklung. Native Pixi-GPU-Filter, Bruchdarstellung und echte mobile Performance noch offen. |
| 4 | Juwelen/Runen | V36 16×3 Schliffe, V37 unabhängige Ornamentanker. Schmuck nur einsetzen, Runenschreiber-Level und Bücher unverändert. Native Fusionsindex/Ownership vor Live verifizieren; künstlerische Runen-Neufassung offen. |
| 5 | Werte | V35/36 Statik, Q-Schwellen, exaktes Rezeptgedächtnis und Probe bleiben; V37 Ornamente in Statliste, keine ungefragten Statboni durch bloßes Motiv. Native IT-Werte/absolute Haltbarkeit und UI-Abnahme offen. |
| 6 | Kampf/Status | bestehende Material-Combat-Ports und Silberanker-Tests erhalten, Nullzone-Visualtest. Native Hooks für Status, Inventar, Mana und Spezialattacken nicht live installiert. |
| 7 | Minispiele | V37 zwei richtungsabhängige Holz-Konturpasses mit 12 Griffprofilen und materialabhängiger Toleranz. Vorige Touch-Minigames erhalten; dynamischer Abtrag, Wickelspannung, physische mobile QA offen. Montage bleibt spielfrei. |
| 8 | Welt | bestehende drei Schmiedegrade, gerenderte Hotspots und Router. Native Story-Fenster, Händler, Bücher und Berufsdaten noch zu verbinden; keine Live-Änderung. |
| 9 | Tests | 192 Join-Pläne, 48 Ornamente, 20 neue Bauteilrasters, 12 Holzprofile, Nullzone, 6 konkrete Rasterbeispiele. Geometrievergleich ist nicht dasselbe wie 192 visuelle Abnahmen. Node-Regression und DOM-Harness siehe Tests. Echte Browser-/Geräte-/Main-Integration offen. |
| 10 | Backup | Patch mit Quellatlanten, extrahierten Teilrastern, Code, Proof, Testprotokoll und Roadmap; V35/V36 unabhängig erhalten. Nur Backup-Draft; keine Live-Änderung. |
 
## Daten und Visuals
- `forge-v37-joints.json/.mjs`: gemessene Schulter/Flachbreite, Überlappung 26 px, Schutzkragen-Verformung mit Blendzone, lokale Ankerpositionen. Die JSON und JS Daten müssen identisch sein; Build schreibt beides.
- `assets/v37/source/`: fünf Originalquellen; `build-v37-ornaments.mjs`: transparente Ausschnitte, 48 Ornamente, 8 Knäufe, 12 Kerne.
- Ornamentanker sind `bladeOrnament`, `guardOrnament`, `pommelOrnament`. Schmuck und Runen bleiben eigene persistierte Einträge, der Renderer maskiert die Ebenen. Die Motivgrafik ist kein eigenständiger Bonus. Material und Arbeitsqualität kommen aus der bisherigen Transaktion. Bei belegter Fassung verschiebt sich das Ornament.
- `forge-visual-v36.mjs`: bisherige öffentliche Renderer-Schnittstelle bleibt, V37-Sword wird als Canvas und per Pixi-Adapter zusammengesetzt. Nicht-Sword bleibt alter Familienrenderer. 
- `build-v37-proof.mjs`: 6 aus tatsächlichen Einzelsprites zusammengesetzte Schwerter und zugehörige Statlisten.
- Die Quellatlanten sind separate Originalrender, nicht eine fertige Schwertgrafik. Qualität des Motivs limitiert die Anbringung; bestehende Freischaltungen bleiben gleich.
 
## Reihenfolge nächster Etappen
1. Supplementpfade vollständig bestätigen und ID/Preis/Quelle genehmigen.
2. Restliche drei Waffenfamilien, native Itemliste und Anschlussprofile.
3. FX/Runenpolitur und tatsächliches Pixi-Profiling.
4. Native Material-, Berufs-, Inventar-, Kampf- und Status-Integration als separates Paket nach Freigabe.
5. Native End-to-End/Save/Mobile/Story Abnahme; anschließend Integrations-PR statt Backup-PR.


# Valcrest Schmiede V38 – Technischer Anschluss (02.01.2027)

Voraussetzung: V35 + V36 + V37, V38 als Differenzpatch. Keine Live-Installation. Kein Merge des Backups.

## Neue Arbeit
- `forge-v38-long-joints.mjs`: Anschlussparameter für Axt, Speer und Hammer, jeweils 4 Kopf-/Spitzen-, 4 Schaft- und 4 Wicklungsformen. Die Wicklung passt sich der Breite des gewählten Schafts an, die Spitze bekommt eine aus der jeweiligen Form abgeleitete Schaftüberlappung. 192 Kombinationen. Canvas- und Pixi-Renderer nutzen dieselbe Transformationsplanung, inklusive Dekorationsanker. Die bestehende V35-Grafik bleibt unverändert; die endgültigen Fantasy-Raster für diese drei Waffenfamilien stehen noch aus.
- `forge-v38-combat.mjs`: Silberanker mit rundengenauer Wiederherstellung der Geister-Veil, 5 % je orthogonal angrenzendem eigenständigem Goldgegenstand (maximal 60 %; gedrehte mehrfeldrige Inventargeometrie durch native shapeOf), Titan-Multiplikator ausschließlich mit explizitem Bewegung/Konter-Kontext, Mithril 25 %/20 % mit einmaliger Zauberinstanz-ID und begrenztem Manaspeicher, Status-Deadlines, Obsidian-Bruchplan pro Angriff (auch Fehlschläge, kein AoE-Doppelwurf). Die Module nutzen bestehende Qualitätsschwellen; kein paralleles Kampfsystem, keine automatischen Hooks für unbestätigte Felder.
- `forge-v38-native-connectors.mjs`: fünf eindeutige Patch-Anker gegen tatsächlich gelesene main-Dateien. Gold verstärkt nur den numerischen RC11-Hextech-Effekt, nicht Kosten, Chance oder Ladung. Silber überspringt nur die Geist-Verschleierung, normale Trefferprobe bleibt; nach bestätigtem Treffer wird die Körperlichkeit gesetzt, nach einer Runde wiederhergestellt. Bestehende MON-03-Phasenmechanik berücksichtigt. Noch nicht installiert.
- `forge-v38-native-install.js`: explizit aufzurufender Feature-Gate-Installer; standardmäßig deaktiviert. Native Inventarzellen und Hextech-Tags, Nullzone-Prüfung mit dem echten 'hero'-Argument.
- Native Quelltextprüfung: 01-basis.js und 04-kampf.js jeweils Original-Blob-SHA wie V36; alle fünf Anker eindeutig; vollständig geplante Quellen mit node --check geprüft. Kein produktiver Patch/kein Deploy. Details in `native-combat-audit-v38.json`.
- Tests: vollständige lokale V37/V38-Regressionssuite, 192 Anschlusspläne, 12 echte Atlasbeispiele, Silber, Gold, Titan, Mithril, Status, Obsidian. Native Vollspiel-, mobile und Pixi-GPU-Abnahme ausdrücklich **offen**.

## Abgrenzung
1. Supplementregister: erneute PR-Suche nach Supplement ohne Treffer. Vollständiges Supplementarchiv weiterhin nicht belegt; neue IDs bleiben gesperrt.
2. Waffenfamilien: technische Passung nun für alle vier Familien, endgültiges höherwertiges Artwork bei Axt/Speer/Hammer offen. Die Proofgrafik zeigt bewusst die vorhandenen einfachen Atlanten, nicht den gewünschten endgültigen Fantasy-Stil.
3. Shader: Schwerter V37 bleiben; allgemeiner Fantasy-Materialshader für weitere Familien und Bruchoverlay offen.
4. Juwelier/Runen: bestehende Zuständigkeiten und Kenntnisse unverändert.
5. Werte: vorhandene Statliste/Qualitätsgrenzen, Titan- und Mithril-Regeln nun als getestete Schnittstellen; UI- und native Kampfwerte noch abzunehmen.
6. Kampf: zwei konkrete native Anschlüsse vorbereitet, nicht live. Noch offen: native Cast-ID, tatsächliche verbleibende Magieschäden, persistenter Manaspeicher, Ausführung/Abbruch von Spezialattacken, Statusanzeige, Gegner-Mana-/Heil-/Regenerationspfade, autoritative Waffenhaltbarkeit und Austausch einer gebrochenen Klinge. Keine geratenen Felder. Weitere Passiven aus Materialkatalog offen.
7. Minispiele: V37 unverändert; dynamischer Holzabtrag und Wickelspannung bleiben offen.
8. Welt: V37-Stand, Integration nicht live.
9. Tests: lokale Tests grün. Vollständige Spieltests folgen auf einen separaten Integrations-Branch nach Zustimmung.
10. Backup: V38-Patch enthält Code, Beweisdaten, Aufbaurender, Testprotokoll und Roadmap. V35–V37 bleiben unabhängig rekonstruierbar.

## Nächster konkreter Schritt
- Native Spellcraft-/NPC-/Haltbarkeitsfunktionen einschließlich eindeutiger Zauberinstanz und Status-Lebenszyklus prüfen; betroffene Hooks strikt nach tatsächlicher Schadensreduktion/Fähigkeitsprüfung.
- Vollständige Materialregistrierung erst nach verifiziertem Supplement-Inventar.
- Bei neuen hochwertigen Rastern dieselben Joint-Metadaten aktualisieren; keine Form-IDs ändern.
# Valcrest Schmiede V39 – Haltbarkeit, Kampf und Ersatzteile
Datum: 02.01.2027. Differenzpatch auf V35 + V36 + V37 + V38. Nur Backup, nicht mergen.

## Implementiert
- **Mithril:** Explizit ausgestellter, an konkrete Kampfinstanz gebundener Einmal-Token an der bestätigten NPC-Zauber-Schadensstelle `npcZauber`. Absorption erst nach nativen Widerständen, Schilden, Formen und RC11-Reduktion unmittelbar vor HP-Abzug. 25 % Wahrscheinlichkeit, 20 % verbleibender Schaden (abgerundet für ganzzahlige LP), speichert die Hälfte der absorbierten Menge (abgerundet, Qualitätsschwellen 5/10 Mana). Nur ein ausgerüsteter geeigneter Gegenstand je Token; keine Regenerations-, Wetter- oder normalen Angriffsereignisse. Nullzone unterdrückt Magie. Manaspeicher in forgeRuntime am Gegenstand, keine kostenlose Erhöhung von Heldenmana.
- **Nullstahl:** bestätigte manuelle Waffentreffer auf überlebende Gegner, Q75 entzieht bis zu 2 native NPC-Mana; Q95 15 % für magische Wunde. Absolute Rundengrenze (zwei Runden einschließlich Auftragsrunde), Refresh statt Stapelung, `npcManaKosten` für Prüfung und Bezahlung gemeinsam ×1,5 aufgerundet. Kein doppelter Proc durch Echo-Folgeattacken. Kampfprotokoll und gespeicherter Status; noch kein eigenes HUD-Symbol.
- **Titan:** tatsächliche Technik Ausfallschritt (Schadensmultiplikator) und Meisterduellant-Konter (Trefferprobe +2 bei Q98, Schaden +10 % ab Q90; nicht auf separate Juwel-/Echo-Treffer). Weitere Manöver sowie Bewegungsanforderung, Ausdauer offen.
- **Haltbarkeit:** vorhandenes it.dur (fehlend = 100 %) bleibt alleinige Nutzbarkeit. Relative Abnutzung mit Restbruchteil im forgeRuntime, Stärke anhand Fertigungsqualität; native Reparatur kann normale Schmiedewaffen einbinden. Standard-Verschleißrate im Installer 0, bis Balancing genehmigt; keine unautorisierte neue globale Rate. Bei explizit gewählter Rate kann ein bis 0 verschlissener Schlag abbrechen und die Aktion zählen. Alte Items unverändert.
- **Obsidian:** einmal je ausgewerteten manuellen Angriff (auch Fehlschlag). Bei ≤25/15/5 % Haltbarkeit 5/15/30 % Bruchrisiko; bei Bruch je 50 % Chance auf 1W4 physischen Splitterschaden an Held und jedem lebenden Gegner im Abstand ≤1. Schaden via bestehende Funktionen, keine separate HP-Berechnung. Klinge gebrochen, dur=0, Aktion beendet. Native Schmiedereparatur und Rekonstruktions-Auswahl schließen Bruch aus.
- **Ersatzklinge:** native Transaktion replaceBlade (uid + fertige Teil-ID + Run/Revision). Nur gebrochene Obsidianklinge eines Schwertes und fertiges passendes Teil. Verbraucht ein Teil statt neuem Erz, keine neue Waffen-UID, behält andere Bauteile/Griffwicklung/Fassungen/Juwelen/Ornamente; Klingenrunen, -fusionen und -ornament gehen verloren, keine Rückerstattung. Neu berechnete Waffenwerte, neue Klinge setzt aggregierte native Haltbarkeit auf 100 (Einzelteilverschleiß noch nicht entwickelt). Kein neues Minispiel für Montage. Dekorieren einer gebrochenen Klinge blockiert. Native view liefert brokenBlades und Ersatzteil-IDs; eigenständige Touch-Maske noch offen. Native Statlisten zeigen Bruch und aktuelle Haltbarkeit.
- **Host-Port:** 14 neue eindeutige Anker über fünf native Dateien, plus V38 (fünf Anker in zwei Dateien). Alle sechs finalen Quelltexte syntaxgeprüft, Original-SHAs im Audit. Änderungen nur als Installer und fail-closed Patchplan; kein Native-Build installiert. Expliziter Feature-Gate, V38 bleibt Voraussetzung. Tests im lokalen Kit, kein laufendes Valcrest.

## Nächste Schritte in der Master-Roadmap
1. Supplement-/Corhaden-Register zuverlässig identifizieren; keine neuen IDs erfinden.
2. Finale Axt-, Speer-, Hammer-Renderatlanten und Spezialschliffe fortsetzen.
3. Bruchoverlay (abgebrochene Klinge) und Touch-Ersatzbank mit Statvergleich ergänzen.
4. Bestehende native Spellcraft-Lehr-, Runen- und Juwelierschnittstellen erneut prüfen.
5. Manaspeicher-Entladung/Zaubern, Qualitätseinfluss und native Waffenstatliste erweitern.
6. Weitere tatsächlich belegte Zauber-/Konterpfade; Bann-/Heil-/Regenerations-Status; UI-Symbole; Serverseitige Persistenz- und Exploit-Prüfung. Verschleißrate ausbalancieren.
7. Holzformgebung und Wickelspannung; später gemeinsamer End-to-End-Handwerksdurchlauf.
8. Schmieden-/Händler-Szenen in Story-Fenster, Ortsgates, Touch.
9. Vollständige Spiel-, Persistenz-, Browser-, mobile und Pixi-GPU-Tests auf separatem Integrationszweig.
10. ZIP und Master-Roadmap im bestehenden Draft sichern; kein Merge/Deploy.



# Valcrest Schmiede V40 – Ersatzbank, Bruchdarstellung und verifizierte Register
02.01.2027 · Backup-Kandidat · V35 + V36 + V37 + V38 + V39 vorausgesetzt.
Keine produktive Datei geändert, keine Installation, kein Merge/Deploy.

## Rekonstruktion und Prüfungen
- V35 45.544.474 B SHA256 abb422b7106a9a35187ad749014eaa039d93bfa6e73d1280e3702b1e6ce8c6fd.
- V36 14.733.848 B SHA256 947d195bae449e2cee858b6cd1aec04965f532c06fe8d164e3b0f727350bd629.
- V37 17.695.646 B SHA256 21333974e4be57ae783d8d63866f78ab006e64f5d4c455fd8c771c568f7c5a07.
- V38 SHA256 d3aade3e2529a52af0644a461de60fcbd6384e73c5769135c3c98357e7279693.
- V39 SHA256 6540787b3170f251f8f9bbdb0d358d667e3cac79edd02c4b2a07e3defba09744 (neu aus unverändertem Git-Blob ermittelt).
- Alle ZIP-CRCs geprüft. V39 vor Änderung vollständiges npm test grün; V40 ebenso. Direct-HTML bei Restore mit npm run build:decoration-direct neu erzeugen.

## Zehn Punkte (Stand V40)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Aktuelles main unverändert bei 9182e916…; vollständiger Git-Baum 6273 Einträge, untrunkiert. 30 tatsächliche MATS-IDs unverändert, 108 RC11-Items + historisches RC2-Zusatzregister; 16 GEMS / 12 RUNES / 203 Nexus / 144 Fusionsprofile abgeglichen. Separate Corhaden-/Supplement-Archive nicht nachgewiesen; keine Neuregistrierung, keine erfundenen Quellen/Preise. |
| 2 Waffenformen | V35–39 Geometrien und IDs beibehalten; hochwertige Axt-/Speer-/Hammer-Raster, Spezialschliffe weiter offen. |
| 3 Renderer | Neue reproduzierbare Bruchmaske als jagged stump über je individuellem V37-Anschluss, Canvas-V36, Legacy-Canvas und vorbereiteter Pixi-Graphics-Maskenpfad. Unterdrückt Klingendekoration und Emission, belässt restliche Bauteile. 12 echte Rasterprüfungen, Preview-PNG. Pixi-GPU nicht verifiziert. |
| 4 Juwelier / Runenschreiber | Reale GEMS/GEMT, RUNES, native gemIn/gemOut, profLv, Nexus und Spellcraft-Personalregister erneut gelesen. Native bekannte permanente Nexus-Fusion verlangt zusätzlich live-flag true; experimentelle und nicht ausübbar gelistete Records ausgeschlossen. Zwei fail-closed Quelltextanker blockieren alte gemIn/out bei geschmiedeten Instanzen bis Decoration-Tx/Bank eingebunden sind. Kein Patch installiert. |
| 5 Montage/Stats | Host view liefert zulässige Ersatzteile plus Vorher-/Nachher-Instanz aus genau demselben replacement()-Plan wie Commit; berücksichtigt echte Stufe, Station, Register, Job. Touch-/Tastatur-Ersatzbank mit Vorher/Nachher, aktuellen und bauteilbezogenen Haltbarkeitswerten und Materialschaden; keine freie Werteingabe. |
| 6 Kampf/Status | V38/39-Anker gemeinsam mit V35 und V40 auf aktuellen Originalquellen angewendet und sechs endgültige JS-Dateien syntaxgeprüft, nicht installiert. V39 Verschleißrate bleibt 0; Mana-Entladung/Heilung/Status-HUD/weitere Hooks und Server-Exploit-QA bleiben offen. |
| 7 Minispiele | Dynamischer sichtbarer Holzabtrag bei tatsächlich erreichten V37-Konturcheckpoints, zwei Richtungen, Zugmesser als Rendering-Placeholder; 24 Profil-/Durchgangsfälle. Kein neuer Score und kein neues Montagespiel. Keine echte Griffrotation oder Wickelspannungsprüfung. |
| 8 Welt | Native PROF.Schmied in Gildenring/Kronhügel, profHere inklusive Heimwerkbank und storyView verifiziert. Bestehende 3 Szenen/Hotspots unverändert. Keine Story-Installation oder neue Weltgates. |
| 9 Tests | Vollständige lokale Suite grün, echte NAPI-Rasterproofs, native-shaped Tx mit Preview/Commit-Parität, falscher Ort, stale revision, Retry, Teile-/Rohstofferhalt. Browser-Test erstellt; Laufzeit fehlt tatsächlich (/usr/lib/chromium/chromium fehlt trotz Wrapper). Pixi-GPU, echte iPad-/Android-/Valcrest-/Save-Tests offen. |
| 10 Backup | V40 als Differenzpatch samt Tests/Proofs/Audit/Startanleitung neben unveränderter V35–39-Kette; Master-Roadmap fortgeschrieben. Nur Backup-Draft. |

## Fachliche Grenzen / selbst festgelegt (bitte prüfen)
- Bruchkontur ist rein optischer, deterministischer Vorschlag; kein neues Schadensmodell. Reparatur bewahrt V39-Regeln inkl. 100% wiederhergestellter aggregierter Haltbarkeit. Item-UID und andere Bauteile bleiben erhalten. Klingenrunen/Fusion/Ornament entfallen.
- Holzabtrag ist sichtbar, rein prozedurales Platzhalter-Rendering via Canvas; keine neue Bewertung und keine unabhängigen Rohstoffverluste. Finales Kunstasset und Wickelspannung später.
- Gesperrte native Gem-Aktionen im Patchplan sind bewusst nur ein Sicherheitsnetz: kein automatisches Umleiten, keine Änderung von Juwelier-Fertigung, native GEMS/GEMT/gemMerge oder normale Waffen. Native tatsächliche Banknavigation und Entnahme noch ausstehend.
- Verifiziert: 3 V35 + 5 V38 + 14 V39 + 2 V40 Quelltextanker; die 6 betroffenen Dateien parsebar. Native ausführbare Integration auf separatem Zweig nur nach Autor-Freigabe.
- Ersatzbank läuft mit expliziter lokaler Host-Fixture, nicht im echten Valcrest. Kein Save-Schema geändert.
- Separate neue Materialregister-/Supplement-Quellen müssen als konkrete Pfade/Dateien vorliegen, sonst bleibt supplementsVerified:false. Bereits bestehende V36 Rezept-/Material-IDs und Werte nicht verändert.

## Ausführung
- npm test (inkl. forge-v40-test.mjs; Rasterproofs unter previews/)
- python3 -m http.server 8000, /forge-v40-demo.html nur lokale Übung
- CHROMIUM_PATH=/pfad/zur/echten/chromium npm run test:v40-browser
- node forge-v40-main-audit.mjs /pfad/zum/verifizierten/main (nur lesen und Quelltextplanung im Speicher)


# Valcrest Schmiede V41 – Wicklung, Fusionsgravur und magische Waffenlayer
02.01.2027 · Backup-Kandidat · V35 + V36 + V37 + V38 + V39 + V40 vorausgesetzt.
Referenz main: 9182e916fa5ec6d78e25408d504839cf3f8e3c4d; vorheriger Draft-Head: 05c7f9f41d06967200d30c6475f242f15df885a3.
V40 ZIP SHA256 244262728340c2d13eb71bdd73819e33c7ec4578b5a81cd992e1ad7e2aed5f90.

## Spielmechanik und Recherche
- Kontinuierliche Wicklung: Zug über 25/33 Checkpoints, 6/8 Umdrehungen je Stil; Zeit, Spannung, Rücklauf und überhastete Bewegungen beeinflussen die Qualität. Reale Griff-/Materiallos-IDs binden die Herausforderung. Eine erfolgreiche optionale Vorarbeit vor der weiterhin spielarmen Montage; kein Montage-Minispiel. Erst die atomare Montage verbraucht eine Einheit des gewählten Materials. Keine neuen Werteboni.
- Fusionsgravur: drei Resonanzabschnitte, Frequenz und zyklische Phase einstellen, über rangabhängige Zeit halten. Beide Wellen sind sichtbar, Abweichung und Fortschritt direkt lesbar. Keine Übernahme konkreter kommerzieller Spielregeln. 144 bestehende Profile, 4 gelernte Ränge, native permanente nicht-experimentelle Ownership und Runentitan obligatorisch; qualitäts-/rangabhängiger vorhandener Deckel unverändert. Tinte und Bindungsessenz nach bestehendem Plan; keine neuen Zauber oder Kosten.
- Inspiration: OpenStax College Physics, Superposition and Interference (https://openstax.org/books/college-physics-ap-courses/pages/16-10-superposition-and-interference), Überlagerung, Phase und Schwebung; Vancouver Film School, Game Mechanics (https://vfs.edu/resources/games/game-mechanics?tpdq6d=), verständliche Aktion/Rückmeldung. Eigenständiges Fantasy-Handwerk.
- Werkbank-Farbwahl (Messing, warmes Holz, Goldsignal, Türkis) und Runenbrett aus vorhandenen V28/V31-Szenen; V37-Griff, V36-Wickelraster, Materialatlas Holz verwendet. Holzformgebung zeigt bestehenden Abtrag mit tatsächlicher Materialtextur, zwei Richtungen unverändert.
- Animation: V35-Atlanten für Axt/Speer/Hammer samt V38-Anschlüssen, material- und edelsteinbasierte Emission auf Bauteilmaske, horizontaler Kopf/vertikale Spitze oder Schaft, farbliche Affinitäten, Partikel, Runenpuls. Nullzone und Haltbarkeit 0 unterdrücken Emission, reducedMotion hält Frame fest. V36/37-Schwertdarstellung weiterverwendet. PixiJS v8 Adapter mit tick/dispose; keine neue Kampfkalkulation.

## Zehn Punkte (Stand V41)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vor V41 unveränderter main-Base und V40-Registeraudit geprüft. 30 tatsächliche MATS-IDs; 16 GEMS / 12 RUNES / 203 Nexus / 144 Fusionsprofile. Keine neuen IDs, keine Preis-/Wirkungsänderung. Separate Supplementdateien nicht nachgewiesen. |
| 2 Waffenformen | Vorhandene V35-Langfamilienformen und V38-Verbindungen beibehalten; hochwertige neu gezeichnete Kopfvarianten bleiben offen. |
| 3 Renderer | Gemeinsamer V41-Canvas-Renderer und Pixi-v8-Adapter für alle vier Familien. 12 reale Rasterkombinationen incl. deaktivierter Emission/Bewegungsprüfung. Finale Kunst und GPU-Geräteprüfung offen. |
| 4 Juwelier / Runenschreiber | Fusionsgravur mit 144 echten Profilen und nativer Ownership; getrenntes Werkbank-Übungsmodul. Bestehende Berufsgrenzen, Abzüge, Gem-Schutz bleiben. Keine Juwelenerzeugung oder Fusionserlernung durch Schmied. |
| 5 Montage/Stats | Optionale Schwertwicklung fordert vollständige Spur; tatsächlich gefertigter Griff und reales Los. Bestehende Montage ohne Spiel und ohne neue Werteboni, Ersatzbank unverändert. |
| 6 Kampf/Status | Keine neuen mechanischen Effekte; V39/V40 native Referenzen und Guards unverändert. Weitere Hook-/Server-/Statusprüfung offen. |
| 7 Minispiele | V41 Wicklung und Fusionsgravur implementiert. V40 Holzformgebung mit Textur verbessert. Vorhandene Guss-, Hitze-, Abkühl-, Hammer-, Bindungs-, Polier-, Runen-, Fassung-, Ornament- und Juwelierspiele bleiben. Finale Bedienungs-/Designabnahme aller Spiele auf echtem Gerät offen. |
| 8 Welt | Native Szenen, stationäre Gates und Berufe beibehalten. Fusion lokal über Verzierungswerkbank bzw. offline Hub; tatsächliche Weltintegration noch nicht installiert. |
| 9 Tests | Vollständiges npm test inkl. V41 (8 Wickelarten, 576 Rang-/Profilfälle, 12 Rasterkompositionen; negative Spuren, Nullzone, Haltbarkeit, reduced motion und Alpha) grün. Browser-Binärdatei fehlt, mobile Geräte und tatsächliche Spielintegration nicht getestet. |
| 10 Backup | V41 Differenzpatch mit Quellcode, Roadmap, Rasterproofs und vollständigem Testprotokoll. Kein Merge, kein Deploy, keine main-Änderung. |

## Hinweise zur Abnahme
- Neue Spiele sind technische, lokal verwendbare Implementierungen; Timing, Qualitätskurve und Toleranz sind selbst gewählte erste Balancingwerte, noch nicht von Autor/Testspielern freigegeben.
- Die Fusionsdemo nutzt ein explizites Übungsprofil, keine Freischaltung im tatsächlichen Spiel. Production-Plan überprüft die native Ownership; natives UI, Server-Verifikation und Replay-Schutz im echten Spiel sind noch einzubinden bzw. zu prüfen. Lokales Replay ersetzt keine serverseitige Anti-Cheat-Autorität.
- Kein neues finales Kunstasset; bestehende Raster und prozedurale Effekte verwendet. Statische Prüfbilder belegen gerenderte Frames, nicht die tatsächliche GPU-Laufzeit. Schwertwicklung zeigt Bandfortschritt und optisches Rotationslicht, kein physikalisches 3D-Modell.
- Separates Fusionsmodul: python3 -m http.server 8000, /forge-v41-fusion.html. Wicklung: /forge-demo.html, Montagebank, Übungsbestand, Heftwicklung → fertigen. Alle Übungen lokal, ohne Valcrest-Save.
- npm test; npm run build:preview erzeugt spieltest-v41.html; npm run build:decoration-direct erzeugt bestehenden Direct-Prototyp neu. Die Direct-Datei enthält keine eigenständige Fusionsseite, diese ist über lokale HTTP-Vorschau bzw. Offline-Hub erreichbar.
- previews/v41-minigames-proof.webp und previews/v41-magic-proof.png basieren auf den echten V41-Canvas-Funktionen. PNG der Minispiele lässt sich mit node forge-v41-test.mjs neu erzeugen.


# Valcrest Schmiede V42 – Native clientseitige Anbindung
02.01.2027 · Backup-Kandidat · V35–V41 vorausgesetzt. Main-Referenz 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head 00ffb9c825efc00a81bd87782ed63c480d6555c2.
V41 ZIP SHA-256 7c4df4e93dcfbf82adbe334988a93604e2c0d59e1bfbac1efb3a90d7499627a3.

## Architekturentscheidung des Autors
Ausschließlich existierende Valcrest-Webapp / JavaScript / lokale Transaktionen. **Kein zusätzlicher Gameserver, kein neues Speichersystem, keine externe API für die Schmiede.** Serverseitiger Manipulationsschutz ist aus der Roadmap entfernt. Ein clientseitiger Spielstand bleibt grundsätzlich vom Spieler manipulierbar; V42 schützt vor versehentlichen Doppelbuchungen, konkurrierenden/alten Ansichten und ungültigen Operationen über die bestehende native tx-Schnittstelle. Keine absolute Cheat-Sicherheit behaupten.

## V42 tatsächlich implementiert
- Gemeinsame native Ports: S.hero.mats als einzige Mengenquelle, S.inv.items als einzige Itemquelle, vorhandene tx/save/autoPlace/makeItem/advMin/profXP/rollD20. Echte UID, vorhandene Schema-/Revision-/Run-ID, natives Ledger-Retry/Rollback. Forge-Metadaten innerhalb S.forge/it.forge, keine zusätzliche Speicherung. Lokale Simulatorergebnisse für Hitze/Kühlung/Handarbeit werden begrenzt und im bestehenden Produktionsplan ausgewertet; frühere Hosts ohne Opt-in behalten Verhalten.
- Vorhandene Schmiede-/Verzierungs-/Fusionsansichten mit nativer Betriebsart (same-origin Frame innerhalb des normalen Handwerk-Tabs), keine Übungsbestände, kein künstliches Auffüllen, keine gefälschten Buch-/Rangfreischaltungen; native Metallverarbeitung, manuelle Teilfertigung, W20-Nachfertigung, optionale Wicklung, direkte Montage, Klingenersatz. Status zeigt nicht registrierte Stoffe. Bestand neu laden und laufenden Job fortsetzen.
- Fassungen/Ornamente, Einsetzen/Entnahme fertiger Juwelen beim Schmied, Gravuren/Fusion beim Runenschreiber am echten Berufs-Ort (inkl. vorhandener Heimwerkbank-Regel). Juwelier bleibt für Erzeugung/Schliff zuständig. Gem-In/-Out von geschmiedeten Instanzen wird zur Werkbank geleitet, normale Items unverändert; gemFx-Transformation aus V14 verwendet die echte native Funktion. Fusion verlangt tatsächlichen permanenten bekannten Effekt und echten Runentitan. Kein neuer Zauber, keine Kampfregel erfunden.
- Native Buchschnittstelle: optional explizit genehmigte Zuordnung von forge.metallurgy.* zu realem S.libRead-Buch; Abgleich über native tx. Runenzeichen per genehmigter Buchzuordnung, native Runenschreiberstufe bis 5. Quellenlisten nicht eigenmächtig befüllt. Spezialstationen explizit freizugeben.
- Gemeinsamer V41-Canvas-Renderer in nativer Gegenstandsdetailkarte; sichtbare Canvas-Instanz per echter UID, Zeitparameter, Nullzone und reduced motion; statisches Originalbild bei nicht ladbarer Grafik. PixiJS-Adapter beibehalten, kein unautorisierter Enginewechsel.
- Installer und Quelltextplan mit überprüften Git-Blob-SHAs; 7 native JS-Dateien und index.html in einem neu erzeugten Overlay. V35-/V38-/V39-Hooks und V14-Qualitätsskalierung gemeinsam; unveränderte Legacy-Items. Stage wird **deaktiviert** erzeugt, kein Kopieren auf main, kein Deployment.
- Reproduzierbarer Test mit originalem nativen tx/dig-Quelltext in VM; simulierte übrige Runtime-Ports. Vier Bauteile aus Fixture-Bestand, reale Iteminstanz, Fassung, Rang-IV-Fusion, Zeit, Verbrauch, Orts-/Berufsgrenze, Revision/Retry, Save-JSON-Roundtrip und acht Quellenänderungen geprüft. Nativer DOM-Handler-Test bestätigt außerdem: keine Übungsbestandsinjektion, echter manueller Griff mit nativem Abbuchen/Speichern. Grafischer Beleg aus beiden tatsächlich erzeugten/testweise dekorierten Iteminstanzen (previews/v42-native-inventory-proof.png).

## Zehn Punkte (Stand V42)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vor Implementierung V40-Registeraudit und unveränderte main-Base überprüft. 30 tatsächliche MATS-IDs; 25 geplante Metalle plus Rohreagenzien sind noch nicht als vollständiges natives Register belegt. Keine erfundenen Preise, IDs oder Quellen. Fehlende Einträge bleiben gesperrt. |
| 2 Waffenformen | V35–41 unverändert; hochwertige neue Kopfvarianten bleiben offen. |
| 3 Renderer | V41 dynamische Waffenprojektion in nativer Gegenstandsdetailkarte, alle Familien; GPU-/Browser-/mobile Abnahme offen. |
| 4 Juwelier/Runenschreiber | Reale native Rollen-/Ortsprüfung, gemFx, Werkbankzugriff, echtes Inventar und Fusionseigentum. Buch-/Lehrzuordnung benötigt noch bestätigte Inhalte. |
| 5 Montage/Stats | Native UI/Host-Port für manuelle Teile, Würfelprobe, Wicklung, Montage, Ersatz, Materialreservierung und Werte; native save/tx genutzt. |
| 6 Kampf/Status | V35/V38/V39-Hooks gemeinsam im Overlay; Verschleißrate bleibt 0. Vollständiger echter Kampfspieltest und nicht implementierte Status-/Mana-Hooks weiter offen. |
| 7 Minispiele | V41 Werkbankspiele in nativer Betriebsart, kein isolierter Übungsbestand. Meisterfassung/Resonanzspiel weiterhin separat, nicht mit nativer Fassungsqualität verknüpft. Finale Eingabe-/Balancingabnahme offen. |
| 8 Welt | Native Handwerk-Tab und Orts-/Heimwerkbank-Gate; Werkbank als Unteransicht. Story-Hotspots, Spezialstationen, Händler/Loot/Orders nicht vollständig angebunden. |
| 9 Tests | Vollständige lokale Suite, zusätzliche V42 native tx/dig-VM, Rasterproof und 8 überprüfte Quelltextänderungen. Kein vollständiger Browserlauf des echten Valcrest, keine Geräte-/PWA-/Save-Regression auf realen Spielständen. |
| 10 Backup | V42 Differenzpaket, Native-Source-Patch, Installer, Stage-Script, Tests, Grafik, Roadmap. Nur bestehender Draft. |

## Staging und offene Blocker
- Rebuild V35–V42. Aus Kit: `npm test`; `npm run stage:v42 -- /pfad/zum/verifizierten/Valcrest /pfad/zu/neuem/overlay`. Stage überprüft alle auditierte JS-/Index-Blob-SHAs, erzeugt nur neue Zielordner und kopiert Assets. V42_NATIVE_SOURCE.patch enthält die acht nativen Quelltextdifferenzen, alternativ zum Generator für Review; nicht doppelt anwenden.
- Overlay auf eine **separate vollständige Kopie** von main 9182e916 anwenden, niemals auf main/live. Konfiguration in data/forge-v42/forge-v42-config.js standardmäßig enabled:false.
- Für einen vollständigen Spieltest: genehmigte Registry-Einträge einschließlich economy/loot und materialMapping (nur eindeutige registrierte IDs); genehmigte knowledgeBooks und runeBooks als echte Buch-IDs, optional station/verifyKnowledge für echte Lehrer-/Stationsereignisse. Keine Ersetzung von Metall durch Erz, kein automatisches Erstellen fehlender Materialien. Native Werkbank meldet fehlende Materialregister. Ohne Freigaben sind viele Metallrezepte nicht verfügbar.
- V42 arbeitet ohne neuen Gameserver; die vorhandene Webapp muss lediglich ihre statischen Module/Assets wie sonst ausliefern. Same-origin Frame ist eine bewusst gewählte Integration der vorhandenen Grafikszenen ohne erneute Kopie der Minigame-Views. Nicht endgültig auf Mobilbedienung abgenommen.
- Native vollständige Laufzeit-/PWA-Tests, tatsächliche Material-/Buch-/Lehrer-/Händler-/Lootregister und endgültige Kampf/Resonanz/Storyintegration bleiben offen. Kein Anspruch auf vollständige Live-Reife. Kein echtes Spielsave verändert.


# Valcrest Schmiede V43 – Aquarell-Wolken im Geschichtenmodul
02.01.2027 · Backup-Kandidat · V35–V42 vorausgesetzt. Main-Referenz 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head 4814f8dbc496a0a0b59a6348f181cea573033324.
V42 ZIP SHA-256 67ac015a53be08d1526ddd145f07c055c5b19a5d9849f6fbc97628c49893d947.

## Autorenauftrag / grafische Entscheidung
Weltanbindung vor Wirtschaft, Lehrbüchern und Kampf-Hooks. Schmieden als wolkenförmig ausgefiederte, blumige Aquarellfelder direkt im Geschichtsmodul. Interpretiert als klickbare transparente Vignetten, nicht als neues Menü oder rechteckige Kacheln. Drei neu erzeugte Motive basieren auf den vorhandenen V18-Werkstattbildern: handgemalter Aquarell-/Tusche-Stil, warme Naturfarben, organische Pergamentränder, dezente Wildblumen. Atlas 2172 × 724 px (3 × 724 × 724), mit echtem Alphakanal; WebP-Format für clientseitige Webapp. Der Atlas wird ohne Streckung oder neue Hotspot-Vermessung als Vignette verwendet. Bestehende hochauflösende 1672 × 941 Werkstattbilder und 3/4/5 kalibrierte Arbeitsplätze bleiben unverändert.

## Native Szenenintegration
- Native storyView() rendert das ortsabhängige Feld nach dem Geschichtslog, vor Aktionen, nur in erlaubtem Weltzustand. Die Wolke wird nicht als Log-Eintrag, DM-Text oder neuer Save gespeichert.
- Gosse: einfache Gassenschmiede. Steinbezirk und Kronhügel: Handwerkerschmiede. Gildenring: Meisterschmiede. Die sichtbaren Orte übernehmen V17/V18; Berufsrechte werden davon getrennt. Auch ohne Berufsrecht kann der Spieler die Szene ansehen, aber keine Arbeit beginnen.
- Klick öffnet das bestehende detailreiche Werkstattbild mit Esse, Amboss und Montagebank; je Stufe zusätzlich Verzierungs- und Runenwerkbank. Die Touch-/Tastatur-Hotspots und zugängliche Liste sind gleichwertig. Bei Bildfehler bleibt die Liste erreichbar.
- Arbeitsplätze öffnen die entsprechende native V42-Unteransicht (Schmelzen, Teilfertigung, Montage/Klingenersatz, Verzierungen, Runen/Fusion). Aktive Jobs dürfen nur am zuständigen Platz fortgeführt werden. Rückkehr per nativer Tab-Historie, Story-Szene und Scrollposition; keine neu erfundene Navigation/Speicherung.
- Jeder Klick prüft Run-ID, Ort, Revision und Weltzustand; während der Arbeit Scope anhand Run-ID/Ort/Beruf und tatsächlich erlaubter Operation. Keine Umgehung durch andere Werkbank-Buttons. V42-Host-Transaktionen bleiben einzige Mengen-/Item-Autorität.
- Native PROF-Schmied (Gildenring/Kronhügel, ggf. bestehende Heimwerkbank) und PROF-Runenschreiber (Arkanum/Messing, ggf. Heimwerkbank) absichtlich **nicht** eigenmächtig erweitert. Die Gosse-/Steinbezirk-Vignetten und Meister-Runenbank sind als Orte sichtbar, aber können noch freizugebende Berufsort- bzw. Stationsrechte erfordern. Keine neuen IDs, Handwerksrechte, Ressourcen, Preise oder Zauber.
- Kein Gameserver, kein neues Save-System. Native Story-Schnittstelle und V42-Installationsgenerator in einem Overlay auf überprüftem main erweitert; weiterhin deaktiviert erzeugt. V43_NATIVE_SOURCE.patch ersetzt den kumulativen V42-Source-Patch beim Staging (nicht beide direkt anwenden).

## Zehn Punkte (Stand V43)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vor V43 unveränderte main-Base und bestehende V40/V42-Audits bestätigt. Fehlende Supplement-/Materialregister weiterhin Freigabeblocker; keine Änderungen. |
| 2 Waffenformen | Alle vorhandenen V35–42-Formen und Kunstassets unverändert. |
| 3 Renderer | Drei neue echte Aquarell-Wolken mit transparenter Kante; V41 Waffenlayer und V42 Inventar-Canvas unverändert. |
| 4 Juwelier / Runenschreiber | Werkbank-Hotspots folgen unveränderten Berufs-/Ortsrechten. Runen-/Fusionsansicht gemeinsam im Meisterplatz, falls freigegeben. |
| 5 Montage/Stats | Zuständige Bank öffnet native Teil-, Schmelz-, Montage-/Ersatzansicht. Scope prüft Operation, laufende Jobs und Weltzustand. |
| 6 Kampf/Status | Keine neuen mechanischen Änderungen, bisherige V42-Hooks unverändert. |
| 7 Minispiele | Bestehende V42 native Modi bleiben, passend zum ausgewählten Werkplatz geöffnet. |
| 8 Welt | **V43 Schwerpunkt**: native Story-Wolke, Werkstattbild mit echten Hotspots, Berufsprüfung, Rückkehr zur Story. Händler-/Loot-/Lehrbuch-/Auftragsintegration als nächste Schritte. |
| 9 Tests | Vollständiges npm test inkl. V43; 4 Ortsvarianten, 3 echte Atlas-Zellen inkl. Alpha, 3/4/5 bestehende Hotspots, Berufs-/Ort-/Revision-/Run-/Job-Scope, Rückkehr und blockierte Weltzustände. Visuelle Rasterprüfung auf dunklem Story-Hintergrund. Acht native Quellen verifiziert und syntaxgeprüft. Echter vollständiger Browser-/Mobilgeräte-/PWA-Test offen. |
| 10 Backup | V43 Differenzpaket mit Aquarellatlas, Proof, Story-Code, Quelltextplan, Tests und Roadmap. Nur bestehender Draft. |

## Staging
V35 bis V43 in richtiger Reihenfolge rekonstruieren. `npm test`; `npm run stage:v42 -- /pfad/zum/verifizierten/Valcrest /neuer/overlay-ordner` (historischer Scriptname; erzeugt V43). Auf separate vollständige Kopie des referenzierten main anwenden, niemals auf main/live. Konfiguration bleibt enabled:false. Kein echter Spielstand geändert. Native Story-Aktivierung und reale Geräteabnahme erst nach Freigabe. 
# Valcrest Schmiede V44 – Native Werkstattdienste und Wissensabgleich
02.01.2027 · Backup-Kandidat · V35–V43 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head dade1b86b1a613cc5d68c491f60270d677fcd446.

## Native Werkstattdienste
- V43-Wolke und alle Werkstattgrafiken unverändert. Unter den geöffneten Werkstätten erscheinen verfügbare native Dienste: Händler/Materialien (native vcTradeOpen und shopModal mit üblichen Filtern), Kundenaufträge (native unl('werkstatt') und ordersCard), Sammeln (native GATHER-Freigabe, Handwerk-Tab und vorhandene Sammelaktion), entdeckte Bücher der Gilden-Handwerk-Reihe (native libSeen/libRead, LIB_BOOKS und libAllowed/libOpen).
- Die Werkstatt öffnet diese bestehenden Funktionen, sie erzeugt keine separaten Händlerbestände, Preise, Aufträge, Beute, Lesebelohnungen oder Transaktionen. Keine automatische Auftragsabgabe, kein Sammeln ohne zweite Nutzeraktion. Native Tab-Historie für Rückkehr. Die alten Menüs bleiben nutzbar.
- Sichtbarkeit und Klick-Freigabe werden separat bei jedem Zugriff neu berechnet. Run, Ort, Revision, Spielzustand und freie Werkstatt-Scope müssen passen. Keine Öffnung unentdeckter Bücher, keine Sonderausgabe, keine Freischaltung per URL oder Wunsch-ID.
- Native Klassen und responsive Schaltflächen (44px Mindesthöhe) im Stil der V43-Szene. Kein neues Bild notwendig; bestehende Aquarellmotive bleiben erhalten.
- Aktueller main: kanonisches Zusatzregister / Items_Aktuell und die sechs bestehenden Gilden-Handwerk-Bände geprüft. IV: Halle der Meisterstücke, V: Karawanenhof, VI: Halle der Berufsausbildung. Bestehende Bände sind weiterhin Kontext, keine neuen Rezeptfreischalter.
- Die 16 vorhandenen Raffinationsvorschläge sind mit bereits vorgeschlagenen Wissens- und Buchquellen in forge-v44-knowledge-draft.json zusammengeführt. Keine neuen Rezepte/Mengen, keine Vergabe und keine Registrierung; die noch unbestätigten Materialien / speziellen Stationen bleiben Freigabeblocker. Separate Supplements nicht als eigenständige Quelle bestätigt.
- V44 ist bewusst keine Freigabe der alten nativen Auftragsabgabe: deren Auswahl nach Item-Definition ist nicht auf konkrete Schmiedequalität beschränkt. Keine neuen Aufträge mit Qualitäts- oder Materialpflicht, bis die tatsächlichen Auftragsregeln erweitert und getestet sind.

## Zehn Punkte (Stand V44)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vorhandene native Quellen geprüft; neue Material-/Preisregister und Supplements nicht freigegeben. |
| 2 Waffenformen | V35–V43 erhalten. |
| 3 Renderer | V43 Aquarell-Wolken, V42 Inventar-Layer erhalten; passende responsive Dienste-Zeile. |
| 4 Juwelier / Runenschreiber | V43 Rollen und Werkbank-Scope unverändert. |
| 5 Montage/Stats | V42/V43 native Vorgänge unverändert. |
| 6 Kampf/Status | Keine neuen Hooks; noch ausstehende Materialeffekte separat prüfen. |
| 7 Minispiele | Bestehende V42 native Modi und V43-Hotspots unverändert. |
| 8 Welt | Native Händler-, Kundenauftrags-, Sammel- und entdeckte Bücher-Routen ergänzt; 16 Wissensvorschläge zusammengestellt. Noch ausstehend: echte neue Materialbestände, qualifizierte Aufträge, spezifische Lehrbücher und Stationsrechte. |
| 9 Tests | Neue Service-/Buch-/Freigabe-/Run-/Revisions-/Werkbanktests und Rezeptdaten-Abgleich. Vollständiges npm test und native Staging-Syntaxprüfung; echte Geräteabnahme bleibt offen. |
| 10 Backup | V44 Delta inkl. Source-Patch, Code, CSS, Tests, Wissensdaten und Roadmap. Nur bestehender Draft. |

Staging: V35–V44 in Reihenfolge entpacken. npm test und npm run stage:v42 -- /pfad/zum/verifizierten/main /neuer/overlay-ordner. V44_NATIVE_SOURCE.patch ist kumulativ, ersetzt V43-Patch. Standard enabled:false; kein neuer Server, keine Save-Änderung, keine Live-Aktivierung.

# V45 – Korrektur Originalschmieden direkt im Geschichtsmodul
02.01.2027 · Backup-Kandidat · V35–V44 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head 761fdd14032dd469745242833e8f87680fe68801.
## Autorenkorrektur
- Keine neu gerenderten Werkstätten im Spiel. Die drei ursprünglich interaktiven V18-Werkstattbilder (1672 × 941 px) werden direkt im Geschichtsmodul angezeigt. Gosse / Steinbezirk / Kronhügel / Gildenring wie bisher. V43-Wolke als vorgeschalteter Klick entfernt.
- Die drei Originaldateien sind mit V35 bytegleich, unverändert. Drei getrennte Alpha-Randmasken verwenden nur die unregelmäßige Silhouette des V43-Aquarellatlas, auf eine schmale Randzone komprimiert. Die Farbe der neuen V43-Motive wird nicht verwendet; keine Skalierung, Verzerrung, neue Bildkomposition oder Neupositionierung der Arbeitsplätze. Die CSS-Maske betrifft ausschließlich das Originalbild, nicht die Hotspot-Schaltflächen. Originalseitenverhältnis und alle 3/4/5 Rechtecke unverändert.
- Direktklick auf arbeitsplatzabhängige native Minispiele, zugängliche Liste weiterhin erreichbar; beim Rückweg ist die Originalschmiede wieder direkt in der Geschichte sichtbar. Story-View, Rolle, Revision, Ort, aktive Jobs und Werkbankscope werden erneut geprüft. V44-Dienste (Händler, Aufträge, Sammeln, Bücher) bleiben erhalten. Keine neuen Berufsrechte, keine Zustands-/Speicheränderungen.
- Alte V43-Grafik bleibt nur als Referenz im Archiv und als offline Maskenquelle; sie wird nicht mehr von der aktiven UI geladen.
- Sichtprüfung: previews/v45-story-originals-proof.webp, statischer Darstellungsnachweis aus Originalgrafiken/Masken und Hotspotbeschriftung (kein Browser-Screenshot).
## Zehn Punkte (Stand V45)
| Nr. | Stand |
|---|---|
| 1 Register | V44 Audit unverändert. |
| 2 Waffenformen | Unverändert. |
| 3 Renderer | Drei organische Alpha-Randmasken; originale interaktive Werkstätten ohne Voransicht. |
| 4 Berufsgrenzen | Unverändert; alle Werkbank- und Ortsrechte erhalten. |
| 5 Montage/Stats | Unverändert. |
| 6 Kampf/Status | Weitere Freigaben offen. |
| 7 Minispiele | Direkte native Hotspots, keine neue Spielmechanik. |
| 8 Welt | V45 korrigiert V43: Original-Szene direkt in Story statt neuer Vignette; V44-Dienste unverändert. |
| 9 Tests | Vollständiges npm test und native Staging-Syntaxprüfung grün. V45 prüft Originale, alle Hotspotkoordinaten, Alpha/Deckkraft, Story-/Run-/Rollen-/Revisions-/Jobsperren, Rückkehr; V44 Dienste Regression geprüft. Browser-Harness erstellt, Start scheitert wegen fehlendem Chromium-Binary (/usr/lib/chromium/chromium); echte Browser-/Mobilgeräte-/PWA-Abnahme offen. |
| 10 Backup | Getrenntes V45-Delta mit Masken, Proof, Code, Tests, Roadmap. |
Staging: V35–V45 nacheinander entpacken; npm test; npm run stage:v42 -- /pfad/zum/verifizierten/main /neuer/overlay-ordner. Kumulativer V45_NATIVE_SOURCE.patch ersetzt V44. enabled:false. Nur Draft-PR #553, kein Merge/Deployment.
# V46–V47 – Elementar-VFX und Fantasy-Waffenfamilien
02.01.2027 · Backup-Kandidat · V35–V45 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head ba708393b17994dd13da7d517429d35ab618b85c.

## V46 – Magie
- Tatsächlicher Canvas-Renderer: getrennte Alpha-Silhouette, Hintergrund-VFX, Material und Vordergrund-VFX. Feurige, verwirbelte Flammen mit Funken, verzweigte elektrische Bögen und Frostkristall-/Nebeltexturen; 12 eigene gerenderte FX-Sprites, kein externes Bildmaterial. Organische Bewegung mit reproduzierbarer Zeit, variierter Position/Skalierung/Rotation, Qualität und Nullzone/Nullhaltbarkeit berücksichtigt.
- Alle 11 vorhandenen visuellen Affinitäten: Feuer, Blitz, Frost, Natur (Ranken), Licht (Strahlen), Schatten (Rauch), Blut (Flüssigkeit), Leere (Moten), Arkan (Bahnen), Wind (Bänder), Erde (Fragmente). Keine neuen Schadensarten oder Materialien, keine veränderten Werte. Referenzrecherche: Riot Games VFX Style Guide (Lesbarkeit, kohärente Effekte), Hovl Elemental VFX (unterscheidbare Elementbewegungen), The Rookies Real-time magic VFX. Die bereitgestellten Feuer-/Blitz-/Eisreferenzen dienen als Wirkungsrichtung, nicht als nachgebildete Waffen.
- Schwert bleibt in allen V37-Teilen unverändert; Effektüberarbeitung greift auf originalen Waffenaufbau zu. V46-Beweise: v46-sword-three-elements.webp, v46-magic-elements.webp.

## V47 – Waffenfamilien
- 12 neu gerenderte modulare Köpfe (4 Speer, 4 Axt, 4 Hammer) plus 4 Schäfte und 4 Lederwicklungen. Originale gezeichnete Reliefs, Fasen, Materialkörnung und Formvarianten von einfach bis verziert. 36 bestehende Komponenten-IDs bleiben erhalten; Schaft-/Wicklungsstile werden bei den drei Familien gemeinsam verwendet.
- 512×1024 kanonische Alpha-Raster, individuelle Steckachsen und dynamische obere Schaftbreite, überlappender Kopf-/Schaftanschluss und Wicklung passend zur Schaftstärke. Kein neuer Gegenstand, keine veränderten Rezepte oder Speicherformate.
- Gemeinsamer V37-Materialshader (farbige Materialgrundlage, Texturatlas, Luminanz- und Glanzberechnung), neue FX in sämtlichen vier Familien. Runen bleiben an der Alpha-Maske ausgerichtet, Steckfassungen und Edelsteine wie beim Schwert; native Anker-IDs erhalten.
- Native Inventar-Ansicht und Schmiede-Previews benutzen bereits createWeaponVisualRenderer. Pixi-v8-Adapter nutzt dieselbe Rastertextur mit 256×512-Anzeige und explizitem Texture-Update. Kein eigener Server, kein neuer GLSL-GPU-Shader. Alter V35-Atlas bleibt als historischer Fallback/Prototyp.
- V47-Beweis: v47-weapon-families.webp, direkte Rasterausgabe aus dem echten Renderer. V46 und V47 werden als kumulative gemeinsame Runtime-Etappe gesichert, Rohatlasquellen getrennt.
## Zehn Punkte (Stand V47)
| Nr. | Stand |
|---|---|
| 1 Register | Aktuelles main unverändert zu V45. Keine neue IDs; ausstehende Material-/Supplementfreigaben bleiben offen. |
| 2 Waffenformen | 12 Köpfe, 8 gemeinsame Schaft-/Wicklungsvarianten, vorhandene IDs und Schwertteile erhalten. |
| 3 Renderer | Gemeinsamer Materialshader, 11 visualisierte Affinitäten, 12 eigene FX-Sprites, 4 hochauflösende Waffenfamilien, Pixi-Adapter. |
| 4 Berufsgrenzen | Unverändert. |
| 5 Montage/Stats | Unverändert; 192 grafische Anschlussvarianten, kein Stat-/Save-Eingriff. |
| 6 Kampf/Status | Keine neuen Hooks; FX folgen Nullzone/Qualität/Nullhaltbarkeit. Offene Freigaben verbleiben. |
| 7 Minispiele | Bestehende V45-Implementierungen unverändert. |
| 8 Welt | V45 Originalschmieden und V44-Dienste unverändert. |
| 9 Tests | Vollständige npm-Regression, 11 animierte Elemente, vier Familien, Nullzone, Reduced Motion, 192 Geometrien und 12 echte Raster mit nahtlosem Anschluss; native Staging-Syntaxprüfung. Echte Browser-/Mobilgeräte-/PWA-/Pixi-GPU-Abnahme offen. |
| 10 Backup | Gemeinsamer V46–V47 Runtime-Differenzpatch, getrennte Rohatlasquellen, Proofs, Tests und Roadmap im bestehenden Draft. |
Rekonstruktion: V35–V45 in Reihenfolge entpacken, danach V47-Patch und Quellenpakete; V45_NATIVE_SOURCE.patch weiterhin gültig. npm test und npm run stage:v42 -- /pfad/zum/verifizierten/main /neuer/overlay-ordner. enabled:false. Kein Merge/Deployment.

# V48 – Browser-, Touch- und PixiJS-Abnahme
02.01.2027 · Backup-Kandidat · V35–V47 unverändert. Main 9182e916fa5ec6d78e25408d504839cf3f8e3c4d.
- Chromium 131.0.6778.0 aus @sparticuz/chromium 131.0.1 (lokale Testabhängigkeit, keine App-Abhängigkeit), PixiJS 8.6.6. Reale WebGL 2.0 API (ANGLE/Vulkan SwiftShader), Software-GPU, **keine physische GPU**.
- 3 reale Browserkontexte: Desktop 1100×850 DPR1, Telefon 390×844 DPR2 Touch, Tablet 820×1180 DPR2 Touch. 4 Familien je Kontext: WebGL-Framebuffer gelesen, Texturänderung bei Tick, Nullzone- und Reduced-Motion-Stabilität, Aufräumen, keine GPU-API- oder JS-Fehler, keine fehlenden Assets. 15 Story-Hotspots per Maus/Touch und Rückkehr. Native Inventarkarten mit echten Renderer-Layern, Animationswechsel, Nullzone, Reduced Motion, unveränderte Inventardaten.
- V45 Browser-Suite nun grün: 4 Bezirke, Desktop/Mobilbreite, 32 Hotspot-Aufrufe und Rückkehr; originaler Aquarell-Maskenrand und Seitenverhältnis. V40 Ersatzbank: 390px Touch, Auswahl, echte Renderings, Fehlerfall, keine horizontale Überbreite.
- Diese Tests laufen auf echten Browser-UI-Komponenten und nativen Inventar-/Story-Modulen mit Testdaten. Kein vollständiger Live-Game-Lauf, kein Safari/iOS, keine physische Hardware oder PWA-Service-Worker-Abnahme. GPU-Pipeline verwendet Canvas-Texturen, kein neuer GLSL-Magieshader. Einzelne gemessene Tickzeiten ca. 46–168 ms in der Software-GPU-Umgebung; kein 60-FPS-Nachweis. Hardware-/Gerätetests und Profiling bleiben offen.
- Ausführung: npm install --no-save playwright pixi.js@8.6.6; optional @sparticuz/chromium@131.0.1, ausführbaren Chromium-Pfad und PIXI_BUNDLE (absoluter Pfad zu dist/pixi.min.js) setzen. `CHROMIUM_PATH=/pfad/zum/chromium PIXI_BUNDLE=/pfad/pixi.min.js node forge-v48-browser-test.cjs`. Drei Proofs und JSON-Ergebnis separat.
## Roadmap 1–10
1–8 unverändert zu V47; V48 reine Abnahme, keine Werte, Inhalte, Berufs-/Ortsrechte, Speicher- oder Runtime-Änderungen. 9: Browser Desktop und Mobil-Emulation/Pixi-WebGL im Software-Treiber bestanden, physische Geräte/GPU/PWA weiterhin offen. 10: V48-Testdelta, Logs, Screenshots und Roadmap im Draft-PR #553. Keine Aktivierung/kein Merge/Deployment.

# V49 – Schmiedeshop als interaktive Auslage
02.01.2027 · Backup-Kandidat · V35–V48 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d.
- Eigenes detailreiches Aquarell-Ladenbild (1672×941, sechs leere Fächer). Tatsächlicher wechselnder nativer Händlerbestand wird erst nach Auswahl „Händler und Materialien“ in der Story gezeigt; keine statisch gerenderten Gegenstände, kein neuer Shopbestand. Sechs Artikel pro Auslage, weitere Seiten, zugängliche Liste. Originale Schmiedeszene bleibt erhalten und ist per Rückweg erreichbar.
- Native Itembilder werden für die Auslage lediglich alpha-beschnitten (Canvas-Darstellungsgröße); keine neuen Item-IDs, kein Ersatz der Itemdateien, keine separaten Preise. Antippen öffnet die native `vcShopPreview` mit Namen, Seltenheit, tatsächlichen Stats, Preis, Geld und Kaufbutton.
- Native `buy`-Transaktion bleibt maßgeblich; sie prüft bestehende Regeln, UID, Angebotspreis, Ort und Besitz bei Kauf. Nur Rücknavigation nach erfolgreichem Kauf/Zurück wurde ergänzt. Bestehende Händleransicht, Materialhandel, Reparatur, Kundenaufträge, Lehrangebote bleiben über „Alle Waren und Materialien“ erreichbar. Orts-/Story-/Revision-/Berufs-/Handelsfreigaben werden erneut geprüft, keine Stockerzeugung bei bloßem Rendern der Schmiede. 
- Tests: reine Controllerfälle (falsche UID/Preis/Revision, Ort, geschlossene Händler, 6+2 Artikel, Seiten, Escape), native Staging-Syntax der 8 Dateien, echte Chromium-Desktop/390px-Touch-Tests mit Original-Preview- und Kaufcode aus Staging-Quelle, Testbestand und TX-Stub; exakter Geldabzug, Inventarübernahme, entfernte Ware, geänderter Preis abgelehnt. Kein Live-Game-/physischer-Geräte-Test. Bildnachweise aus Browser-Harness; die Testartikel/Preise sind Beispielbestand, nicht Live-Wirtschaft.
## Roadmap 1–10
1–7 unverändert. 8: interaktiver Shop an vier Schmiedestandorten, bestehende native Wirtschaft unverändert. 9: Controller, native Staging, V42-Regression und zwei Browserprofile grün. Hardware-/PWA-Abnahme weiter offen. 10: V49-Delta und kumulative V49_NATIVE_SOURCE.patch, Code, Asset, Proofs, aktualisierte Master-Roadmap. V49 ersetzt den kumulativen V45-Quelltextpatch. enabled:false. Nur Draft-PR #553, kein Merge/Deployment.

# V50 – Feinschliff echter Werkstücke mit lokalen Höhen-/Normal-Layern
02.01.2027 · Backup-Kandidat · V35–V49 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d.
- Ersetzt die älteren SVG-Polierbilder in der Feinschliff-Ansicht durch exakt die tatsächlichen 92 vorhandenen Form-IDs aus den V36/V37/V47-Rasterkomponenten (56 Schwert, 36 Langwaffen); gleicher Materialshader, Materialatlas, Alpha und ursprüngliche Silhouetten wie der Waffenrenderer. Keine neue Form, kein neues Material, keine Änderung an Rezepten, Kosten, Status, Stats oder Speicherformaten.
- Alle 92 Poliergeometrien neu aus originalen Alpha-Masken kalibriert: Anker innerhalb opaker Materialbereiche, passende Ausrichtung/Skalierung, lokale Pfadradien an die Form angepasst. Kontrollpunktreihenfolge, Bewertung, Zeit- und Fehlersystem beibehalten; Zone muss weiterhin vollständig und in richtiger Richtung geschliffen werden. Lebensholz-Raffination bleibt als Rohmaterialblock (keine Waffenform ausgewählt) unterstützt.
- Metallriefen/-kratzer, raue Holzfasern und Lederabschürfungen als lokale deterministische Höhenfelder; pro Zone echtes RGB-Tangentenraum-Normalbild und davon abgeleitet separate directional light/dark Rasterüberlagerung. Canvas simuliert die Lichtreaktion aus der Normale; kein neuer GLSL-GPU-Shader. Overlay durch tatsächliche Waffen-Alpha begrenzt, nur validierter Fortschritt reduziert Defekt, abgeschlossene Zone exakt entfernt. Grundgrafik/Material bleiben erhalten; Oberflächendefekt ist ausschließlich pro Minispiel lokal, nicht als neues persistiertes Item-Feld eingeführt.
- Beim Laden keine generische Ersatzklinge. Feinschliff berührbar erst bei bereitstehendem tatsächlichem Werkstück.
- Prüfungen: 92 Alpha-Anker, 368 Form/Schwierigkeitskombinationen (V29), 4 echte Renderings, 69.081 geänderte Bildpixel im deterministischen Test, kein Defekt außerhalb der Alpha-Silhouette, nach validierter Arbeit Pixelgleichheit zum unveränderten Material, normales Höhenfeld deterministisch. Smartphone-Chromium 430px: reale Touch-Gesten im aktuellen Forge-Demo (Speerspitze 3 Stahl, Axtschaft 4 Holz), erste Zone entfernt, restliche Zonen erhalten. Vollständige npm-Regression, native Syntax-Staging (8 Dateien) grün. Hardware/GPU/PWA weiterhin offen.
## Roadmap 1–10
1–2 Register und 92 Form-IDs unverändert. 3: tatsächliche Teile, gleiche Materialshader, lokale normalbasierte Overlaydarstellung. 4–6 unverändert. 7: Feinschliff auf tatsächlichen Werkstücken mit abtragbarer Oberflächenstörung; Rohmaterialfallback nur für Lebensholz. 8: V49 Shop erhalten. 9: Renderer-, Geometrie-, Browser-Touch-, Regression- und Staging-Test. 10: V50-Delta mit Code, Tests, Proofs, aktualisierter Master-Roadmap. V49_NATIVE_SOURCE.patch weiterhin gültig. enabled:false. Kein Merge/Deployment.
# V51 – Drei Schmiedeläden mit echten Waren und montagefertigen Rohlingsteilen
02.01.2027 · Backup-Kandidat · V35–V50 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d.
- Drei Aquarell-Ladenbilder mit sechs leer gerenderten Fächern: Gosse (einfach), Steinbezirk/Kronhügel (Handwerker/Rüstmeister), Gildenring (Meister). Zwei neue 1672×941 Originalgrafiken; V49 bleibt Meistergrafik. Laufende Waren werden dynamisch in die vorhandenen Fächer gerendert, keine statischen Produkte.
- Originaler nativer Tagesbestand `shopStock(S.loc)`, originale Itembilder und UID-/Preiskauf. Schmiedefilter: Waffen, Rüstung/Schilde, Zubehör (Pfeile, Öl, Wetzstein); Hextech und fremde Waren verbleiben in der allgemeinen Bezirksliste. Gosse beschränkt auf einfache Dolche, Kurzschwerter, Peitschen, Holzschild, Lederwams und Zubehör. Steinbezirk/Kronhügel nutzen ihre unterschiedlichen ursprünglichen Bezirkslisten; Gildenring Waffenpool. Keine Entfernung oder Änderung der ursprünglichen allgemeinen Waren. Kategorien und sortierte Auslagen mit Seiten. Bei opaken Originalbildern nur Anzeige-Matte für randverbundene dunkle Pixel und weich ausgeblendete Außenkante; Originaldatei bleibt unverändert.
- Ergänzt die normale native Händlerliste um einen eigenen Rohlingsteile-Abschnitt und die Wimmelbild-Auslage um dieselben montagefertigen Bauteile aus den bestehenden `partRecipe`-Formen und `S.forge.parts`. Die Darstellung verwendet den tatsächlichen V50-Teilrenderer/Materialshader. Kaufpopup zeigt Form, Material, Qualität, Reinheit, Haltbarkeit, Preis und Geld. Ein Kauf erzeugt genau ein Bauteil im nativen Schmiede-Bauteilvorrat, kein neues IT-/MATS-Register, keine Rohmaterialbuchung, kein Rezeptwissen, kein Meisterschafts-/Übungsfortschritt oder EP.
- Vorgeschlagene Balancing-Regeln: einfache Schmiede Schwert/Speer, Form 1, Q45, Eisen/Stahl, Holz/Leder; Handwerker vier Familien, Form 2, Q60, Eisen/Stahl/Bronze, Holz/Leder; Meister vier Familien, Form 3, Q75, Stahl/Bronze/Titan/Mithril/Adamantit/Frostsilber/Sturmbronze/Phönixstahl/Lebensholz/Holz/Leder. Alle Materialien **nur** mit vorhandenem oder explizit konfiguriertem nativen Registerschlüssel und vorhandenem MP-Preis, keine Aliasierung von Erz zu Stahl. Unregistrierte Metalle bleiben daher im nativen Shop bis Freigabe unsichtbar. Preisvorschlag: ceil(native MATPRICE × Rezeptmenge × 1,5), ein Exemplar je Form/Material/Ort/Tag, tägliche Erneuerung. Keine Anhebung der nativen Itempreise.
- Native Transaktionsgrenze prüft Run/Ort/Tag/Revision/Preis/Warenverfügbarkeit/Geld. Verkaufte Bauteile werden in der bestehenden Forge-Save-Struktur unter `shopSales` bis zum nächsten Tag protokolliert. Keine separate Speicherung, keine Serveranbindung. Artikel bleiben nach Kauf im Bauteilvorrat, Montage-/Berufsgrenzen bleiben unverändert.
- Autarke HTML-Spieltestdatei (Original-Itembilder aus main und 67 tatsächliche gerenderte Bauteilvorschauen), 4 Orte/3 Bilder, Testpreise und Beispielbestand (inkl. als Test registrierter Metalle), kein Zugriff auf echten Spielstand. Chromium 950px und 390px Touch: echter Datei-Start, native Icon-Matte, 3 Shops, Filter, Item-/Teilpopup, Testkauf und Bestandsübernahme. Kein vollständiger Live-/Hardware-/PWA-Test. Native TX-Fixture reproduziert Commit/Rollback, Preis-, Orts-/Scope- und Wiederholungswächter, Registergrenze sowie keine Meisterschaft. Native Staging-Syntax 8 Dateien grün. V49/Baseline-Tests werden beibehalten.
- V51_NATIVE_SOURCE.patch ersetzt den kumulativen V49-Patch. V51-Differenzpaket enthält Code, Grafiken, Tests, Spieltest und Nachweise. Nur Draft-PR #553, enabled:false; kein Merge/Deployment. 
## Roadmap 1–10
1: bestehende Register und Supplements abgeglichen; offene Materialpreis-/Registerfreigaben bleiben offen. 2–7: V50 unverändert. 8: drei interaktive Shopbilder, nach Ort/Schmiede gefilterte native Waren, Rohlingsteile-Angebote und Transaktion. 9: native TX-Fixture, Regression/Staging und zwei Chromium-Profile; echte Hardware-/PWA-Abnahme offen. 10: V51-Differenzbackup samt aktualisierter Master-Roadmap. Magie-FX spätere Aufgabe unverändert.

# V52 – Lebendige Ladenregale und Berufs-Roadmap
02.01.2027 · Backup-Kandidat · V35–V51 vorausgesetzt.
- Drei bestehende Shopbilder/Stockregister unverändert; maximal zwölf tatsächliche Angebote pro Auslage, zwei pro Fach, UID-deterministisch versetzte, geneigte und verschieden skalierte Kindgrafiken. Keine Dummy-Waren, Namen/Preise über zugängliche Liste, Tooltip und Popup statt permanenter Textschilder. Nicht überlappende Berührflächen; nur aktuell sichtbare Angebote zulässig. Keine Preis- oder Transaktionsänderung. Bei kleinem Bestand bleiben Fächer leer.
- Neuer autarker V52-Spieltest auf Basis der bestehenden nativen Original-Itembilder und V50-Teilraster. Testbestand, kein echter Spielstand; kleinere Hitflächen auf schmalen Displays, zugängliche Warenliste als Alternative.
- Neue priorisierte Berufsroadmap (VALCREST_SCHMIEDE_BERUFSROADMAP_V52.md) anhand existierender RCP/PROF/MASTERS/profHere/profXP/Brann/Aufträge. Native Berufsklassen Waffenschmied und Rüstungsschmied sowie Dolch/Kurzschwert/Wetzstein/Rüstung/Schild vervollständigen; keine stillschweigende Orts-/Berufsfreigabe. Register-, Buch-, Preis-, Zeit-/EP-, Kampf-/Reparatur-, Auftrags- und Geräteabnahme bleiben offene Arbeitspakete; Magie später.
- Kein neuer Material-/Waren-/Berufs-ID-Eintrag. V51_NATIVE_SOURCE.patch weiterhin gültig; unveränderte native Quellen. V52 Delta und Roadmap nur im Draft #553; kein Merge/Deployment.

## Priorisierte Restarbeiten Schmieden und Schmiedeberuf
Siehe eigenständige Berufsroadmap; nachfolgend vollständig angehängt.

# Valcrest – Schmieden und Schmiedeberuf: priorisierte Fertigstellungs-Roadmap
Stand V52 · 02.01.2027 · Backup #553 · Basis main 9182e916fa5ec6d78e25408d504839cf3f8e3c4d

## Ziel und verbindliche Grenzen
Die Schmiede ist ein Teil von Valcrest, kein separates Spiel: Geschichte → Schmieden/Shop/Werkbank → native Materialien und Bauteile → fertiges Inventaritem → Aufträge, Kampf, Reparatur und Berufserfahrung. Nur die bestehende JS-Webapp, ihre Transaktionen, Zeit, Berufsdaten und Saves. Kein neuer Server, keine zweite Inventarquelle, kein Merge/Deployment des Backup-PR. Alle bisherigen Master-Roadmap-Entscheidungen bleiben erhalten. Diese Liste priorisiert die Restarbeit, ersetzt keine früheren Material-/Effektregeln.

## Was bereits vorbereitet oder umgesetzt ist (nicht live)
- V35–V51: Metallraffination, Qualitätslose, manuelle Teilfertigung, W20-Nachfertigung nach erster eigener erfolgreicher Fertigung, direkte Montage, vier Waffenfamilien (Langschwert, Speer, Axt, Hammer) mit 92 Formen, Wicklung, Ornament, Fassungen und Runen-/Fusionsschnittstellen, elf Affinitäten als Zwischenstand, Bruch-/Ersatzklinge.
- Native Brücke V42 mit existing S.hero.mats / S.forge / S.inv.items, tx/save, Zeit, EP und Berufszugriff; Story-Grafiken V45; drei Ladenbilder V51 mit originalem Bezirksbestand und kaufbaren Rohlingsteilen, Preis-/Qualitätsvorschläge; V52 verdichtete Wimmelbild-Auslage.
- V48 WebGL2/PixiJS-Software-GPU und Desktop/Touch-Emulation; V50 lokale Normal- und Höhenlayer im Feinschliff. Die isolierten Tests sind keine Live- oder Hardwareabnahme. Staging bleibt standardmäßig enabled:false.
- Geprüfte native Referenzen: data/app/01-basis.js (PROF, MASTERS, MAXPROF, PNS), data/app/05-orte-darstellung.js (RCP, profHere/profLv/profXP, work, upTargets, Brann-Aufnahme), data/app/08-oberflaeche.js (learnProf, master, orderDo), data/app/03-fortschritt-welt.js (ordersCard, nameModal). V40-/V42-/V51-Registeraudit bleibt maßgeblich; geprüfte Main-Basis unverändert, Supplementvollständigkeit weiterhin unbestätigt.

## A. Zwingende Arbeiten vor einer spielbaren Freigabe

### 1 — Register, Materialien und Ökonomie · P0 · Freigabeblocker
- [ ] Vollständige aktuelle Valcrest-Register und separate Supplements (einschl. Corhaden, sofern vorhanden), Item-, Loot-, Economy-, Kräuter-/Sammel- und Händlerdaten auf alle vorhandenen Metalle, Legierungen, Reagenzien und verarbeitbaren Materialien prüfen. Native IDs wiederverwenden, Dubletten verhindern; fehlende IDs, Kupferpreise, Quelle, Händler-/Beute-/Sammelort je Stoff ausdrücklich zur Freigabe vorlegen. Erz niemals als Stahl aliasieren.
- [ ] Für jedes bestehende Rezept Materialverfügbarkeit, Menge, Verarbeitung, Wissensquelle, Preis/Qualitätsgrenze und Stationsstufe dokumentieren. Freigabekonfiguration materialMapping/MP und Startreihenfolge sicher einbauen. Losqualität bei Handel, Verbrauch, Vermischung, Rückerstattung und Entsorgung erhalten. V51-Angebote für unregistrierte Metalle bleiben bis zur Freigabe blockiert.
- [ ] Balancing der tatsächlichen Kauf-/Verkaufsspannen, Materialkosten, wertvollen Beute und Teilepreise. V51 ceil(MATPRICE × Rezeptmenge × 1,5), ein Angebot/Tag/Ort/Form/Material, Q45/60/75 sind Vorschläge, keine endgültigen Werte. Kein Geldkreislauf aus Kaufen → Zerlegen → Verkaufen.
- Abnahme: 100 % freigegebene Rezeptinputs erreichbar; keine doppelten IDs/negative Bestände; Preis- und Los-Roundtrip, unregistriertes Material wird verständlich abgelehnt.

### 2 — Berufseinstieg, Karriere, Lehren und Meisterklassen · P0
- [ ] Bestehenden Beruf Schmied nutzen, keinen Ersatzberuf schaffen. Native Regeln erhalten: maximal 3 gelernte Berufe pro Held; Schmied Stufe 1–10; XP-Schwelle aktuelle Stufe × 30; STR +1 auf 3/6/9, Athletik +2 auf 5, Meisterklassenwahl ab 6. Prüfen, ob Schmiedekunst (PNS) und Attribut-/Probenboni in sämtlichen Fertigungspfaden korrekt zusammenwirken.
- [ ] Bestehenden Erwerb über learnProf/Lehrmeister und Branns Gossenbindung Stufe 3 (unter MAXPROF) an Werkbankführung anschließen. Kein zweiter Berufseintrag; neue Lerninhalte, Legierungen, Formen, Runen und stationäre Freischaltungen über verifizierte vorhandene Bücher/Lehrereignisse. 16 Raffinations-Wissensvorschläge V44 konkret zuordnen und Freigabe erhalten.
- [ ] Tatsächliche native Ortsregel prüfen: profHere erlaubt regulär Gildenring/Kronhügel bzw. Heimat mit Werkbank. Gosse/Steinbezirk sind V45/V51-Shop-/Szenenorte, nicht automatisch erlaubte Berufswerkstätten. Autorentscheidung: einfache und mittlere Werkbank per explizitem Orts-/NPC-/Werkstatt-Gate freischalten oder nur Handel/Aufträge; Meisterwerkstatt/Spezialstationen und Heimwerkbank differenzieren. Keine versteckte Lockerung.
- [ ] Meisterklasse Waffenschmied (+1 Waffenschaden, +3 Probe bei zugeordneten Waffen, Meisterwerk-Sockel) und Rüstungsschmied (+1 RK, +3 Herstellung zugeordneter Rüstung/Schilde, Meisterwerk-Sockel) mit echtem native MASTERS-Eintrag, Rezept-/Probe- und Ergebnisprüfung verbinden. Meisterstück-Sockel/Name/Rarität aus bestehender Regel, nicht doppelt vergeben.
- [ ] Berufsansicht: Stufe/EP bis nächste, bekannte Rezepte, Rezept-Meisterschaft nach Material/Form getrennt von Berufslevel, Buch-/Lehrquelle, Standort und blockierende Voraussetzung, Meisterklasse, Werkstücke und Aufträge. Native Arbeitsaktion work(p) und alte Lehr-/Meisterwahl bleiben erreichbar.
- Abnahme: Novize → Stufe 10 über echte Arbeit, einmalige Meilensteine, alte Berufsspeicher, beide Meisterzweige, fehlender Berufs-/Ortszugriff, Brann und Heimwerkbank.

### 3 — Gesamten nativen Herstellungsumfang des Schmiedeberufs abdecken · P0
- [ ] Vergleich native RCP: Stufe 1 Wetzstein/Dolch/Kurzschwert; Stufe 2 Speer/@nah-Verfeinerung; Stufe 3 Langschwert/Streitaxt; Stufe 4 Kettenhemd/Turmschild; Stufe 5 Hammer. Ergänze Dolch und Kurzschwert über bestehende echte IT-IDs und geeignete kurze Formen; Wetzstein als einfaches natives Produkt, kein erzwungenes Waffen-Minispiel.
- [ ] Rüstungsschmied vollständig machen: Kettenhemd, Turmschild; Holzschild ist in MASTERS gelistet, aber nicht in obiger Schmied-RCP, daher Herkunft/Rezepte freigeben. Metallrüstungs-/Schild-Atlanten, passende Teile, Formgebung (Kettenringe, Plattenarbeit, Schildbau) nur nach Designabnahme; bestehende Rüstungs- und Schildwerte/Platzierung, Reparatur, Sockel und Qualität.
- [ ] Alt-Rezepte und @nah-Verfeinerung: eindeutig entscheiden, welche vorhandenen Aktionen weiterhin Legacy bleiben und welche in neuen Werkbankprozess leiten; keine doppelte Produktion/EP-Belohnung, Ressourcen- oder Qualitätsumgehung. Weitere NPC-/Supplement-Waffentypen erst nach vollständigem nativem IT-Abgleich. Bogen/Pfeile, Öl, Stoff/Lederkleidung und Hextech bleiben in ihren bisherigen Zuständigkeiten (Shopverkauf != Herstellungsrecht).
- Abnahme: jede native Schmied-Rezept-ID kann in einer dokumentierten Route legal hergestellt/verfeinert werden; beide Meisterklassen haben sinnvollen vollständigen Spielumfang; keine Änderung von IT-Identität, Ausrüstung oder Fremdberufen ohne Freigabe.

### 4 — Durchgängige Werkbank und Qualitäts-/EP-Balance · P0
- [ ] Vollständiger nativer Spielablauf vom ersten Metall-/Holzlos bis zum fertigen Inventargegenstand. Reale Werkstücke in allen relevanten Minispielen, Temperatur-/Guss-/Hammer-/Abkühl-, Holzabtrag-, Wicklungs-, Feinschliff- und Fassungsschritte materialabhängig; Montage bleibt spielfrei. Erste erfolgreiche Eigenfertigung pro Form/Material schaltet genau ihre W20-Nachfertigung frei; gekaufte Teile nicht.
- [ ] Lokale JS-Validierung der Eingaben/Replays und Job-Scope bei Abbruch, Tab-/Ortswechsel, Reload und Save. Reservierte Materialien/Teile genau einmal zurück oder verbraucht; keine doppelte native UID. Keine Behauptung absoluter Cheat-Sicherheit.
- [ ] Zeit-/EP-Balance des Port-Prototyps (aktuell action +5 min, Würfel-Finish +60 min, Erfolg +8 / Fehlschlag +3 EP) pro Werkstück, Qualität, Schwierigkeit und Produktionsmenge prüfen; minutengenaue integrierte Uhr, native Arbeitstage, Vermeidung von trivialem EP-Farming und doppelter Meisterbelohnung. Lehr-/Übungsmodus separat ohne Material-/Item-/EP-Ausgabe, Debug nur admin_dev.
- Abnahme: End-to-End einmal je Materialklasse/Familie/Prozess, mindestens ein Fehler/Abbruch/Retry; keine Mastery/EP beim Kauf; Rohstoffe, Zeit, Geld, Qualität und Inventar konsistent.

### 5 — Native Werte, Kampfeffekte und Haltbarkeit · P0/P1
- [ ] Montagewerte mit originaler IT, Stats-/Bonusansicht, Waffengriff/Anforderung, Rüstung/Schild und nativen Gem-/Runen-/Fusionseffekten abgleichen; Qualität und Quellen sichtbar. Keine doppelten Waffen-, Meister-, Gem- oder Materialboni.
- [ ] V38–V40-Port gegen tatsächliche Kampfabläufe prüfen, verbleibende belegte Materialregeln (Mana-Speicher/Entladung, Heil-/Regenerations-/Statuspfade, Titan-Bewegung/Technik, Elementarmetallwerte) nach Register-/Regelfreigabe anschließen; Normal/Elite/Geist, Nullzone, Bruch und laufender Kampf. Verschleißrate bisher 0: Wert und Reparatur-/Ersatzteilökonomie abstimmen. Einzelteilverschleiß und Generalisierung über Obsidianschwert hinaus nur nach Freigabe.
- [ ] Native Reparatur-/Verfeinerungs- und Verwertungswege mit Werkstückmetadaten schützen; reale verlorene Boni, Bestandsentnahme, Platzierung/Überlauf, Save-/Load-Status.
- Abnahme: belegte Effektmatrix je Material/Slot/Qualität mit echten HP-/Mana-/Status-/Trefferprüfungen, keine Doppelzählung, Bruch und Reparatur erhalten übrige Teile.

### 6 — Kundenaufträge, Welt und Werkstattdienste · P1 (für vollständigen Beruf)
- [ ] Drei Werkstattausstattungen / vier Orte erhalten; Story-Hotspots, Shop, Sammeln, Auftragsbrett und Bücher/Lehrmeister mit echten Orts- und Wissensgates, Händler-/Ruf-/Zeitregeln verknüpfen. Optional konkrete NPC-Händler/Lehrmeister je Ort nach Lore-/Register-Abgleich; kein erfundener NPC als bestehend.
- [ ] Native S.orders/orderDo erweitert statt Parallelquests: vorhandene Definition und Menge beibehalten, bei neuen Schmiedeaufträgen optional Mindestqualität, Material, konkrete Teil-/Item-UID, Abgabeort/Zeit; Vorschau und explizite Auswahl, Verbrauch und Auszahlung atomar, keine unbeabsichtigte Abgabe ausgerüsteter Lieblingswaffen; Auftrags-EP/Ruf/Belohnungen aus bestehenden Systemen. Aufträge abgestuft für Lehrlinge, Gesellen und Meister (Inhalte/Belohnungen freigeben).
- [ ] Rohstoff-/Teilehandel und An-/Verkauf geschmiedeter Items, Werkstattdienst Reparatur, Veredelung, ggf. Auftragsherstellung durch NPC als getrenntes Angebot (keine Spieler-EP). Preise und Öffnungszeiten nativ; Wiederauffüllen bei Tageswechsel, kein Einkaufen außerhalb Ort/Revision.
- Abnahme: kompletter Erwerb/Herstellungs-/Auftrags-/Belohnungs-/Verkaufszyklus, keine Doppeleinlösung, tatsächliche UIDs und Inventar, gesetzte Gilden-/Bücherflags.

### 7 — Berufsübergreifende Arbeit · P1
- [ ] Schmied stellt Fassung her und setzt fertigen Edelstein ein/entnimmt ihn; Juwelier erschafft/schleift/verbessert Steine, Runenschreiber graviert Runen/Fusionen. Magische Fusionsgravur nutzt tatsächliches dauerhaftes Eigentum und Rang, kein Schmiede-Ersatz für Spellcraft. Spezialstationen, Buch- und Lehrerfreischaltung prüfen.
- [ ] Separates Meisterfassungs-/Resonanzspiel korrekt mit nativer Fassungsqualität verknüpfen (V42 ausdrücklich offen); 16 Schliffe/Grade, echte Grafiken, native Gem-Auswirkungen, Schutz gegen Bypass. Lediglich fertige Fremdteile/Leder/Öl/Pfeile verkaufen, ohne fremde Herstellungsberechtigungen zu übernehmen.
- Abnahme: verifizierte Rollen, Ort, Material und Wissen in allen UI-/TX-Pfaden; kein Beruf kann unerlaubt anderen Lern-/Meisterfortschritt erzeugen.

### 8 — Optik und Barrierefreiheit · P1/P2
- [ ] Werkbank-, Shop- und Inventaransichten grafisch vereinheitlichen; reale neue Dolch-, Kurzschwert-, Schild- und Rüstungsteile statt Platzhalter. V52 Auslagen: 12 reale UID-Angebote pro Seite, zwei je Fach, variierte Pose, kein Dummy-Bestand; zugängliche Liste und Detailansicht erhalten. Bestehende Aquarell-Wolken und Originalminispiele nicht neu rendern.
- [ ] Spätere separat gewünschte Magieeffekt-Überarbeitung für alle 11 Affinitäten angesichts der Autorenreferenzen (Feuer, Blitz, Frost besonders; organische Kanten, Lichtreaktion, Animation, Form-/Materialbezug), alle Waffenfamilien und ggf. Rüstung nach Freigabe. Shader/Normal-Layer, Pixi-Filter, statischer Fallback, Reduced Motion, Nullzone, Bruch und mobile Lesbarkeit.
- Abnahme: visuelle Vergleichskataloge, echte Renderer, kleine Inventaransichten, Touch-/Keyboard-Verhalten; echte Grafikabnahme durch Autor. Magie-To-do bleibt später, nicht unmittelbarer Live-Blocker für vorhandene Effekte.

### 9 — Gesamtintegration und Abnahme · P0 vor Veröffentlichung
- [ ] Separate vollständige Main-Kopie mit aktuellen Register-/Supplementstufen, V35–V52 rekonstruieren, native Quelltextanker erneut verifizieren, enabled:false als Standard. Nur nach Freigabe auf einem isolierten Testzweig aktivieren. Alt-Saves, neue Charaktere, Gossenpfad Brann, beide Meisterklassen, Heimwerkbank, Handel/Auftrag, vollständige Fertigung, Reparatur und Kampf.
- [ ] Wirkliche Android-/iPad-/Safari-/Desktop-Browser, PWA offline/online und Service-Worker-Updates, GPU-Hardware PixiJS WebGL2 ggf. WebGPU, Speicher/Texture-Dispose, Leistung. Vorherige SwiftShader-Abnahme bleibt als Software-GPU klar gekennzeichnet. Kein versprochener 60-FPS-Nachweis ohne Messung.
- [ ] Gezielte Tests: falscher Beruf, Ort, Tag, Preis, UID, alte Revision, volle Tasche, Geldmangel, fehlendes Material, leere Liste, unterbrochener Job, Save-Roundtrip, Nullzone, In- und Out-of-Combat, Meisterwahl; zusätzlich balancierte Karriere-Simulation und manuelle Autorenabnahme.
- Abnahme: reproduzierbare Regression erfolgreich, alle Kernpfade im echten Testspiel, Hardwarematrix dokumentiert, Restprobleme transparent. Keine automatische Produktivsetzung.

### 10 — Backup, Review, Übergabe
- [ ] Jede Etappe als differenzielles ZIP, Code, Assetquellen, Tests, Nachweis, Master-Roadmap und SHA im bestehenden Draft-PR #553 sichern, V35–V51 nicht überschreiben.
- [ ] Finales Übergabedokument mit Register-/Designfreigaben, Konfiguration, Migration und Rollback; separater Integrations-PR erst nach explizitem Auftrag. Ursprünglichen Backup-Draft nie mergen oder deployen.

## Empfohlene Reihenfolge
1. P0 Register/Ökonomie und Profi-Audit (1–2), inklusive gezielter Autorenentscheidungen über Ortsgates, Preise und Lehren.
2. Native Schmied-Rezepte vollständig (3) und Qualität/EP/Meisterwerk (4), zuerst Dolch/Kurzschwert; dann Rüstung/Schilde. V35–V52 unverändert nutzbar.
3. Kampfeffekte und Reparatur (5), Aufträge/Welt/Handel (6), Fremdberufe (7). Einzelne Paketprüfungen parallel zur fachlichen Ausarbeitung, aber keine unabhängigen parallelen Save-/Item-Systeme.
4. Künstlerische Nacharbeit (8, Magieeffekte ausdrücklich später), echte Abnahme (9), Übergabe (10).

## Entscheidungen, die noch vom Autor benötigt werden
- Freigabe Material-/Preisregister, Gewinnspannen und Shopqualität; keine bisher gesperrten Register ohne Prüfung öffnen.
- Darf in Gosse und Steinbezirk tatsächlich geschmiedet/gelernt werden, und welche Stufen/Stationen sollen die Werkstätten jeweils bieten?
- Welche bestehenden Legacy-Rezepte werden vollständig zum modularen System überführt, welche bleiben als einfacher Produktionsweg?
- Freigabe konkreter Rüstungs-/Schildformen, Werkstattminispiele, XP-/Zeit-/Qualitätsbalance, Auftragsstufen und Belohnungen.
- Abschließende Abnahme; kein Livegang ohne Auftrag.

V52-Abnahme: vollständige npm-Regression, finale Layout-/Scope-/Pagination-Tests, Chromium 950px/390px inkl. Kauf und Filter, V49-nativer Kaufpfad mit TX-Fixture und 8 Staging-Quellen syntaxgrün. enabled:false.
