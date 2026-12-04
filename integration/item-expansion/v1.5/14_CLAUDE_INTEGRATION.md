# Claude Code – PR 9 / RC11 V1.4

Lies zuerst das originale PR-9-Archiv und alle V1.4-Dateien. Arbeite auf integration/item-expansion-rc11; prüfe aktuellen HEAD, keine automatische Zusammenführung. V1.4 ist eine Design- und Asset-Übergabe, keine Laufzeitfreigabe.

## Prioritäten
1. Importiere die 108 RC11-Items ohne Veränderung ihrer Effekte, Preise, Seltenheit und IDs; verifiziere die 97 ursprünglichen Bilder und 11 Ergänzungen in assets/. Binde über explizite ID-Aliasse an den tatsächlichen Asset-Resolver. Keine doppelte Itemdefinition.
2. Implementiere Erwerb anhand 02_erwerb.csv und 05_erwerb_hostabgleich.csv; bestehende Questanker sind Kandidaten, keine automatische Vergabe. Einzelne Lootgegner/Fundorte und Bestellbedingungen aus Host auflösen, unbestätigte IDs nicht aktivieren. Einzigartige Items erhalten gemeinsame persistente Claim-Keys für alle Quellen. Kein beliebiger legendärer Zufallsloot.
3. 10 reguläre Händler bleiben; 12 Spezialhändler aus 07 und 10 aus 12 hinzufügen. Werte unverändert, keine künstliche Balance oder Gleichwertigkeit. Positive Regeln >=, negative <=, alle AND. Spezialisierte, individuelle Bestände anhand Erwerbsplanung; negative Rufwege können exklusive Gegenstände und andere Kleidung bieten, nicht nur Kopien. Bestehende Preise/Marktlogik nutzen. Neue Orts- und NPC-IDs prüfen und registrieren. Midnight Obscura nur im vorhandenen Event; keine erfundene Event-ID.
4. 08/09: aktive Unter- und Festgewänder in Kauf- oder Bestellkataloge übernehmen. Bestehende Preise, Kleidungs-Slots, Rezepte und Alters-/Modusfilter erhalten. Grundkleidung und uw_standard sind Alias, kein Duplikat; entfernte Variante nicht wieder einführen. Alte männliche Aliasse erst nach Modellzuordnung. Normale Kleidung muss ohne Spezialruf erreichbar bleiben, Luxus darf exklusiv sein. Alle 16 Festgewand-Icons und fehlende männliche Grafiken sind offen; zuerst externe Renderpakete wiederverwenden.
5. 24 Damen-Icons aus clothing/alpha/ für Inventar (echtes Alpha), clothing/shop/ als alternative Ladenoptik (RGB). Nicht beide gleichzeitig als konkurrierende Item-IDs laden. Manifest 13 ordnet Varianten zu. Visuell mit den 24 Originalen aus Git bzw. Nutzerarchiv abgleichen; randberührende Motive korrigieren, keine falschen Details. Keine Charakterkörper im Item. item_unter_leinen.webp ist weibliches Standardmotiv; männliches Standardmotiv getrennt prüfen. Bestehende Modelldateien unverändert. Festgewand-Grafiken nicht als vorhanden deklarieren.

## Referenzimplementierung (an Host anpassen)
```js
function unlocked(m, state) {
  return (m.rules || []).every(({faction, op, value}) => {
    const r = state.rep?.[faction] ?? 0;
    return op === '>=' ? r >= value : op === '<=' ? r <= value : false;
  });
}
function availableMerchants(district, state) {
  return merchantRegistry.filter(m => m.district === district &&
    isDiscovered(m,state) && isAlive(m,state) && worldAllows(m,state) && unlocked(m,state));
}
function cycleMerchant(direction) {
  const list = availableMerchants(S.loc,S);
  if (!list.length) { U.merchantId = null; return refreshMerchantModal(); }
  const i = list.findIndex(m => m.id === U.merchantId);
  U.merchantId = list[i < 0 ? 0 : (i + Math.sign(direction) + list.length) % list.length].id;
  refreshMerchantModal();
}
// Im vorhandenen Dispatcher: case 'merchantCycle': cycleMerchant(Number(ds.v)); break;
// In shopModal: Pfeile nur bei list.length > 1, Name und Index anzeigen.
// <button data-a="merchantCycle" data-v="-1">◀</button>
// <button data-a="merchantCycle" data-v="1">▶</button>
```
Dies ist Referenzcode, nicht direkt lauffähiger Patch. Bestehendes S.shops[district] unverändert lassen. Spezialbestände in S.specialShops[merchantId], Feilschen/Nachlieferung pro Händler; beim Wechsel kein Reroll. Revalidiere Kauf/Verkauf server-/engine-seitig, kein Zugriff durch stale UI. Geschlossene Händler ggf. mit Öffnungszeit anzeigen, geheime unentdeckte niemals. Reset der Auswahl beim Bezirkswechsel oder Rufverlust. Grundhändler können durch Weltzustand geschlossen sein.

## Abnahme
- Prüfe Schwellen +/-1 und exakt auf Schwelle, unbekannte Fraktion, AND-Logik, Rufverlust zwischen Modal und Kauf, 0/1/n Händler, zyklische Navigation, Krieg/Brand/Tod/Öffnungszeiten, Event, Save/Load, kein Reroll, transaktionaler Preis-/Bestandsabzug.
- Alle 108 Erwerbswege einzeln validieren; Questabschlüsse nicht mit Gegenständen überfrachten, keine Duplikate oder Gratisvergaben, keine Spoiler im Spieler-UI. Keine neuen pauschalen Dropwahrscheinlichkeiten.
- 24 Alpha-Icons technisch validieren und visuell mit Referenzen vergleichen, RGB-Shopgrafiken nur als optionale optische Alternative. Fehlende Fest-/Männericons und Modellvarianten in Restliste erhalten. Keine Freigabe für ungeprüfte Grafik.
- Host-Regressionen ausführen und Ergebnisse mit Build-SHA, Tests, offenen Punkten dokumentieren. PR erst nach expliziter Freigabe mergen.
