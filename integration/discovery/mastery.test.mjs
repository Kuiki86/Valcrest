import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planMasteryMigration,planMasteryRelease,verifyMasteryReceipt} from './mastery.mjs';
function cases({planMasteryMigration,planMasteryRelease,verifyMasteryReceipt},a){
 const source={ownerId:"P1",discoveryId:"D1",profileId:"exp1",discoveryRevision:4,lineageId:"line1",rank:4,progress:{scaleId:"xp-v1",xp:81}};
 const official={id:"F1",digest:"hash1",catalogRevision:"r1",status:"implemented",maxRank:3};
 const mapping={confirmed:true,decisionId:"dec1",ownerId:"P1",discoveryId:"D1",profileId:"exp1",discoveryRevision:4,lineageId:"line1",effectId:"F1",officialDigest:"hash1",catalogRevision:"r1",kind:"same-scale",compatibleRank:3};
 const context={actorId:"P1",requestId:"req1",saveRevision:7,epoch:1,inCombat:false,activeEffects:false};
 const input={source,official,mapping,context,currentRank:0};
 const migrate=(over={})=>planMasteryMigration({...input,...over});
 const reserve=migrate().reserve;
 const target={...official,maxRank:4,digest:"hash2",catalogRevision:"r2"};
 const mapped={...mapping,decisionId:"dec2",officialDigest:"hash2",catalogRevision:"r2",compatibleRank:4};
 const releaseInput={reserve,official:target,mapping:mapped,currentRank:3,context:{...context,requestId:"req2",saveRevision:8}};
 const release=(over={})=>planMasteryRelease({...releaseInput,...over});
 const receipt=p=>({committed:true,kind:p.kind,requestId:p.requestId,epoch:p.epoch,expectedRevision:p.expectedRevision,revision:p.expectedRevision+1,ownerId:p.reserve.ownerId,effectId:p.reserve.officialEffectId,rank:p.targetRank,rewardsGranted:false,extraXpGranted:false,reserve:JSON.parse(JSON.stringify(p.reserve))});
 return [
 ["IV migrates to III",()=>a.equal(migrate().targetRank,3)],
 ["one reserve rank",()=>a.equal(reserve.remainingRanks,1)],
 ["original rank preserved",()=>a.equal(reserve.sourceRank,4)],
 ["actual recorded XP preserved",()=>a.equal(reserve.sourceProgress.xp,81)],
 ["no fabricated XP",()=>a.equal(migrate({source:{...source,progress:undefined}}).reserve.sourceProgress,null)],
 ["no duplicate ranks",()=>a.equal(migrate({currentRank:2}).targetRank,3)],
 ["same-scale cap exact",()=>a.equal(migrate({mapping:{...mapping,compatibleRank:2}}).status,"blocked")],
 ["mechanics change requires mapping",()=>a.equal(migrate({mapping:{...mapping,kind:"reviewed-change",compatibleRank:2}}).targetRank,2)],
 ["zero compatible rank review",()=>a.equal(migrate({mapping:{...mapping,kind:"reviewed-change",compatibleRank:0}}).status,"review-required")],
 ["existing higher rank preserved",()=>a.equal(migrate({currentRank:3,mapping:{...mapping,kind:"reviewed-change",compatibleRank:2}}).targetRank,3)],
 ["foreign owner blocked",()=>a.equal(migrate({context:{...context,actorId:"P2"}}).status,"blocked")],
 ["wrong profile blocked",()=>a.equal(migrate({mapping:{...mapping,profileId:"other"}}).status,"blocked")],
 ["stale digest blocked",()=>a.equal(migrate({mapping:{...mapping,officialDigest:"old"}}).status,"blocked")],
 ["stale catalog blocked",()=>a.equal(migrate({mapping:{...mapping,catalogRevision:"old"}}).status,"blocked")],
 ["wrong lineage blocked",()=>a.equal(migrate({mapping:{...mapping,lineageId:"other"}}).status,"blocked")],
 ["unconfirmed mapping blocked",()=>a.equal(migrate({mapping:{...mapping,confirmed:false}}).status,"blocked")],
 ["prototype rejected",()=>a.throws(()=>migrate({official:{...official,status:"prototype"}}))],
 ["combat blocked",()=>a.equal(migrate({context:{...context,inCombat:true}}).status,"blocked")],
 ["active effect blocked",()=>a.equal(migrate({context:{...context,activeEffects:true}}).status,"blocked")],
 ["extension restores IV",()=>a.equal(release().targetRank,4)],
 ["reserve consumed once",()=>a.equal(release().reserve.remainingRanks,0)],
 ["reserve history retained",()=>a.equal(release().reserve.sourceRank,4)],
 ["release revision increments",()=>a.equal(release().reserve.revision,1)],
 ["release does not mutate reserve",()=>a.equal(reserve.remainingRanks,1)],
 ["replayed fully credited no change",()=>a.equal(release({reserve:release().reserve,currentRank:4}).status,"no-change")],
 ["no new release no change",()=>a.equal(release({official,mapping}).status,"no-change")],
 ["no new approval no change",()=>a.equal(release({mapping:{...mapped,decisionId:"dec1"}}).status,"no-change")],
 ["unrelated ability blocked",()=>a.equal(release({official:{...target,id:"F2"},mapping:{...mapped,effectId:"F2"}}).status,"blocked")],
 ["rank independently reached no increase",()=>a.equal(release({currentRank:4}).targetRank,4)],
 ["rank regression requires review",()=>a.equal(release({currentRank:2}).status,"review-required")],
 ["cap extension cannot exceed original",()=>a.equal(release({official:{...target,maxRank:5}}).targetRank,4)],
 ["tampered reserve rejected",()=>a.throws(()=>release({reserve:{...reserve,remainingRanks:9}}))],
 ["migration receipt exact",()=>a.equal(verifyMasteryReceipt(migrate(),receipt(migrate())),true)],
 ["release receipt exact",()=>a.equal(verifyMasteryReceipt(release(),receipt(release())),true)],
 ["wrong rank receipt blocked",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),rank:4}),false)],
 ["missing reserve receipt blocked",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),reserve:null}),false)],
 ["tampered XP receipt blocked",()=>{const p=migrate(),r=receipt(p);r.reserve.sourceProgress.xp++;a.equal(verifyMasteryReceipt(p,r),false)}],
 ["extra XP forbidden",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),extraXpGranted:true}),false)],
 ["reward forbidden",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),rewardsGranted:true}),false)],
 ["wrong epoch blocked",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),epoch:0}),false)],
 ["wrong revision blocked",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),revision:9}),false)],
 ["uncommitted blocked",()=>a.equal(verifyMasteryReceipt(migrate(),{...receipt(migrate()),committed:false}),false)]
 ];
}
for(const [name,fn] of cases({planMasteryMigration,planMasteryRelease,verifyMasteryReceipt},assert)) test(name,fn);
