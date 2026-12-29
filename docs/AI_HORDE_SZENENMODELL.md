# AI Horde als Erzähler für Adult Storytelling

Stand der Recherche: 23.12.2026, aus dem Livebetrieb von aihorde.net und dem Quellcode `Haidra-Org/AI-Horde` (Commit 5c45676). Das Angebot wechselt stündlich; das Spiel fragt es deshalb jedes Mal ab und enthält keine feste Modellliste.

## Was die AI Horde ist

Ein kostenloses Netz freiwilliger Rechner („Worker“). Aufträge kommen in eine Warteschlange, geordnet nach Kudos. Kudos sind Prioritätspunkte und kein Geld; die Nutzungsbedingungen sagen ausdrücklich, dass sie keine Währung sind. Kosten können nicht entstehen.

| Punkt | Befund |
|---|---|
| Genutzte Schnittstelle | `POST /api/v2/generate/chat/async`, Stand über `GET /generate/chat/status/{id}`, Abbruch über `DELETE` auf dieselbe Adresse |
| OpenAI-kompatible Schnittstelle | `https://oai.aihorde.net/v1` ist vorhanden und aus dem Browser nutzbar. Nicht genutzt: Sie zeigt keinen Platz in der Warteschlange und hält die Verbindung bis zur Antwort offen |
| Zugriff aus dem Browser | erlaubt (`access-control-allow-origin: *`) |
| Anonymer Zugang | Schlüssel `0000000000`, letzte Priorität, alle anonymen Nutzer teilen sich eine Obergrenze gleichzeitiger Aufträge |
| Eigener Schlüssel | kostenlos über aihorde.net/register |
| Freies Kontingent je Auftrag | 4096 Token bis 60 s Wartezeit, fallend auf 512 Token ab 300 s |
| Lebensdauer eines Auftrags | 20 Minuten |
| Mindestalter laut Bedingungen | über 13; das Spiel verlangt zusätzlich die Bestätigung der Volljährigkeit und den reifen Modus |
| Regeln für Erwachsenentexte | Die Bedingungen nennen kein Verbot. Ob ein Worker solche Aufträge annimmt, legt er selbst fest (`nsfw`). Chat-Aufträge gehen nur an Worker mit dieser Freigabe |
| Datenschutz | Der Text geht zum Schreiben an den Worker, laut Erklärung ohne Verbindung zu persönlichen Daten. Der Betreiber des Rechners kann ihn technisch lesen. Abgelehnte Texte werden mit IP-Adresse gespeichert |

**Wichtig:** Die Horde prüft Textaufträge kaum. Die festen Grenzen des Spiels sind deshalb der eigentliche Schutz. Sie gelten für jedes Modell und werden auch am Ergebnis geprüft.

## Modell und Worker sind zweierlei

„Heretic“ oder „Uncensored“ beschreibt das Modell. Ob Erwachseneninhalte angenommen werden, entscheidet der Worker. Beispiel vom 23.12.: `gemma-4-31B-it-heretic` lief auf drei Workern, alle drei mit `nsfw: false`. Das Spiel wählt nur Worker mit `nsfw`, die laufen, Chat-Aufträge annehmen und bei der Horde als vertrauenswürdig geführt werden.

## Modelle

Deutsch und Stil sind **nur bei RPBizkit-Gemma4 mit einer Probe geprüft**. Alle anderen Angaben dazu sind eine Einschätzung nach Modellfamilie und Größe.

| Gewünschtes Modell | am 23.12. | Bewertung |
|---|---|---|
| Cydonia 24B Absolute Heresy | nicht angeboten | wird bevorzugt, sobald es auftaucht |
| Gemma 4 Ortenzya 31B Heretic | nicht angeboten | wie oben |
| Celeste | nicht angeboten | wie oben |
| Gemma 4 MeroMero 26B Heretic | nutzbar, 1 Worker, 16k Kontext, 8092 Token, 9 Token/s | gute Wahl, langsam |
| Qwen 3.5 35B A3B Heretic v2 | nutzbar, 1 Worker, 16k Kontext, nur 1024 Token, 7 Token/s, zeitweise lange Warteschlange | kurze Szenen |
| Magnum (mini-magnum 12B) | nutzbar, 1 Worker, 12k Kontext, 2048 Token, 30 Token/s | schnell, kleineres Modell |
| Rocinante X 12B | läuft, nimmt aber keine Chat-Aufträge an | nicht nutzbar |
| Stheno 8B | nutzbar, mehrere Worker, 8k Kontext, bis 2048 Token | überall verfügbar, Deutsch vermutlich schwach |
| **RPBizkit Gemma4 v2 26B** (nicht gewünscht, gefunden) | nutzbar, 1 Worker, 65k Kontext, 16384 Token, 34 Token/s | derzeit erste Wahl |
| Skyfall 31B v4.2 (gefunden) | läuft, nimmt aber keine Chat-Aufträge an | nicht nutzbar |

Probe mit RPBizkit-Gemma4, anonym, harmlose Kaminszene, 150 Wörter: 3,8 Sekunden Warteschlange, 261 Token, flüssiges Deutsch in der zweiten Person mit richtigen Anführungszeichen. Schwächen: ein schiefes Bild („das Wölben deiner Brust“) und Lavendelduft; der Szenen-Prompt begrenzt Düfte jetzt.

Nur Modelle mit Chat-Annahme werden genutzt, weil dort der Worker das passende Gesprächsformat des Modells setzt. Bei reinen Textaufträgen müsste das Spiel das Format jedes Modells kennen.

## Verhalten im Spiel

- Vorgabe: aus. Nötig sind reifer Modus, Einschalten und bestätigte Volljährigkeit.
- Automatik: bestes verfügbares Modell nach Eignung, Wartezeit, Tempo und Länge. Eine laufende Szene bleibt bei ihrem Modell, solange es angeboten wird.
- **Einziger Erzähler für 18+-Szenen** (Wunsch des Autors, 23.12.2026). OpenRouter bleibt nur für den Haupt-DM. Wer früher OpenRouter für Szenen nutzte, muss die neuen Einstellungen einmal speichern; vorher geht nichts an die Horde.
- **Wer erzählt, ist zu sehen:** Texte der Horde stehen in einem bordeauxroten Feld mit „18+ · AI Horde“. Alles andere hat der Haupt-DM geschrieben.
- **Übergabe:** Freitext, der Knopf „Szene (18+)“ (nur für admin_dev) und Antwortknöpfe (gelungene Verführung oder erotischer Vorschlag). Misslingt die Probe, erzählt der Haupt-DM die Abfuhr. Ist unklar, mit wem, fragt das Spiel nach.
- Solange die Szene läuft, geht jeder Text an die Horde, auch mit Zaubernamen. Die alten Knöpfe des Haupt-DM verschwinden. „Szene beenden“ oder eine andere Handlung wie Reisen gibt zurück.
- Schlägt ein Auftrag fehl, stehen „Erneut versuchen“ und „Spielleiter erzählt weiter“ da. Es wird nie still gewechselt.
- Abbrechen, Zeitlimit und Schließen der Seite löschen den Auftrag bei der Horde.
- Der OpenRouter-Key geht nie an die Horde. Ein alter Key aus dem 18+-Teil lässt sich dort kopieren und löschen.
- An den Anbieter gehen: Held (Name, Geschlecht), Ort, Uhrzeit, Rolle, Wesen und Verhältnis der Figur, bis zu drei gemeinsame Erinnerungen, die letzten 700 Zeichen der Erzählung, Wunsch, Stilprobe und persönliche Grenzen. Erinnerungen, in denen Kinder vorkommen, bleiben draußen.
- Die Szene ändert keine Werte. Wie bisher vergeht nur Spielzeit, und der Haupt-DM bekommt eine jugendfreie Zusammenfassung.
- `admin_dev` kann bis zu vier Modelle mit einer harmlosen Probe vergleichen.

## Nicht geprüft

- Wie ausführlich echte 18+-Szenen auf diesen Modellen ausfallen und wie gut sie Figuren über mehrere Fortsetzungen halten.
- Deutsch der übrigen Modelle. Dafür ist der Vergleich für `admin_dev` da.
- Lizenzen der einzelnen Modelle; das Spiel verteilt keine Modelle.
