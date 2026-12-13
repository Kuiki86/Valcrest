import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildInventorum} from './inventorum.mjs';
function cases({buildInventorum},a){
 const d={id:"D",ownerId:"P1",revision:1,catalogRevision:"r1",stage:"review_ready",draft:{title:"Hydroklinge",kind:"fusion",primarySchoolId:"water",schoolKind:"magic"},assessment:{score:90,discoveryRevision:1,catalogRevision:"r1"}};
 const registry={sourceRevision:"r1",resolveSchool:()=>({assetId:"water.icon"})};
 const permission={discoveryId:"D",ownerId:"P1",allowed:true,discoveryRevision:1,catalogRevision:"r1"};
 const integrated={...d,stage:"integrated",integrationReceipt:{effectId:"F1",catalogRevision:"r1"},integrationApproval:{experimentalRevision:1,profileId:"exp1"}};
 const reserve={ownerId:"P1",discoveryId:"D",officialEffectId:"F1",discoveryRevision:1,profileId:"exp1",sourceRank:4,creditedRank:3,remainingRanks:1,revision:0,sourceProgress:{scaleId:"xp1",xp:81}};
 const show=(m=reserve)=>build({discoveries:[integrated],masteryReserves:[m]})[0].masteryReserve;
 const build=(extra={})=>buildInventorum({actorId:"P1",discoveries:[d],registry,personalPermissions:[permission],...extra});
 return [
 ["personal entry",()=>a.equal(build().length,1)],
 ["school art",()=>a.equal(build()[0].assetId,"water.icon")],
 ["experimental label",()=>a.equal(build()[0].experimental,true)],
 ["not official",()=>a.equal(build()[0].official,false)],
 ["no foreign discovery",()=>a.equal(build({actorId:"P2"}).length,0)],
 ["no foreign permission",()=>a.equal(build({personalPermissions:[{...permission,ownerId:"P2"}]})[0].experimental,false)],
 ["no permission means no use label",()=>a.equal(build({personalPermissions:[]})[0].experimental,false)],
 ["stale revision no use label",()=>a.equal(build({discoveries:[{...d,revision:2}]})[0].experimental,false)],
 ["stale score hidden",()=>a.equal(build({discoveries:[{...d,revision:2}]})[0].score,null)],
 ["stale catalog hides score and use",()=>{const v=build({registry:{...registry,sourceRevision:"r2"}})[0];a.equal(v.score,null);a.equal(v.experimental,false);a.equal(v.stale,true)}],
 ["official distinct",()=>{const v=build({discoveries:[{...d,stage:"integrated"}]})[0];a.equal(v.official,true);a.equal(v.experimental,false)}],
 ["score is not research progress",()=>a.equal(Object.hasOwn(build()[0],"researchProgress"),false)],
 ["private owner not returned",()=>a.equal(Object.hasOwn(build()[0],"ownerId"),false)],
 ["rejected discovery cannot show permission",()=>a.equal(build({discoveries:[{...d,stage:"rejected"}]})[0].experimental,false)],
 ["candidate cannot show permission",()=>a.equal(build({discoveries:[{...d,stage:"candidate"}]})[0].experimental,false)],
 ["official artwork replaces school fallback",()=>{const v=build({discoveries:[{...d,stage:"integrated",integrationReceipt:{effectId:"official1",catalogRevision:"r1"}}],officialAssets:[{effectId:"official1",catalogRevision:"r1",assetId:"official.art"}]})[0];a.equal(v.assetId,"official.art");a.equal(v.officialEffectId,"official1")}],
 ["stale official artwork ignored",()=>a.equal(build({discoveries:[{...d,stage:"integrated",integrationReceipt:{effectId:"official1",catalogRevision:"r1"}}],officialAssets:[{effectId:"official1",catalogRevision:"old",assetId:"old.art"}]})[0].assetId,"water.icon")],
 ["private reserve visible",()=>a.equal(show().remainingRanks,1)],
 ["original rank shown",()=>a.equal(show().sourceRank,4)],
 ["recorded progress marker",()=>a.equal(show().hasRecordedProgress,true)],
 ["foreign reserve hidden",()=>a.equal(show({...reserve,ownerId:"P2"}),null)],
 ["foreign effect hidden",()=>a.equal(show({...reserve,officialEffectId:"F2"}),null)],
 ["wrong profile hidden",()=>a.equal(show({...reserve,profileId:"other"}),null)],
 ["invalid reserve hidden",()=>a.equal(show({...reserve,remainingRanks:9}),null)],
 ["consumed reserve reflected",()=>a.equal(show({...reserve,creditedRank:4,remainingRanks:0,revision:1}).remainingRanks,0)],
 ["non-integrated reserve hidden",()=>a.equal(build({masteryReserves:[reserve]})[0].masteryReserve,null)],
 ["integrated revision uses official catalog",()=>a.equal(build({discoveries:[{...d,stage:"integrated",catalogRevision:"old",integrationReceipt:{effectId:"official1",catalogRevision:"r1"}}]})[0].stale,false)]
 ];
}
for(const [name,fn] of cases({buildInventorum},assert)) test(name,fn);
