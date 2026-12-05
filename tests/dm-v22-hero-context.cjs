'use strict';
// Research only. Compact explicitly empty capability groups, never active values.
const START='\n\nHELD\n',END='\n\nORT UND ZEIT\n';
const empty=new Map([
 ['Enthüllungszauber: keine','Enthüllungszauber'],
 ['Waffenmeisterschaft: keine','Waffenmeisterschaft'],
 ['Talente (innere Stimmen): keine','Talente'],
 ['Berufe: keine','Berufe'],
 ['Ruf: neutral','Ruf neutral']
]);
function compactHero(prompt){
 const fallback={prompt,groups:0};
 if(typeof prompt!=='string'||prompt.split(START).length!==2||prompt.split(END).length!==2)return fallback;
 const a=prompt.indexOf(START)+START.length,b=prompt.indexOf(END,a);
 if(b<a)return fallback;
 const lines=prompt.slice(a,b).split('\n');
 if(lines.length!==13||!lines[0].startsWith('Name: ')||!lines[1].startsWith('Attribute: ')||!lines[3].startsWith('LP '))return fallback;
 const absent=[],out=[];
 for(const line of lines){
  if(line==='Ruf: neutral'){out.push(line);continue}
  if(empty.has(line)){absent.push(empty.get(line));continue}
  let l=line;
  if(l==='Seelenechos: keine; Meisterklassen: keine; Relikte: keine'){absent.push('Seelenechos','Meisterklassen','Relikte');continue}
  if(l==='Waffen: keine; Zauber: keine'){absent.push('Waffen','Zauber');continue}
  out.push(l);
 }
 if(absent.length<2)return fallback;
 out.push('Nicht vorhanden: '+absent.join(', ')+'.');
 const next=out.join('\n');
 if(next.length>=b-a)return fallback;
 return {prompt:prompt.slice(0,a)+next+prompt.slice(b),groups:absent.length};
}
module.exports={compactHero};
