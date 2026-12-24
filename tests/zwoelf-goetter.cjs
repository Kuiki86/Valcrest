'use strict';
// Author 24.12.2026: the Twelve of the Liber Duodecim apply everywhere – altars, blessings, feasts, months, game master. The earlier list is gone.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),file=p=>fs.readFileSync(path.join(root,p),'utf8');
const book=JSON.parse(file('data/books/liber-duodecim/manifest.json')).chapters.map(c=>file('data/books/liber-duodecim/'+c.path).match(/^# [IVX]+ – ([^:]+):/m)[1]);
const api=require('./helpers/host.cjs').load(['GODS','MONTHS','GODOLD','SK','M','feast','feastName','dateTxt','heistWait','templeModal','buildPrompt','slimPrompt','geoMapEvents','migrate','newGame','PSK']);
const {GODS}=api,old=/Nyxara|Thorgrim|Sylvaine|Maraveth|Kaelor|Veyla|Fennra|Tyrnas|Zephris/i;
assert.deepEqual(Object.values(GODS).map(g=>g[0]),book,'same names and order as the book');
assert.deepEqual(require('../data/locations/ebenen.js').BAU['KIR-004'].w.map(w=>w.t),book,'same names at the altars');
const female=['Sophyria','Amarythia','Sylvaria','Virentia','Vesperia'];
for(const[k,g]of Object.entries(GODS)){assert.equal(k,g[0].toLowerCase());assert.equal(g[4],female.includes(g[0])?'der':'des');assert(!/[.()]/.test(g[1]),'the area must not break the shortened prompt');for(const s of Object.keys(g[3].check||{})){assert(s in api.SK,s);assert(g[2].includes(s),g[0]+': '+s+' named in the blessing')}}
api.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
const S=api.S();
// Months and feasts
S.day=45;assert.equal(api.feast(),'sophyria');assert.equal(api.feastName(api.feast()),'Fest der Sophyria');assert(api.dateTxt().endsWith('15. Sophyria-Mond'));assert(api.geoMapEvents().some(e=>e.id==='KIR-004'&&e.n.de==='Fest der Sophyria'));
assert(api.heistWait().includes('1. Valerius-Mond'),api.heistWait());
// Blessings
const html=api.templeModal();for(const n of book)assert(html.includes(n));assert(!old.test(html));
S.day=1;S.buffs={};const ac=api.M().ac||0;S.buffs={bless:'valerius'};assert.equal((api.M().ac||0)-ac,1);
// Saves from before keep their blessing under the new name
for(const[a,b]of Object.entries(api.GODOLD)){assert(b in GODS);S.buffs={bless:a};api.migrate();assert.equal(S.buffs.bless??api.S().buffs.bless,b)}
S.buffs={bless:'unbekannt'};api.migrate();assert.equal(api.S().buffs.bless,undefined);
// The game master learns the Twelve only at the temple or on a feast day
const ask=()=>api.buildPrompt({kind:'free',say:'Ich sehe mich um.',text:'Ich sehe mich um.'});
api.S().loc='gosse';api.S().day=2;let p=ask();assert(!p.includes('Die Zwölf sind:'),'left out elsewhere');assert(!old.test(p));
api.S().loc='tempel';p=ask();for(const n of book)assert(p.includes(n),n);assert(!old.test(p));
// Nothing of the earlier list is left in the game, apart from the keys that old saves need
for(const f of fs.readdirSync(path.join(root,'data/app')))assert(!old.test(file('data/app/'+f).replace(/const GODOLD=\{[^}]*\};/,'')),f);
console.log('Die Zwölf: Buch, Altäre, Segen, Feste, Monate und Spielleitung stimmen überein');
