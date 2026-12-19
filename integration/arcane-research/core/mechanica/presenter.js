/* Local presentation only, uses the shared workshop shell. */
(function(root){'use strict';
function goal(p){if(p.revision===root.MechanicaDynamics.revision)return 'Untersuche alle vier Prüfstände. Stelle die Runen ein und vergleiche die Messrollen.';switch(p.taskId){case 'MEC-001':return `Links: ${p.left} N am Haken ${p.arm} m. Rechts: ${p.right} N. Bringe den Balken zur Ruhe.`;case 'MEC-002':return `Last ${p.load} N am festen Arm ${p.loadArm} m. Halte die Last genau im Gleichgewicht; höchstens ${p.limit} N Zugkraft.`;case 'MEC-003':return `Die Zugrune liefert höchstens ${p.cap} N. Wähle den zulässigen Weg mit der geringsten Arbeit und trage sein Werksiegel ein.`;case 'MEC-004':return `Hebe ${p.load} N um ${p.lift} m. Jede Maschine darf höchstens ${p.cap} N Kraft und ${p.maxTravel} m Eingangsweg verlangen.`;case 'MEC-005':return `Trage ${p.load} N bei höchstens ${p.cap.toFixed(2)} kPa Auflagedruck. Lies außerdem den Wasserdruck in ${p.depth} m Tiefe über dem Oberflächendruck.`;case 'MEC-006':return `Antrieb: ${p.input} U/min. Zielrad: ${p.target.toFixed(2)} U/min, ${p.direction?"gleichsinnig":"gegensinnig"} zum Antrieb. Wähle die beiden Räder und gegebenenfalls das Zwischenrad.`;case 'MEC-007':return `Der Fangring liegt ${p.height} m unter der Freigaberune. Bestimme Fallzeit und Falldrift beim Erreichen der Marke (g = 10 m/s²).`;case 'MEC-008':return `Lichtkorn aus ${p.y0} m Höhe. Ringtafel bei x = ${p.x} m und y = ${p.y} m (Öffnung ±${p.tolerance} m). Wähle die zwei Anfangstempi.`;case 'MEC-009':return `Koppelbank: ruhender Wagen ${p.targetMass} kg, gemeinsames Zieldrift ${p.target.toFixed(3)} m/s (gerundet). Abstoßbank: Kugel ${p.launchMass} kg mit +${p.launchSpeed} m/s; Sockel ${p.baseMass} kg. Stelle beide Bilanzen ein.`;case 'MEC-010':return `Spannweite ${p.span} m, Eigenlast ${p.deck} N, Fracht ${p.load} N. Druck je Pfeiler ≤ ${p.cap} kPa, Plattenvorrat ${p.budget} cm², obere Biegewucht ≤ ${p.beamLimit} N·m.`;case 'MEC-011':return `Speicherstein ${p.mass} kg, Erdzugmaß 10 m/s². Hebe ${p.load} N um ${p.lift} m, Zug höchstens ${p.cap} N, Seilweg höchstens ${p.maxTravel} m. Übertragungswerke: rau 50 %, geölt 75 %, Lehrurmaß 100 %.`;case 'MEC-012':return `Laterne ${p.mass} kg, Öffnung ${p.width} cm, Ziel (${p.targetX},${p.targetY}), Dorn (${p.obstacle.join(',')}), Lehrreichweite ${p.reach} Rasterschritte ab Ursprung (Manhattan-Abstand). Kraftvorrat höchstens ${p.forceLimit} N.`;}}
function controls(p,a,ui,wrap){
 if(p.revision===root.MechanicaDynamics.revision){
  const dyn=root.MechanicaDynamics;wrap.style.display='grid';wrap.style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,250px),1fr))';
  for(const station of dyn.stations){
   const f=document.createElement('fieldset'),legend=document.createElement('legend'),prompt=document.createElement('p');
   f.style.minWidth='0';f.style.border='1px solid #806c48';f.style.borderRadius='8px';f.style.padding='10px';f.dataset.station=station.id;
   legend.textContent=station.title;prompt.textContent=station.prompt(p.data[station.id]);f.append(legend,prompt);
   for(const [key,label,values] of station.fields(p.data[station.id]))f.append(ui.selectField(label,values,a[key],v=>a[key]=Number(v)));
   wrap.append(f);
  }return;
 }
 for(const [key,label,values] of root.MechanicaModel.fields(p)){
 const el=ui.selectField(label,values,a[key],v=>a[key]=Number(v));
 if(key==='route')for(const [i,opt] of [...el.querySelector('select').options].entries())opt.textContent=p.routes[i].name;
 wrap.append(el);}}
function render(p,a,r,v,ui){if(p.revision===root.MechanicaDynamics.revision)return renderDynamics(p,a,r,v,ui);const {svg,table}=ui,m=r.measurement;
 const S=svg('svg',{viewBox:'0 0 400 205',class:'chart',role:'img','aria-label':'Schematische Versuchsbank; genaue Werte stehen in der Messrolle darunter'});
 const line=(x,y,x2,y2,stroke='#e7c68a',w=2,dash='')=>S.append(svg('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash}));
 const rect=(x,y,width,height,fill,stroke='#e7c68a')=>S.append(svg('rect',{x,y,width,height,rx:3,fill,stroke,'stroke-width':1.4}));
 const text=(x,y,t,fill='#f4efe5',size=11,anchor='middle')=>{const el=svg('text',{x,y,fill,'font-size':size,'text-anchor':anchor});el.textContent=t;S.append(el);};
 const circle=(cx,cy,r,fill,stroke='#e7c68a')=>S.append(svg('circle',{cx,cy,r,fill,stroke,'stroke-width':1.5}));
 if(p.taskId==='MEC-001'||p.taskId==='MEC-002'){
  const isScale=p.taskId==='MEC-001',leftArm=isScale?p.arm:p.loadArm,rightArm=isScale?a.slot:a.arm,lf=isScale?p.left:p.load,rf=isScale?p.right:a.force,delta=isScale?m.right-m.left:m.actual-m.need,angle=Math.sign(delta)*Math.min(12,Math.abs(delta)*(isScale?3:.2))*Math.PI/180;
  const point=distance=>[200+distance*34*Math.cos(angle),72+distance*34*Math.sin(angle)];
  const l=point(-4),rr=point(4);line(...l,...rr,'#b78345',8);S.append(svg('path',{d:'M200 78 L182 122 L218 122 Z',fill:'#695b48',stroke:'#e7c68a'}));line(50,72,350,72,'#536674',1,'3 4');
  for(let i=-4;i<=4;i++)if(i){const [x,y]=point(i);circle(x,y,3,'#101820');text(x,y-10,Math.abs(i),'#c6d6de',9);}
  for(const [arm,force,col] of [[-leftArm,lf,'#d7ad71'],[rightArm,rf,'#83e3e3']]){const [x,y]=point(arm);line(x,y,x,y+34,col,2);rect(x-17,y+34,34,25,col,'#101820');text(x,y+51,`${force} N`,'#101820',9);}
  text(200,153,delta===0?'Gleichgewicht':delta>0?'Rechte Drehwucht überwiegt':'Linke Drehwucht überwiegt',delta===0?'#83e3e3':'#e7c68a',13);
  text(200,177,isScale?`M links ${m.left} N·m · rechts ${m.right} N·m`:`Last ${m.need} N·m · Kraft ${m.actual} N·m`);
  v.append(S,table(['Messrune','Links / Last','Rechts / Kraft'],[['Kraftsiegel',lf+' N',rf+' N'],['Hebelarm',leftArm+' m',rightArm+' m'],['Drehwucht',String(isScale?m.left:m.need)+' N·m',String(isScale?m.right:m.actual)+' N·m']]));
 }else if(p.taskId==='MEC-003'){
  const max=Math.max(...p.routes.map(x=>x.dist));p.routes.forEach((route,i)=>{const y=36+i*60,x1=25,x2=25+320*route.dist/max,col=i===a.route?'#e7c68a':'#536674';text(25,y-13,route.name,'#f4efe5',11,'start');line(x1,y,x2,y,col,8);for(let x=x1;x<x2;x+=16)line(x,y-4,x,y+4,'#101820',1);if(i===a.route){rect(x1+4,y-15,28,21,'#b78345');circle(x1+10,y+8,4,'#192832');circle(x1+26,y+8,4,'#192832');}text(x2,y+22,`${route.dist} m · ${route.force} N`,'#c6d6de',10,'end');});
  v.append(S,table(['Wegtafel','Kraft','Weg','Grenze'],p.routes.map((route,i)=>[`${i===a.route?'› ':''}${route.name}`,route.force+' N',route.dist+' m',route.force<=p.cap?'zulässig':'zu schwer'])));
  const note=document.createElement('p');note.className='readout';note.textContent=`Werkrune deiner Fahrt: ${m.work} J · deine Angabe: ${a.work} J.`;v.append(note);
 }else if(p.taskId==='MEC-004'){
  text(100,16,'Seilbank','#e7c68a',13);text(300,16,'Flüssigkeitskraftbank','#e7c68a',13);
  line(15,35,185,35,'#b78345',7);const n=a.strands;
  for(let i=0;i<n;i++){const x=63+i*23;line(x,40,x,105,'#e7c68a',2);circle(x,42,5,'#67583c');}
  rect(48,105,106,13,'#695b48');line(101,118,101,135);rect(73,135,56,30,'#b78345');text(101,154,`${p.load} N`,'#101820');text(100,183,`${n} ${n===1?'tragender Strang':'tragende Stränge'}`);
  const width=20*a.area/p.inputArea;rect(225,85,22,68,'#254f65');rect(295-width/2,85,width,68,'#254f65');line(236,153,295,153,'#83e3e3',9);line(295,153,295,138,'#83e3e3',9);line(236,50,236,96,'#e7c68a',5);line(295,50,295,96,'#e7c68a',5);rect(222,94,28,6,'#a8b7bd');rect(295-width/2-2,94,width+4,6,'#a8b7bd');rect(270,32,50,20,'#b78345');text(295,46,`${p.load} N`,'#101820',10);text(236,74,'A₁', '#f4efe5');text(295,74,'A₂');text(300,183,`${p.inputArea} → ${a.area} cm²`);
  v.append(S,table(['Messrune','Seilbank','Flüssigkeit'],[['Eingangskraft',m.ropeForce.toFixed(1)+' N',m.fluidForce.toFixed(1)+' N'],['Nötiger Eingangsweg',m.ropeTravel+' m',m.fluidTravel+' m'],['Soll-Arbeit',m.work+' J',m.work+' J'],['Prüfgrenzen',m.ropeOK?'erfüllt':'verfehlt',m.fluidOK?'erfüllt':'verfehlt']]));const note=document.createElement('p');note.className='small';note.textContent=`Drucksiegel bei idealem Lastgleichgewicht: ${(m.pressure/1000).toFixed(1)} kPa. Die Skizzen zeigen tragende Stränge und Kolbenflächen, keine vollständigen Seilführungs- oder Konstruktionspläne.`;v.append(note);
 }else if(p.taskId==='MEC-005'){
  text(100,16,'Tragplatte','#e7c68a',13);text(300,16,'Wasserschacht','#e7c68a',13);
  rect(15,145,170,25,'#4e4c40');const w=120*a.area/400;rect(100-w/2,135,w,10,m.safe?'#83e3e3':'#d46c5d');rect(70,65,60,70,'#7c7568');text(100,103,p.load+' N');text(100,188,`${a.area} cm² · ${m.ground.toFixed(1)} kPa`,m.safe?'#83e3e3':'#ffb08d');
  rect(245,30,110,145,'#254f65');line(245,30,355,30,'#83e3e3',3);for(let i=1;i<=5;i++){const y=30+27*i;line(245,y,355,y,'#536674',1,'3 4');text(237,y+4,i+' m','#c6d6de',10,'end');}const y=30+27*p.depth;circle(300,y,8,'#83e3e3');text(300,194,`Messrune: ${m.water} kPa`);
  v.append(S,table(['Messrune','Wert','Vorgabe'],[['Auflagedruck',m.ground.toFixed(2)+' kPa','≤ '+p.cap.toFixed(2)+' kPa'],['Wasserdruck über Oberfläche',m.water+' kPa',a.pressure+' kPa eingetragen']]));
 }else if(p.taskId==='MEC-006'){
  const r1=a.driver*1.1,r2=a.driven*1.1,ri=18,total=2*r1+2*r2+(a.idler?2*ri:0),x=200-total/2+r1,y=90,x2=x+r1+r2+(a.idler?2*ri:0);
  function gear(cx,r,z,col,clockwise){circle(cx,y,r,col);circle(cx,y,5,'#13232e');for(let i=0;i<z;i++){const t=2*Math.PI*i/z;line(cx+(r-4)*Math.cos(t),y+(r-4)*Math.sin(t),cx+(r+3)*Math.cos(t),y+(r+3)*Math.sin(t),'#e7c68a',2);}text(cx,y+4,clockwise?'↻':'↺','#f4efe5',17);text(cx,y+r+22,`${z} Zähne`,'#f4efe5',10);}
  gear(x,r1,a.driver,'#805c35',true);if(a.idler)gear(x+r1+ri,ri,16,'#466b7b',false);gear(x2,r2,a.driven,'#385d65',m.same);text(200,20,'Schematisches Räderwerk · Außenverzahnung','#e7c68a',12);text(200,190,`${p.input} → ${m.speed.toFixed(2)} U/min · ${m.same?'gleichsinnig':'gegensinnig'}`);
  v.append(S,table(['Messrune','Ist','Soll'],[['Umlaufmaß',m.speed.toFixed(2)+' U/min',p.target.toFixed(2)+' U/min'],['Drehsinn',m.same?'gleichsinnig':'gegensinnig',p.direction?'gleichsinnig':'gegensinnig']]));
 }else if(p.taskId==='MEC-007'){
  const scale=142/p.height,top=28,bottom=170;rect(115,top,170,142,'#182a36');line(115,bottom,285,bottom,'#83e3e3',4);text(200,16,'Fallturm','#e7c68a',13);text(200,190,`Fangring · ${p.height} m`);
  for(let t=0;t<=m.actualTime;t++){let y=top+5*t*t*scale;line(120,y,180,y,'#536674',1,'3 4');text(109,y+4,t+' s','#c6d6de',9,'end');}const y=top+Math.min(p.height,m.distance)*scale;circle(185,y,8,'#a8b7bd');circle(215,y,8,'#b78345');text(290,y+4,a.time+' s','#f4efe5',10,'start');
  v.append(S,table(['Messrune','Berechneter freier Fall','Deine Vorgabe'],[['Fallweg',m.distance+' m',p.height+' m Fangtiefe'],['Falldrift',m.speed+' m/s',a.speed+' m/s'],['Zeit',a.time+' s','Fangzeit unbekannt']]));
 }else if(p.taskId==='MEC-008'){
  const maxX=Math.max(p.x+2,a.vx*m.landingTime),maxY=Math.max(p.y+p.tolerance+2,p.y0+a.vy*a.vy/(2*p.g)+1),X=x=>25+345*x/maxX,Y=y=>174-145*y/maxY;
  line(25,174,380,174,'#536674',2);line(25,174,25,24,'#536674',2);const path=[];for(let i=0;i<=60;i++){let t=m.landingTime*i/60;path.push(`${i?'L':'M'}${X(a.vx*t)} ${Y(p.y0+a.vy*t-.5*p.g*t*t)}`);}S.append(svg('path',{d:path.join(' '),fill:'none',stroke:'#e7c68a','stroke-width':2.5}));
  line(X(p.x),Y(0),X(p.x),Y(p.y+p.tolerance+1),'#536674',1,'3 4');rect(X(p.x)-5,Y(p.y+p.tolerance),10,Y(p.y-p.tolerance)-Y(p.y+p.tolerance),'none','#83e3e3');if(m.height>0)circle(X(p.x),Y(m.height),4,r.ok?'#83e3e3':'#ffb08d');text(200,16,'Lichtspur und Ringtafel','#e7c68a',13);text(200,195,`Ring: ${p.x} m / ${p.y} m · Spur: ${m.height.toFixed(2)} m`);
  v.append(S,table(['Messrune','Wert'],[['Zeit zur Ringtafel',m.time.toFixed(2)+' s'],['Höhe der freien Spur dort',m.height.toFixed(2)+' m'],['Ringöffnung',`${p.y-p.tolerance}–${p.y+p.tolerance} m`],['Bodenlicht',m.height>0?'noch nicht erreicht':'vor oder an der Ringtafel erreicht']]));
 }else if(p.taskId==='MEC-009'){
  text(200,17,'Koppelbank · vor und nach dem Stoß','#e7c68a',13);line(30,65,370,65,'#536674',4);rect(45,34,52,30,'#b78345');text(71,52,a.mass+' kg','#101820');rect(140,34,52,30,'#a8b7bd');text(166,52,p.targetMass+' kg','#101820');text(108,28,'→ '+a.speed+' m/s','#83e3e3',10);rect(265,34,90,30,'#385d65');line(309,35,309,62);text(310,52,m.after.toFixed(2)+' m/s');
  text(200,100,'Abstoßbank · vorzeichenbehaftete Schwünge','#e7c68a',13);line(30,157,370,157,'#536674',4);rect(125,132,48,25,'#b78345');circle(235,140,12,'#83e3e3');text(149,122,'← '+Math.abs(a.recoil)+' m/s');text(235,122,'→ '+p.launchSpeed+' m/s');text(200,185,'Impulssumme '+m.recoilTotal+' kg·m/s');
  v.append(S,table(['Messrune','Wert'],[['Gemeinsame Drift',m.after.toFixed(3)+' m/s'],['Zieldrift',p.target.toFixed(3)+' m/s'],['Schwung vor Kopplung',m.before+' kg·m/s'],['Umgewandelte Bewegungsenergie',m.energyLoss.toFixed(1)+' J'],['Abstoßbilanz',m.recoilTotal+' kg·m/s']]));
 }else if(p.taskId==='MEC-010'){
  const x=45+310*a.position/p.span;rect(20,157,360,29,'#254f65');line(45,70,355,70,'#b78345',10);rect(x-19,32,38,33,'#695b48');text(x,51,p.load+' N');for(const [xx,area,press] of [[45,a.leftArea,m.lp],[355,a.rightArea,m.rp]]){rect(xx-10,76,20,68,'#695b48');rect(xx-area/20,144,area/10,12,press<=p.cap?'#83e3e3':'#d46c5d');text(xx,116,press.toFixed(1)+' kPa','#f4efe5',10);}text(200,18,'Gildenbrücke · statische Lehrbank','#e7c68a',13);text(200,194,'Fundamentvorrat '+m.area+' / '+p.budget+' cm²');v.append(S,table(['Messrune','Links','Rechts'],[['Stützkraft',m.left.toFixed(1)+' N',m.right.toFixed(1)+' N'],['Druck',m.lp.toFixed(1)+' kPa',m.rp.toFixed(1)+' kPa'],['Fläche',a.leftArea+' cm²',a.rightArea+' cm²'],['Biegewucht-Obergrenze',m.moment.toFixed(1)+' N·m','≤ '+p.beamLimit+' N·m']]));
 }else if(p.taskId==='MEC-011'){
  text(200,18,'Speicherstein → Übertragungswerk → Seilbank','#e7c68a',13);const energy=[m.energy,m.available,m.need],names=['Speicher','Nutzwerk','Bedarf'],max=Math.max(...energy,1);energy.forEach((value,i)=>{const x=15+130*i;rect(x,120-80*value/max,100,80*value/max,i===2?'#b78345':'#385d65');text(x+50,138,names[i]);text(x+50,154,value+' J');if(i<2)text(x+116,90,'→','#83e3e3',18);});text(200,188,'Seilbank: '+a.ratio+' Stränge · '+m.travel+' m Zugweg');v.append(S,table(['Messrune','Ist','Grenze'],[['Werkvorrat',m.available+' J','≥ '+m.need+' J'],['Zugkraft',m.force.toFixed(1)+' N','≤ '+p.cap+' N'],['Seilweg',m.travel+' m','≤ '+p.maxTravel+' m'],['Verlustwerk',(m.energy-m.available)+' J','in Wärme / innere Energie']]));
 }else if(p.taskId==='MEC-012'){
  const X=x=>50+x*55,Y=y=>168-y*25;for(let x=0;x<=4;x++)for(let y=0;y<=5;y++){rect(X(x)-19,Y(y)-10,38,20,x+y<=p.reach?'#25404c':'#121b23','#536674');}line(X(0),Y(0),X(4),Y(0),'#536674');const pts=m.way.map(([x,y])=>X(x)+','+Y(y)).join(' ');S.append(svg('polyline',{points:pts,fill:'none',stroke:m.blocked||m.far?'#d46c5d':'#83e3e3','stroke-width':3}));rect(X(p.obstacle[0])-12,Y(p.obstacle[1])-9,24,18,'#d46c5d');text(X(p.obstacle[0]),Y(p.obstacle[1])+3,'×');circle(X(0),Y(0),8,'#b78345');circle(X(p.targetX),Y(p.targetY),8,'#83e3e3');text(200,16,'Lehrkreis der Ätherischen Hand','#e7c68a',13);text(200,194,'Gold: Start · Türkis: Ziel · Rot: Dorn');v.append(S,table(['Prüfsiegel','Wert'],[['Pfad',m.blocked?'Dorn berührt':'frei'],['Reichweite',m.far?'überschritten':'eingehalten'],['Griffweite',a.grip+' / '+p.width+' cm'],['Kraftvorrat',a.force+' N (Bedarf '+p.mass*10+' N)']]));
 }
}
// Live schematic views share the same numeric measurements used by the
// authoritative model. Each arrow describes a signed quantity, not particles
// or a decorative combat effect. All four stations use the existing shell.
function renderDynamics(p,a,r,v,{svg,table}){
 const dyn=root.MechanicaDynamics,m=r.measurement;
 const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(2);
 const make=(station,draw,rows)=>{
  const panel=document.createElement('section'),title=document.createElement('h3');
  panel.dataset.dynamics=station.id;title.textContent=station.title+' · '+station.law;
  const S=svg('svg',{viewBox:'0 0 400 150',class:'chart',role:'img','aria-label':station.title+'; genaue Werte in der Messrolle'});
  const line=(x,y,x2,y2,stroke,w=2)=>S.append(svg('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':w}));
  const text=(x,y,t,fill='#f4efe5')=>{const el=svg('text',{x,y,fill,'font-size':'11','text-anchor':'middle'});el.textContent=t;S.append(el);};
  const wagon=(x,y,label,color='#b78345')=>{S.append(svg('rect',{x:x-22,y:y-24,width:44,height:22,rx:4,fill:color,stroke:'#e7c68a'}),svg('circle',{cx:x-14,cy:y,r:4,fill:'#536674'}),svg('circle',{cx:x+14,cy:y,r:4,fill:'#536674'}));text(x,y-10,label,'#101820');};
  const arrow=(x,y,value,max,unit,color)=>{const end=x+62*value/Math.max(max,1);line(x,y,end,y,color,3);if(value){const dir=Math.sign(value);S.append(svg('path',{d:`M ${end-dir*7} ${y-5} L ${end} ${y} L ${end-dir*7} ${y+5}`,fill:'none',stroke:color,'stroke-width':2}));}else S.append(svg('circle',{cx:x,cy:y,r:3,fill:color}));text(x,y-7,fmt(value)+' '+unit,color);};
  draw({line,text,wagon,arrow});panel.append(title,S,table(['Messgröße','Ist / Ziel'],rows));v.append(panel);
 };
 for(const station of dyn.stations){
  const d=p.data[station.id],q=m[station.id];if(!q)continue;
  if(station.id==='inertia'||station.id==='acceleration'){
   make(station,({line,text,wagon,arrow})=>{
    const fmax=Math.max(Math.abs(q.force),Math.abs(d.force??0),Math.abs(a.inertiaForce??0),1),vmax=Math.max(Math.abs(q.start),Math.abs(q.end),1);line(22,70,378,70,'#536674',3);wagon(100,70,d.mass+' kg');wagon(300,70,d.mass+' kg','#83e3e3');
    text(100,18,'Beginn');text(300,18,'nach '+d.time+' s');arrow(100,97,q.start,vmax,'m/s','#83e3e3');arrow(300,97,q.end,vmax,'m/s','#83e3e3');arrow(200,137,q.force,fmax,'N','#e7c68a');text(200,82,'resultierende Kraft');
   },[['Resultierende Kraft',fmt(q.force)+' N'],['Beschleunigung',fmt(q.acc)+' m/s²'],['Drift nach Messzeit',fmt(q.end)+' m/s'],[station.id==='inertia'?'Deine Vorhersage':'Zieldrift',fmt(q.predicted??q.target)+' m/s']]);
  }else if(station.id==='reaction'){
   make(station,({line,text,wagon,arrow})=>{line(20,72,380,72,'#536674',3);const left=q.forceA<0?100:300,right=400-left;wagon(left,72,d.massA+' kg');wagon(right,72,d.massB+' kg','#83e3e3');const f=Math.max(Math.abs(q.forceA),Math.abs(q.forceB),1),speed=Math.max(Math.abs(q.vA),Math.abs(q.vB),1);arrow(left,36,q.forceA,f,'N','#e7c68a');arrow(right,36,q.forceB,f,'N','#e7c68a');arrow(left,110,q.vA,speed,'m/s','#83e3e3');arrow(right,110,q.vB,speed,'m/s','#83e3e3');text(200,145,'Impulssumme '+fmt(q.p)+' kg·m/s');},[['Kraft am ersten Körper',fmt(q.forceA)+' N'],['Kraft am zweiten Körper',fmt(q.forceB)+' N'],['Rücklauf des zweiten Körpers',fmt(q.vB)+' m/s'],['Impulssumme',fmt(q.p)+' kg·m/s']]);
  }else{
   make(station,({line,text,wagon,arrow})=>{line(20,58,380,58,'#536674',3);line(20,128,380,128,'#536674',3);wagon(100,58,'I + II');text(300,14,'vollständig gekoppelt');wagon(120,128,d.m1+' kg');wagon(280,128,d.m2+' kg','#83e3e3');const max=Math.max(Math.abs(a.coupledSpeed),Math.abs(a.elasticV1),Math.abs(a.elasticV2),1);arrow(280,44,a.coupledSpeed,max,'m/s','#83e3e3');arrow(120,100,a.elasticV1,max,'m/s','#83e3e3');arrow(280,100,a.elasticV2,max,'m/s','#83e3e3');text(200,145,'ideal elastisch');},[['Impuls vor dem Stoß',fmt(q.p)+' kg·m/s'],['Impuls gekoppelt / elastisch',fmt(q.pCoupled)+' / '+fmt(q.pElastic)+' kg·m/s'],['Bewegungsenergie vorher',fmt(q.E)+' J'],['Bewegungsenergie gekoppelt / elastisch',fmt(q.Ec)+' / '+fmt(q.Ee)+' J']]);
  }
 }
}
root.MechanicaPresenter={goal,controls,render};})(globalThis);
