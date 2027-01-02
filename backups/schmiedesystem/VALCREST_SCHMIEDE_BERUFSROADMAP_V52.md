# Valcrest – Schmieden und Schmiedeberuf: priorisierte Fertigstellungs-Roadmap
Stand V52 · 02.01.2027 · Backup #553 · Basis main 9182e916fa5ec6d78e25408d504839cf3f8e3c4d

## Ziel und verbindliche Grenzen
Die Schmiede ist ein Teil von Valcrest, kein separates Spiel: Geschichte → Schmieden/Shop/Werkbank → native Materialien und Bauteile → fertiges Inventaritem → Aufträge, Kampf, Reparatur und Berufserfahrung. Nur die bestehende JS-Webapp, ihre Transaktionen, Zeit, Berufsdaten und Saves. Kein neuer Server, keine zweite Inventarquelle, kein Merge/Deployment des Backup-PR. Alle bisherigen Master-Roadmap-Entscheidungen bleiben erhalten. Diese Liste priorisiert die Restarbeit, ersetzt keine früheren Material-/Effektregeln.

## Was bereits vorbereitet oder umgesetzt ist (nicht live)
- V35–V51: Metallraffination, Qualitätslose, manuelle Teilfertigung, W20-Nachfertigung nach erster eigener erfolgreicher Fertigung, direkte Montage, vier Waffenfamilien (Langschwert, Speer, Axt, Hammer) mit 92 Formen, Wicklung, Ornament, Fassungen und Runen-/Fusionsschnittstellen, elf Affinitäten als Zwischenstand, Bruch-/Ersatzklinge.
- Native Brücke V42 mit existing S.hero.mats / S.forge / S.inv.items, tx/save, Zeit, EP und Berufszugriff; Story-Grafiken V45; drei Ladenbilder V51 mit originalem Bezirksbestand und kaufbaren Rohlingsteilen, Preis-/Qualitätsvorschläge; V52 verdichtete Wimmelbild-Auslage.
- V48 WebGL2/PixiJS-Software-GPU und Desktop/Touch-Emulation; V50 lokale Normal- und Höhenlayer im Feinschliff. Die isolierten Tests sind keine Live- oder Hardwareabnahme. Staging bleibt standardmäßig enabled:false.
- Geprüfte native Referenzen: data/app/01-basis.js (PROF, MASTERS, MAXPROF, PNS), data/app/05-orte-darstellung.js (RCP, profHere/profLv/profXP, work, upTargets, Brann-Aufnahme), data/app/08-oberflaeche.js (learnProf, master, orderDo), data/app/03-fortschritt-welt.js (ordersCard, nameModal). V40-/V42-/V51-Registeraudit bleibt maßgeblich; geprüfte Main-Basis unverändert, Supplementvollständigkeit weiterhin unbestätigt.

## A. Zwingende Arbeiten vor einer spielbaren Freigabe

### 1 — Register, Materialien und Ökonomie · P0 · Freigabeblocker
- [ ] Vollständige aktuelle Valcrest-Register und separate Supplements (einschl. Corhaden, sofern vorhanden), Item-, Loot-, Economy-, Kräuter-/Sammel- und Händlerdaten auf alle vorhandenen Metalle, Legierungen, Reagenzien und verarbeitbaren Materialien prüfen. Native IDs wiederverwenden, Dubletten verhindern; fehlende IDs, Kupferpreise, Quelle, Händler-/Beute-/Sammelort je Stoff ausdrücklich zur Freigabe vorlegen. Erz niemals als Stahl aliasieren.
- [ ] Für jedes bestehende Rezept Materialverfügbarkeit, Menge, Verarbeitung, Wissensquelle, Preis/Qualitätsgrenze und Stationsstufe dokumentieren. Freigabekonfiguration materialMapping/MP und Startreihenfolge sicher einbauen. Losqualität bei Handel, Verbrauch, Vermischung, Rückerstattung und Entsorgung erhalten. V51-Angebote für unregistrierte Metalle bleiben bis zur Freigabe blockiert.
- [ ] Balancing der tatsächlichen Kauf-/Verkaufsspannen, Materialkosten, wertvollen Beute und Teilepreise. V51 ceil(MATPRICE × Rezeptmenge × 1,5), ein Angebot/Tag/Ort/Form/Material, Q45/60/75 sind Vorschläge, keine endgültigen Werte. Kein Geldkreislauf aus Kaufen → Zerlegen → Verkaufen.
- Abnahme: 100 % freigegebene Rezeptinputs erreichbar; keine doppelten IDs/negative Bestände; Preis- und Los-Roundtrip, unregistriertes Material wird verständlich abgelehnt.

### 2 — Berufseinstieg, Karriere, Lehren und Meisterklassen · P0
- [ ] Bestehenden Beruf Schmied nutzen, keinen Ersatzberuf schaffen. Native Regeln erhalten: maximal 3 gelernte Berufe pro Held; Schmied Stufe 1–10; XP-Schwelle aktuelle Stufe × 30; STR +1 auf 3/6/9, Athletik +2 auf 5, Meisterklassenwahl ab 6. Prüfen, ob Schmiedekunst (PNS) und Attribut-/Probenboni in sämtlichen Fertigungspfaden korrekt zusammenwirken.
- [ ] Bestehenden Erwerb über learnProf/Lehrmeister und Branns Gossenbindung Stufe 3 (unter MAXPROF) an Werkbankführung anschließen. Kein zweiter Berufseintrag; neue Lerninhalte, Legierungen, Formen, Runen und stationäre Freischaltungen über verifizierte vorhandene Bücher/Lehrereignisse. 16 Raffinations-Wissensvorschläge V44 konkret zuordnen und Freigabe erhalten.
- [ ] Tatsächliche native Ortsregel prüfen: profHere erlaubt regulär Gildenring/Kronhügel bzw. Heimat mit Werkbank. Gosse/Steinbezirk sind V45/V51-Shop-/Szenenorte, nicht automatisch erlaubte Berufswerkstätten. Autorentscheidung: einfache und mittlere Werkbank per explizitem Orts-/NPC-/Werkstatt-Gate freischalten oder nur Handel/Aufträge; Meisterwerkstatt/Spezialstationen und Heimwerkbank differenzieren. Keine versteckte Lockerung.
- [ ] Meisterklasse Waffenschmied (+1 Waffenschaden, +3 Probe bei zugeordneten Waffen, Meisterwerk-Sockel) und Rüstungsschmied (+1 RK, +3 Herstellung zugeordneter Rüstung/Schilde, Meisterwerk-Sockel) mit echtem native MASTERS-Eintrag, Rezept-/Probe- und Ergebnisprüfung verbinden. Meisterstück-Sockel/Name/Rarität aus bestehender Regel, nicht doppelt vergeben.
- [ ] Berufsansicht: Stufe/EP bis nächste, bekannte Rezepte, Rezept-Meisterschaft nach Material/Form getrennt von Berufslevel, Buch-/Lehrquelle, Standort und blockierende Voraussetzung, Meisterklasse, Werkstücke und Aufträge. Native Arbeitsaktion work(p) und alte Lehr-/Meisterwahl bleiben erreichbar.
- Abnahme: Novize → Stufe 10 über echte Arbeit, einmalige Meilensteine, alte Berufsspeicher, beide Meisterzweige, fehlender Berufs-/Ortszugriff, Brann und Heimwerkbank.

### 3 — Gesamten nativen Herstellungsumfang des Schmiedeberufs abdecken · P0
- [ ] Vergleich native RCP: Stufe 1 Wetzstein/Dolch/Kurzschwert; Stufe 2 Speer/@nah-Verfeinerung; Stufe 3 Langschwert/Streitaxt; Stufe 4 Kettenhemd/Turmschild; Stufe 5 Hammer. Ergänze Dolch und Kurzschwert über bestehende echte IT-IDs und geeignete kurze Formen; Wetzstein als einfaches natives Produkt, kein erzwungenes Waffen-Minispiel.
- [ ] Rüstungsschmied vollständig machen: Kettenhemd, Turmschild; Holzschild ist in MASTERS gelistet, aber nicht in obiger Schmied-RCP, daher Herkunft/Rezepte freigeben. Metallrüstungs-/Schild-Atlanten, passende Teile, Formgebung (Kettenringe, Plattenarbeit, Schildbau) nur nach Designabnahme; bestehende Rüstungs- und Schildwerte/Platzierung, Reparatur, Sockel und Qualität.
- [ ] Alt-Rezepte und @nah-Verfeinerung: eindeutig entscheiden, welche vorhandenen Aktionen weiterhin Legacy bleiben und welche in neuen Werkbankprozess leiten; keine doppelte Produktion/EP-Belohnung, Ressourcen- oder Qualitätsumgehung. Weitere NPC-/Supplement-Waffentypen erst nach vollständigem nativem IT-Abgleich. Bogen/Pfeile, Öl, Stoff/Lederkleidung und Hextech bleiben in ihren bisherigen Zuständigkeiten (Shopverkauf != Herstellungsrecht).
- Abnahme: jede native Schmied-Rezept-ID kann in einer dokumentierten Route legal hergestellt/verfeinert werden; beide Meisterklassen haben sinnvollen vollständigen Spielumfang; keine Änderung von IT-Identität, Ausrüstung oder Fremdberufen ohne Freigabe.

### 4 — Durchgängige Werkbank und Qualitäts-/EP-Balance · P0
- [ ] Vollständiger nativer Spielablauf vom ersten Metall-/Holzlos bis zum fertigen Inventargegenstand. Reale Werkstücke in allen relevanten Minispielen, Temperatur-/Guss-/Hammer-/Abkühl-, Holzabtrag-, Wicklungs-, Feinschliff- und Fassungsschritte materialabhängig; Montage bleibt spielfrei. Erste erfolgreiche Eigenfertigung pro Form/Material schaltet genau ihre W20-Nachfertigung frei; gekaufte Teile nicht.
- [ ] Lokale JS-Validierung der Eingaben/Replays und Job-Scope bei Abbruch, Tab-/Ortswechsel, Reload und Save. Reservierte Materialien/Teile genau einmal zurück oder verbraucht; keine doppelte native UID. Keine Behauptung absoluter Cheat-Sicherheit.
- [ ] Zeit-/EP-Balance des Port-Prototyps (aktuell action +5 min, Würfel-Finish +60 min, Erfolg +8 / Fehlschlag +3 EP) pro Werkstück, Qualität, Schwierigkeit und Produktionsmenge prüfen; minutengenaue integrierte Uhr, native Arbeitstage, Vermeidung von trivialem EP-Farming und doppelter Meisterbelohnung. Lehr-/Übungsmodus separat ohne Material-/Item-/EP-Ausgabe, Debug nur admin_dev.
- Abnahme: End-to-End einmal je Materialklasse/Familie/Prozess, mindestens ein Fehler/Abbruch/Retry; keine Mastery/EP beim Kauf; Rohstoffe, Zeit, Geld, Qualität und Inventar konsistent.

### 5 — Native Werte, Kampfeffekte und Haltbarkeit · P0/P1
- [ ] Montagewerte mit originaler IT, Stats-/Bonusansicht, Waffengriff/Anforderung, Rüstung/Schild und nativen Gem-/Runen-/Fusionseffekten abgleichen; Qualität und Quellen sichtbar. Keine doppelten Waffen-, Meister-, Gem- oder Materialboni.
- [ ] V38–V40-Port gegen tatsächliche Kampfabläufe prüfen, verbleibende belegte Materialregeln (Mana-Speicher/Entladung, Heil-/Regenerations-/Statuspfade, Titan-Bewegung/Technik, Elementarmetallwerte) nach Register-/Regelfreigabe anschließen; Normal/Elite/Geist, Nullzone, Bruch und laufender Kampf. Verschleißrate bisher 0: Wert und Reparatur-/Ersatzteilökonomie abstimmen. Einzelteilverschleiß und Generalisierung über Obsidianschwert hinaus nur nach Freigabe.
- [ ] Native Reparatur-/Verfeinerungs- und Verwertungswege mit Werkstückmetadaten schützen; reale verlorene Boni, Bestandsentnahme, Platzierung/Überlauf, Save-/Load-Status.
- Abnahme: belegte Effektmatrix je Material/Slot/Qualität mit echten HP-/Mana-/Status-/Trefferprüfungen, keine Doppelzählung, Bruch und Reparatur erhalten übrige Teile.

### 6 — Kundenaufträge, Welt und Werkstattdienste · P1 (für vollständigen Beruf)
- [ ] Drei Werkstattausstattungen / vier Orte erhalten; Story-Hotspots, Shop, Sammeln, Auftragsbrett und Bücher/Lehrmeister mit echten Orts- und Wissensgates, Händler-/Ruf-/Zeitregeln verknüpfen. Optional konkrete NPC-Händler/Lehrmeister je Ort nach Lore-/Register-Abgleich; kein erfundener NPC als bestehend.
- [ ] Native S.orders/orderDo erweitert statt Parallelquests: vorhandene Definition und Menge beibehalten, bei neuen Schmiedeaufträgen optional Mindestqualität, Material, konkrete Teil-/Item-UID, Abgabeort/Zeit; Vorschau und explizite Auswahl, Verbrauch und Auszahlung atomar, keine unbeabsichtigte Abgabe ausgerüsteter Lieblingswaffen; Auftrags-EP/Ruf/Belohnungen aus bestehenden Systemen. Aufträge abgestuft für Lehrlinge, Gesellen und Meister (Inhalte/Belohnungen freigeben).
- [ ] Rohstoff-/Teilehandel und An-/Verkauf geschmiedeter Items, Werkstattdienst Reparatur, Veredelung, ggf. Auftragsherstellung durch NPC als getrenntes Angebot (keine Spieler-EP). Preise und Öffnungszeiten nativ; Wiederauffüllen bei Tageswechsel, kein Einkaufen außerhalb Ort/Revision.
- Abnahme: kompletter Erwerb/Herstellungs-/Auftrags-/Belohnungs-/Verkaufszyklus, keine Doppeleinlösung, tatsächliche UIDs und Inventar, gesetzte Gilden-/Bücherflags.

### 7 — Berufsübergreifende Arbeit · P1
- [ ] Schmied stellt Fassung her und setzt fertigen Edelstein ein/entnimmt ihn; Juwelier erschafft/schleift/verbessert Steine, Runenschreiber graviert Runen/Fusionen. Magische Fusionsgravur nutzt tatsächliches dauerhaftes Eigentum und Rang, kein Schmiede-Ersatz für Spellcraft. Spezialstationen, Buch- und Lehrerfreischaltung prüfen.
- [ ] Separates Meisterfassungs-/Resonanzspiel korrekt mit nativer Fassungsqualität verknüpfen (V42 ausdrücklich offen); 16 Schliffe/Grade, echte Grafiken, native Gem-Auswirkungen, Schutz gegen Bypass. Lediglich fertige Fremdteile/Leder/Öl/Pfeile verkaufen, ohne fremde Herstellungsberechtigungen zu übernehmen.
- Abnahme: verifizierte Rollen, Ort, Material und Wissen in allen UI-/TX-Pfaden; kein Beruf kann unerlaubt anderen Lern-/Meisterfortschritt erzeugen.

### 8 — Optik und Barrierefreiheit · P1/P2
- [ ] Werkbank-, Shop- und Inventaransichten grafisch vereinheitlichen; reale neue Dolch-, Kurzschwert-, Schild- und Rüstungsteile statt Platzhalter. V52 Auslagen: 12 reale UID-Angebote pro Seite, zwei je Fach, variierte Pose, kein Dummy-Bestand; zugängliche Liste und Detailansicht erhalten. Bestehende Aquarell-Wolken und Originalminispiele nicht neu rendern.
- [ ] Spätere separat gewünschte Magieeffekt-Überarbeitung für alle 11 Affinitäten angesichts der Autorenreferenzen (Feuer, Blitz, Frost besonders; organische Kanten, Lichtreaktion, Animation, Form-/Materialbezug), alle Waffenfamilien und ggf. Rüstung nach Freigabe. Shader/Normal-Layer, Pixi-Filter, statischer Fallback, Reduced Motion, Nullzone, Bruch und mobile Lesbarkeit.
- Abnahme: visuelle Vergleichskataloge, echte Renderer, kleine Inventaransichten, Touch-/Keyboard-Verhalten; echte Grafikabnahme durch Autor. Magie-To-do bleibt später, nicht unmittelbarer Live-Blocker für vorhandene Effekte.

### 9 — Gesamtintegration und Abnahme · P0 vor Veröffentlichung
- [ ] Separate vollständige Main-Kopie mit aktuellen Register-/Supplementstufen, V35–V52 rekonstruieren, native Quelltextanker erneut verifizieren, enabled:false als Standard. Nur nach Freigabe auf einem isolierten Testzweig aktivieren. Alt-Saves, neue Charaktere, Gossenpfad Brann, beide Meisterklassen, Heimwerkbank, Handel/Auftrag, vollständige Fertigung, Reparatur und Kampf.
- [ ] Wirkliche Android-/iPad-/Safari-/Desktop-Browser, PWA offline/online und Service-Worker-Updates, GPU-Hardware PixiJS WebGL2 ggf. WebGPU, Speicher/Texture-Dispose, Leistung. Vorherige SwiftShader-Abnahme bleibt als Software-GPU klar gekennzeichnet. Kein versprochener 60-FPS-Nachweis ohne Messung.
- [ ] Gezielte Tests: falscher Beruf, Ort, Tag, Preis, UID, alte Revision, volle Tasche, Geldmangel, fehlendes Material, leere Liste, unterbrochener Job, Save-Roundtrip, Nullzone, In- und Out-of-Combat, Meisterwahl; zusätzlich balancierte Karriere-Simulation und manuelle Autorenabnahme.
- Abnahme: reproduzierbare Regression erfolgreich, alle Kernpfade im echten Testspiel, Hardwarematrix dokumentiert, Restprobleme transparent. Keine automatische Produktivsetzung.

### 10 — Backup, Review, Übergabe
- [ ] Jede Etappe als differenzielles ZIP, Code, Assetquellen, Tests, Nachweis, Master-Roadmap und SHA im bestehenden Draft-PR #553 sichern, V35–V51 nicht überschreiben.
- [ ] Finales Übergabedokument mit Register-/Designfreigaben, Konfiguration, Migration und Rollback; separater Integrations-PR erst nach explizitem Auftrag. Ursprünglichen Backup-Draft nie mergen oder deployen.

## Empfohlene Reihenfolge
1. P0 Register/Ökonomie und Profi-Audit (1–2), inklusive gezielter Autorenentscheidungen über Ortsgates, Preise und Lehren.
2. Native Schmied-Rezepte vollständig (3) und Qualität/EP/Meisterwerk (4), zuerst Dolch/Kurzschwert; dann Rüstung/Schilde. V35–V52 unverändert nutzbar.
3. Kampfeffekte und Reparatur (5), Aufträge/Welt/Handel (6), Fremdberufe (7). Einzelne Paketprüfungen parallel zur fachlichen Ausarbeitung, aber keine unabhängigen parallelen Save-/Item-Systeme.
4. Künstlerische Nacharbeit (8, Magieeffekte ausdrücklich später), echte Abnahme (9), Übergabe (10).

## Entscheidungen, die noch vom Autor benötigt werden
- Freigabe Material-/Preisregister, Gewinnspannen und Shopqualität; keine bisher gesperrten Register ohne Prüfung öffnen.
- Darf in Gosse und Steinbezirk tatsächlich geschmiedet/gelernt werden, und welche Stufen/Stationen sollen die Werkstätten jeweils bieten?
- Welche bestehenden Legacy-Rezepte werden vollständig zum modularen System überführt, welche bleiben als einfacher Produktionsweg?
- Freigabe konkreter Rüstungs-/Schildformen, Werkstattminispiele, XP-/Zeit-/Qualitätsbalance, Auftragsstufen und Belohnungen.
- Abschließende Abnahme; kein Livegang ohne Auftrag.
