# Discovery & Innovation 1.0 — Welle 0, Schnittstellenvertrag v0.1
Status: Entwurf / isolierte Entwicklung, nicht live. Basis main c46ab8b9432612ee90de8580d900cd48de08b3a7; Spellcraft Referenz PR #142, 1.7.15. Keine Änderung an Host oder Spellcraft. PR #142 und seine DM-Vorgänger gemäß dessen README zuerst integrieren, anschließend Discovery gegen den echten Host prüfen. Keine doppelte Engine.

## Beschlüsse und Grenzen
- Spielerideen: Fusion, neuer Kern, Variante, Taktik, Spezialattacke, Itemsynergie, Alchemie, Umwelt, Handwerk, Beschwörung. Bereits mögliche Kombinationen sind keine neuen Fähigkeiten und brauchen kein Issue.
- Zuerst Hauptschule bzw. Kampfdisziplin festlegen, dann bestehendes Asset anhand registrierter ID; Nebenschulen optional. Keine neue Grafik als Voraussetzung, kein Qualitätsabzug. Fehlende Zuordnung ist offen, keine erfundene ID. Individuelles Asset später austauschbar ohne Mechanikänderung.
- Beschlüsse 11–13: Kernpaar ist Suchschlüssel, nicht Wirkungsidentität. Verschiedene Wirkungen desselben Paars zulässig; Rollenreihenfolge bleibt für Kosten relevant. Meisterschaft bei anderen Paaren offen.
- Beschlüsse 22–25: bestehende Meister, Schulleiter als Forschungsmeister, acht Forschungsdisziplinen getrennt von Magieschulen. Hilfestufe beeinflusst nur einmalige XP, nie Qualität oder Zauberstärke. Kein neuer Wissensspeicher, keine XP-Auszahlung durch Discovery.
- DM liefert Vorschlag, niemals autoritative Kosten, Proben, Freigaben, Spieleridentität oder Git-Ziel. Host bestätigt Aktionen, Wissenssicht, Ressourcen, Revisionen, Persistenz.
- Kein eval, generierter ausführbarer Code, direkte Client-Git-Zugangsdaten oder Auto-Merge. Keine produktive Ausführung nicht freigegebener Entdeckungen.

## Ports (vorgeschlagen, keine Behauptung vorhandener APIs)
| Port | Read-only Eingabe/Ausgabe | Anschluss |
|---|---|---|
| capabilitySnapshot | version, sourceRevision, completeness, capabilities[{id,status}] | globale Engines; status implemented/prototype/planned |
| schoolSnapshot | schools[{id,kind,assetId,mentorIds}], disciplines separat | Host-Schulkatalog, bestehende Grafik-/NPC-Register |
| spellSnapshot | stabile Wirkungs-ID, Kernrollen, normalisiertes Wirkungsprofil, Revision, Verfügbarkeit | Spellcraft registry, fusion_effects, spellcraft.choices nur für erlernte Wirkungen; nicht als Gesamtkatalog verwenden |
| researchEvidence | Host-bestätigte Abschluss-ID, Figur, Revision, Lernziel, Ergebnis | Arkanum / Nexus; keine eigene XP-Logik |
| combatSnapshot | Attacken, Waffendisziplinen, Kosten, Status, Aktionsökonomie | Combat und globale Engines |
| balanceCompare | Kandidat + versionsgebundene Vergleichsprofile | bestehende Kosten-/Schadensregeln |
| simulate | Kopie, Seed, registriertes Profil, Szenario -> Messwerte, Ereignisse | cast_engine.cast / modulare Engine-Transaktionen; keine echte Beute/XP/Mutation |
| proposalOutbox | freigegebener, redigierter strukturierter Vorschlag, idempotencyKey | Host-CAS + serverseitige GitHub App (Issues only), kein automatisches PR |
| approval | Entwicklerentscheidung, geprüfte Katalogrevision, Profil-ID | Host, separate Freigabe und Deployment |

Alle Adapter geben JSON-Daten und Versionsnachweis zurück. Fehlende oder unvollständige Register ergeben unknown statt "neu" oder "machbar". Lokaler Prototyp ist keine Produktionsfähigkeit. Die in Welle 0 implementierte Schnittstelle ist ausschließlich read-only und konsumiert bereits vom Host validierte Snapshots.

## Lebenszyklus (Plan)
candidate -> classified -> researching -> balancing -> simulated -> review_ready -> submitted -> approved/rejected -> integrated. Veraltete Katalogrevision invalidiert Bewertung/Simulation. Offene Pflichtfragen und harte Gates (Exploit, Persistenz, Datenschutz, fehlende Nachweise) blockieren review_ready unabhängig vom Score. CAS/idempotente Receipts im Host. Git-Issue nur nach Einwilligung bzw. explizit konfigurierter Freigabe; Repository öffentlich, keine Dialoge, Spielernamen, IDs oder Geheimwissen publizieren. Redigierte Nutzlast, feste Repo-Allowlist, serverseitiger Rate-Limit, Dublettenprüfung, Retry/Outbox. 

## Wellen
0 Vertrag + read-only Registry-Prototyp; 1 Datenmodell/Revisionen; 2 evidenzgebundenes Qualitätsraster; 3 Pflichtfragen; 4 Meister/Schulen; 5 Wirkungsidentität; 6 Balancing; 7 Simulation/Exploits; 8 isolierte Experimente; 9 Liber Inventorum; 10 GitHub Gateway; 11 Freigabe/Host; 12 Audit. 
## Akzeptanz Welle 0
Registrierte Hauptschule liefert Asset und Mentor; falscher Typ, unbekannte Schule, unvollständiger Katalog und fehlende Capability werden sichtbar und nicht als produktiv freigegeben. Keine Host-Mutation. Kein Import aus PR #142; spätere Adapter ergänzen. Node-Tests ohne Abhängigkeiten: node --test integration/discovery/registry.test.mjs. 

## Fortschritt W1–7 (13.12.2026)
- W1: discovery.mjs: validierte Entwürfe, Revision, Eigentümerprüfung, invalidierte entdeckungsbezogene Nachweise nach Bearbeitung. Host muss authentifizieren und CAS/Receipt-Journal liefern. Globale Arkanum-Forschung bleibt im Host und wird nicht gelöscht. Vollständiger Lebenszyklus und Migration offen.
- W2: quality.mjs: 9 Kriterien / 100 Punkte, vierstufige Ratings 0–4; fehlende oder veraltete Nachweise ergeben keinen Score. Acht harte Gates; >=85 nur bei allen bestandenen Gates review_ready. Quellenlabels sind keine Authentifizierung: nur serverseitige, vom Host geprüfte Belege zulässig.
- W3: Pflichtfragen dynamisch, nach Spieler-, Engine- und Hostzuständigkeit; tatsächliche Lern- und Dialoganbindung offen.
- W4: Hauptschule vor Asset, Nebenschulen ergänzen bestehende Mentor-IDs; keine Qualitätsstrafe für fehlende individuelle Grafik. Echtes Schul-/Asset-/Mentorregister noch anzubinden.
- W5: struktureller Vergleich von Trigger, Ziel, Modi, geordneter Wirkung und ungeordnetem Kernpaar. Gleiche Mechanik ist Prüfhinweis, keine automatische Löschung. Kosten und Titel verändern den Fingerprint nicht. Unvollständige Altprofile blockieren definitive Neuheitsfeststellung. Semantisches Mapping aller Hostprofile offen.
- W6: validation.mjs: Vergleich gegen revisionsgleiche implementierte Referenzen; Median und konfigurierbare Metrikgrenzen. Keine erfundenen produktiven Werte, keine automatische Parameteränderung. Host muss Vergleichsauswahl, Policy und reale Messwerte liefern; Fixture-Toleranzen sind nicht genehmigte Spielwerte.
- W7: reproduzierbare Szenario-/Seed-Matrix und Prüfung vertrauenswürdiger Simulationsreceipts; fehlende/unsupported Läufe bleiben unvollständig; Live-Mutation oder echte Belohnung führt zum Fehlschlag. Keine echte Kampfsimulation implementiert, globale Engines sind später über den Host anzuschließen. Plan und Nachweise dürfen nur vom Host erzeugt/validiert werden.
- Tests: W0 19, W1–5 34, W6/7 18 = 71 isolierte JS-Testfälle bestanden (W0 vorherige Welle, W1–7 diesmal); Node/CI/Host-Regression noch nicht nachgewiesen. Node: node --test integration/discovery/*.test.mjs

## Produktentscheidungen vor W8
Entdeckungsnutzung: A nur Forschungssandbox bis Entwicklerfreigabe; B nach bestandener technischer Prüfung zusätzlich vorläufig persönlich in der normalen Spielwelt, mit bestehenden Engines, strengen Limits und separater Kennzeichnung, niemals bei fehlender Capability; C erst nach globaler Integration, keine experimentelle Nutzung außerhalb des Rätsels. Bereits regulär mögliche Aktionen sind unabhängig davon normal möglich. Empfehlung A als sichere Ausgangsbasis, B nur nach explizitem Beschluss und Host-Sicherheitsprüfung. 
Weitere offene Entscheidungen: ob nicht simulierbare echte Engine-Neuerungen als Konzept-Issue in eine separate manuelle Warteschlange gelangen; Freigabe und Sichtbarkeit von Spielerentdeckungen nach Integration. Kein automatischer Versand bis GitHub-Gateway, Datenschutz und Freigabe implementiert sind.
