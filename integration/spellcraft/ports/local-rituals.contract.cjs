'use strict';
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),h=require(path.join(root,'tests/helpers/host.cjs'));
const {createLocalRituals}=require('./local-rituals'),c=require('./catalog'),t=require('../valcrest_spellcraft_work/treatment_engine');
const scope={ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3},cp=structuredClone;
function fixture(){
 const g=h.load(['newGame','persistInit','spellcraftNativeWorkshopPorts','advMin']);
 g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
 const s=g.S();s.combat=null;s.min=720;s.hero.disease=3;s.hero.disCase=1;s.hero.mana=100;s.hero.mats.kraeuter=8;
 s.spellcraft={revision:0,experimental:{trial:{...scope,rank:2,catalogRevision:c.revision,allowedModes:['world']}}};
 const profile=c.spellSnapshot().entries.find(e=>e.id===t.HEAL).draft.profile;
 const actor={mana:100,herbs:8,living:true,learnedFusions:[],progress:{coreMastery:{heiligeslicht:5,natur_heilung:5},fusionMastery:{},characterLevel:20},harmony:50};
 const initial={mode:'world',revision:0,minute:s.day*1440+s.min,actors:{hero:actor},conditions:{'disease-1':{id:'disease-1',targetId:'hero',kind:'disease',original:3,remaining:3}},curses:{},rituals:{},receipts:{},cooldowns:{},events:[]};
 const hostCheck={authorized:true,touch:true,accessible:true,concentration:true,diagnosed:true,roll:20,skillBonus:0,success:true};
 const ports=g.spellcraftNativeWorkshopPorts();
 let authorized=true;
 const mk=(patch={})=>createLocalRituals({game:ports.game,openIsolated:ports.openIsolated,authenticate:async id=>id,
  resolve:async(base,q,stamp)=>{const world=cp(base.spellcraft.treatmentWorld??initial);world.minute=base.day*1440+base.min;world.actors.hero.mana=base.hero.mana;world.actors.hero.herbs=base.hero.mats.kraeuter??0;
   return {verified:true,stamp,world,hostCheck,binding:{actorId:'hero',effectId:t.HEAL,rank:2,mastery:2,catalogRevision:c.revision,profile,discoveryId:scope.discoveryId,profileId:scope.profileId,discoveryRevision:scope.discoveryRevision}};},
  authorizeBegin:async()=>({allowed:authorized,experimental:true,profileId:scope.profileId}),...patch});
 const q=(kind,id,extra={})=>({kind,requestId:id,discoveryId:'trial',expectedRunId:s.persist.run_id,expectedRevision:s.persist.revision,...(kind==='begin'?{instanceId:'disease-1'}:{ritualId:'start'}),...extra});
 return {g,s,mk,q,setAuthorized:v=>{authorized=v;}};
}
test('native ritual start pays original cost once; finish uses elapsed native time and existing disease severity',async()=>{
 const f=fixture(),{s,g,mk,q}=f,start=q('begin','start'),before=cp(s);
 f.setAuthorized(false);await A.rejects(mk().transact('hero',start),/DISCOVERY_DENIED/);A.deepEqual(s,before);f.setAuthorized(true);
 const a=await mk().transact('hero',start),w=s.spellcraft.treatmentWorld;
 A.equal(a.receipt.state,'running');A.equal(s.hero.mats.kraeuter,6);A.equal(s.hero.mana,100-w.receipts['ritual-begin:start'].manaSpent);
 A.equal((await mk().transact('hero',start)).replayed,true);A.equal(s.persist.ledger.length,1);
 await A.rejects(mk().transact('hero',q('finish','early')),/RITUAL_NOT_READY/);
 g.advMin(45);
 const end=q('finish','finish1'),r=await mk().transact('hero',end);
 A.equal(r.receipt.state,'success');A.equal(s.hero.disease,1);A.equal(s.hero.disCase,1);A.equal(s.hero.mats.kraeuter,6);
 A.equal((await mk().transact('hero',end)).replayed,true);A.equal(s.persist.ledger.length,2);
});
test('native ritual interrupt preserves cost and blocks other owner, target swap and stale request',async()=>{
 const f=fixture(),{s,mk,q}=f,before=cp(s);
 await A.rejects(mk().transact('foreign',q('begin','start')),/NATIVE_RITUAL_OWNER/);
 await A.rejects(mk().transact('hero',q('begin','start',{instanceId:'other'})),/NATIVE_RITUAL_TARGET_UNQUALIFIED/);A.deepEqual(s,before);
 await mk().transact('hero',q('begin','start'));
 const paid=s.hero.mana,herbs=s.hero.mats.kraeuter;
 await A.rejects(mk().transact('hero',q('interrupt','stop',{ritualId:'foreign'})),/NATIVE_RITUAL_ORIGIN/);
 const r=await mk().transact('hero',q('interrupt','stop'));A.equal(r.receipt.state,'interrupted');A.equal(s.hero.mana,paid);A.equal(s.hero.mats.kraeuter,herbs);A.equal(s.hero.disease,3);
 A.equal(s.persist.ledger.length,2);
});
