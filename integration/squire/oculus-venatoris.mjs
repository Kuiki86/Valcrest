// Oculus Venatoris (decision 98): hidden-object examination for hunters. Pure round
// logic plus the view; the native host alone decides about access and rewards.
// The pictures and their hit maps come from tools/wimmelbild (see README there).
export const ASSETS='assets/wimmelbild/';
export const STAGES=Object.freeze([
 Object.freeze({id:1,name:'Lichtung am Morgen',find:5,seconds:90,misses:4,clues:'none',text:'Fünf Funde, beim Namen genannt.'}),
 Object.freeze({id:2,name:'Herbstwald am Abend',find:6,seconds:90,misses:3,clues:'plant',text:'Sechs Funde. Die Pflanzen werden nur beschrieben.'}),
 Object.freeze({id:3,name:'Nebel am Altwasser',find:7,seconds:100,misses:3,clues:'all',text:'Sieben Funde. Alle werden nur beschrieben.'})
]);
const m=(name,kind,clue,lore)=>Object.freeze({name,kind,clue,lore});
export const MOTIFS=Object.freeze({
 hirsch:m('Hirsch','animal','Trägt ein verzweigtes Geweih und einen hellen Spiegel am Hinterteil.','Paarhufer: Sein Trittsiegel zeigt zwei schlanke Schalen.'),
 wolf:m('Wolf','animal','Grauer Hetzjäger mit buschigem, hängendem Schwanz.','Sein Trittsiegel ist länglich und zeigt vier Ballen mit Krallen.'),
 wildschwein:m('Wildschwein','animal','Borstiger Wühler mit Rüssel und Hauern.','Hinter den Schalen drückt es oft zwei Afterklauen in den Boden.'),
 fuchs:m('Fuchs','animal','Rotes Fell, weiße Kehle und eine weiße Schwanzspitze.','Er schnürt: Seine Tritte liegen fast in einer Linie.'),
 hase:m('Hase','animal','Lange Ohren mit schwarzen Spitzen, kurze helle Blume.','Im Sprung setzt er die Hinterläufe vor die Vorderläufe.'),
 igel:m('Igel','animal','Nächtlicher Insektenjäger im Stachelkleid.','Bei Gefahr rollt er sich ein, statt zu fliehen.'),
 eule:m('Eule','animal','Lautloser Nachtjäger mit großen, nach vorn gerichteten Augen.','Unter ihrem Sitzplatz liegen oft Gewölle aus Fell und Knochen.'),
 rabe:m('Rabe','animal','Schwarz glänzendes Gefieder, kräftiger Schnabel.','Kreisende Raben verraten dem Jäger oft ein totes Tier.'),
 brennnessel:m('Brennnessel','plant','Gesägte Blätter stehen sich paarweise gegenüber; feine Haare brennen auf der Haut.','Aus ihren Stängeln lassen sich feste Fasern gewinnen.'),
 sauerampfer:m('Sauerampfer','plant','Glatte, längliche Blätter am Grund, darüber rötliche Blütenrispen.','Er wächst gern auf Wiesen und schmeckt säuerlich.'),
 fingerhut:m('Fingerhut','plant','Purpurne Glocken hängen am aufrechten Stängel, innen gefleckt.','Stark giftig: Er wirkt auf das Herz. Nicht berühren und dann essen.'),
 tollkirsche:m('Tollkirsche','plant','Glänzend schwarze Beeren sitzen einzeln in einem fünfzipfligen Kelch.','Sehr giftig, auch schon wenige Beeren.'),
 schafgarbe:m('Schafgarbe','plant','Fein gefiederte Blätter und flache Schirme aus kleinen weißen Blüten.','Vorsicht: Weiße Blütenschirme haben auch giftige Pflanzen wie der Schierling.')
});
const rng=seed=>{let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// One picture as rows of cells: '.' is scenery, a letter the motif that is visible there.
export function decode(scene,cols){
 const rows=scene.rows.map(s=>s.replace(/([a-z.])(\d+)/g,(_,c,n)=>c.repeat(+n)));
 if(!rows.every(r=>r.length===cols))throw Error('OCULUS_MAP');
 return rows;
}
export function centre(rows,letter){
 let x=0,y=0,n=0,r=0;rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]===letter){x+=i;y+=j;n++}});if(!n)return null;
 x/=n;y/=n;rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]===letter)r=Math.max(r,Math.hypot(i-x,j-y))});
 return {x:x+.5,y:y+.5,r:r+1};
}
export function createRound(data,stageId,mode,seed,now){
 const stage=STAGES.find(s=>s.id===stageId);if(!stage||!['practice','exam'].includes(mode)||!Number.isInteger(seed)||!Number.isFinite(now))throw TypeError('OCULUS_ROUND');
 const r=rng(seed),pool=data.scenes.filter(s=>s.stage===stageId),scene=pool[Math.floor(r()*pool.length)],rows=decode(scene,data.cols);
 const animals=shuffle(scene.motifs.filter(k=>MOTIFS[k].kind==='animal'),r),plants=shuffle(scene.motifs.filter(k=>MOTIFS[k].kind==='plant'),r),np=Math.floor(stage.find/2);
 const targets=shuffle([...animals.slice(0,stage.find-np),...plants.slice(0,np)],r);
 return {stage,mode,scene,rows,mirror:r()<.5,targets,found:[],misses:0,status:'active',deadline:mode==='exam'?now+stage.seconds*1000:null,message:'Schau genau hin.'};
}
export function described(round,k){return round.stage.clues==='all'||round.stage.clues==='plant'&&MOTIFS[k].kind==='plant'}
export function tick(round,now){if(round.status==='active'&&round.deadline!==null&&now>=round.deadline){round.status='failed';round.message='Die Zeit ist abgelaufen.'}return round.status}
export const remaining=(round,now)=>round.deadline===null?null:Math.max(0,Math.ceil((round.deadline-now)/1000));
// cx, cy in cells of the picture as shown. A finger covers more than one cell, so the
// nearest motif within the reach counts; a wanted one wins over a mere neighbour.
export function pick(round,cx,cy,now,reach=1.6){
 if(tick(round,now)!=='active')return null;
 const cols=round.rows[0].length,x=round.mirror?cols-cx:cx;let best=null;
 for(let j=Math.max(0,Math.floor(cy-reach));j<=Math.min(round.rows.length-1,Math.floor(cy+reach));j++)for(let i=Math.max(0,Math.floor(x-reach));i<=Math.min(cols-1,Math.floor(x+reach));i++){
  const c=round.rows[j][i];if(c==='.')continue;const k=round.scene.motifs[c.charCodeAt(0)-97],d=Math.hypot(i+.5-x,j+.5-cy);if(d>reach+.5)continue;
  const wanted=round.targets.includes(k)&&!round.found.includes(k),score=d-(wanted?reach:0);if(!best||score<best.score)best={k,score,wanted};
 }
 if(best&&round.found.includes(best.k)){round.message=MOTIFS[best.k].name+' hast du schon.';return {kind:'again',motif:best.k}}
 if(best?.wanted){round.found.push(best.k);round.message=MOTIFS[best.k].name+' gefunden. '+MOTIFS[best.k].lore;
  if(round.found.length===round.targets.length){round.status='passed';round.message='Alle Funde entdeckt. '+MOTIFS[best.k].lore}return {kind:'found',motif:best.k}}
 round.misses++;round.message=best?'Das ist: '+MOTIFS[best.k].name+'. Danach war nicht gefragt.':'Dort ist nichts Gesuchtes.';
 if(round.mode==='exam'&&round.misses>round.stage.misses){round.status='failed';round.message='Zu viele Fehlgriffe. Ein Jäger zeigt erst, wenn er sicher ist.'}
 return {kind:'miss',motif:best?.k??null};
}

const CSS=`.ocu{display:flex;flex-direction:column;gap:8px}.ocu p{margin:0}.ocu-view{position:relative;overflow:auto;height:min(50dvh,620px);border:1px solid #8d7a4a;border-radius:8px;background:#1c2417;touch-action:pan-x pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.ocu-pic{position:relative;cursor:crosshair;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.ocu-pic img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;-webkit-user-drag:none}.ocu-pic.mir img{transform:scaleX(-1)}
.ocu-ring{position:absolute;border:3px solid #ffd76a;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2px #0008,0 0 14px #ffd76a;pointer-events:none}.ocu-ring.hint{border-style:dashed;border-color:#9fe3ff;box-shadow:none}.ocu-miss{position:absolute;transform:translate(-50%,-50%);color:#ff8d7a;font-size:26px;font-weight:700;text-shadow:0 0 4px #000;pointer-events:none}
.ocu-cross{position:absolute;width:26px;height:26px;border:2px solid #fff;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2px #000;pointer-events:none}.ocu-list{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;max-height:25dvh;overflow:auto;overscroll-behavior:contain}.ocu-list li{border:1px solid #6d6242;border-radius:8px;padding:4px 8px;font-size:.88rem;line-height:1.3}.ocu-list li.ok{opacity:.6;text-decoration:line-through}.ocu-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}.ocu-row{display:flex;flex-wrap:wrap;gap:8px}`;
// host: {passed():number[], base:URL, reward(stage)->text, seed()}; returns {dispose}
export function mountOculus(root,{base,passed,onPassed,seed,onBack,mentor='Deine Meisterin',now=()=>performance.now()}){
 const d=root.ownerDocument;let timer=null,data=null,over=false,run=0;
 const el=(t,c,x)=>{const e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const btn=(t,f,o={})=>{const b=el('button',o.cls,t);b.type='button';b.disabled=!!o.disabled;if(o.id)b.dataset.ocu=o.id;b.addEventListener('click',f);return b};
 const stop=()=>{if(timer!==null){clearInterval(timer);timer=null}};
 const dispose=()=>{over=true;run++;stop()};
 const frame=()=>{stop();run++;const s=el('style');s.textContent=CSS;const w=el('div','ocu');root.replaceChildren(s,w);return w};
 function menu(note){
  const w=frame(),done=passed();w.dataset.ocuState='menu';
  if(note)w.append(el('p',null,note));
  w.append(el('p',null,mentor+' führt dich an den Waldrand: „Wer jagen will, muss zuerst sehen. Zeig mir die Tiere und Pflanzen, die sich hier verbergen.“'));
  for(const s of STAGES){
   const open=s.id===1||done.includes(s.id-1),box=el('div','card');
   box.append(el('b',null,'Stufe '+['I','II','III'][s.id-1]+' · '+s.name+(done.includes(s.id)?' · bestanden':'')),el('p','small mute',s.text+' Prüfung: '+s.seconds+' Sekunden, höchstens '+s.misses+' Fehlgriffe.'));
   const row=el('div','ocu-row');row.append(btn('Üben',()=>void play(s.id,'practice'),{disabled:!open,id:'practice'+s.id}),btn(done.includes(s.id)?'Prüfung wiederholen':'Prüfung ablegen',()=>void play(s.id,'exam'),{disabled:!open,cls:'pri',id:'exam'+s.id}));
   if(!open)box.append(el('p','small mute','Erst nach bestandener Stufe '+['I','II'][s.id-2]+'.'));box.append(row);w.append(box);
  }
  w.append(btn('Zurück',()=>{dispose();onBack()},{cls:'ghost',id:'back'}));
 }
 async function play(id,mode){
  const w=frame(),mine=run;w.dataset.ocuState='loading';w.append(el('p',null,'Der Wald wird vorbereitet …'));
  let img,r;
  try{
   if(!data){const q=await fetch(new URL('szenen.json',base));if(!q.ok)throw Error('OCULUS_DATA');data=await q.json()}
   r=createRound(data,id,mode,seed(),now());img=new Image();img.alt='';img.draggable=false;img.src=new URL('szene_'+r.scene.id+'.webp',base).href;await img.decode();
  }catch(_){if(!over&&mine===run)menu('Der Wald konnte nicht geladen werden. Versuche es erneut.');return}
  if(!over&&mine===run)scene(r,img);
 }
 function scene(r,img){
  const w=frame(),bar=el('div','ocu-bar'),time=el('span'),count=el('span'),list=el('ul','ocu-list'),view=el('div','ocu-view'),pic=el('div','ocu-pic'+(r.mirror?' mir':'')),say=el('p'),tools=el('div','ocu-row'),end=el('div','ocu-row');
  let zoom=1,cross=null,hintAt=null,told=false;w.dataset.ocuState='active';w.dataset.ocuStage=r.stage.id;say.setAttribute('role','status');view.tabIndex=0;view.setAttribute('aria-label','Suchbild. Mit den Pfeiltasten bewegst du ein Fadenkreuz, Eingabe zeigt auf die Stelle.');
  bar.append(time,count);pic.append(img);view.append(pic);
  for(const k of r.targets){const li=el('li',null,described(r,k)?MOTIFS[k].clue:MOTIFS[k].name);li.dataset.target=k;list.append(li)}
  const cols=data.cols,lines=r.rows.length,ratio=data.width/data.height;
  const size=()=>{const h=Math.max(view.clientHeight,view.clientWidth/ratio)*zoom,W=pic.clientWidth||1,fx=(view.scrollLeft+view.clientWidth/2)/W,fy=(view.scrollTop+view.clientHeight/2)/(pic.clientHeight||1);pic.style.height=h+'px';pic.style.width=h*ratio+'px';view.scrollLeft=fx*h*ratio-view.clientWidth/2;view.scrollTop=fy*h-view.clientHeight/2};
  const place=(e,x,y)=>{e.style.left=x/cols*100+'%';e.style.top=y/lines*100+'%';pic.append(e);return e};
  const ring=(k,hint)=>{const c=centre(r.rows,String.fromCharCode(97+r.scene.motifs.indexOf(k))),e=el('div','ocu-ring'+(hint?' hint':'')),R=hint?c.r+9:c.r+.6;e.style.width=2*R/cols*100+'%';e.style.aspectRatio='1';place(e,(r.mirror?cols-c.x:c.x)+(hint?hint[0]:0),c.y+(hint?hint[1]:0));return e};
  const update=()=>{
   tick(r,now());const left=remaining(r,now());time.textContent=left===null?'Übung ohne Zeitlimit':'Noch '+left+' s';count.textContent='Gefunden '+r.found.length+'/'+r.targets.length+' · Fehlgriffe '+r.misses+(r.mode==='exam'?'/'+r.stage.misses:'');if(say.textContent!==r.message)say.textContent=r.message;
   for(const li of list.children){const ok=r.found.includes(li.dataset.target);li.className=ok?'ok':'';if(ok)li.textContent=MOTIFS[li.dataset.target].name}
   if(r.status==='active'||told)return;
   told=true;stop();w.dataset.ocuState=r.status;tools.replaceChildren();
   if(r.status==='passed'&&r.mode==='exam'){const note=onPassed(r.stage.id,r);if(note)end.append(el('p',null,note))}
   else if(r.status==='passed')end.append(el('p',null,'Gut geübt. In der Prüfung zählt es.'));
   end.append(btn('Noch einmal',()=>void play(r.stage.id,r.mode),{cls:'pri',id:'again'}),btn('Zur Übersicht',()=>menu(),{id:'menu'}));
  };
  const hit=(x,y)=>{
   const a=pick(r,x,y,now(),Math.max(1.2,22/((pic.clientWidth||1)/cols)));if(!a)return update();
   if(hintAt){hintAt.remove();hintAt=null}
   if(a.kind==='found')ring(a.motif);else if(a.kind==='miss'){const e=place(el('div','ocu-miss','✕'),x,y);setTimeout(()=>e.remove(),900)}
   update();
  };
  pic.addEventListener('click',e=>{const b=pic.getBoundingClientRect();hit((e.clientX-b.left)/b.width*cols,(e.clientY-b.top)/b.height*lines)});
  let kx=cols/2,ky=lines/2;
  view.addEventListener('keydown',e=>{const s=e.shiftKey?6:2,v={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(!v&&e.key!=='Enter')return;e.preventDefault();if(!v)return hit(kx,ky);
   kx=Math.min(cols-1,Math.max(1,kx+v[0]));ky=Math.min(lines-1,Math.max(1,ky+v[1]));cross??=el('div','ocu-cross');place(cross,kx,ky);cross.scrollIntoView({block:'nearest',inline:'nearest'})});
  tools.append(btn('−',()=>{zoom=Math.max(1,zoom/1.5);size()},{id:'out'}),btn('+',()=>{zoom=Math.min(3.375,zoom*1.5);size()},{id:'in'}));
  tools.children[0].setAttribute('aria-label','Verkleinern');tools.children[1].setAttribute('aria-label','Vergrößern');
  if(r.mode==='practice')tools.append(btn('Hinweis',()=>{const k=r.targets.find(k=>!r.found.includes(k));if(!k||r.status!=='active')return;hintAt?.remove();hintAt=ring(k,[Math.random()*8-4,Math.random()*6-3]);hintAt.scrollIntoView({block:'nearest',inline:'nearest'})},{id:'hint'}));
  tools.append(btn('Abbrechen',()=>menu(),{cls:'ghost',id:'cancel'}));
  w.append(bar,list,view,say,tools,end);size();view.scrollLeft=(pic.clientWidth-view.clientWidth)/2;
  if(r.deadline!==null)r.deadline=now()+r.stage.seconds*1000; // the clock starts with the visible picture
  const watch=()=>{if(!root.isConnected||!w.isConnected){stop();return}update()};timer=setInterval(watch,250);
  if(typeof ResizeObserver==='function'){let first=true;const o=new ResizeObserver(()=>{if(!w.isConnected){o.disconnect();return}if(first){first=false;return}size()});o.observe(view)}
  update();
 }
 menu();return Object.freeze({dispose});
}
