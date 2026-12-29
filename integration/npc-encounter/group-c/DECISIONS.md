# Gruppe C – Entscheidungsprotokoll
## NPC-019 Totenbeschwörer / Nekromant (Normalgegner)
- Autor: „Nekromant 15% Widerstand gegen Flüche, Wldritsch, Schatten. Anfälligkeit gegfn Arkan und Heilig/Licht.“ Bestätigte Richtung; vorgeschlagene genaue Anfälligkeiten Arkan +15%, Licht +25% noch nicht separat bestätigt. Fluch-Widerstand −15 Prozentpunkte als vorgeschlagene Auslegung, keine doppelte Anrechnung auf Schaden und Zustand.
- Autor: „Bei dem Knochenwächtern 80% Ohne magische Fähigkeiten (nutzt waffen der verstorbenen, 20% Knochenmagier die Frostsplitter oder Leerenblitz (oder wie der heißt) casted“.
- Autor bestätigt mit „Ja“ die nachfolgende Ausarbeitung: absolut 80% Knochenkämpfer (keine Zauber, echte Waffen der Verstorbenen), 10% Frostmagier (frostsplitter), 10% Leerenmagier (leerenblitz); Magier eigener Manavorrat, Distanz-KI. Knochenwächter immun gegen Gift, Furcht und Krankheiten; doppelter Lichtschaden gemäß vorhandener Mechanik; keine Wahrnehmungsprobe bei Fallen; keine zusätzlichen EP oder Beute beim Tod wiedererweckter Gegner.
- Beide Zauber im lokal geprüften IT/Zauberkatalog 01-basis.js vorhanden. Frostsplitter Basis 2W6, 2 Mana; Leerenblitz Basis 3W8, 3 Mana, nativer Betäubungseffekt. Native Rang-, Ressourcen- und Beschwörungsregeln wiederverwenden. Keinen Held-Manavorrat oder dessen Inventar verändern. Keine kopierten Gegenstands-UIDs oder neue Loot-Quelle. Waffenloser Verstorbener, Magier-Manavorrat und Besitzübergang bei Beschwörung als technische Anschlussfragen offen; keine automatische Ersatzwaffe erfinden.
- Basisprofil, genaue Anfälligkeiten, Variantenquoten des Nekromanten, Zerfall bei Tod des Beschwörers und Echochance noch zur Gesamtfreigabe. Kein Upload, kein PR, kein Runtime-Hook.
- Gesamtfreigabe Autor „Ja“: +15% Arkan, +25% Heilig/Licht, Zerfall beim Tod des Nekromanten, 3% Nekromantie-Echo, zuvor vorgeschlagene Grundwerte, Fähigkeiten und Varianten bestätigt. Die obigen offenen Designpunkte zur Gesamtfreigabe sind damit geschlossen; technische Anschlussfragen bleiben offen. Nächste Familie NPC-020 Kampfmagier.

## NPC-020 Kampfmagier (Normalgegner, in Abnahme)
Autor: „Elementar Konter, frostklingen können Feuerzauber canceln, Flammenklinngen Eis und Wasserzauber, Sturmklingen Erdmagie und Schamsnenzauber und Arkan Eldritch. 2% sollen Nullfeld beherrschen“.
- Gegenspezialisierungen bestätigt: Frost -> Feuer; Flamme -> Frost/Eis und Wasser; Sturm -> Erde und Zauberschule Schamanismus; Arkan -> Eldritch (Schule, inklusive Leere). Wasser über tatsächliche Metadaten prüfen, kein neues Element erfinden. Abbruch nicht Reflexion.
- Nullfeld = bestehende Arkane Nullzone (004). 2% vorgeschlagen als absolute familienweite, variantenunabhängige einmalige Auswahl; Rang I vorgeschlagen. Bestehende reaction/control engines wiederverwenden, actor-neutral für NPC mit eigenem Mana, nicht hero-globale Felder. Reaktionsvorbereitung, Probe, Reichweite, Kosten und fehlende Wasserzuordnung als Anschluss-/Abnahmepunkte. Keine produktive Integration/Upload.
- Autor: „Mana um 6 zum start erhöhen“: Basis-Mana 22 (vorher 16), +2 je höherer Stufe; Ausrüstungsboni separat. Autor „Nächster“ als Freigabe zur nächsten Familie verstanden; übriger vorgeschlagener Kampfmagier-Entwurf einschließlich Elementarkonter, 2% Nullzone und Varianten zur Ausarbeitung übernommen. Keine Runtime-Freigabe.

## NPC-021 Elementarmagier (Normalgegner, in Abnahme)
Autor: „Alle besitzen arkanes Schild und msgische gegenstände“. Als alle fünf Elementarmagier-Varianten verstanden: 100% kennen arkanschild (bestehender Grundkern, 2W6 Schild, 2 Mana vor Rang-/Item-Modifikatoren); 100% besitzen mindestens einen echten magischen Gegenstand. Passende Elementarrobe kann die Bedingung erfüllen; keine pauschale Extra-Beute; konkrete Fokus-/Itemverteilung nach Familienabnahme, vorhandene IDs und wirkliche NPC-Boni prüfen. Zauberkenntnis bedeutet nicht kostenlos aktiver Start-Schild. Ob auch für sämtliche magischen NPC-Familien gewünscht, ggf. abfragen.
- Autor „Nein“: Arkaner Schild und magischer Gegenstand nicht für alle weiteren Magierfamilien verallgemeinern; gilt ausschließlich Elementarmagier. Autor „Weiter“ als Abnahme der zuvor vorgestellten übrigen Profilwerte und Fortsetzung mit NPC-022 verstanden. Keine Runtime-Freigabe.

## NPC-022 Illusionist (Normalgegner, in Abnahme)
Autor: „Mentaler Schmerz(passive): Word ein Trugbild angegriffen erleidet sein Angreifer 1w4+1 Schaden“. Passive, familienweit: 1W4+1 Schaden an tatsächlichem Angreifer eines angreifbaren Trugbilds. Vorgeschlagene Klarstellung: bei Angriff auf bzw. Abfangen durch Trugbild, unabhängig vom Trefferwurf, einmal pro Angriff/Auflösung; kein eigener Gegenangriff, keine Rekursion, kein Mana, keine Auslösung durch reine Aufdeckung/Ablauf. Schadensart Arkan vorgeschlagen (kein eigenes Mental-Schadenssystem); technische Prüfung der vorhandenen Decoy-Hooks und Schadensroutine, auch für Verbündete. Noch kein Runtime-Hook.
- Autor „Ja“: Mentaler Schmerz mit Arkan-Schaden und vorgeschlagenem Trigger bestätigt; gesamtes zuvor vorgestelltes Illusionistenprofil zur Ausarbeitung übernommen. Keine Runtime-Freigabe. Nächste Familie NPC-023 Hexenmeister.

## NPC-023 Hexenmeister (Normalgegner, in Abnahme)
Autor: „Hecer haben bis zu 3 verschiedene Tränke dabei“. Höchstens 3 unterschiedliche Trinktränke; Verteilung 0/1/2/3: 10/40/35/15% als Vorschlag, konkrete Auswahl nach Freigabe. Giftphiole als separates Wurfitem vorgesehen. Autor „Ja“ zur Ausarbeitung weiterer Tränke im separaten #454: siehe potion-expansion.json und POTION_EXPANSION.md. Keine magische Verbrauchsgegenstandsfreigabe über Katalogeintrag.
- Autor „Bitte ausarbeiten dann der runen magier“: Fortsetzung mit NPC-024 nach Trank-/Waffengrafik-Addendum. Hexenmeister-Grundprofil zur nächsten Familie übernommen; Trankpool und genaue Mengenverteilung weiter als offene Designentscheidung aufführen (maximal drei verschiedene bestätigt). Ausstattungsgrafiken #454 Head 1147d4b3418a5c544c780766f17ea8347e3ad6bf; kein Merge.

## NPC-024 Runenmagier (Normalgegner)
Autor „Jop“: vollständiges zuvor dargestelltes Profil einschließlich Grundwerte, Runenwall/Wächterrune/Siegelrune, Elementarrunen, Imperative Wächterrune, Runenfallen aus bestehenden Auslösern, 2 aktive Kampfrunen max, 25% vorbereitete Rune bei passendem Encounter, Widerstände, Varianten, KI, Beute abgenommen. Native Rang-/Objekt-/Trigger-/Persistenzregeln haben Vorrang. Kein künstlicher Schadenseffekt bei Wächterrune (Alarm). Kein Runtime-Hook. Nächste Familie NPC-025 Schamane.

## NPC-025 Schamane (Normalgegner, in Abnahme)
Autor: „Jede Variante erhält ein besonderes passive. GEISTERRUFER kann Schaden der auf ihn geht mit Geister zu hälfte aufteilen. Sturmschamane bitze springen über und können betäuben. Totemmeister , Sturmstotem kann jede 3. Runde einen Blitz verschießen. Kriegsschamane hat 2KraFttgänke zusätzlich. Passive Naturzauber erhöhen bis zum ende des kampfes seinen schaden um 1. (10mal stapelbar)“
- Geisterrufer: 50% Schadensumleitung auf einen lebenden eigenen Geist. Kein Geist: volle Wirkung auf Rufer. Rundung, Schadensphase, Auswahl bei mehreren Geistern und Überlauf noch abnehmen. Kein Rekursionsloop.
- Sturmschamane: Blitzzauber springen über, können betäuben; native Kettenblitz-/Statusregeln wiederverwenden. Zielzahl, Reichweite/Schadensfaktor/Betäubungschance nach native Audit abnehmen.
- Totemmeister: Sturmtotem feuert jeden 3. eigenen Totem-Rundentick einen Blitz; bei ursprünglicher Dauer 3R mindestens der dritte Tick vor Ablauf; Ziel, Schaden und Reichweite noch abnehmen.
- Kriegsschamane: zusätzlich zwei echte Krafttrank-Instanzen. Naturzauber erhöhen seinen Schaden pro erfolgreichem Cast +1 bis Kampfende, maximal 10 Stapel (als variantenspezifisch verstanden); genauer Schadenstyp/Trigger zur Abnahme. Keine Gratisbeute, Verbrauch/UID/Persistenz prüfen. Krafttrank in #454 noch nicht nativ aktiv.

### Nachtrag 29.12.2026 – NPC-025 abgenommen
Autor: „Ja, so übernehmen und weiter zum Druiden“. Die vier zuvor offenen Auslegungen sind gemäß APPROVED_DESIGN.md Abschnitt „Bestätigte Passiven“ entschieden, einschließlich Grundprofil und Variantenverteilung. Ausstehend sind Implementierung und technische Abnahme. Keine Freigabe zur Aktivierung.

Prüffälle für die spätere native Anbindung

- 9 LP nach Schutz und Geist mit 7 LP ergeben 5 beim Rufer und 4 beim Geist. Bei 2 LP des Geists bleiben 7 beim Rufer. Fremde, tote und fehlende Geister nicht wählen. Bereits aufgeteilten Schaden nicht erneut mindern.
- Sturm bei 3 und 4 Feldern testen, Primärziel und Verbündete ausschließen, Statusimmunität respektieren. Bei Gewitter kein doppelter Wurf. Bestehende Kettensuche aus spellcraftSummonSpecial nutzen, keine unbegrenzte Weiterleitung.
- Totem nach dem zweiten Tick speichern. Nach Laden beim dritten Tick vor Ablauf einmal feuern. Zerstörung, fehlende Sicht oder fehlendes Ziel erlauben keinen Ersatzeffekt.
- Zwei verschiedene Trank-UIDs. Nach Verbrauch und Laden keine Erstattung. Abbruch, unterdrückter Zauber und Mehrfachtreffer geben keine Zusatzstapel. 9 → 10 → 10, bei Kampfende zurücksetzen. Kein Bonus auf Begleiter, Totems oder periodischen Schaden.

## NPC-026 Druide – abgenommen
Autor: „Jop nächster“. Abnahme des vorgestellten Druiden mit Grundwerten, Hainhüter, Dornenweber, Gestaltwandler und Sporenhüter gemäß APPROVED_DESIGN.md. Nächste Familie NPC-027 Blutmagier. Keine produktive Freigabe.

## NPC-027 Blutmagier – neue Fusion, 29.12.2026
Autor: „Zaubetfusion für blutmagier kochendes Blut 2w8 +4 Schaden, Bewegung um 1 reduziert. 10% chance das der gegner keine spezial tecjniken wirken kann, basis 9 Mana“
Bestätigte Vorgaben sind Name, Schaden, Bewegungsabzug, Sperrchance und Basismana. Zuordnung, Dauer und Reichweite der Sperre sind Vorschläge. Familienabnahme und technische Integration stehen aus. Keine neue Grundkern-ID.


## Abnahme NPC-027 und NPC-028 am 29.12.2026
Autor: „Ja alley so übernejmen“. Im Zusammenhang mit den beiden vorgestellten Profilen übernommen, einschließlich Kochendes Blut und der Inquisitor-Idee.
Autor zur Auswahl des Inquisitors: „Nur in besonderen Begegnungen, Passive wie vorgeschlagen“. Damit bleibt die reguläre Verteilung 35/30/20/15. Das Sonderprofil verwendet Arkaner Schild, Kraftstoß, Gezielter Bann und Gegenzauber. Ketzerjäger gibt +2 auf Gegenzauberproben gegen die vier genannten Schulen.
Maßgeblich für den aktuellen Stand ist APPROVED_DESIGN.md. Ältere offene Punkte im Verlauf gelten nur, soweit sie später nicht entschieden wurden. Die Abnahme betrifft die Entwürfe. Es gibt keine Freigabe zur produktiven Aktivierung.

### Ergänzung zum Inquisitor
Autor: „Inqiisitor vor allen
M im tempelbezirk oder kirchen encountern. Soll auch guter schwertkämpfer sein und lichtmagie nutzen dürfen“
Autor zur konkreten Ausgestaltung: „Ja, das Schwertprofil und alle drei Lichtzauber übernehmen“. Die Sondervariante hat STR 14 und trägt immer ein Langschwert. Sie kennt Bindender Schnitt, Riposte, Segensklinge, Heiliges Licht und Heiliges Feuer zusätzlich zum zuvor bestätigten Repertoire. Der Kirchenbezirk (tempel) und Kirchenbegegnungen haben Vorrang bei der Platzierung. Ausschließlich Sonderbegegnungen, keine zusätzliche Zufallschance und keine Änderung der übrigen Bannmagier.

### Aktuelle Auswahlregel · ersetzt die Beschränkung auf rein manuelle Begegnungen
Autor: „Bei kirchen enounter und im templebezirk soll mit 20% wkeit ein bannmagier zum onquisitor werden“
Bei jeder neu bestimmten Bannmagier-Instanz im Kirchenbezirk oder in einem Kirchenencounter gilt einmalig eine Chance von 20 %. Überschneidungen haben keinen zusätzlichen Wurf. Außerhalb beider Bedingungen bleibt nur die ausdrücklich vorgegebene Sonderbegegnung. Bereits gewählte Varianten werden beim Laden beibehalten.
