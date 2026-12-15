import assert from 'node:assert/strict';
import {companions as plan} from './wild-companions.mjs';
const good={"verified":true,"consumed":false,"eventId":"e","creatureId":"c","ownerId":"h","nativeCreatureConfirmed":true,"summoned":false,"kind":"bond","willing":true,"eligible":true,"probeConfirmed":true,"success":true};
assert.ok(plan(good));
for(const bad of [{"willing":false},{"summoned":true},{"ownerId":"c"},{"success":false},{"verified":false},{"consumed":true}])assert.equal(plan({...good,...bad}),null);
assert.equal(plan(null),null);
console.log('WILD-04: 8 assertions passed');
