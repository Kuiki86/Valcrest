# Welle 13b · Spezialprofile

Die Ränge stammen aus beobachteten Originalaufrufen. „Kampf“ umfasst zusätzlich den isolierten Prüfplan und Widerruf. „Vorschau“ sperrt den persönlichen Einsatz. Alle Profile bleiben offline.

| ID | Name | Modul und Operation | Einstieg | Ziel | Zulässige Eingaben | Geprüfte Ränge | Stand |
|---|---|---|---|---|---|---|---|
| 001 | Trugzwilling | illusion_engine.double | cast | decoys | decoys, hostCheck | 5 | Vorschau |
| 002 | Wächterrune | rune_permission.ward | cast | inscription | objectId, position, filter, networkId, conditionId, delayMinutes, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 003 | Seuchenfluch | infection_engine.infect | cast | actor | targetId, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 004 | Arkane Nullzone | control_engine.nullzone | cast | area | stationary | 1, 2, 3, 4 | Vorschau |
| 005 | Ätherischer Impuls | impulse_field.impulse | cast | area | center, mode, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 007 | Sphärentrug | illusion_engine.scene | cast | area | center, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 009 | Arkane Siegelrune | rune_permission.seal | cast | inscription | objectId, position, grants, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 011 | Sphärenwanderung | spatial_engine.projection | cast | projection | hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 012 | Arkane Stärkung | strengthening_engine.strengthen | cast | consentingActor | targetId, attribute, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 015 | Arkane Desintegration | structure_engine.disintegrate | cast | structure | objectId, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 016 | Arkane Rekonstruktion | structure_engine.reconstruct | cast | structure | objectId, hostCheck | 2 | Vorschau |
| 018 | Imperativer Impuls | imperative_engine.command | cast | opponent | targetId, choiceId, command, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| 019 | Segen der Vitalität | vitality_engine.blessing | cast | allies | targetIds, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| ERK-01 | Arkane Analyse | perception_engine.analyse | cast | subject | targetId, hostCheck | 1, 3, 5 | Vorschau |
| ERK-02 | Sphärensensorik | perception_engine.sense | cast | subjects | hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| ERK-03 | Sphärenortung | perception_engine.locate | cast | anchor | anchorId, hostCheck | 1, 2, 3, 5 | Vorschau |
| G-023 | Gestaltwandlung | transformation_engine.transform | cast | self | form, hostCheck | 1, 2, 3, 4, 5 | Kampf |
| G-026 | Wesenbeschwörung | summon_engine.summon | cast | placement | units | 1, 2, 3, 4, 5 | Kampf |
| G-034 | Schallweben | acoustic_engine.sound | cast | area | direction, anchor, hostCheck | 3 | Vorschau |
| leichenexplosion | Leichenexplosion | corpse_burst.burst | cast | corpse | corpseId, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| tiersprache | Tiersprache | animal_speech.animalSpeech | cast | self | minute, hostCheck | 1, 2, 3, 4, 5 | Vorschau |
| V-024 | Unsichtbarkeit / Schleier | illusion_engine.veil | cast | self | hostCheck | 3, 5 | Vorschau |
| V-027 | Totenhebung | summon_engine.raise | cast | corpse | corpseId, position, command, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:004:ERK-01 | Gezielter Bann | control_engine.dispel | cast | effect | effectId, hostCheck | 3, 4 | Vorschau |
| pair:004:ERK-02 | Gegenzauber | reaction_engine.counter | prepare | self | – | 1, 3 | Vorschau |
| pair:004:heiligeslicht | Fluchbrechung | treatment_engine.breakCurse | begin | condition | instanceId, hostCheck | 2 | Vorschau |
| pair:011:schwebefeld | Sphärensprung | spatial_engine.jump | cast | cell | destination, resolution, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:011:umlenkfeld | Sphärenkonter | reaction_engine.redirect | prepare | self | – | 1, 2, 3, 4 | Vorschau |
| pair:arkanschild:runenwall | Arkane Barriere | cast_engine.barrier | cast | cells | cells | 1, 2, 3, 4 | Vorschau |
| pair:heiligeslicht:natur_heilung | Heilritual | treatment_engine.healRitual | begin | condition | instanceId, hostCheck | 2, 4 | Vorschau |
| pair:zeitriss:zeitschleife | Zeitstasis | temporal_engine.stasis | cast | actor | targetId, hostCheck | 2, 3 | Vorschau |
| pair:schwerefeld:umlenkfeld | Gravitationsfeld | gravity_engine.gravity | cast | area | origin, direction, hostCheck | 1, 3 | Vorschau |
| pair:hexblitz:kraftzug | Polaritätsfeld | magnetism_engine.polarity | cast | anchor | anchor, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:heiligeslicht:umlenkfeld | Lichtlenkung | optical_cast.lightPath | cast | cells | source, nodes, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:G-023:trugbild | Schattenpelz | transformation_engine.shadowFur | cast | self | form, hostCheck | 1, 2, 3, 4 | Kampf |
| pair:G-023:steinhaut | Gepanzerte Tiergestalt | transformation_engine.armouredForm | cast | self | form, hostCheck | 1, 2, 3, 4 | Kampf |
| pair:G-023:sturmruf | Sturmflügel | transformation_engine.stormWing | cast | self | form, hostCheck | 1, 2, 3, 4 | Kampf |
| pair:G-023:natur_heilung | Wildnisgestalt | transformation_engine.wildForm | cast | self | form, hostCheck | 1, 2, 3, 4 | Kampf |
| pair:G-026:funke | Feuerelementar | summon_engine.summon-funke | cast | placement | units | 2 | Kampf |
| pair:G-026:frostsplitter | Frostelementar | summon_engine.summon-frostsplitter | cast | placement | units | 2 | Kampf |
| pair:G-026:hexblitz | Blitzelementar | summon_engine.summon-hexblitz | cast | placement | units | 2 | Kampf |
| pair:G-026:steinhaut | Erdelementar | summon_engine.summon-steinhaut | cast | placement | units | 2 | Kampf |
| pair:G-026:sturmruf | Windelementar | summon_engine.summon-sturmruf | cast | placement | units | 2 | Kampf |
| pair:G-026:dornen | Naturelementar | summon_engine.summon-dornen | cast | placement | units | 2 | Kampf |
| pair:G-026:heiligeslicht | Lichtelementar | summon_engine.summon-heiligeslicht | cast | placement | units | 1, 2, 3, 4 | Kampf |
| pair:G-026:loafluch | Schattenelementar | summon_engine.summon-loafluch | cast | placement | units | 1, 2, 3, 4 | Kampf |
| pair:G-026:blutpakt | Blutelementar | summon_engine.summon-blutpakt | cast | placement | units | 2 | Kampf |
| pair:G-026:leerenblick | Leerenelementar | summon_engine.summon-leerenblick | cast | placement | units | 2 | Kampf |
| pair:G-026:kraftstoss | Arkanelementar | summon_engine.summon-kraftstoss | cast | placement | units | 2 | Kampf |
| pair:G-026:tiergeist | Geistergefährte | summon_engine.summon-tiergeist | cast | placement | units | 2 | Kampf |
| pair:G-026:todesgriff | Knochenwächter | summon_engine.summon-todesgriff | cast | placement | units | 1, 2 | Kampf |
| pair:G-026:natur_heilung | Lebenshüter | summon_engine.summon-natur_heilung | cast | placement | units | 2 | Kampf |
| pair:G-034:arkanschild | Stillefeld | acoustic_engine.silence | cast | area | direction, anchor, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:ERK-02:G-034 | Echolot | acoustic_engine.echo | cast | direction | direction, hostCheck | 1 | Vorschau |
| pair:015:G-034 | Resonanzbruch | structure_engine.resonance | cast | structure | objectId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:G-034:kraftstoss | Sonic Boom | acoustic_engine.sonicBoom | cast | direction | direction, hostCheck | 3 | Vorschau |
| pair:ERK-02:jaegermal | Ätherische Spurensuche | signal_fusion_engine.trail | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:002:ERK-02 | Ätherisches Frühwarnsystem | signal_fusion_engine.warning | cast | stations | stations, anchorId, excluded, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:ERK-02:ERK-03 | Ätherischer Kompass | signal_fusion_engine.compass | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:ERK-03:jaegermal | Sphärenfährte | signal_fusion_engine.path | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:008:ERK-03 | Auge des Suchenden | signal_fusion_engine.eye | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:011:ERK-03 | Sphärenübergreifende Ortung | signal_fusion_engine.crossPlane | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:ERK-01:ERK-03 | Artefaktresonanz | signal_fusion_engine.artifact | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:009:ERK-03 | Ätherischer Peilsender | signal_fusion_engine.tag | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:002:ERK-03 | Sphärenpeilnetz | signal_fusion_engine.network | cast | stations | stations, anchorId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:009:heiligeslicht | Totenweihe | corpse_registry.consecrate | cast | corpse | corpseId, hostCheck | 1, 2, 3, 4 | Vorschau |
| pair:012:018:ALT-029 | Aura der Autorität | fusion_effects.presence | cast | aura | hostCheck | 2 | Vorschau |
| pair:012:018:ALT-051 | Stimme der Autorität | imperative_engine.voice | cast | opponent | targetId, choiceId, command, hostCheck | 1 | Vorschau |
| pair:015:ERK-01:ALT-036 | Arkane Präzision | fusion_effects.precision | cast | structure | objectId, hostCheck | 2 | Vorschau |
| pair:015:ERK-01:ALT-066 | Bruchpunktanalyse | fusion_effects.fracture | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:016:hexblitz:ALT-043 | Galvanische Rekonstruktion | fusion_effects.metal | cast | equipmentOrStructure | objectId, hostCheck | 1 | Vorschau |
| pair:016:hexblitz:ALT-047 | Hextech-Instandsetzung | fusion_effects.circuit | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:004:ERK-01:ALT-071 | Sichere Fluchanalyse | fusion_effects.curse | cast | subject | objectId, hostCheck | 1 | Vorschau |
| pair:019:natur_heilung | Segen der Erneuerung | fusion_effects.healing | cast | aura | hostCheck | 2 | Vorschau |
| pair:019:verwirrung | Segen der Entschlossenheit | fusion_effects.fear-resistance | cast | aura | hostCheck | 2 | Vorschau |
| pair:feuerball:leichenexplosion | Methanexplosion | corpse_burst.methane | cast | corpse | corpseId, hostCheck | 1 | Vorschau |
| pair:giftklinge:leichenexplosion | Korrosionsexplosion | corpse_burst.corrosive | cast | corpse | corpseId, hostCheck | 1 | Vorschau |
| pair:009:todesgriff | Totenbann | corpse_registry.claim | cast | corpse | corpseId, hostCheck | 1 | Vorschau |
| pair:016:funke | Arkane Schweißung | fusion_effects.weld | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:016:steinhaut | Kristallrekonstruktion | fusion_effects.crystal | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:016:natur_heilung | Organische Regeneration | fusion_effects.organic | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:006:016 | Arkane Feinmechanik | fusion_effects.mechanism | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:009:016 | Runenrekonstruktion | fusion_effects.substrate | cast | structure | objectId, hostCheck | 1 | Vorschau |
| pair:004:019 | Aura der Läuterung | fusion_effects.status-resistance | cast | aura | hostCheck | 2 | Vorschau |
| pair:arkanschild:segensklinge | Aura der Vergeltung | fusion_effects.retaliation | cast | aura | hostCheck | 2 | Vorschau |
