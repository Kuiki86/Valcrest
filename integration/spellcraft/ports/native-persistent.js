'use strict';
// Node and browser execute the same native provenance implementation.
// Keep the original public port and native SHA/deep-equality contract.
const {isDeepStrictEqual:same}=require('node:util');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {hash}=require('./catalog');
module.exports=require('../../../data/spellcraft-native-effects.js')({
 same,ok,id,int,hash,localEpoch:require('../../../data/spellcraft-native-primitives.js').localEpoch,ritual:require('./revocation'),
 weather:require('../../../data/combat-weather.js'),bridge:require('../../../data/combat-reaction-bridge.js'),
 environment:require('../../../data/combat-environment.js')
});
