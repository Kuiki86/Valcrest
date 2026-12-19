'use strict';
// Advanced review adapter, matching the existing large hex network geometry.
// Explicit catalogue chain, conceptual diamond, optional second target.
// No new edge, no spell association, no save or UI mutation.
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),core=require('../core-reference');
const rows=new Map(C.aspects.map(a=>[a.id,a])),types=new Set([0,1,4,9]);
const isId=x=>rows.has(x),coord=([q,r],n)=>{while(n--)[q,r]=[-r,q+r];return q+','+r;};
const outgoing=(id,excluded)=>C.legacyRelations.filter(e=>e.from===id&&!excluded.includes(e.to)).map(e=>e.to);
const shuffle=(xs,seed)=>{let b=[...xs],x=seed>>>0;for(let i=b.length-1;i>0;i--){x=(Math.imul(x^0x9e3779b9,1664525)+1013904223)>>>0;const j=x%(i+1);[b[i],b[j]]=[b[j],b[i]];}return b;};
function generateThemedAdvanced({type,tier,seed,chain,alternate,branch}){
 if(!types.has(type)||![4,5].includes(tier)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('NEXUS_ADVANCED_THEME_SPEC');
 const len=tier===4?6:8,diamond=len-2,branched=type===1||type===9,optimal=type===4||type===9;
 if(!Array.isArray(chain)||chain.length!==len+1||!chain.every(isId)||new Set(chain).size!==chain.length||new Set(chain.slice(0,-1).map(a=>rows.get(a).discipline)).size<2)throw Error('NEXUS_ADVANCED_THEME_CHAIN');
 if(!chain.slice(1).every((a,i)=>N.link(chain[i],a)))throw Error('NEXUS_ADVANCED_THEME_RELATION');
 if(!isId(alternate)||chain.includes(alternate)||!N.link(chain[diamond-1],alternate)||!N.link(alternate,chain[diamond+1]))throw Error('NEXUS_ADVANCED_THEME_DIAMOND');
 const goals=outgoing(chain[len-1],chain.slice(0,len));
 if(goals.length<2||!goals.includes(chain[len]))throw Error('NEXUS_ADVANCED_THEME_GOALS');
 if(branched?(!isId(branch)||chain.includes(branch)||branch===alternate||!goals.includes(branch)):branch!==undefined)throw Error('NEXUS_ADVANCED_THEME_BRANCH');
 const rot=seed%6,k=(q,r)=>coord([q,r],rot),coords=tier===4?[[-3,0],[-2,0],[-1,0],[0,0],[0,1],[1,1]]:[[-4,0],[-3,0],[-2,0],[-1,0],[0,0],[1,0],[1,1],[2,1]];
 const p={revision:N.revision,type,tier,seed,radius:tier,fixed:{},slots:{},sources:[],targets:[],requireSlots:[],pairs:[],cycle:false,causal:false,optimal,initial:{},budget:len+1,advanced:true,theme:{kind:'review-explicit-network-v1'}};
 const field=(q,r,kind,aspect)=>{const c=k(q,r);if(Object.hasOwn(p.fixed,c)||Object.hasOwn(p.slots,c))throw Error('NEXUS_ADVANCED_THEME_GEOMETRY');p.fixed[c]={kind,aspect};return c;};
 const slot=(q,r,kind,allowed)=>{const c=k(q,r);if(Object.hasOwn(p.fixed,c)||Object.hasOwn(p.slots,c))throw Error('NEXUS_ADVANCED_THEME_GEOMETRY');p.slots[c]={kind,allowed:shuffle(allowed,seed+Object.keys(p.slots).length)};return c;};
 const witness={},main=[];
 p.sources.push(field(...coords[0],'source',chain[0]));
 for(let i=1;i<len;i++){
  const c=slot(...coords[i],type===9&&i===len-1?'junction':i===diamond?'bridge':'free',i===diamond?[chain[i],alternate]:[chain[i]]);
  main.push(c);witness[c]=chain[i];if(type===9&&i===len-1)p.requireSlots.push(c);
 }
 const [q,r]=coords[diamond-1],alternateCell=slot(q+1,r,'bridge',[chain[diamond],alternate]);
 const extra=tier===4?[[-2,1],[-1,1]]:[[-3,1],[-2,1],[-1,1]];
 for(let i=0;i<extra.length;i++)slot(...extra[i],'free',[chain[i+1]]);
 const [x,y]=coords.at(-1);p.targets.push(field(x+1,y,'target',chain[len]));if(branched)p.targets.push(field(x,y+1,'target',branch));
 const cells=new Set(core.hex(tier).map(a=>a.join(',')));
 if([...Object.keys(p.fixed),...Object.keys(p.slots)].some(x=>!cells.has(x))||!N.evaluate(p,witness).ok)throw Error('NEXUS_ADVANCED_THEME_WITNESS');
 const diamondCell=main[diamond-1],otherRoute={...witness,[alternateCell]:alternate};delete otherRoute[diamondCell];
 if(!N.evaluate(p,{...witness,[diamondCell]:alternate}).ok||!N.evaluate(p,otherRoute).ok)throw Error('NEXUS_ADVANCED_THEME_ALTERNATE');
 // Add genuine wrong options only on the main path, using its same-discipline
 // concepts and checking substitutions with the normal evaluator. Auxiliary
 // tiles retain the original advanced model's single-option design.
 let wrongCount=0;
 for(const [i,c] of main.entries()){
  const v=witness[c];const domain=C.legacyAspects.filter(a=>a.discipline===rows.get(v).discipline&&!chain.includes(a.id)&&a.id!==branch&&a.id!==alternate).map(a=>a.id);
  const old=[...p.slots[c].allowed];p.slots[c].allowed=[...old,...domain];const wrong=domain.filter(a=>{const z=N.evaluate(p,{...witness,[c]:a});return z.valid&&!z.ok;});
  wrongCount+=wrong.length>0?1:0;p.slots[c].allowed=shuffle([...old,...shuffle(wrong,seed+i+1).slice(0,1)],seed+i+17);
 }
 if(!wrongCount)throw Error('NEXUS_ADVANCED_THEME_NO_DISTRACTOR');
 let s=N.solve(p),expected=Object.keys(witness).length;
 if(s.minimum!==expected)throw Error('NEXUS_ADVANCED_THEME_SHORTCUT');
 p.budget=s.minimum+(optimal?0:1);s=N.solve(p);
 if(!s.solutions.length||!s.solutions.every(a=>N.evaluate(p,a).ok)||!N.evaluate(p,witness).ok||!N.evaluate(p,otherRoute).ok)throw Error('NEXUS_ADVANCED_THEME_QUALIFICATION');
 const routeCount=new Set(s.solutions.map(a=>Object.keys(a).sort().join(';'))).size;
 if(routeCount<2||!s.solutions.some(a=>Object.values(a).includes(alternate))||!s.solutions.some(a=>Object.values(a).includes(chain[diamond])))throw Error('NEXUS_ADVANCED_THEME_ALTERNATE');
 if(!main.some(c=>p.slots[c].allowed.some(a=>a!==witness[c]&&N.evaluate(p,{...witness,[c]:a}).valid&&!N.evaluate(p,{...witness,[c]:a}).ok)))throw Error('NEXUS_ADVANCED_THEME_NO_DISTRACTOR');
 return p;
}
function checkThemedAdvanced(spec,answer){return N.evaluate(generateThemedAdvanced(spec),answer);}
module.exports=Object.freeze({generateThemedAdvanced,checkThemedAdvanced});
