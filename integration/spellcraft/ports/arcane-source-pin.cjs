'use strict';
// Approved #163 source (decision 54/55 recipe and model review) is pinned to
// one commit. Everything that is executed or shown as the approved model must
// be byte-identical to that commit: the models, lessons, scene data,
// curriculum, the scalar core, the original laboratory page and every script
// it loads. Graphics, documentation and #163's own host adapters may advance
// without re-approval (same rule as #163's "Verify approved model source").
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const base='integration/arcane-research/core/';
const models=['arcana','mechanica','labs','scene-data','core-reference.js','curriculum.js'].map(p=>base+p);
function approvedPaths(root){
 const html=fs.readFileSync(path.join(root,base,'index.html'),'utf8');
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 if(!scripts.length||scripts.some(s=>/^[a-z]+:|\.\./i.test(s)))throw Error('ARCANE_LAB_SCRIPTS');
 return [...models,base+'index.html',...scripts.map(s=>base+s)];
}
function assertApprovedSource(root,sourceCommit){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit??''))throw Error('ARCANE_SOURCE_COMMIT_REQUIRED');
 execFileSync('git',['diff','--exit-code',sourceCommit,'--',...approvedPaths(root)],{cwd:root,stdio:'pipe'});
}
module.exports={approvedPaths,assertApprovedSource};
