'use strict';
// Research only. Compact exact known output contracts, preserving legal actions.
function compactContracts(prompt){
 const fallback={prompt,applied:[]};
 if(typeof prompt!=='string')return fallback;
 const heading='ANTWORTFORMAT (JSON):';
 if(prompt.split(heading).length!==2)return fallback;
 const i=prompt.indexOf(heading),head=prompt.slice(0,i),lines=prompt.slice(i).split('\n'),applied=[];
 const rules=[
 ['combat',/^combat: null oder (\{"enemies":\[\{"name":"","fernkampf":false,"tier":"normal\|elite\|boss","element":"phys\|feuer\|frost\|blitz\|erde\|wind\|natur\|licht\|schatten\|blut\|leere\|arkan","level":\d+,"desc":"kurz","veil":null,"rolle":null,"schild":0,"untot":false\}\],"umgebung":\[\]\}) mit 1–4 Gegnern; "rolle" optional heiler\|beschwoerer\|flieher\|waechter, wenn es passt; "umgebung" bis zu 3 kurze Dinge am Ort, die man im Kampf nutzen kann \(z\. B\. "Kronleuchter", "Ölfass"\); "veil" bei Gegnern optional \{"type":"illusion\|geist\|leere","level":1-5\}; "schild" optional \(magischer\/mechanischer Schild in LP, getrennt von Rüstung, sparsam\); "untot" true nur bei tatsächlich untoten Wesen\.$/,m=>'combat: '+m[1]+'; 1–4 Gegner; rolle optional passend: heiler|beschwoerer|flieher|waechter; umgebung max. 3 kurze nutzbare Ortsobjekte; veil optional {"type":"illusion|geist|leere","level":1-5}; schild optional magisch/mechanisch in LP, separat von Rüstung, sparsam; untot:true nur tatsächlich Untote.'],
 ['crime',/^verbrechen: \{"schwere":1-5,"gesehen":true\|false\} \(1 Taschendiebstahl, 3 Einbruch\/Schlägerei, 5 Mord\)\.$/,()=> 'verbrechen: {"schwere":1-5,"gesehen":true|false}; 1=Taschendiebstahl, 3=Einbruch/Schlägerei, 5=Mord.'],
 ['main',/^haupt: true, wenn diese Szene die Haupthandlung berührt \(Figuren, Spuren oder Ereignisse des aktuellen Akts\); sonst weglassen\.$/,()=> 'haupt:true nur bei Haupthandlung (Figuren/Spuren/Ereignisse des aktuellen Akts), sonst weglassen.'],
 ['garment',/^unter: \{"stil":"leinen\|seide\|spitze\|leder\|samt","farbe":"ein Wort","tragen":true\} NUR wenn der Held in dieser Szene ein Untergewand kauft oder geschenkt bekommt \(Preis über gold abziehen\); das Spiel legt es in den Kleiderbeutel\.$/,()=> 'unter: {"stil":"leinen|seide|spitze|leder|samt","farbe":"ein Wort","tragen":true} NUR bei Kauf/Geschenk eines Untergewands in dieser Szene; Preis über gold abziehen, Spiel legt es in Kleiderbeutel.']
 ];
 for(const [id,re,format] of rules){
  const hits=lines.map((l,n)=>re.test(l)?n:-1).filter(n=>n>=0);
  if(hits.length!==1)continue;
  const n=hits[0],next=format(lines[n].match(re));
  if(next.length>=lines[n].length)continue;
  lines[n]=next;applied.push(id);
 }
 return applied.length?{prompt:head+lines.join('\n'),applied}:fallback;
}
module.exports={compactContracts};
