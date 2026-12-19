/* MEC-009 revision 2: four data-driven stations, one deterministic model.
 * One-dimensional idealized lesson models; neither combat nor spell grants. */
(function(root){'use strict';
const revision='mec009-dynamics-001',taskId='MEC-009';
const bank=Object.freeze({
 inertia:Object.freeze([
  {mass:2,velocity:3,force:4,time:2},{mass:3,velocity:-2,force:-6,time:3},
  {mass:4,velocity:0,force:8,time:2},{mass:2,velocity:-4,force:6,time:2},
  {mass:5,velocity:2,force:-5,time:3},{mass:3,velocity:4,force:9,time:2}
 ]),
 acceleration:Object.freeze([
  {mass:2,velocity:1,time:2,target:5},{mass:3,velocity:4,time:2,target:0},
  {mass:4,velocity:-3,time:3,target:3},{mass:2,velocity:0,time:3,target:9},
  {mass:5,velocity:2,time:2,target:-2},{mass:3,velocity:-4,time:2,target:-2}
 ]),
 reaction:Object.freeze([
  {massA:2,massB:1,force:6,time:2},{massA:4,massB:2,force:8,time:1},
  {massA:3,massB:6,force:-6,time:2},{massA:2,massB:4,force:4,time:2},
  {massA:1,massB:3,force:-6,time:1},{massA:5,massB:2,force:10,time:2}
 ]),
 collision:Object.freeze([
  {m1:2,m2:2,u1:6,u2:0},{m1:1,m2:3,u1:8,u2:0},
  {m1:3,m2:1,u1:8,u2:0},{m1:2,m2:4,u1:6,u2:-3},
  {m1:1,m2:2,u1:6,u2:0},{m1:3,m2:3,u1:2,u2:-4}
 ])
});
for(const rows of Object.values(bank))for(const row of rows)Object.freeze(row);
function assert(v,msg){if(!v)throw Error(msg);}
const eq=(a,b)=>Math.abs(a-b)<1e-8;
const uniq=xs=>[...new Set(xs.map(x=>Object.is(x,-0)?0:x))].sort((a,b)=>a-b);
function choices(correct,alternatives){const v=uniq([correct,...alternatives]);if(v.length<3)v.push(...uniq([correct-1,correct+1]).filter(x=>!v.includes(x)));return v.sort((a,b)=>a-b).slice(0,5);}
function pick(seed,salt,n){let x=(seed^salt)>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)%n;}
function collision(d){
 const {m1,m2,u1,u2}=d,total=m1+m2,p=m1*u1+m2*u2;
 return {p,common:p/total,v1:((m1-m2)*u1+2*m2*u2)/total,v2:((m2-m1)*u2+2*m1*u1)/total};
}
const stations=Object.freeze([
 {id:'inertia',title:'Trägheitsbahn',law:'1. Newtonsches Gesetz',
  fields:d=>[['inertiaForce','Gegenläufige Stellkraft (N)',choices(-d.force,[0,d.force])],['inertiaDrift','Drift nach der Messzeit (m/s)',choices(d.velocity,[0,-d.velocity,d.velocity+2])]],
  prompt:d=>`Ein Wagen von ${d.mass} kg rollt mit ${d.velocity} m/s. Eine Rune zieht mit ${d.force} N. Gleiche die äußeren Kräfte aus und bestimme die Drift nach ${d.time} s.`,
  solve:d=>({inertiaForce:-d.force,inertiaDrift:d.velocity}),
  measure:(d,a)=>{const force=d.force+a.inertiaForce,acc=force/d.mass,v=d.velocity+acc*d.time;return {force,acc,start:d.velocity,end:v,predicted:a.inertiaDrift,ok:eq(force,0)&&eq(a.inertiaDrift,v)};}
 },
 {id:'acceleration',title:'Beschleunigungsprüfstand',law:'2. Newtonsches Gesetz',
  fields:d=>[['driveForce','Resultierende Kraft (N)',choices(d.mass*(d.target-d.velocity)/d.time,[0,-d.mass*(d.target-d.velocity)/d.time,d.mass*(d.target-d.velocity)/d.time*2])]],
  prompt:d=>`Beschleunige einen Wagen von ${d.mass} kg aus ${d.velocity} m/s in ${d.time} s auf ${d.target} m/s. Die eingestellte Kraft wirkt entlang der Lehrschiene.`,
  solve:d=>({driveForce:d.mass*(d.target-d.velocity)/d.time}),
  measure:(d,a)=>{const acc=a.driveForce/d.mass,end=d.velocity+acc*d.time;return {force:a.driveForce,acc,start:d.velocity,end,target:d.target,ok:eq(end,d.target)};}
 },
 {id:'reaction',title:'Rückstoßkammer',law:'3. Newtonsches Gesetz',
  fields:d=>[['reactionForce','Gegenkraft am zweiten Körper (N)',choices(-d.force,[0,d.force])],['recoil','Rücklauf des zweiten Körpers (m/s)',choices(-d.force*d.time/d.massB,[0,d.force*d.time/d.massB,-d.force*d.time/d.massA])]],
  prompt:d=>`Zwei ruhende Körper (${d.massA} kg und ${d.massB} kg) stoßen einander ${d.time} s lang ab. Auf den ersten wirken ${d.force} N. Stelle Gegenkraft und Rücklauf des zweiten Körpers ein.`,
  solve:d=>({reactionForce:-d.force,recoil:-d.force*d.time/d.massB}),
  measure:(d,a)=>{const vA=d.force*d.time/d.massA,vB=a.reactionForce*d.time/d.massB,p=d.massA*vA+d.massB*vB;return {forceA:d.force,forceB:a.reactionForce,vA,vB,p,predicted:a.recoil,ok:eq(a.reactionForce,-d.force)&&eq(a.recoil,vB)&&eq(p,0)};}
 },
 {id:'collision',title:'Sphärische Stoßbahn',law:'Impuls- und Energiebilanz',
  fields:d=>{const x=collision(d);return [['coupledSpeed','Gemeinsame Drift nach Kopplung (m/s)',choices(x.common,[d.u1,d.u2,0])],['elasticV1','Elastischer Stoß: Wagen I (m/s)',choices(x.v1,[d.u1,d.u2,x.common])],['elasticV2','Elastischer Stoß: Wagen II (m/s)',choices(x.v2,[d.u1,d.u2,x.common])]];},
  prompt:d=>`Wagen I (${d.m1} kg, ${d.u1} m/s) nähert sich Wagen II (${d.m2} kg, ${d.u2} m/s). Vergleiche zwei getrennte Versuche: vollständige Kopplung und ideal elastischer Stoß.`,
  solve:d=>{const x=collision(d);return {coupledSpeed:x.common,elasticV1:x.v1,elasticV2:x.v2};},
  measure:(d,a)=>{const x=collision(d),pCoupled=(d.m1+d.m2)*a.coupledSpeed,pElastic=d.m1*a.elasticV1+d.m2*a.elasticV2,E=.5*(d.m1*d.u1**2+d.m2*d.u2**2),Ec=.5*(d.m1+d.m2)*a.coupledSpeed**2,Ee=.5*(d.m1*a.elasticV1**2+d.m2*a.elasticV2**2);return {p:x.p,pCoupled,pElastic,E,Ec,Ee,separation:a.elasticV2-a.elasticV1,ok:eq(pCoupled,x.p)&&eq(pElastic,x.p)&&eq(Ee,E)&&eq(a.elasticV2-a.elasticV1,d.u1-d.u2)};}
 }
].map(Object.freeze));
function generate(id,seed,practice=false){
 assert(id===taskId&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff&&typeof practice==='boolean','BAD_DYNAMICS_SPEC');
 const data={};stations.forEach((s,i)=>{const rows=bank[s.id],index=practice?0:pick(seed,0x9e3779b9*(i+1),rows.length);data[s.id]={index,...rows[index]};});
 return {taskId:id,seed,practice,revision,data};
}
function fields(p){return stations.flatMap(s=>s.fields(p.data[s.id]));}
function solve(p){return [Object.assign({},...stations.map(s=>s.solve(p.data[s.id])))];}
function initial(p){return Object.fromEntries(fields(p).map(([k,_,v])=>[k,v[0]]));}
function evaluate(p,a){
 const f=fields(p);
 if(!a||typeof a!=='object'||Array.isArray(a)||Reflect.ownKeys(a).length!==f.length||!f.every(([k,_,v])=>Object.hasOwn(a,k)&&v.includes(a[k])))return {valid:false,ok:false,feedback:'Ungültige Eingabe.',measurement:{}};
 const measurement=Object.fromEntries(stations.map(s=>[s.id,s.measure(p.data[s.id],a)]));
 const count=Object.values(measurement).filter(m=>m.ok).length;
 return {valid:true,ok:count===stations.length,feedback:count===stations.length?'Alle vier Prüfstände erfüllen ihre Messziele.':`Messziele: ${count} von ${stations.length} erfüllt. Prüfe Kraftrichtung, Drift sowie beide Stoßbilanzen.`,measurement};
}
function check(p,a){assert(p?.revision===revision,'MODEL_REVISION');return evaluate(generate(p.taskId,p.seed,p.practice),a);}
function goal(p){return stations.map(s=>s.title+': '+s.prompt(p.data[s.id])).join(' ');}
const api=Object.freeze({revision,taskId,bank,stations,generate,fields,solve,initial,evaluate,check,goal});
if(typeof module==='object')module.exports=api;else root.MechanicaDynamics=api;
})(globalThis);
