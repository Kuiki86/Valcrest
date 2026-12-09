'use strict';
// Experimentelle englische Erzählung: Block nur bei Auswahl „en“, Deutsch bleibt promptgleich.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const a=src.indexOf('/*TOP1*/'),b=src.indexOf('function buildPrompt(a){');
assert.ok(a>0&&b>a&&src.indexOf('/*LANG1*/')>a);
const store={};
const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},esc:s=>s};
vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.api={dmLang,dmLangBlock,dmTop,dmFaultsCheck};',ctx);
const {dmLang,dmLangBlock,dmTop,dmFaultsCheck}=ctx.api;
const p=dmTop('Du bist der Dungeonmaster.\n\nHELD\nx');
assert.equal(dmLang(),'de');
assert.equal(dmLangBlock(p),p,'Deutsch: Prompt unverändert');
store['valcrest.dmLang']='fr';assert.equal(dmLang(),'de','unbekannte Werte fallen auf Deutsch zurück');
store['valcrest.dmLang']='en';assert.equal(dmLang(),'en');
const en=dmLangBlock(p);
assert.ok(en.startsWith('Du bist der Dungeonmaster.\n\nOUTPUT LANGUAGE: ENGLISH'),'Block vor den wichtigsten Regeln');
assert.ok(en.indexOf('OUTPUT LANGUAGE')<en.indexOf('WICHTIGSTE REGELN'));
assert.match(en,/Keep all game data in German/);assert.match(en,/skill names in "check"/);assert.match(en,/“…”/);
// Fehlerkatalog erkennt englische Rede ohne Anführungszeichen, akzeptiert “…”.
assert.equal(dmFaultsCheck({narration:'Hey, over here, whispers Fips.'},en).map(f=>f[0]).join(),'quote');
assert.equal(dmFaultsCheck({narration:'“Hey, over here,” whispers Fips.'},en).length,0);
// Einbindung und Auswahlfeld.
assert.ok(src.includes('function buildPrompt0(a){return dmLangBlock(dmTop(buildPromptCore(a)))}'));
assert.match(src,/<option value="en"[^>]*>English \(experimentell\)<\/option>/);
console.log('dm-lang: Deutsch unverändert, Englisch experimentell mit deutschen Spieldaten');
