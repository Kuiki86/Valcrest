// Research-only context selection; not loaded by the production host.
'use strict';
// An already settled work action does not need instructions for a running heist
// or rival resolution IF the host has explicitly confirmed those systems inactive.
// Keep all other contracts, including combat, consequences, and free options.
function select(prompt,ctx){
 const full={prompt,removed:[],mode:'full'};
 if(!ctx||ctx.kind!=='work'||ctx.settled!==true||ctx.heist!==false||ctx.rival!==false||ctx.combat!==false||ctx.storyActive!==false)return full;
 const prefixes=['heist: nur während eines laufenden Coups:','rivale: null oder '];
 const removed=[];
 const lines=prompt.split('\n').filter(line=>{
  if(prefixes.some(p=>line.startsWith(p))){removed.push(line);return false}
  return true;
 });
 return {prompt:lines.join('\n'),removed,mode:'settled-work'};
}
module.exports={select};
