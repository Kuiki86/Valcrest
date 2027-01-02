# Valcrest Schmiede V44 – Native Werkstattdienste und Wissensabgleich
02.01.2027 · Backup-Kandidat · V35–V43 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head dade1b86b1a613cc5d68c491f60270d677fcd446.

## Native Werkstattdienste
- V43-Wolke und alle Werkstattgrafiken unverändert. Unter den geöffneten Werkstätten erscheinen verfügbare native Dienste: Händler/Materialien (native vcTradeOpen und shopModal mit üblichen Filtern), Kundenaufträge (native unl('werkstatt') und ordersCard), Sammeln (native GATHER-Freigabe, Handwerk-Tab und vorhandene Sammelaktion), entdeckte Bücher der Gilden-Handwerk-Reihe (native libSeen/libRead, LIB_BOOKS und libAllowed/libOpen).
- Die Werkstatt öffnet diese bestehenden Funktionen, sie erzeugt keine separaten Händlerbestände, Preise, Aufträge, Beute, Lesebelohnungen oder Transaktionen. Keine automatische Auftragsabgabe, kein Sammeln ohne zweite Nutzeraktion. Native Tab-Historie für Rückkehr. Die alten Menüs bleiben nutzbar.
- Sichtbarkeit und Klick-Freigabe werden separat bei jedem Zugriff neu berechnet. Run, Ort, Revision, Spielzustand und freie Werkstatt-Scope müssen passen. Keine Öffnung unentdeckter Bücher, keine Sonderausgabe, keine Freischaltung per URL oder Wunsch-ID.
- Native Klassen und responsive Schaltflächen (44px Mindesthöhe) im Stil der V43-Szene. Kein neues Bild notwendig; bestehende Aquarellmotive bleiben erhalten.
- Aktueller main: kanonisches Zusatzregister / Items_Aktuell und die sechs bestehenden Gilden-Handwerk-Bände geprüft. IV: Halle der Meisterstücke, V: Karawanenhof, VI: Halle der Berufsausbildung. Bestehende Bände sind weiterhin Kontext, keine neuen Rezeptfreischalter.
- Die 16 vorhandenen Raffinationsvorschläge sind mit bereits vorgeschlagenen Wissens- und Buchquellen in forge-v44-knowledge-draft.json zusammengeführt. Keine neuen Rezepte/Mengen, keine Vergabe und keine Registrierung; die noch unbestätigten Materialien / speziellen Stationen bleiben Freigabeblocker. Separate Supplements nicht als eigenständige Quelle bestätigt.
- V44 ist bewusst keine Freigabe der alten nativen Auftragsabgabe: deren Auswahl nach Item-Definition ist nicht auf konkrete Schmiedequalität beschränkt. Keine neuen Aufträge mit Qualitäts- oder Materialpflicht, bis die tatsächlichen Auftragsregeln erweitert und getestet sind.

## Zehn Punkte (Stand V44)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vorhandene native Quellen geprüft; neue Material-/Preisregister und Supplements nicht freigegeben. |
| 2 Waffenformen | V35–V43 erhalten. |
| 3 Renderer | V43 Aquarell-Wolken, V42 Inventar-Layer erhalten; passende responsive Dienste-Zeile. |
| 4 Juwelier / Runenschreiber | V43 Rollen und Werkbank-Scope unverändert. |
| 5 Montage/Stats | V42/V43 native Vorgänge unverändert. |
| 6 Kampf/Status | Keine neuen Hooks; noch ausstehende Materialeffekte separat prüfen. |
| 7 Minispiele | Bestehende V42 native Modi und V43-Hotspots unverändert. |
| 8 Welt | Native Händler-, Kundenauftrags-, Sammel- und entdeckte Bücher-Routen ergänzt; 16 Wissensvorschläge zusammengestellt. Noch ausstehend: echte neue Materialbestände, qualifizierte Aufträge, spezifische Lehrbücher und Stationsrechte. |
| 9 Tests | Neue Service-/Buch-/Freigabe-/Run-/Revisions-/Werkbanktests und Rezeptdaten-Abgleich. Vollständiges npm test und native Staging-Syntaxprüfung; echte Geräteabnahme bleibt offen. |
| 10 Backup | V44 Delta inkl. Source-Patch, Code, CSS, Tests, Wissensdaten und Roadmap. Nur bestehender Draft. |

Staging: V35–V44 in Reihenfolge entpacken. npm test und npm run stage:v42 -- /pfad/zum/verifizierten/main /neuer/overlay-ordner. V44_NATIVE_SOURCE.patch ist kumulativ, ersetzt V43-Patch. Standard enabled:false; kein neuer Server, keine Save-Änderung, keine Live-Aktivierung.
