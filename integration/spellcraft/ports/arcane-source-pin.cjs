'use strict';
// Decision 54/55: original models, lecture data and scripts remain pinned.
// The separately reviewed Nexus UI and MEC-009 extension have exact byte
// pins, not broad exclusions from the historical source check.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const base='integration/arcane-research/core/';
const models=['arcana','mechanica','labs','scene-data','core-reference.js','curriculum.js'].map(p=>base+p);
const nexusUI=Object.freeze({
 'index.html':'a4d274f05d67b2a9618ff3ef5afd45389717e4ceca5fa758f7d4e607d76e130f',
 'nexus2/presenter.js':'849c6a41f9dfdb8fcdfd6915a18d96ed26ba8d9fda700f0e465206f5e7e05020',
 'nexus2/placement.js':'25516b358fac915891a5d498b2b6da5aad954c4f279f6f4e7ab78b00c41c5014'
});
// Explicit owner-requested MEC-009 extension. Original files outside this
// exact list remain byte checked against the historical source commit.
const dynamicsUI=Object.freeze({
  "mechanica/dynamics.js": "767566391a5edaf8ba05bf31baaee4c8de00a4ffaeda80e51f7edce05e04edc2",
  "mechanica/model.js": "fb1dbe24920b33de0579570e9b3fc8bf9c74a12d0824881da7cdbfeadb565cb1",
  "mechanica/presenter.js": "f17d5502e1af55748bfbaca72a69a79d0d7ffca0a451bc2d751595109eb14d8b",
  "mechanica/lessons.js": "f6b32edb150680862703b05ca8e8d9041831342c8adcd9cec9db1a2d867347b3",
  "mechanica/lectures.js": "6a757e34906785f071f0dd980724263e77706ed39f089a476f850447e49a36e1",
  "presenter.js": "45f1de8347071b515a4280a68eb3eba1dafc11e02726ce00d7b2efe2d6b1a280"
});
const dynamicsNexus=Object.freeze({
  "nexus2/catalog.js": "89d6cad44d8b2f5003f7977b918843f7bdecac0cbc7baa2c4bcfe52d05703f36",
  "nexus2/model.js": "173e3df22ec9e87231c5f33a0630935c2897a63bd073e3acff6ae91ff2a42367",
  "nexus2/assets.js": "665edb4a6d5b4822627fb62cf65fd9b570aee31c7cabd7c7785e92601916a6ca",
  "nexus2/presenter.js": "9e929e0e94d405f2e5b8f08176a3b775dafd051a385732bb8581c4cfec9366e9"
});
// Owner-approved four contextual signal aspects, plus deterministic repair of
// otherwise invalid legacy branch seeds. The entire revision is pinned as a
// unit: matching the presenter never permits arbitrary catalogue or model bytes.
const signalNexus=Object.freeze({
 ...dynamicsNexus,
 'nexus2/catalog.js':'7b7a01e9e6e2507dad6ad9671a63d1d3c878c94e3a59f72dd92c9f023b41e82c',
 'nexus2/model.js':'5fd0ac611c246ded9733782cf03ea9cdc065a205ec5c338ef0bc7a99a9b74086',
 'nexus2/presenter.js':'1a360eb88953a0c64e86052e86632860ff6b7f82e36c508730578189c0727fe4'
});
const tierIVNexus=Object.freeze({...signalNexus,'nexus2/model.js':'fb033d365a9d37b3ae234e3b468bcf38228d7de70944581bb99560223f815666','nexus2/presenter.js':'d00b4d0c107671394d5f57613a4ad3b8827b4092ebeb016d156ddca4ef436c0d'});
const bindingLabelNexus=Object.freeze({...tierIVNexus,'nexus2/presenter.js':'78b6e3ca1e5d59d4b1d6f4a0659ef70f4b8082558222ec9a4384af1c70a721c2'});
// Owner-approved fictional curse aspects and their corresponding glyph/UI revision.
const curseNexus=Object.freeze({...bindingLabelNexus,'nexus2/catalog.js':'80d625d819927d4513cb3a085450d1cb797aba91ce1f61d8d7158bcf7503cb27','nexus2/assets.js':'d201b03508fd07f63a2850ce67ceaf4518a9805f6971023b7554364e57ccbf81','nexus2/presenter.js':'7ca8b4d5fd4a95abbc9598791215e04da91ea85f1a02f5589f731d96e71015e4'});
const nativeEffectNexus=Object.freeze({...curseNexus,'nexus2/catalog.js':'12420a3510fcd58902114e0600d1a12d29cfb34d8b084f399d1897f37e16b7bd','nexus2/assets.js':'78d965ff6de114988b05318803896555f47130872e22f873a739c94cedc799d3','nexus2/presenter.js':'e3cd113626f016781e0607cc0f8cae20d4c1f47bd0296e4013c87bd7529d278f'});
// Explicit owner approval: research tier V (not spell rank V), native
// infection and manifestation contexts, their eight matching symbols.
const manifestationNexus=Object.freeze({...nativeEffectNexus,'nexus2/catalog.js':'f24c9519d9e0ec7e45711500ef2ae5ba594cde013523008cb518e13abc94ef50','nexus2/model.js':'9b37e813004fd398a2d5620e598d6a7a3c91dd46d0056fe2ff99dd8fb64db95c','nexus2/assets.js':'c0bfc64787cfc3c2bf49afea942c8f50726f996318913417e765437e37183c7d','nexus2/presenter.js':'f262a145cdf14cb5872ed5fa17c9dbb6958bc6579703e5f14c98c09dd91c27bb'});
// Owner-approved conditional impulse/kinetic-energy relation; old UI and model bytes stay pinned.
const dynamicsEnergyNexus=Object.freeze({...manifestationNexus,'nexus2/catalog.js':'dfb69d71326ad428506624af6ca460241663f4361287da52ccfb9ad13069561c'});
// Owner-approved native control and turn contexts with matching glyphs.
const controlTurnNexus=Object.freeze({...dynamicsEnergyNexus,'nexus2/catalog.js':'2404e2f90fe4cc7ebf35024d943281bf189520ee0be76dc69f0daf7c669522ba','nexus2/assets.js':'baf5d03e5cec1ddbb8ab3ff55e150ec8926a776204123c5700ec0acf182e5144','nexus2/presenter.js':'630400e10fba5165e454d67b0423a5d0da7a60fbcd4b149273ffaa5f2c49a15b'});
// Owner request 23.12.2026: full-page native stage. Only the presenter changed; catalogue, model and placement stay pinned.
const fullPageNexus=Object.freeze({...controlTurnNexus,'nexus2/presenter.js':'9506339b6ce34065d91af741b24d0c49ad6876b60d55f8340061726078f2df4b'});
const dynamicsHtml='b717aa5f088967e8d63405a8ad09a1b60c57572de318ac053a4a5c5dfd018be0';
function scriptsOf(html){
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 if(!scripts.length||scripts.some(s=>/^[a-z]+:|\.\./i.test(s)))throw Error('ARCANE_LAB_SCRIPTS');
 return scripts;
}
function approvedPaths(root){
 const html=fs.readFileSync(path.join(root,base,'index.html'),'utf8');
 return [...models,base+'index.html',...scriptsOf(html).map(s=>base+s)];
}
function withoutNexusUI(html){
 return html.replace(/<style id="n2-gesture-style">[\s\S]*?<\/style>/,'').replace(/<section id="nexus2">[\s\S]*?<\/section>/,'<section id="nexus2"></section>').replace('<script src="nexus2/placement.js"></script>','');
}
function assertApproved(root,sourceCommit,targetCommit=null){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit??''))throw Error('ARCANE_SOURCE_COMMIT_REQUIRED');
 const pinnedHtml=execFileSync('git',['show',sourceCommit+':'+base+'index.html'],{cwd:root,encoding:'utf8'});
 if(targetCommit!==null&&!/^[a-f0-9]{40}$/.test(targetCommit))throw Error('ARCANE_TARGET_COMMIT_REQUIRED');
 const readCurrent=file=>targetCommit?execFileSync('git',['show',targetCommit+':'+base+file],{cwd:root,encoding:'utf8'}):fs.readFileSync(path.join(root,base,file),'utf8');
 const currentHtml=readCurrent('index.html');
 const pinnedScripts=scriptsOf(pinnedHtml);
 const check=paths=>execFileSync('git',['diff','--exit-code',sourceCommit,...(targetCommit?[targetCommit]:[]),'--',...paths],{cwd:root,stdio:'pipe'});
 if(currentHtml===pinnedHtml){check([...models,base+'index.html',...pinnedScripts.map(s=>base+s)]);return;}
 // Only the precise Nexus UI bytes reviewed in #267 and the #264 native host mount are accepted. Old lesson
 // paths and model code still use the original git pin, not the new UI pin.
 const dynamicsScript='<script src="mechanica/dynamics.js"></script>\n';
 const extended=currentHtml.includes(dynamicsScript);
 const normalized=extended?currentHtml.replace(dynamicsScript,''):currentHtml;
 if(withoutNexusUI(normalized)!==withoutNexusUI(pinnedHtml))throw Error('ARCANE_NON_NEXUS_ENTRY_CHANGED');
 const expectedScripts=pinnedScripts.flatMap(s=>s==='nexus2/presenter.js'?['nexus2/placement.js',s]:extended&&s==='mechanica/model.js'?['mechanica/dynamics.js',s]:[s]);
 if(JSON.stringify(scriptsOf(currentHtml))!==JSON.stringify(expectedScripts))throw Error('ARCANE_NEXUS_UI_SCRIPT_LIST');
 const presenterHash=createHash('sha256').update(readCurrent('nexus2/presenter.js')).digest('hex');
 const catalogHash=createHash('sha256').update(readCurrent('nexus2/catalog.js')).digest('hex');
 const contextExtension=[fullPageNexus,controlTurnNexus,dynamicsEnergyNexus,manifestationNexus,nativeEffectNexus,curseNexus,bindingLabelNexus,tierIVNexus,signalNexus,dynamicsNexus].find(pins=>pins['nexus2/presenter.js']===presenterHash&&pins['nexus2/catalog.js']===catalogHash)??null;
 for(const [file,expected] of Object.entries(nexusUI)){
  const actual=createHash('sha256').update(readCurrent(file)).digest('hex');
  if(actual!==(extended&&file==='index.html'?dynamicsHtml:contextExtension&&file==='nexus2/presenter.js'?contextExtension[file]:expected))throw Error('ARCANE_NEXUS_UI_PIN:'+file);
 }
 const changed=[...(extended?Object.entries(dynamicsUI):[]),...(contextExtension?Object.entries(contextExtension):[])];
 for(const [file,expected] of changed){
  const actual=createHash('sha256').update(readCurrent(file)).digest('hex');
  if(actual!==expected)throw Error('ARCANE_DYNAMICS_PIN:'+file);
 }
 check([...models,...pinnedScripts.filter(s=>s!=='nexus2/presenter.js').map(s=>base+s),...changed.map(([file])=>':(exclude)'+base+file)]);
}
const assertApprovedSource=(root,sourceCommit)=>assertApproved(root,sourceCommit);
const assertApprovedTree=(root,sourceCommit,targetCommit)=>assertApproved(root,sourceCommit,targetCommit);
module.exports={approvedPaths,assertApprovedSource,assertApprovedTree};
