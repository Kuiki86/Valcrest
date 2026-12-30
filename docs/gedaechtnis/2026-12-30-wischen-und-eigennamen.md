# Wischen und Eigennamen

**Gebaut:** Bücher und Spiele gehen beim Wischen nicht mehr zu, im Inhaltsverzeichnis lässt sich blättern. Eigennamen wie „Silberne Lanze“ werden im Erzähltext nicht mehr als Gegenstand verlinkt.

**Wo:** Gesten in `08z-feines-kleid.js` (`istSpiel`, `reiter`), Buchseite in `vcFolioMount`, Namen in `08-oberflaeche.js` (`ilNamen`, `ilEigen`, `linkItems`). Tests `fenster-browser`, `gegenstand-im-text`

**Fallen:** Das Buch ist kein Reiter in `TABN`; ohne Prüfung landet jeder Wisch auf „Geschichte“. Neue Spiele erkennt `istSpiel` an `canvas`, `iframe` oder `touch-action:none`, eine Namensliste ist nicht mehr nötig.

**Selbst festgelegt (bitte prüfen):** Fenster schließen sich per Zug nur noch, wenn man oben am Kopf zieht, vorher überall. „Ritter der Lanze“ und Gasthäuser mit „Zum …“ gelten auch als Namen.

**Offen:** nichts
