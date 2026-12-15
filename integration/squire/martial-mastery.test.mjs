import assert from 'node:assert/strict';
import {mastery as plan} from './martial-mastery.mjs';
const good={"verified":true,"consumed":false,"eventId":"e","weaponUid":"w","weaponClass":"klinge","nativeClassConfirmed":true,"manual":true,"committed":true,"rootAction":true,"nativeXpAlreadyHandled":false,"outcome":"hit"};
assert.ok(plan(good));
for(const bad of [{"manual":false},{"rootAction":false},{"nativeXpAlreadyHandled":true},{"weaponClass":"unknown"},{"outcome":"training","trainingConfirmed":false},{"verified":false},{"consumed":true}])assert.equal(plan({...good,...bad}),null);
assert.equal(plan(null),null);
console.log('MARTIAL-01: 9 assertions passed');
