'use strict';
// The game code lives in data/app/*.js (loaded by index.html). Tests that analyse or patch the game as one
// document get index.html with every app script inlined at its original position, i.e. the same document
// the browser executes. Browser tests may serve this document instead of index.html to inject hooks.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','..');
const APP=/<script src="(data\/app\/[^"?]+\.js)(?:\?v=[^"]*)?" data-vc-release-source><\/script>/g;
function html(){
 const doc=fs.readFileSync(path.join(root,'index.html'),'utf8');
 return doc.replace(APP,(_,src)=>'<script data-vc-release-source>'+fs.readFileSync(path.join(root,src),'utf8')+'</script>');
}
function appFiles(){return [...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(APP)].map(m=>m[1]);}
module.exports={root,html,appFiles};
