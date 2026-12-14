# Valcrest – Technische Abschlussroadmap 1.7.28 / Discovery 1.1
Stand 14.12.2026 · Entscheidung 48 · PR #142

## Auftrag und Abgrenzung
Auf Nutzerauftrag zuerst das gemeinsame technische Fundament von Spellcraft und Discovery fertigstellen. Arcane Research 2.0 (W17a–h) erst anschließend in eigenem Chat und eigener Entwicklung ausarbeiten. Keine neue Spielregel ohne Nutzerentscheidung; technische Detailentscheidungen dokumentieren. Main nicht verändern, keine PR-Merges ohne ausdrückliche Freigabe, #143 nicht aus #142 heraus verändern. Bestehende Vorgänger berücksichtigen; Konflikte und Integrationsstand nachweisen. Die Roadmap ist ein Arbeitsauftrag, kein Freigabebeleg.

## T0 – geprüfte Ausgangslage
- #142: bd24837b8794509536f9ce1341f7d3e1f4d0e20d, Draft; #143: c50e080d1b454d60d44f9fddda33ebd55771da47, Draft. #142 base c46ab8b9432612ee90de8580d900cd48de08b3a7; #143 base 26c3aa2282c68842d3d3f7185cc13770e57206a2. #126–141 laut Discovery-Handoff bereits gemergt; #39/#76 gesondert prüfen, nicht ungeprüft erneut anwenden.
- Letzter dokumentierter Code-Teststand 679a1b63e6b297d2e66bd7bad273b3a41a5e9716: [CI 49294437245](https://github.com/Kuiki86/Valcrest/actions/runs/49294437245), beide Jobs am 14.12. tatsächlich als success abgefragt. 441/441 Ports, 70/70 native Adapter, 45 native Standardzauber, 220/220 D04, 49/49 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. Diese Zahlen sind Nachweise des geprüften Code-Stands, nicht für künftig geänderte Commits.
- Entscheidung 46: 207/207 Effekt-/Schuldesigns, 19/19 Schulverantwortliche, acht Disziplinen, 123 Lernziele, 70 konkrete Zauberbezüge, 53 Grundlagen-/Projektaufgaben. Design abgeschlossen; Runtime-Autorisierung separat.
- Entscheidung 47: drei Referenzmodelle MEC-001/weigh, OPT-001/mirror, ELE-006/nodeRead über gemeinsame Schnittstelle mit injiziertem Host-Port geprüft. Weitere 120 im Katalog, nicht automatisch installiert. Weitere lokale Minispielprototypen sind keine produktiven Nachweise.
- 65/65 persönliche Spezialprofile mit isoliertem Staging-Pfad, alle previewOnly. 35 native Kernadapter noch ohne persönliche Rangabbildung. Letzter expliziter Szenarionachweis 101 vollständige/6 offene Befehlsprofile innerhalb der 107-Profile-Matrix; kein automatischer Verzicht auf benötigte Boss-/Wetterprüfungen. D06/C Kontrollschutz bereits genehmigt: keine unbewiesene Ausnahme für garantierte Stuns/Frost.
- Quellen: bestehendes Entscheidungsprotokoll 1–47, WELLEN_13_16_1.7.28.md, ports/research-source.js, game.js, native.js, host.js, progression.js, workshop.js; #143 ACCEPTANCE.md (inkl. Nachträge), NATIVE_HOST.md, SPELLCRAFT_HANDOFF.md.

## T1 – ein autoritativer Host- und Save-Transaktionspfad (P0)
Abhängigkeit T0. Federführung gemeinsamer Host-Vertrag, #142 und #143 getrennt.
1. Bestandsaudit: native tx/persistValid, Save-Slots, Run/Owner/Principal, Revision/Epoch, Ledger-Sealer, Outbox, bereits vorhandene CAS- und Auth-Ports. Keine zweite Save- oder Fortschrittsdatenbank. Browser-localStorage, Web Locks und DB.set allein sind kein geräteübergreifender atomarer CAS.
2. Bestehende Ledger-Sealer und native Transaktion zusammenführen, isolierten Host-Scope mit autoritativem Basissave, genau eine Ledger-Revision pro erfolgreicher Transaktion. Keine Änderung an Live-Save vor CAS; keine Hand-Inkremente. Einziger persistierender Port für Discovery, Spellcraft, Workshop, D04/D05 und Quittungen. Epoch-Prüfung, NextEpoch bei Widerruf, eindeutige private Dedupe-Keys und exakt gebundene Replay-Quittung. Native Felder nur über kontrollierte Mutation und vorhandene Engines ändern.
3. Reale Host-Integration für cast/revoke sowie bereits vorhandene migrate/release-Ports, launch/complete. Ein Versuch, eine Abbuchung, eine Quittung. Falscher Besitzer, Run, Revision, Epoch und abgelaufene Berechtigung schlagen geschlossen fehl. Konflikt ohne stillen Retry; verlorene Antwort durch Reload der Quittung, keine doppelte Wirkung. Keine produktive Behauptung ohne echtes Backend.
Abnahme: Tests mit echter nativer tx auf isoliertem Save und fehlerhaften/wiederholten Aufrufen; für produktive Aktivierung echter autoritativer Auth-/CAS-Nachweis (zwei Geräte/Schreiber, Absturz, Reload, Replay, Outbox, unabhängige Rechte). Falls kein geeigneter Backend-Port/keine Umgebung vorhanden: Gate BLOCKED dokumentieren; Nutzerentscheidung nur zu Backend/Deployment, nicht zu rein technischen Details. Keine Serverinstallation oder Tokens eigenmächtig vornehmen.

## T2 – persönliche Zauber und Lebenszyklus (P0)
Abhängigkeit T1-Vertrag. Vorhandene Staging-Adapter wiederverwenden, nicht neu implementieren. Registry/Runtime/Scenarios/Host pro konkretem Profil und Rang abgleichen; kein pauschales Entfernen von previewOnly.
- 65 Spezialprofile einzeln: autoritative erlaubte Modi, Ziel/Turn/Material/Kosten/Verifikation, echter Effekt, Chronik/Visuals, Native Save/Reload, D04 Herkunft und Ablauf. Überlagerungen, persistente Runden/Weltzeit, suspendierter Kampf, native Umwelt- und vertikale Kollisionen nur wo relevant. Keine erfundene Unterstützung; fehlende Eingaben bleiben blockiert.
- Sechs offene Befehlsprofile aus der aktuellen Matrix: echte erforderliche Boss-/Kontroll-/Verhaltensbelege; D06/C beachten. Entscheidung 26a: nur nachgewiesen nicht anwendbare Szenarien auslassen, keine pauschalen Boss-/Wettersimulationen. Die übrigen 107er Matrix-Profile auf aktuelle Revision prüfen.
- Native 35 Kernadapter: vorhandene spellStats/payCost/cast/heroAct, echte Berechtigung und Ziel-/Rundenprüfungen, erlaubte Modifikatoren. Separat von persönlicher Meisterschaftsmapping.
Abnahme: vollständiger aktueller profilbezogener Prüfplan (pass/fail/blocked/N/A mit Begründung), alle Pflichtprüfungen grün vor Freigabe des jeweiligen Profils. D04 Routine: neue Nutzung gesperrt, endliche Effekte laufen aus; kritischer Widerruf gezielt, bestätigtes Nachinventar nach Persistierung/Reload, keine Belohnung, keine Rückabwicklung abgeschlossenen Schadens. Keine produktive Autorisierung aus synthetischem Fixture.

## T3 – gemeinsame Meisterschaft und Modifikatoren (P0)
Abhängigkeit T1; teilweise parallel T2.
- Existierende native Kernlevel und Meisterschaft aus coreXP/coreLv/coreRank/spellRank verwenden. Schwellen XP 10/30/75/150, Level 5/10/15/20; keine zweite Kurve. D03/A kompatible Meisterschaft bewahren, D05/A Reserven, exakter offizieller Effekt/digest und Revision. Vorhandene progression/native Ports auf echte gemeinsame Save-Transaktion setzen. Bestehende höhere Meisterschaft nicht senken oder addieren. Teil-XP nur aus belegter Skala; Original-XP erhalten.
- Native persönliche Rangabbildung und Nicht-Fusionsmigration nicht durch Default erfinden. Prüfen, ob bereits genehmigte Regel reicht; sonst konkrete Entscheidung mit Alternativen dem Nutzer vorlegen. Meisterrunen/Runen/Traits/Form/Slots nur aus vorhandenem kanonischem Vertrag, keine neue Balance.
Abnahme: Übernahme/Reserve/Freigabe/inkompatible Migration, fremde/stale Grants, Parallelität und Replay, keine zusätzlichen XP/Unlocks; native 35 Kernadapter und zulässige Modifikatoren anhand echter Hostdaten. Bei fehlender Regel explizit blockiert.

## T4 – Forschungswerkstatt und Lehrmeister (P0)
Abhängigkeit T1; Design aus 46/47 bleibt bindend. Vorhandene Discovery-Zauberbuch-/Modal-/NPC-Wege und createDesignWorkshop nutzen; kein paralleles UI, kein zweiter Solver, kein zweiter XP-Pfad.
- 19 Schulen, acht Disziplinen, 123 Aufgaben, kanonische IDs und fünf zusätzliche Designzuständigkeiten in echte NPC-/Dialog-Erreichbarkeit, Aufgabenauswahl und Rechte projizieren. Design-Fertigstellung != installierter Unterricht. Keine erfundenen Aufenthaltsorte oder Zeitpläne.
- Drei Referenzen MEC-001, OPT-001, ELE-006: im bestehenden UI erreichbar, autorisierter Launch, persistierter Seed/Stage, serverseitige Solverprüfung, falsche Antwort, legitimer neuer Versuch, Hilfe, Erfolg, Revisions-/Epoch-Konflikt, Reload, Quittung und einmalige bestätigte Fortschrittswirkung. Keine neue Belohnungsformel. Die 120 übrigen Aufgaben bleiben catalogued, nicht spielbar oder automatisch freigeschaltet.
- Erweiterungsschnittstelle für zukünftige Research-2.0-Modelle: stabile taskId/learningGoal/effectId, deklarierte Eingaben und Solver, Installation-/Modellrevision, Seed/Parameter/Ergebnisnachweis, Presenter/Lehrtext, Persistenz, Prüfung und Abbruch. Schnittstelle und Referenztests festschreiben, keine Platzhalter als fertig markieren.
Abnahme: drei vollständige E2E-Referenzen mit nativer Oberfläche und autoritativem Host im Zielbetrieb; Fehler-/Abbruch-/Replaytests, Desktop/Touch/Tastatur, alte Saves. NPC-Erreichbarkeit geprüft. Kein produktiver Zugriff auf nicht installierte Aufgaben. Inhaltliche Lehreinheiten, individuelle Texte und 120 weitere Solver gehören ausdrücklich nicht in T4.

## T5 – Discovery, Innovation, DM und Admin (P1; notwendige Release-Gates)
Abhängigkeit T1/T2/T3/T4. D01–D06 einhalten; #143 owns Discovery, keine parallele Engine in #142.
- Autoritatives Capability-/Spell-/School-Register, konkrete Forschung/Qualität/Neuheit/Balance/Simulation; nur nachgewiesene Capabilities. Implementation vs. Innovation getrennt, akzeptiertes Konzept bleibt nicht spielbar. Kein Fake-Score, kein DM-generierter ausführbarer Code. Seeded Prüfungen ohne echten Loot/XP/Zeitverbrauch.
- Gated native Zauberbuch-Einstieg und DM, sichtwissensgefilterte Chronik, Admin-Authentifizierung und geprüfte Deployment-/Entscheidungsbindung. Nur echte Fortschrittsnachweise. Bestehende Admin-/DM-Mechanik nicht ersetzen.
- Server-only GitHub-App/Outbox: minimale Rechte, feste Repo-Allowlist, Einwilligung, Geheimwissenfilter, Rate Limit, eindeutiger Proposal-Key/Lease, Reconciliation bei unklarer Antwort. Kein Token im Browser oder Repository. Kein Live-Issue-Versand ohne Freigabe. Gateway kann bis zur autorisierten Einrichtung deaktiviert bleiben; nicht als produktiv abgenommen ausgeben.
Abnahme: Discovery-Gates G1–G8 gemäß aktuellem ACCEPTANCE.md nachvollziehbar und E2E getestet; Fremdzugriff, Stale, Innovation ohne Implementation, gezielter Widerruf, Migration, Datenschutz, Outbox-Fehler und Doppelversand. Fehlende Deployment-/Backendrechte als echte Blocker ausweisen.

## T6 – gemeinsame Endabnahme (P0)
Abhängigkeit T1–T5. Exakte aktuelle Heads beider PRs plus aktuellen Main und Vorgänger in temporärem Checkout; keine Pushes nach Main. Konflikte dokumentieren und keine veralteten Sollwerte blind umbiegen.
- SPELLCRAFT_REQUIRE_DISCOVERY=1 SPELLCRAFT_REQUIRE_HOST=1 bash integration/spellcraft/verify.sh mit CHROME; node --test integration/discovery/*.test.mjs und sämtliche native Discovery-/Spellcraft-Verträge. Zusätzlich produktive Host-/CAS-/Auth-Nachweise, echte oder autorisiert anonymisierte Bestands-Saves aller drei Origins, Speichergrößen/Quittungsarchivierung, Browser und relevante Geräte-/Touchpfade. Keine vertraulichen Save-Daten in PR oder CI.
- Katalogaudit 207 Identitäten, 19 Schulen, 8 Disziplinen, 123 Designaufgaben, drei installierte Referenzmodelle (nur bei Nachweis); jeder ausführbare Profilpfad dokumentiert. 120 ausstehende Unterrichtsmodelle bleiben absichtlich catalogued und sind kein T6-Fehler. Prüfstand vom produktiven Stand unterscheiden.
- Abschlussmatrix je Gate: implementiert, getestet, produktiv nachgewiesen, absichtlich deaktiviert, blockiert. Grüne Fixture-CI ersetzt keine reale Produktion. Bei fehlenden Bedingungen keine falsche Fertigmeldung.
Abnahme: aktuelle verpflichtende Prüfungen grün, keine offenen technischen Pflichtgates für den vereinbarten Umfang; bewusst deaktivierte Features klar benannt und nur nach Nutzerfreigabe aktivieren. Merge-Reihenfolge und Rollback-/Migrationstest vorlegen.

## T7 – Freigabe und Übergabe an neuen Chat (P0)
Abhängigkeit T6; explizite Freigabe vor Main-Merge und Aktivierung. #142/#143 Draft bis zur tatsächlichen Freigabe.
- Dokumentierte gemeinsame Merge-Reihenfolge, Release-/Rollback-Plan und letzte Git-/CI-Referenzen. Nutzer entscheidet über Merge und Aktivierung. Keine automatische Main-Änderung.
- Am tatsächlichen technischen Abschluss ein neues, geprüftes Übergabepaket für Arcane Research 2.0 erzeugen: UEBERGABE_START.md mit konkretem Arbeitsauftrag, exakte Commit-IDs/Branch und vollständiges relevantes Quellpaket, Entscheidungsprotokoll, Aufgabenregister 123/123 inklusive Lernzielen/Lehrmeistern, Modelle/Tests und Installationsvertrag der drei Referenzen, API-/Save-/Solver-/Modal-Vertrag, offene Gates/Blocker, Roadmap W17a–h, Liste bereits vorhandener Prototypen, didaktische Gestaltungsregeln, Asset-/Fachquellen-Stand. Kein vorzeitiges Paket als technisch abgeschlossen ausgeben.
- Arcane Research 2.0 separat: Arcana 18, Mechanica 15, Electrica 16, Optica 14, Alchemica 18, Thermica 12, Materia 14, Vitalis 16. Vollständige Professorentexte, magische Theorie, Demonstration, angeleitete Übung, prozedurales Minispiel, echte Lösbarkeitsprüfung, Auswertung und Liber Arcanum. Bestehende Mechaniken/Solver wiederverwenden; Physik/Chemie/Biologie fachlich belegen. Nutzer bei neuen grundlegenden Gestaltungs-/Spielentscheidungen fragen.

## Arbeitsweise
Je Welle actual diff, tatsächliche Testergebnisse, betroffene PR/Commits, verbleibende Gate-Lücken und Entscheidungen im bestehenden Protokoll festhalten. Keine neue grundlegende Spielentscheidung ohne Rückfrage. Rein technische Fehlerbehebung selbstständig. Startpunkt nach T0: T1, Audit des bestehenden nativen Save- und Transaktionswegs und konkrete Implementierung fehlender Cast-/Revoke-/Workshop-Verträge, soweit die vorhandene Hostumgebung dies ermöglicht.

## Fortschritt T1a · Entscheidung 49

**T1a: implementiert und auf exaktem Code-Stand 4752978e getestet**. Gemeinsamer nativer Auth-/CAS-/Reload-Vertrag, vorhandener Progressionsweg und D04 außerhalb des Kampfes ohne verifizierte laufende Effekte. Sechs zusätzliche gemeinsame native Ledger-Verträge, [CI 49305597631](https://github.com/Kuiki86/Valcrest/actions/runs/49305597631) beide Jobs grün, 55/55 gemeinsame Verträge, übrige Suite unverändert. Tests mit injiziertem CAS und World-Inventarport.

**T1 Produktions-Gate weiterhin offen:** aktueller browserbasierter Save-Pfad weist keinen serverseitigen geräteübergreifenden atomaren CAS nach. Keine automatische neue Infrastruktur. Nächste technische Pakete T1b (bestehenden nativen Scope/aktiven Effektpfad abbilden) und T1c (gemeinsame Werkstatt-Transaktion) auf vorhandenem Vertrag; Backend-/Hostingentscheidung getrennt vom Nutzer freigeben lassen. T2–T7 weiterhin offen bzw. teilimplementiert, keine Phase-1-Fertigmeldung. Arcane Research 2.0 nicht begonnen.

## Entscheidung 50 – genehmigter Speicherweg B

Bestehendes Speichersystem beibehalten und um eine autoritative Serverschnittstelle erweitern, sofern technisch möglich. T1: zuerst vorhandene Backend-/Auth-/CAS-Fähigkeiten belegen, vorhandene Ledger-/Save-Ports wiederverwenden. Fehlende konkrete Infrastruktur bleibt ein Produktionsblocker; keine neue Datenbank oder eigenmächtige Serverbereitstellung. T1b (aktive native Effekte), T1c (gemeinsame Werkstattpersistenz) und unabhängige technische Arbeiten fortsetzen. T2–T7 gemäß Roadmap. Übergabe an neuen technischen Chat, nicht an die noch zurückgestellte Inhaltsentwicklung Research 2.0. Keine neue Runtime-Implementierung mit dieser Dokumentation.

## Verbindliche Änderung des Abnahmeumfangs – Entscheidung 51

Entscheidung 51 ersetzt die Serverpflicht aus 50. Für T1–T6 gilt der lokale native Speicherweg als Zielbetrieb. Server-CAS/Auth-Nachweise sind nicht mehr Pflicht für lokale Funktionen; serverabhängige Funktionen bleiben deaktiviert. Alle übrigen profilbezogenen, nativen Ledger-, Replay-, Kosten-, XP-, Reload- und Regressionstests bleiben Pflicht. Lokale Identitätsbindung ist keine serverseitige Authentifizierung. Geräteübergreifende Parallelität ist nicht garantiert; Konflikte dürfen nicht als sichere Zusammenführung ausgegeben werden. T1b/T1c bleiben bis zur tatsächlichen lokalen Implementierung offen. Keine automatische Aktivierung persönlicher Profile. T7 erst nach lokaler Endabnahme; Main und #143 unverändert.

## Technischer Nachtrag T4 – qualifizierte Effektkennungen

Ausgangshead 7b20fb50d524156c5d57ba53df17857badc78316: CI 49333435165 isolated erfolgreich, combined fehlgeschlagen (beide W15c/W16b-Verträge: DESIGN_TRIAL_BINDING). Die generische Modul-ID schließt `:` aus, obwohl die unveränderte Discovery-Schnittstelle qualifizierte Katalog-IDs wie `pair:heiligeslicht:umlenkfeld` zulässt. Nur die Effektkennung des Forschungsadapters verwendet jetzt die Discovery-Syntax; die bestehende Zuordnung zum installierten Modell, Lernziel, Effekt, Run, Owner, Epoch und Katalog bleibt zwingend. Keine Änderung der Spielregeln oder der anderen ID-Prüfungen. Zusätzliche Negativfälle für fremde/unbekannte, syntaktisch ungültige und überlange Kennungen vor der Solver-Allokation. Native lokale Werkstattpersistenz und UI/NPC-Abnahme bleiben offen. Entscheidung 51 hat Vorrang; kein Merge/keine Aktivierung.

### T4 – Registry/Versuchsdaten trennen

CI 49358131885 bestätigt beide zuvor fehlgeschlagenen W15c/W16b-Verträge; der separate Arkanum-Evidence-Test scheiterte an DataCloneError (funktionshaltige Discovery-Registry). Die read-only Registry bleibt als bestehender Service unverändert; ausschließlich die sechs Datenobjekte Kontext, Zustand, Assignment, Katalog, Zugriff und Records sowie die Versuche werden geklont. Ergänzte Regressionen für unveränderte Originaldaten und fremden Run/Plan/Katalog/Completion-ID. Kein Wegfall einer Bindungsprüfung. Lokaler E2E-Nachweis weiterhin offen; keine neue Spielregel.

## T1a – Browser-lokaler Slot-Port (Entscheidung 51)

Technische Detailentscheidung: `ports/local-save.mjs` nutzt ausschließlich die vorhandenen Slot-Schlüssel valcrest-save / valcrest-save-2 / valcrest-save-3 und denselben Web-Lock wie native flush(). Die neue Transaktionsstrecke verlangt einen sauberen aktiven lokalen Checkpoint und Web Locks; bei fehlender Sperre keine neue Discovery-Mutation (bestehender normaler Speicherpfad unverändert). Die autoritative lokale Epoch wird aus den vorhandenen vollständig gebundenen D04-Quittungen rekonstruiert, ab 0; keine zusätzliche Speicheruhr. Ungebundene Altquittungen, Lücken oder fehlende Markerbindung werden nicht als gültige Historie angenommen. D04-Quittungen bis zur explizit geprüften Archivierung nicht abschneiden.

Die gemeinsame native Commit-Grenze reicht optional ihren exakten Basisumschlag an den lokalen CAS-Port weiter; bestehende Serveradapter bleiben unverändert und deaktiviert. Lokaler CAS prüft Slot/Owner/Run/Epoch/Revision, vollständige Basis, exakt einen nativen Ledger-Schritt (inklusive vorhandener 200er-Kappung), Quittungserhaltung, unveränderte übrige Spielstandfelder und unveränderte Outbox. Nach dem Schreiben muss der native Host denselben Checkpoint samt vorhandener Baseline synchron übernehmen; Antwortverlust/fehlgeschlagene Übernahme ist ein unbestätigter dauerhafter Commit, kein blindes Retry. Native Welt-D04-Regressionsprüfung mit echter tx und erneuter Instanz nach Reload, injizierter Storage-/Lock-Port. Der tatsächliche Browser-Host-Anschluss (S/U.slot/dirty/saving/DB und vcSaveCommitted), Browser-Mehrtab-Nachweis, aktive/suspendierte Effekte, Werkstatt-Kosten/XP und Altspielstände sind noch offen. Keine Aktivierung, kein zweiter Store und keine serverseitige Authentifizierung behauptet.

### T1a – echter Browsertransport-Nachweis (Entscheidung 51)
- `ports/local-save.contract.py` wird bei gesetztem CHROME im vorhandenen nativen Qualifikationslauf ausgeführt. Erzeugt zwei konkurrierende Kandidaten mit echter nativer `tx`/Ledger-Seal, verwendet zwei Chromium-Tabs derselben Origin mit echtem localStorage und Web Locks unter dem vorhandenen Flush-Lock; genau ein Commit, stale Tab, Reload, Slot-Isolation und kein zusätzlicher Speicher-Key werden geprüft.
- Die Host-Adoption und Autorisierung bleiben im Browser-Test injiziert. Das ist noch keine Freigabe der produktiven S/U/Flush-Anbindung oder von Kampf-, Werkstatt- oder Altspielstandpfaden. Keine Aktivierung.

## Verbindlicher Abnahmeumfang – Entscheidung 52 (Präzisierung von 51)

Das alte Speichersystem bleibt bestehen. Für T1–T7 sind die bisherigen nativen Save-/Load-/Slot-/Ledger-Pfade maßgeblich; die neue lokale CAS-Strecke und Serveradapter werden **nicht** produktiv angebunden und sind kein Gate der aktuellen Abnahme. Bereits getesteter optionaler Adaptercode bleibt für später erhalten. Keine neue Speicherarchitektur, kein zusätzlicher Speicher-Key und keine neue Epoch-Migration als Pflicht für Altspielstände. Bestehende Speicher- und Synchronisierungsfunktionen nicht umstellen.

| Paket | Angepasster Auftrag |
|---|---|
| T1a | Speicherarchitektur festgelegt; zusätzliche Architekturarbeit zurückgestellt. Vorhandene native Speicheranbindung der neuen Daten und deren Kompatibilität nachweisen. |
| T1b | Effektprojektion, Herkunft, Widerruf und Wiederaufnahme mit bestehender nativer tx und Speicherung prüfen. |
| T1c | Werkstattversuch, Kosten, XP, Quittung und Reload im vorhandenen Save-Pfad nachweisen. |
| T2–T6 | Übrige fachliche und native Laufzeit-/Regressionstests unverändert. Kein Server-CAS, keine neue lokale CAS-Strecke als Freigabegate. |
| T7 | Tatsächliche Abnahme des reduzierten Speicherumfangs und der übrigen Funktionen dokumentieren; Freigabe vor Merge. |

Nicht behaupten, dass alle Speicherfälle oder T1–T7 bereits bestanden sind. Die vorhandenen grünen Tests auf 7bb8ad07 sind Nachweise dieses Code-Stands, nicht der noch ausstehenden produktiven Funktionsintegration. Entscheidung 52 hat Vorrang vor entgegenstehenden historischen Abschnitten und lässt D01–D06, die genehmigten Spielentscheidungen und die Trennung von #142/#143 unverändert.
