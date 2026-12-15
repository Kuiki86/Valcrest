import assert from 'node:assert/strict';
import {specialArrow as plan} from './bow-special.mjs';
const good={"verified":true,"consumed":false,"eventId":"e","weaponUid":"w","ammoUid":"a","targetId":"t","weaponClass":"fern","ammoCompatible":true,"ammoUseConfirmed":true,"attackCommitted":true,"element":"feuer","profile":"element","hitConfirmed":true};
assert.ok(plan(good));
for(const bad of [{"weaponClass":"feuer"},{"ammoCompatible":false},{"ammoUseConfirmed":false},{"profile":"ban","nativeEffectConfirmed":false},{"verified":false},{"consumed":true}])assert.equal(plan({...good,...bad}),null);
assert.equal(plan(null),null);
console.log('BOW-01: 8 assertions passed');
