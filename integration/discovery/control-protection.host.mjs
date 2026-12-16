// Real native combat, not a second implementation of D06.
// Run in the complete host checkout.
import test from 'node:test';
import A from 'node:assert/strict';
import h from '../../tests/helpers/host.cjs';
function game(seed=7){
 const g=h.load(['newGame','startCombat','C','H','hitEnemy','enemyControlAllowed','enemyApplyControlAware','e2cond','gPush','VC_CONTROL_EXCEPTIONS'],{seed});
 h.combat(g,[{name:'Probe',tier:'boss',level:3}]);
 const e=g.C().en[0];Object.assign(e,{hp:1000,max:1000,shield:0,cond:{},res:{},cprot:0});return {g,e};
}
for(const [el,condition] of [['blitz','stunned'],['leere','stunned'],['frost','frozen']])test('D06 explicit '+el+' '+condition+' respects protection but preserves damage',()=>{
 const a=game(),b=game();b.e.cprot=1;
 const x=a.g.hitEnemy(a.e,20,el,{cond:condition}),y=b.g.hitEnemy(b.e,20,el,{cond:condition});
 A.ok(a.e.cond[condition]>0);A.equal(b.e.cond[condition],undefined);A.equal(x,y);A.ok(y>0);
});
test('D06 elemental proc and wet lightning do not bypass; combo damage and wet consumption stay',()=>{
 for(const wet of [false,true]){
  const a=game(),b=game();b.e.cprot=1;
  if(wet){a.e.cond.wet=2;b.e.cond.wet=2;}
  const x=a.g.hitEnemy(a.e,20,'blitz',{condBonus:1}),y=b.g.hitEnemy(b.e,20,'blitz',{condBonus:1});
  A.equal(a.e.cond.stunned,1);A.equal(b.e.cond.stunned,undefined);A.equal(x,y);
  A.equal(a.e.cond.wet,undefined);A.equal(b.e.cond.wet,undefined);
 }
});
test('D06 direct status, echo and forged bypass flags are blocked',()=>{
 const {g,e}=game();e.cprot=1;
 A.equal(g.enemyApplyControlAware(e,'stunned',3,'gewitter'),false);
 A.equal(g.enemyApplyControlAware(e,'frozen',1,'legendary'),false);
 A.equal(g.e2cond(e,'stunned',1,'test'),false);
 g.hitEnemy(e,20,'leere',{cond:'stunned',bypassControl:true,controlProfileId:'gewitter'});
 A.equal(e.cond.stunned,undefined);A.equal(e.cond.frozen,undefined);
 A.equal(g.enemyApplyControlAware(e,'burning',2),true);A.equal(e.cond.burning,2);
 A.equal(g.enemyApplyControlAware(e,'slowed',2),true);A.equal(e.cond.slowed,2);
 A.equal(Object.keys(g.VC_CONTROL_EXCEPTIONS).length,0);A.ok(Object.isFrozen(g.VC_CONTROL_EXCEPTIONS));
 e.cprot=0;A.equal(g.enemyApplyControlAware(e,'stunned',1),true);
});
test('D06 does not erase previously applied control and preserves other statuses',()=>{
 const {g,e}=game();e.cprot=1;e.cond.stunned=1;
 A.equal(g.enemyApplyControlAware(e,'stunned',5),false);A.equal(e.cond.stunned,1);
 g.hitEnemy(e,20,'feuer',{cond:'burning'});A.ok(e.cond.burning>0);
});
