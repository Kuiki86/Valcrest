# Spellcraft 1.7.19 · Vertrag für Discovery #143

Stand 13.12.2026. Nur im Entwurf #142. Gemeinsame Prüfung mit Discovery 91850df27f0cdb52b449389b6b28f353c1f2605b, Spellcraft-Basis fc8a18cddf74eaec6d35b22a75cf900a36729994 und Host c46ab8b9432612ee90de8580d900cd48de08b3a7. [Beispiel](example.json) enthält einen Auszug und eine echte Messung auf einem Testzustand.

## Zuständigkeiten

Discovery liefert Fragen, Neuheitsvergleich, Qualität, Vorschlagspfad, Berechtigungsprüfung, Inventorum und GitHub-Outbox. Der Host authentifiziert, prüft die Belege und speichert. Spellcraft kennt weder Tokens noch Git-Ziele. Die Ports sind CommonJS-Module für Node 24. Nur der optionale Vertragstest lädt Discovery. Keine zweite Implementierung der Gewichtung oder der vorgeschlagenen 85-Punkte-Schwelle. Fehlende Funktionen gehören nach Prüfung in den Innovation-Pfad. Ein unvollständiges Register beweist weder eine neue Idee noch eine fehlende Funktion.

## Lesende Schnittstellen

```js
// Nach dem Zusammenführen aus integration/spellcraft/ports
import catalog from './catalog.js';
import {createRegistry} from '../../discovery/registry.mjs';
import {compareNovelty,resolveSchool} from '../../discovery/discovery.mjs';
const registry = createRegistry(catalog.snapshot());
const spells = catalog.spellSnapshot();
const school = resolveSchool(draft, registry);
const review = compareNovelty(draft, spells);
```

- snapshot() liefert Schulen, Forschungsdisziplinen und 33 anhand lokaler Module identifizierte Fähigkeiten. Alle sind prototype. Leere Operationen bedeuten keine zugelassene Ausführung über diesen Adapter. Der Vertrag von #143 versteht außerdem implemented und planned. Wir stufen keine lokalen Funktionen eigenmächtig hoch. complete bleibt false. Ein fehlender Eintrag ist unbekannt. Die Katalogrevision bindet Engine, Adapter und Hostdaten. Bei Wechsel alle Belege und Berechtigungen neu prüfen.
- spellSnapshot() liefert 207 Einträge aus 59 Kernen, 144 Fusionswirkungen, zwei Varianten und zwei Strukturformen. Alle 45 historischen Hosteinträge sind nach ID, Element und Grundmana abgeglichen. Die produktive Ausführung der 35 Basiskerne bleibt ungeprüft. Eintrag ohne vollständig abgebildete Mechanik hat draft=null. Die 25 typisierten Einträge unterstützen einen strukturellen Vergleich. Preis, Grafik und Name ersetzen keine Wirkungsidentität. Beispielsweise bleiben pair:012:018:ALT-029 und pair:012:018:ALT-051 getrennt. coreRoles entspricht der ursprünglichen Reihenfolge. Die exakten Kosten liefert fusion_engine.quote.
- combatSnapshot() führt die elf Sonderaktionen und Cooldowns aus combat_balance.json. Kein allgemeiner ausführbarer Taktikadapter.
- resolveEffect(primarySchoolId,effectId) verwendet zuerst die bestehende Schule und ihr Elementmotiv, dann das lokale Effektprofil. assetId ist der Dateistamm unter img mit Endung .webp. Sechs Kampfdisziplinen verwenden das physische Motiv. 19 Magieschulen stammen aus SCHOOLS. Die acht Forschungsdisziplinen stehen separat. Mentor-IDs aus MENTORS oder belegte NPC-Bildkennungen über die in SUBJ unterrichteten Kerne sind unterschiedliche Namensräume. NPC-Bildkennungen sind keine Zugriffsrechte auf Figurenwissen. Wo kein Beleg vorliegt, bleibt die Liste leer. Keine neue Schulleiterfigur angelegt. Zweitschulen ergänzt Discovery.
- host_index.py erzeugt host.json ohne Ausführung von Hostcode. Im vollständigen Git-Checkout mit python3 host_index.py <geprüfte-Commit-ID> ausführen, Ausgabe vergleichen und vor einer Änderung prüfen.

## Ausführung und Messung

runtime.js exportiert run, simulate, balanceCompare und chronicle. run ist intern für den vertrauenswürdigen Host. Es gibt keine öffentliche Rohbefehlsschnittstelle. Vollständige Beispiele für binding, action und Testzustand stehen in fixtures.cjs. Diese Datei ist ausschließlich für Tests.

| Capability | Operationen und Grenzen |
|---|---|
| classic_fusion, status_source_engine | damage und gegebenenfalls apply mit registriertem Element und Zustand. Zehn alte Elementfusionen, ein Ziel. Vorhandene Freischaltung nötig. |
| shield_engine | elementShield für zehn Schilde, nur Selbstziel |
| vitality_engine | steadfast, light, bastion, sharing für bestätigte Verbündete innerhalb der bestehenden Ranggrenzen |
| equipment_engine | corrosion für einen bestätigten ausgerüsteten Gegenstand |

Nur Kampf, Rang I bis IV, eine Aktion pro Anfrage. parameterProfileId verweist auf die konkrete Wirkung. Profil, Zieltyp und Operationsfolge müssen exakt passen. Keine freien Parameter oder beliebigen Kombinationen. Ein nicht unterstützter Vorgang bleibt gesperrt. Die Fusionsengine prüft Meisterschaft, Mana und Aktion. Die experimentelle Meisterschaft einer konkreten Fusion wird nur auf einer Kopie für einen Aufruf eingesetzt. Keine permanente Kernfreischaltung. Der Host bestätigt Sichtweg, Zielberechtigung, Reichweite, Würfe, Widerstand und Abklingzeit aus dem aktuellen Zustand. Bei aktiver Abklingzeit oder fehlender Unterstützung für deren Fortschreibung kein persönlicher Cast.

simulate(plan, fixturesByScenario) nimmt einen von #143 erzeugten Plan und je Szenario einen frischen isolierten Kampf mit binding und action. Gleiche Wirkung pro Plan, deterministische Würfel, keine Speicherung. Gemessen werden tatsächliche LP-Verluste, Ressourcen, Aktionen, Ziele, Status und gegebenenfalls Haltbarkeitsverlust. Reichweite und Cooldown sind Hostvorgaben. Fehlende Messwerte bleiben offen. Neun Szenarioarten sind profilabhängig erprobt. Kampf-Welt-Wechsel bisher nur für eine sofortige Wirkung ohne Folgeeffekt. Boss und Umwelt/Wetter sind unsupported. Die volle Matrix bleibt unvollständig. Kein Zusammenrechnen von Teilprüfungen verschiedener Zauber.

balanceCompare({sample,references,policy,approvedVersion,registry,evaluateBalance}) übergibt nur passende, revisionsgleiche Messungen für denselben Rang, Seed und Fall an #143. Der Host muss Herkunft, Vergleichbarkeit und Policy authentifizieren. Lokale Prototypen erhalten keinen produktiven Vergleich. chronicle(state,canSeeEvent) gibt nur freigegebene Schadens-, Heilungs-, Schild- und Zustandsfelder in Chronikreihenfolge aus. Ohne Sichtprüfung keine Ausgabe. Keine Quittungen, Forschungsdaten oder ungefilterten Ereignisse an den DM.

## Autorisierung und Migration

host.js exportiert researchEvidence(record,binding) und createHost({authenticate,read,commit,authorizeExperimentalUse,random}). Die Forschung prüft Entdecker, Ziel, Wirkung, Abschluss-ID und Revisionen sowie Seed und höchste Hilfestufe 0–3. Die vorhandenen Übungen weigh, mirror und nodeRead werden bei übergebener Übung nachgerechnet. Der Host muss den Abschluss und die Zuordnung von Seed und Aufgabe belegen. Keine XP-Vergabe durch diesen Adapter.

transact(session,{requestId,discoveryId,expectedRevision,kind}) akzeptiert ausschließlich cast oder migrate. authenticate(session) liefert die Figuren-ID. read(actorId,discoveryId,requestId) liefert eine konsistente Kopie mit save, actorId, epoch, revision und je nach Pfad binding, bindingDigest, research, action, securityVerified, authorization oder approval. Nur serverseitig verifizierte Profile, Nachweise und Freigaben verwenden. Der Digest prüft auf Veränderung, er ist keine Signatur. authorizeExperimentalUse stammt aus experimental.mjs und wird bei jedem neuen Versuch nach der Sicherheitsprüfung aufgerufen. random(sides) ist die Würfelquelle des Hosts.

commit({actorId,epoch,expectedRevision,revision,save,key}) muss Berechtigungsstand und Spielstand atomar vergleichen, beim Erfolg die ganze Kopie einschließlich Kampf-Outbox und Quittung speichern und true liefern. Bei Widerruf, bearbeitetem Profil oder neuen Regeln muss sich epoch ändern. Ein Replay liefert nur die bisherige Quittung. Gleichzeitige Aufrufe dürfen nur einmal speichern. Die vorhandene Spielseite liefert diesen Serververtrag noch nicht. save.combat benötigt die autorisierte Spellcraft-Kampfprojektion. Kein direktes Überschreiben des nativen Kampfformats. Keine zusätzliche Spielstanddatenbank.

D03/A gilt hier für kompatible konkrete Fusionen außerhalb des Kampfes, ohne laufende Effekte und mit bestätigtem offiziellem Profildigest. save.spellcraft.experimental[discoveryId] enthält den persönlichen Rang. Die Migration entfernt den experimentellen Eintrag, übernimmt die offizielle ID und den höheren kompatiblen Rang, keine Addition. Darstellung und Kosten kommen anschließend aus dem offiziellen Register. Keine weiteren Belohnungen. Eine ungeklärte oder überschießende Meisterschaft blockiert die Übernahme ohne Datenverlust.

## Prüfung und Reihenfolge

Zuerst #126–134, dann #135 über #129 bis #139, #140 über #131 und #141 berücksichtigen. #131 hat beim direkten Einspielen zwei bekannte Konfliktstellen. Für den lokalen Vergleich wurde der bereits aufgelöste Sammelstand 3a46dd7 plus #141 b20da24 verwendet. Einzel- und Sammeländerungen niemals doppelt einspielen. #39 und #76 nur auf Pfade geprüft. Von den 19 weiteren offenen PRs überschreibt keiner Dateien von #142. #143 bleibt eigenständig.

```bash
bash integration/spellcraft/verify.sh
node --test integration/discovery/*.test.mjs
node integration/spellcraft/ports/discovery.contract.mjs integration/discovery
node integration/spellcraft/ports/host.contract.cjs .
```

Die letzten beiden Prüfungen laufen auch automatisch in verify.sh, wenn die jeweiligen Nachbarverzeichnisse vorliegen. Für die Integrationstests wird ein vollständiges Testverzeichnis benötigt. Der Positivtest der Freigabe verwendet ausdrücklich eine simulierte vollständige Registry und simulierte Sicherheitsprüfung.

## Offene Spielentscheidungen

1. Neue Nutzungen sind nach Widerruf gesperrt. Ob bereits laufende Effekte regulär auslaufen oder sofort enden, entscheidet die Spielleitung. Dieser Adapter entfernt sie nicht eigenmächtig.
2. Inkompatible Meisterschaft oder Rang oberhalb des offiziellen Limits bleibt bis zur Entscheidung vollständig erhalten. Keine Umwandlung, Kürzung oder Entschädigung ohne Beschluss.

## Testprotokoll · 13.12.2026

| Prüfung | Ergebnis |
|---|---|
| verify.sh in gemeinsamer Arbeitskopie | Bestanden, 1.250 Spellcraft-, 35 Forschungs- und 20 Hextech-Gruppen sowie 66 zusätzliche Fusionsprüfungen |
| ports.test.cjs | 18/18 bestanden, einschließlich aller 25 typisierten Profile, Rollen, deterministischer Seeds, Abbruch, Übernahme und Sichtfilter |
| discovery.contract.mjs gegen #143 | 24/24 bestanden, einschließlich Ablehnung veralteter oder fremder Berechtigungen und konkurrierender Schreibvorgänge |
| Discovery-Gesamtlauf unter Node 24 | 154/154 bestanden, einschließlich beider Vorschlagspfade |
| host.contract.cjs | Bestanden für Gosse, Novize und Knappe, je ein frisch vom Host erzeugter Spielstand vor und während des Kampfes |
| DM- und Kampfbrückentests | 12 DM-Skripte und combat-host-bridge.cjs bestanden |
| Volle Szenariomatrix | Absichtlich unvollständig. Boss und Umwelt nicht unterstützt. Fehlende Messungen sperren die Freigabe |
| Aktueller Browserlauf | Nicht ausführbar, Chromium-Programm fehlt |
| Private Bestands-Spielstände, produktive Authentifizierung, echte CAS-Persistenz, Live-Gateway | Nicht ausgeführt, keine entsprechenden Eingaben oder Hostdienste angebunden |

In der Entwicklung schlugen zunächst Tests mit unvollständigem Heilungsereignis, falschem erwarteten Widerrufscode, geteilter Testkopie und fehlender historischer Freischaltung fehl. Nach Korrektur der Testdaten und der isolierten Hostkopie gab es im abschließenden Lauf keine fehlerhaften Testfälle. Der historische Audit aus 1.7.15 läuft weiterhin separat.
