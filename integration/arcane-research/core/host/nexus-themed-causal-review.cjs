'use strict';
// Review-only adapter for Nexus type 6. The existing generic puzzle generator
// supplies the board geometry; its original directed-edge evaluator and
// independent solver qualify the explicit themed chain. No catalogue edits.
// Never accept the chain from the player: the future host must bind an approved
// spec to the assignment/seed before exposing the board.
const C=require('../nexus2/catalog'),N=require('../nexus2/model');
const rows=new Map(C.aspects.map(a=>[a.id,a]));
const distinct3=x=>Array.isArray(x)&&x.length===3&&new Set(x).size===3&&x.every(a=>rows.has(a));
function generateThemedCausalChain({tier,seed,chain,context:requestedContext}){
 if(!distinct3(chain))throw Error('NEXUS_THEME_CHAIN');
 const [source,middle,target]=chain,inferred=C.contextFor(chain);
 // Relations between legacy terms may belong exclusively to an approved
 // laboratory context (Ohm's law/charge balance). Keep legacy generation
 // unchanged unless that context is explicitly bound in the trusted spec.
 // Extended contexts can deliberately reuse a narrower context's approved
 // aspects. Validate the explicit context and its actual directed edges,
 // not the inferred default from the most specialized aspect.
 if(requestedContext!==undefined&&!C.contexts.includes(requestedContext))throw Error('NEXUS_THEME_CONTEXT');
 const context=requestedContext??inferred;
 if(!chain.every(id=>C.aspectsFor(context).some(a=>a.id===id)))throw Error('NEXUS_THEME_CONTEXT');
 if(!N.link(source,middle,true,context)||!N.link(middle,target,true,context))throw Error('NEXUS_THEME_CAUSAL');
 // Use only existing named aspects as options in the middle tile. The same
 // evaluator, not a hardcoded answer flag, must distinguish a distractor.
 const wrong=C.aspectsFor(context).filter(a=>a.id!==middle&&a.id!==source&&a.id!==target&&a.discipline===rows.get(middle).discipline&&
  !(N.link(source,a.id,true,context)&&N.link(a.id,target,true,context))).map(a=>a.id);
 if(!wrong.length)throw Error('NEXUS_THEME_NO_DISTRACTOR');
 const p=structuredClone(N.generate(6,tier,seed)),keys=Object.keys(p.slots);
 if(p.sources.length!==1||p.targets.length!==1||keys.length!==1||p.causal!==true)throw Error('NEXUS_THEME_GEOMETRY');
 if(context)p.context=context;
 const k=keys[0];
 p.fixed[p.sources[0]].aspect=source;p.fixed[p.targets[0]].aspect=target;
 const choices=[middle,wrong[seed%wrong.length]];
 if(wrong.length>1)choices.push(wrong[(seed+1)%wrong.length]);
 // Seed-derived ordering; not an answer position convention.
 for(let i=choices.length-1;i>0;i--){const j=((seed>>>0)+i)% (i+1);[choices[i],choices[j]]=[choices[j],choices[i]];}
 p.slots[k].allowed=choices;
 // Do not expose the middle aspect as metadata to a future player-facing view.
 p.theme={kind:'review-causal-chain-v1'};
 const s=N.solve(p);
 if(!s.solutions.length||!N.evaluate(p,{[k]:middle}).ok||!choices.some(a=>a!==middle&&N.evaluate(p,{[k]:a}).valid&&!N.evaluate(p,{[k]:a}).ok))throw Error('NEXUS_THEME_QUALIFICATION');
 return p;
}
// Regenerate from the trusted spec, never from a board supplied by a client.
function checkThemedCausalChain(spec,answer){return N.evaluate(generateThemedCausalChain(spec),answer);}
module.exports=Object.freeze({generateThemedCausalChain,checkThemedCausalChain});
