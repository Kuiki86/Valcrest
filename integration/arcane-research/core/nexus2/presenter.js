(function(){'use strict';
const N=Nexus2,C=NexusCatalog,$=id=>document.getElementById(id),put=(id,t)=>{$(id).textContent=t;};
const ns='http://www.w3.org/2000/svg',svg=(name,attrs={})=>{const e=document.createElementNS(ns,name);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
const info=new Map(C.aspects.map(a=>[a.id,a])),color={ARC:'#c5a1ff',MEC:'#d9b677',ELE:'#80e0f0',OPT:'#fff2a1',ALC:'#99d7ab',THE:'#f39b87',MAT:'#b3bdcc',VIT:'#8ed19a'};
const label=a=>info.get(a)?.name??a, rules=[
 'Verbinde Ursprung und Ziel entlang der Pfeile. Wähle eine passende Zwischentafel.',
 'Verbinde beide Zieltafeln mit demselben Ursprung. Teile Zwischenwege, wo es möglich ist.',
 'Ergänze die fehlende Fachtafel. Lies die Beziehungen in Pfeilrichtung.',
 'Vervollständige den gerichteten Zusammenhang mit der passenden stabilisierenden Zwischentafel. Beachte das Lehrmodell und seine Randbedingungen.',
 'Finde den kürzesten zulässigen Weg. Die Zahl der Tafeln ist auf das unabhängig ermittelte Minimum begrenzt.',
 'Eine falsche Tafel wurde eingesetzt. Ersetze sie und vervollständige den gerichteten Weg.',
 'Verwende nur Beziehungen, die im angegebenen Lehrmodell eine Ursache und Wirkung beschreiben.',
 'Schließe den Kreislauf von Flüssigkeit über Dampf und Kondensation zurück zur Flüssigkeit. Er verbindet drei unterschiedliche Tafeln.',
 'Führe beide Ursprungstafeln zu einem gemeinsamen Knoten. Beide Richtungen müssen stimmen.',
 'Verbinde beide unterschiedlichen Ziele, belege alle markierten Pflichtknoten und minimiere die Tafeln.'];
let p,a={},history=[],h=0,selected=null,observed=new Set(),researched=new Set(),native=null,nativeView=null;
const board=$('n2-board'),rack=$('n2-rack');
const partOf=k=>p?.components?.findIndex(c=>c.cells.includes(k))??-1;
const partLabel=i=>['Teilnetz I','Teilnetz II'][i]??'';
const partColor=i=>['#79cfc4','#c0a3ed'][i]??'#89c8d6';
let bounds=null,view=null,drag=null,ghost=null,highlight=null;const pointers=new Map();let gesture=null;
const add=(el,v,t)=>{let o=document.createElement('option');o.value=v;o.textContent=t;el.append(o);};
const typeLabel=i=>i===8?'Sphärenbindung':C.types[i];
C.types.forEach((v,i)=>add($('n2-type'),i,typeLabel(i)));for(let i=1;i<=5;i++)add($('n2-tier'),i,['','I · Grundlagen','II · Zusammenhänge','III · Anwendung','IV · Vertiefung','V · Meisterforschung'][i]);
function allowedTiers(){let min=N.minTiers[+$('n2-type').value];for(const o of $('n2-tier').options)o.disabled=+o.value<min;if(+$('n2-tier').value<min)$('n2-tier').value=min;}
function start(){allowedTiers();let seed=$('n2-seed').valueAsNumber;try{p=N.generate(+$('n2-type').value,+$('n2-tier').value,seed);}catch(e){put('n2-status','Ungültiges Versuchssiegel oder Lehrfeld.');return;}clearDrag();pointers.clear();gesture=null;bounds=null;view=null;a={...p.initial};history=[];h=0;selected=Object.keys(p.slots)[0];$('n2-hints').replaceChildren();$('n2-hint').disabled=false;put('n2-status','');put('n2-goal',rules[p.type]+(p.advanced?' Verknüpfe mehrere Disziplinen. Verschiedene Fachtafeln und Feldwege können zu denselben Erkenntnissen führen.':'') );put('n2-profile',`${p.advanced?'Vertieftes Lehrnetz · ':''}Stufe ${p.tier} · Radius ${p.radius} · ${Valcrest.hex(p.radius).length} Hexfelder, davon ${Object.keys(p.slots).length} belegbar · ${p.causal?'nur Ursache → Wirkung':'gerichtete Lehrbeziehungen'}`);palette();draw();relations();}
function palette(){
 const ids=new Set(Object.values(p.slots).flatMap(s=>s.allowed));
 rack.replaceChildren();for(const id of ids){const btn=document.createElement('button');btn.type='button';btn.className='n2-tile';btn.dataset.aspect=id;btn.setAttribute('aria-label',`Runentafel ${label(id)} einsetzen`);btn.append(ResearchVisuals.icon('n2-aspect-'+id,0,0,28),document.createTextNode(label(id)));rack.append(btn);}
 const cost=nativeView?.cost??NexusPlacement.quote(p.tier);const extra=Object.keys(cost).filter(k=>k!=='staub').map(k=>cost[k]+' '+NexusPlacement.names[k]).join(', ');if(nativeView)put('n2-materials',Object.entries(cost).map(([k,v])=>v+' '+NexusPlacement.names[k]+' (Bestand '+(nativeView.materials[k]??0)+')').join(' · ')+' · Verbrauch beim Einsetzen');else put('n2-materials','Lehrvorschau · 1 Arkanstaub pro neuer Tafel'+(extra?' · einmalig je Rätsel: '+extra:'')+' · hier kein Materialverbrauch.');rack.scrollTop=0;updateRackNav();selection();
}
function updateRackNav(){const overflow=rack.scrollHeight>rack.clientHeight+1;$('n2-rack-nav').hidden=!overflow;$('n2-rack-prev').disabled=rack.scrollTop<=1;$('n2-rack-next').disabled=rack.scrollTop+rack.clientHeight>=rack.scrollHeight-1;}
rack.addEventListener('scroll',updateRackNav,{passive:true});new ResizeObserver(updateRackNav).observe(rack);$('n2-rack-prev').onclick=()=>rack.scrollBy(0,-rack.clientHeight);$('n2-rack-next').onclick=()=>rack.scrollBy(0,rack.clientHeight);
function selection(){put('n2-selected',selected?`${stage?'':`Feld ${selected} · `}${C.fieldTypes[p.slots[selected].kind]}`:'Feld wählen');$('n2-remove').disabled=!selected||!a[selected];}
function changed(){put('n2-status','');document.dispatchEvent(new CustomEvent('valcrest:nexus-edited'));}
function edit(k,v){if(!p?.slots[k])return false;if(native){selected=k;return nativeEdit({kind:'place',key:k,aspect:v});}let old=a[k]??'';if(v===old)return false;if(v&&!p.slots[k].allowed.includes(v)){put('n2-status','Diese Runentafel passt nicht in das gewählte Hex.');return false;}history.push({...a});if(v)a[k]=v;else delete a[k];selected=k;draw();selection();changed();return true;}
function select(k,focus=false){if(!p.slots[k])return;selected=k;selection();draw(focus?k:undefined);}
// All camera coordinates are in the original SVG space, including after redraw.
function applyView(x,y,scale){if(!bounds)return;scale=Math.max(1,Math.min(3.5,scale));const w=bounds.w/scale,h=bounds.h/scale;x=Math.max(bounds.x,Math.min(bounds.x+bounds.w-w,x));y=Math.max(bounds.y,Math.min(bounds.y+bounds.h-h,y));view={x,y,w,h,scale};board.setAttribute('viewBox',`${x} ${y} ${w} ${h}`);}
function fit(){if(stage)return frameField();if(bounds)applyView(bounds.x,bounds.y,1);}
function point(x,y){const matrix=board.getScreenCTM();return matrix?new DOMPoint(x,y).matrixTransform(matrix.inverse()):null;}
function zoomAt(x,y,scale){const pos=point(x,y);if(!pos||!view)return;const next=Math.max(1,Math.min(3.5,scale));applyView(pos.x-(pos.x-view.x)*view.scale/next,pos.y-(pos.y-view.y)*view.scale/next,next);}
function targetAt(x,y){const hit=document.elementFromPoint(x,y)?.closest('g[data-key]');return hit&&board.contains(hit)&&p.slots[hit.dataset.key]?hit:null;}
function clearDrag(){ghost?.remove();ghost=null;highlight?.classList.remove('n2-drop-ok','n2-drop-no');highlight=null;drag=null;}
function updateDrag(e){if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;if(!drag.moved){drag.moved=true;ghost=document.createElement('div');ghost.className='n2-ghost';ghost.setAttribute('aria-hidden','true');ghost.append(ResearchVisuals.icon('n2-aspect-'+drag.id,0,0,30),document.createTextNode(label(drag.id)));document.body.append(ghost);}ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';highlight?.classList.remove('n2-drop-ok','n2-drop-no');highlight=targetAt(e.clientX,e.clientY);if(highlight)highlight.classList.add(p.slots[highlight.dataset.key].allowed.includes(drag.id)?'n2-drop-ok':'n2-drop-no');}
let suppressedTile=null;
rack.addEventListener('pointerdown',e=>{const btn=e.target.closest('button[data-aspect]');if(!btn||e.button!==0||drag||pointers.size)return;suppressedTile=null;drag={pointer:e.pointerId,id:btn.dataset.aspect,x:e.clientX,y:e.clientY,moved:false};btn.setPointerCapture(e.pointerId);});
rack.addEventListener('pointermove',e=>{if(drag?.pointer===e.pointerId)updateDrag(e);});
rack.addEventListener('pointerup',e=>{if(drag?.pointer!==e.pointerId)return;updateDrag(e);const {id,moved}=drag;const target=targetAt(e.clientX,e.clientY);clearDrag();if(moved){suppressedTile=id;if(target)edit(target.dataset.key,id);else put('n2-status','Runentafel nicht eingesetzt.');}});
for(const type of ['pointercancel','lostpointercapture'])rack.addEventListener(type,e=>{if(drag?.pointer===e.pointerId){suppressedTile=drag.moved?drag.id:null;clearDrag();}});
rack.addEventListener('click',e=>{const btn=e.target.closest('button[data-aspect]');if(!btn)return;const id=btn.dataset.aspect;if(e.detail!==0&&suppressedTile===id){suppressedTile=null;return;}if(selected)edit(selected,id);});
// Wheel zoom at the cursor. Touch uses a captured two-pointer pinch and a
// one-pointer pan. A pinch (even after one finger is released) never selects.
board.addEventListener('wheel',e=>{if(!view)return;e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?board.clientHeight:1);zoomAt(e.clientX,e.clientY,view.scale*Math.exp(-delta*.002));},{passive:false});
function beginGesture(suppress=false){const ps=[...pointers.values()];if(!ps.length){gesture=null;return;}const first=ps[0],second=ps[1];const x=second?(first.x+second.x)/2:first.x,y=second?(first.y+second.y)/2:first.y;const pos=point(x,y),matrix=board.getScreenCTM();if(!pos||!matrix||!view)return;gesture={x,y,anchor:pos,v:{...view},distance:second?Math.max(1,Math.hypot(first.x-second.x,first.y-second.y)):0,px:Math.hypot(matrix.a,matrix.b),py:Math.hypot(matrix.c,matrix.d),moved:suppress||!!second};}
board.addEventListener('pointerdown',e=>{if(!view||e.button!==0||drag||pointers.size>=2)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});board.setPointerCapture(e.pointerId);beginGesture(pointers.size>1);});
board.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!gesture)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const [first,second]=pointers.values();const x=second?(first.x+second.x)/2:first.x,y=second?(first.y+second.y)/2:first.y;const g=gesture;if(!g.moved&&Math.hypot(x-g.x,y-g.y)<5)return;g.moved=true;const next=Math.max(1,Math.min(3.5,second?g.v.scale*Math.hypot(first.x-second.x,first.y-second.y)/g.distance:g.v.scale));const factor=g.v.scale/next;applyView(g.anchor.x-(g.anchor.x-g.v.x+(x-g.x)/g.px)*factor,g.anchor.y-(g.anchor.y-g.v.y+(y-g.y)/g.py)*factor,next);});
function endPointer(e,cancel=false){if(!pointers.has(e.pointerId))return;const tap=!cancel&&pointers.size===1&&gesture&&!gesture.moved&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<5;pointers.delete(e.pointerId);if(pointers.size)beginGesture(true);else gesture=null;if(tap){const target=targetAt(e.clientX,e.clientY);if(target)select(target.dataset.key);}}
board.addEventListener('pointerup',e=>endPointer(e));board.addEventListener('pointercancel',e=>endPointer(e,true));board.addEventListener('lostpointercapture',e=>endPointer(e,true));
$('n2-fit').onclick=fit;
function connectionEffect(...args){const fx=ResearchVisuals.effect(...args);if(fx)fx.setAttribute('transform',fx.getAttribute('transform')+' scale(1.5)');return fx;}
function xy(k){let[q,r]=k.split(',').map(Number);return [78*(q+r/2),68*r];}
function draw(focus){let b=$('n2-board'),r=nativeView?.evaluation??N.evaluate(p,a);b.replaceChildren();let all=Valcrest.hex(p.radius).map(x=>x.join(',')),pts=all.map(xy);let X=Math.max(...pts.map(v=>Math.abs(v[0])))+42,Y=Math.max(...pts.map(v=>Math.abs(v[1])))+43;if(!bounds){bounds={x:-X,y:-Y,w:2*X,h:2*Y};fit();}else applyView(view.x,view.y,view.scale);
 const defs=svg('defs'),arrow=svg('marker',{id:'n2-arrow',markerWidth:6,markerHeight:6,refX:4,refY:3,orient:'auto',markerUnits:'strokeWidth'});arrow.append(svg('path',{d:'M0 0 L6 3 L0 6 Z',fill:'#88e5d7'}));defs.append(arrow);b.append(defs);
 for(let k of all){let[x,y]=xy(k),f=p.fixed[k],s=p.slots[k],v=f?.aspect??a[k],g=svg('g',{transform:`translate(${x} ${y})`,'data-key':k,...(f||s?{}:{class:'n2-blocked'})});let c=info.get(v)?color[info.get(v).discipline]:'#89c8d6';g.append(svg('path',{d:'M0 -43 L37 -21.5 L37 21.5 L0 43 L-37 21.5 L-37 -21.5Z',fill:f?'#3c3023':s?'#213846':'#101920',stroke:k===selected?'#fff5b0':f?'#e7c68a':s?c:'#34434d','stroke-width':k===selected?3:f?2:1.2}));let art=ResearchVisuals.icon('n2-field-'+((f??s)?.kind??'blocked'),-43,-43,86);art.setAttribute('opacity',f||s?'1':'.38');g.append(art);
 if(k===selected)g.append(svg('path',{d:'M0 -43 L37 -21.5 L37 21.5 L0 43 L-37 21.5 L-37 -21.5Z',fill:'none',stroke:'#fff5b0','stroke-width':2.5,'pointer-events':'none'}));
 if(v){observed.add(v);const ico=ResearchVisuals.icon('n2-aspect-'+v,-15,-30,30);ico.style.mixBlendMode='screen';g.append(ico);}
 let tx=svg('text',{x:0,y:v?13:3,'text-anchor':'middle','font-size':v&&label(v).length>12?8:10,fill:f?'#ffe9b8':'#e7eef0',class:v&&label(v).length>12?'n2-name n2-long':'n2-name'});tx.textContent=v?label(v):s?'+':'';g.append(tx);if(f||s){let sub=svg('text',{x:0,y:28,'text-anchor':'middle','font-size':7,fill:'#b7c9d1',class:partOf(k)>=0?'n2-sub n2-net':'n2-sub'});sub.textContent=partOf(k)>=0?partLabel(partOf(k))+' · '+C.fieldTypes[(f??s).kind]:C.fieldTypes[(f??s).kind];if(partOf(k)>=0){sub.setAttribute('fill',partColor(partOf(k)));sub.setAttribute('font-size','6.5');}g.append(sub);}if(s){g.classList.add('nexus-editable');g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-pressed',String(selected===k));g.setAttribute('aria-label',`Feld ${k}: ${v?label(v):'leer'}, ${C.fieldTypes[s.kind]}`);g.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(k,true);}});}b.append(g);}
 const occupied={...Object.fromEntries(Object.entries(p.fixed).map(([k,v])=>[k,v.aspect])),...a};const keys=[...new Set([...Object.keys(p.fixed),...Object.keys(p.slots)])];const arrows=new Set(r.arrows.map(([u,v])=>u+'>'+v));
 const edge=(u,v,id,offset=0)=>{let[x,y]=xy(u),[xx,yy]=xy(v),dx=xx-x,dy=yy-y,d=Math.hypot(dx,dy),nx=-dy/d*offset,ny=dx/d*offset;let x1=x+dx/d*23+nx,y1=y+dy/d*23+ny,x2=xx-dx/d*23+nx,y2=yy-dy/d*23+ny;
  if(id===1||id===2||id===0)b.append(svg('line',{x1:x+dx/d*29+nx,y1:y+dy/d*29+ny,x2:xx-dx/d*29+nx,y2:yy-dy/d*29+ny,stroke:'#88e5d7','stroke-width':1.2,'marker-end':id===0?'none':'url(#n2-arrow)','pointer-events':'none',opacity:.65}));
  else b.append(svg('line',{x1,y1,x2,y2,stroke:id===4?'#ef8f86':'#617786','stroke-width':1,'stroke-dasharray':'2 3','pointer-events':'none',opacity:.65}));
  const fx=connectionEffect('n2-effect-'+id,x1,y1,x2,y2);if(fx)b.append(fx);};
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){let u=keys[i],v=keys[j];if(N.distance(u,v)!==1||p.components&&partOf(u)!==partOf(v))continue;let uv=arrows.has(u+'>'+v),vu=arrows.has(v+'>'+u);
  if(uv&&vu){edge(u,v,r.ok?2:0);continue;}if(uv||vu){edge(uv?u:v,uv?v:u,r.ok?2:1);continue;}
  if(!occupied[u]||!occupied[v])edge(u,v,3);else edge(u,v,4);}
 if(r.ok)for(const k of p.targets){let[x,y]=xy(k);const fx=connectionEffect('n2-effect-5',x-24,y-37,x+24,y-37);if(fx)b.append(fx);}
 
 put('n2-meter',`Tafeln ${r.used}/${p.budget} · Ziele ${r.reached.filter(Boolean).length}/${p.targets.length}${p.cycle?' · Kreislauf '+(r.circle?'geschlossen':'offen'):''}`);$('n2-undo').disabled=nativeView?!nativeView.canUndo:!history.length;if(focus){[...b.querySelectorAll('g[data-key]')].find(x=>x.dataset.key===focus)?.focus();}}
function relations(){const root=$('n2-relations');root.replaceChildren();const parts=p.components??[{cells:[...Object.keys(p.fixed),...Object.keys(p.slots)],context:p.context}];for(const [i,part] of parts.entries()){if(p.components){const heading=document.createElement('p');heading.style.color=partColor(i);heading.textContent=partLabel(i);root.append(heading);}const ids=new Set(part.cells.flatMap(k=>p.fixed[k]?[p.fixed[k].aspect]:p.slots[k]?.allowed??[]));for(const e of C.relationsFor(part.context).filter(e=>ids.has(e.from)&&ids.has(e.to)&&(!p.causal||e.causal))){let q=document.createElement('p');q.textContent=label(e.from)+' → '+label(e.to)+': '+e.label;root.append(q);}} }
function book(){let prefix=$('n2-discipline').value;$('n2-book').replaceChildren();let head=document.createElement('p');head.style.cssText='display:flex;align-items:center;gap:8px';head.append(ResearchVisuals.icon('n2-discipline-'+prefix,0,0,48),document.createTextNode(C.disciplines[prefix]));$('n2-book').append(head);for(const x of C.aspects.filter(x=>x.discipline===prefix)){let q=document.createElement('p');q.style.cssText='display:flex;align-items:center;gap:8px';q.append(ResearchVisuals.icon('n2-aspect-'+x.id,0,0,40),document.createTextNode(`${x.name} · ${researched.has(x.id)?'im Lehrnetz bestätigt':observed.has(x.id)?'in der Vorschau gesehen':'noch nicht gesehen'}`));$('n2-book').append(q);}}
Object.entries(C.disciplines).forEach(([k,v])=>add($('n2-discipline'),k,v));$('n2-discipline').onchange=book;$('n2-registry').ontoggle=book;
$('n2-type').onchange=start;$('n2-tier').onchange=start;$('n2-load').onclick=start;$('n2-new').onclick=()=>{$('n2-seed').value=(p.seed+1)>>>0;start();};$('n2-remove').onclick=()=>edit(selected,'');$('n2-undo').onclick=()=>{if(native)return nativeEdit({kind:'undo'});if(history.length){a=history.pop();draw();selection();changed();}};$('n2-reset').onclick=()=>{if(native)return nativeEdit({kind:'reset'});a={...p.initial};history=[];draw();selection();changed();put('n2-status','Tafeln zurückgesetzt. Gelesene Hilfen bleiben erhalten.');};$('n2-check').onclick=()=>{if(native)return nativeCheck();let r=N.check(p,a);if(r.ok){const b={...Object.fromEntries(Object.entries(p.fixed).map(([k,v])=>[k,v.aspect])),...a};const walk=(starts,reverse)=>{let q=[...starts],seen=new Set();while(q.length){let k=q.shift();if(seen.has(k))continue;seen.add(k);for(let [x,y] of r.arrows)if(reverse?y===k:x===k)q.push(reverse?x:y);}return seen;};const from=walk(p.sources,false),to=walk(p.targets,true);for(const k of Object.keys(b))if(from.has(k)&&to.has(k))researched.add(b[k]);book();}put('n2-status',r.ok?'Das Lehrnetz ist geschlossen. Erkenntnis in dieser Sitzung bestätigt – keine echte Freischaltung.':r.used>p.budget?'Das Tafelbudget ist überschritten.':'Die geforderten gerichteten Verbindungen sind noch nicht vollständig.');};
$('n2-hint').onclick=()=>{if(h>=3)return;let s=N.solve(p),solution=s.solutions[0],entry=Object.entries(solution).find(([k,v])=>a[k]!==v)??Object.entries(solution)[0],text=h===0?'Lies die Pfeile im Beziehungsbuch vom Ursprung aus. Prüfe, welche Tafel als nächstes erreichbar ist.':h===1?`Ein möglicher Lösungsweg benötigt ${s.minimum} Tafeln. Achte insbesondere auf ${label(entry[1])}.`:'Ein möglicher Weg: '+Object.entries(solution).map(([k,v])=>`${k}: ${label(v)}`).join(' · ');let q=document.createElement('p');q.textContent=['I · Denkanstoß: ','II · Erkenntnis: ','III · Lösungsweg: '][h]+text;$('n2-hints').append(q);h++;$('n2-hint').disabled=h===3;};

// Native full-page stage: the hex field fills the frame. Stock is shown as icons,
// the task first appears as a whispered thought and stays readable in the book sheet.
const whispers=[
 'Vom Ursprung führt ein Weg zum Ziel. Finde, was dazwischen gehört.',
 'Zwei Ziele rufen, und beide hören auf denselben Ursprung.',
 'Etwas fehlt hier. Folge den Pfeilen, dann weißt du, was.',
 'Die Verbindung zittert. Sie braucht eine Tafel, die sie hält.',
 'Der kürzeste Weg ist der richtige. Verschwende keine Tafel.',
 'Eine dieser Tafeln lügt. Tausche sie aus.',
 'Ursache, dann Wirkung. Alles andere führt in die Irre.',
 'Flüssigkeit, Dampf und wieder zurück. Schließe den Kreis.',
 'Zwei Quellen, ein Knoten. Beide müssen dort ankommen.',
 'Zwei Ziele, und jeder markierte Knoten will belegt sein. Mit so wenig Tafeln wie möglich.'];
const whisperText=()=>p.components?'Zwei Netze, getrennt und doch eins. Schließe beide.'+(p.type===5?' Und eine Tafel lügt.':''):whispers[p.type];
const matLook={staub:['#c9a6ff','<path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6L22.500 17.500l-2.600.900L19 21l-.900-2.600L15.500 17.500l2.600-.900zM5 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'],
 ess_bindung:['#f0c266','<g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="8.500" cy="12" r="5.300"/><circle cx="15.500" cy="12" r="5.300"/></g>'],
 tinte:['#7fb2ff','<path d="M12 2c4 5.500 6.500 8.700 6.500 12.300A6.500 6.500 0 0 1 12 21a6.500 6.500 0 0 1-6.500-6.700C5.500 10.700 8 7.500 12 2z"/>'],
 arkankristall:['#6fe3dc','<path d="M12 2l6 6-6 14L6 8z"/><path d="M6 8h12M12 2v20" fill="none" stroke="#0c2430" stroke-width="1.200"/>']};
const line=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const stageCss=`html,body{height:100%;overflow:hidden;background:#07161c}main{max-width:none!important;height:100%;padding:0!important;margin:0!important}
#nexus2{position:relative;height:100%;margin:0!important;padding:0!important;border:0;border-radius:0;background:none;display:grid;grid-template:auto minmax(0,1fr) auto auto/minmax(0,1fr);overflow:hidden}
#nexus2 .nx-sr{position:absolute!important;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.nx-top{display:flex;align-items:center;gap:6px;padding:4px 8px;min-height:44px}.nx-top #n2-profile{margin:0 auto 0 0;font-size:.8rem;line-height:1.2;color:#c6d6de}
.nx-chip{display:flex;align-items:center;gap:4px;min-height:44px;min-width:44px;padding:0 9px;border-radius:22px;border:1px solid currentColor;background:#0b1f28;font-weight:700;font-variant-numeric:tabular-nums}.nx-chip svg{width:20px;height:20px;fill:currentColor}.nx-chip.nx-low{color:#ff8a7d!important;background:#3a1512}
.nx-goal{display:flex;align-items:center;gap:4px;font-size:.9rem;font-variant-numeric:tabular-nums;color:#e7c68a;white-space:nowrap}.nx-goal svg{width:17px;height:17px}
#n2-viewport{position:relative;min-height:0;border-width:1px 0;border-radius:0;background:#07161c center/cover no-repeat}#n2-board{position:absolute;inset:0;width:100%;height:100%;max-height:none}
#n2-board .n2-blocked{opacity:.4}#n2-board .n2-sub{display:none}#n2-board .n2-sub.n2-net{display:block}#n2-board .n2-name{font-size:11px;paint-order:stroke;stroke:#08141a;stroke-width:3px}#n2-board .n2-name.n2-long{font-size:9px}
#n2-selected{position:absolute;left:8px;bottom:8px;padding:2px 9px;border-radius:12px;background:#07161ccc;pointer-events:none}
.nx-float{position:absolute;right:6px;top:6px;display:grid;gap:6px}#nexus2 .nx-icon{width:44px;height:44px;min-height:44px;padding:0;display:grid;place-items:center;border-radius:50%;background:#0b1f28e0;border-color:#5d7480}.nx-icon svg{width:22px;height:22px}
#n2-status{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);margin:0;max-width:calc(100% - 24px);width:max-content;padding:8px 14px;border-radius:18px;border:1px solid #e7c68a;background:#0b1f28f2;text-align:center;pointer-events:none}#n2-status:empty{display:none}
.nx-whisper{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:14px;padding:24px 34px;text-align:center;font:italic 1.35rem/1.45 Georgia,serif;color:#e6d8ff;text-shadow:0 0 14px #a67cff,0 1px 3px #000;background:radial-gradient(closest-side,#0a0b1ef0,#0a0b1ebf 65%,#0a0b1e00);opacity:0;transition:opacity .7s;pointer-events:none}.nx-whisper.on{opacity:1}.nx-whisper span+span{font-size:1.05rem;color:#ffd9a0}
#nexus2 #n2-rack{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:0;padding:6px;max-height:142px}#nexus2 #n2-rack .n2-tile{flex:0 1 82px;min-width:72px;min-height:62px;flex-direction:column;justify-content:center;gap:2px;padding:3px;text-align:center;font-size:.7rem;line-height:1.1;background:#10272f}#nexus2 #n2-rack .n2-tile svg{width:32px;height:32px}
#n2-rack-nav{position:absolute;right:4px;top:50%;margin:0;display:grid;gap:6px;transform:translateY(-50%)}#n2-rack-nav button{width:44px;padding:0;border-radius:50%;background:#1d3a46;border-color:#e7c68a}.nx-dock:has(#n2-rack-nav:not([hidden])) #n2-rack{padding-right:52px!important}
.nx-dock{position:relative}.nx-bar{display:flex;gap:6px;padding:0 8px max(8px,env(safe-area-inset-bottom))}#nexus2 .nx-tool{flex:0 0 48px;height:48px;padding:3px 0;display:grid;justify-items:center;align-content:center;gap:1px;font-size:.66rem;line-height:1;background:#10272f;border-color:#4a606b}.nx-tool svg{width:21px;height:21px}#nexus2 #n2-check{flex:1;min-width:0;height:48px;padding:0 6px;font-weight:700;color:#241603;background:linear-gradient(#f3d48c,#c8953e);border-color:#ffe9b8}
.nx-sheet{position:absolute!important;inset:auto 0 0;z-index:5;max-height:82%;overflow:auto;margin:0!important;border-radius:16px 16px 0 0!important;background:#122a34!important;box-shadow:0 -10px 40px #000c;overscroll-behavior:contain}.nx-sheet:not([open]){display:none}.nx-sheet summary{position:sticky;top:-16px;margin:-16px -16px 0;padding:6px 16px;background:#122a34;justify-content:space-between}.nx-sheet summary:after{content:'×';font-size:1.7rem;font-weight:400}.nx-sheet p{margin:8px 0;font-size:.95rem}
@media (orientation:landscape) and (min-width:640px){#nexus2{grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) clamp(196px,30%,330px)}.nx-top{grid-column:1/-1}#n2-viewport{grid-row:2/4}.nx-dock{grid-column:2;grid-row:2;min-height:0;overflow:hidden}#nexus2 #n2-rack{max-height:100%;height:100%;align-content:safe center}#nexus2 #n2-rack .n2-tile{touch-action:pan-y}.nx-bar{grid-column:2;grid-row:3;flex-wrap:wrap;padding:6px}#nexus2 #n2-check{flex:1 0 100%;order:-1}#nexus2 .nx-tool{flex:1 0 44px}}
@media (max-height:480px) and (orientation:landscape){#nexus2 #n2-rack .n2-tile{flex-basis:80px!important;min-width:64px;min-height:50px!important;font-size:.6rem!important}#nexus2 #n2-rack .n2-tile svg{width:24px;height:24px}.nx-top{min-height:36px;padding:0 8px}}
@media (min-width:700px){.nx-whisper{font-size:1.8rem}#nexus2 #n2-rack .n2-tile{flex-basis:96px;min-height:72px;font-size:.8rem}.nx-top #n2-profile{font-size:.95rem}}
@media (prefers-reduced-motion:reduce){.nx-whisper{transition:none}}`;
let stage=null;
const viewport=$('n2-viewport');
// The field is framed around the cells that matter; the sealed stones stay reachable by zooming out.
function frameField(whole=false){
 const w=viewport.clientWidth,hh=viewport.clientHeight;if(!stage||!p||!w||!hh)return;
 const all=Valcrest.hex(p.radius).map(x=>xy(x.join(','))),X=Math.max(...all.map(v=>Math.abs(v[0])))+42,Y=Math.max(...all.map(v=>Math.abs(v[1])))+43,W=Math.max(X,Y*w/hh),HH=Math.max(Y,X*hh/w);
 bounds={x:-W,y:-HH,w:2*W,h:2*HH};stage.whole=whole;if(whole)return applyView(bounds.x,bounds.y,1);
 const cells=[...Object.keys(p.fixed),...Object.keys(p.slots)].map(xy),xs=cells.map(v=>v[0]),ys=cells.map(v=>v[1]),x0=Math.min(...xs)-44,x1=Math.max(...xs)+44,y0=Math.min(...ys)-50,y1=Math.max(...ys)+50;
 const scale=Math.max(1,Math.min(3.5,2*W/(x1-x0),2*HH/(y1-y0),4*W/w));applyView((x0+x1)/2-W/scale,(y0+y1)/2-HH/scale,scale);
}
function whisper(extra){
 const el=stage.whisper;clearTimeout(stage.timer);el.replaceChildren(...[whisperText(),extra].filter(Boolean).map(t=>{const s=document.createElement('span');s.textContent=t;return s;}));
 requestAnimationFrame(()=>el.classList.add('on'));stage.timer=setTimeout(hush,8000);
}
function hush(){clearTimeout(stage?.timer);stage?.whisper.classList.remove('on');}
const missing=()=>Object.entries(nativeView.cost).filter(([k,v])=>(nativeView.materials[k]??0)<v).map(([k])=>k);
const where=k=>NexusPlacement.names[k]+' fehlt dir. Im Laden des Arkanums gibt es sie zu kaufen.'.replace('sie',k==='staub'||k==='arkankristall'?'ihn':'sie');
function stageRefresh(fresh){
 const n=nativeView,use={staub:'je eingesetzter Tafel'};
 stage.mats.replaceChildren(...Object.entries(n.cost).map(([k,v])=>{const have=n.materials[k]??0,b=document.createElement('button'),[c,d]=matLook[k]??['#c6d6de','<circle cx="12" cy="12" r="8"/>'];b.type='button';b.className='nx-chip'+(have<v?' nx-low':'');b.style.color=c;b.dataset.mat=k;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;b.append(String(have));
  const text=`${NexusPlacement.names[k]}: ${v} ${use[k]??'einmalig für diese Prüfung'}, du hast ${have}.`;b.setAttribute('aria-label',text);b.title=text;b.onclick=()=>put('n2-status',have<v?where(k):text);return b;}));
 const reached=n.evaluation.reached.filter(Boolean).length;
 stage.goal.innerHTML=line('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/>')+`<span>${n.evaluation.used}/${p.budget}</span>`+line('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>')+`<span>${reached}/${p.targets.length}</span>`;
 if(!fresh)return;
 const field=info.get(p.fixed[p.targets[0]]?.aspect)?.discipline;viewport.style.backgroundImage=field?`linear-gradient(#07161cb8,#07161cd9),url("visuals/lab-art/n2-background-${field}.webp")`:'';
 stage.sheet.open=false;frameField();const gap=missing();
 whisper(gap.length?where(gap[0]):n.index===0?'Wähle ein Feld, dann eine Tafel. Oder zieh sie hinein.':'');
}
function buildStage(section){
 const el=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e;};
 const style=document.createElement('style');style.textContent=stageCss;document.head.append(style);
 const top=el('div','nx-top'),dock=el('div','nx-dock'),bar=el('div','nx-bar'),float=el('div','nx-float'),mats=el('div','nx-top'),goal=el('div','nx-goal'),voice=el('div','nx-whisper'),sheet=$('n2-relations').closest('details');
 mats.style.cssText='padding:0;gap:4px';goal.setAttribute('aria-hidden','true');voice.setAttribute('role','status');
 section.prepend(top);viewport.after(dock,bar);viewport.append(float);
 const keep=new Set(['n2-profile','n2-materials','n2-meter','n2-goal','n2-status'].map($));
 for(const x of [...section.children])if(x.id!=='n2-rack-nav'&&x.matches('p:not([id]),.row,.toolbar,h2')&&!keep.has(x))x.classList.add('nx-sr');
 section.querySelector('.row').style.display='none';for(const x of section.querySelectorAll(':scope > p:not([id])'))x.style.display='none';
 $('n2-materials').classList.add('nx-sr');$('n2-meter').classList.add('nx-sr');
 const tool=(id,caption,path)=>{const b=$(id);b.className='nx-tool';b.setAttribute('aria-label',b.textContent);b.innerHTML=line(path);const s=document.createElement('span');s.textContent=caption;b.append(s);return b;};
 const round=(b,name,path)=>{b.type='button';b.className='nx-icon';b.setAttribute('aria-label',name);b.title=name;b.innerHTML=line(path);return b;};
 const book=document.createElement('button');book.type='button';book.id='n2-book-open';book.textContent='Auftrag und Beziehungsbuch';document.body.append(book);
 bar.append(tool('n2-undo','Zurück','<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),tool('n2-remove','Löschen','<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),tool('n2-reset','Neu','<path d="M20 11a8 8 0 1 0-2.300 6"/><path d="M20 4v7h-7"/>'),tool('n2-book-open','Buch','<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),$('n2-check'));
 $('n2-check').setAttribute('aria-label','Lehrnetz prüfen');$('n2-check').textContent='Prüfen';
 const again=round(document.createElement('button'),'Flüstern noch einmal hören','<path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4 20l1.900-5A7.500 7.500 0 1 1 20 11.500z"/><path d="M9 11.500h.01M12.500 11.500h.01M16 11.500h.01"/>');again.id='n2-whisper';again.onclick=()=>whisper();
 const fitButton=round($('n2-fit'),'Ausschnitt wechseln','<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');fitButton.onclick=()=>frameField(!stage.whole);
 float.append(again,fitButton);viewport.append($('n2-selected'),float,$('n2-status'),voice);
 top.append($('n2-profile'),goal,mats);dock.append(rack,$('n2-rack-nav'));$('n2-rack-prev').textContent='↑';$('n2-rack-next').textContent='↓';
 sheet.classList.add('nx-sheet');sheet.querySelector('summary').textContent='Auftrag und Beziehungsbuch';sheet.querySelector('summary').after($('n2-goal'));book.onclick=()=>{hush();sheet.open=true;sheet.querySelector('summary').focus();};
 stage={mats,goal,whisper:voice,sheet,timer:0,whole:false};
 section.addEventListener('pointerdown',e=>{if(!again.contains(e.target))hush();if(sheet.open&&!sheet.contains(e.target)&&!book.contains(e.target))sheet.open=false;},true);
 stage.observer=new ResizeObserver(()=>frameField(stage?.whole));stage.observer.observe(viewport);
}
// Native host mount: no seed controls, no local result authorization. A
// trusted parent supplies the saved board projection and synchronous actions.
function installNativeView(v){
 const old=nativeView,n=v.puzzle;
 if(!n)return native.finish(v);
 const samePuzzle=old&&old.index===n.index&&old.board.seed===n.board.seed;
 nativeView=n;p=n.board;a={...n.answer};
 if(!samePuzzle){clearDrag();pointers.clear();gesture=null;bounds=null;view=null;selected=Object.keys(p.slots)[0];}
 put('n2-profile',`Prüfung ${n.index+1}/${n.count} · ${typeLabel(p.type)}`);
 put('n2-goal',p.components?'Verbinde in jedem Teilnetz dessen Ursprung mit dessen Ziel. Beide Netze müssen vollständig gelöst sein; das Tafelbudget gilt gemeinsam.'+(p.type===5?' Finde und korrigiere die Fehltafel.':'')+(p.optimal?' Nutze insgesamt die kürzeste zulässige Lösung.':'')+(p.requireSlots.length?' Belege zusätzlich alle markierten Pflichtknoten.':''):rules[p.type]+(p.context===C.controlContext?' Bannlehre: tatsächliche Zone, Stärke, Prüfung und Manareserve unterscheiden.':p.context===C.turnContext?' Zuglehre: Zielzug, Bindung und verbleibende Stasiszüge unterscheiden.':p.context===C.dynamicsEnergyContext?' Impuls und translatorische kinetische Energie bei gegebener Masse unterscheiden.':p.context===C.infectionContext?' Seuchenlehre: Träger, Dauer, Übertragungsprobe und Sekundärfluch auseinanderhalten.':p.context===C.manifestationContext?' Manifestationslehre: Wirkzeit, Konzentration und erlaubte Aktionen unterscheiden.':p.context===C.shieldContext?' Bannlehre: Trefferlast, Reserve und Abfangwirkung unterscheiden. Normale und elementare Schilde folgen ihren jeweiligen bestehenden Faktoren.':p.context===C.coatContext?' Waffenbindung: Der Zusatzwürfel und Verbrauch gelten nur für den zulässigen Treffer; eine Prägung ersetzt nur das physische Element ohne Vorrang.':p.context===C.damageContext?' Wirkungsnachweis: Element, Widerstand, Trefferlast, Restlast und mögliche Zustandsspur unterscheiden. Ein Name beweist keine Seele oder Beschwörung.':p.context===C.curseContext?' Fiktive Fluchlehre: Ein Zeichen allein ist keine Wirkung. Nur beim Bluttreffer auf ein bereits verfluchtes Ziel entsteht der bedingte Rückfluss; Wirkpotenz ist nicht der tatsächliche LP-Verlust.':p.context===C.signalContext?' Signalmodell: Empfang ist kein sicherer Identitätsnachweis. Auslösung nur bei passender Messantwort, erreichter Schwelle und erfülltem Filter.':p.context===C.electricaContext?' Lehrmodell: Quell- und Prüfladung unterscheiden; gespeicherte Ladung und RC-Entladung gelten unter den angezeigten Randbedingungen.':p.context===C.loadContext?' Lastmodell: Gewichtskraft und Stützkraft am selben Körper; die resultierende Kraft bestimmt seine Driftänderung. Bei Null bleibt die Drift konstant.':p.context===C.dynamicsContext?' Lehrschienenmodell: Kräftebilanz bei gegebener Masse, gerichtete Drift, Wechselwirkung an zwei Körpern.':'') );const scroll=samePuzzle?rack.scrollTop:0;palette();rack.scrollTop=scroll;updateRackNav();draw();relations();stageRefresh(!samePuzzle);
}
function nativeEdit(change){
 try{const r=native.place(change);if(r.view)installNativeView(r.view);
 put('n2-status',r.status==='insufficient'?where(r.missing):r.status==='invalid'?'Diese Tafel passt nicht.':'');return r.status==='ok';}
 catch(e){put('n2-status','Spielstand geändert. Bitte Nexus erneut öffnen.');return false;}
}
function nativeCheck(){
 try{const r=native.check();if(r.view?.puzzle){installNativeView(r.view);put('n2-status',r.status==='correct'?'Prüfung bestanden. Nächste Prüfung.':'Die Verbindung ist noch nicht richtig.');}
 else native.finish(r.view);}catch(e){put('n2-status','Spielstand geändert. Bitte Nexus erneut öffnen.');}
}
window.mountValcrestNativeNexus=(v,actions)=>{
 if(native||!v?.puzzle||!actions||!['place','check','finish'].every(k=>typeof actions[k]==='function'))throw Error('NEXUS_NATIVE_MOUNT');
 native=actions;
 const section=$('nexus2'),main=section.parentElement;
 for(const node of main.children)if(node!==section)node.style.display='none';
 for(const node of document.querySelectorAll('body > header, body > nav'))node.style.display='none';
 // Only the real saved task controls are presented. Preview selectors,
 // arbitrary seeds, solution hint, and session-only registry are not usable.
 section.querySelector('h2').textContent='Arcane Nexus';
 $('n2-registry').style.display='none';$('n2-hint').style.display='none';
 buildStage(section);
 installNativeView(v);return Object.freeze({dispose:()=>{hush();stage?.observer.disconnect();native=null;nativeView=null;}});
};
$('n2-tier').value=1;start();book();
})();
