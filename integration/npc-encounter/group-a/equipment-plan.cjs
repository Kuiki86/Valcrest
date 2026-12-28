"use strict";
const catalog=require('./variants.json');
// Pure design-stage planner. A result is NOT an authorized game spawn.
// The caller supplies authoritative item/slot/level predicates and RNG. No access to H(), M(), C(), S or makeItem.
function selectPlan(familyId,opt={}) {
  const family=catalog.families.find(x=>x.id===familyId);
  if(!family) throw new RangeError('unknown family');
  const rng=opt.rng;
  if(typeof rng!=='function') throw new TypeError('rng required');
  const draw=()=>{const r=rng();if(!(r>=0&&r<1))throw new RangeError('invalid rng');return r*100};
  const pick=(rows,roll)=>{let n=roll;for(const x of rows){n-=x.weight;if(n<0)return x}throw new RangeError('weight not 100')};
  const rows=family.variants.flatMap(v=>v.weapons.map(w=>({...w,variant:v})));
  let chosen=pick(rows,opt.weaponRoll??draw()); const armor=pick(family.armor,opt.armorRoll??draw());
  // Optional native adapter resolves the exact named candidate, never the proposed fallback.
  const resolved=chosen.binding==='pending'&&opt.bindWeapon?.(chosen,family);
  if(resolved?.ok===true)chosen={...chosen,primaryItemId:resolved.id,hands:resolved.hands,binding:'verified'};
  const problems=[],optional=[],items=[];
  const verified=typeof opt.hasItem==='function'?opt.hasItem:()=>false;
  const put=(itemId,slot,quantity=1)=>{if(!verified(itemId)){problems.push('unverified registry: '+itemId);return}items.push({itemId,slot,quantity});};
  if(chosen.binding==='pending')problems.push('unbound weapon: '+chosen.label);
  if(chosen.primaryItemId)put(chosen.primaryItemId,'primary');
  if(chosen.offhandItemId)put(chosen.offhandItemId,'offhand');
  if(armor.itemId!==null){
    if(armor.availabilityGate&&!(opt.armorAllowed?.(armor,family)))problems.push('armor gate: '+armor.itemId);
    else put(armor.itemId,'armor');
  }
  if(armor.proposed)optional.push('proposed armor distribution');
  for(const original of [...family.conditionalGear,...(chosen.variant.extraGear||[])]){
    const bound=original.binding==='pending'&&opt.bindGear?.(original,family);
    const g=bound?.ok===true?{...original,itemId:bound.id,binding:'verified'}:original;
    // DM key binding is a host event, not an item chance. Never roll or invent a key.
    if(g.chancePct==null){optional.push('host authorization: '+g.label);continue}
    const ok=g.condition==='always'||g.condition==='meleePrimary'&&chosen.primaryItemId&&!['kurzbogen','armbrust','handarmbrust','pistole'].includes(chosen.primaryItemId)||g.condition==='oneHandAndShieldCompatible'&&chosen.primaryItemId&&chosen.hands===1&&!chosen.offhandItemId&&opt.shieldCompatible?.(chosen.primaryItemId)===true||g.condition==='compatibleFreeOffhand'&&chosen.primaryItemId&&chosen.hands===1&&!chosen.offhandItemId;
    if(!ok||draw()>=g.chancePct)continue;
    if(g.binding==='pending'||g.mode==='pendingNativeThrow'){optional.push('pending gear: '+(g.label||g.itemId));continue}
    if(g.mode==='nativeCoatIfSupported'&&opt.coatSupported!==true){optional.push('coat adapter needed: '+g.itemId);continue}
    if(g.proposed)optional.push('proposed gear chance: '+g.itemId);
    put(g.itemId,g.slot||((['holzschild','parierdolch'].includes(g.itemId))?'offhand':'carried'),g.quantity);
  }
  const fire=items.some(i=>i.itemId==='pistole');
  const bow=['kurzbogen','armbrust','handarmbrust'].includes(chosen.primaryItemId);
  if(bow){const ammo=opt.ammoId?.(chosen.primaryItemId)||'pfeile';if(opt.ammoCompatible?.(chosen.primaryItemId,ammo)===true)put(ammo,'ammo');else problems.push('ammo compatibility not verified');}
  // Existing runic bullet definitions do not prove a regular physical ammo or reload lifecycle.
  if(fire)optional.push('firearm ammo/reload authorization required; firearm action disabled until bound');
  if(family.specialAmmo&&(bow||fire)&&draw()<family.specialAmmo.chancePct)optional.push('native special ammunition stock; quantity and compatibility require approval');
  return {familyId,variantId:chosen.variant.id,weaponLabel:chosen.label,items,problems,optional,status:problems.length?'blocked':'candidate',runtimeReady:false};
}
module.exports={selectPlan};
