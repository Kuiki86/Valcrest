# Spellcraft 1.7.27 · Vertrag für Discovery #143

Stand 14.12.2026. Nur im Entwurf #142. Gemeinsame Prüfung mit Discovery c50e080d1b454d60d44f9fddda33ebd55771da47, Spellcraft-Basis fc8a18cddf74eaec6d35b22a75cf900a36729994 und Host 26c3aa2282c68842d3d3f7185cc13770e57206a2. [Beispiel](example.json) enthält einen Auszug und eine echte Messung auf einem Testzustand.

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

- snapshot() liefert Schulen, Forschungsdisziplinen und 34 anhand lokaler Module identifizierte Fähigkeiten. Alle sind prototype. Leere Operationen bedeuten keine zugelassene Ausführung über diesen Adapter. Der Vertrag von #143 versteht außerdem implemented und planned. Wir stufen keine lokalen Funktionen eigenmächtig hoch. complete bleibt false. Ein fehlender Eintrag ist unbekannt. Die Katalogrevision bindet Engine, Adapter und Hostdaten. Bei Wechsel alle Belege und Berechtigungen neu prüfen.
- spellSnapshot() liefert 207 Einträge aus 59 Kernen, 144 Fusionswirkungen, zwei Varianten und zwei Strukturformen. Alle 45 historischen Hosteinträge sind nach ID, Element und Grundmana abgeglichen. Die produktive Ausführung der 35 Basiskerne bleibt ungeprüft. Eintrag ohne vollständig abgebildete Mechanik hat draft=null. Die 172 typisierten Einträge unterstützen einen strukturellen Vergleich. Preis, Grafik und Name ersetzen keine Wirkungsidentität. Beispielsweise bleiben pair:012:018:ALT-029 und pair:012:018:ALT-051 getrennt. coreRoles entspricht der ursprünglichen Reihenfolge. Die exakten Kosten liefert fusion_engine.quote.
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
| fusion_rules | Zwölf Erkenntnisse aus ERK-01, ERK-02 und ERK-03 mit Leserbindung |
| strengthening_engine | STR, GES, KON und INT als fest gebundene Einzelwirkungen |
| structure_engine | heat, brittle, electrolysis, decouple, sealBreak und decay an einem Strukturziel |
| equipment_engine | corrosion für einen bestätigten ausgerüsteten Gegenstand |

Nur Kampf, Rang I bis IV, eine Aktion pro Anfrage. parameterProfileId verweist auf die konkrete Wirkung. Profil, Zieltyp und Operationsfolge müssen exakt passen. Keine freien Parameter oder beliebigen Kombinationen. Ein nicht unterstützter Vorgang bleibt gesperrt. Die Fusionsengine prüft Meisterschaft, Mana und Aktion. Die experimentelle Meisterschaft einer konkreten Fusion wird nur auf einer Kopie für einen Aufruf eingesetzt. Keine permanente Kernfreischaltung. Der Host bestätigt Sichtweg, Zielberechtigung, Reichweite, Würfe, Widerstand und Abklingzeit aus dem aktuellen Zustand. Bei aktiver Abklingzeit oder fehlender Unterstützung für deren Fortschreibung kein persönlicher Cast.

simulate(plan, fixturesByScenario, probe) nimmt einen von #143 erzeugten Plan und je Szenario einen frischen isolierten Kampf mit binding und action. Gleiche Wirkung pro Plan, deterministische Würfel, keine Speicherung. Gemessen werden tatsächliche LP-Verluste, Ressourcen, Aktionen, Ziele, Status und gegebenenfalls Haltbarkeitsverlust. Reichweite und Cooldown sind Hostvorgaben. Fehlende Messwerte bleiben offen. Neun Szenarioarten sind profilabhängig erprobt. Kampf-Welt-Wechsel bisher nur für eine sofortige Wirkung ohne Folgeeffekt. Ohne isolierten Spielhost bleiben Boss und Umwelt unsupported. Mit Host gelten die Ergebnisse aus [Wellen 8–11](../INTEGRATION.md). Für die persönliche Nutzung gilt Entscheidung 26a. Kein Zusammenrechnen von Teilprüfungen verschiedener Zauber.

balanceCompare({sample,references,policy,approvedVersion,registry,evaluateBalance}) übergibt nur passende, revisionsgleiche Messungen für denselben Rang, Seed und Fall an #143. Der Host muss Herkunft, Vergleichbarkeit und Policy authentifizieren. Lokale Prototypen erhalten keinen produktiven Vergleich. chronicle(state,canSeeEvent) gibt nur freigegebene Schadens-, Heilungs-, Schild- und Zustandsfelder in Chronikreihenfolge aus. Ohne Sichtprüfung keine Ausgabe. Keine Quittungen, Forschungsdaten oder ungefilterten Ereignisse an den DM.

## Autorisierung und Migration

host.js exportiert researchEvidence(record,binding) und createHost({authenticate,read,commit,authorizeExperimentalUse,random}). Die Forschung prüft Entdecker, Ziel, Wirkung, Abschluss-ID und Revisionen sowie Seed und höchste Hilfestufe 0–3. Die vorhandenen Übungen weigh, mirror und nodeRead werden bei übergebener Übung nachgerechnet. Der Host muss den Abschluss und die Zuordnung von Seed und Aufgabe belegen. Keine XP-Vergabe durch diesen Adapter.

transact(session,{requestId,discoveryId,expectedRevision,kind}) akzeptiert ausschließlich cast, migrate, release oder revoke. authenticate(session) liefert die Figuren-ID. read(actorId,discoveryId,requestId) liefert eine konsistente Kopie mit save, actorId, epoch, revision und je nach Pfad binding, bindingDigest, research, action, securityVerified, authorization, approval, deployment oder revocation. Nur serverseitig verifizierte Profile, Nachweise und Freigaben verwenden. Der Digest prüft auf Veränderung, er ist keine Signatur. authorizeExperimentalUse stammt aus experimental.mjs und wird bei jedem neuen Versuch nach der Sicherheitsprüfung aufgerufen. random(sides) ist die Würfelquelle des Hosts.

commit({actorId,epoch,nextEpoch,expectedRevision,revision,save,key}) muss Berechtigungsstand und Spielstand atomar vergleichen, beim Erfolg die ganze Kopie einschließlich Kampf-Outbox und Quittung speichern und true liefern. Bei Widerruf, bearbeitetem Profil oder neuen Regeln muss sich epoch ändern. Ein Replay liefert nur die bisherige Quittung. Gleichzeitige Aufrufe dürfen nur einmal speichern. Die vorhandene Spielseite liefert diesen Serververtrag noch nicht. save.combat benötigt die autorisierte Spellcraft-Kampfprojektion. Kein direktes Überschreiben des nativen Kampfformats. Keine zusätzliche Spielstanddatenbank.

D03/A gilt hier für kompatible konkrete Fusionen außerhalb des Kampfes, ohne laufende Effekte und mit bestätigtem offiziellem Profildigest. save.spellcraft.experimental[discoveryId] enthält den persönlichen Rang. Die Migration entfernt den experimentellen Eintrag, übernimmt die offizielle ID und den höheren kompatiblen Rang, keine Addition. Darstellung und Kosten kommen anschließend aus dem offiziellen Register. Keine weiteren Belohnungen. Bei einem Überhang greift Entscheidung 27.

## Prüfung und Reihenfolge

Die Vorgänger #126–141 sind gemergt. Der aufgelöste Sammelstand und frühere Einzelstände dürfen nicht erneut eingespielt werden. #39 und #76 sind offen, #143 bleibt eigenständig. Vor der Übernahme den Zielstand und die gemeinsame Prüfung erneut abgleichen.

```bash
bash integration/spellcraft/verify.sh
node --test integration/discovery/*.test.mjs
node integration/spellcraft/ports/discovery.contract.mjs integration/discovery
node integration/spellcraft/ports/host.contract.cjs .
```

Die letzten beiden Prüfungen laufen auch automatisch in verify.sh, wenn die jeweiligen Nachbarverzeichnisse vorliegen. Für die Integrationstests wird ein vollständiges Testverzeichnis benötigt. Der Positivtest der Freigabe verwendet ausdrücklich eine simulierte vollständige Registry und simulierte Sicherheitsprüfung.

Für D03/A liefert der Host zusätzlich deployment mit verified=true und status=implemented. kind, id, maxRank, catalogRevision und digest müssen zur konkreten Fusion im aktuellen Katalog passen. approval.officialDigest muss denselben Digest enthalten. Ein lokaler Prototyp genügt nicht. Der Vertragstest verwendet eine künstliche Hostbestätigung und prüft recordApproval → prepareMigration → transact → finalizeMigration sowie die Wiederholung.

## Entscheidung 26 · Widerruf (C, D04)

Der Host ruft transact mit kind=revoke sofort oder beim Laden vor Fortschreibung des Spielstands auf. Nur read liefert revocation mit verified=true, actorId, discoveryId, profileId, discoveryRevision, epoch, requestId, decisionId, reason, inventory, provenanceVerified und adapterCoverageVerified. Beim erfolgreichen Speichern muss der Host epoch atomar auf nextEpoch erhöhen. Die Zuordnung muss zum persönlichen Eintrag und Auftrag passen. Der Client bestimmt keinen Schweregrad.

- routine und stale sperren neue Einsätze. Laufende Wirkungen enden regulär.
- exploit, critical-bug und security beenden zusätzlich die betroffenen Wirkungen sofort. Eine spätere Eskalation benötigt einen neuen Auftrag. Bereits verbrauchte Ressourcen und eingetretene Schäden bleiben unverändert.

Der Adapter kennzeichnet die Herkunft anhand von Figur, Entdeckung, Profil und Inhaltsrevision. Die bestehenden Engines entfernen zugeordnete Schilde, Zustände und Beiträge zu Vitalität und Korrosion. Fremde Anteile behalten ihre Restlaufzeit. Ohne Herkunftskennung lassen sich Altdaten nicht zuverlässig zuordnen. Vor der produktiven Übernahme müssen solche Bestände gesondert geprüft werden. Der Host speichert Widerruf, Kampfänderung, Ereignisse und Quittung gemeinsam.

Der Host injiziert in createHost unter discovery die Exporte aus revocation.mjs, spellcraft-bridge.mjs, integration.mjs, mastery.mjs und inventorum.mjs. revocation.js exportiert originKey, inventory und apply. inventory(save,decision) liefert die betroffenen Beiträge aus combat und suspendedCombat. Der Host ergänzt alle weiteren Quellen und bestätigt Vollständigkeit mit complete, saveRevision und epoch. Ohne vollständige Abdeckung niemals die beiden Prüfkennzeichen setzen. Die Discovery-Brücke plant die Maßnahmen. Nach Beendigung über die vorhandenen Engines prüfen verifySpellcraftRevocation und checkCleanup die erneut erfassten Bestände und Ergebnisse. Die Quittung ist erst nach erfolgreichem Commit gültig.

Bei unvollständiger Abdeckung, unbekannter Altzuordnung oder unbegrenzter regulärer Wirkung wird die Verarbeitung angehalten. Vor Tick und Wiederaufnahme host.assertCanAdvance(save) aufrufen. Nach Prüfung neuen Auftrag mit frischer Revision senden. Bei technischen Fehlern muss der Host bis zur erfolgreichen Wiederholung sperren. Der Beschwörungstest markiert eine bereits von der globalen Engine erzeugte Gruppe im Testspielstand. Die persönliche Freigabe neuer Beschwörungen bleibt gesperrt. Abhängige Auren und Blendung werden beim kritischen Widerruf berücksichtigt.

## Entscheidung 27 · Meisterschaft (A und C, Discovery D05/A)

Bei gleicher Skala zählt maximal der offizielle Höchstrang. Der höhere bereits erlernte Rang bleibt bestehen. Bei geänderter Wirkung ist eine bestätigte Zuordnung vom Typ reviewed-change erforderlich. Ohne kompatible Stufe bleibt die Quelle unverändert. Tatsächlich aufgezeichnete progress.scaleId und progress.xp bleiben privat erhalten. Teil-XP werden ohne festgelegte Umrechnung nicht umgebucht.

- read liefert discovery, mapping, approval und deployment aus dem authentifizierten Kontext. approval.masteryMappingDecisionId bindet die Entscheidung. Bei einem abweichenden Freigabekatalog bindet runtimeRevision den lokalen Katalog, digest das vollständige Profil mit dem freigegebenen maxRank. Das Limit darf die Implementierung nicht überschreiten.
- migrate lädt den persönlichen Eintrag mit lineageId und den aktuellen offiziellen Rang. prepareMigration mit reserveMigrationSupported und planMasteryMigration aus #143 müssen denselben Plan liefern. Die private Quittung enthält migrationBinding und masteryReceipt. Reserve, Rang, Freischaltung, Entfernung des Experiments und Quittung werden gemeinsam gespeichert. Kein XP- oder Gegenstandsbonus.
- release benötigt zusätzlich expectedReserveRevision, eine neue Katalogfreigabe und eine neue passende Entscheidung. planMasteryRelease und verifyMasteryReceipt verhindern die mehrfache Anrechnung. save.spellcraft.masteryReserves[discoveryId] enthält den aktuellen Stand. Die privaten portReceipts erhalten die Historie. register(session,discoveryId) ruft buildInventorum mit dem autorisierten Datensatz auf. Der Lesezugriff verwendet read(actorId,discoveryId,null).
- native.js exportiert createNativeProgression({authenticate,load,resolveEvidence,compareAndSwap,sealNativeSave,discovery}). Für discovery zusätzlich workflow.mjs und save-adapter.mjs einbinden. transact(session,request) erwartet zusätzlich expectedRunId. load(actorId,runId) liefert den verifizierten nativen Spielstand nach NATIVE_HOST.md aus #143. resolveEvidence(envelope,request) liefert serverseitige Freigaben. Der Adapter nutzt readDiscoveryProjection, createDiscoveryService und projectDiscoveryCommit. Erst der äußere compareAndSwap speichert den gemeinsam versiegelten Stand. Discovery nutzt createNativeLedgerSealer({openScope,createSharedSealer:game.createSealer}) aus native-ledger.mjs. Nur game.createSealer(open) ruft tx auf. Der gemeinsame Test verwendet ein simuliertes Backend und den echten Spielhost in einer Arbeitskopie. Produktive Authentifizierung, Sperre während offener Widerrufe und geräteübergreifende Speicherung bleiben Hostaufgaben. Keine privaten Quittungen an Client, DM oder GitHub senden.

## Testprotokoll · 14.12.2026

| Prüfung | Ergebnis |
|---|---|
| verify.sh in gemeinsamer Arbeitskopie | Bestanden, 1.250 Spellcraft-, 35 Forschungs- und 20 Hextech-Gruppen sowie 66 zusätzliche Fusionsprüfungen |
| revoke.test.cjs | 30/30 bestanden, darunter Eskalation, gemischte Quellen und Ablaufzeiten |
| ports.test.cjs | 31/31 bestanden, einschließlich aller 172 typisierten Profile, Rollen, deterministischer Seeds, Abbruch, Übernahme und Sichtfilter |
| discovery.contract.mjs gegen #143 | 47/47 bestanden, einschließlich Ablehnung veralteter oder fremder Berechtigungen und konkurrierender Schreibvorgänge |
| Discovery-Gesamtlauf unter Node 24 | 573/573 Testausführungen bestanden, einschließlich beider Vorschlagspfade |
| host.contract.cjs | Bestanden für Gosse, Novize und Knappe, je ein frisch vom Host erzeugter Spielstand vor und während des Kampfes |
| Discovery-Hosttests | 24/25 unverändert auf c50e080. Der letzte Test besteht separat mit aktualisierten Katalogzahlen (siehe INTEGRATION.md) |
| Wirkungsabhängige Matrix | 101 von 107 mit D06-Host vollständig, einschließlich Gewitter und Leerenblitz |
| Aktueller Browserlauf | Chromium bestanden. Arkanum mit Touch, Tastatur, Fokus, Nexus und Waage, Discovery-Prototyp sowie Host-Start bei 385 und 1280 Pixeln auf der Zweigbasis |
| Private Bestands-Spielstände, produktive Authentifizierung, echte CAS-Persistenz, Live-Gateway | Nicht ausgeführt, keine entsprechenden Eingaben oder Hostdienste angebunden |

In der Entwicklung schlugen zunächst Tests mit unvollständigem Heilungsereignis, falschem erwarteten Widerrufscode, geteilter Testkopie und fehlender historischer Freischaltung fehl. Nach Korrektur der Testdaten und der isolierten Hostkopie gab es im abschließenden Lauf keine fehlerhaften Testfälle. Der historische Audit aus 1.7.15 läuft weiterhin separat.

## Entscheidung 26a

Am 13.12.2026 freigegeben. Eine Simulation wird nur dann übersprungen, wenn das registrierte Wirkungsprofil sie ausschließt. Die Auswahl erfolgt im vertrauenswürdigen Host vor der Ausführung. Ein Testfehler bleibt ein Fehler. Fehlende oder technisch unmögliche Pflichtfälle bleiben unvollständig. Unbekannte Profile oder abweichende Szenarienkataloge werden abgewiesen.

```js
import scenarios from './scenarios.js';
import * as validation from '../../discovery/validation.mjs';
const simulationPlanner = scenarios.createPlanner(validation);
const {rules, plan, planId} = simulationPlanner.build(binding, seeds);
const {receipts, report} = simulationPlanner.execute(binding, seeds, fixturesByScenario);
```

scenarios.requirements(effectId) nennt alle elf Prüfarten mit Begründung. [Beispiele](example.json) zeigen Elementarschild, Gewitter, Erkenntnis, Stärkung und Strukturwirkung. 107 Operationen haben einen Kampfplan. 65 weitere sind reine Vorschauen. Für unbekannte oder unvollständig modellierte Fähigkeiten gilt keine pauschale Ausnahme. Neue Familien und geänderte Mechaniken benötigen eine fachliche Zuordnung vor der Freigabe.

| Prüfart | Gültigkeit im aktuellen Katalog |
|---|---|
| Einzelziel oder Gruppe | Selbstschutz und Einzelziel prüfen ein Ziel. Vitalität und Flächenerkenntnis prüfen mehrere Ziele. |
| Boss | Feindliche Zustände mit möglichen Immunitäten oder Kontrolle. Künftige Boss-Sonderregeln und prozentuale LP-Wirkungen müssen ebenfalls geprüft werden. |
| Wetter und Umgebung | Elementabhängige Schadensmodifikatoren aus WX und SEAS sowie Brennen. Das Motiv eines Schildes allein erzeugt keine Wetterwirkung. |
| Niedriger und hoher Rang | Rangabhängige Wirkungen und Kosten. Die zehn klassischen Grundprofile verwenden feste Würfel und Grundkosten. |
| Widerstand | Schadensresistenz, bestätigter Strukturwiderstand und bei Korrosion der Vergleich zwischen geschütztem und normalem Material über equipment_engine.loss. |
| Ausrüstung | Tatsächliche Gegenstandsänderungen durch Korrosion. |
| Wiederholung und Save/Reload | Immer |
| Kampf-Welt-Wechsel | Überdauernde Wirkungen in beiden Modi. Kein aktuelles typisiertes Profil ist für beide Modi freigegeben. |

createHost benötigt zusätzlich simulationPlanner. read liefert unter simulation die vom Host festgelegten seeds, authentifizierte receipts und verified=true. Die Freigabe in authorization.proof.simulationPlanId muss zur erneut berechneten planId passen. Die Planbindung umfasst Figur, Entdeckung und Revision, Wirkungsprofil, Policy, Katalog, Szenarien und Seeds. Der Hash ersetzt keine serverseitige Authentifizierung. Der Host gibt die Pflichtfälle niemals dem Client zur Auswahl. Die Auswertung nutzt ausschließlich assessSimulation aus #143. Einzelne Aufrufe von runtime.simulate dienen weiterhin Diagnosezwecken.

Die Vertragstests ohne Spielhost verwenden zwei Seeds pro Profil. 92 Profile bestehen ohne Spielhost. Neun weitere klassische Wirkungen brauchen den isolierten Spielhost. Sechs Befehlsprofile brauchen einen gesonderten Bossnachweis. matrix.contract.cjs prüft diese Fälle zusätzlich. Die lokale Abdeckung ist keine Freigabe für echte Spielstände. Widerruf und Meisterschaft sind in den Entscheidungen 26 und 27 geregelt.


## Entscheidung 28 · Gemeinsame Prüfung

Der Host stellt cprot je Ziel aus der laufenden Begegnung bereit. Keine Eingaben aus Entwurf oder DM übernehmen. Der isolierte Statuspfad berücksichtigt Betäubung und Einfrieren. Die Kontrolle läuft beim Host aus. Bei später genehmigten Ausnahmen ist die Gleichheit beider Pfade erneut zu prüfen.

Für D04 liest der Host nach erfolgreichem Speichern die private Quittung und den Bestand erneut. verifyCommittedSpellcraftRevocation aus #143 muss die aktuelle Epoche bestätigen. Der Test deckt reguläre und kritische Widerrufe einschließlich eines veralteten Nachweises ab.

## Schulzuordnung

72 Einträge haben eine eindeutige schoolId aus Host, Konzept oder übereinstimmenden Quellen. 135 haben schoolId null und einen unverbindlichen schoolProposal mit primarySchoolId und secondarySchoolIds. Die Vorschläge dienen der Prüfung. Sie erteilen weder Zugriff noch eine Mentor- oder Assetfreigabe. Die Zuordnung zu den 207 Einträgen und 876 Kostenvergleiche prüft catalog-source.host.mjs aus #143. 172 Profile sind typisiert. Alle 207 bleiben live false.

## Native Standardzauber

spellSnapshot().entries enthält für die 35 Grundzauber und zehn Elementfusionen aus CORES das Feld native mit kind, element, dice und condition. Für alle anderen Einträge ist native null. Die Daten stammen aus host_index.py. Sie beschreiben die Grundwerte vor Form, Runen, Ausrüstung und sonstigen Modifikatoren. Der Host berechnet die tatsächlichen Kosten über spellStats und payCost. Die lesende Schnittstelle vergibt keine Ausführungsberechtigung.

native-spells.contract.cjs verwendet für jede Kennung einen neuen Kampf. Der Test prüft die Standardform aus teachSpell bei zu wenig und genau ausreichendem Mana, die unmittelbare Wirkung vor dem Gegnerzug, direkte Zustände, die JSON-Rundreise und den erneuten Aufruf von fusion.migrate. Diese Prüfung deckt weder sämtliche Formvarianten noch geräteübergreifende Speicherung ab. Die Prüfung des Zugverbrauchs über heroAct bleibt für die zehn Elementfusionen separat in matrix.contract.cjs.

## Entscheidung 29 · Neue Hostdaten ab 1.7.25

Alle folgenden Felder stammen aus dem authentifizierten Aktionskontext. Die Beispiele in fixtures.cjs sind synthetisch. Der Client darf weder Messungen noch Widerstände oder Freigaben festlegen. Es gelten weiterhin die allgemeinen Prüfungen für Kampf, Ziel, Entfernung, Sichtweg, Kosten und persönliche Meisterschaft.

- Erkenntnis verwendet subject oder subjects. action.samples enthält subject, readerId, released, channel, lineOfSight und finding. Der Adapter berechnet die Entfernung aus den Positionen. fusion_rules.insightLimits legt Anzahl und Reichweite fest. Für knownLife müssen knownId und signatureConfirmed zum ausgewählten Ziel passen. Freigegebene Befunde bleiben in privateInsights[actorId] und im privaten Spielstand. Weder DM-Projektion noch Simulationsquittung enthalten Befunde. Eine leere Messung liefert keinen positiven Simulationsnachweis.
- Stärkung verwendet consentingActor. Bei Fremdzielen sind touchConfirmed und consent erforderlich. Der Effekt bestimmt das Attribut. Der Ursprung wird nur bei erfolgreicher Anwendung vermerkt. Stärkere Fremdwirkungen bleiben erhalten. D04 beendet die betroffene Stärkung über effect_engine.end, auch in suspendedCombat.
- Struktur verwendet structure. targets enthält genau die Kennung aus objectId. visible und resistanceConfirmed müssen bestätigt sein. amount und resolved sind Zuweisung und tatsächlicher Wert nach Widerstand. materialResponse muss zur Wirkung passen, für sealBreak ist sealConfirmed nötig. fusion_structure prüft Budget, Materialstufe, Schutz und Pfad. structuralDamage misst den tatsächlichen Verlust an Strukturpunkten. Vergleiche benötigen dieselbe Familie und Zielart. Die synthetische Zuweisung von acht Punkten ist keine Balancevorgabe.

Die Planversion 26a.3 und der neue Katalog erfordern neue Nachweise. Für ERK-02 gehört die Gruppenprüfung zum Pflichtumfang. Schädigende Strukturwirkungen erfordern einen getrennten Widerstandsfall. Kein neuer Boss- oder Wettereffekt entsteht durch die grafische Elementzuordnung.

## Entscheidung 30 · Welle 12 und 13a

Die neue Datei extended.js übersetzt geprüfte Aktionsdaten in Anfragen an fusion_engine.cast. Keine eigenen Kostenformeln, Zeitgeber oder zusätzlichen Speicher. Die Werte kommen aus einem vertrauenswürdigen Hostkontext. Die Beispiele in fixtures.cjs sind Testdaten. Die folgenden Grenzen gelten für den Discovery-Aufruf.

| Zielart | Benötigte Daten und Prüfung |
|---|---|
| inscription | objectId, Position, Spielminute, Objekt vorhanden, Berührung und Schreibrecht. Der Zeitverschluss benötigt lockMinutes. Die native Zugriffsprüfung bleibt maßgeblich. |
| placement | Eigene Figur, freie Position, bestätigte Platzierung und Abstand in Metern. Bei Klingen zusätzlich die registrierte Form. Pro Aufruf ein Konstrukt. Hand und Auge verwenden keine Klingenform. |
| projection | Eigene Figur und freie Konzentration. Der Anker benötigt ein vorhandenes eigenes Siegel und anchorConfirmed. |
| opponent | command, choiceId und commandCheck mit Ziel, Kanal, bestätigten Optionen, Immunität, Widerstand und kanalspezifischen Belegen. Keine selbstständige Weltaktion. |
| consentingActor | Griffkraft setzt eine aktive Ätherische Hand des Ziels voraus. Die Attributengine verwendet STR. |
| damagedShield | Eigenes beschädigtes Schild mit passender shieldId und bestätigter Sichtbarkeit. |
| structure und structures | Einzelzuweisung oder geordnete allocations mit id, amount und bei Schaden resolved. Gemeinsames Würfelbudget und Pfadprüfung je Ziel. Reparatur berücksichtigt professionBonus. |

**Prüfplan 26a.3**. Die beiden Flächenformen brauchen Gruppenfälle. Ein verzögerter Zerfall wird erst beim Rundenwechsel gemessen. Die Wiederholungsprüfung wertet nur die konkrete erwartete Sperre als Erfolg, etwa eine belegte Konzentration. Messwerte aus verschiedenen Zielarten werden nicht gemeinsam bewertet. Die Standardprüfung der sechs Befehle berücksichtigt bereits Widerstand und Immunität. Eine Blitzprobe kann ihre Wirkung auf Bossgegner nicht belegen. Deshalb bleiben die sechs Bossfälle unsupported und der gesamte jeweilige Plan incomplete.

**D04**. Bei kritischem Widerruf verwenden Konstrukte, Projektionen und Befehle den vorhandenen Effektlebenszyklus, Siegel die vorhandene Entfernung mit Freigabe durch den Eigentümer. fusion_structure.withdraw entfernt nur noch nicht verbrauchte Beiträge der betroffenen Herkunft. Bereits verursachter Schaden, Reparaturen, Verbrauch und zuvor erworbene Immunität bleiben erhalten. Dauerhafte Siegel haben keine Ablaufzeit. Ein gewöhnlicher Widerruf mit offenem Siegel führt zu review-required und pausiert die Verarbeitung, bis ein neuer geprüfter Bestand vorliegt.

## Entscheidung 31 · Welle 13b

[Alle 85 Zuordnungen](SPEZIALPROFILE.md) entstehen mit node ports/specialist-report.cjs aus dem Katalog. verify.sh vergleicht die Tabelle und die beobachteten Ränge mit dem historischen Audit. Der Katalog führt je Eintrag specialist mit engine, operation, trigger, mode, target, parent, fields, maxRank und previewOnly. Varianten V-024 und V-027 verwenden die Stammaufrufe 001 und pair:G-026:todesgriff mit eigener variant.

Nur der vertrauenswürdige Prüfhost ruft specialist.preview(snapshot,binding,action,environment) auf. binding enthält catalogRevision, profile aus draft, actorId, effectId und rank. action wiederholt Akteur, Wirkung und Rang und liefert revision, requestId, authorized sowie inputs laut Tabelle. Der Prüfhost muss Kontext, Berechtigung und hostCheck selbst ermitteln. Kein Browserzugriff. environment ist der isolierte Kontext der Fusionsengine. Der Rückgabewert enthält Revisionen, Identität, Modus, Auslöser, manaSpent, manaReserved und Prüfsummen für Zustand, Ereignisse und Beleg. Kein Schreibzugriff auf Spielstände.

81 Aufrufe verwenden fusion_engine.cast. Zwei Reaktionen nutzen reaction_engine.prepare mit Reservierung. Zwei Rituale nutzen treatment_engine.begin im Weltzustand. Der Vergleich prüft auch erneute Zustellung nach JSON-Laden. Direktaufrufe der Magnetismus-Engine und zentrale Aufrufe können dieselbe Spielaktion beobachten. Die Anzahl der Vergleiche zählt deshalb keine einzigartigen Zauber.

previewOnly sperrt persönlichen Einsatz, Prüfplanung und Balancevergleich. Die 20 Spezialprofile mit Kampfplan bleiben wie alle übrigen Profile ohne Produktivfreigabe. Die Ranggrenze einer Fähigkeit ist das Maximum ihrer Operationen. Die konkrete Wirkung und ihr Aufrufweg begrenzen den Rang zusätzlich.
