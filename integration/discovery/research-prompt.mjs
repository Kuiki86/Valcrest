// Presentation only: render the existing shared workshop prompt; never solve it.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const int=x=>Number.isSafeInteger(x)&&x>=1&&x<=1000;
const keys=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&Object.keys(x).every(k=>ks.includes(k));
export function describeResearchPrompt(p){
 if(!keys(p,['attemptId','trial','prompt'])||!id(p.attemptId))throw Error('WORKSHOP_PROMPT');
 const q=p.prompt;
 if(p.trial==='weigh'&&keys(q,['left','arm','right'])&&[q.left,q.arm,q.right].every(int))
  return {attemptId:p.attemptId,trial:p.trial,title:'Runenwaage',description:'Links: Last '+q.left+' bei Hebelarm '+q.arm+'. Rechts: Last '+q.right+'. Wähle den Haken für das Gleichgewicht.',choices:[1,2,3,4].map(n=>({value:String(n),label:'Haken '+n}))};
 if(p.trial==='mirror'&&keys(q,['target'])&&keys(q.target,['x','y'])&&[q.target.x,q.target.y].every(Number.isFinite)&&Math.abs(Math.hypot(q.target.x,q.target.y)-1)<1e-6){
  const angle=Math.round(Math.atan2(q.target.y,q.target.x)*180/Math.PI);
  return {attemptId:p.attemptId,trial:p.trial,title:'Spiegelstellung',description:'Zielrichtung: '+angle+'° zur einfallenden Strahlrichtung. Wähle die Spiegelstellung.',choices:[1,2,3,4,5].map(n=>({value:String(n),label:(15*n)+'°'}))};
 }
 if(p.trial==='nodeRead'&&keys(q,['all','lamp'])&&[q.all,q.lamp].every(int)&&q.all>q.lamp)
  return {attemptId:p.attemptId,trial:p.trial,title:'Knotenstrom',description:'Gesamtstrom: '+q.all+' Skalenteile. Lampenzweig: '+q.lamp+' Skalenteile. Welchen Wert hat der andere Zweig?',choices:null,min:1,max:100};
 throw Error('WORKSHOP_PROMPT');
}
