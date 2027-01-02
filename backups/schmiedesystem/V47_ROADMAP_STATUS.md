# V46–V47 – Elementar-VFX und Fantasy-Waffenfamilien
02.01.2027 · Backup-Kandidat · V35–V45 vorausgesetzt. Main-Audit 9182e916fa5ec6d78e25408d504839cf3f8e3c4d, vorheriger Draft-Head ba708393b17994dd13da7d517429d35ab618b85c.

## V46 – Magie
- Tatsächlicher Canvas-Renderer: getrennte Alpha-Silhouette, Hintergrund-VFX, Material und Vordergrund-VFX. Feurige, verwirbelte Flammen mit Funken, verzweigte elektrische Bögen und Frostkristall-/Nebeltexturen; 12 eigene gerenderte FX-Sprites, kein externes Bildmaterial. Organische Bewegung mit reproduzierbarer Zeit, variierter Position/Skalierung/Rotation, Qualität und Nullzone/Nullhaltbarkeit berücksichtigt.
- Alle 11 vorhandenen visuellen Affinitäten: Feuer, Blitz, Frost, Natur (Ranken), Licht (Strahlen), Schatten (Rauch), Blut (Flüssigkeit), Leere (Moten), Arkan (Bahnen), Wind (Bänder), Erde (Fragmente). Keine neuen Schadensarten oder Materialien, keine veränderten Werte. Referenzrecherche: Riot Games VFX Style Guide (Lesbarkeit, kohärente Effekte), Hovl Elemental VFX (unterscheidbare Elementbewegungen), The Rookies Real-time magic VFX. Die bereitgestellten Feuer-/Blitz-/Eisreferenzen dienen als Wirkungsrichtung, nicht als nachgebildete Waffen.
- Schwert bleibt in allen V37-Teilen unverändert; Effektüberarbeitung greift auf originalen Waffenaufbau zu. V46-Beweise: v46-sword-three-elements.webp, v46-magic-elements.webp.

## V47 – Waffenfamilien
- 12 neu gerenderte modulare Köpfe (4 Speer, 4 Axt, 4 Hammer) plus 4 Schäfte und 4 Lederwicklungen. Originale gezeichnete Reliefs, Fasen, Materialkörnung und Formvarianten von einfach bis verziert. 36 bestehende Komponenten-IDs bleiben erhalten; Schaft-/Wicklungsstile werden bei den drei Familien gemeinsam verwendet.
- 512×1024 kanonische Alpha-Raster, individuelle Steckachsen und dynamische obere Schaftbreite, überlappender Kopf-/Schaftanschluss und Wicklung passend zur Schaftstärke. Kein neuer Gegenstand, keine veränderten Rezepte oder Speicherformate.
- Gemeinsamer V37-Materialshader (farbige Materialgrundlage, Texturatlas, Luminanz- und Glanzberechnung), neue FX in sämtlichen vier Familien. Runen bleiben an der Alpha-Maske ausgerichtet, Steckfassungen und Edelsteine wie beim Schwert; native Anker-IDs erhalten.
- Native Inventar-Ansicht und Schmiede-Previews benutzen bereits createWeaponVisualRenderer. Pixi-v8-Adapter nutzt dieselbe Rastertextur mit 256×512-Anzeige und explizitem Texture-Update. Kein eigener Server, kein neuer GLSL-GPU-Shader. Alter V35-Atlas bleibt als historischer Fallback/Prototyp.
- V47-Beweis: v47-weapon-families.webp, direkte Rasterausgabe aus dem echten Renderer. V46 und V47 werden als kumulative gemeinsame Runtime-Etappe gesichert, Rohatlasquellen getrennt.
## Zehn Punkte (Stand V47)
| Nr. | Stand |
|---|---|
| 1 Register | Aktuelles main unverändert zu V45. Keine neue IDs; ausstehende Material-/Supplementfreigaben bleiben offen. |
| 2 Waffenformen | 12 Köpfe, 8 gemeinsame Schaft-/Wicklungsvarianten, vorhandene IDs und Schwertteile erhalten. |
| 3 Renderer | Gemeinsamer Materialshader, 11 visualisierte Affinitäten, 12 eigene FX-Sprites, 4 hochauflösende Waffenfamilien, Pixi-Adapter. |
| 4 Berufsgrenzen | Unverändert. |
| 5 Montage/Stats | Unverändert; 192 grafische Anschlussvarianten, kein Stat-/Save-Eingriff. |
| 6 Kampf/Status | Keine neuen Hooks; FX folgen Nullzone/Qualität/Nullhaltbarkeit. Offene Freigaben verbleiben. |
| 7 Minispiele | Bestehende V45-Implementierungen unverändert. |
| 8 Welt | V45 Originalschmieden und V44-Dienste unverändert. |
| 9 Tests | Vollständige npm-Regression, 11 animierte Elemente, vier Familien, Nullzone, Reduced Motion, 192 Geometrien und 12 echte Raster mit nahtlosem Anschluss; native Staging-Syntaxprüfung. Echte Browser-/Mobilgeräte-/PWA-/Pixi-GPU-Abnahme offen. |
| 10 Backup | Gemeinsamer V46–V47 Runtime-Differenzpatch, getrennte Rohatlasquellen, Proofs, Tests und Roadmap im bestehenden Draft. |
Rekonstruktion: V35–V45 in Reihenfolge entpacken, danach V47-Patch und Quellenpakete; V45_NATIVE_SOURCE.patch weiterhin gültig. npm test und npm run stage:v42 -- /pfad/zum/verifizierten/main /neuer/overlay-ordner. enabled:false. Kein Merge/Deployment.
