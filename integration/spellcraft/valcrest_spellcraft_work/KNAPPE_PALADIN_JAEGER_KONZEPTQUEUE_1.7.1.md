# Zusätzliche heilige Kampfmagie, Auren und Jägermagie – Nutzerwunsch 12.12.2026
Nutzer möchte mehr heilige Magie/Auren bzw. Jägerzauber für den Knappen. Dies genehmigt die Ausarbeitung von Vorschlägen, nicht automatisch zusätzliche Grundkerne oder Fusionspaare. Bestehende Registereinträge bleiben unverändert. Erst Bestandsabgleich, dann Varianten/Fusionen und nur bei echter mechanischer Lücke Grundkernvorschlag zur ausdrücklichen Genehmigung. Keine Klassensperren oder neue Progressionspfade ohne Abnahme.

## Bestandsabgleich aus 1.7.1
Vorhandene Licht-/Naturkerne: segensklinge, heiligeslicht, natur_heilung, tiergeist, jaegermal, dornen, steinhaut, 019. Bestehende konkrete Fusionen: Sonnenschild, Fluchbrechung, Heilritual, Lichtlenkung, Lichtelementar, Ätherische Spurensuche, Sphärenfährte. Vorhandene Konzepte: Segen der Standhaftigkeit, Erneuerung, Entschlossenheit, Gemeinschaft des Lebens, Aura der Autorität, Späherauge, Wächterrune, Schall-/Illusionsmechanik. Nicht alle Konzepte besitzen registrierte Paarzuordnungen. 77 vorgeschlagene Altprofile bleiben unfreigegeben. Jägermal und Segensklinge sind bereits Altkerne, keine neuen anlegen.

## Kandidaten (keine Freigabe, keine neuen IDs)
| Idee | Vorgeschlagene Wiederverwendung / Prüfrichtung |
|---|---|
| Geweihte Klinge | Bestehende Segensklinge prüfen; Waffenbeschichtung, tatsächlicher Lichtschaden |
| Heiliger Schmetterschlag | Lichtverstärkung eines Nahkampftreffers, Waffen-/Damage-Engine; keine neue generische Angriffsmagie |
| Aura des Mutes | Segen der Entschlossenheit, Statusresistenz und Aura-Projektion |
| Aura des Schutzes | Sonnenschild, Schilde, Gruppenradius und Quellenregeln |
| Aura der Läuterung | Fluchbrechung und Treatment/Status-Engine; getrennte Resistenz vs. Entfernung |
| Aura der Vergeltung | Bestandsprüfung Schutz-/Reaktionsprofile; tatsächlicher Gegenschaden, kein rekursiver Trigger |
| Aura der Erneuerung | Segen der Erneuerung / Heilung, echte LP-Zunahme statt Überheilung |
| Geweihter Boden | Lichtfeld, Umwelt-/Aura-Regeln, speziesabhängig |
| Letztes Aufgebot | Segen der Vitalität und defensive Schwellenmechanik; Exploitschutz |
| Lichturteil | Heiliges Licht + vorhandene Angriffsausprägungen prüfen |
| Jägermal | Vorhandener Altzauber, Hostprofil zuerst prüfen |
| Adlerauge / Schwachstellenblick | Analyse, Späherauge, Sicht-/Weak-Point-Regeln; keine automatische Trefferinfo |
| Meisterfährte | Bereits registrierte Ätherische Spurensuche und Sphärenfährte |
| Elementarpfeil | Vorhandene Waffen-/Elementarfusionen, Projectile/Damage Engine |
| Fesselgeschoss | Bestehende Kontroll-/Dornenprofile, Projektilauflösung |
| Geisterfalle | Wächterrune, Fallen und Kreatureninteraktion |
| Lautloser Schritt | Akustik, Heimlichkeit; Stillefeld nicht gleich allgemeine lautlose Bewegung |
| Ruf der Wildnis | Tiergeist, Wesenbeschwörung, Originalkreaturen und Companion Engine |
| Bannpfeil | Bestehende Bann-/Projektilmechanik, bestätigte Enttarnung/Entzauberung |

## Globale Aura-Schicht (Konzept, keine zweite Licht-/Umweltengine)
Ein gemeinsames Quellenregister mit Besitzer, Radius, Gültigkeit, Kategorie, Rang, Gruppenzuordnung, Ziel-/Speziesfilter, Unterdrückung, Stacking-Policy und VFX-ID. Vorhandene companion_light, companion_support, status_source, vitality, effect, nullzone, damage und Treatment Module wiederverwenden. Vor neuer Implementierung Überlappungen, Bestehendeffekte und Host-Klassenprogression prüfen. Pro Quelle und Ziel kontrollierte Tick-/Kontaktauflösung, kein mehrfacher Schaden durch Bewegung oder Wiederladen. Konkrete Werte, Wirkgrenzen, Konzentration, zulässige Kombinationen und Zugang bleiben Vorschläge. Tatsächliche LP-Veränderungen chronologisch über bestehende Chronik, individuelle VFX-Profile nach Genehmigung.
