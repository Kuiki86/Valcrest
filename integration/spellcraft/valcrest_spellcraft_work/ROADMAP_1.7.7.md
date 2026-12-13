# Roadmap after 1.7.7
Only active local development source: `engine_1.7.7/`. Historical snapshots for comparison, never for continuation.

| Wave | Local result | Remaining |
|---|---|---|
| 1.7.3 Rune, Permission & Sensor | 3 fusion routes: early warning, removable tag, triangulation | 002 Wächterrune / 009 Arkane Siegelrune / 008 Ätherisches Späherauge: original detailed rules missing; actual rune placement, permission/locks, eye and sensor host adapters |
| 1.7.4 Infection & Behavior | Pure planners for confirmed contagion candidates and authorized behavior options | 003 Seuchenfluch / 005 Ätherischer Impuls / 018 Imperativer Impuls: recover original rules, then integrate common status scheduler & behavior host |
| 1.7.5 Manipulation & Attributes | Pure modifier and object permission/position planners; modifier layer reused by transformation | 006 Ätherische Hand / 010 Arkane Klinge / 012 Arkane Stärkung: recover original rules, then commit with existing equipment, damage, resource and attribute host |
| 1.7.6 Transformation | All 5 registered profiles have local routes and tests | actual size/footprint, movement, flight, camouflage, equipment UI, safe return, natural misses, provisional fusion costs/balance |
| 1.7.7 Perception Fusions | All 6 registered pairs have local routes and tests | world time/planes, detection/propagation/overlay, camera, trail collection; artifact added value/unlock unresolved |

## Next recommended work before Git handoff
1. Recover missing original rule sheets for nine cores from earlier approved material (do not invent design). Audit implementation against approved rules. No individual review of already approved mechanics; open design details stay explicit.
2. Cross-engine audit: concentration/nullzone/dispel, damage/heal chronology and access policy, all actual host actions, persistent state and authoritative CAS, legacy modifiers and current host interfaces.
3. Global Aura integration (existing pure planner): lifecycle, concentration, actual damage/heal/status and chronological attribution. Implement Holy Combat & Hunter fusion roadmap by reusing the 14 new routes and existing engines; 20 concepts/10 new pair proposals not silently registered. Verify shared shield, status, projectile and support engines.
4. Weapon & projectile fusion integration, nexus research, Liber Arcanum, VFX production in existing renderer/effect layer; host migration separate. Recheck unresolved 77 old-profile proposals.
5. Git only after explicit user permission: isolated development branch with latest snapshot and tests, no historical copies or main edits. Coordinate Claude's parallel work before merge. No automatic release to live play.
