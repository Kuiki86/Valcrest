# G-023 Gestaltwandlung – konzeptionell vollständig genehmigt
Neuer Konzeptvorschlag, Druidentum/Verwandlung. Bestandsabgleich: Steinhaut ist Schild, Schwebefeld Levitation, Tiergeist/Rattenschwarm Schadenskerne; Trugbild, Trugzwilling und Sphärentrug verändern Wahrnehmung statt Körper; Arkane Stärkung ändert Attribute. Gestaltwandel ist im Druidenpfad und bei Geisterauge/Gestaltwandlern narrativ erwähnt (01-basis.js L408,448), aber im erfassten CORES-Register kein eigener physischer Verwandlungskern. Kein Ersatz bestehender Illusionen oder Tierfähigkeiten. Unsichtbarkeit separat abgleichen (Trugzwilling/verschleiertes Späherauge), keine neue ID dafür in diesem Schritt. Fixierter Main-Commit c46ab8b9432612ee90de8580d900cd48de08b3a7; parallele Branches offen.
## Grundzauber
5 Mana, Selbst, 1 Aktion/1 Minute, Konzentration, Voraussetzung Tiergeist M3 und Steinhaut M2. Dauer M1–5 3/4/5/6/8 Runden bzw. 10/20/30/45/60 Minuten. M1 Katze (kleine Öffnungen, Heimlichkeit); M2 Wolf (Spuren, Nahkampf); M3 Rabe (Flug, Erkundung); M4 Bär (Kraft, Nahkampf, Größe); M5 zweite zugelassene Form während derselben Wirkung durch erneute Aktion ohne Dauerverlängerung, zweite Form nicht gleichzeitig aktiv; kein Freischalten anderer Tierarten ohne Profil. Beispiele sind kumulativ, Profilwerte später balancieren. Tatsächlicher Körperwechsel, eigene Fähigkeitssätze, Grenzen von Größe/Tragkraft/Bewegung. Keine beliebigen NPC-/Bossformen, kein Verkleidungstausch in menschliche Identität. Keine normale Sprache, Waffen- oder Zauberanwendung in Tierform; getragene Ausrüstung eingebunden/inaktiv (keine Kopie, keine Slots frei nutzbar), keine Ausrüstungswechsel. LP als gemeinsame Ressource, keine Heilung durch Formwechsel; vorläufig unveränderte Max-LP und Mana, Modifikatoren getrennt; Inventar/UIDs bleiben, kein Zugriff in Tierform, keine Teleportation bei Rückverwandlung; Platzprüfung, sicherer Abbruch ohne Wanddurchtritt; Tod/Konzentrationsverlust/Nullzone beenden, keine zweite Lebensleiste. Tierform erlaubt keine Umgehung von Questgrenzen. DM erhält bestätigte Form/Bewegungs- und Interaktionsfähigkeiten.
## Fusionen (Vorschläge; I–IV, konkrete Kosten später nach verbindlicher Formel)
- Schattenpelz: Gestaltwandlung + Trugbild, optische Tarnung statt automatischer Unsichtbarkeit.
- Gepanzerte Tiergestalt: Gestaltwandlung + Steinhaut, Schild statt zweiter LP-Leiste.
- Sturmflügel: Gestaltwandlung + Sturmruf, kontrollierter Wind unterstützt Flugprofil; nur flugfähige Form.
- Wildnisgestalt: Gestaltwandlung + Lebenskraft, begrenzte echte Heilung/Regeneration, kein Formwechsel-Refill.
- Titanengestalt ist bereits als Fusion von Arkaner Stärkung vorgesehen; kein Duplikat. Tiergestalt mit Attributboni später auf vorhandene Fusionen prüfen.
## Engine
Form Registry, Actor Transformation, Capability Profiles, Occupancy/Collision/Movement, Equipment Suspension, shared HP/persistent state, concentration lifecycle. Bestehende Kampfbewegung, Flug-/Levitation, Sicht, Status, Attribute, Inventar wiederverwenden; Vitalis Anatomie und Mechanica Bewegung/Last. Keine Implementierung, kein Git-Schreiben, kein Übergabe-ZIP.

## Genehmigte Profilwerte aus der Abnahme
| Profil | Bewegung | Größe | STR | GES | Heimlichkeit | Wahrnehmung | Grundangriff | Flug |
|---|---:|---|---:|---:|---:|---:|---|---|
| Katze | 5 | Winzig | -6 | +4 | +5 | +2 | 1W4 | nein |
| Wolf | 6 | Mittel | +2 | +2 | +2 | +4 | 2W6 | nein |
| Rabe | 8 | Winzig | -8 | +4 | +3 | +5 | 1W4 | ja |
| Bär | 4 | Groß | +6 | -2 | -4 | +2 | 3W8 | nein |
Nutzer hat alle 14 Punkte ohne Änderungen angenommen. Implementierung noch offen.
