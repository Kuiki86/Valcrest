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
