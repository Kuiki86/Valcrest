> Historischer Stand. Für die aktuelle Übergabe siehe [Spellcraft 1.7.15](../README.md).

# Global Spellcraft Engine 1.6.2 – isolierter Registerprototyp

## Status
Ausführbarer Node.js-Prototyp, kein Patch des Hauptrepositories. Keine Änderung von Spielständen, bestehenden Freischaltungen oder tatsächlicher Zauberausführung. 57 Grundkernkonzepte (35 Alt + 22 neu), 10 alte elementbasierte Fusionen, 52 konkrete genehmigte Kernpaare, 2 dokumentierte Varianten, 4 verworfene IDs; 77 Altprofile separat als nicht abgenommene Vorschläge. Kein weiterer Kern.

## Dateien und Ausführung
- `registry.json`: transkribierter Konzept-/Altbestand; Paar-ID ist ungeordnet, `cores` bewahrt geordnete Kostenrollen. Konzept-IDs sind keine endgültig genehmigten Host-IDs.
- `spellcraft.js`: Registervalidierung, Kosten, Vorschau der Meisterschaft und Voraussetzungen, strukturelle Form-/Runen-/Trait-Prüfung.
- `test.js`: `node test.js` (Node 22 getestet, keine npm-Abhängigkeiten).
- `reference_core_1.5.js`: unveränderte Referenz aus Forschungs-ZIP für Kostenparität.
- `build_registry.py`: reproduzierbare Erstellung aus den zwei lokalen Audit-JSONs und dem Original-ZIP; benötigt deren ursprüngliche relative Pfade (eine Ebene höher bzw. zwei Ebenen höher). `registry.json` ist bereits vollständig erzeugt; für den Node-Test sind diese Quelldateien nicht erforderlich.
- `TESTS_1.6.2.txt`, `LEGACY_REGRESSION.txt`: tatsächlich ausgeführte Tests.

## API
`inventory()`, `inspect(id)` (defensive Kopie), `pairKey(a,b)`, `validateRegistry(data)`, `fusionMana(a,b,h,t,{master})`, `quoteFusion(pairId,h,t,{master})`, `coreEligibility(id,{coreMastery,characterLevel})`, `fusionEligibility(pairId,t,{coreMastery,fusionMastery})`, `legacyMastery(level,{preview:true})`, `checkModifiers(id,{form,runes,traits,runeSlots,masterRunes})`.

Beispiel:
```js
const sc=require('./spellcraft');
const p=sc.pairKey('hexblitz','kraftzug');
console.log(sc.quoteFusion(p,75,3));
console.log(sc.fusionEligibility(p,3,{coreMastery:{hexblitz:4,kraftzug:4}}));
```
`eligible` ist nur eine Prüfung der erfassten Voraussetzungen; kein Erwerb, kein Cast, keine Freischaltung. `executionReady` ist immer false. Der boolesche `master`-Parameter dient ausschließlich dem Kostenvergleich, nicht als Berechtigung für Meisterrunen. Alt-Rune-Besitz, Qualität, Slotzahlermittlung, Handwerksrechte, Ressourcen und tatsächliche Spielmechaniken sind nicht implementiert. Die neue Modifier-Matrix wird bewusst blockiert statt permissiv ausgefüllt. Bei den Altzaubern bildet die strukturelle Prüfung nur die belegten UI-Form-/Trait-Regeln ab, nicht den gesamten Host.

## Offene Nutzerentscheidungen
Ein bloßes „Weiter“ nach der Sammelabnahme gilt hier als Auftrag zur technischen Arbeit, nicht als Zustimmung zu den 77 vorgeschlagenen Zuordnungen oder Kostenkorrekturen. 52 aktive Konzeptpaare statt bedingter 122. Keine automatische Migration der Meisterschaftsstufen; Vorschau 1/5/10/15/20. F-033/F-036 Kostenbereich im Entwurf unverändert; Kostenrechner zeigt die originale Formel (5–8/4–7). Offene Widersprüche dürfen vor Laufzeitfreigabe nicht übersprungen werden. Stabile Host-ID-Zuordnung, vollständige neue Form-/Runen-/Trait-Matrix, abgeleitete Stufen-/XP-Regeln und Schutz vor unzulässigen Kombinationen offen. Die ursprünglichen Profile und Ablehnungen bleiben erhalten.

## Quellen
Original `Valcrest_Spellcraft_Research_1.5.zip`, `FUSIONSREGISTER_AUDIT_1.6.json`, `ALTPROFILE_ZUORDNUNG_1.6.1.json`, `ENTSCHEIDUNGEN_1.6.md`, `GESAMTAUDIT_1.6.md`; Altbestand aus `data/app/01-basis.js` im Main-Snapshot `c46ab8b9432612ee90de8580d900cd48de08b3a7`, CORES/FUSION/FORMS/RUNES/TRAITS (L323–399), Form-/Trait-Regeln (spFoliant, traitOK) und Meisterschaftsschwellen (L599). Parallele Branches ungeprüft.

## Nächster Schritt
Cast-/Resource-/Effect-Vertrag: validieren → Kosten reservieren → autoritativ ausführen → atomar bestätigen/abbrechen → bestätigte Ereignisse an DM. Konzentration, Spielzeit, Persistenz, Reaktionen und Schadenspipeline ergänzen. Keine Spielstands- oder Host-Integration vor Freigabe und Adaptertests.

## Erweiterung 1.6.4
Siehe `CAST_CONTRACT_1.6.4.md` und `test_cast.js` für den isolierten Cast-Piloten F-029. Keine Host-Freigabe.

## Update 1.6.5
See DAMAGE_CONTRACT_1.6.5.md and TESTS_*1.6.5.txt. Run `node test_damage.js` in addition to the three previous suites. New standalone damage/shield engine, 10 elemental shield casts, barrier intercept and prepared counter settlement. Host integration, reaction preparation and specialist shield effects remain pending. Earlier sections describe historical status.

## Update 1.6.6
See EFFECT_CONTRACT_1.6.6.md and TESTS_*1.6.6.txt. Unified effect view, host-only lifecycle transitions, concentration release/defeat, nullzone suppression/restore and renderer-neutral persistent replacement frame. No duplicate state or host integration. Run `node test_effect.js` in addition to previous suites.

## 1.6.7 Combat Chronicle
New `combat_chronicle.js` and `narrator_adapter.js`, automatic transaction logging in cast/damage/effect/round entry points when initialized before combat. See `CHRONICLE_CONTRACT_1.6.7.md`. `node test_chronicle.js` runs the new suite; `node example_chronicle.js` produces a concrete resolved fixture. All existing tests rerun. No host changes.

## Aktueller Stand 1.6.8 (maßgeblich gegenüber älteren Abschnitten)
`reaction_engine.js` implementiert Vorbereitung, Mana-Escrow, Reaktionsfenster, Gegenzauber, Sphärenkonter mit Damage Pipeline sowie protokollierte Brillanzprüfung. `REACTION_CONTRACT_1.6.8.md` beschreibt API und offene Host-Bedingungen. `node test_reaction.js` – 32 Tests, insgesamt 206 neue/moderne Modultests. Alle sieben Testsuiten mit `bash run_tests.sh` ausführbar. `registry.json.execution` ist weiterhin das konservative Konzeptregister, kein aktueller Laufzeit-Freigabeschalter; tatsächlich ausführbare Pfade sind die Pilot-Cast-/Reaction-APIs. Vollständige Host-Integration nicht erfolgt.

## Aktueller Stand 1.6.9
Maßgeblich: `MODULE_CONTRACT_1.6.9.md`, `EXECUTION_STATUS_1.6.9.json`, `TESTS_ALL_1.6.9.txt`. Neue Module: Control/Nullzone, Schild-Zusatzadapter, gemeinsame Modulare Transaktion, Temporal und Summon. Teststart weiterhin `bash run_tests.sh`; zusätzlich 35 modulare Testgruppen. Ältere README-Abschnitte bleiben historische Dokumentation. Keine Live-Integration, keine Git-Änderung.

## 1.6.10
Siehe SUMMON_CONTRACT_1.6.10.md: neue Originalwert-Skalierung und Fähigkeitsschranken. Vorherige fixe LP-Werte superseded. Tests: 247 Spellcraft + 55 Forschung/Hextech = 302. Nur synthetische Kreaturendaten, Host-Katalog und Kampfauflösung offen.

## 1.6.11 – Force / Gravity
`force_engine.js`, `gravity_engine.js`, `test_force.js` und `FORCE_GRAVITY_CONTRACT_1.6.11.md`: lokale Host-bestätigte Bewegungsauflösung und horizontale Feldmathematik, 22 neue Tests. F-033 weiterhin kein wirkbarer Cast; offene Kosten, echte Feldregistry, Höhen, Mehrfeldkörper, Kollision/Fallschaden und Hostintegration nicht abgeschlossen. Aktueller Status in EXECUTION_STATUS_1.6.11.json.

## 1.6.12 – Material / Magnetism
`material_engine.js`, `magnetism_engine.js`, `test_magnetism.js` und `MAGNETISM_CONTRACT_1.6.12.md`: F-035 Cast, stationäres Konzentrationsfeld, Materialprüfung, Objektbewegung und Entwaffnung nach bestätigter Host-Stärkeprobe. 23 neue Tests. Wurf, Induktion, Projektil-/Schadens-/Inventaradapter und Live-Integration offen. Aktueller Status: EXECUTION_STATUS_1.6.12.json.

## 1.6.13 – Acoustic
`acoustic_engine.js`, `test_acoustic.js`, `ACOUSTIC_CONTRACT_1.6.13.md`: lokale Schallimpulse, Stillefeld, Echohinweise und atomarer Sonic Boom mit Damage/Force/Status. 25 neue Tests. Resonanzbruch, anhaltende Schallwellen, reale Host-Proben, Beschwörungsschäden und weitere Adapter offen. Aktueller Status in EXECUTION_STATUS_1.6.13.json.

## 1.6.14 – Structure
`structure_engine.js`, `test_structure.js`, `STRUCTURE_CONTRACT_1.6.14.md`: 015/016/Resonanzbruch lokale Objekt-Casts, gemeinsamer Strukturschaden, Hindernisfreigabe und persistente Zerfall-Kennzeichnung. 24 neue Testgruppen, 341 Spellcraft + 55 Forschung/Hextech = 396. Status `EXECUTION_STATUS_1.6.14.json`. Kein Live-Host, keine fehlende Materie, kein Kreaturenschaden.

## 1.6.15 Treatment Engine
World-Ritual-Prototyp für F-022 und F-031, gemeinsamer hostbestätigter Kampfheal. Siehe TREATMENT_CONTRACT_1.6.15.md. Kein Live-Host, kein neuer Renderer. `bash run_tests.sh` enthält die 23 neuen Prüfungen.

## 1.6.16 Vitality Engine
019 Segen der Vitalität als lokaler Mehrziel-Cast, Lifecycle/Chronicle, Refresh, Nullzone und Bann. Gemeinsame Heilung und hostbestätigte Regeneration; Vorschau für Umkehr, Lebensbastion und Schadensanteile. 30 neue Tests (394 + 55 = 449); keine weiteren Fusionen freigegeben. Siehe VITALITY_CONTRACT_1.6.16.md und EXECUTION_STATUS_1.6.16.json.

## 1.6.17 Perception Engine
ERK-01/02/03 lokale Cast-Pfade, private Wissensprojektion, Signaturanker, hostbestätigte Messung und Lifecycle. 32 neue Testgruppen (426 + 55 = 481). Siehe PERCEPTION_CONTRACT_1.6.17.md und EXECUTION_STATUS_1.6.17.json. Welt-, Save-, Viewer- und tatsächliche Detektionsadapter offen. Keine Live-Integration.

## 1.6.18 Optics & Projectile
`ray_engine.js`, `optics_engine.js`, `projectile_engine.js`: reine Host-Planer, Reflexion, Snellius, Totalreflexion, Strahlteilung/Dispersion, begrenzte optische Wege, erste Projektilkollision und Sichtprojektion. Keine neue Cast-Freigabe (F-036 Kostenkonflikt offen), keine Waffenwurf-/Schadenstransaktion. 42 neue Prüfungen, 468 Spellcraft + 55 Forschung/Hextech = 523; 5.400 zusätzliche numerische Fälle. Vertrag `OPTICS_PROJECTILE_CONTRACT_1.6.18.md` und Statusdatei beachten.

## 1.6.19 – Environment und Kosten
F-033/F-036 lokale Casts mit kanonischer Kostenformel; reine Kostenkonflikte zum Playtest verschoben. environmental_engine.js delegiert an Hostmodule; Tests mit Mocks. ENVIRONMENT_COST_CONTRACT_1.6.19.md und EXECUTION_STATUS_1.6.19.json maßgeblich. 493 + 55 = 548 Testgruppen.

## 1.6.20 – Projectile Impact
`projectile_impact.js` interner physischer Treffermodul-Baustein, `damage_engine.strikeBarrier` gemeinsame Barrierenauflösung, F-035 Entwaffnung+unmittelbarer Wurf mit gleicher UID und atomarem Commit. 24 neue Tests (517+55=572). Siehe PROJECTILE_IMPACT_CONTRACT_1.6.20.md und EXECUTION_STATUS_1.6.20.json. Keine Live-Integration.

## 1.6.21 – Companion Combat
Gemeinsamer hostbestätigter Nahkampf-Angriff einer Beschwörung gegen regulären Akteur. Schadensskalierung, normale Widerstände/Schilde/Konzentration, gemeinsames Bewegungs-/Angriffsbudget, Chronicle-Zuordnung. Statusbestätigungsadapter ab III; Spezialfähigkeitsgate ab IV unverändert, Ausführung noch offen. 20 neue Tests, 537+55=592. COMPANION_COMBAT_CONTRACT_1.6.21.md und EXECUTION_STATUS_1.6.21.json beachten. Kein Live-Host.

## 1.6.22 – Summon Target
`combatant.js` gemeinsame Identität, eingehende Schadensauflösung über Damage/Projectile/Companion/Sonic Boom. Native Schildpools und optionale skalierte Originalresistenzen, individuelle Entfernung bei 0 LP, Statusbereinigung und Replay nach Entfernung. 26 neue Prüfungen (563+55=618). Siehe SUMMON_TARGET_CONTRACT_1.6.22.md. Kein Live-Host.

## 1.6.23 – Creature Ability
`creature_ability.js`: persistente Statusprofile aus normalisierten Originaldaten, Statusdauer und Ablauf, Kontakt-Spezialfähigkeit statt Angriff ab Kernlevel IV, Bewegungssperre, Herkunft und Replay. 20 neue Prüfungen (583+55=638). CREATURE_ABILITY_CONTRACT_1.6.23.md und EXECUTION_STATUS_1.6.23.json. Periodischer Giftschaden und Live-Host offen.

## 1.6.24 – Periodic Damage
Persistente Original-Tickprofile, einmalige Skalierung, gemeinsame Damage Engine und atomarer Zielrundenablauf mit Provenienz auch nach Ende des Summons. 20 neue Tests (603 Spellcraft + 55 Forschung/Hextech = 658). PERIODIC_DAMAGE_CONTRACT_1.6.24.md und EXECUTION_STATUS_1.6.24.json beachten. Synthetische Originalprofile, keine Live-Integration.

## 1.6.25 – Elemental Companions
14 bedingte Fusions-Casts aus autoritativen Originalprofilen, 11 elementare Nahkampfpfade, Fusionsprovenienz im periodischen Schaden, bewegliche Licht-/Schattenprojektion auf Host-Beleuchtung. 20 neue Tests (623+55=678). ELEMENTAL_COMPANION_CONTRACT_1.6.25.md und EXECUTION_STATUS_1.6.25.json beachten. Drei funktionale Gefährten nur Cast/Lifecycle. Originaldaten, Spezialaktionen, Umwelt-Commit und Live-Anbindung offen.

## 1.6.26 – Global Status Sources / Environment Commit
Gemeinsame Statusanwendung für sechs weitere Quellarten, vorhandener Tick-/Damage-Scheduler und Provenienz; privater atomarer Umwelt-Commit auf bestehenden Host-Schnittstellen, öffentliche gefilterte Diffs. 32 neue Testgruppen (655+55=710). STATUS_ENVIRONMENT_CONTRACT_1.6.26.md beachten. Noch keine reale Hostkopplung oder zusätzliche Zauberfreigaben.

## 1.6.27 – Companion Support
`companion_support.js`: bedingte Originalprofil-Heilfähigkeit des Lebenshüters ab Kernlevel IV, gemeinsame Treatment-Heilung für Akteure und verbündete Summons, persistentes Besitzerbudget pro Kampf, atomare Aktion und Chronicle/VFX. 18 neue Tests (673+55=728). Siehe COMPANION_SUPPORT_CONTRACT_1.6.27.md und EXECUTION_STATUS_1.6.27.json. Keine echten Originaldaten oder Live-Anbindung.

## 1.6.28 – Companion Force
`companion_force.js`: bedingter Einzelziel-Rückstoß von Arkanelementar und Windelementar ab Kernlevel IV; bestehende Force Engine, Originalprofil, einmalige Distanzskalierung, gemeinsame Kreaturenaktion und atomarer Commit mit Chronicle/VFX. 20 neue Tests (693+55=748). COMPANION_FORCE_CONTRACT_1.6.28.md und EXECUTION_STATUS_1.6.28.json beachten. Kein zusätzlicher Kollisionsschaden, keine echten Originaldaten oder Live-Anbindung.

## 1.6.29 – Elemental Chain
`elemental_chain.js`: wiederverwendbare Host-Pfadvalidierung und bedingter Blitzgefährten-Kettenangriff ab Kernlevel IV über die Damage Engine. 25 neue Tests (718+55=773). Vertrag ELEMENTAL_CHAIN_CONTRACT_1.6.29.md; keine Liveintegration, keine neuen Kerne.

## 1.6.30 – Companion Nature
`companion_nature.js`: bedingte Originalprofil-Frost-/Wurzelkontrolle und passive Natur-Selbstregeneration ab gelerntem Kernlevel IV, gemeinsame Status-, Treatment- und Vitality-Tick-Logik, atomare Chronicle/VFX. 20 neue Tests (738+55=793). Siehe COMPANION_NATURE_CONTRACT_1.6.30.md und EXECUTION_STATUS_1.6.30.json. Kein Live/Git, keine neuen Kerne.

## 1.6.31 – Companion Guard
`companion_guard.js`: Originalprofil-Schutz für Erdelementar und Lebenshüter, globaler Schildpool, gemeinsame Damage-/Effect-Engine, Persistenz und Chronicle. 25 neue Tests, 763+55=818. COMPANION_GUARD_CONTRACT_1.6.31.md und EXECUTION_STATUS_1.6.31.json. Kein Git-/Live-Eingriff.

## 1.6.32 – Life Drain
`life_drain.js` and `summon_engine.lifeDrain`: conditional blood elemental special at learned core IV+, trusted host original drain percentage, shared companion attack / damage / treatment transaction, actual LP loss only. 25 new tests. See LIFE_DRAIN_CONTRACT_1.6.32.md and EXECUTION_STATUS_1.6.32.json. No live or Git changes.

## 1.6.33 – Companion Disruption
Bedingte Originalprofil-Feldstörung des Leerenelementars ab gelerntem Kernlevel IV. Kanonischer Effekt-Lebenszyklus, bestätigter Widerstand, gemeinsame Kreaturenaktion, Schutz-/Sicht-/Reichweitenprüfung, Chronicle/VFX und Save-Replay. 29 neue Tests, 817+55=872. COMPANION_DISRUPTION_CONTRACT_1.6.33.md und EXECUTION_STATUS_1.6.33.json beachten. Keine Live-/Git-Integration.

## 1.6.34 – Companion Light & Shadow
`companion_light.js`: bedingte passive Blendung durch Lichtelementare ab gelerntem Kernlevel III, gemeinsame Aura-Beiträge, Originalstatusdauer, Host-Sicht/Wurf/Resistenz, persistente Einmalprüfung pro Ziel/Runde und interner Dunkelsicht-/Blendungsadapter. 20 neue Tests, 837+55=892. Siehe COMPANION_LIGHT_CONTRACT_1.6.34.md und EXECUTION_STATUS_1.6.34.json. Keine Git-/Live-Integration.

## 1.6.35 – Companion Essence
`companion_essence.js`: bedingte astrale Durchquerung, Originalprofil-Immunitäten, physischer/Schatten-Nahkampf für Knochenwächter. Keine Totenhebung, keine neuen Cast-Pfade. 28 neue Tests, 865+55=920. COMPANION_ESSENCE_CONTRACT_1.6.35.md und EXECUTION_STATUS_1.6.35.json.

## 1.6.36 – Global Corpse Registry / V-027
`corpse_registry.js`: conditional Totenhebung variant of existing Bone Guardian, trusted unique body/death registration, separate approved undead animation snapshot, shared summon creation and permanent spent tombstone on every termination, monotone existing loot marker, private state and confirmed events. 34 new tests, 899+55=954. See CORPSE_REGISTRY_CONTRACT_1.6.36.md and EXECUTION_STATUS_1.6.36.json. Host world-save, death/loot adapters and real profiles open; no new core or live/Git changes.

## 1.7.0 – Evidence-based Spell Catalogue Audit
`EXECUTION_AUDIT_1.7.0.json`, `ZAUBERKATALOG_AUDIT_1.7.0.csv/.md`, `AUDIT_CONTRACT_1.7.0.md`. Trace real successful regression starts, compare mana deductions, classify legacy vs approved no-cast vs local positive test. Fix missing F-035 central delegation, 3 new regression tests. 902+55=957 groups. No live or Git changes.

## Current continuation: 1.7.7
Use `AUDIT_CONTRACT_1.7.7.md`, `ROADMAP_1.7.7.md`, the five new contracts, and the latest execution matrix. This directory is the newest local working source; previous README sections document the historical foundation. Nine approved cores remain without cast due to missing original detail rules. No live integration or Git change.

## Aktuell 1.7.8a (Sammelwelle)
Verbindlicher Arbeitsstand: `LOCAL_COMPLETION_CONTRACT_1.7.8a.md`, `EXECUTION_AUDIT_1.7.8a.json`, `ROADMAP_1.7.8a.md` und das aktuelle Entscheidungsprotokoll. Alle acht zuvor fehlenden registrierten Grundkerne besitzen lokale Cast-Pfade; nicht alle Detailaktionen und Hostadapter sind abgeschlossen. Run `bash run_tests.sh`. Frühere README-Abschnitte sind Archiv.
