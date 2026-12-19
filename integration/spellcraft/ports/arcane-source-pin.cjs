'use strict';
// Decision 54/55: models, lecture data and all non-Nexus scripts remain
// byte-identical to the approved Arcane Research source. The explicitly
// reviewed 19.12 Nexus interaction layer has its own exact byte pin, not a
// general exclusion from the original source check.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const base='integration/arcane-research/core/';
const models=['arcana','mechanica','labs','scene-data','core-reference.js','curriculum.js'].map(p=>base+p);
const nexusUI=Object.freeze({
 'index.html':'a4d274f05d67b2a9618ff3ef5afd45389717e4ceca5fa758f7d4e607d76e130f',
 'nexus2/presenter.js':'849c6a41f9dfdb8fcdfd6915a18d96ed26ba8d9fda700f0e465206f5e7e05020',
 'nexus2/placement.js':'25516b358fac915891a5d498b2b6da5aad954c4f279f6f4e7ab78b00c41c5014'
});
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
function assertApprovedSource(root,sourceCommit){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit??''))throw Error('ARCANE_SOURCE_COMMIT_REQUIRED');
 const pinnedHtml=execFileSync('git',['show',sourceCommit+':'+base+'index.html'],{cwd:root,encoding:'utf8'});
 const currentHtml=fs.readFileSync(path.join(root,base,'index.html'),'utf8');
 const pinnedScripts=scriptsOf(pinnedHtml);
 const check=paths=>execFileSync('git',['diff','--exit-code',sourceCommit,'--',...paths],{cwd:root,stdio:'pipe'});
 if(currentHtml===pinnedHtml){check(approvedPaths(root));return;}
 // Only the precise Nexus UI bytes reviewed in #267 and the #264 native host mount are accepted. Old lesson
 // paths and model code still use the original git pin, not the new UI pin.
 if(withoutNexusUI(currentHtml)!==withoutNexusUI(pinnedHtml))throw Error('ARCANE_NON_NEXUS_ENTRY_CHANGED');
 const expectedScripts=pinnedScripts.flatMap(s=>s==='nexus2/presenter.js'?['nexus2/placement.js',s]:[s]);
 if(JSON.stringify(scriptsOf(currentHtml))!==JSON.stringify(expectedScripts))throw Error('ARCANE_NEXUS_UI_SCRIPT_LIST');
 for(const [file,expected] of Object.entries(nexusUI)){
  const actual=createHash('sha256').update(fs.readFileSync(path.join(root,base,file))).digest('hex');
  if(actual!==expected)throw Error('ARCANE_NEXUS_UI_PIN:'+file);
 }
 check([...models,...pinnedScripts.filter(s=>s!=='nexus2/presenter.js').map(s=>base+s)]);
}
module.exports={approvedPaths,assertApprovedSource};
