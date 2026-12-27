'use strict';
const data=require('./variants.json');
// Design-stage only, no game access. Explicitly block unknown bindings.
function selectPlan(familyId,opt={}){
 const f=data.families.find(x=>x.id===familyId);if(!f)throw RangeError('family');
 if(typeof opt.rng!=='function'||typeof opt.hasItem!=='function')throw TypeError('rng and registry predicate required');
 const roll=()=>{const r=opt.rng();if(!(r>=0&&r<1))throw RangeError('rng');return r*100};
 const choose=(rows,r=roll())=>{if(!(r>=0&&r<100))throw RangeError('roll');for(const x of rows){r-=x.weight;if(r<0)return x}throw RangeError('weights')};
 const primary=choose(f.variants.flatMap(v=>v.primary.map(p=>({...p,variant:v}))),opt.primaryRoll??roll());
 const armor=choose(f.armor,opt.armorRoll??roll()),reserve=choose(f.reserve,opt.reserveRoll??roll());
 const items=[],pending=[],notes=[],nativeStock=[];
 const put=(r,slot,quantity=1)=>{if(r.pending){pending.push(slot+': '+r.pending);return}if(!r.id)return;if(!opt.hasItem(r.id)){pending.push(slot+': unknown '+r.id);return}if(opt.allowed?.(r.id,slot)!==true){pending.push(slot+': eligibility '+r.id);return}items.push({id:r.id,slot,quantity})};
 const quantity=range=>range[0]+Math.floor(roll()/100*(range[1]-range[0]+1));
 put(primary,'primary',primary.variant.stock?quantity(primary.variant.stock):1);put(armor,'armor');put(reserve,'reserve');
 for(const g of f.gear)if(roll()<g.chance)put(g,g.slot||'carried');
 const bow=['kurzbogen','armbrust'].includes(primary.id);
 if(bow){notes.push('ordinary arrow/bolt stock and compatibility unresolved');if(roll()<f.ammo.specialChance){const n=quantity(f.ammo.range);for(let i=0;i<n;i++){const type=choose(f.ammo.types||data.policy.specialArrowIds.map(id=>({id,weight:25})));nativeStock.push({kind:'specialArrow',key:type.id,qty:1})}pending.push('native NPC arrow adapter');}}
 if(f.heat){const ammoId=primary.variant.ammoId;put({id:ammoId},'ammo',quantity(f.ammo.range));pending.push('native pistol loading/heat adapter');}
 if(f.companion&&roll()<primary.variant.companionChance){const pet=choose(f.companion.types);if(pet.pending)pending.push('companion: '+pet.pending);else nativeStock.push({kind:'companion',key:pet.id,qty:1});pending.push('NPC companion adapter');}
 if(f.traps){const n=quantity(f.traps.range);for(let i=0;i<n;i++)nativeStock.push({kind:'trapCandidate',key:choose(f.traps.types).label,qty:1});pending.push('trap IDs and native adapter');}
 if(f.hextech||primary.variant.hextechCandidateIds){const h=f.hextech||{candidateIds:primary.variant.hextechCandidateIds,chance:primary.variant.hextechChance,countRange:[1,1]};if(roll()<h.chance){const n=quantity(h.countRange),ids=[...h.candidateIds];for(let i=0;i<n&&ids.length;i++){const idx=Math.floor(roll()/100*ids.length);put({id:ids.splice(idx,1)[0]},'layoutModule')}notes.push('native layout activation only');}}
 if(f.throwing&&primary.pending)pending.push('physical throw adapter'); 
 return {familyId,variantId:primary.variant.id,items,nativeStock,pending,notes,status:pending.length?'blocked':'candidate',runtimeReady:false};
}
module.exports={selectPlan};
