'use strict';
// The same actual writers used by the game, in a deliberately uninstalled
// legacy-save fixture. These tests are not personal-origin/host authorization tests.
const A=require('node:assert/strict');
const names=['spellcraftArenaInstalled','spellcraftSharedTracked','spellcraftSharedCommit','spellcraftEffectPort','spellcraftEnemyWrite','spellcraftShieldAdd','spellcraftShieldConsume','spellcraftHeroStatusWrite'];
const publicNames=names.slice(4);
function nativeWriters(source,{C=()=>null,H=()=>null}={}){
 const code=names.map(n=>{
  const start=source.indexOf('function '+n+'(');
  A.ok(start>=0,n);
  const end=source.indexOf('\nfunction ',start+1);
  A.ok(end>start,n+' boundary');
  return source.slice(start,end);
 }).join('\n');
 const actual=new Function('C','H','S',code+'\nreturn {'+publicNames.join(',')+'}')(
  C,H,Object.freeze({})); // No installation marker; do not mock provenance.
 const calls=[],deps=Object.fromEntries(publicNames.map(name=>[name,(...args)=>{
  calls.push([name,...args]);return actual[name](...args);
 }]));
 return {deps,calls};
}
module.exports={nativeWriters};
