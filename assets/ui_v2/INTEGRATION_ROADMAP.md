# UI 2.0 – Asset-Audit und Integrationsvertrag

Stand: 2026-12-05. Paket 01: Navigation und eigenständiger Rucksack wiederhergestellt (5ad30ae); RC11 und browser-unified erfolgreich.

## Bestand (assets/ui_v2)
- Fertigkandidaten: close, divider, equipment_slot, inventory_slot, nav_craft, nav_hero, nav_magic, nav_map, nav_story, resource_health, resource_mana, resource_stamina, resource_xp, surface_texture.
- Vorhandene abgeleitete Slots: inventory_slot_empty, inventory_slot_synergy.
- Vorhandene Ornamentkandidaten: panel_corner, panel_edge (Ausrichtung, Alpha und Anschluss noch visuell zu prüfen).
- Referenzen, NICHT direkt skalierbar: button_primary_reference, button_secondary_reference, resource_frame_reference.
- selection_marker: rautenförmig, nicht für quadratisches Slot-Overlay freigegeben.
- scrollbar: scrollbar.css, ui14_cap_bottom, ui14_cap_top, ui14_crystal, ui14_shaft. Vor Nutzung CSS und Browserverhalten prüfen.
- Alle Bildnamen oben ohne .webp.

## Altbestand (img)
ui_knopf, ui_knopf_gold, ui_knopf_aktiv, tut_btn_gold, tut_btn_dunkel, ui_rahmen, ui_rahmen_gold, ui_storyrahmen, ui_navigationsleiste, ui_ressourcenrahmen, ui_trenner, ui_trenner2 und ui_ico_rucksack sind vorhandene Übergangsassets. Nicht löschen, solange Referenzen existieren.

## Produktionslücken
1. nav_inventory: neues Rucksack-Symbol passend zur UI-2.0-Navigationsserie.
2. Buttonmodule: primär und sekundär aus Referenzen aufbereiten, nur nach visueller Prüfung. Aktiv, Gefahr, deaktiviert und quadratisch als Varianten; neue Render nur falls Ableitung oder Wiederverwendung nicht genügt.
3. Rahmenmodule: panel_corner und panel_edge nach Alpha-/Anschlussprüfung aufbereiten; horizontale/vertikale Kante nur bei Bedarf ableiten oder rendern.
4. Ressourcenrahmen aufbereiten, LP-Symbol auf Trankverwechslung prüfen.
5. Auswahl-, Tooltip- und weitere Module erst nach Einsatzprüfung ergänzen.

## Wellen
01 Navigation/Rucksack; 02 Audit; 03 Buttonsystem; 04 Rahmen/Ornamente; 05 Dialoge; 06 Held/Inventar; 07 Händler/Handwerk; 08 Kampf/Zauber; 09 Geschichte/Karte; 10 Gesamtregression.
Je Welle isolierter Commit, CI und gezielte visuelle Prüfung. Keine Änderung der Spielmechaniken. Bestehende Grafiken nicht blind strecken; Schrift stets HTML, ohne Glow. Keine Aussage über visuelle Freigabe ohne Screenshot oder tatsächliche Browserprüfung.

## Gate für Paket 03
Originalgrafiken sichtbar prüfen, Skalierbarkeit und Alpha-Kanten messen, Slice-Grenzen festlegen, kurze und lange Beschriftungen sowie Fokus/disabled prüfen. Erst dann globales CSS-Theme aktivieren.
