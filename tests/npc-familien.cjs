'use strict';
// Die Spieldaten der Normalgegner müssen den abgenommenen Entwürfen entsprechen (Gruppen A, B, C). Abweichungen sind hier einzeln benannt.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),lies=g=>JSON.parse(fs.readFileSync(path.join(root,'integration/npc-encounter/group-'+g+'/variants.json'),'utf8'));
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/app/04k-npc-familien.js'),'utf8')+';globalThis.F=NPC_FAM',ctx);const F=JSON.parse(JSON.stringify(ctx.F));
const ID={'Holzknüppel':'holzknueppel','Improvisierte Waffe':'improvisierte_waffe','Streitkolben':'streitkolben','Wurfmesser':'wurfmesser','Wurfspeer':'wurfspeer','Wurfaxt':'wurfaxt','Hellebarde':'hellebarde','Zweihänder':'zweihaender','Zweihandaxt':'zweihandaxt','Schwerer Knüppel':'schwerer_knueppel','Entersäbel':'entersaebel','Lanze':'lanze','Langspeer':'langspeer','Pike':'pike','Kriegsgabel':'kriegsgabel','Rapier':'rapier','Säbel':'saebel','Handarmbrust':'handarmbrust','Fäuste':null,'Unbewaffnet':null,
 'Flasche':'flasche','Rauchbombe':'rauchbombe','Blendpulver':'blendpulver','Rumflasche':'rumflasche','Enterhaken':'enterhaken','Kraftsteigernder Trank':'krafttrank','Schlagring':'schlagring','Jagdfalle':'*jagdfalle',
 // Kein eigener Gegenstand: Magier- und Holzstab sind der Lehrlingsstab, das Einhandschwert das Kurzschwert, der Ritualdolch der Dolch.
 'Magierstab':'stab','Holzstab':'stab','Einhandschwert':'kurzschwert','Ritualdolch':'dolch'};
const id=x=>{if(x===undefined)return null;if(x===null||!(x in ID)&&/^[a-z_0-9]+$/.test(x))return x;A.ok(x in ID,'unbekannte Bezeichnung '+x);return ID[x]};
const zus=L=>{const o={};for(const [k,w] of L)o[k]=(o[k]||0)+w;return o};
let n=0;const gl=(a,b,t)=>{A.deepEqual(a,b,t);n++};
A.equal(Object.keys(F).length,31);
// A
for(const f of lies('a').families){const q=F[f.id];gl(q.n,f.name,f.id);gl(q.st,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.id+' Attribute');gl([q.hp,q.mana,q.mv,q.min],[f.hp,f.mana,f.move,f.minLevel??1],f.id+' Grundwerte');
 // „Verstärkte Kleidung“ des Duellanten ist der vorhandene Gambeson (Übergabe #454).
 gl(zus(q.r),zus(f.armor.map(a=>[f.id==='NPC-012'&&a.itemId===null?'gambeson':a.itemId,a.weight])),f.id+' Rüstung');
 const sch=f.conditionalGear.find(g=>g.itemId==='holzschild');gl(q.sch,sch?sch.chancePct:0,f.id+' Schild');
 const kram=f.conditionalGear.filter(g=>g.itemId!=='holzschild'&&!['Stadtschlüssel','Parierdolch'].includes(g.label)&&g.itemId!=='pistole').map(g=>[g.itemId??id(g.label),g.chancePct]);gl(q.kram,kram,f.id+' Mitgeführtes');
 const par=f.conditionalGear.find(g=>g.label==='Parierdolch');if(par)gl(q.parier,par.chancePct);const pi=f.conditionalGear.find(g=>g.itemId==='pistole');if(pi)gl(q.zweitpistole,pi.chancePct);
 if(f.specialAmmo)gl(q.spezial,[f.specialAmmo.chancePct,...f.specialAmmo.countRange],f.id+' Spezialmunition');
 gl(q.v.map(v=>[f.id+'-'+v.k,v.n]),f.variants.map(v=>[v.id,v.name]),f.id+' Varianten');
 for(const [i,v] of f.variants.entries()){gl(q.v[i].w.map(w=>[w[0],w[1],w[2]??null]),v.weapons.map(w=>[w.primaryItemId??id(w.label),w.weight,w.offhandItemId??(/^(zwei|Zwei)/.test(w.label)&&w.hands===2&&['dolch','streitaxt'].includes(w.primaryItemId)?w.primaryItemId:null)]),v.id+' Waffen')}
 gl(q.v.flatMap(v=>v.w).reduce((a,w)=>a+w[1],0),100,f.id+' Summe')}
// B
for(const f of lies('b').families){const q=F[f.id];gl(q.n,f.name,f.id);gl(q.st,f.stats,f.id+' Attribute');gl([q.hp,q.mana,q.mv,q.min],[f.lp,f.mana,f.move,f.minLevel],f.id+' Grundwerte');gl(zus(q.r),zus(f.armor.map(a=>[a.id,a.weight])),f.id+' Rüstung');
 gl(zus(q.res),zus(f.reserve.map(r=>[r.id??(r.pending?id(r.pending):null),r.weight])),f.id+' Zweitwaffe');
 gl(q.kram.filter(k=>k[0]!=='*hextech'),f.gear.filter(g=>g.id!=='pistole').map(g=>[g.id??id(g.pending),g.chance]),f.id+' Mitgeführtes');
 if(f.ammo&&f.id!=='NPC-016')gl(q.spezial,[f.ammo.specialChance,...f.ammo.range],f.id+' Spezialmunition');if(f.id==='NPC-016'){gl(q.kugeln,f.ammo.range);gl(q.kram.find(k=>k[0]==='*hextech')[1],f.hextech.chance);gl(q.zweitpistole,10);gl(q.v.map(v=>v.kugel),f.variants.map(v=>v.ammoId))}
 if(f.id==='NPC-015'){gl(q.pfeile,f.ammo.types.map(t=>[t.id,t.weight]));gl(q.v.map(v=>v.tier),f.variants.map(v=>v.companionChance))}
 if(f.id==='NPC-017'){gl(q.fallen,f.traps.range);gl(Object.values(q.fw),f.traps.types.map(t=>t.weight))}
 gl(q.v.map(v=>[v.k,v.n]),f.variants.map(v=>[v.id,v.name]),f.id+' Varianten');
 for(const [i,v] of f.variants.entries()){gl(q.v[i].w.map(w=>[w[0],w[1]]),v.primary.map(w=>[w.id??id(w.pending),w.weight]),v.id+' Waffen');if(v.stock)gl(q.v[i].vorrat,v.stock)}
 gl(q.v.flatMap(v=>v.w).reduce((a,w)=>a+w[1],0),100,f.id+' Summe')}
// C
for(const f of lies('c').families){const q=F[f.id];gl(q.n,f.name,f.id);gl(q.st,['STR','GES','KON','INT','WEI','CHA'].map(k=>f.attributes[k]),f.id+' Attribute');gl([q.hp,q.mana,q.mv],[f.hp,f.mana,f.move],f.id+' Grundwerte');
 gl(q.v.filter(v=>v.g).map(v=>[f.id+'-'+v.k,v.n,v.g]),f.variants.map(v=>[v.id,v.name,v.weight]),f.id+' Varianten');gl(q.v.reduce((a,v)=>a+v.g,0),100,f.id+' Summe');
 if(f.weaponPlan)gl(zus(q.waffen),zus(f.weaponPlan.map(w=>[w.unarmed?null:w.id??id(w.pending),w.weight])),f.id+' Waffen');gl(q.waffen.reduce((a,w)=>a+w[1],0),100);
 if(f.independentItemPct)gl(Object.fromEntries(q.kram.filter(k=>/trank$/.test(k[0]))),f.independentItemPct,f.id+' Tränke')}
const inq=F['NPC-028'].v.find(v=>v.k==='INQUISITOR');gl([inq.str,inq.waffen,inq.ketzer],[14,[['langschwert',100]],2],'Inquisitor');
const barde=lies('f'),bard=F[barde.id];
gl(bard.v,barde.variants,'Bardenvarianten');gl(bard.st,barde.stats,'Attribute');
gl([bard.hp,bard.mana,bard.mv],[barde.hp,barde.mana,barde.move],'Grundwerte Barde');
gl(bard.v.reduce((s,v)=>s+v.g,0),100,'Gewichte Barde');
console.log('npc-familien: 31 Familien, '+Object.values(F).reduce((a,f)=>a+f.v.length,0)+' Varianten, '+n+' Vergleiche mit den Entwürfen');
