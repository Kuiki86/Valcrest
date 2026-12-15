import assert from 'node:assert/strict';
import {volley as plan} from './bow-volley.mjs';
const good={"verified":true,"consumed":false,"eventId":"e","weaponUid":"w","weaponClass":"fern","techniqueAuthorized":true,"actionBudgetConfirmed":true,"ammoBudgetConfirmed":true,"mode":"multi","maxShots":2,"shots":[{"shotId":"s1","targetId":"t","legal":true,"rangeConfirmed":true,"lineConfirmed":true},{"shotId":"s2","targetId":"t","legal":true,"rangeConfirmed":true,"lineConfirmed":true}]};
assert.ok(plan(good));
for(const bad of [{"maxShots":1},{"ammoBudgetConfirmed":false},{"mode":"rain"},{"shots":[]},{"verified":false},{"consumed":true}])assert.equal(plan({...good,...bad}),null);
assert.equal(plan(null),null);
console.log('BOW-02: 8 assertions passed');
