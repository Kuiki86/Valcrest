const reg=require('./registry.json'),api=require('./spellcraft'),A=require('node:assert/strict');
let valid=0,invalid=0;
for(const {id} of [...reg.cores,...reg.pairs,...reg.legacyElementFusions]){
 for(const form of reg.forms)for(const rune of reg.runes)for(const trait of Object.keys(reg.traits)){
 const q={form,runes:[rune],runeSlots:1,traits:[trait]};
 const r=api.checkModifiers(id,q);
 A.equal(typeof r.valid,'boolean');if(r.valid)valid++;else invalid++;
 A.equal(api.checkModifiers(id,{...q,runeSlots:0}).valid,false);
 }
}
A.ok(valid>0&&invalid>0);console.log('PASS individual modifier triples, same combinations without slots',valid,invalid);
