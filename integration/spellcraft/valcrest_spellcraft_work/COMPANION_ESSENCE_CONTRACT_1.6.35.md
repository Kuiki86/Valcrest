# Companion Essence 1.6.35 – lokaler Prototyp

Grundlage 1.6.34; die genehmigten Fusionen G-026 + Tiergeist (Geistergefährte) und G-026 + Todesgriff (Knochenwächter) behalten Kosten, Freischaltung, Beschwörungsbudget und Lebenszyklus. Keine neuen Grundkerne oder Fusionen.

## Originalprofile und Host
`creatureTraits: {kind: 'astral'|'undead'|'ordinary', statusImmunities: string[], attackElement?: 'phys'|'schatten'}` ist optional und wird beim Beschwören als Teil des Originalprofils kopiert und validiert. `attackElement` ist ausschließlich bei `undead` zulässig. Keine frei erfundenen Originalwerte; Tests verwenden synthetische Profile. Die Spielintegration muss die tatsächlichen Originaldaten, Sicht-/Initiative-/Befehlsprüfung und den autoritativen Transaktions-Commit liefern.

## Geistergefährte
`require('./summon_engine').phase(state, request)` ist eine vertrauenswürdige Hostaktion, kein Client-Endpunkt. Ein bestätigtes `abilityProfiles[abilityId] = {kind:'astral-step',distance:1..8}` und tatsächlich gelerntes G-026-Level IV oder V sind erforderlich. Request: `id`, `expectedRevision`, `unitId`, `abilityId`, `path` (aufeinanderfolgende horizontale/vertikale Nachbarzellen), `hostCheck` mit `authorized`, `initiativeConfirmed`, `commandAllowed`, `visiblePath`, `singleCell` (alle true) sowie `permeableCells` (exakt die durchquerten, bestätigten Terrain-Hindernisse).

Die Distanz ist auf das kleinere der skalierten Originalbewegung und der skalierten Spezialdistanz begrenzt. Mindestens ein tatsächlich durchlässiges Hindernis muss passiert werden. Kein Landen in Hindernissen, kein Durchqueren anderer Akteure, geschützter Felder, aktiver arkaner Barrieren oder Nullzonen; keine Schleifen, Höhen oder Teleportation. Stasis von Quelle/Besitzer und bewegungsblockierende Zustände sperren die Fähigkeit. Gemeinsame Kreaturenaktion, kein zusätzliches Mana, persistente Transaktions-ID und bestätigte Chronicle-/VFX-Ereignisse. Normale Bewegung bleibt unverändert. Geistergefährten haben keinen materiellen Nahkampfangriff.

## Knochenwächter
Bedingter physischer oder Schatten-Nahkampf entsprechend ausdrücklich deklariertem Originalprofil über Companion Combat/Damage. Keine neue Angriffstabelle. Original-Statusimmunitäten werden bei der gemeinsamen Statusanwendung geprüft; ein widersprüchlicher Host-Bestätigungsversuch wird atomar abgelehnt. Seuchenfluch (`seuchenfluch`) ist für Knochenwächter zusätzlich gesperrt. Lichtschaden folgt der bisherigen Schadenspipeline einschließlich deklarierter Resistenz; keine zusätzliche pauschale Lichtverwundbarkeit implementiert. Kein Ertrag für das Beschwörungswesen selbst. Keine Änderung der allgemeinen Schadensartregeln und keine pauschale Immunität gegen alle physischen Schäden.

## Abgrenzung und offene Entscheidungen
Vorläufige Implementierung: astrale Durchquerung als Spezialaktion ab IV, ausschließlich orthogonal und für Einzelzellen; Originalprofil entscheidet Reichweite und Immunitäten. Die Immunitätszuordnung realer Untoter, besondere Lichtinteraktionen, astrale Schadensregeln, Mehrfeld-/Höhenarena und Sicht im Host sind offen. Keine automatische Migration von gespeicherten Zuständen, kein Leichnamverbrauch. V-027 Totenhebung ist eine separate noch nicht ausführbare Variante und benötigt Corpse Registry, echte Leichnam-Eignung, Verbrauch und Wiederholungs-/Belohnungsschutz. Knochenwächter bleibt eine temporäre Manifestation und erzeugt keinen realen Leichnam. Keine Git- oder Live-Integration.

## Tests
28 neue Testgruppen; vollständiger Durchlauf: 865 Spellcraft + 35 Forschung + 20 Hextech = 920. Node 22.16.0. Ausführungsprotokolle TESTS_*1.6.35.txt. Kein Host-/Browser-/Touchtest.
