'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const host=require('./helpers/host.cjs'),g=host.load(['C','H','startCombat','newGame','npcZug','npcAuftritt','npcTodesprobe','mkEnemy','npcHat','NPC_K','npcBardenTakt','npcHandZug','npcSchritt','npcTon','npcWeicht','npcHeldAbzug','npcGearValid','foeImg','itemPic','npcGearClaimVictory','npcSeelenschmerz','npcHandRufen','npcProfil:npcProfileCombatStats','npcGefallen']);
host.combat(g);
const d=require('../integration/npc-encounter/group-f/variants.json'),pics=require('../integration/npc-encounter/group-f/portrait-manifest.json');
A.equal(Object.keys(pics).length,20);
for(const [f,digest] of Object.entries(pics))A.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'..',f))).digest('hex'),digest);
const random=g.math.random;
function start(name){
 g.math.random=random;g.S().combat=null;g.H().hp=150;g.H().hc={};g.H().cu=100;
 // Until the hero moves first: otherwise the bard may already have acted and paid mana before the test begins.
 do{g.S().combat=null;g.H().hp=150;g.H().hc={};g.H().cu=100;g.startCombat([{name,level:1,tier:'normal'}],null,{npc:true})}while(g.C().round>1);
 const c=g.C(),e=c.en[0];c.g.h=[2,2];e.x=3;e.y=2;c.g.t={};delete c.g.combat2;delete c.g.z;
 A.equal(e.familyId,'NPC-031');A.equal(e.ac,2);A.equal(e.hp,15);A.equal(e.npcProfile.mana,20);
 Object.assign(e.npcZ,{romantisch:true,diebisch:false});return [c,e];
}
for(const v of d.variants){
 const [c,e]=start(v.n);A.equal(e.npcProfile.variante,v.k);A.ok(g.npcGearValid(e.npcGear));A.ok(g.npcProfil(e));
 for(const k of ['lederwams',v.waffen[0][0],v.extra[0][0]])A.ok(g.npcHat(e,k));
 for(const slot of ['m1','m2','w1','w2']){e.npcZ.portrait=slot;A.ok(pics[g.foeImg(e)])}
 A.ok(pics[g.itemPic(v.extra[0][0])]);A.equal(g.npcZug(c,e,true),false);A.equal(e.npcProfile.mana,20);
}
const friend=c=>{const x={id:'freund',x:3,y:3,hp:3,max:30,name:'Freund',cond:{},shield:0};c.en.push(x);return x};
{
 const [c,e]=start('Minnesänger'),a=friend(c);a.cond.feared=1;
 A.ok(g.npcZug(c,e,false));A.ok(!a.cond.feared);c.round++;
 A.ok(g.npcZug(c,e,false));A.equal(a.shield,2);
 for(let i=0;i<3;i++){c.round++;g.npcBardenTakt(c)}
 A.equal(a.shield,6);A.equal(e.npcProfile.mana,12);A.ok(!e.npcZ.melodie);
 g.npcZug(c,e,false);e.scSilent=++c.round;g.npcBardenTakt(c);A.ok(!e.npcZ.lied);A.equal(a.shield,8);
}
{
 const [c,e]=start('Kriegstrommler'),a=friend(c);A.ok(g.npcZug(c,e,false));A.equal(a.marschBis,c.round+1);
 c.en.push({id:'tot',hp:0});g.npcBardenTakt(c);A.equal(a.taktBis,c.round+1);
 c.round++;g.npcBardenTakt(c);A.equal(a.taktBis,c.round);
 const ini=c.rc11Initiative.own;A.ok(g.npcZug(c,e,false));A.equal(c.rc11Initiative.own,ini-1);A.equal(e.npcProfile.mana,9);
}
{
 const [c,e]=start('Klagensänger');g.math.random=()=>.01;
 A.ok(g.npcZug(c,e,false));A.equal(g.H().hc.feared,2);A.equal(g.npcSeelenschmerz(e),1.2);
 c.round++;A.ok(g.npcZug(c,e,false));A.equal(e.npcProfile.mana,11);A.equal(e.npcZ.melodie,2);
}
{
 const [c,e]=start('Narr');g.math.random=()=>.19;A.ok(g.npcWeicht(e));A.equal(e.veil.type,'illusion');
 g.math.random=()=>.2;A.ok(!g.npcWeicht(e));A.ok(g.npcZug(c,e,false));A.equal(g.npcHeldAbzug(),2);
 c.round+=2;A.equal(g.npcHeldAbzug(),0);
}
{
 const [c,e]=start('Barde');A.equal(g.npcHandRufen(c,e),false);e.npcZ.diebisch=true;e.x=5;
 A.ok(g.npcZug(c,e,false));A.equal(e.npcProfile.mana,15);
 g.S().combat=JSON.parse(JSON.stringify(c));const saved=g.C(),[b,s]=saved.en;
 A.equal(s.npcHerr,b.id);A.ok(s.npcHand006);g.math.random=()=>0;
 // The hand must come up to the hero before it can steal (author 30.12.2026): not in the round it appears, not from where it was put, not by its master from afar.
 const [hx,hy]=saved.g.h;s.x=hx+1;s.y=hy;g.npcHandZug(saved,s,false);A.equal(g.H().cu,100);
 A.notEqual(g.NPC_K.taschendiebstahl.tu(saved,b,b.npcZ),'zug');A.equal(g.H().cu,100);
 saved.round++;s.x=hx+1;s.y=hy;g.npcHandZug(saved,s,false);A.equal(g.H().cu,100);A.ok(s.hp>0);
 saved.round++;g.npcHandZug(saved,s,false);A.equal(g.H().cu,90);A.equal(b.npcZ.beute,10);A.equal(s.hp,0);
 g.npcGefallen(saved,b);A.equal(g.H().cu,100);
}
{
 const [c,e]=start('Narr');e.hp=0;g.math.random=()=>.34;
 A.equal(g.npcGearClaimVictory(c).items.length,1);A.equal(g.npcGearClaimVictory(c).items.length,0);
}
console.log('PASS NPC-031 · 4 variants, 20 assets, songs, effects, hand, save, loot');
{
 const t=host.load(['C','H','startCombat','newGame','tascheMitHand','spellcraftStoryCast']);host.combat(t);
 const s=t.S();s.combat=null;s.spellcraft={personal:{D:{family:'construct',effectId:'006',rank:1,name:'Ätherische Hand'}}};
 t.H().mana=20;t.H().origin='knappe';t.spellcraftStoryCast('D');A.ok(!t.tascheMitHand());
 t.H().origin='gosse';A.ok(!t.tascheMitHand());t.spellcraftStoryCast('D');A.ok(t.tascheMitHand());A.equal(t.H().mana,10);
 s.min=(s.min??0)+5;A.ok(!t.tascheMitHand());
}
{
 const [c]=start('Barde'),counts={};
 for(let i=0;i<100;i++){
  const e=g.mkEnemy({name:'Barde',tier:'normal',level:1});g.math.random=()=>{g.math.random=random;return(i+.5)/100};
  A.ok(g.npcAuftritt(e));const k=e.npcProfile.variante;counts[k]=(counts[k]||0)+1;
 }
 A.deepEqual(counts,{MINNESAENGER:35,KRIEGSTROMMLER:30,KLAGENSAENGER:20,NARR:15});
 for(const k of ['DOLCH','KURZ','WURF','UNBEWAFFNET']){
  g.math.random=random;
  const e=g.mkEnemy({name:'Dieb',tier:'normal',level:1});A.ok(g.npcAuftritt(e,{fam:'NPC-003',var:k}));
  c.en=[e];e.x=5;e.y=2;A.equal(e.npcProfile.mana,0);
  if(k==='KURZ'){A.equal(e.npcZ.handReserve,undefined);A.equal(g.npcHandRufen(c,e),false);continue}
  A.equal(e.npcZ.handReserve,5);e.scSilent=c.round;A.equal(g.npcHandRufen(c,e),false);delete e.scSilent;
  A.equal(e.npcZ.handReserve,5);A.ok(g.npcZug(c,e,false));A.equal(e.npcZ.handReserve,0);A.equal(e.npcProfile.mana,0);
  A.equal(c.en[1].hp,15);A.equal(g.npcHandRufen(c,JSON.parse(JSON.stringify(e))),false);
  e.hp=0;g.npcTodesprobe(c);A.equal(c.en[1].hp,0);
 }
}
console.log('PASS 100 rolls, 3 thieves with single-use hand reserve, 1 excluded');
