import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRegistry} from './registry.mjs';
function runCases(assert) {
 const base={version:"0.1",sourceRevision:"fixture",complete:true,schools:[{id:"water",kind:"magic",assetId:"asset.water",mentorIds:["mentor.water"]},{id:"sword",kind:"combat",assetId:null,mentorIds:[]}],capabilities:[{id:"force",status:"implemented"},{id:"optics",status:"prototype"},{id:"new",status:"planned"}]};
 const cases=[
 ["school asset",()=>assert.equal(createRegistry(base).resolveSchool("water","magic").assetId,"asset.water")],
 ["mentor reuse",()=>assert.equal(createRegistry(base).resolveSchool("water","magic").mentorIds[0],"mentor.water")],
 ["wrong kind",()=>assert.equal(createRegistry(base).resolveSchool("water","combat").status,"wrong-school-kind")],
 ["missing school",()=>assert.equal(createRegistry(base).resolveSchool("unknown","magic").status,"unknown-school")],
 ["missing asset",()=>assert.equal(createRegistry(base).resolveSchool("sword","combat").status,"missing-asset")],
 ["incomplete catalog",()=>assert.equal(createRegistry({...base,complete:false}).resolveSchool("unknown","magic").status,"catalog-incomplete")],
 ["implemented capability",()=>assert.equal(createRegistry(base).checkCapabilities(["force"]).ready,true)],
 ["prototype not ready",()=>assert.equal(createRegistry(base).checkCapabilities(["optics"]).ready,false)],
 ["planned not ready",()=>assert.equal(createRegistry(base).checkCapabilities(["new"]).ready,false)],
 ["missing capability",()=>assert.equal(createRegistry(base).checkCapabilities(["absent"]).ready,false)],
 ["incomplete never ready",()=>assert.equal(createRegistry({...base,complete:false}).checkCapabilities(["force"]).ready,false)],
 ["snapshot copied",()=>{const copy=JSON.parse(JSON.stringify(base));const r=createRegistry(copy);copy.schools[0].assetId="changed";assert.equal(r.resolveSchool("water","magic").assetId,"asset.water");}],
 ["result copied",()=>{const r=createRegistry(base);r.resolveSchool("water","magic").mentorIds.push("fake");assert.equal(r.resolveSchool("water","magic").mentorIds.length,1);}],
 ["duplicate school rejected",()=>assert.throws(()=>createRegistry({...base,schools:[...base.schools,base.schools[0]]}))],
 ["duplicate capability rejected",()=>assert.throws(()=>createRegistry({...base,capabilities:[...base.capabilities,base.capabilities[0]]}))],
 ["invalid asset rejected",()=>assert.throws(()=>createRegistry({...base,schools:[{...base.schools[0],assetId:"https://bad"}]}))],
 ["unknown capability in incomplete catalog",()=>assert.equal(createRegistry({...base,complete:false}).capability("absent"),"unknown")],
 ["source revision preserved",()=>assert.equal(createRegistry(base).checkCapabilities(["force"]).sourceRevision,"fixture")],
 ["no input mutation",()=>{const before=JSON.stringify(base);createRegistry(base).resolveSchool("water","magic");assert.equal(JSON.stringify(base),before);}]
 ];return cases;
}
for(const [name,fn] of runCases(assert)) test(name,fn);
