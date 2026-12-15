import assert from 'node:assert/strict';
import {martial as plan} from './martial-attacks.mjs';
const good={"verified":true,"consumed":false,"eventId":"e","weaponUid":"w","weaponClass":"klinge","technique":"finte","nativeTechniqueAvailable":true,"rankConfirmed":true,"cooldownConfirmed":true,"actionConfirmed":true,"targetLegal":true};
assert.ok(plan(good));
for(const bad of [{"technique":"unknown"},{"weaponClass":"fern"},{"cooldownConfirmed":false},{"rankConfirmed":false},{"targetLegal":false},{"verified":false},{"consumed":true}])assert.equal(plan({...good,...bad}),null);
assert.equal(plan(null),null);
console.log('MARTIAL-02: 9 assertions passed');
