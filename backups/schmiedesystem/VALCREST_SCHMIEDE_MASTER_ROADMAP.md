# Valcrest Schmiede – Master-Roadmap und Chat-Übergabe
Stand V18, 1. Januar 2027. Referenz-Commit main: 9182e916fa5ec6d78e25408d504839cf3f8e3c4d.
Repo: Kuiki86/Valcrest. Backup-Branch: backup/schmiedesystem. Draft-PR #553.
**Nur Backup. Niemals mergen, deployen oder main beschreiben ohne neue ausdrückliche Autorenfreigabe.**

## 0. Start im nächsten Chat / für Claude
1. Öffne Draft-PR #553 (https://github.com/Kuiki86/Valcrest/pull/553), Ordner
   backups/schmiedesystem. Prüfe, welche ZIP-Version am neuesten ist, und
   entpacke genau diese. Frühere Versionen nicht überschreiben.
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
