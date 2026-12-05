// Research-only context projection for routine work.
// Preserve all rules, secrets, own-group members and numerical standing.
// Only omit the other-house classmate roster during explicitly settled work.
'use strict';
function projectStory(prompt,ctx,modules){
 const fallback={prompt,removed:[],mode:'full'};
 if(!ctx||ctx.kind!=='work'||ctx.settled!==true||ctx.heist!==false||ctx.rival!==false||ctx.combat!==false)return fallback;
 if(!modules||typeof modules.acadPrompt!=='string')return fallback;
 const source=modules.acadPrompt.split('\n').find(l=>l.startsWith('DER HELD gehört zu ')&&l.includes(' Aus anderen Häusern: '));
 if(!source||prompt.split(source).length!==2||source.split(' Aus anderen Häusern: ').length!==2)return fallback;
 const [own,other]=source.split(' Aus anderen Häusern: ');
 if(!own.includes('Mitschüler im eigenen Haus: ')||!other.endsWith('.'))return fallback;
 const next=own+' Aus anderen Häusern: weitere Mitschüler vorhanden (Namensliste für diesen Routinezug nicht übertragen; keine neuen Namen erfinden).';
 return {prompt:prompt.replace(source,()=>next),removed:['academy-other-house-roster'],mode:'routine'};
}
module.exports={projectStory};
