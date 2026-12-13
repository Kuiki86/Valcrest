import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildInventorum} from './inventorum.mjs';
function cases({buildInventorum},a){
 const d={id:"D",ownerId:"P1",revision:1,catalogRevision:"r1",stage:"review_ready",draft:{title:"Hydroklinge",kind:"fusion",primarySchoolId:"water",schoolKind:"magic"},assessment:{score:90,discoveryRevision:1,catalogRevision:"r1"}};
 const registry={sourceRevision:"r1",resolveSchool:()=>({assetId:"water.icon"})};
 const permission={discoveryId:"D",ownerId:"P1",allowed:true,discoveryRevision:1,catalogRevision:"r1"};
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
 ["private owner not returned",()=>a.equal(Object.hasOwn(build()[0],"ownerId"),false)]
 ];
}
for(const [name,fn] of cases({buildInventorum},assert)) test(name,fn);
