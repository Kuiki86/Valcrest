// Research only: independent query labels, mixed retrieval, explicit counterexamples.
import fs from 'node:fs/promises';
const facts=[
 {id:'f1',npc:'Brann',loc:'gosse',tags:['schuld','gefallen','schmied'],text:'Brann schuldet dem Helden einen Gefallen.'},
 {id:'f2',npc:'Irene',loc:'kronhuegel',tags:['verrat','geheimnis'],text:'Irene kennt den Verrat nicht.'},
 {id:'f3',npc:'Mira',loc:'arkanum',tags:['siegel','magie'],text:'Mira kennt das verbotene Siegel.'},
 {id:'f4',npc:'Tarek',loc:'hafen',tags:['rabatt','handel'],text:'Tarek gewährt einen vereinbarten Rabatt.'},
 {id:'f5',npc:'Alva',loc:'tempel',tags:['tod','schwester','schuld'],text:'Der Held verursachte Alvas Tod; ihre Schwester weiß es nicht.'},
 {id:'f6',npc:'Neris',loc:'tiefe',tags:['siegelring','beweis'],text:'Neris besitzt den Siegelring als Beweis.'}
];
const queries=[
 {id:'direct',npc:'Brann',loc:'gosse',text:'Ich besuche den Schmied.',want:['f1']},
 {id:'remote',npc:'Tarek',loc:'hafen',text:'Kannst du Brann nach seinem Gefallen fragen?',want:['f1','f4']},
 {id:'alias',npc:'Wache',loc:'kronhuegel',text:'Was weiß die Schwester über den Tod?',want:['f5']},
 {id:'cross',npc:'Mira',loc:'arkanum',text:'Vergleiche das Siegel mit dem Siegelring als Beweis.',want:['f3','f6']},
 {id:'negative',npc:'Unbekannt',loc:'markt',text:'Ich kaufe Brot.',want:[]},
 {id:'implicit',npc:'Unbekannt',loc:'markt',text:'Wer steht noch bei mir in der Kreide?',want:['f1']},
 {id:'secret',npc:'Irene',loc:'kronhuegel',text:'Was geschah beim Verrat?',want:['f2']}
];
const rows=[];
for(const horizon of [50,100,250]) {
 const corpus=[...facts,...Array.from({length:horizon/5},(_,i)=>({id:'noise'+i,npc:'Nebenfigur'+i,loc:'bezirk'+(i%8),tags:['alltag'],text:'Abgeschlossene alltägliche Vereinbarung Nummer '+i+'.'}))];
 for(const policy of ['location','hybrid','all']) for(const q of queries){
  const words=q.text.toLowerCase().match(/[\p{L}]+/gu)||[];
  const selected=corpus.filter(f=>policy==='all'||f.npc===q.npc||f.loc===q.loc||(policy==='hybrid'&&(words.includes(f.npc.toLowerCase())||f.tags.some(t=>words.includes(t)))));
  const ids=selected.map(f=>f.id),tp=q.want.filter(id=>ids.includes(id)).length;
  rows.push({horizon,policy,query:q.id,expected:q.want,selected:ids,tp,fn:q.want.length-tp,fp:ids.length-tp,chars:selected.map(f=>f.text).join('\n').length});
 }
}
const totals=[];
for(const horizon of [50,100,250])for(const policy of ['location','hybrid','all']){
 const r=rows.filter(x=>x.horizon===horizon&&x.policy===policy),sum=k=>r.reduce((a,x)=>a+x[k],0);
 totals.push({horizon,policy,recall:sum('tp')/(sum('tp')+sum('fn')),precision:sum('tp')/(sum('tp')+sum('fp')),meanChars:Math.round(sum('chars')/r.length),misses:sum('fn')});
}
await fs.writeFile('dm-kog-retrieval-report.json',JSON.stringify({method:'Independent manually labeled queries; synthetic facts and distractors; no model calls',totals,rows},null,2));
console.table(totals);
