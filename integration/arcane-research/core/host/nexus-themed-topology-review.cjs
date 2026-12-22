'use strict';
// Review-only explicit topology adapter for Nexus types 3, 7 and 8.
// Existing position geometry, directed catalogue relations, evaluator and solver
// remain the authority. The caller must later supply an approved, server-side
// spec; this module neither assigns a spell nor approves a scientific relation.
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const rows=new Map(C.aspects.map(a=>[a.id,a]));
const distinct3=x=>Array.isArray(x)&&x.length===3&&new Set(x).size===3&&x.every(a=>rows.has(a));
const stabilizerReviews=new Set(['ARC7>ARC8>ARC6','ELE3>ELE4>ELE5','MEC15>MEC16>MEC10']);
// The second chain concerns current limiting under fixed voltage; neither a
// dynamical feedback simulation nor thematic spell approval is implied.
// The third is the already approved support-force/force-balance/acceleration
// model. Zero resultant means no acceleration, not necessarily rest.
const reviewKinds={3:'review-stabilizer-v1',7:'review-relation-cycle-v1',8:'review-joint-input-v1'};
const shuffle=(values,seed)=>{
 const result=[...values];let x=seed>>>0;
 for(let i=result.length-1;i>0;i--){x=(Math.imul(x^0x9e3779b9,1664525)+1013904223)>>>0;const j=x%(i+1);[result[i],result[j]]=[result[j],result[i]];}
 return result;
};
function generateThemedTopology({type,tier,seed,aspects}){
 if(!Object.hasOwn(reviewKinds,type)||!Number.isInteger(type)||!distinct3(aspects))throw Error('NEXUS_TOPOLOGY_SPEC');
 const [a,b,c]=aspects,context=C.contextFor(aspects);
 if(type===3&&(!stabilizerReviews.has(aspects.join('>'))||!N.link(a,b,false,context)||!N.link(b,c,false,context)))throw Error('NEXUS_STABILIZER_REVIEW');
 if(type===7&&(!N.link(a,b,false,context)||!N.link(b,c,false,context)||!N.link(c,a,false,context)))throw Error('NEXUS_THEME_CYCLE');
 if(type===8&&(!N.link(a,c,false,context)||!N.link(b,c,false,context)))throw Error('NEXUS_THEME_JUNCTION');
 const p=structuredClone(N.generate(type,tier,seed)),keys=Object.keys(p.slots),witness={};
 if(context)p.context=context;
 if(type===3){
  if(p.sources.length!==1||p.targets.length!==1||keys.length!==1||p.requireSlots.length!==1||p.slots[keys[0]].kind!=='anchor')throw Error('NEXUS_TOPOLOGY_GEOMETRY');
  const k=keys[0];p.fixed[p.sources[0]].aspect=a;p.fixed[p.targets[0]].aspect=c;p.pairs=[[k,b]];witness[k]=b;
 }else if(type===7){
  if(p.sources.length!==1||p.targets.length!==2||keys.length!==2||!p.cycle||!p.targets.every(k=>Object.hasOwn(p.slots,k)))throw Error('NEXUS_TOPOLOGY_GEOMETRY');
  p.fixed[p.sources[0]].aspect=a;witness[p.targets[0]]=b;witness[p.targets[1]]=c;
 }else{
  if(p.sources.length!==2||p.targets.length!==1||keys.length!==1||p.slots[keys[0]].kind!=='junction')throw Error('NEXUS_TOPOLOGY_GEOMETRY');
  p.fixed[p.sources[0]].aspect=a;p.fixed[p.sources[1]].aspect=b;witness[p.targets[0]]=c;
 }
 // Build domains only from known aspects. Keep meaningful alternative correct
 // answers when the evaluator admits them, plus at least one valid wrong
 // substitution. Do not copy a distractor from an unrelated generic theme.
 for(const k of keys)p.slots[k].allowed=[witness[k]];
 if(!N.evaluate(p,witness).ok)throw Error('NEXUS_THEME_WITNESS');
 for(let i=0;i<keys.length;i++){
  const k=keys[i],chosen=witness[k];
  const candidates=C.aspectsFor(context).filter(x=>x.id!==chosen&&x.discipline===rows.get(chosen).discipline&&!aspects.includes(x.id)).map(x=>x.id);
  const good=[],wrong=[];
  // Temporarily extend only this domain to distinguish replacements.
  p.slots[k].allowed=[chosen,...candidates];
  for(const x of candidates){const r=N.evaluate(p,{...witness,[k]:x});if(!r.valid)throw Error('NEXUS_THEME_DOMAIN');(r.ok?good:wrong).push(x);}
  if(!wrong.length)throw Error('NEXUS_THEME_NO_DISTRACTOR');
  const selected=[chosen,...shuffle(good,seed+i).slice(0,1),...shuffle(wrong,(seed+i+1)>>>0).slice(0,2)];
  p.slots[k].allowed=shuffle(selected,(seed+i+17)>>>0);
 }
 // The board is an internal solver spec. For type 3 pairs contains the anchor
 // answer, so a native player projection must omit pairs and all trusted spec
 // inputs. The checker below regenerates instead of trusting a submitted board.
 p.theme={kind:reviewKinds[type]};
 const s=N.solve(p);
 if(!s.solutions.length||!N.evaluate(p,witness).ok||!s.solutions.every(x=>N.evaluate(p,x).ok))throw Error('NEXUS_THEME_QUALIFICATION');
 for(const k of keys)if(!p.slots[k].allowed.some(x=>x!==witness[k]&&N.evaluate(p,{...witness,[k]:x}).valid&&!N.evaluate(p,{...witness,[k]:x}).ok))throw Error('NEXUS_THEME_QUALIFICATION');
 return p;
}
function checkThemedTopology(spec,answer){return N.evaluate(generateThemedTopology(spec),answer);}
module.exports=Object.freeze({generateThemedTopology,checkThemedTopology});
