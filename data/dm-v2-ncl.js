/* NCL: bounded structural guards, not semantic narrative verification. */
(function(root){
'use strict';
const text=(x,max)=>typeof x==='string'&&x.trim()&&x.length<=max&&!/[\x00-\x1f\x7f]/.test(x)?x.trim():null;
const rules='ERZÄHLFREIHEIT UND KANON: Atmosphäre und Dialoge darfst du kreativ gestalten. Bewahre etablierte Fakten; neue Hindernisse dürfen sie nicht widersprechen. Identitätsenthüllungen brauchen eine bekannte Figur. Mechanische Belohnungen bleiben Vorschläge; echoSlot nur bei einer tatsächlich neu erfüllten großen Mission mit Seelenritual.';
function inspect(j,state){
 if(!j||typeof j!=='object')return {response:j,flags:[],echoQuest:null};
 const out={...j},flags=[];
 const quests=Array.isArray(state.quests)?state.quests:[];
 let echoQuest=null;
 if(j.echoSlot===true){
  const id=j.quest&&j.quest.done;
  const matches=typeof id==='string'?quests.filter(q=>q&&q.id===id&&!q.done):[];
  if(matches.length===1&&quests.filter(q=>q&&q.id===id).length===1)echoQuest=id;
  else{delete out.echoSlot;flags.push('echo_requires_open_quest')}
 }
 if(j.enthuellt!=null){
  const a=text(j.enthuellt.alt,60),n=text(j.enthuellt.neu,60);
  const known=[...(state.present||[]),...Object.keys(state.npcs||{}),...((state.scene&&state.scene.anw)||[]).map(x=>x&&x.wer)];
  const conflicting=a&&(state.kanon||[]).some(k=>typeof k==='string'&&k.startsWith(a+' ist in Wahrheit ')&&k!==a+' ist in Wahrheit '+n+'.');
  if(!a||!n||a===n||!known.includes(a)||conflicting){delete out.enthuellt;flags.push('reveal_requires_known_identity')}
  else out.enthuellt={alt:a,neu:n};
 }
 if(Array.isArray(j.kanon)){
  out.kanon=j.kanon.slice(0,3).map(k=>text(k,140)).filter(Boolean);
  if(out.kanon.length!==Math.min(j.kanon.length,3))flags.push('canon_shape');
 }else if(j.kanon!=null){delete out.kanon;flags.push('canon_shape')}
 return {response:out,flags,echoQuest};
}
function completed(id,quests){return typeof id==='string'&&Array.isArray(quests)&&quests.filter(q=>q&&q.id===id).length===1&&quests.some(q=>q&&q.id===id&&q.done===true)}
const api={inspect,completed,rules};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestNCL=api;
})(globalThis);
