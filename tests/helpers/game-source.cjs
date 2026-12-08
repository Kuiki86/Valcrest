'use strict';
// The game code lives in data/app/0*.js (loaded by index.html). Tests that analyse or patch the game as one
// document get index.html with every app script inlined at its original position, i.e. the same document
// the browser executes. Browser tests may serve this document instead of index.html to inject hooks.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','..');
const APP=/<script src="(data\/app\/[^"?]+\.js)(?:\?v=[^"]*)?" data-vc-release-source><\/script>/g;
function html(){
 // The app files are inlined together as one script at the position of the first one, so tests that look for
 // "the game script" still find a single document part; execution order and global scope are unchanged.
 const doc=fs.readFileSync(path.join(root,'index.html'),'utf8');let first=true;
 const all=appFiles().map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 return doc.replace(new RegExp(APP.source+'\\n?','g'),()=>{if(!first)return '';first=false;return '<script data-vc-release-source>'+all.replace(/\n*$/,'\n')+'</script>\n';});
}
function appFiles(){return [...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(APP)].map(m=>m[1]);}
// End of the inlined game script; tests insert hooks right before it so they run after the start code,
// in the same global scope as the game.
const END='\n</script>\n</body>\n</html>';
module.exports={root,html,appFiles,END};
