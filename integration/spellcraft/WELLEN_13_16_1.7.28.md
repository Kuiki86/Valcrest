# Spellcraft 1.7.28 · Wellen 13–16 · Teilstand 14.12.2026

Basis 99d4e62e3535dca007faadae60630952a0bc91ae. Nur integration/spellcraft auf codex/spellcraft-wellen-1-3. #126–141 gemergt, #39 und #76 offen; #143 unverändert bei c50e080d1b454d60d44f9fddda33ebd55771da47. Keine Live-Freigabe.

## W13 – 65 Vorschauprofile
11 von 65 mit zusätzlicher isolierter persönlicher Staging-Prüfung, nicht mit vollständiger runtime/scenarios/host-Freigabe. 54 ohne diese Prüfung. Alle 65 bleiben previewOnly.
- 13c: Gegenzauber, Sphärenkonter, Fluchbrechung, Heilritual. Rang I–IV, Reservierung, Auslösen, gewöhnlicher Abbruch, Abschluss, Reload, kritischer Widerruf. Weltprojektion noch kein nativer Weltzustand.
- 13d: Analyse, Magiesinn, Ortung. Rang I–IV, private Befunde, Ablauf und Herkunft; vollständige Hostprojektion offen.
- 13e: Schallweben, Stillefeld, Echolot, Sonic Boom. Rang I–IV, Medium, Dauer, D04 für Stillefeld und Benommenheit, unabhängige offizielle Wirkungen. ACOUSTIC_OVERLAP_REVIEW bei untrennbaren Beiträgen. Spätere offizielle Auffrischung und gemischte Herkunft vor Live-Nutzung prüfen.

## W14–16 – Teilimplementierungen
- W14: native-standard.js klassifiziert 35 native Kerne und delegiert eine isolierte Vorschau an spellStats/payCost/cast. 35 Adapter-Tests mit künstlichem Host beweisen Aufrufvertrag, nicht echte native Abnahme. 172 typisierte Discovery-Einträge unverändert; Rangmapping und Vollständigkeit offen.
- W15: research-index.js erfasst 207 Zuordnungen (72 quellengebunden, 135 Vorschläge), 8 Disziplinen, 123 katalogisierte Aufgaben. 3 unverbindliche Werkstatthinweise. Keine erfundene Mentor- oder Aufgabenfreigabe. Host muss echte Aufgaben, Lernziele, Effekte und Zugang bestätigen.
- W16: createSubmission nutzt vorhandene Solver und injizierten authentifizierten Commit-Port, mountWorkshopTrial ist ein isoliertes UI-Modul. Native Montage, persistente Quittungen bei Antwortverlust und konkurrierenden Aufrufen, echte Backend-CAS und Zugriffskontrolle fehlen. Kein zweiter Solver oder Speicher.

## Nachweise
Lokale Quellkopie: bash verify.sh ohne CHROME: 1250 historische Spellcraft-, 35 Forschungs- und 20 Hextech-PASS-Gruppen, zusätzlich 193/193 Porttests. Separat node --test ports/revoke.test.cjs mit exakt den beiden Original-Discovery-Modulen revocation.mjs und spellcraft-bridge.mjs: 44/44. Sechs isolierte Werkstatt-Chromium-Prüfungen bei 385/1280 px; alter Arkanum-Dateibrowserlauf durch lokale Zugriffsbeschränkung nicht abgeschlossen. Kein erneuter vollständiger nativer Host-/Discovery-Kombinationslauf, keine Aussage über neue CI. Reproduzierbar mit verify.sh; bei vollständigem Discovery-Verzeichnis wird der Widerrufslauf automatisch einbezogen.

## Weiter in dieser Reihenfolge
1. W13: Tiersprache, Signal-/Ortungsfusionen, Illusionen, Runen und Auren; dann räumliche Wirkungen, Struktur, Zeit, Schwerkraft, Magnetismus, Optik, Leichen und sonstige Spezialprofile. Jeweils positive und negative persönliche Lebenszyklusprüfung, Herkunft und D04; Dauer/Moduswechsel wo relevant. Keine pauschalen Boss- oder Wettertests.
2. Gemeinsamen persönlichen Prüfplan mit runtime/scenarios/host und Discovery integrieren, erst danach previewOnly ändern. Sechs Befehle brauchen Host-Bossdaten. Keine künstliche Erfolgsquote.
3. W14: native 35 Profile mit echtem Host prüfen, Rangmapping und Modifier-Ausführung klären.
4. W15: tatsächliche Schul-/Mentor-/Aufgaben-Zuordnung mit Discovery abgleichen.
5. W16: Werkstatt in vorhandenen Modal- und Save-Workflow einhängen; atomare Autorisierung und Quittungen prüfen.
6. Isolierter Kombinationslauf gegen aktuellen Main, #142 und #143. Discovery-Sollwerte anhand des tatsächlichen Katalogs aktualisieren nur in #143. Bestandsprüfung und produktive Authentifizierung separat. Keine Änderung an Main.

Entscheidung 32 dokumentiert die bewusst konservativen Grenzen. Katalog bleibt live=false und complete=false.

## Fortschreibung W13f–g (14.12.2026)

Tiersprache und die neun Signal-/Ortungsfusionen besitzen isolierte persönliche Rangprüfungen I–IV; damit 21/65 (44 offen). 233/233 Porttests, 84/84 separate D04-Tests (40 neu). Tiergeist II bleibt Voraussetzung. Laufende Tiersprache bzw. gleichartige Signale werden nicht experimentell überschrieben. Persönliche Messwerte und bereits vorhandenes Wissen bleiben geschützt. Widerstand gegen Markierung erzeugt keinen aktiven Effekt. Siehe Entscheidung 33. Native Weltprojektion, echte Host-/Discovery-Gesamtprüfung und persönliche Freigabe bleiben offen. Nächste Familie: Illusion.

## Fortschreibung W13h (14.12.2026)

Trugzwilling und Sphärentrug I–IV, Schleier II–IV sowie korrekte Sperre I; 24/65 Vorschauprofile besitzen isolierte persönliche Lebenszyklusnachweise (41 offen). 245/245 Porttests, separat 96/96 D04-Tests mit zwei unveränderten Discovery-Modulen. Herkunftsgenaue Beendigung, unabhängige Szenen bleiben erhalten, keine Elternkern-Leihe für Schleier. Entscheidung 34. Weiter mit Runen/Siegeln; W14–16 unverändert. Keine Freigabe und kein nativer Gesamtprüflauf.

## Fortschreibung W13i (14.12.2026)

Wächterrune und Arkane Siegelrune I–IV: 26/65 Profile isoliert geprüft, 39 offen. 253/253 Porttests und separat 104/104 D04-Tests. Permanente Runen bei gewöhnlichem Widerruf review-required; kritische Entfernung über rune_permission.remove, unabhängige Runen geschützt. Persönliche Minenbindung und native Weltprojektion weiterhin gesperrt. Entscheidung 35. Nächste Familie Auren; W14–16 unverändert. Keine Freigabe.

## Fortschreibung W13j (14.12.2026)

Fünf Aurafusionen I–IV isoliert geprüft; 31/65 Profile, 34 offen. 273/273 Porttests, separat 124/124 D04-Tests. Gemeinsames endAura entfernt Herkunft und betroffene Cache-Zugehörigkeiten ohne verbrauchte Tick-Schlüssel zu löschen. Unabhängige Quellen bleiben, Fallback durch Originalprojektor. Entscheidung 36. Vitalität 019 gesondert prüfen; räumliche Magie als nächstes. Kein nativer Gesamtprüflauf, keine Freigabe.

## Fortschreibung W13k (14.12.2026)

Sphärenwanderung und Sphärensprung I–IV isoliert geprüft, 33/65 Profile, 32 offen. 281/281 Porttests und separat 132/132 D04-Tests. Kritischer Widerruf endet bei laufender Astralprojektion; abgeschlossene Ortsänderung bleibt bestehen. Entscheidung 37. Native Welt-/Vertikalprojektion, Astralaktionen und Hostgesamtprüfung offen, keine Freigabe. Weiter mit Zeit, Gravitation und Magnetismus.

## Fortschreibung W13l (14.12.2026)

Stasis, Gravitationsfeld und Polaritätsfeld I–IV isoliert geprüft; 36/65 Profile, 29 offen. 293/293 Porttests, separat 144/144 D04-Tests. Herkunftsgenaue Entfernung laufender Felder, bereits ausgeführte Bewegungen und Verbrauchssperren bleiben erhalten. Entscheidung 38. Native Scheduler-/Vertikal-/Entwaffnungsintegration und kreuzachsige Gravitationsregel offen. Alle bleiben previewOnly. Weiter mit Optik und Strukturwirkungen.

## Fortschreibung W13m (14.12.2026)

14 Optik-/Strukturprofile I–IV vorbereitet; 50/65 mit isolierten Nachweisen unterschiedlicher Prüftiefe (36 vorherige laut W13l, 14 neue auf lokaler Quellpaketbasis), 15 verbleibend. Lokal 59/59 neue Tests, zusätzlich 42/42 Optik, 24/24 Struktur, 25/25 Umwelt/Kosten und 31/31 Wave15. Der exakte aktuelle Branch wurde nicht lokal ausgecheckt; Gesamtregression und 16 neue D04-Hosttests ausstehend. Neue Testdatei in verify.sh aufgenommen. Strukturschutz-Bugfix für Präzision; abgeschlossene Strukturänderungen und erworbene Erkenntnisse nicht zurückrollen. Ersatzmaterial/Inventar-Transaktion bleibt Gate. Entscheidung 39. Weiter mit Vitalität und verbleibenden Spezialprofilen. Alle 65 previewOnly.

## Fortschreibung W13n – Vitalität und Stärkung (14.12.2026)

52/65 Profile mit isolierten Nachweisen unterschiedlicher Prüftiefe, 13 verbleibend. Lokal 28/28 neue Rangfälle, 87/87 zusammen mit W13m, zusätzlich 30/30 Vitalität und 8/8 Stärkung. Zwei neue Test-/Helperdateien und beide verwendeten Engine-Dateien SHA-identisch zum Branch. Kumulative Branch-Regression und nun 24 neue D04-Hostfälle aus W13m/n noch offen; keine native Freigabe. Entscheidung 40: bestehende Verstärkung nicht persönlich überschreiben, Herkunft ausschließlich über gebundene Quelle, Originalregeln erhalten. Nächstes Paket Nullzone/Bann/Barriere/Impuls, danach Befehle und Leichenmagie.

## Fortschreibung W13o – Bannmagie und Kraftfelder (14.12.2026)

Vier weitere Profile I–IV im isolierten Aufbau geprüft; 56/65 mit isolierten Nachweisen unterschiedlicher Prüftiefe, neun verbleibend. Lokal 16/16 neue Rangfälle; 34/34 Cast, 24/24 Effect, 8/8 Impuls-Testgruppen auf Basis des Quellpakets 1.7.27 mit isoliertem Patch. Drei Engine-Dateien und zwei neue Dateien SHA-identisch zum Branch. Katalog-Digest erfasst jetzt alle drei ausgelagerten Lebenszyklusadapter; Discovery-Sollwerte erst beim gemeinsamen Integrationslauf aktualisieren. Entscheidung 41. Kumulative Branch-Regression sowie insgesamt 40 zusätzliche D04-Hostfälle aus W13m–o noch ausstehend. Keine native Freigabe. Nächste Familie: Imperativer Impuls, Stimme der Autorität, Seuchenfluch; danach sechs Leichenprofile.

## Abschluss der isolierten Profilentwicklung W13p–q (14.12.2026)

Alle 65/65 Vorschauprofile besitzen einen persönlichen Staging-Pfad; keine weitere Profilimplementierung dieser 65 offen. Letzte neun I–IV lokal 36/36, D04 36/36 mit beiden unveränderten Originalmodulen von #143, kombinierter lokaler Teiltestlauf 118/118 und historische Engine-Regression 1250 PASS-Gruppen. Lokaler Aufbau: Originalquellpaket 1.7.27 plus Teilpatches; nicht vollständiger exakter aktueller Branch. Der statische Katalogabgleich findet 65 eindeutige Vorschauzeilen, keine fehlende Route. Neue wave13-coverage-Prüfung in verify.sh; Branchlauf noch erforderlich. Entscheidung 42.

**Nicht gleichbedeutend mit W13-Spielfreigabe:** Alle 65 bleiben previewOnly. Der komplette exakte #142-Branchlauf inkl. 40 bisher nicht ausgeführter D04-Fälle aus W13m–o, vollständige #143-Integration, native Host-/Save-/Scheduler-/Weltprojektion und Sicherheits-/CAS-Gates fehlen. Vor Freigabe muss der gemeinsame persönliche Prüfplan für runtime/scenarios/host umgesetzt und mit Discovery abgeglichen werden. Native Regeln für sechs Befehls-/Bossprofile nur anhand realer erforderlicher Hostdaten, keine pauschalen Boss-/Wettersimulationen.

## Verbindliche nächste Abnahme und Roadmap 14–16

1. Isolierter Checkout von #142 und unveränderter #143-Snapshot, native Hostbasis separat festlegen. Vollständigen Lauf mit `SPELLCRAFT_REQUIRE_DISCOVERY=1 SPELLCRAFT_REQUIRE_HOST=1 bash integration/spellcraft/verify.sh` durchführen; Browserprüfungen mit CHROME setzen. Vorher kein Merge in Main. Katalog-Digest und Discovery-Sollwerte im gemeinsamen Integrationslauf aktualisieren, nicht durch erfundene Hashes. Alle Fehlschläge und Lücken dokumentieren.
2. W13 persönliche Runtime-Freigabe: echte autorisierte, persistente Bindung und Szenarien; Welt-/Kampfmoduswechsel, Quellenüberlagerung und kontrollierte D04-Bereinigung; produktive Host-Authentifizierung und atomare Save-/Epoch-CAS. Kein paralleler Spielstand.
3. W14: 35 native Kernadapter mit echtem Host, Rangmapping und Modifier-Ausführung vollständig prüfen.
4. W15: echte Forschungs-/Mentor-/Aufgaben-Zuordnung statt Vorschlagszuordnung bestätigen.
5. W16: Werkstatt in bestehenden Modal- und Save-Workflow einhängen; atomare Autorisierung und Quittung nach Antwortverlust/Konkurrenz nachweisen.

W14–16 wurden in W13p–q nicht als erledigt markiert; vorhandene Teilimplementierungen bleiben bestehen. Main und #143 unverändert.

## Gemeinsame Integrationsphase / Entscheidung 43 (14.12.2026)

- Vollständige isolierte und gemeinsame CI-Regression auf 97bde21d grün: [Lauf 49276866349](https://github.com/Kuiki86/Valcrest/actions/runs/49276866349). Exakte Quellstände und temporäre Merge-SHA protokolliert. 433/433 Porttests, 220/220 D04-Tests (einschließlich der zuvor offenen 40), 47/47 gemeinsame Verträge, 573/573 Discovery-Modultests, 25/25 native Discovery-Hosttests, 1250/35/20 historische Engine-/Forschungs-/Hextech-Gruppen, 45/45 native Standardzauber. Browserprüfungen Werkstatt 6/6, Ansichten 4/4. Eine alte, per Blob-SHA abgesicherte Discovery-Katalog-Zählwertassertion (25/182 → 172/35) nur im temporären Testbaum angepasst; alle Sicherheitsassertionen unverändert.
- W14: 35/35 direkte reale Native-Preview-Adaptertests im erweiterten [Lauf 49277128142](https://github.com/Kuiki86/Valcrest/actions/runs/49277128142) auf df7b8d86. Weiterhin 0 Live-Profile, 0 implementierte Discovery-Capabilities. Rangmapping und Modifier-Ausführung nicht freigegeben.
- Katalogaudit 207/207 Quellidentitäten, 876 Kostenabfragen, 172 typisierte und 35 native untypisierte Profile; 135 unverifizierte Schulen. 101/107 bisher ausführbare Szenarioprofile vollständig, sechs Befehlsprofile noch unvollständig; 65 zusätzliche persönliche Vorschauprofile bleiben für Runtime gesperrt.
- Nächste Arbeit: W13 echte serverseitig gebundene persönliche Runtime-/Szenario-Pfade in kleinen verifizierbaren Familien integrieren (keine pauschale Freigabe); W14 verbindliche Rank-/Modifier-Abbildung; W15 Quellenprüfung Schule/Lehrmeister/Aufgaben; W16 bestehender Modal-/Save-Pfad mit authentifizierten Commit-Quittungen, Wiederholung, Konflikt und Antwortverlust. Produktive Backend-Gates bleiben erforderlich. Main und #143 unverändert.

## W16a – Antwortquittungen wiederaufnehmen (14.12.2026)

Ausgangspunkt Entscheidung 43: gemeinsamer CI-Stand grün, 433/433 Porttests, 220/220 D04, 47/47 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery, 35/35 native Preview-Adapter und 45 native Standardzauber. 207 Katalogidentitäten, 876 Kostenabfragen.

Entscheidung 44: createSubmission nutzt authentifizierte, persistierte priorReceipt für den exakten Versuch und Request, bindet Antwort und Katalogrevision, prüft aktuelle Run-/Epoch-/Discovery-/Forschungsbindung und führt Replay ohne weiteren Commit aus. Vier neue Tests inklusive simuliertem Response-Verlust und konkurrierender CAS-Anfragen. Exakter Code-Stand edbbf71f: 437/437 Porttests, 220/220 D04; historisch 1250/35/20, fachliche kombinierte CI-Schritte grün (Run 49279914900). Host-CAS und Quittungspersistenz weiterhin injizierte Ports; native Modal-Anbindung und gemeinsamer produktiver Completion-Service noch offen. Nächste Schritte: verbindliches W14-Rang-/Modifier-Mapping und W15 bestätigte Forschungsdaten, bestehende Werkstatt über native Hosttransaktion anbinden. Alle 65 previewOnly.

## W14a – Native Meisterschaft und Modifikatornachweis (14.12.2026)

Entscheidung 45: Vorhandene native Kernlevel 1–20 bilden bereits Meisterschaft 0–IV ab; XP-Grenzen 0/10/30/75/150. inspectExisting liest ausschließlich die kanonischen Hostfunktionen und vorhandene Zauberdaten, keine XP-Übertragung oder neue Modifikatorberechtigung. 35 neue Hostfälle (315 XP-Grenzabfragen, 70 Runenquoten), insgesamt 70/70 native Adapterfälle bestanden im exakten Code-Commit a52cbc41, CI Run 49285916820. 437/437 Port, 220/220 D04, 45 native Standardzauber, 47/47 gemeinsame Verträge, 573/573 Discovery und 25/25 native Discovery. 207 Katalogidentitäten, 876 Kostenquoten. Persönlicher XP-/Rangtransfer bleibt unbestätigt (Mapping null); vollständige Modifier-Ausführungs- und Berechtigungsprüfung weiterhin offen. Als Nächstes W15 Schul-/Mentor-/Aufgabenentscheidungen und verbleibende W16-Hostanbindung. Keine Änderung an Main/#143.

## W14a und W15a (14.12.2026)

Entscheidung 45: native Kernlevel und Meisterschaftsschwellen über vorhandene Hostfunktionen read-only nachgewiesen; keine neue XP-Kurve oder persönliche Rangumrechnung. 70/70 reale Adaptertests, 45 native Standardzauber. W15 reviewBacklog erfasst 19 Schulen (5 ohne Mentor-Kandidat), 72 quellengebundene und 135 vorgeschlagene Effekte, 123 Aufgaben (19 thematische Vorschläge, 104 ohne Vorschlag, 0 bestätigte Bindungen). Prüfartefakt spellcraft-research-review in CI, keine Autorisierung.

Exakter geprüfter Code-Stand e0e744dc4fb398c5006943987e656de9157037c3, [CI 49287294881](https://github.com/Kuiki86/Valcrest/actions/runs/49287294881): isoliert und gemeinsam erfolgreich, 438/438 Porttests, 70/70 native Adapter, 220/220 D04, 47/47 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. Native persönliche Freigabe und Umrechnung in Kern-XP, bestätigte Schul-/Mentor-/Aufgabenbindungen sowie produktive Modal-/CAS-/Auth-Anbindung bleiben offen.

## W15b – Zuordnungsdesign abgeschlossen (Entscheidung 46, 14.12.2026)

Auf delegierte Entscheidung hin sind **207/207 Effekt-/Schulzuordnungen (72 quellengebunden, 135 neu festgelegt), 19/19 Schulverantwortungen, 8/8 Forschungsdisziplinen mit Leitung und Stellvertretung und 123/123 Aufgaben mit Lernziel und Verantwortung** vollständig. 70 Aufgaben mit konkretem Zauberbezug, 53 Grundlagen-/Projektaufgaben. Keine fachlich unzugeordnete Aufgabe. Direktion Ilvane Sorrel; fünf bislang fehlende Schulzuständigkeiten mit vorhandenen NPCs besetzt. Vollständiges Protokoll einschließlich 123 Aufgaben: [Entscheidung 46](Valcrest_Entscheidungen_ab_1.7.12.md). Maschinenlesbar: ports/research-decisions.js, research-index.designSnapshot(), CI-Artefakt spellcraft-research-design.

Code-Stand 8c934d6b, [CI 49290496514](https://github.com/Kuiki86/Valcrest/actions/runs/49290496514), beide Jobs grün: 439/439 Porttests, 70/70 native Adapter, 220/220 D04, 47/47 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. W15-Zuordnungsdesign abgeschlossen, produktive Anbindung und tatsächliche Lehrmeister-Erreichbarkeit, implementierte Aufgabenlösungen und native Zugriffs-/Versuchs-/Quittungsprüfung weiterhin offen. 65 persönliche Profile bleiben previewOnly; keine Freischaltung aus Designentscheidungen. Main und #143 nicht geändert.

## W15c/W16b – Designregister im gemeinsamen Forschungsweg (14.12.2026)

Entscheidung 47: Alle 123 Designaufgaben werden in das bestehende Discovery-Katalogformat projiziert. Drei tatsächlich vorhandene Prüfmodelle (MEC-001, OPT-001, ELE-006) sind über einen verifizierten Installationsnachweis ausführbar; 120 weitere bleiben catalogued. Kein neues Lernziel-Gating oder Zugriff allein durch Design. `createDesignWorkshop` kombiniert den bestehenden Startdienst, die unveränderte Discovery-Abschlussprüfung und die bestehenden Solver/Quittungsprüfungen in einem Hostvertrag. Keine zweite Transaktion oder XP-Engine. Quittung bindet vollständigen Versuchskontext; Wiederholung nach Antwortverlust ist read-only.

Geprüfter Code-Stand 679a1b63, [CI 49294437245](https://github.com/Kuiki86/Valcrest/actions/runs/49294437245), beide Jobs grün: 441/441 Porttests, 70/70 native Adapter, 220/220 D04, 49/49 gemeinsame Verträge, 573/573 Discovery, 25/25 native Discovery. Neue Tests nutzen Original-Discovery-Schnittstellen und injizierten Host-CAS; produktive Auth-/Save-/Modal-Anbindung sowie NPC-Erreichbarkeit und 120 weitere Aufgabenmodelle bleiben offen. Alle 65 previewOnly. Main und #143 unverändert.

## Entscheidung 48 – Technische Abschlussphase T0–T7

Die [technische Abschlussroadmap](TECHNISCHE_ABSCHLUSSROADMAP_1.7.28.md) konkretisiert die verbleibenden Arbeiten der Wellen 13–16 und gemeinsamen Discovery-Gates. T0 geprüft; T1 beginnt als nächstes. W17 / Arcane Research 2.0 bewusst zurückgestellt: die 123 Designaufgaben und drei Referenzmodelle dienen als Schnittstellenbasis, 120 weitere Unterrichtsmodelle bleiben catalogued. Neue grundlegende Spielentscheidungen erfordern Nutzerfreigabe. Nach tatsächlicher technischer Abnahme Übergabepaket für neuen Research-Chat erstellen. Main/#143 unverändert. Kein neuer Implementierungsnachweis aus dieser Planungswelle.

## T1a · Gemeinsame native Transaktionsgrenze (Entscheidung 49)

Code-Stand 4752978e, [CI 49305597631](https://github.com/Kuiki86/Valcrest/actions/runs/49305597631) vollständig grün. Neue `native-commit.js`-Grenze; verified progression und eng begrenzter D04-Native-Pfad ohne laufende Effekte; sechs zusätzliche gemeinsame Verträge, jetzt 55/55. Tatsächlicher nativer Ledger, injizierter CAS/Inventarport. Produktiver Backend-/Auth-/CAS-Nachweis, aktive native Effekte und Workshop-Persistenz offen; keine neue Live-Freigabe. Details: Entscheidung 49 und technische Abschlussroadmap.
