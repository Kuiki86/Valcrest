// Research only: move the complete rules block ahead of origin/state.
// Preserve every byte of the input via an explicit reversible split.
'use strict';
const ORIGIN='\n\nHERKUNFT DES HELDEN\n',RULES='\n\nREGELN FÜR DICH\n',HERO='\n\nHELD\n';
function reorder(prompt){
 const fallback={prompt,applied:false,parts:null};
 if(typeof prompt!=='string'||!prompt.startsWith('Du bist der Dungeonmaster von '))return fallback;
 for(const marker of [ORIGIN,RULES,HERO])if(prompt.split(marker).length!==2)return fallback;
 const a=prompt.indexOf(ORIGIN),b=prompt.indexOf(RULES),c=prompt.indexOf(HERO);
 if(!(a>0&&a<b&&b<c))return fallback;
 const world=prompt.slice(0,a),origin=prompt.slice(a,b),rules=prompt.slice(b,c),tail=prompt.slice(c);
 if(!rules.includes('KONTINUITÄT:')||!rules.includes('Antworte NUR mit einem JSON-Objekt'))return fallback;
 return {prompt:world+rules+origin+tail,applied:true,parts:{world,origin,rules,tail}};
}
// Separate only explicitly recognized state-bearing rule lines.
// Keep the original order within both partitions, and retain an index map.
function partition(prompt){
 const base=reorder(prompt);
 if(!base.applied)return {prompt,applied:false};
 const {world,origin,rules,tail}=base.parts;
 const lines=rules.split('\n'),stable=[],dynamic=[],positions=[];
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  const state=/^- (?:Neues Kapitel \(|Aktuelles Kapitel:|Talente sind innere Stimmen:|REIFER MODUS \(18\+\):)/.test(line);
  if(state){positions.push(i);dynamic.push(line)}else stable.push(line);
 }
 if(!dynamic.length)return {prompt,applied:false};
 const restored=stable.slice();
 for(let i=0;i<positions.length;i++)restored.splice(positions[i],0,dynamic[i]);
 if(restored.join('\n')!==rules)return {prompt,applied:false};
 const staticBlock=stable.join('\n'),dynamicBlock='\n\nZUSTANDSABHÄNGIGE REGELN\n'+dynamic.join('\n');
 return {prompt:world+staticBlock+origin+dynamicBlock+tail,applied:true,parts:{world,origin,stable,dynamic,positions,tail}};
}
module.exports={reorder,partition};
