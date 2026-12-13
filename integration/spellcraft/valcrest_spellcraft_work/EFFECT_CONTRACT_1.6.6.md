# Global Effect & Concentration – 1.6.6

Standalone Node prototype, no Git or live host changes. Builds on 1.6.5 without adding cores or altering approvals. Canonical existing storage remains `state.effects` (barriers) and `actor.elementShield` (personal shields). No parallel persistence, no duplicate counters.

## API
- `list(state)`: read-only unified view, per-instance ID, owner, spell ID, remaining rounds, active cells, full/partial/none suppression, existing budget.
- `concentration(state, ownerId)`: read-only occupied concentration slots (barrier pilot only).
- `transition(state, {id, expectedRevision, kind, ...})`: trusted host-only transaction. `release` / `break` take `ownerId`; `dispel` takes `effectId, succeeded` (already resolved by host); `nullzone` takes complete authoritative union `cells` (not a player cast). Returns original state on failure, clone plus events on success; dedupe via `effect:` receipt namespace. No costs, rolls, or authorization implied by this API. Host must authorize actor, resolve concentration/dispel, and atomically persist revision, receipts and outbox. Host must not expose these inputs as user-controlled results.
- `persistentFrame(state,{canSeeEffect,isVisible})`: full replacement snapshot of only the spell-effect layer. Distinguishes `instanceId` (specific instance) from `effectId` (visual profile). No actor ID returned. Default deny, filter whole effects first and coordinates second. Host refreshes after committed movement, cast, damage, expiration, reload, viewer/visibility change. Clear previous persistent spell layer before installing frame; retain all other CombatVisual layers. One-shot VFX events still use original bridge. No renderer integration or animation assets.
- `breakConcentration` internal helper operates on transaction-local cloned state. Damage pipeline ends owner's concentrated barriers when HP reaches zero; no invented nonlethal concentration roll. Explicit host-confirmed break/release removes only concentrated effects, not shields.

## Rules implemented
Partial/full nullzone suppression does not reset remaining duration or stability/points. Existing `advanceRound` remains authoritative and expires suppressed effects. Occupied barrier segment remains inactive; personal shield follows bearer. Successful dispel terminates the instance; resisted dispel leaves its state intact. Shield replacement, depletion and expiration already emit events and are reflected in next snapshot. Damage defeat termination is atomic with HP update. Replays produce no repeated events. Existing 1.6.5 test suites pass unchanged.

## Limitations
Only 2D combat barrier and elemental shield pilots are covered, no generic casting of Nullzone or Gezielter Bann yet. Nullzone update receives a precomputed union; overlapping zone sources, timers, movement CAS, host authorization, concentration roll thresholds, spell-specific ending policies (e.g. Zeitstasis), exploration time, summon lifecycle, status stacking, counter reservation, and specialized shield effects still open. One concentration per owner is a provisional pilot rule, not a final global balance decision. Source suppression does not automatically dispel a barrier; active segments follow their own cells. No migration of old saves or new engine integration into main. Pending 77 profile assignments and cost decisions unchanged.

## Test
`node test_effect.js` (24 tests); run all five suites (`test.js`, `test_visual.js`, `test_cast.js`, `test_damage.js`, `test_effect.js`).
