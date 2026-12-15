'use strict';
// ARC-015 diagnostic only. The original 3x3 teaching geometry is deliberately
// NOT made equivalent to the actual rank-dependent zone. No paid installation.
const cast=require('../valcrest_spellcraft_work/cast_engine');
const journal=require('../valcrest_spellcraft_work/combat_chronicle');
const zones=require('../valcrest_spellcraft_work/nullzone_engine');
const {ok,int}=require('../valcrest_spellcraft_work/modular_transaction');
const pt=(x,y=2)=>({x,y,z:0});
function measure(spec,answer){
 ok(spec?.taskId==='ARC-015'&&spec.practice===false&&int(answer?.center,0,7)&&int(answer?.tier,1,5),'PRACTICAL_ZONE_INPUT');
 const a={hp:20,maxHp:20,mana:40,actions:10,position:pt(answer.center),progress:{coreMastery:{'004':5,arkanschild:5},characterLevel:20},learnedFusions:[],harmony:50};
 const s=journal.start({mode:'combat',revision:0,arena:{width:8,height:5,blocked:[],protected:[],nullzone:[]},actors:{instrument:a},effects:{},receipts:{},outbox:[]},'arc015-review');
 const r=cast.cast(s,{id:'zone',expectedRevision:0,actorId:'instrument',spellId:'004',rank:answer.tier,stationary:answer.tier>=3});
 ok(r.ok,'PRACTICAL_ZONE_CAST:'+r.code);
 const active=zones.cells(r.state),inside=x=>zones.contains(r.state,pt(x)),seal=inside(spec.seal.position),trap=inside(spec.trap.position),lamp=inside(spec.lamp);
 const replay=cast.cast(r.state,{id:'zone',expectedRevision:0,actorId:'instrument',spellId:'004',rank:answer.tier,stationary:answer.tier>=3});
 // The cast engine may deny a duplicate if dispatch differs, but may
 // never produce a second effect or spend a second charge.
 ok(replay.state.revision===r.state.revision,'PRACTICAL_ZONE_REPLAY');
 return {seal,trap,lamp,geometryPass:seal&&trap&&!lamp,cells:active,rank:answer.tier,authorizing:false,engine:'control_engine.cast/nullzone_engine.cells'};
}
module.exports={measure};
