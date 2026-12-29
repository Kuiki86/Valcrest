# Gruppe A – Treffer und Schutz, 29.12.2026

Der Patch wird ausschließlich auf eine separate Testkopie von #454 (5e12974df26a6cebff005ad24e632fb585594f48) angewandt. Die Prüfung umfasst die zentrale Funktion attackTargetCheck für markierte Normalgegner. Abzug 11 auf den Angriffswert, angezeigte RK unverändert. Bei halber RK wird der Unterschied der beiden aufgerundeten Schwellen berücksichtigt. Rüstung mindert physischen Schaden. Die Stufenwerte siehe LEVEL_WEAPON_PROPOSAL.md.

## Lokale Ergebnisse

- 41 App-Dateien, 15 echte Aufrufe, sieben Negativkontrollen. Der Syntaxbaumtest erkennt direkte Vergleiche mit .ac. Einzige Ausnahme ist die bestehende schwere Rüstung IT[i.def].ac>=4. Kein Beweis gegen indirekte Vergleiche über beliebige lokale Aliase.
- 1.765 Angriffsprüfungen einschließlich aller W20-Ergebnisse mit echter Heldenwaffe, beiden RK-Skalen, halber RK, vorübergehenden Änderungen und unveränderter Zielinstanz. 70 Profilprüfungen mit schildlosem Rüstungswechsel. 520 Stufen- und Waffenprüfungen, 30 zum NPC-Kampf, 106 zur Ausrüstung. Zwei der 64 Waffenpfade gesperrt.
- Der Testaufbau der Wellen 13/14 lädt bei vorhandenem Overlay das vollständige 04j-Modul in die eigene VM. Ohne Overlay funktionieren die ursprünglichen Tests ebenfalls. Der RC11-Duellkonter extrahiert eine einzelne Funktion via new Function. preload-host-hit.cjs lädt ihren realen Resolver in den separaten Testprozess. Keine Änderungen an den fünf RC11-Fachtests. 84/84 einschließlich 50.000 Stressfällen, fünf Wirtschaftstests, alle vorhandenen Equipment-Wellen, correction.contract und 15/15 Rang V lokal bestanden.
- Ausführung aus dem Gruppen-Checkout wie im Workflow. Der Aufruf für den Hosttest erfolgt aus dem gepatchten Equipment-Verzeichnis mit node --require /absoluter/Pfad/zu/group-a/preload-host-hit.cjs tests/rc11-host-regression.cjs. Keine Übernahme der Vorladung in den Spielcode.
- Browserprüfung für den kombinierten Stand im Workflow vorgesehen. Lokal fehlte die Chromium-Binärdatei. Native Prüfungen erfolgten mit Node 24, CI verwendet Node 22. Keine Aussage über Freigabe, vollständige KI, produktive Speicherung oder Gameplay.

## Historische Referenz, durch den Stand oben ergänzt

# Gruppe A: lokale Prüfstufe, als isolierter Overlay im Draft (28.12.2026)
Ausgang: #452 693c5eac4f8f6025fb8f9e62cd8473af0a66dbde und #454 dd06c7f9b65a80bf601b8a53dc24f0afa46d95b9 (main f248bcbc01b801214c0a42122f0d381439458afe).
Autor erlaubte ausdrücklich lokale Entwicklung während der CI. Ursprüngliche Upload-Sperre: erfüllt durch 35/35 (#452) und 47/47 (#454) am Referenzstand. Kein Merge oder Live.

## Implementiert im lokalen kombinierten Testhost
- 01-basis: gemeinsame actor-neutrale Roh-RK, Obergrenze und Schadensreduktion. Heldenformeln delegieren mit weiterhin hero-eigenen Kontextboni.
- 04j-npc-profile: strikt abgetrennte Normalgegner-Kandidaten, Level 1, feste bestätigte Familienattribute und LP, Mana/Bewegung als Profilmetadaten. Keine Wertevariabilität oder Levelskalierung erfunden. Höhere Mindestlevel bleiben gesperrt.
- native-profile-gate.cjs: Auswahl nur über exakte Familie/Variante und bereits geprüfte Equipment-Erzeugung. Keine erneute Gewichtung, kein Ersatz, kein DM- oder automatischer Spawn-Anschluss. Kandidat ausdrücklich runtimeReady:false.
- 04-kampf: tatsächlicher hitEnemy-Testpfad reduziert ausschließlich physischen eingehenden Schaden über die geteilte Schutzformel; magischer temporärer Schild bleibt getrennt.
- 04i: erfolgreiche Ausrüstungsaktion aktualisiert Kandidaten-RK. Zweihand und Schild weiterhin gegeneinander ausgeschlossen. Kein neues Item.
- index/sw im lokalen kombinierten Host laden Modul, keine Änderung an Remote-Branches.

## Sperre vor Aktivierung (ursprünglicher Prüfbericht)
Die bestätigte RK-Formel ergibt z.B. für einen Schläger GES 10 ohne Schild RK 0. Die aktuelle Helden-Angriffsformel verwendet aber weiterhin d20 + Angriffsmodifikatoren gegen alte Gegner-RK (Level 1: 11). Ohne kalibrierten Zielmodifikator würde die Trefferchance eines fiktiven Helden mit +4 ohne sonstige Boni von 70% auf 95% steigen.
Ursprünglicher Vorschlag (in der Folgeprüfung umgesetzt): isolierter Vergleich des Helden-Angriffswerts gegen neue NPCs mit Offset -11, alternativ gezielte Balancing-Simulation. Beim gleichen Schläger und +4 hält -11 die 70%; Bandit RK 3 ergibt 55%. Keine pauschale Veränderung gegenüber Legacy-Gegnern. Zauber, Verbündete, Konstrukte und Techniken einzeln prüfen, nicht blind global ersetzen. Die bestehende eingehende heldAtk-Regel (-3) bleibt unberührt.
Mana, Bewegung, Attributvariabilität, Fähigkeiten, Aggro, AI, Persistenz inklusive Wiederaufnahme/Savevalidierung und Encounter-Lifecycle sind noch keine produktive Anbindung. JSON-Roundtrip prüft nur Kandidatendaten. Nicht freigeschaltete Level-/Rüstungsverteilungen bleiben gesperrt.

## Reproduktion
Aus workspace npc-a-wave2:
node group-a/native-equipment-gate.test.cjs host
node group-a/native-profile-gate.test.cjs host

Die 60 gezielten Profilzusicherungen testen feste Referenzwerte, reale Treffer-Schadensreduktion, Ausrüstungswechsel, magischen Schild, Legacy-Gegner, Überlauf, illegale Zweihand-Schild-Kombination und JSON-Roundtrip. Keine Browser-/Live-Freigabe.

## Autorentscheidung und Folgeprüfung: Trefferwert-Offset
Der Autor bestätigte im Chat „Ok“ für den vorgeschlagenen lokalen Test des −11-Offsets. Die ursprüngliche Sperre vor Aktivierung bleibt bestehen; der Offset ist nun im lokalen Host implementiert. Er gilt nur für gültige markierte Normalgegner der neuen Profil-RK, nicht für Legacy-Gegner, Elite, Bosse oder Angriffe auf Held/Verbündete. Bei halber RK wird die ursprüngliche Halbierungs-/Rundungsregel äquivalent transformiert (effektiv −5 oder −6 statt −11). Garantierte Treffer, Flächen-/Folgeeffekte ohne RK-Wurf und Chance auf kritische Treffer bleiben unverändert. Waffenangriffe, Einzelzielzauber, Schildstoß, Konter, Axtwirbel, Tierform, Beschwörungen, Gefährten, Faustschlag und Desintegrationsstrahl sind im Code berücksichtigt. Der Faustschlag behält seine vorhandene Trefferregel, nur der neue Ziel-Offset kommt hinzu. Für Rüstungsbrecher entfällt nur bei neuen Profilen die alte Untergrenze RK 8, weil sie sonst niedrige RK erhöhen würde; Ausrüstungswechsel erhält aktuelle temporäre RK-Deltas.
Nicht alle Spezialaktionen wurden einzeln end-to-end ausgelöst; der lokale native Angriffstest prüft Waffen, Zauber, Reaktionsstoß, Axtwirbel, Beschwörung und Tiergefährte tatsächlich am Host. 153 Zusicherungen, darunter alle 20 möglichen natürlichen Würfe für eine identische Kombination Held/Legacy-Schläger und Held/neuer Schläger ohne Rüstung. Profiltests 60 Zusicherungen. Halbe RK an der gemeinsamen Funktion getestet. Kein produktiver Spawn. Kopierte Untotenwerte / legendäre Schadensboni, vollständige Steuerung von RK-Status/Überlauf und zusätzliche Techniken brauchen Anschlussprüfung vor Aktivierung.
`runtime-overlay.patch` ist ein lokaler Anwendungs-Patch gegen den exakt gepinnten #454-Head dd06c7f9b65a80bf601b8a53dc24f0afa46d95b9; die beiden PRs werden damit nicht vermischt. Reproduktion auf einer sauberen Kopie dieses HEADs: `git apply --check /pfad/runtime-overlay.patch`, dann `git apply /pfad/runtime-overlay.patch`, `node /pfad/native-profile-attack.test.cjs /pfad/checkout` und die zwei bisherigen Tests. Der Patch wird isoliert nach grünen vorherigen Prüfungen übertragen; erst nach Freigabe und Integration der Abhängigkeit dürfen die Runtime-Dateien direkt auf dem Zielbranch angeschlossen werden.
