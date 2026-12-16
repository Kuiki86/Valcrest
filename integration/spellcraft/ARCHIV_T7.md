# T7 – Archiv historischer Artefakte

Die neun Dateien in ARCHIV_T7.json sind über den unveränderten Git-Stand 2614cc17014e9e6f249f0e79ad6bf8b89571342a wiederherstellbar:

`git show 2614cc17014e9e6f249f0e79ad6bf8b89571342a:integration/spellcraft/<path>`

Die fünf HTML-Dateien werden mit `python3 build.py` im electrica-Ordner aus den bestehenden Quellen reproduziert. CI prüft die exakte Dateimenge, Größe und ursprüngliche Git-Blob-ID aller fünf Ausgaben statt der früheren cmp-Prüfung; Browser- und Fachtests bleiben unverändert. Vier historische Prüflisten werden aus dem Arbeitsbaum entfernt, nicht aus der Git-Historie. Die operative EXECUTION_AUDIT_1.7.15.json, Quell- und Build-Dateien, Entscheidungsprotokolle und Research-Inhalte bleiben erhalten.

Keine History-Umschreibung, kein Merge. Die Verkleinerung betrifft nur den aktuellen Arbeitsbaum, nicht die bereits gespeicherten Git-Objekte.
