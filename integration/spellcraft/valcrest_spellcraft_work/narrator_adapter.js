'use strict';
// Add the chronicle AFTER the legacy narrator's promptPacket, because that projection drops damage and round fields.
const chronicle=require('./combat_chronicle');
function finale(narrator,legacyPacket,state,options){if(typeof narrator?.promptPacket!=='function')throw Error('MISSING_LEGACY_NARRATOR');const old=narrator.promptPacket(legacyPacket);const journal=chronicle.finalePacket(state,options);return {...old,spellChronicle:journal,chronicleContract:'spellChronicle is authoritative for covered events; use legacy highlights only for extra context, never count the same action twice. Respect sequence, hpLoss vs damage, actor/recipient, and omitted events. Narrate only; no mechanics.'};}
module.exports={finale};
