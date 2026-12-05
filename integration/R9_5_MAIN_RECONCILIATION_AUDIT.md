# Valcrest R9.5 – main-basierter Releasekandidat und Integrationsabnahme

Datum: 2026-12-05

## Git-Strategie

- Releasekandidat: `integration/r9-5-main-reconciliation`.
- Ursprüngliche `main`-Basis: `87be19a8981bdb32e9c851fb27d940a09225cf7d` (zum Beginn des Abgleichs).
- `ui/integration-main-v2` ist **kein geeigneter direkter Merge-Ausgangspunkt**, da neuere `main`-UI-Funktionen nicht auf diesem Zweig liegen.
- `integration/r10-unified` und `integration/r11-release-gate` waren beim Abgleich bereits vollständig Vorfahren von `main` (jeweils 0 eigene Commits voraus). Ihre aktuelle Funktionalität bleibt auf der main-basierten Linie erhalten.
- `integration/dm-v2-shadow` ist **divergiert**; DM-V2-Skripte, Hoständerungen und Kosten-/Token-Messung dürfen nicht ungeprüft mit `index.html` überschrieben werden. Separater DM-Merge und API-Tests bleiben Pflicht.
- `main` wird parallel weiterentwickelt. Vor einem finalen Merge ist der Releasekandidat erneut mit dem **dann aktuellen** `main` zu synchronisieren.

## Umsetzung

- Die R9.4-Mehrtab-Absicherung wurde gezielt aus `ui/integration-main-v2` auf die aktuelle main-basierte `index.html` portiert, **nicht** das gesamte alte Hostfile.
- Erhalten: neue Inventar-Synergie-Vorschau, Platzierungs-Markierungen, Inventar-Faltbereiche, Navigations-Icons und neue `assets/ui_v2`-Grafikdateien.
- Web Locks + Snapshot-Baseline verweigern gleich-revidierte divergente Browser-Tab-Speicherungen, gelöschte oder neu angelegte Save-Slots und ältere Revisionsstände im getesteten selben Browser-Ursprung.
- Weiterhin keine garantierte Atomizität ohne Web Locks; kein verteiltes Compare-and-Swap für Cloud-Speicherstände auf mehreren Geräten.
- Aus dem geprüften Integrationszweig wurden nur die drei Chromium-Testskripte und ein Browser-Workflow übernommen.
- Der vollständige vorhandene `main`-RC11-Testworkflow wurde um diesen Releasezweig, ein `assets/ui_v2`-Checkout und eine Main-Erhaltungsprüfung ergänzt.
- Der Checkout-Fehler `ENOENT assets/ui_v2/inventory_slot_empty.webp` war eine unvollständige CI-Dateiauswahl, kein Produktivdefekt.

## GitHub-Testläufe

- Browser (7 Handel/Inventar + 8 Spielablauf + 6 Tages-/Niederlagen-/Tab-Fälle): https://github.com/Kuiki86/Valcrest/actions/runs/47491148562 – erfolgreich.
- RC11 Gesamtregression + bereits bestehende R10/R11 Erweiterungen + Browser-Smoke: https://github.com/Kuiki86/Valcrest/actions/runs/47491143491 – erfolgreich.
- R9.5 zusätzliche Main-Erhaltungsprüfung: https://github.com/Kuiki86/Valcrest/actions/runs/47491281302 – im Testlauf verifizieren.
- Frühere CI-Ausführung https://github.com/Kuiki86/Valcrest/actions/runs/47490916068 scheiterte am nicht ausgecheckten UI-Asset; durch CI-Patch behoben.

## Sperren für automatische Produktivfreigabe

- [x] Alte R9.4-Funktionen mit aktuellen Main-UI-Verbesserungen vereinigt.
- [x] Neue R9.5-Erhaltungsprüfung.
- [x] Chromium Browser E2E: Handel, Handwerk, Sieg/Niederlage, Mehrtagestests, Browser-Tabs.
- [x] Bestehende erweiterte RC11-Node- und Smoke-Regressionsprüfungen auf Kandidat.
- [ ] Erneuter Fast-Forward-/Merge-Abgleich mit aktueller `main`, sobald parallele Änderungen koordiniert sind.
- [ ] DM V2 Module + Host-Injektion separat integrieren und deren Prompt-/Token-/Usage-Verträge testen.
- [ ] Geräteübergreifendes Cloud CAS / Transaktionssicherheit.
- [ ] Browser ohne Web Locks, Mobilbrowser und Visual-Audits getrennt prüfen.
- [ ] Offizielle RC11-Gegenstandsfreigabe: `acquisitionEnabled=false` bleibt für alle 108 Einträge gültig.

**Status:** geprüfter, main-basierter Integrationskandidat; keine Produktionsfreigabe und kein Merge in `main`.
