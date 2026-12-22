'use strict';
// Review-only explicit chains for simpler Nexus geometries. Uses the same
// hex grid, field types, directed catalogue relations, solver and evaluator.
// Tier 4/5 advanced network geometry is intentionally a separate adapter.
const C=require('../nexus2/catalog'),N=require('../nexus2/model'),core=require('../core-reference');
const rows=new Map(C.aspects.map(a=>[a.id,a])),types=new Set([0,1,2,4,5,9]),advanced=new Set([0,1,4,9]);
const isId=x=>rows.has(x),coord=([q,r],n)=>{while(n--)[q,r]=[-r,q+r];return q+','+r;};
const pick=(xs,seed)=>{let b=[...xs],x=seed>>>0;for(let i=b.length-1;i>0;i--){x=(Math.imul(x^0x9e3779b9,1664525)+1013904223)>>>0;const j=x%(i+1);[b[i],b[j]]=[b[j],b[i]];}return b;};
function expectedLength(type,tier){
 if(!types.has(type)||!Number.isInteger(tier)||tier<N.minTiers[type]||tier>5)throw Error('NEXUS_PATH_TIER');
 if(tier>=4&&advanced.has(type))throw Error('NEXUS_PATH_ADVANCED_PENDING');
 return type===2?Math.min(4,Math.max(3,tier)):Math.max(3,Math.min(5,tier+1)+1);
}
function generateThemedPath({type,tier,seed,chain,branch,doubleAnchor,expandedDistractors,dualRequired}){
 if(expandedDistractors!==undefined&&(type!==4||tier!==2||expandedDistractors!==true))throw Error('NEXUS_PATH_DISTRACTOR_MODE');
 if(doubleAnchor!==undefined&&(type!==9||tier!==3||doubleAnchor!==true))throw Error('NEXUS_PATH_DOUBLE_ANCHOR');
 const nominal=expectedLength(type,tier),branched=type===1||type===9,optimal=type===4||type===9;
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Array.isArray(chain)||new Set(chain).size!==chain.length||!chain.every(isId))throw Error('NEXUS_PATH_SPEC');
 const context=C.contextFor([...chain,branch]);
 // Real diverging relationships need not branch from the penultimate tile.
 // For an early branch, the secondary target is itself a paid required slot,
 // so the original placement count is preserved.
 const earlyBranch=type===1&&chain.length===nominal-1;
 // Equal-tier replacement for a cycle without a supported return edge:
 // two paid required fields and two targets, never a fabricated cycle.
 if(dualRequired!==undefined&&(dualRequired!==true||type!==1||tier!==2||!earlyBranch))throw Error('NEXUS_PATH_DUAL_REQUIRED');
 const length=chain.length;
 if(length!==nominal&&!earlyBranch)throw Error('NEXUS_PATH_SPEC');
 if(!chain.slice(1).every((x,i)=>N.link(chain[i],x,false,context)))throw Error('NEXUS_PATH_RELATION');
 if(branched?(!isId(branch)||chain.includes(branch)||!N.link(earlyBranch?chain[0]:chain.at(-2),branch,false,context)):branch!==undefined)throw Error('NEXUS_PATH_BRANCH');
 const rot=seed%6,k=(q,r)=>coord([q,r],rot),left=-Math.floor((length-1)/2);
 const pos=i=>optimal&&i>=2?[left+i-1,1]:[left+i,0];
 const p={revision:N.revision,type,tier,seed,radius:tier,fixed:{},slots:{},sources:[],targets:[],requireSlots:[],pairs:[],cycle:false,causal:false,optimal,initial:{},budget:0,theme:{kind:'review-explicit-path-v1'},...(context?{context}:{})};
 const field=(i,kind,aspect)=>{const c=k(...pos(i));p.fixed[c]={kind,aspect};return c;};
 const desired={},witness={};
 const slot=(c,kind,aspect,required=true)=>{if(Object.hasOwn(p.fixed,c)||Object.hasOwn(p.slots,c))throw Error('NEXUS_PATH_COLLISION');p.slots[c]={kind,allowed:[aspect]};desired[c]=aspect;if(required)witness[c]=aspect;return c;};
 p.sources.push(field(0,'source',chain[0]));p.targets.push(field(length-1,'target',chain.at(-1)));
 for(let i=1;i<length-1;i++){
  if(type===2&&length===4&&i===1){field(i,'fixed',chain[i]);continue;}
  const requiredJunction=type===9&&(i===2||doubleAnchor&&i===length-2)||dualRequired===true;
  const kind=type===5&&i===1?'fault':type===2?'filter':requiredJunction?'junction':i===1?'bridge':'free';
  const c=slot(k(...pos(i)),kind,chain[i]);
  if(type===2)p.pairs.push([c,chain[i]]);
  if(requiredJunction)p.requireSlots.push(c);
 }
 if(branched){const [q,r]=pos(earlyBranch?0:length-2),c=k(q,r+1);if(Object.hasOwn(p.fixed,c)||Object.hasOwn(p.slots,c))throw Error('NEXUS_PATH_COLLISION');if(earlyBranch){slot(c,'junction',branch);p.requireSlots.push(c);}else p.fixed[c]={kind:'target',aspect:branch};p.targets.push(c);}
 if(optimal)slot(k(left,1),'free',chain[1],false);
 const cells=new Set(core.hex(tier).map(a=>a.join(',')));
 if([...Object.keys(p.fixed),...Object.keys(p.slots)].some(x=>!cells.has(x)))throw Error('NEXUS_PATH_GEOMETRY');
 const expected=Object.keys(witness).length;
 p.budget=expected+(optimal?0:1);
 if(!N.evaluate(p,witness).ok)throw Error('NEXUS_PATH_WITNESS');
 const base=N.solve(p);
 if(base.minimum!==expected)throw Error('NEXUS_PATH_SHORTCUT');
 const anchor=new Map();for(const c of Object.keys(p.slots)){const answer=base.solutions.find(a=>Object.hasOwn(a,c));if(!answer)throw Error('NEXUS_PATH_UNUSED_SLOT');anchor.set(c,answer);}
 // Add meaningful options from the correct aspect's discipline. Every board
 // is re-qualified afterwards; accidental shorter routes are not accepted.
 for(const [i,c] of Object.keys(p.slots).entries()){
  const a=anchor.get(c),v=desired[c],domain=C.aspectsFor(context).filter(x=>x.id!==v&&x.discipline===rows.get(v).discipline&&!chain.includes(x.id)&&x.id!==branch).map(x=>x.id);
  p.slots[c].allowed=[v,...domain];
  const wrong=[],good=[];
  for(const x of domain){const r=N.evaluate(p,{...a,[c]:x});if(!r.valid)throw Error('NEXUS_PATH_DOMAIN');(r.ok?good:wrong).push(x);}
  if(!wrong.length)throw Error('NEXUS_PATH_NO_DISTRACTOR');
  p.slots[c].allowed=pick([v,...pick(good,seed+i).slice(0,1),...pick(wrong,seed+i+1).slice(0,expandedDistractors?3:2)],seed+i+17);
  if(p.slots[c].kind==='fault')p.initial[c]=p.slots[c].allowed.find(x=>x!==v&&!N.evaluate(p,{...a,[c]:x}).ok);
 }
 const s=N.solve(p);
 if(!s.solutions.length||s.minimum!==expected||!s.solutions.every(x=>N.evaluate(p,x).ok))throw Error('NEXUS_PATH_QUALIFICATION');
 const routeCount=new Set(s.solutions.map(a=>Object.keys(a).sort().join(';'))).size;
 if(optimal&&routeCount<2)throw Error('NEXUS_PATH_NO_ALTERNATE_ROUTE');
 if(Object.keys(p.initial).length&&N.evaluate(p,{...witness,...p.initial}).ok)throw Error('NEXUS_PATH_FAULT');
 return p;
}
function checkThemedPath(spec,answer){return N.evaluate(generateThemedPath(spec),answer);}
module.exports=Object.freeze({expectedLength,generateThemedPath,checkThemedPath});
