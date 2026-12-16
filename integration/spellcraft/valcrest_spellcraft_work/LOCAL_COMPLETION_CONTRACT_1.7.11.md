# Entwicklungsvertrag 1.7.11 · Brennauge und Runenwaage

Fortsetzung von 1.7.10a nach Prüfung von 9.849 Dateien. Die bisherigen Verträge gelten ergänzend. Nur lokal, keine Änderungen am Hauptspiel.

## Brennauge
pair:008:heiligeslicht nutzt den bestehenden Zauberpfad und die Steuerung der Konstrukte. burning_eye.focus prüft Aktion, Rang und Ziel. optics_engine.direct zieht den Strahl vom Auge aus. Keine freie Wirkung durch Wände oder gesperrte Ecken.

- I beleuchtet oder entzündet Kerzen und Fackeln.
- II erlaubt zusätzlich das Entzünden geeigneter Ziele.
- III bearbeitet dünnes Metall und einfache Schlösser.
- IV ergänzt widerstandsfähige Schlösser und den Kampfstrahl.

Der vertrauenswürdige Host liefert Sicht, erlaubte Felder, Material, Wärmewirkung und Schadensvorgaben. Diese Angaben dürfen nicht direkt aus dem Spielclient übernommen werden. Feuer und Licht benötigen den Umweltadapter. Siegel bleiben geschützt. Strukturverlust läuft über structure_engine und öffnet kein Schloss automatisch. Die konkrete Reichweite und die technischen Grenzen bleiben lokale Vorschläge.

damage_engine verarbeitet den Strahl. Maßgeblich für den Combat Narrator sind die chronologisch bestätigten Folgen einschließlich tatsächlichem LP-Verlust. Der Eingangswert des Angriffs ist kein Schadensnachweis. Wiederholungen dürfen keine zweite Wirkung erzeugen. Das eigene Effektprofil beschreibt die Darstellung, gerenderte Effekte und Live-Anbindung stehen aus.

## Nachweise
TESTS_ALL_1.7.11.txt enthält die Spellcraft-Regression einschließlich zehn Brennauge-Gruppen. Zusammen mit Forschung und Hextech ergeben sich 1.220 Gruppen. AUDIT_RESULT_1.7.11.txt zählt 81 nachgewiesene Ausführungen unter 126 Profilen und 2.631 Manabeobachtungen ohne Abweichung. 45 alte Hostprofile sind ungeprüft, 76 Zuordnungen offen.

Die Forschungswerkstatt dokumentiert die zusätzlichen Modell- und Browsertests separat in electrica/TESTS_1.7.11.txt. Für alle Disziplinen gelten Valcrest_Gestaltungsregeln.md und der Funktionsnachweis in electrica/FORSCHUNG.md. Verständlichkeit im Erstkontakt bleibt zu prüfen.
