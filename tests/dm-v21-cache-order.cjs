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
module.exports={reorder};
