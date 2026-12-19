# Familie 15 – Wächterrune (002) · Native Integrationsvorbereitung

**Status 19.12.2026: Native Kernanbindung im Entwurf; Abnahme ausstehend, keine Freigabe auf main/live.** Basis `96e79b5f347bfe1cf9d1ca867d27bafd0c5608af`. Eine Familie pro Entwurfs-PR. Familie 14 (#265) wird unabhängig geprüft und nicht dupliziert. Vor nativer Änderung der gemeinsamen Kampfdateien erneut mit dem aktuellen main und #265 abgleichen.

## 1. Bestätigter Ausgangspunkt (keine neuen Spielregeln)

- `valcrest_spellcraft_work/registry.json`: 002, Wächterrune, Runenmagie, 2 Mana, keine Kern-/Stufenvoraussetzung. Runenwall kostet ebenfalls 2 Mana; nach Entscheidung 58 bleibt bei Gleichstand die vorhandene Lehrreihenfolge erhalten. 009 (Arkane Siegelrune, eigener späterer Familien-PR) verlangt Runenwall II.
- `rune_permission.js`, `test_rune_permission.js`, `test_ward12.js`: dauerhafte Bindung an konkretes host-authorisiertes Objekt; Berührung/Reichweite 1, keine Nullzone/geschütztes Feld, keine Konzentration, eine gebundene Rune je Objekt, Eigentümerlimit = Kernrang über alle aktiven Runen. Trigger erzeugt keine eigenen Schadenswerte. Einmaligkeit/Wiederverwendbarkeit ist ein Host-Parameter; kein mehrfaches Auslösen derselben Ereignis-ID. Entfernung nur autorisiert: Eigentümerfreigabe, bestätigte Zerstörung bzw. erfolgreicher Bann.
- Rang I: 1 Rune, Betreten; II: 2 Runen, Eigentümer-Fernauslösung; III: 3 Runen, Filter any/hostile/friendly; IV: 4 Runen, Netzwerk-ID. Rang V (Bedingung/Verzögerung) ist im nativen Spiel noch nicht erreichbar, keine künstliche Freischaltung.
- Entscheidung 04/25: Bann löst die Bindung eines verknüpften Hextech-Gegenstands ohne Haltbarkeitsverlust, intakte Mine wieder aufnehmbar. Entscheidung 35: `PERSONAL_MINE_REVIEW` bleibt bestehen, bis Objekt-/Inventartransaktion und Entschärfung atomar nachgewiesen sind. Der native Hextech-Minenpfad ist noch nicht nachgewiesen; keine Simulation von Minen, kein Schaden durch die Rune. Kritischer D04-Widerruf nur für zugehörige Bindung; unbefristet, gewöhnlicher Widerruf review-required; keine erfundene Laufzeit.
- Vorige Entscheidung 73 schränkt Runen/Siegel/Fallen beim bisherigen Bann auf die Geschichte ein. Jede Erweiterung der nativen Rune-/Bannanwendung muss diese Grenze explizit berücksichtigen und darf Hauptquest-/geschützte Objekte nicht antasten. Die vorhandene story-only Imperative Wächterrune (`pair:002:018`, Entscheidung 70) bleibt unverändert.
- Keine neue Grundkern-ID; keine eigenständige Rechte-, Inventar-, Standort-, Zeit- oder Fortschrittsverwaltung.

## 2. Tatsächlicher Valcrest-Host

| Quelle | Vorhanden | Nativ zu integrieren – nach Abnahme |
|---|---|---|
| `data/app/05-orte-darstellung.js` | `PROF_SCHOOLS.runen`, Runenwall, Lern-/Kauf-/Kern-EP-Pipeline | 002 erst nach vollständiger nativer Funktion und Tests in Corvin Hales Runenmagie-Liste. 2 Mana, ohne neue Voraussetzung. |
| `data/combat-environment.js` | sichtbare und versteckte Objekte mit `instanceId`, Typ, Position, Zustand, HP; begehbare Objekte und blockierende Deckung | Objekt nur aus aktuell gültiger sichtbarer Arena-/Standortinstanz; keine erfundenen Türen, Kisten, Ziel-IDs oder Minen. |
| `data/combat-environment-persistence.js` | Standort-Snapshot, `locationId`, Seed, Objekt-IDs, Zustände; Restore kann Größe/Konflikt ablehnen | Laufzeitbindung mit kanonischer Standort-/Objektidentität, keine doppelte Objektkopie; kein versehentliches Binden an gleichnamiges Objekt anderer Arena; Migrations- und Reparatur-/Zerstörungsfälle testen. |
| `data/combat-interactions.js` / `data/combat-interaction-bridge.js` | autoritative bestätigte Aktion mit `instanceId`, Ereignis, tatsächlicher Objektposition; Preview ist keine Aktion | Nur erfolgreich bestätigte Objektinteraktionen als Trigger prüfen, niemals UI-Preview, fehlgeschlagene Aktion oder DM-Freitext. |
| `data/app/04-kampf.js` | reale Bewegungen, Gegnerzug, Stoß-/Zug-/Kollisionsregeln, Kampf-/Zeitlog, Autorisierungs- und Nullzonenpfade | Echte Eintrittsereignisse pro Schritt, inklusive Mehrfeld-Einheiten, normaler/erzwungener Bewegung und späterer Rückkehr. Bestätigte Standort-/Objektidentität. Nach #265 abgleichen, keine konkurrierende Kampfdateiänderung. |
| `data/app/02-speicher-dm.js`, `data/spellcraft-native-effects.js`, `ports/revocation.js` | bestehender Spielstand und Herkunft/Widerruf; isolierte Rune bereits modelliert, native Weltprojektion noch nicht freigegeben | **Eine** persistente autoritative Bindung, kein zweiter Save, keine parallele Rechteverwaltung, Quellen-ID und Eigentümer; Prüfung Scope, Revision, Wiederholung, Löschung und Welt-/Kampf-Wechsel. |
| `data/app/07-systeme-klang.js`, `08-oberflaeche.js` | Zaubermenü und Arena-Rendering, Status, vorhandene Buch-/DM-UI | echte Auswahl der berührbaren Objekte, Eigentümer-Ansicht und bestätigter Alarm; kein Nebensimulator, keine fremden Runen-/Signaturinformationen. |

Originalregel- und Transaktionslogik über gemeinsame Engine-/native Host-Adapter nutzen, nicht unabhängig neu balancieren. `rune_permission.js` bleibt Referenz für Objektbindung, Ranggrenzen, Trigger-Autorisierung, Filter, Deduplizierung und Entfernung. Keine isolierte Kopie als produktiven Erfolg ausweisen.

## 3. Ursprüngliche Autorfragen (siehe bestätigtes Paket unten)

- Basisalarm: Informationsgehalt/Distanz; **kein Schaden** aus Basisrune.
- Wiederverwendbarkeit: einmalig oder wiederverwendbar (original host-parametrisiert).
- Gültige Eintritts-/Interaktionsereignisse, insbesondere blockierende Objekte.
- Fernauslösung Rang II, Kosten/Aktion und erlaubter Standort.
- Netz Rang IV: Semantik von gemeinsamem Alarm/Fernauslösung, Wiederholungsschutz.
- Persistenz bei nicht dauerhaft identifizierbaren improvisierten Arenaobjekten.
- Außerhalb des Kampfes: nur echte hostbestätigte Ereignisse, niemals frei erfundene NPC-Bewegung/Alarme.
- Bewegtes/zerstörtes Trägerobjekt: mitwandern oder Bindung beenden.
- Weiterführende Entscheidungen nach Basiskern: native Bann-/Sichtbarkeit-/Standortberechtigung, sichere Integration der Fusionen. Keine neue Mechanik vor Bestätigung.

## 4. Registrierte Fusionen (separat innerhalb dieser Familie prüfen)

- `pair:002:ERK-02` **Ätherisches Frühwarnsystem**: bestehende `signal_fusion_engine.js` (kind warning, keine Konzentration, 1 Station, Sensor-Radius und -Dauer, nur tatsächlich eintretende magische Signale, Ausschluss nur bekannter Signaturen; Rang IV Richtung, keine exakte Position/Identität).
- `pair:002:ERK-03` **Sphärenpeilnetz**: kind network, Konzentration, 2 unterschiedliche autorisierte Stationen, bekannte Ankersignatur, beide Stationen müssen detektieren; Originaltriangulation liefert unsicheren Bereich statt exakter Zelle, Reichweite/Duration Original Sphärenortung, echte Nullzonenunterdrückung, nur Eigentümeransicht. Beides im Registry concept_approved, bisher nicht nativ aktiv.
- Originaltests `test_signal_fusion.js`: kanonische Fusionskosten, Signaturfilter, Stationen, Unsicherheit, keine Spoiler, Konzentration, Replay, Nullzone. Keine neuen Fusionsprofile ohne Genehmigung. Discovery erst über das vorhandene Host-Verfahren bei nachgewiesener nativer Wirkung anbieten.
- Bestehende Imperative Wächterrune ist eine andere, bereits von Claude behandelte Fusion. Nicht neu erfinden oder freischalten.

## 5. Abnahmematrix — tatsächliches Spiel, nicht nur Modul

1. **Unterricht:** 002 wird erst nach realer Implementierung gemäß Runenmagie-Lehrreihenfolge erlernt, normale Kern-EP, einmalige Manazahlung.
2. **Arena:** Wahl eines existierenden, berührbaren, nicht geschützten Objekts; unzulässige Wahl, Nullzone, Ranglimit, Duplikat und zu wenig Mana verweigern ohne Teil-Commit.
3. **Ereignis:** Bewegung/erfolgreiche Interaktion löst realen Alarm aus; Bewegung über mehrere Felder und Neustart/Replay nicht doppelt; keine unautorisierte Auslösung/XP/Mana/Schadenswirkung. Filter/Remote/Netz nur in zutreffendem Rang.
4. **Persistenz:** normales Speichern/Reload; Ort verlassen/Rückkehr; gleicher Objekttyp an anderem Standort löst nicht aus; zerstörte/vom Host nicht mehr vorhandene Träger sicher behandeln; Quest-/Spoilergrenzen gewahrt. Keine Inventarduplikate.
5. **Herkunft:** eigener/experimenteller Grant nach bestehendem System, Widerruf nur eigene Zuordnung, ordinary review vs critical removal, Minen-Sperre.
6. **Kampfabnahme:** bestehender echter `tests/helpers/host.cjs` und Erweiterung von `personal-combat.contract.cjs`/ `lesson-order.contract.cjs`; Browser Chromium und WebKit über `native-personal-browser.contract.py` mit realer Objektwahl, Auslösung, sichtbarem Alarm und Reload. Bestehende Story-/Discovery-/Kampfregressionen sowie vollständige CI.
7. **Keine Freigabe:** reine Vorbereitung/Originalengine allein genügen nicht. Ausdrücklich noch keine neue Spielwirkung dieses Entwurfs, kein main/live.



## 6. Bestätigtes Spielkonzept und erster nativer Implementierungsstand

Autorenabnahme im Chat: „Ja sehr gut“ zum vorgeschlagenen Gesamtpaket. Eigenes Alarmprotokoll mit Rune, Standort und Ingame-Zeit, Auslöser zunächst unbekannt, kein Schaden; wiederverwendbar auf neuen tatsächlichen Eintritt bzw. erfolgreicher Objektinteraktion. Rang II Fernauslösung am selben Ort als freie Aktion ohne Mehrkosten; III Filter alle/Verbündete/Feinde; IV Netz mit einem Alarm pro Ereignis, gemeinsame absichtliche Fernauslösung und keine rekursive Kette. Kein Konzentrationsplatz, keine künstliche Rang-V-Freischaltung. Mit dem Objekt bewegte Bindung, Ende durch Zerstörung bzw. freie Eigentümerfreigabe ohne Manaerstattung.

- Native 002-Anbindung: Corvin Hale nach Runenwall, Lern-/Kaufpipeline und Kern-EP; bestehender Valcrest-Kampf, konkrete berührbare und sichtbare Umgebungsobjekte, keine frei erfundenen Träger. Gemeinsame Rang-/Triggerregeln aus rune_rules.js, Original-Transaktionsprüfungen bleiben erhalten.
- Verifiziertes Standortobjekt: Standort-ID + Seed + Arenagröße + Objektinstanz-ID + Objekttyp; nur der bestehende Standort-Snapshot trägt Objektposition und HP. Kein zweiter Objekt- oder Inventarstore. Nicht registrierte Arenaobjekte leben nur bis Kampfende; außerhalb eines Kampfes nur vorhandene Standort-Snapshots für Eigentümerverwaltung/Fernauslösung, keine simulierte NPC-Welt und keine frei erzählte Inschrift.
- Reale Bewegungsereignisse (einschließlich Pfad, Stoß/Zug, Begleiter und Gegner), tatsächlich erfolgreiche Umgebungsinteraktionen, Nullzone unterdrückt, Objektzerstörung beendet die Bindung. Owner-only Anzeige und Alarmhistorie im vorhandenen Zauberbuch und Kampfmenü. UI-Entscheidung: bis zu vier auswählbare Netzgruppen pro Ort, 50 letzte Alarme, keine neue Ressource. Native Formation und bestehende Schutzliste bleiben maßgeblich.
- Bestätigt: Die Originalregel gilt auch für die Fernauslösung; insbesondere kann eine auf „nur Feinde“ gestellte Rune nicht vom Helden manuell ausgelöst werden.
- 002 bleibt an die offizielle Unterrichts-/Kaufquelle gebunden. Minen, Bann auf Weltobjekten und D04-native widerrufbare Weltprojektion bleiben gesperrt. Die zwei exakt definierten Signalfusionen werden über den bestehenden Rediscovery-Pfad angebunden (siehe Abschnitt 7), nicht als freie neue Rezeptur. Kein story-only Ersatz.
- Lokale Syntaxprüfung und gezielter VM-Smoke mit originaler Umgebung/Persistenz und nativer Hostfunktion bestanden; vollständiger repositoryweiter CI-/Browserlauf Chromium/WebKit muss noch erfolgreich sein. #265 und #266 berühren teilweise dieselben Hostdateien: nach erster Integration vor Merge erneut abgleichen und gemeinsam Regression testen.


## 7. Bestätigte Signalfusionen – native Spielanbindung (19.12.2026)

- Frühwarnsystem: aktive magische Träger bei Eintritt in den Messradius und nachweislich neu entstehende Magie im Messradius. Normale Einheiten ohne magischen Effekt sind stumm. Rang IV meldet nur grobe Himmelsrichtung; keine unbekannte Identität oder Zielzelle.
- Peilnetz: ausschließlich tatsächlich erkannte magische Signaturen als Anker. **Autorenentscheidung: Sphärensensorik erst auf Rang IV**, Rang I–III lernen keinen Peilanker; keine künstliche Rang-V-Freischaltung. Arkane Analyse kann eine tatsächlich analysierte magische Inventarinstanz identifizieren, sofern der bestehende Rang ihren Magieaspekt offenlegt. Stabile native Item-UID im bestehenden Spielstand; Kampfträger ansonsten nur im aktuellen Kampf. Keine Namensidentität oder simulierte NPCs.
- Peilnetz belegt den Konzentrationsplatz gemeinsam mit Impulsfeld, Beschwörung und Konstrukt; Tiergestalt darf bestehen bleiben, Nullzone unterdrückt. Gemeinsame Integration mit #265: umgekehrte Sperre des Impulsfeldes ergänzt; beide Richtungen und die tatsächliche Auslösung einer Rune durch impulsbedingte Bewegung werden gemeinsam getestet.
- Originalkosten, Radien, Laufzeiten und Triangulationsgeometrie aus der gemeinsamen Spellcraft-Engine. Native Wahl gültiger Stationen und gelernter Anker im Kampfmenü, echte Bewegungs-/Zauberereignisse, Alarmprotokoll und ungenaue Peilregion im Kampflog, bestehende Rundenabwicklung, keine exakte Zielposition. Widerruf entfernt die betreffende aktive Fusion; kein Querzugriff auf neue Discovery-Inhalte.
- Umfang: nur nachweisbare native Kampfzustände und Zauberereignisse; keine künstliche außerhalb des Kampfes bewegte Welt. Neue Tests für die Rang-IV-Grenze, tatsächliche Signale, Duplikatschutz, Konzentration, Nullzone, Widerruf und Chromium/WebKit-Browserbedienung.
- Der vorherige Kernstand (d5a384bf) hat den nativen Chromium-/WebKit-Browsertest und die kombinierten/isolierten Spellcraft-Prüfungen bestanden. Neue Signalfusionen benötigen ihren eigenen vollständigen CI- und Browserabnahmelauf in diesem Draft.
