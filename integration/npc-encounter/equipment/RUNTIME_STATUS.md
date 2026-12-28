# Korrektur 28.12.2026 (verbindlich, überschreibt historische Wellen)
Siehe CLAUDE_START.md. Welle 13/14 für Heldenmunition zurückgebaut, Autolader NPC-only, 35%-Einzeldrop, Kriegstitan verborgen, Fallenbewegung und null-LP-Fix, ausgelagertes NPC-Skript, 15 eigene Grafiken; Akquisition gesperrt. Keine neue Welle. Historischer Wellenstatus nachfolgend, nicht als aktuelle Autorregel lesen.

# Runtime-Welle 1
Arbeitsauftrag vom 28.12.2026: Entwürfe im Draft technisch weiterentwickeln. Keine Live-Freigabe. Die Werte der Welle stammen aus dem Katalog v2; keine neue NPC-Spawnintegration.
- 15 neue reguläre IT-Einträge: 14 Nahkampfwaffen plus Buckler. Bestehende Gambeson-Definition wiederverwendet. Native Klassen, Schadenswürfel, Tags, Form, Rotationen, Portdesigns, Seltenheit, Affixe, Socket/Enchant eligibility, RK/Schutz und native Itemansicht durch vorhandene Funktionen. Vorläufig echte Kategorie-Fallbackbilder, keine neuen Grafiken.
- 16 stabile RCP-IDs als Anhang, bestehende RCP IDs unverändert; MASTERS-Zuordnungen Waffenschmied, Rüstungsschmied, Gewandmeister. Native Handwerksproben/Material-/Wirtschaftslogik unverändert.
- Reguläre Händler erhalten nach Mindestlevel optional einen weiteren gewöhnlichen Itemslot (30% Vorschlag). Bestehende Hauptpools unverändert; kein generischer Lootpool erweitert.
- Nur neu definierte Zweihänder sind bei platziertem funktionsfähigem Schild nicht als Waffenangriff oder Waffentechnik wählbar. Kein übergreifendes Hand-Slot-System für alte Waffen; native Grid-Inventarsemantik bleibt bestehen. Kein Schildbonus bei gleichzeitiger Zweihand-Aktion. 
- 21 Einträge weiterhin gesperrt (runtime-wave1.json). Darunter physische Würfe/Parierdolch, Handarmbrust und Bolzen, Flasche/Tränke/Fallen, Enterhaken, Schlüssel. Nicht mit unvollständiger Mechanik registrieren.
- NPC-Inventar und actor-neutrale Ausführung, Spawn/Beute, volle Browser/Save/Combat-Regression und echte Individualgrafiken weiterhin offen. A/B dürfen diese Welle erst nach eigener Regression anbinden, nicht stillschweigend ihre Wahrscheinlichkeiten ändern.
## Geprüft
node --check für 01-basis, 04-kampf, 05-orte-darstellung, 08-oberflaeche erfolgreich.
validate.cjs, validate-integration.cjs erfolgreich.
runtime-wave1.test.cjs: 159 gezielte Checks an extrahierten tatsächlichen nativen Funktionen in Node VM (IT, wclass, shapeOf, RK-Selektor, Waffenlegalität, Angriffsgate, Rezept-/Shop-Register); kein vollständiger Browser-/Spieltest.

## Welle 2 (28.12.2026)
Actor-lokaler Equipment-/Munitions-/Ladezustandsvertrag in 04-kampf.js; 56 gezielte Checks. Siehe RUNTIME_WAVE2.md für Implementierung, Integrationsreihenfolge und Sperren. Kein NPC-Spawn oder Angriff/Beute-Dispatch aktiviert; 21 Gegenstände weiter gesperrt.

## Welle 3 (28.12.2026)
Physischer NPC-Wurf mit Transfer derselben Item-UID in den Encounter-Bodenzustand und nativem enemyTurn-Dispatch; Nachweis mit lokalen Item-Fixtures. 66 gezielte Checks, alte Wellen unverändert grün. Noch keine neuen Item-IDs freigeschaltet, Spielerabholung/Beute und vollständiger Spawn offen. Siehe RUNTIME_WAVE3.md.

## Welle 4
NPC-Fernkampf mit typisiertem Munitionsverbrauch, Nachladezustand, Runenelement, nativer Jäger-Spezialpfeilplanung und Durchschlag-Bolzen-Regel (Arbeitswerte Gruppe B). 129 gezielte Checks, alte Wellen grün. Säurewirkung gegen Spieler, Spieler-/Beuteanbindung und echte Bolzen-/Handarmbrust-Registrierung offen; 21 Gegenstände gesperrt. Siehe RUNTIME_WAVE4.md.

## Welle 5
NPC-001-Flaschenreaktion mit tatsächlicher erster regulärer Heldenbewegung und einmaligem Besitzverbrauch; nativer enemyTurn-Verbrauch für Blendpulver und Rum mit befristetem RK-/Waffenschaden. 102 gezielte lokale Checks, alte Wellen grün. Rauchzone/STR-Trank, Spawn- und Spieler-/Lootpfad offen. 21 Items weiterhin gesperrt. Siehe RUNTIME_WAVE5.md (inkl. Präzisierung zur nativen Säure-Korrosion).

## Welle 6
NPC-015/017 Kontaktfallen: native Jägerhandwerk/Wild-Hunting-Receiptprüfung, Besitztransfer, regulärer Gegnerzug und regulärer Heldenbewegungspfad für Gift/Blend. 88 gezielte Checks; 600 insgesamt in Wellen 1–6. Vier andere Fallentypen sowie Spawn, alternative Bewegungen, Renderer, Entschärfung, Spieler-/Lootpfad offen. 21 Gegenstände weiter nicht registriert. Siehe RUNTIME_WAVE6.md.

## Welle 7
Eisen-/Brandfallen: tatsächliche Pfadunterbrechung, scRooted-Bewegungsbudget/Sprung/Rollengate und Rundentick, native Feuer-Statuschance. 88 neue Checks, 8 überholte Negativchecks in Welle 6 ersetzt; aktuell 680 lokale Checks grün. Schlinge/Netz bleiben wegen offener Regelentscheidungen gesperrt; keine neuen registrierten Gegenstände. Details/Arbeitsannahmen: RUNTIME_WAVE7.md.

## Welle 8
Schlingen-/Netzfallen: native GES-Probe, Slow-Timer, Aufsteh-Aktion im Kampfraster, Radius 1 und Festsetzen der echten Kampfverbündeten; alle sechs Fallenauslösepfade mit Test-Fixtures. 100 neue Checks, 8 überholte Wave-6-Sperrchecks entfernt; insgesamt 772 aktuell grün. Registry/Spawn/Beute, vorbereitete Fallen, Fernzünder/Schnellplatzierung, Entschärfung/Grafiken und Browserprüfung offen. 21 Items weiterhin gesperrt. Siehe RUNTIME_WAVE8.md.

## Welle 9
Sieben Regelbereiche vom Nutzer bestätigt (TRAP_RULES_APPROVED.md). Schnellplatzierung/Fernzünder im regulären Gegnerzug, native Sicht-/Besitzprüfung und atomarer vorbereiteter Platzierungsvertrag (Start-Host fehlt). Vollständige Iteminstanz im Encounter für spätere Bergung gesichert, kein Lootaward. 99 neue Checks, insgesamt 871 lokale Checks. Erkennung/Entschärfen, alternative Bewegungen, Spawn, UI/Grafiken/Loot/Browser weiter offen; 21 Gegenstände gesperrt. Siehe RUNTIME_WAVE9.md.

## Welle 10
Geheime native Wahrnehmungsprobe, Bewegungshalt, echte Ally-Kontaktpfade, Konstrukte/Untote umgehen Erkennung, Fingerfertigkeit/Entschärfen/UID-Bergung, sechs generierte Icons und UI-Quellanker. Erzwungene Verschiebung/Rollenlandung angeschlossen, Rune-Warteschlange beibehalten und Roh-/Spell-Zweige getrennt. 108 neue lokale Checks, insgesamt 979. Spieler-Item-Register, Spawn, Sturmangriff, Story-Gefährte, NPC-Entschärfung, Browser und vollständige Lootabnahme offen. Siehe RUNTIME_WAVE10.md.

## Welle 11 – Technik-Parität (erste native Bewegungsprüfung)
Gemeinsamer Lern-/Technik-Entwicklungsvertrag in separatem Draft #457 (A/B, keine Lernfreigabe). Native Ritter-Ansturm-`legal`-Funktion gegen tatsächlich ausgeführte Heldenbewegung geprüft: Stopp vor erster Zelle und durch Eisenfalle nach erster Zelle nicht freigegeben, zwei tatsächlich zurückgelegte Felder trotz ausgelöster Giftfalle freigegeben. Story-Gefährte folgt nicht mehr einem Bewegungspfad, wenn der Held überhaupt kein Feld betreten hat. 18 zusätzliche gezielte Checks, insgesamt 997. NPC-Sturmangriff und eigene Story-Gefährten-Fallenwirkung noch offen: bestehender COMP-Host hat keine LP/Statusinstanz, lediglich `down`-Rundengate; keine erfundene Schadensumrechnung. #457 separat prüfen und kanonische Techniken erst nach Parität/Abnahme anschließen.

## Welle 12 – Siegbeute
Native `victory()`-Anbindung für die tatsächlich vorhandenen Nicht-Munitionsinstanzen normaler profilierten Gegner; geworfene Items und geborgene Fallen, UID-/Owner-Kollisionen, idempotenter Claim nach JSON-Roundtrip, keine Ersatz-Lootwürfe. Duelle, Geflohene/Ergebene/Beschwörungen geschützt. 87 neue lokale Checks; insgesamt 1084. Gezählte Munition weiterhin fail-closed (ganzer Besitzer unbeansprucht); produktiver Spawn und vollständige Browser-/Save-/Spieler-Munitionsabnahme weiterhin gesperrt. Details in RUNTIME_WAVE12.md.

## Welle 13 – Gezählte Heldenmunition
Native M()-Typprojektion, attack0-Verbrauch bei gültigem Schuss (auch Miss/Trugbild, keine Kosten bei blockierter Linie), alternative native JAG-Spezialpfeilauswahl ohne doppelten Verbrauch, UID-/Stückzahlerhalt bei gewöhnlicher Munitionsbeute, Schusszahl-Anzeige und Handelsgate. 103 neue lokale Checks; insgesamt 1187. Gewöhnlicher Kurzbogen und vier bestehende Runenkugeltypen für normale Feuerwaffen; Altmunition ohne units unverändert. Bolzen/Nachladen, Spezialbeute, Händlerpreise, Spawn und vollständige Save-/Browserprüfung offen. Zahlenvorschläge zu seltener Spezialmunition separat festgehalten und nicht aktiviert. Siehe RUNTIME_WAVE13.md und AMMO_RARITY_PROPOSAL.md.

## Welle 14 – Armbrust-Autolader
Bestätigt: drei Schüsse pro Ladung. Native NPC- und Helden-Nachladelogik über tatsächliche Bolzenstückzahl, Teilmagazin, Reservierung, gültige Schüsse, kein kostenloses Nachladen. 74 neue lokale Checks, alle bisherigen lokalen Wellen und beide Katalogvalidatoren grün. Neue Katalog-ID nur als gesperrter Entwurf: Bolzen und Autolader sind noch nicht im Produktionsregister aktiv. Siehe RUNTIME_WAVE14.md.

## Welle 15 – Wurfwaffen
Autorfreigabe und 21/21 CI auf dem Vorgängercommit. Drei native IT-/Asset-Einträge, Nahkampf und Wurf, echte Hero-/NPC-UID-Transfers, gerenderte Bodenposition, Bergeaktion und Rückgabe eigener Waffen bei Sieg. 18 Registerkandidaten, 19 gesperrte IDs, ein vorhandener Wiederverwendungskandidat. 93 neue native Hostchecks; Welle 3 erweitert auf 84 Checks, Korrekturvertrag 121. Kein Spawn und keine Händler-/Rezeptfreigabe. Siehe RUNTIME_WAVE15.md.
