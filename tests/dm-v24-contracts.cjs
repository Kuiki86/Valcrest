'use strict';
// Research only. No host wiring. Exact recognized contract lines only.
const rules=[
 ['options',/^"options":\[\{"text":"kurze Handlung in Ich-Form","check":\{"skill":"Heimlichkeit","dc":15\}\},\{"text":"\.\.\.","check":null\}\],$/,()=> '"options":[{"text":"Ich-Handlung","check":{"skill":"Heimlichkeit","dc":15}},{"text":"ohne Probe","check":null}],'],
 ['scene',/^"szene":\{"ort":"genauer Ort","anwesend":\[\{"wer":"feste Bezeichnung","wo":"Position","zustand":"kurz"\}\],"lage":"ein Satz"\}\}$/,()=> '"szene":{"ort":"genauer Ort","anwesend":[{"wer":"feste Bezeichnung","wo":"Position","zustand":"kurz"}],"lage":"ein Satz"}}'],
 ['check',/^Erläuterungen: "check" nur bei Freitext-Aktionen, Form (\{"skill":"\.\.\.","dc":15,"reason":"\.\.\."\}) oder (\{"stat":"GES","dc":15,"reason":"\.\.\."\})\. Fertigkeiten: (.+)\. Attribute: STR GES KON INT WEI CHA\.$/,m=>'check nur bei Freitext: '+m[1]+' | '+m[2]+'. Fertigkeiten: '+m[3]+'. Attribute: STR GES KON INT WEI CHA.'],
 ['resources',/^xp 0–40 \(Alltag 5–10, Rätsel\/Heist 20–40\)\. geld: ± in der passenden Münze, Belohnung je Szene höchstens (.+?)\. hp ±15\. mana ±5 \(Held (\d+\/\d+)\)\. minuten: Szenendauer \(Gespräch 10–30, Einkauf 20–40, Erkundung 60–180, Wache bis 480\); Wege rechnet das Spiel\.$/,m=>'xp 0–40 (Alltag 5–10, Rätsel/Heist 20–40); geld ± passende Münze, Belohnung/Szene max. '+m[1]+'; hp ±15; mana ±5 (Held '+m[2]+'); minuten: Gespräch 10–30, Einkauf 20–40, Erkundung 60–180, Wache max. 480; Wege durch Spiel.'],
 ['reputation',/^rep: \{"Fraktion": -10\.\.10\} mit Fraktionen (.+)\. npcs: nur Figuren, die in dieser Szene wichtig waren; rel −20\.\.20 Veränderung\.$/,m=>'rep: {"Fraktion": -10..10}; Fraktionen: '+m[1]+'. npcs: nur szenenwichtige Figuren; rel Änderung −20..20.']
];
function compactAdaptive(prompt,ctx={}){
 const full={prompt,applied:[],mode:'full'};
 if(typeof prompt!=='string'||!ctx||ctx.enabled!==true)return full;
 const heading='ANTWORTFORMAT (JSON):';
 if(prompt.split(heading).length!==2)return full;
 const i=prompt.indexOf(heading),head=prompt.slice(0,i),lines=prompt.slice(i).split('\n'),applied=[];
 // Preserve all state-bearing contracts and unknown lines. No intent-based omission.
 for(const [id,re,format] of rules){
  const hits=lines.map((l,n)=>re.test(l)?n:-1).filter(n=>n>=0);
  if(hits.length!==1)continue;
  const n=hits[0],next=format(lines[n].match(re));
  if(next.length>=lines[n].length)continue;
  lines[n]=next;applied.push(id);
 }
 return applied.length?{prompt:head+lines.join('\n'),applied,mode:'recognized-contracts'}:full;
}
module.exports={compactAdaptive};
