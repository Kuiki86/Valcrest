# Valcrest Schmiede V43 – Aquarell-Wolken im Geschichtenmodul
02.01.2027 · Backup-Kandidat · V35–V42 vorausgesetzt. Main-Referenz 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head 4814f8dbc496a0a0b59a6348f181cea573033324.
V42 ZIP SHA-256 67ac015a53be08d1526ddd145f07c055c5b19a5d9849f6fbc97628c49893d947.

## Autorenauftrag / grafische Entscheidung
Weltanbindung vor Wirtschaft, Lehrbüchern und Kampf-Hooks. Schmieden als wolkenförmig ausgefiederte, blumige Aquarellfelder direkt im Geschichtsmodul. Interpretiert als klickbare transparente Vignetten, nicht als neues Menü oder rechteckige Kacheln. Drei neu erzeugte Motive basieren auf den vorhandenen V18-Werkstattbildern: handgemalter Aquarell-/Tusche-Stil, warme Naturfarben, organische Pergamentränder, dezente Wildblumen. Atlas 2172 × 724 px (3 × 724 × 724), mit echtem Alphakanal; WebP-Format für clientseitige Webapp. Der Atlas wird ohne Streckung oder neue Hotspot-Vermessung als Vignette verwendet. Bestehende hochauflösende 1672 × 941 Werkstattbilder und 3/4/5 kalibrierte Arbeitsplätze bleiben unverändert.

## Native Szenenintegration
- Native storyView() rendert das ortsabhängige Feld nach dem Geschichtslog, vor Aktionen, nur in erlaubtem Weltzustand. Die Wolke wird nicht als Log-Eintrag, DM-Text oder neuer Save gespeichert.
- Gosse: einfache Gassenschmiede. Steinbezirk und Kronhügel: Handwerkerschmiede. Gildenring: Meisterschmiede. Die sichtbaren Orte übernehmen V17/V18; Berufsrechte werden davon getrennt. Auch ohne Berufsrecht kann der Spieler die Szene ansehen, aber keine Arbeit beginnen.
- Klick öffnet das bestehende detailreiche Werkstattbild mit Esse, Amboss und Montagebank; je Stufe zusätzlich Verzierungs- und Runenwerkbank. Die Touch-/Tastatur-Hotspots und zugängliche Liste sind gleichwertig. Bei Bildfehler bleibt die Liste erreichbar.
- Arbeitsplätze öffnen die entsprechende native V42-Unteransicht (Schmelzen, Teilfertigung, Montage/Klingenersatz, Verzierungen, Runen/Fusion). Aktive Jobs dürfen nur am zuständigen Platz fortgeführt werden. Rückkehr per nativer Tab-Historie, Story-Szene und Scrollposition; keine neu erfundene Navigation/Speicherung.
- Jeder Klick prüft Run-ID, Ort, Revision und Weltzustand; während der Arbeit Scope anhand Run-ID/Ort/Beruf und tatsächlich erlaubter Operation. Keine Umgehung durch andere Werkbank-Buttons. V42-Host-Transaktionen bleiben einzige Mengen-/Item-Autorität.
- Native PROF-Schmied (Gildenring/Kronhügel, ggf. bestehende Heimwerkbank) und PROF-Runenschreiber (Arkanum/Messing, ggf. Heimwerkbank) absichtlich **nicht** eigenmächtig erweitert. Die Gosse-/Steinbezirk-Vignetten und Meister-Runenbank sind als Orte sichtbar, aber können noch freizugebende Berufsort- bzw. Stationsrechte erfordern. Keine neuen IDs, Handwerksrechte, Ressourcen, Preise oder Zauber.
- Kein Gameserver, kein neues Save-System. Native Story-Schnittstelle und V42-Installationsgenerator in einem Overlay auf überprüftem main erweitert; weiterhin deaktiviert erzeugt. V43_NATIVE_SOURCE.patch ersetzt den kumulativen V42-Source-Patch beim Staging (nicht beide direkt anwenden).

## Zehn Punkte (Stand V43)
| Nr. | Stand / nächste Abnahme |
|---|---|
| 1 Register | Vor V43 unveränderte main-Base und bestehende V40/V42-Audits bestätigt. Fehlende Supplement-/Materialregister weiterhin Freigabeblocker; keine Änderungen. |
| 2 Waffenformen | Alle vorhandenen V35–42-Formen und Kunstassets unverändert. |
| 3 Renderer | Drei neue echte Aquarell-Wolken mit transparenter Kante; V41 Waffenlayer und V42 Inventar-Canvas unverändert. |
| 4 Juwelier / Runenschreiber | Werkbank-Hotspots folgen unveränderten Berufs-/Ortsrechten. Runen-/Fusionsansicht gemeinsam im Meisterplatz, falls freigegeben. |
| 5 Montage/Stats | Zuständige Bank öffnet native Teil-, Schmelz-, Montage-/Ersatzansicht. Scope prüft Operation, laufende Jobs und Weltzustand. |
| 6 Kampf/Status | Keine neuen mechanischen Änderungen, bisherige V42-Hooks unverändert. |
| 7 Minispiele | Bestehende V42 native Modi bleiben, passend zum ausgewählten Werkplatz geöffnet. |
| 8 Welt | **V43 Schwerpunkt**: native Story-Wolke, Werkstattbild mit echten Hotspots, Berufsprüfung, Rückkehr zur Story. Händler-/Loot-/Lehrbuch-/Auftragsintegration als nächste Schritte. |
| 9 Tests | Vollständiges npm test inkl. V43; 4 Ortsvarianten, 3 echte Atlas-Zellen inkl. Alpha, 3/4/5 bestehende Hotspots, Berufs-/Ort-/Revision-/Run-/Job-Scope, Rückkehr und blockierte Weltzustände. Visuelle Rasterprüfung auf dunklem Story-Hintergrund. Acht native Quellen verifiziert und syntaxgeprüft. Echter vollständiger Browser-/Mobilgeräte-/PWA-Test offen. |
| 10 Backup | V43 Differenzpaket mit Aquarellatlas, Proof, Story-Code, Quelltextplan, Tests und Roadmap. Nur bestehender Draft. |

## Staging
V35 bis V43 in richtiger Reihenfolge rekonstruieren. `npm test`; `npm run stage:v42 -- /pfad/zum/verifizierten/Valcrest /neuer/overlay-ordner` (historischer Scriptname; erzeugt V43). Auf separate vollständige Kopie des referenzierten main anwenden, niemals auf main/live. Konfiguration bleibt enabled:false. Kein echter Spielstand geändert. Native Story-Aktivierung und reale Geräteabnahme erst nach Freigabe. 
