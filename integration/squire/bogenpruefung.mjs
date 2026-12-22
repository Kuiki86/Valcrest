// Bow examination (decision 99): arrows, targets and the nine tasks. Deterministic
// rules only; the view is bogenpruefung-ansicht.mjs, access and rewards are the host's.
import {STEP,GRAVITY,body,box,wheel,world,step,ray,crosses,impulse,wake,local,global,moving} from './wurfphysik.mjs';
export const WIDTH=1500,GROUND=700,BOW=Object.freeze({x:150,y:560});
export const ARROWS=Object.freeze({
 pfeil:Object.freeze({name:'Pfeil',speed:1250,m:.62,text:'Schnell und gerade. Er bleibt in Holz und Stroh stecken und durchtrennt Seile.'}),
 schwer:Object.freeze({name:'Schwerer Pfeil',speed:1060,m:2.7,text:'Fliegt kürzer, stößt aber ganze Stapel um.'}),
 brand:Object.freeze({name:'Brandpfeil',speed:1150,m:.55,text:'Entzündet Pulverfässer und Heu.'}),
 dreifach:Object.freeze({name:'Dreifachpfeil',speed:1200,m:.5,text:'Tippe im Flug: Er teilt sich in drei Pfeile.'})
});
// kind: density, friction, how much it withstands, what an arrow does to it
export const KINDS=Object.freeze({
 kiste:{density:.9,mu:.6,hp:2600,stick:true},brett:{density:.8,mu:.55,hp:1500,stick:true},balken:{density:1.1,mu:.55,hp:5200,stick:true},
 stein:{density:2.6,mu:.7,hp:Infinity},fass:{density:1,mu:.5,hp:3600,stick:true,round:true},heu:{density:.35,mu:.8,hp:6000,stick:true,burns:true},
 pulver:{density:1,mu:.6,hp:1200,stick:true,blast:true},puppe:{density:.55,mu:.7,target:true,hp:650,stick:true},scheibe:{density:.5,mu:.5,target:true,hp:Infinity,stick:true,round:true},fest:{density:1,mu:.75,hp:Infinity}
});
const P=(x,o=0)=>['puppe',x,GROUND-o,38,78];
// [kind, centre x, lower edge y, width, height, {a, fixed}] ; ropes: [pin x, pin y, body index, attach x, attach y]
export const TASKS=Object.freeze([
 {id:'1a',stage:1,name:'Drei im Feld',tip:'Ziehe weit zurück und ziele etwas über die Puppe.',arrows:['pfeil','pfeil','pfeil','pfeil'],parts:[P(720),P(980),P(1260),['heu',860,GROUND,90,50]]},
 {id:'1b',stage:1,name:'Über den Wall',tip:'Ein steiler Schuss fällt von oben hinter die Mauer.',arrows:['pfeil','pfeil','pfeil','pfeil'],parts:[['stein',700,GROUND,90,90],['stein',700,GROUND-90,90,90],['stein',700,GROUND-180,90,80],P(840),['kiste',1080,GROUND,70,70],['kiste',1080,GROUND-70,70,70],P(1080,140),P(1240)]},
 {id:'1c',stage:1,name:'Der Kistenturm',tip:'Triff den Turm hoch oben, dann fällt mehr als eine Puppe.',arrows:['pfeil','pfeil','pfeil'],parts:[['kiste',860,GROUND,64,64],['kiste',1020,GROUND,64,64],['brett',940,GROUND-64,240,18],['kiste',880,GROUND-82,60,60],['kiste',1000,GROUND-82,60,60],P(940,82),['brett',940,GROUND-160,200,18],P(910,178),P(1200)]},
 {id:'2a',stage:2,name:'Das gespannte Seil',tip:'Die Puppen stehen hinter Stein. Aber über ihnen hängt ein Stamm.',arrows:['pfeil','pfeil','pfeil'],parts:[['stein',800,GROUND,60,130],['stein',800,GROUND-130,60,110],['stein',1090,GROUND,60,130],['stein',1090,GROUND-130,60,60],P(895),P(995),['balken',945,430,230,46]],ropes:[[860,150,6,-95,0],[1030,150,6,95,0]]},
 {id:'2b',stage:2,name:'Pulverkammer',tip:'Heu brennt, und das Feuer springt auf das Fass daneben über.',arrows:['brand','brand','pfeil'],parts:[['heu',775,GROUND,80,70],['heu',775,GROUND-70,80,70],['pulver',845,GROUND,50,60],P(925),P(1025),['brett',945,GROUND-140,390,18],['stein',1040,GROUND-158,60,40],P(880,158),['kiste',1110,GROUND,70,70],['kiste',1110,GROUND-70,70,70],P(1290),['heu',1225,GROUND,70,70]]},
 {id:'2c',stage:2,name:'Rollende Fässer',tip:'Gib den Fässern oben auf der Rampe einen Stoß.',arrows:['schwer','schwer','pfeil'],parts:[['fest',740,GROUND,150,250,{fixed:true}],['fest',950,GROUND-180,300,20,{fixed:true,a:.32}],['fass',705,GROUND-250,60,60],['fass',772,GROUND-250,60,60],P(1130),P(1200),P(1290),['stein',1370,GROUND,60,120]]},
 {id:'3a',stage:3,name:'Scheiben im Wind',tip:'Der Wind drückt jeden Pfeil zurück. Halte stärker dagegen.',wind:-260,arrows:['pfeil','pfeil','pfeil','pfeil','pfeil'],parts:[['scheibe',760,470,64,64],['scheibe',1000,390,64,64],['scheibe',1230,520,64,64]],ropes:[[760,190,0,0,-28],[1000,150,1,0,-28],[1230,210,2,0,-28]],swing:true},
 {id:'3b',stage:3,name:'Drei auf einen Streich',tip:'Teile den Dreifachpfeil kurz vor den Türmen.',arrows:['dreifach','dreifach','dreifach'],parts:[['stein',900,GROUND,60,120],P(900,120),['stein',1040,GROUND,60,120],['stein',1040,GROUND-120,60,120],P(1040,240),['stein',1180,GROUND,60,120],P(1180,120),P(1300),P(970)]},
 {id:'3c',stage:3,name:'Die Übungsburg',tip:'Suche zuerst die Schwachstelle. Nicht jeder Pfeil muss eine Puppe treffen.',wind:-90,arrows:['schwer','brand','pfeil','dreifach','pfeil'],parts:[['stein',760,GROUND,70,110],['stein',760,GROUND-110,70,100],P(760,210),['kiste',900,GROUND,70,70],['pulver',975,GROUND,50,60],['kiste',1050,GROUND,70,70],['brett',975,GROUND-70,240,18],P(930,88),P(1020,88),['kiste',975,GROUND-88,50,50],['balken',975,330,190,44],P(1160),['stein',1240,GROUND,70,120],['kiste',1240,GROUND-120,70,70],P(1240,190),P(1330)],ropes:[[905,130,10,-78,0],[1045,130,10,78,0]]}
].map(t=>Object.freeze(t)));
export const STAGES=Object.freeze([
 Object.freeze({id:1,name:'Schießstand',text:'Drei Aufgaben: gerade schießen, über Deckung schießen, Stapel kippen.'}),
 Object.freeze({id:2,name:'Übungsgelände',text:'Seile, Pulver und Fässer: Nutze, was im Gelände steht.'}),
 Object.freeze({id:3,name:'Meisterschuss',text:'Seitenwind, Dreifachpfeile und eine ganze Übungsburg.'})
]);
const LIMIT=9; // seconds until the last arrow counts as finished
export function createGame(task){
 const bodies=[body({id:'boden',kind:'fest',x:WIDTH/2,y:GROUND+100,shape:box(4000,200),fixed:true,mu:.8})];
 task.parts.forEach(([kind,x,y,w,h,o={}],i)=>{const k=KINDS[kind];bodies.push(Object.assign(body({id:'t'+i,kind,x,y:y-h/2,w0:w,h0:h,shape:k.round?wheel(w/2,12):box(w,h),density:k.density,mu:k.mu,fixed:o.fixed,a:o.a}),{hp:k.hp,down:false}))});
 const w=world(bodies,(task.ropes??[]).map(([x,y,i,ax,ay])=>{const b=bodies[i+1],at={x:ax,y:ay},p=global(b,at);return {pin:{x,y},body:b,at,length:Math.hypot(p.x-x,p.y-y),cut:false}}),task.wind??0);
 if(task.swing)w.ropes.forEach((r,i)=>{impulse(r.body,{x:(i%2?-1:1)*170*r.body.mass,y:0},r.body)});
 return {task,world:w,left:[...task.arrows],flying:[],stuck:[],fx:[],since:0,status:'active'};
}
export const targets=g=>g.world.bodies.filter(b=>KINDS[b.kind].target);
export const standing=g=>targets(g).filter(b=>!b.down).length;
export function busy(g){return g.flying.length>0||g.world.bodies.some(b=>b.burn>0&&!b.dead)||g.since<LIMIT&&g.since>0&&g.world.bodies.some(b=>b.awake&&!b.dead&&!(g.task.swing&&b.kind==='scheibe'))}
export function shoot(g,angle,power){
 if(g.status!=='active'||g.flying.length||!g.left.length)return false;
 const type=g.left.shift(),A=ARROWS[type],a=Math.max(-.35,Math.min(1.4,angle)),v=A.speed*Math.max(.25,Math.min(1,power));
 g.flying.push({type,x:BOW.x+30*Math.cos(a),y:BOW.y-30*Math.sin(a),vx:v*Math.cos(a),vy:-v*Math.sin(a),m:A.m,split:false});g.since=0;g.shotAt=g.world.time;return true;
}
export function split(g){
 const f=g.flying.find(f=>f.type==='dreifach'&&!f.split);if(!f)return false;
 g.flying=g.flying.filter(x=>x!==f).concat([-.16,0,.16].map(d=>{const c=Math.cos(d),s=Math.sin(d);return {...f,split:true,vx:f.vx*c-f.vy*s,vy:f.vx*s+f.vy*c}}));return true;
}
function fell(g,b){if(KINDS[b.kind].target&&!b.down){b.down=true;g.fx.push({kind:'ziel',x:b.x,y:b.y})}}
function destroy(g,b){
 if(b.dead)return;b.dead=true;g.fx.push({kind:KINDS[b.kind].blast?'knall':b.burn>0?'asche':'bruch',x:b.x,y:b.y,body:b.kind});for(const r of g.world.ropes)if(r.body===b)r.cut=true;
 for(const o of g.world.bodies)if(o.im&&!o.dead&&Math.hypot(o.x-b.x,o.y-b.y)<b.reach+o.reach+40)wake(o);
 if(!KINDS[b.kind].blast)return;
 for(const o of g.world.bodies){if(o.dead||!o.im)continue;const dx=o.x-b.x,dy=o.y-b.y-0,d=Math.hypot(dx,dy)||1;if(d>250)continue;const f=1-d/300,j=2600*f*Math.min(1.6,Math.sqrt(o.mass/3));
  impulse(o,{x:dx/d*j,y:dy/d*j-j*.35},{x:o.x,y:o.y+4});if(KINDS[o.kind].target&&d<210)fell(g,o);else hurt(g,o,3000*f)}
}
function hurt(g,b,n){if(b.dead||!Number.isFinite(b.hp))return;if(KINDS[b.kind].target){if(n>b.hp)fell(g,b);return}if(n<b.hp*.25)return;b.hp-=n;if(b.hp<=0)destroy(g,b)}
export function advance(g){
 if(g.status!=='active')return g.status;const w=g.world;w.events.length=0;
 step(w);if(g.shotAt!==undefined)g.since+=STEP;
 for(const e of w.events){hurt(g,e.a,e.j);hurt(g,e.b,e.j)}
 for(const b of w.bodies){if(b.dead){if(KINDS[b.kind].target)fell(g,b);continue}
  if(b.kind==='puppe'&&!b.down&&Math.abs(Math.sin(b.a))>.8)fell(g,b);
  if(b.burn>0){b.burn-=STEP;if(b.burn<=0){for(const o of w.bodies)if(o!==b&&!o.dead&&!(o.burn>0)&&(KINDS[o.kind].burns||KINDS[o.kind].blast)&&Math.abs(o.x-b.x)<(o.w0+b.w0)/2+16&&Math.abs(o.y-b.y)<(o.h0+b.h0)/2+16)o.burn=KINDS[o.kind].blast?.35:.9;b.burn=.001;destroy(g,b);b.burn=0}}}
 for(const f of [...g.flying]){
  const p={x:f.x,y:f.y};f.vy+=GRAVITY*STEP;f.vx+=w.wind*STEP;const q={x:f.x+f.vx*STEP,y:f.y+f.vy*STEP};
  for(const r of w.ropes)if(!r.cut&&crosses(p,q,r.pin,global(r.body,r.at))){r.cut=true;wake(r.body);g.fx.push({kind:'seil',x:q.x,y:q.y})}
  const hit=ray(w.bodies,p,q),v=Math.hypot(f.vx,f.vy);
  if(!hit){f.x=q.x;f.y=q.y;if(f.x<-200||f.x>WIDTH+500||f.y>GROUND+50)g.flying.splice(g.flying.indexOf(f),1);continue}
  const b=hit.body,k=KINDS[b.kind],at={x:p.x+(q.x-p.x)*hit.t,y:p.y+(q.y-p.y)*hit.t};g.flying.splice(g.flying.indexOf(f),1);
  impulse(b,{x:f.vx*f.m,y:f.vy*f.m},at);g.fx.push({kind:'treffer',x:at.x,y:at.y});
  if(b.im||b.id==='boden')g.stuck.push({type:f.type,body:b,at:local(b,at),a:Math.atan2(f.vy,f.vx)-b.a,loose:!k.stick&&b.id!=='boden',t:w.time});
  if(k.target)fell(g,b);
  if(f.type==='brand'&&(k.burns||k.blast))b.burn=k.blast?.15:.9;else if(k.blast)hurt(g,b,v*f.m*1.4);else if(!k.target)hurt(g,b,v*f.m*(f.type==='schwer'?1.3:1));
 }
 if(!standing(g))g.status='passed';else if(!g.left.length&&!busy(g)&&g.since>.4)g.status='failed';
 return g.status;
}
// Flight path of the next arrow without obstacles, for the aiming dots.
export function preview(g,angle,power,seconds){
 const A=ARROWS[g.left[0]??'pfeil'],v=A.speed*Math.max(.25,Math.min(1,power)),out=[];let x=BOW.x+30*Math.cos(angle),y=BOW.y-30*Math.sin(angle),vx=v*Math.cos(angle),vy=-v*Math.sin(angle);
 for(let t=0,i=0;t<seconds&&y<GROUND;t+=STEP,i++){vy+=GRAVITY*STEP;vx+=g.world.wind*STEP;x+=vx*STEP;y+=vy*STEP;if(i%7===6)out.push({x,y})}return out;
}
// Plays one shot to its end; used by the solution search and the tests.
export function play(g,{angle,power,split:at}){
 if(!shoot(g,angle,power))return g.status;let t=0,done=false;
 for(let i=0;i<120*12&&g.status==='active';i++){t+=STEP;if(at&&!done&&t>=at){done=true;split(g)}advance(g);if(!busy(g))break}
 if(g.status==='active'&&!g.left.length&&standing(g))g.status='failed';return g.status;
}
export {moving,global};
