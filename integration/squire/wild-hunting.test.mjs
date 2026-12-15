import assert from 'node:assert/strict';
import {hunting as plan} from './wild-hunting.mjs';
const good={"verified":true,"consumed":false,"eventId":"e","siteId":"s","contextConfirmed":true,"kind":"hunt","encounterResolved":true,"harvestAllowed":true,"creatureId":"c","harvestProfileId":"p"};
assert.ok(plan(good));
for(const bad of [{"encounterResolved":false},{"harvestAllowed":false},{"creatureId":""},{"kind":"unknown"},{"verified":false},{"consumed":true}])assert.equal(plan({...good,...bad}),null);
assert.equal(plan(null),null);
console.log('WILD-03b: 8 assertions passed');
