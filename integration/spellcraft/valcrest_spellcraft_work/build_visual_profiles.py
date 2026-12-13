import json
from pathlib import Path
r=json.loads(Path('registry.json').read_text())
# Explicit art direction, one row per spell. Palette, cast motif, travel motif, impact, persistent motif.
rows='''funke|fire|ember-gather|ember-dart|spark-burst|-
frostsplitter|frost|ice-crystal|ice-shard|frost-crackle|-
arkanschild|arcane|rune-circle|-|shield-close|arcane-shell
fluchnadel|shadow|dark-needle|needle-flight|curse-prick|-
segensklinge|light|gold-runes|-|blade-glint|golden-blade
 giftklinge|nature|venom-drop|-|venom-coat|poison-blade
funkenkugel|lightning|static-orb|electric-orb|arc-burst|-
trugbild|arcane|mirage-fold|mirage-ray|false-image|-
blutpakt|blood|blood-sigil|blood-tendril|blood-pulse|-
loafluch|shadow|loa-mask|shadow-thread|curse-mask|-
rattenschwarm|nature|rat-sigil|rat-rush|rat-scatter|-
heiligeslicht|light|sun-halo|-|healing-rays|-
natur_heilung|nature|leaf-circle|-|leaf-spiral|-
klingensturm|wind|air-blades|blade-gust|wind-slashes|-
runenwall|earth|stone-runes|-|rune-lock|stone-sigil-shell
tiergeist|nature|spirit-paw|spirit-charge|ghost-claw|-
jaegermal|earth|hunter-mark|mark-thread|target-sigil|-
feuerball|fire|flame-coil|fire-sphere|fire-explosion|-
verwirrung|arcane|fractured-sigil|distortion-wave|dizzy-stars|-
todesgriff|shadow|skeletal-hand|shadow-grasp|dark-clutch|-
dornen|nature|seed-sigil|root-rush|thorn-entangle|-
hexblitz|lightning|hex-coil|forked-bolt|hex-sparks|-
leerenblick|void|void-eye|void-beam|void-ripple|-
lebensband|blood|blood-knot|-|vital-thread|-
sturmruf|wind|storm-spiral|gust-front|storm-sweep|-
steinhaut|earth|stone-dust|-|stone-plates|stone-skin
zeitriss|time|broken-clock|time-fracture|clock-shatter|-
zeitschleife|time|reverse-clock|-|rewind-rings|-
hast|time|clock-trails|-|speed-streak|haste-trails
kraftstoss|arcane|force-ring|force-front|push-ripple|-
kraftzug|arcane|inward-ring|inward-lines|pull-ripple|-
schwebefeld|wind|lift-runes|-|lift-dust|levitation-ring
schwerefeld|earth|weight-sigil|downward-lines|ground-compression|-
umlenkfeld|wind|deflect-arcs|-|redirect-flash|deflect-field
implosion|earth|collapse-ring|inward-spiral|implosion-dust|-
001|arcane|mirror-split|-|double-materialize|illusion-double
002|arcane|alarm-sigil|-|rune-inscribe|alarm-rune
003|nature|sickly-vapor|-|plague-mark|plague-haze
004|arcane|null-ring|-|light-drawdown|null-zone
005|arcane|dual-poles|aether-pulse|species-pulse|-
006|arcane|hand-sigil|-|hand-materialize|aether-hand
007|arcane|mirage-lattice|-|scene-distortion|multisensory-mirage
008|arcane|eye-rune|-|eye-materialize|scout-eye
009|arcane|seal-glyph|-|seal-close|seal-rune
010|arcane|blade-glyph|-|blade-materialize|arcane-blade
011|void|astral-ring|-|soul-separation|astral-tether
012|arcane|attribute-runes|-|body-pulse|attribute-aura
015|arcane|fracture-glyph|disintegration-ray|material-dust|-
016|arcane|repair-glyph|-|material-rejoin|-
018|arcane|command-sigil|command-pulse|imperative-mark|-
019|light|vital-halo|-|vital-bloom|vital-aura
ERK-01|arcane|analysis-runes|-|scan-lattice|-
ERK-02|arcane|sensor-ring|sensor-wave|signature-glint|-
ERK-03|arcane|anchor-glyph|bearing-thread|bearing-marker|-
G-023|nature|shape-circle|-|animal-morph|animal-form
G-026|nature|summon-circle|-|creature-materialize|summon-anchor
G-034|wind|wave-glyph|sound-wave|air-ripple|sound-field
feuersturm|fire|flame-vortex|fire-gust|flame-sweep|-
seelenfrost|frost|ghost-crystal|spectral-ice|soul-frost|-
dampfstoss|wind|steam-coil|steam-jet|steam-cloud|-
gewitter|lightning|storm-coil|storm-bolts|thunder-flash|-
lavastrom|fire|magma-crack|lava-stream|magma-splash|-
giftnebel|nature|toxic-vortex|toxic-cloud|venom-mist|-
heiligfeuer|light|solar-flame|holy-flare|gold-fire|-
leerenblitz|void|void-static|void-bolt|void-arc|-
blutdornen|blood|blood-seed|crimson-vines|blood-thorns|-
sternenfall|arcane|star-circle|falling-stars|star-impact|-
V-024|arcane|mirage-shimmer|-|fade-out|invisible-shimmer
V-027|shadow|corpse-sigil|-|corpse-rise|undead-binding'''
pairs='''Gezielter Bann|arcane|dispel-glyph|dispel-thread|effect-unravel|-
Gegenzauber|arcane|counter-sigil|-|spell-intercept|counter-ready
Fluchbrechung|light|purification-runes|-|curse-shatter|-
Sphärensprung|void|rift-open|rift-trail|rift-arrival|-
Sphärenkonter|void|mirror-rift|return-rift|redirected-impact|rift-ready
Arkane Barriere|arcane|wall-glyph|-|barrier-rise|transparent-wall
Heilritual|light|ritual-circle|-|healing-bloom|ritual-halo
Zeitstasis|time|clock-seal|-|time-lock|stasis-shell
Gravitationsfeld|earth|vector-runes|-|gravity-shift|gravity-arrows
Polaritätsfeld|lightning|pole-glyph|magnetic-lines|metal-motion|magnetic-field
Lichtlenkung|light|prism-glyph|optical-ray|prism-glint|ray-network
Schattenpelz|shadow|shadow-paw|-|shadow-morph|shadow-fur
Gepanzerte Tiergestalt|earth|armored-paw|-|armored-morph|animal-armor
Sturmflügel|wind|wing-glyph|-|wind-morph|storm-wings
Wildnisgestalt|nature|wild-paw|-|leaf-morph|wild-aura
Feuerelementar|fire|fire-summon|-|fire-emerge|fire-creature
Frostelementar|frost|frost-summon|-|frost-emerge|frost-creature
Blitzelementar|lightning|spark-summon|-|spark-emerge|electric-creature
Erdelementar|earth|stone-summon|-|stone-emerge|stone-creature
Windelementar|wind|wind-summon|-|wind-emerge|wind-creature
Naturelementar|nature|root-summon|-|root-emerge|plant-creature
Lichtelementar|light|sun-summon|-|light-emerge|radiant-creature
Schattenelementar|shadow|shadow-summon|-|shadow-emerge|shadow-creature
Blutelementar|blood|blood-summon|-|blood-emerge|blood-creature
Leerenelementar|void|void-summon|-|void-emerge|void-creature
Arkanelementar|arcane|arcane-summon|-|arcane-emerge|arcane-creature
Geistergefährte|arcane|spirit-summon|-|spirit-emerge|spirit-companion
Knochenwächter|shadow|bone-summon|-|bone-assemble|bone-guardian
Lebenshüter|nature|life-summon|-|life-emerge|life-guardian
Flammenschild|fire|fire-shield-rune|-|flame-wrap|flame-shell
Frostschild|frost|ice-shield-rune|-|frost-wrap|frost-shell
Donnerschild|lightning|spark-shield-rune|-|spark-wrap|electric-shell
Steinschild|earth|rock-shield-rune|-|stone-wrap|stone-shell
Sturmschild|wind|wind-shield-rune|-|wind-wrap|wind-shell
Naturwall|nature|thorn-shield-rune|-|thorn-wrap|thorn-shell
Sonnenschild|light|sun-shield-rune|-|sun-wrap|sun-shell
Schattenschild|shadow|shadow-shield-rune|-|shadow-wrap|shadow-shell
Blutschild|blood|blood-shield-rune|-|blood-wrap|blood-shell
Leerenschild|void|void-shield-rune|-|void-wrap|void-shell
Stillefeld|wind|silence-ring|-|wave-cancel|silence-dome
Echolot|wind|echo-rune|echo-rings|echo-return|-
Resonanzbruch|wind|resonance-rune|resonance-wave|structure-fracture|-
Sonic Boom|wind|pressure-coil|shockwave-cone|shockwave-impact|-
Ätherische Spurensuche|arcane|trace-glyph|trace-sweep|trace-reveal|-
Ätherisches Frühwarnsystem|arcane|warning-glyph|-|warning-pulse|warning-sensor
Ätherischer Kompass|arcane|compass-glyph|-|compass-align|compass-needle
Sphärenfährte|arcane|trail-glyph|trail-scan|trail-reveal|-
Auge des Suchenden|arcane|search-eye|-|eye-lock|tracking-eye
Sphärenübergreifende Ortung|void|astral-compass|astral-bearing|astral-marker|-
Artefaktresonanz|arcane|artifact-glyph|resonant-thread|artifact-glint|-
Ätherischer Peilsender|arcane|beacon-glyph|-|beacon-lock|tracking-beacon
Sphärenpeilnetz|arcane|network-glyph|-|network-connect|tracking-network'''
byname={x['name']:x['id'] for x in r['pairs']}
rows+='\ntiersprache|nature-green|nature-dialogue-ripples|-|leaf-echo|subtle-leaf-sound-waves'
rows+='\nleichenexplosion|violet-emerald|waning-grave-sigil|-|violet-green-magic-wave|-'
rows+='\npair:008:heiligeslicht|sun-gold|sun-lens|focused-sun-thread|amber-focus|solar-iris'
profiles={}
for line in rows.splitlines()+[byname[x.split('|')[0]]+'|'+x.split('|',1)[1] for x in pairs.splitlines()+['Verschleiertes Späherauge|silver-indigo|iris-fold|-|veil-refraction|silver-lens-ripple','Totenweihe|ivory-gold|consecration-halo|-|golden-seal-on-body|quiet-sun-sigil']]:
 id,palette,cast,travel,impact,persist=line.strip().split('|');assert id not in profiles
 profiles[id]={'effectId':'spellfx:'+id,'palette':palette,'cast':cast,'travel':None if travel=='-' else travel,'impact':impact,'persistent':None if persist=='-' else persist,'artStatus':'direction_only','renderStatus':'not_integrated'}
variants=json.loads(Path('VFX_VARIANT_PROFILES_1.7.8a.json').read_text())['010']
profiles['010']['weapons']={k.split('.')[0]:dict(id=x['id'],palette=x['palette'],impact=x['shape']+'-'+x['motion']) for k,x in variants.items() if k.endswith('.arcane')}
for form,spec in json.loads(Path('combat_balance.json').read_text())['specials'].items():
 profiles['010']['weapons'][form]['special']={k:spec[k] for k in ('id','motif')}
for origin,route,palette,motif,*_ in json.loads(Path('wave15.json').read_text()):
 row=next(x for x in r['pairs'] if x.get('origin')==origin)
 key=row['id']
 profiles[key]=dict(effectId='spellfx:'+key,palette=palette,cast=motif+'-gather',travel=None,
  impact=motif,persistent=motif+'-linger' if route in ['weapon','claim','healing','fear-resistance','presence'] else None,
  artStatus='direction_only',renderStatus='not_integrated')
 if route=='weapon':
  profiles[key]['weapons']={k.split('.')[0]:dict(id=x['id'],palette=x['palette'],impact=x['shape']+'-'+x['motion']) for k,x in variants.items() if k.endswith('.'+palette)}
  for form,w in profiles[key]['weapons'].items():
   special=profiles['010']['weapons'][form]['special']
   w['special']=dict(id=special['id'],motif=palette+'-'+special['motif'])
Path('visual_profiles.browser.js').write_text('globalThis.ValcrestSpellVisualProfiles = '+json.dumps(profiles,ensure_ascii=False,indent=2)+';\n')
assert set(profiles)=={x['id'] for k in ('cores','legacyElementFusions','pairs','variants') for x in r[k]}
Path('visual_profiles.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2)+'\n')
print(len(profiles))
