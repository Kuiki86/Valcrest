const A=require('node:assert/strict'),h=require('./helpers/host.cjs');
const g=h.load(['C','H','startCombat','newGame','npcBardenPraefixe','npcMelodieTreffer','npcDiebesprobe','npcProbe','npcSG','NPC_K']);
const c=h.combat(g),erzeuge=()=>({...c.en[0],x:c.g.h[0],y:c.g.h[1],familyId:'NPC-031',npcProfile:{attributes:{GES:14}},npcZ:{}}),counts=[0,0,0,0];
for(let i=0;i<100;i++)for(let j=0;j<100;j++){
 const e=erzeuge(),r=[i,j];g.math.random=()=>{A.ok(r.length);return (r.shift()+.5)/100};
 g.npcBardenPraefixe(e);g.npcBardenPraefixe(JSON.parse(JSON.stringify(e)));
 counts[+e.npcZ.diebisch+2*e.npcZ.romantisch]++;
}
A.deepEqual(counts,[7225,1275,1275,225]);
const e=erzeuge(),other=erzeuge();g.math.random=()=>0;
g.npcBardenPraefixe(e);g.npcBardenPraefixe(other);
let changed=0;
for(let i=0;i<=7;i++){
 if(i)g.npcMelodieTreffer(e);
 const saved=JSON.parse(JSON.stringify(e));
 for(let r=1;r<=20;r++){
  g.math.random=()=>(r-.5)/20;
  const sg=g.npcSG(e,'GES'),normal=g.npcProbe('WEI',sg),actual=g.npcDiebesprobe(saved);
  A.equal(actual.ok,g.npcProbe('WEI',sg+Math.min(i,5)).ok);
  A.deepEqual(g.npcDiebesprobe(other),normal);
  A.deepEqual(g.npcDiebesprobe({...e,familyId:'NPC-003'}),normal);
  for(const key of ['romantisch','diebisch'])A.deepEqual(g.npcDiebesprobe({...e,npcZ:{...e.npcZ,[key]:false}}),normal);
  if(normal.ok&&!actual.ok){
   changed++;g.H().cu=100;g.NPC_K.taschendiebstahl.tu(c,e,e.npcZ);A.equal(g.H().cu,90);
  }
 }
}
A.ok(changed>0);A.equal(e.npcZ.melodie,5);console.log('PASS',counts,changed);
