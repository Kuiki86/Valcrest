/* Adapter for the original pinned #163 presenter, loaded AFTER its scripts.
 * Review-only: preserves its controls, visualisations, measurements, and deep
 * laboratory interactions. Host callback owns completion and help. No save,
 * grant, inventory, physical execution, or self-installation in this script.
 */
const VcAdapterUrl=document.currentScript?.src??'';
/* Touch controls for every laboratory (Decision 103). Presentation only.
 * The original selects stay the single source of the answer: they lie
 * transparent beneath the touch parts, keep keyboard and screen reader access
 * and receive every change as an ordinary change event.
 *  tray  - several places sharing named pieces: drag them from a tray
 *  chips - a few values, all visible, one tap
 *  wheel - long number ranges: swipe, fling or tap
 */
const VcTouch=(()=>{
 'use strict';
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const busy=()=>document.getElementById('submit').disabled;
 const plain=s=>s.replace(/−/g,'-').trim();
 // "Ventil (0=geschlossen, 1=Hubweg)" carries its own legend. Show the words.
 function decode(label,values){
  const legend={};for(const m of label.matchAll(/([-−]?\d+)\s*=\s*([^,()]+)/g))legend[plain(m[1])]=m[2].trim();
  const known=values.every(v=>v===''||Object.hasOwn(legend,plain(v)));
  const title=(known||/\(\s*(?:\d+\s*[/–,]\s*)+\d+\s*\)/.test(label)?label.replace(/\s*\([^()]*\d[^()]*\)\s*$/,''):label).trim();
  return {title,names:known&&Object.keys(legend).length?values.map(v=>v===''?'':legend[plain(v)]):null};
 }
 const aspectId=(()=>{let map=null;return name=>{if(!map){map={};for(const [k,list] of Object.entries(globalThis.NexusCatalog?.groups??{}))list.forEach((v,i)=>{map[v]??='n2-aspect-'+k+(i+1);});}return globalThis.ResearchVisualManifest?.assets?.[map[name]]?map[name]:null;};})();
 function face(node,name){const art=aspectId(name);if(art)node.append(ResearchVisuals.icon(art,0,0,34));node.append(el('span',name.length>8?'long':'',name));return node;}
 function read(root){
  const fields=[...root.querySelectorAll('select')].filter(s=>!s.multiple).map(select=>{const values=[...select.options].map(o=>o.value),texts=[...select.options].map(o=>o.textContent),raw=(select.parentElement.querySelector(':scope > .vct-raw')??select.parentElement.firstChild).textContent;return {select,values,raw,...decode(raw,values),texts};});
  for(const f of fields)f.names??=VcWords.names(document.getElementById('lesson')?.value,f.raw.trim(),f.values.length);
  // "Station II" uses the legend printed once at "Station I".
  fields.forEach((f,i)=>{const prev=fields[i-1],stem=s=>s.replace(/\s*\(.*$/,'').replace(/[\sIVX\d]+$/,'');if(!f.names&&prev?.names&&!/[=(]/.test(f.raw)&&stem(prev.raw)===stem(f.raw)&&prev.values.join()===f.values.join())f.names=prev.names;});
  for(const f of fields){f.worded=!!f.names||f.texts.some(t=>t&&!/^[-−]?[\d.,]+$/.test(t));f.names??=f.texts.map((t,i)=>f.values[i]===''?'':t||f.values[i]);}
  return fields;
 }
 function choose(select,index){if(busy()||select.disabled||index<0||index>=select.options.length||index===select.selectedIndex)return;select.selectedIndex=index;select.dispatchEvent(new Event('change',{bubbles:true}));}
 function cover(f,touch){const label=f.select.parentElement;label.classList.add('vct-field');const raw=el('span','vct-raw',f.raw);label.firstChild.replaceWith(raw);label.append(touch);touch.setAttribute('aria-hidden','true');touch.inert=false;return label;}
 function chips(f,i){
  const box=el('span','vct vct-chips');f.values.forEach((v,n)=>{const b=el('span','vct-chip',f.names[n]);b.dataset.vctValue=v;b.dataset.vctField=i;box.append(b);});
  const longest=Math.max(...f.names.map(n=>n.length)),wide=f.values.length>3||longest*f.values.length>22;
  const sync=()=>[...box.children].forEach((b,n)=>b.classList.toggle('on',n===f.select.selectedIndex));
  box.addEventListener('click',e=>{e.preventDefault();const n=[...box.children].indexOf(e.target.closest('.vct-chip'));if(n>=0)choose(f.select,n);});
  f.select.addEventListener('change',sync);const field=cover(f,box);field.prepend(el('span','vct-title',f.title));field.classList.toggle('wide',wide);sync();
 }
 // Mirrors "/" and "\\" become small rotary switches side by side; the pointer leans the way the mirror does.
 const slanted=f=>f.names.length===2&&f.names[0]==='/'&&f.names[1]==='\\';
 function dials(group){
  const shell=el('div','vct-dials');group[0].f.select.parentElement.before(shell);
  for(const {f,i} of group){
   const box=el('span','vct vct-dial'),knob=el('span','vct-knob');knob.append(el('i'));box.append(el('b'),el('b'),knob);box.dataset.vctField=i;
   const sync=()=>{box.dataset.vctValue=f.values[f.select.selectedIndex];box.classList.toggle('left',f.select.selectedIndex===1);};
   box.addEventListener('click',e=>{e.preventDefault();choose(f.select,1-f.select.selectedIndex);});
   f.select.addEventListener('change',sync);const field=cover(f,box);field.append(el('span','vct-title',f.title.replace(/^Spiegel /,'')));shell.append(field);sync();
  }
 }
 function wheel(f,i){
  const box=el('span','vct vct-wheel'),strip=el('span','vct-strip'),W=58;
  f.values.forEach((v,n)=>{const b=el('span','vct-step',f.names[n]);b.dataset.vctValue=v;b.dataset.vctField=i;strip.append(b);});
  const less=el('span','vct-nudge','‹'),more=el('span','vct-nudge','›');box.append(less,strip,more);
  let own=false,settle=0;const mark=()=>[...strip.children].forEach((b,n)=>b.classList.toggle('on',n===f.select.selectedIndex));
  const go=(n,smooth)=>strip.scrollTo({left:n*W,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'});
  const sync=()=>{mark();if(!own)go(f.select.selectedIndex,false);};
  // Only a finger, wheel or tap moves the value; a programmatic scroll does not.
  let touched=false;for(const t of ['pointerdown','wheel','touchstart'])strip.addEventListener(t,()=>{touched=true;},{passive:true});
  strip.addEventListener('scroll',()=>{if(!touched)return;if(busy()){go(f.select.selectedIndex,false);return;}own=true;choose(f.select,Math.max(0,Math.min(f.values.length-1,Math.round(strip.scrollLeft/W))));clearTimeout(settle);settle=setTimeout(()=>{own=false;},140);},{passive:true});
  box.addEventListener('click',e=>{e.preventDefault();const at=e.target.closest('.vct-step'),n=at?[...strip.children].indexOf(at):f.select.selectedIndex+(e.target===less?-1:e.target===more?1:0);touched=false;choose(f.select,n);own=false;go(f.select.selectedIndex,true);});
  f.select.addEventListener('change',sync);const field=cover(f,box);field.prepend(el('span','vct-title',f.title));field.classList.add('wide');mark();
  // The strip has no width until its lesson is shown.
  new ResizeObserver(()=>{if(!own)go(f.select.selectedIndex,false);}).observe(strip);
 }
 function tray(group,edges){
  const first=group[0].f,optional=first.values.includes(''),row=el('div','vct-row'),rack=el('div','vct-rack'),box=el('div','vct vct-tray'),host=first.select.closest('.row,.slots')??first.select.parentElement.parentElement;
  // Fixed end tiles of the original row belong to the chain.
  const ends=[...host.querySelectorAll(':scope > .tile')],chain=ends.length===2,slots=[],threads=[];
  const thread=()=>{const t=el('i','vct-thread');threads.push(t);row.append(t);};
  if(chain){row.append(face(el('div','vct-tile fixed'),ends[0].textContent));for(const e of ends)e.style.display='none';host.classList.remove('slots');}
  group.forEach(({f,i},n)=>{if(chain)thread();const s=el('div','vct-slot');s.dataset.vctSlot=n;const wrap=el('div','vct-place');if(!chain)wrap.append(el('span','vct-title',f.title));wrap.append(s);slots.push(s);row.append(wrap);f.select.parentElement.classList.add('vct-beneath');f.select.parentElement.style.left=n*100/group.length+'%';f.select.parentElement.style.width=100/group.length+'%';});
  if(chain){thread();row.append(face(el('div','vct-tile fixed'),ends[1].textContent));}
  const pieces=[];first.values.forEach((v,n)=>{if(v==='')return;const b=face(el('div','vct-tile'),first.names[n]);b.dataset.vctPiece=v;pieces.push(b);rack.append(b);});
  rack.style.setProperty('--n',Math.min(pieces.length,4));if(chain)box.classList.add('chain');
  let picked=null,drag=null,swallow=false;
  const at=n=>group[n].f.select.value,single=chain;// tiles of a chain exist only once
  function sync(){
   slots.forEach((s,n)=>{const v=at(n),k=first.values.indexOf(v);s.replaceChildren();s.className='vct-slot'+(v===''?'':' vct-tile filled')+(picked===n?' picked':'');if(v==='')s.append(el('span','',String(n+1)));else face(s,first.names[k]);});
   for(const b of pieces)b.classList.toggle('used',single&&group.some((_,n)=>at(n)===b.dataset.vctPiece));
   if(chain){const names=[ends[0].textContent,...group.map((_,n)=>at(n)),ends[1].textContent],good=edges?.()??[];threads.forEach((t,n)=>{t.className='vct-thread'+(!names[n]||!names[n+1]?'':good[n]?' good':' bad');});}
  }
  const write=(n,v)=>choose(group[n].f.select,first.values.indexOf(v));
  function put(v,to,from){if(busy()||from===to)return;const old=at(to);picked=null;const source=from??(single?group.findIndex((_,n)=>at(n)===v):-1);if(source>=0&&(optional||old!==''))write(source,old);write(to,v);sync();}
  function clear(n){picked=null;if(optional)write(n,'');sync();}
  const over=(x,y)=>slots.findIndex(s=>{const r=s.getBoundingClientRect();return x>=r.left-6&&x<=r.right+6&&y>=r.top-16&&y<=r.bottom+16;});
  function stop(){const d=drag;drag=null;d?.ghost?.remove();d?.node.classList.remove('lifted');for(const s of slots)s.classList.remove('over');return d;}
  box.addEventListener('pointerdown',e=>{swallow=false;const node=e.target.closest('[data-vct-piece],[data-vct-slot]');if(!node||drag||busy()||e.button!==0||node.classList.contains('used'))return;const from=node.dataset.vctSlot===undefined?undefined:+node.dataset.vctSlot,v=from===undefined?node.dataset.vctPiece:at(from);if(v==='')return;drag={id:e.pointerId,node,v,from,x:e.clientX,y:e.clientY,ghost:null};node.setPointerCapture(e.pointerId);});
  box.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;if(!drag.ghost){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.ghost=face(el('div','vct-tile vct-ghost'),first.names[first.values.indexOf(drag.v)]);document.body.append(drag.ghost);drag.node.classList.add('lifted');}
   drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';const n=over(e.clientX,e.clientY);slots.forEach((s,k)=>s.classList.toggle('over',k===n));});
  box.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const d=stop();if(!d.ghost)return;swallow=true;const n=over(e.clientX,e.clientY);if(n>=0)put(d.v,n,d.from);else if(d.from!==undefined)clear(d.from);});
  for(const t of ['pointercancel','lostpointercapture'])box.addEventListener(t,e=>{if(drag?.id===e.pointerId)stop();});
  // Tap: the piece goes to the marked place, otherwise to the first free one.
  box.addEventListener('click',e=>{const node=e.target.closest('[data-vct-piece],[data-vct-slot]');if(!node||busy())return;if(swallow){swallow=false;return;}
   if(node.dataset.vctSlot!==undefined){const n=+node.dataset.vctSlot;if(optional&&at(n)!=='')clear(n);else{picked=picked===n?null:n;sync();}return;}
   if(node.classList.contains('used'))return;const free=group.findIndex((_,n)=>at(n)===''),to=picked??(free>=0?free:0);put(node.dataset.vctPiece,to);});
  for(const {f} of group)f.select.addEventListener('change',sync);
  box.append(row,el('p','vct-hint',optional?'Ziehe eine Tafel auf einen freien Platz oder tippe sie an.':'Ziehe ein Teil auf den Platz oder tippe erst den Platz und dann das Teil an.'),rack);
  const shell=el('div','vct-shell');shell.append(box);first.select.parentElement.before(shell);for(const {f} of group)shell.append(f.select.parentElement);
  box.setAttribute('aria-hidden','true');sync();
 }
 function install(root,edges){
  if(root.querySelector('.vct')||!root.querySelector('select'))return;
  const fields=read(root),done=new Set(),turning=fields.map((f,i)=>({f,i})).filter(({f})=>slanted(f));
  if(turning.length>1){for(const g of turning)done.add(g.i);dials(turning);}
  fields.forEach((f,i)=>{if(done.has(i)||!f.worded||f.values.filter(Boolean).length<3)return;
   const group=fields.map((g,k)=>({f:g,i:k})).filter(({f:g,i:k})=>!done.has(k)&&g.worded&&g.values.join('|')===f.values.join('|')&&g.names.join('|')===f.names.join('|'));
   if(group.length>1){for(const g of group)done.add(g.i);tray(group,edges);}});
  fields.forEach((f,i)=>{if(!done.has(i))(f.values.length>8&&!f.worded?wheel:chips)(f,i);});
 }
 // The scene and the measurements stay; the doubled steppers, sliders and
 // protocol tools move into one closed drawer.
 function tidy(visual,controls,open){
  // The tray already shows the chain; the relation list becomes readable tags.
  if(controls.querySelector('.vct-tray.chain'))for(const n of visual.querySelectorAll(':scope > p')){
   const m=n.textContent.match(/^(Beziehungstabelle[^:]*): (.+)$/);
   if(m){const list=el('ul','vct-tags');for(const x of m[2].split(' · '))list.append(el('li','',x));n.replaceWith(el('p','vct-hint',m[1]),list);}
   else if(/: (offen|belegt)/.test(n.textContent)&&n.className!=='vct-raw')n.className='vct-raw';
  }
  for(const lab of visual.querySelectorAll('.deep-lab')){
   if(lab.closest('.vc-advanced-experiment')||lab.querySelector(':scope > .vc-advanced-experiment'))continue;
   const intro=lab.querySelector(':scope > p.small');if(intro)intro.style.display='none';
   const drawer=el('details','vc-advanced-experiment');drawer.append(el('summary','','Weitere Experimente und Messreihen'));drawer.open=open;
   const drawn=[...visual.querySelectorAll('svg')].some(s=>!s.closest('.deep-lab')&&!s.parentElement.closest('svg'))||!!controls.querySelector('.vct-tray.chain');
   const second=visual.querySelector(':scope > .interactive-lab'),task=document.getElementById('lesson').value;
   if(task.startsWith('ARC-')||drawn&&task.startsWith('MEC-')){visual.append(drawer);drawer.append(lab);if(second)drawer.append(second);continue;}
   const scene=lab.querySelector('.deep-scene'),keep=scene?.closest('.vc-scene-scroll')??scene;
   lab.querySelector(':scope > h3')?.remove();
   for(const n of [...lab.children])if(n!==keep&&n!==intro&&!n.classList.contains('vc-scene-note'))drawer.append(n);
   lab.append(drawer);
   if(second&&scene)drawer.append(second);
   if(scene){
    const fields=read(controls);for(const g of scene.querySelectorAll('[data-deep-part]')){const f=fields[+g.dataset.deepPart],t=g.querySelectorAll('text')[1];if(f?.worded&&t)t.textContent=f.names[f.select.selectedIndex].slice(0,13);}
    // Cut the empty border so the drawing fills a phone.
    try{const b=scene.getBBox();if(b.width>80)scene.setAttribute('viewBox',`${b.x-8} ${b.y-8} ${b.width+16} ${b.height+16}`);}catch{}
   }
  }
 }
 const css=`
  .vct-field{position:relative;display:flex!important;flex-direction:column;gap:4px;padding:8px;border:1px solid #6f5b3c;border-radius:10px;background:#211a14;min-width:0;max-width:100%}
  .vct-field>select,.vct-beneath select{position:absolute;inset:0;width:100%;height:100%;min-height:44px;opacity:0;pointer-events:none;margin:0}
  .vct-beneath{position:absolute!important;top:0;height:74px;opacity:0;pointer-events:none;overflow:hidden}
  .vct-field:focus-within:has(select:focus-visible),.vct-shell:has(select:focus-visible){outline:3px solid #83e3e3;outline-offset:2px}
  .vct-raw{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .vct,.vct *{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
  .vct{position:relative;z-index:1}.vct-title{font:600 .85rem/1.25 system-ui,sans-serif;color:#ead7b3;overflow-wrap:anywhere}
  .vct-chips{display:flex;flex-wrap:wrap;gap:6px}#controls .vct-field.wide{grid-column:1/-1;flex-basis:100%}
  .vct-chip{flex:1 1 auto;min-width:40px;box-sizing:border-box;max-width:100%;display:flex;align-items:center;justify-content:center;min-height:44px;padding:4px 7px;border:1px solid #8a7045;border-radius:8px;background:#32291f;color:#fff1cf;font:600 .92rem/1.15 system-ui,sans-serif;text-align:center;cursor:pointer;touch-action:manipulation}
  .vct-chip.on,.vct-step.on{background:#e7c68a;border-color:#fff1b7;color:#241a0e}
  .vct-wheel{display:flex;align-items:center;gap:4px;min-width:0}.vct-nudge{flex:0 0 44px;height:48px;display:grid;place-items:center;border:1px solid #8a7045;border-radius:8px;background:#32291f;color:#f4d69a;font:700 1.6rem/1 Georgia,serif;cursor:pointer;touch-action:manipulation}
  .vct-strip{flex:1;min-width:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;-webkit-mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent)}
  .vct-strip::-webkit-scrollbar{display:none}.vct-strip::before,.vct-strip::after{content:'';flex:0 0 calc(50% - 29px)}.vct-step{flex:0 0 58px;box-sizing:border-box;height:48px;display:grid;place-items:center;scroll-snap-align:center;border:1px solid transparent;border-radius:8px;color:#fff1cf;font:600 1rem/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;cursor:pointer}
  .vct-shell{position:relative;grid-column:1/-1;flex:1 1 100%;min-width:0;padding:8px;border:1px solid #6f5b3c;border-radius:10px;background:#211a14}
  .vct-row{display:flex;align-items:stretch;gap:6px;min-width:0}.vct-tray.chain .vct-row{gap:0}.vct-place{flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;gap:4px}.vct-row>.fixed{flex:1 1 0;min-width:0}
  .vct-tile,.vct-slot{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:74px;padding:5px 2px;border:1px solid #a88b58;border-radius:8px;background:linear-gradient(160deg,#4a3b2b,#2b221a);color:#fff1cf;font:600 clamp(.66rem,2.9vw,.92rem)/1.12 system-ui,sans-serif;text-align:center;overflow-wrap:anywhere}
  .vct-tile *{pointer-events:none}.vct-tile .long{font-size:.84em;letter-spacing:-.02em;hyphens:auto}.vct-tile svg{flex:none;width:34px;height:34px}.vct-tile.fixed{border:2px solid #e7c68a}[data-vct-piece],.vct-slot.filled{cursor:grab;touch-action:none}
  .vct-slot:not(.filled){border:2px dashed #8da3ad;background:#101820;color:#8da3ad}.vct-slot.picked{outline:2px solid #83e3e3}.vct-slot.over{outline:3px solid #90f2ac}
  .vct-thread{flex:0 0 9px;align-self:center;height:4px;background:#536674}.vct-thread.good{background:#f3cf7a;box-shadow:0 0 8px #f3cf7a}.vct-thread.bad{background:repeating-linear-gradient(90deg,#ed8e82 0 3px,transparent 3px 5px)}
  #controls .vct-dials{grid-column:1/-1;flex:1 1 100%}.vct-dials{border:1px solid #6f5b3c;border-radius:10px;background:#211a14;min-width:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;padding:4px}.vct-dials .vct-field{align-items:center;gap:0;padding:2px 0 4px;border:0;background:none}
  .vct-dial{width:100%;height:58px;cursor:pointer;touch-action:manipulation}.vct-knob{position:absolute;left:50%;top:14px;width:40px;height:40px;margin-left:-20px;box-sizing:border-box;border:2px solid #1b130b;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fbe7ae,#c9943f 45%,#6d441a);box-shadow:0 2px 5px #000a;transform:rotate(45deg);transition:transform .16s}.vct-dial.left .vct-knob{transform:rotate(-45deg)}
  .vct-knob i{position:absolute;left:50%;top:-5px;width:6px;height:25px;margin-left:-3px;border-radius:3px;background:#1b130b;box-shadow:inset 0 0 0 1.5px #fff1b7}
  .vct-dial>b{position:absolute;left:50%;top:14px;width:2px;height:20px;margin-left:-1px;transform-origin:50% 100%;transform:rotate(45deg) translateY(-10px);background:linear-gradient(#ffe9a0 0 7px,transparent 7px)}.vct-dial>b+b{transform:rotate(-45deg) translateY(-10px)}
  @media(prefers-reduced-motion:reduce){.vct-knob{transition:none}}
  .vct-hint{margin:8px 0 5px;font-size:.8rem;color:#c6d6de}.vct-rack{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:6px;padding:7px;border:1px solid #806c48;border-radius:10px;background:#15110d}
  .vct-tags{list-style:none;display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 8px;padding:0}.vct-tags li{border:1px solid #6f5b3c;border-radius:12px;padding:3px 9px;font-size:.84rem;white-space:nowrap}
  .vct-rack .vct-tile{min-height:58px}.vct-rack .used{opacity:.25}.vct .lifted{opacity:.35}.vct-ghost{position:fixed;z-index:10000;width:88px;pointer-events:none;transform:translate(-50%,-85%) scale(1.08);box-shadow:0 8px 18px #000a}
  .deep-lab .vc-advanced-experiment{margin:6px 0 0}.vc-scene-scroll svg.deep-scene{min-width:0!important}.deep-scene text[font-size="11"]{font-size:13px}
  details.vc-advanced-experiment{padding:2px 10px;margin:8px 0}
  @media(max-width:480px){.vc-lab-banner img{max-height:62px!important}}
  @media(min-width:720px){.vc-lab-art section[aria-labelledby=experiment]:not(:has(.vcw)){display:grid;grid-template-columns:minmax(300px,42%) minmax(0,1fr);column-gap:14px;align-items:start;grid-auto-rows:min-content}.vc-lab-art section[aria-labelledby=experiment]>*{grid-column:1;min-width:0}.vc-lab-art section[aria-labelledby=experiment]>#visual{grid-column:2;grid-row:1/span 8}.vc-lab-art section[aria-labelledby=experiment]>.vc-workbench-footer{grid-column:1/-1}}
 `;
 return Object.freeze({install,tidy,css});
})();
/* Plain words for the tasks (Decision 139). The pinned models keep their own
 * terse sentences; here they are only read aloud differently. Every number of
 * the original stays, a sentence that does not match is shown as it is. */
const VcWords=(()=>{
 'use strict';
 const N='([−-]?[\\d.,]+)';
 const say={
  'ARC-002':[`Referenzpotenz: ${N}\\. Stelle den Energiekennwert auf das (\\d+)/(\\d+)-Fache der Referenz\\.`,(a,z,n)=>`Die Vergleichswelle hat die Potenz ${a}. Stelle deine Welle so ein, dass sie ${n==='1'?z+(z==='1'?'-mal':'-mal'):z+'/'+n+'-mal'} so viel Energie trägt.`],
  'ARC-004':[`.*bei (\\d)/8 der Periode liegen\\.`,'Verschiebe die zweite Welle, bis ihr erster Berg bei $1/8 der Periode liegt.'],
  'ARC-005':[`Erste Amplitude: ${N}\\. Erreiche bei gleicher Phase die Resultierende ${N}\\.`,'Die erste Welle ist $1 hoch. Lass die zweite im gleichen Takt schwingen, bis beide zusammen $2 hoch sind.'],
  'ARC-006':[`Erste Amplitude: ${N}\\. Erreiche bei Gegenphase die Resultierende ${N}\\.`,'Die erste Welle ist $1 hoch. Lass die zweite dagegen schwingen, bis zusammen nur noch $2 übrig bleibt.'],
  'ARC-007':[`Rekonstruiere.*`,'Baue den gemessenen Klang aus zwei Stimmen mit verschiedenem Takt nach. Die Reihenfolge ist egal.'],
  'ARC-008':[`Eigenfrequenz ${N} Hz\\. .*die ${N} nicht überschreitet.*`,'Der Kristall schwingt von selbst mit $1 Hz. Rege ihn so stark wie möglich an, aber nie über $2.'],
  'ARC-010':[`.*Reserve ${N}\\.`,'Finde einen Hinweg von K nach O und einen Rückweg nach K. Zusammen dürfen sie höchstens $1 Kraft kosten.'],
  'ARC-011':[`.*`,'Stelle die Lehrlaterne so ein, dass sie in allen acht Fällen leuchtet oder dunkel bleibt, wie es darunter steht.'],
  'ARC-012':[`Wasser bei ${N} °C\\. Erzeuge ${N} vollständige.*`,(t,n)=>`Das Wasser ist ${t} °C warm. Verwandle genau ${n} ${n==='1'?'Einheit':'Einheiten'} in Dampf. Es muss Wasser übrig bleiben, aber keine Wärme.`],
  'ARC-013':[`Geforderte Funktionen: (.+) und (.+)\\. .*`,'Gesucht sind $1 und $2. Wähle zwei verschiedene Platten, die das zusammen können.'],
  'ARC-014':[`Störung: ${N} Hz, Potenz ${N}\\. Nutzsignal: ${N} Hz, Potenz ${N}\\..*`,'Eine Störung mit $1 Hz und Potenz $2 überlagert dein Signal mit $3 Hz und Potenz $4. Lösche nur die Störung aus.'],
  'ARC-015':[`.*`,'Lege die Nullzone über Siegel und Falle. Die Laterne muss draußen bleiben.'],
  'ARC-016':[`Kernkosten ${N} und ${N}; Fusionsstufe ${N}; Mindestharmonie ${N} %.*`,'Verbinde zwei Kerne, die $1 und $2 kosten, zu Fusionsstufe $3. Die Harmonie muss mindestens $4 % betragen, die Kosten so klein wie möglich.'],
  'ARC-017':[`Gewöhnliche Resistenz ${N} %.*vier.*`,'Der Schild hat $1 % Widerstand. Wie viel bleibt gegen Brillanz übrig, wie viele von 4 Losen gewinnen, und welche Grenzen bleiben bestehen?'],
  'ARC-018':[`.*`,'Welche der drei Tafeln gibt den meisten überschüssigen Schaden an Gegner weiter? Wähle sie und nenne die Summe.'],
  'MEC-009':[`.*`,'Vier Wagenbahnen, vier Fragen. Stelle jede richtig ein.'],
  'MEC-010':[`Spannweite ${N} m, Eigenlast ${N} N, Fracht ${N} N\\. Druck je Pfeiler ≤ ${N} kPa, Plattenvorrat ${N} cm², obere Biegewucht ≤ ${N} N·m\\.`,'Die Brücke ist $1 m lang und wiegt $2 N, die Fracht $3 N. Jeder Pfeiler trägt höchstens $4 kPa, für die Platten hast du $5 cm², und die Biegewucht darf $6 N·m nicht übersteigen.'],
  'MEC-011':[`Speicherstein ${N} kg, Erdzugmaß ${N} m/s²\\. Hebe ${N} N um ${N} m, Zug höchstens ${N} N, Seilweg höchstens ${N} m\\. Übertragungswerke: rau ${N} %, geölt ${N} %, Lehrurmaß ${N} %\\.`,'Ein Stein von $1 kg (Erdzug $2 m/s²) soll $3 N um $4 m heben. Der Zug darf höchstens $5 N, der Seilweg höchstens $6 m betragen. Das raue Werk nutzt $7 %, das geölte $8 %, das ideale $9 %.'],
  'MEC-012':[`Laterne ${N} kg, Öffnung ${N} cm, Ziel \\((\\d),(\\d)\\), Dorn \\((\\d),(\\d)\\), Lehrreichweite ${N} .*höchstens ${N} N\\.`,'Greife die Laterne ($1 kg, $2 cm breit) und bring sie zum Feld ($3|$4). Der Dorn bei ($5|$6) versperrt den Weg. Du kommst $7 Felder weit und hast höchstens $8 N Kraft.'],
  'MEC-013':[`Quellen bei ${N} und ${N} m\\..*x=${N} m.*`,'Zwei Quellen liegen bei $1 und $2 m. Stelle sie so ein, dass sich ihr Zug bei $3 m genau aufhebt.'],
  'MEC-014':[`Pumpenkolben ${N} cm², Kraft ${N} N, Weg ${N} m, Kraftgüte ${N} %\\. Hebe ${N} N mindestens ${N} m\\.`,'Der Pumpenkolben misst $1 cm² und wird mit $2 N über $3 m gedrückt, $4 % der Kraft kommen an. Hebe damit $5 N mindestens $6 m hoch.'],
  'MEC-015':[`Zugrune ${N} N, Eingangsweg ${N} m\\. Last ≥ ${N} N, Hub ≥ ${N} m, Güte ≥ ${N} %\\. Traggrenzen Zahnrad/Seil/Kolben (\\d+)/(\\d+)/(\\d+) N.*Zahnrad 2·i_G, Seil n, Kolben 3·i_H, Bauweise 2 oder 5\\.`,'Du ziehst mit $1 N über $2 m. Hebe mindestens $3 N um $4 m bei mindestens $5 % Güte. Zahnrad, Seil und Kolben halten $6, $7 und $8 N aus. Baue mit möglichst wenig Marken: Jede Stufe kostet beim Zahnrad 2, beim Seil 1, beim Kolben 3, die Bauweise 2 (einfach) oder 5 (präzise).'],
  'ELE-001':[`.*ist Bahn ${N}\\..*U=${N} V\\.`,'Die Lampe ist an Bahn $1 unterbrochen. Schließe den Stromkreis über diese Bahn. Die Zelle liefert $2 V.'],
  'ELE-003':[`.*`,'Bei welchem Inhibitor bleibt U/I immer gleich? Wähle ihn und gib seine Hemmung an.'],
  'ELE-004':[`Unverzweigter Strom ${N} A, Messfenster ${N} s\\..*`,'Es fließen $1 A, du misst $2 s lang. Setze das Zählwerk in den Stromweg und gib die Ladung Q an.'],
  'ELE-005':[`Quelle ${N} V, zweite Teilspannung ${N} V \\(gerundet\\), Strom ≤ ${N} A\\.`,'Die Quelle liefert $1 V. Am zweiten Stein sollen $2 V anliegen, und es dürfen höchstens $3 A fließen.'],
  'ELE-006':[`Knoten: Gesamtmarke ${N}; Lampenmarke ${N}\\..*`,'In den Knoten fließen $1 Marken, zur Lampe gehen $2. Wie viele nimmt der zweite Zweig?'],
  'ELE-007':[`Werkleistung ≥ ${N} W; Strom ≤ ${N} A; Einsatz ${N} s, Vorrat ${N} J\\.`,'Der Wächter braucht mindestens $1 W, verträgt aber höchstens $2 A. Er arbeitet $3 s, der Vorrat beträgt $4 J.'],
  'ELE-008':[`Pflichtlast ${N} Ω bei ${N} V, Quelle max ${N} A\\..*`,'Eine Last mit $1 Ω muss an $2 V laufen, die Quelle verträgt $3 A. Entferne den Kurzschluss und wähle ein passendes Schutzsiegel. Der zweite Zweig ist freiwillig.'],
  'ELE-009':[`.*`,'Der Lehrvogel ist dunkel. Miss an zwei verschiedenen Stellen und finde heraus, welche Leitung unterbrochen ist.'],
  'ELE-010':[`.*Kraft ${N} Lehrmarken betragen\\.`,'Rechts der positiven Quelle soll eine Kraft von $1 wirken. Achte auf die Richtung.'],
  'ELE-011':[`Start ${N} V\\. Nach ${N} s soll U=${N} V \\(gerundet\\) erreichen\\.`,'Das Fass startet bei $1 V. Nach $2 s sollen noch etwa $3 V übrig sein.'],
  'ELE-012':[`Ziel: Stab (abstoßen|anziehen); Materialprobe (stark angezogen|kaum bewegt)\\.`,(s,p)=>`Der Magnet soll den Stab ${s}. Finde außerdem einen Stoff, ${p==='kaum bewegt'?'den er kaum bewegt':'den er stark anzieht'}.`],
  'ELE-013':[`Induktionsdruck ${N} V.*`,'Erzeuge $1 V in der Spule. Achte auf das Vorzeichen.'],
  'ELE-014':[`Eingang ${N} V, ${N} W verfügbar\\. Ausgang ${N} V und mindestens ${N} A\\.`,'Am Eingang liegen $1 V mit $2 W an. Am Ausgang brauchst du $3 V und mindestens $4 A.'],
  'ELE-015':[`Schütze Prüfmarke ${N} vor äußerer statischer Feldquelle ${N}\\..*`,'Schütze Marke $1 vor dem Feld der Quelle $2. Innen darf keine Ladung sein.'],
  'ELE-016':[`${N} V; Augenstrom ≥ ${N} A, Warnstrom ≥ ${N} A, Gesamt ≤ ${N} A, Schicht ${N} s\\..*`,'Der Kern liefert $1 V. Die Augen brauchen mindestens $2 A, die Warnung $3 A, zusammen höchstens $4 A, und das $5 s lang. Fallen die Augen aus, muss die Warnung weiterleuchten. Nimm den kleinsten Vorrat.'],
  'OPT-001':[`.*Eingangsrichtung ${N}°, Zielrichtung ${N}°.*\\(${N}° je Kerbe\\)\\.`,'Der Strahl kommt aus Richtung $1°. Drehe den Spiegel, bis er nach $2° weiterläuft. Jede Kerbe dreht um $3°.'],
  'OPT-002':[`.*`,'Drehe die Spiegel so, dass der Strahl erst den Stern trifft und dann das Fenster.'],
  'OPT-003':[`Erzeuge das Lichtmuster an den ${N} Schirmmarken: ([\\d ·]+) \\(.*`,'Bilde das Muster auf den $1 Marken nach: $2. Dabei heißt 0 Kernschatten, 1 Halbschatten und 2 volles Licht.'],
  'OPT-004':[`.*n=${N}\\. Ziel-Brechwinkel ${N}°\\.`,'Der Strahl kommt aus der Luft (Brechzahl $1). Im zweiten Stoff soll er im Winkel von etwa $2° weiterlaufen.'],
  'OPT-005':[`.*R/G/B = (\\d)/(\\d)/(\\d)\\.`,'Mische die Farbe des Rings: Rot $1, Grün $2, Blau $3.'],
  'OPT-006':[`Prismenwinkel ${N}°\\. Zielablenkungen Rot/Violett: ${N} / ${N}°\\.`,'Das Prisma hat einen Winkel von $1°. Lenke Rot um etwa $2° ab und Violett um etwa $3°.'],
  'OPT-007':[`.*Sternfänger ${N} m.*`,'Bündele die parallelen Strahlen genau auf dem Schirm, $1 m hinter der Linse.'],
  'OPT-008':[`Reelles Bild am Schirm ${N} m; Vergrößerungsbetrag ${N}\\.`,(m,v)=>`Bilde die Kerze scharf auf den Schirm in ${m} m Abstand ab. Das Bild soll ${v==='1'?'genauso groß wie die Kerze':v+'-mal so groß'} sein.`],
  'OPT-009':[`Trenne ${N} µrad; Vergrößerung ≥ ${N}; λ=${N} nm\\.`,'Trenne zwei Sterne, die nur $1 µrad auseinanderstehen, und vergrößere mindestens $2-fach. Das Licht hat $3 nm.'],
  'OPT-010':[`Fänger I ≥ ${N} W, II ≥ ${N} W\\. Eingang ≤ ${N} W.*`,'Fänger I braucht mindestens $1 W, Fänger II mindestens $2 W. Du hast höchstens $3 W. Nimm so wenig wie möglich.'],
  'OPT-011':[`Außen n=${N}\\. Grundwinkel der drei Segmente: (\\d+)/(\\d+)/(\\d+)°.*`,'Außen gilt die Brechzahl $1, die drei Stücke liegen bei $2°, $3° und $4°. Wähle Stoff und Winkel so, dass das Licht nirgends entweicht.'],
  'OPT-012':[`Wellenschritt ${N}\\. Intensitätsmaß Fänger I ${N}, II ${N}; zweiter Fänger hat zusätzlichen Versatz ${N}\\..*`,'Die Welle wiederholt sich alle $1 Schritte. Fänger I soll $2 zeigen, Fänger II $3. Zu Fänger II ist der Weg um $4 länger.'],
  'OPT-013':[`Sollmarken in drei Fenstern: ${N}/${N}/${N} .*`,'Verschiebe das Trugbild, bis es links bei $1, rechts bei $2 und im dritten Fenster bei $3 erscheint.'],
  'OPT-014':[`Spiegelpfad durch \\(\\d,\\d\\) zum Stern \\(\\d,\\d\\)\\..*erhält ${N} W: Fänger I ≥ ${N} W, II ≥ ${N} W; .*bei ${N} m\\.`,'Führe den Strahl über den Stern zum Ausgang. Dort werden $1 W geteilt: mindestens $2 W für Fänger I, mindestens $3 W für Fänger II. Die Linse muss bei $4 m bündeln.'],
  'ALC-001':[`Stelle (.+) aus Teilchensorte ${N} dar\\.`,(z,n)=>`Zeige ${{Feststoff:'einen Feststoff',Gas:'ein Gas',Flüssigkeit:'eine Flüssigkeit'}[z]??z} aus Teilchen der Sorte ${n}.`],
  'ALC-002':[`Gemisch: ${N} Grobkorn-, ${N} Eisen- und ${N} gelöste Salzmarken\\..*`,'Im Glas sind $1 Teile Grobkorn, $2 Teile Eisen und $3 Teile gelöstes Salz. Trenne alles sauber. Das Salz kommt zuletzt.'],
  'ALC-003':[`Ausgang ${N}\\+${N} g, sichtbarer Rückstand ${N} g\\..*`,'Vorher waren es $1 g und $2 g, sichtbar übrig sind $3 g. Wie viel Gas ist entwichen? Und wie viel wiegt alles zusammen?'],
  'ALC-004':[`Löse ${N} g\\. Löslichkeitskarten (\\d+)/(\\d+)/(\\d+) g je ${N} g.*`,'Löse $1 g vollständig. $5 g Wasser nehmen kühl $2 g auf, mittel $3 g und warm $4 g. Nimm so wenig Wasser wie möglich.'],
  'ALC-005':[`.*c A(\\d)B(\\d)\\..*`,(a,b)=>`Gleiche aus: a A₂ + b B₂ → c A${a==='1'?'':'₀₁₂₃₄₅₆'[a]}B${b==='1'?'':'₀₁₂₃₄₅₆'[b]}. Nimm die kleinsten ganzen Zahlen.`],
  'ALC-006':[`Stammlösung ${N} mol/L\\. Zielkonzentration ${N} mol/L \\(gerundet\\), Endvolumen ≥ ${N} L\\.`,'Verdünne die Lösung von $1 mol/L auf etwa $2 mol/L. Am Ende brauchst du mindestens $3 L.'],
  'ALC-007':[`Gelöst ${N} g in ${N} g Wasser\\. Gewinne ≥ ${N} g Kristalle; mindestens ${N} g je Lehrkeim\\.`,'In $2 g Wasser sind $1 g gelöst. Gewinne mindestens $3 g Kristalle, an jedem Keim mindestens $4 g.'],
  'ALC-008':[`Im geschlossenen Lehrgefäß ${N} Stoffmarken\\. Sammle genau ${N} kondensierte Marken; ${N} .*`,'Im Kolben sind $1 Teile. Fange genau $2 davon als Flüssigkeit auf. Um ein Teil zu verdampfen, brauchst du $3 Wärme.'],
  'ALC-009':[`Ladungen ${N.replace('−-','−+-')} und ${N}\\..*`,'Die Ionen tragen $1 und $2. Bilde die kleinste Gruppe ohne Ladung.'],
  'ALC-010':[`Geberzeichen (links|rechts) verliert ${N} e⁻, Nehmer nimmt ${N} e⁻ auf\\..*`,'Der Geber steht $1 und gibt $2 Elektronen ab, der Nehmer nimmt $3 auf. Gleiche mit den kleinsten Zahlen aus.'],
  'ALC-011':[`Geber-Halbzelle (links|rechts)\\..*`,'Der Geber steht $1. Schließe Draht und Ionenbrücke und bestimme, wo die Oxidation stattfindet.'],
  'ALC-012':[`Virtuelle Nehmerelektrode (links|rechts); ${N} Elektronen je Einheit, Ziel ${N} Einheiten\\..*`,(s,e,n)=>`Die Nehmerelektrode ist ${s}. Scheide ${n} ${n==='1'?'Einheit':'Einheiten'} ab, jede braucht ${e} Elektronen.`],
  'ALC-013':[`Lehrdicke ${N}, Dauer ${N}; Verlustraten (\\d)/(\\d)/(\\d)\\. Rest je Feld ≥ ${N}; .*`,'Drei Bleche sind $1 dick und verlieren je Zeitschritt $3, $4 und $5. Nach $2 Schritten muss überall mindestens $6 übrig sein. Eine Schicht halbiert den Verlust, eine verstärkte viertelt ihn. Nimm möglichst wenig Schutz.'],
  'ALC-014':[`Lehrbarrieren (\\d+)/(\\d+)/(\\d+); Aktivierungsvorrat ${N}, gleiche Endenergie ${N}\\..*`,'Der Berg ist direkt $1 hoch, mit Katalysator A $2, mit B $3. Du hast Schwung für $4, das Ziel liegt bei $5. Wähle einen Weg, der reicht, und gib einen benutzten Katalysator zurück.'],
  'ALC-015':[`Vorrat A/B/C (\\d+)/(\\d+)/(\\d+)\\..*Bilde ${N} Z.*`,'Du hast $1 A, $2 B und $3 C. Station 1 macht A zu X, Station 2 macht X und B zu Y, Station 3 macht Y und C zu Z. Stelle $4 Z her und lass wenig dazwischen liegen.'],
  'ALC-016':[`Referenzwege A/B/C: erste Analyse (\\d)/(\\d)/(\\d), zweite (\\d)/(\\d)/(\\d)\\. Probe: zunächst ${N}\\. Kalibriertes Signal ${N} von ${N}\\..*`,'Auf der ersten Karte wandern A, B und C bis $1, $2 und $3, auf der zweiten bis $4, $5 und $6. Die Probe wandert zuerst bis $7. Miss noch einmal, wenn mehrere passen. Das Signal zeigt $8 von $9: Wie rein ist sie?'],
  'ALC-017':[`A/B-Vorrat (\\d+)/(\\d+), Ziel ${N} AB\\. Fehlende Formteile ${N}\\..*`,(a,b,z,f)=>`Du hast ${a} A und ${b} B. Bilde ${z} AB. Dem Siegel ${f==='1'?'fehlt 1 Teil':'fehlen '+f+' Teile'}: Ergänze, was fehlt, und erhalte das alte Siegel.`],
  'ALC-018':[`Vorrat ${N}; Ziel ≥ ${N} Produktmarken, Reinheit ≥ ${N} %.*liefern (\\d+)/(\\d+)/(\\d+) % Ausbeute und (\\d+)/(\\d+)/(\\d+) % Reinheit\\..*`,'Stelle mindestens $2 Teile mit mindestens $3 % Reinheit her, höchstens $1 stehen bereit. Schnell bringt $4 % Ausbeute bei $7 % Reinheit, sauber $5 % bei $8 %, mehrstufig $6 % bei $9 %. Prüfe zwischendurch und setze so wenig wie möglich ein.'],
  'THE-001':[`Erster Körper m=${N} kg, Lehr-c=${N} J/\\(kg·K\\)\\. .*um ${N} K\\.`,'Beide Körper sollen bei gleicher Wärme um $3 K wärmer werden. Der erste wiegt $1 kg, beide brauchen $2 J je kg und K.'],
  'THE-002':[`Eismasse ${N}; Erwärmung bis Schmelzpunkt ${N} Marken, ${N} je Schmelzmarke\\. Schmelze exakt ${N} .*`,(m,a,b,z)=>`Du hast ${m} Teile Eis. Bis zum Schmelzpunkt kostet es ${a} Wärme, danach ${b} je Teil. Schmilz genau ${z} ${z==='1'?'Teil':'Teile'}.`],
  'THE-003':[`Gleicher Stoff bei ${N}°C und ${N}°C\\. Zielgleichgewicht ${N}°C\\.`,'Mische Wasser von $1 °C und $2 °C, bis es $3 °C hat.'],
  'THE-004':[`Leitwerte Wand/Dach/Spalt: (\\d+)/(\\d+)/(\\d+) W/K, ΔT=${N} K\\. Bauvorrat ${N}; Dämmstufe kostet je ${N}, Dichtung ${N}\\..*`,'Je Grad verlieren die Wand $1 W, das Dach $2 W und der Türspalt $3 W, und draußen ist es $4 K kälter. Du hast $5 Baumarken: Eine Dämmstufe kostet $6, die Dichtung $7. Halte möglichst viel Wärme drinnen.'],
  'THE-005':[`Stange ${N} m, Erwärmung ${N} K\\. Fuge höchstens ${N} mm\\..*`,'Eine $1 m lange Stange wird $2 K wärmer. Lass eine Fuge, in die sie sich ausdehnen kann: so klein wie möglich, höchstens $3 mm.'],
  'THE-006':[`A=${N} m², ΔT=${N} K\\. Wärmefänger ≥ ${N} W; Schutzseite ≤ ${N} W\\..*`,'Durch $1 m² bei $2 K Unterschied sollen oben mindestens $3 W fließen, unten höchstens $4 W. Beide Platten sind gleich dick.'],
  'THE-007':[`Warmer Aufstieg soll (links|rechts) liegen;.*`,'Die warme Luft soll $1 aufsteigen und durch den anderen Raum zurückkehren.'],
  'THE-008':[`Einstrahlung ${N} W über ${N} s\\. Fänger ≥ ${N} J, geschützte Platte ≤ ${N} J\\. Schirm lässt dort ${N} % durch\\.`,'Das Feuer strahlt $2 s lang mit $1 W. Der Fänger soll mindestens $3 J aufnehmen, die geschützte Platte höchstens $4 J. Der Schirm lässt $5 % durch.'],
  'THE-009':[`.*Druckkarte ≤ ${N}; (\\d)/(\\d)/(\\d) .*1/2/3\\. Führe genau ${N} Marken zurück\\.`,'Führe genau $5 Teile Dampf als Wasser zurück. Der Druck darf höchstens $1 sein. Ein Teil Dampf kostet bei Druck 1, 2 und 3 je $2, $3 und $4 Wärme.'],
  'THE-010':[`.*Gesamtmasse ${N}, anfängliche Schmelzenergie ${N}; ${N} Marken je Schmelzeinheit\\. Erzeuge ${N} flüssige Marken\\. Zwischenenergie ${N}–${N}\\.`,'Von $1 Teilen Eis sollen am Ende $4 flüssig sein. Jedes Teil braucht $3 Wärme, $2 stecken schon darin. Zwischendurch muss der Stand zwischen $5 und $6 bleiben.'],
  'THE-011':[`Vorräte I/II (\\d+)/(\\d+), Zielwärme ≥ ${N}\\. Pfad I verliert ${N} %, II ${N} %, Kühlraum darf ≤ ${N} erhalten\\..*`,'Quelle I hat $1 Wärme, Quelle II $2. Bring mindestens $3 zum Fänger. Unterwegs gehen von I $4 % verloren, von II $5 %. In den Kühlraum dürfen höchstens $6. Verbrauche so wenig wie möglich.'],
  'THE-012':[`Warmspeicher ${N} K, Kältesenke ${N} K\\. Werk ≥ ${N} J; Abwärme ≤ ${N} J\\..*`,'Die Maschine läuft zwischen $1 K und $2 K. Sie soll mindestens $3 J Arbeit leisten und höchstens $4 J Abwärme abgeben. Kein Gütesiegel darf besser sein als 1 − kalt/warm. Nimm möglichst wenig Wärme.'],
  'MAT-001':[`Volumen ${N} cm³, Masse ${N} g\\..*`,'Der Würfel hat $1 cm³ und wiegt $2 g. Aus welchem Stoff ist er? Bestimme auch seine Dichte.'],
  'MAT-002':[`Muster mit Fehlstellen: ([\\d ?]+)\\..*`,'Ergänze die Lücken im Muster $1 und gib an, nach wie vielen Plätzen es sich wiederholt.'],
  'MAT-003':[`.*Oberfläche Härte ≥ ${N}, Halterung Zähigkeit ≥ ${N}\\.`,'Die Oberfläche braucht mindestens Härte $1, die Halterung mindestens Zähigkeit $2. Die Werte stehen unter den Karten im Bild: erst Härte, dann Zähigkeit.'],
  'MAT-004':[`.*Bindungen (\\d–\\d), (\\d–\\d)\\. Verbinde ${N} mit ${N} .*`,'Zwischen $1 und $2 halten die Fäden noch. Verbinde Knoten $3 mit Knoten $4 und spanne dafür so wenige neue wie möglich.'],
  'MAT-005':[`Lehrzug ${N} N, Länge ${N} m\\. Spannung ≤ ${N} MPa, Dehnungslänge ≤ ${N} m\\..*`,'Am $2 m langen Seil hängen $1 N. Die Spannung darf höchstens $3 MPa betragen, das Seil sich höchstens $4 m dehnen. Nimm es so dünn wie möglich.'],
  'MAT-006':[`Lehrlast ${N} N\\. .*≤ ${N} MPa\\.`,'Das Glas trägt $1 N. An der Kerbe dürfen höchstens $2 MPa auftreten. Je spitzer die Kerbe, desto stärker die Spannung: glatt 1-fach, rund 1,5-fach, stumpf 2-fach, spitz 3-fach.'],
  'MAT-007':[`Masse ${N} g\\. .*Härte ≥ ${N}, Leitung ≥ ${N}\\..*`,'Gieße $1 g Legierung mit mindestens Härte $2 und Leitung $3. Die Karten verlangen 10 %, 25 % oder 50 % Zusatz. Wiege die passende Menge ab.'],
  'MAT-008':[`Risskarten.*≤ ${N} MPa.*`,'Welcher der drei Risse ist am gefährlichsten? Wähle ihn und nimm so viel Last weg, dass alle Risse bei höchstens $1 bleiben.'],
  'MAT-009':[`Werkstück #\\d+, ${N} fehlende Zellen, Originalstoff ${N}\\..*`,'Dem Werkstück fehlen $1 Teile aus Stoff $2. Ergänze es mit demselben Stoff, verbinde alles und erhalte das alte Siegel.'],
  'MAT-010':[`Trenne Zielknoten ${N} vom geschützten Verbund (\\d–\\d), .*`,'Löse Knoten $1 heraus. Die Verbindung $2 muss halten. Die Zahlen im Bild sagen, was jede Bindung kostet. Gib so wenig wie möglich aus.'],
  'MAT-011':[`.*Härte ≥ ${N}, Zähigkeit ≥ ${N}; .*`,'Das Werkstück braucht mindestens Härte $1 und Zähigkeit $2. Vergleiche die vier Glührollen und nimm die mit dem kleinsten Aufwand.'],
  'MAT-012':[`Steifheitsziel X/Y (\\d+)/(\\d+); Vorrat ${N}\\..*`,'Der Verbund braucht längs mindestens $1 und quer mindestens $2 Steifheit. Du hast $3 Material: Längs- und Querlagen kosten 1, beidseitige 2. Die Leitung muss halten.'],
  'MAT-013':[`.*erste Sollposition ([+−]);.*`,'Plus und Minus sollen sich im Kristall abwechseln, vorn steht $1. Fülle die umrandeten Plätze und erhalte den Einschluss ganz hinten.'],
  'MAT-014':[`Last ${N} N, Zähigkeit ≥ ${N}, .*Masse ≤ ${N}, Leitung ≥ ?${N}\\..*`,'Die Brücke trägt $1 N. Sie braucht mindestens Zähigkeit $2 und Leitung $4 und darf höchstens $3 wiegen. Schließe Lücke und Leitung und baue so leicht wie möglich.'],
  'VIT-001':[`.*Beobachtet: (\\d)/(\\d)\\..*`,'Welche Karte zeigt deinen Fund? Vergleiche Blatt und Rand. Passen mehrere, sieh dir die Blüte an. Bleibt es unklar, sag das ehrlich.'],
  'VIT-002':[`.*Atmung ${N} Marke\\. Netto ≥ ${N}, .*≤ ${N}\\..*`,'Der knappste Stoff bestimmt, wie viel die Pflanze aufbaut, $1 davon veratmet sie wieder. Übrig bleiben soll mindestens $2. Licht, Wasser und CO₂ dürfen zusammen höchstens $3 kosten.'],
  'VIT-003':[`Wasserfeld ${N}, Mineralfeld ${N}, staunasses Feld ${N}\\..*`,'Wasser liegt in Feld $1, Mineralien in Feld $2, Feld $3 ist staunass. Führe die Wurzeln zu beidem. Im nassen Feld brauchen sie offene Luftporen.'],
  'VIT-004':[`.*Ziel ≥ ${N} Punkte\\. .*zusammen ≤ ${N}\\..*`,'Erreiche mindestens $1 Wachstum. Licht und Wasser dürfen zusammen höchstens $2 betragen. Ändere immer nur einen Regler, dann siehst du, was er bewirkt.'],
  'VIT-005':[`Organische Restmarken ${N}\\. Führe mindestens ${N} .*mind\\. ${N} Marken\\)\\.`,'$1 Teile Laub liegen am Boden. Bring mindestens $2 davon zurück zur Pflanze. Außerdem braucht sie mindestens $3 Sonne.'],
  'VIT-006':[`.*links ${N}, rechts ${N}\\..*`,'Links sind $1 Stoffteile gelöst, rechts $2. Wähle eine Haut, die nur Wasser durchlässt, und sag voraus, wohin es strömt.'],
  'VIT-007':[`.*: (.+)\\.`,'Baue eine typische $1. Was gehört hinein, was nicht?'],
  'VIT-008':[`Glucosevorrat ${N}, Sauerstoff ${N}\\. .*`,'Du hast $1 Zucker und $2 Sauerstoff. Jeder Zucker braucht 6 Sauerstoff und ergibt 6 CO₂ und 6 Wasser. Setze so viel um, wie möglich ist.'],
  'VIT-009':[`Dimensionsloser Modellwert ${N}; zusätzlicher Störimpuls ${N} im zweiten Schritt\\. Ziel ${N}–${N} nach vier Schritten, keine Grenze ${N}–${N} überschreiten\\..*`,'Der Wert steht bei $1, im zweiten Schritt kommt eine Störung von $2 dazu. Nach vier Schritten soll er zwischen $3 und $4 liegen und nie unter $5 oder über $6 geraten. Verbrauche wenig.'],
  'VIT-010':[`Zweiter Abschnitt ${N} Takte, Synapse \\+${N} Takt\\. Zielankunft ${N} Takte\\..*Sperrzeit ${N} Takte.*`,(a,b,z,s)=>`Der zweite Weg dauert ${a} ${a==='1'?'Takt':'Takte'}, der Übergang ${b}. Das Signal soll nach ${z} Takten ankommen. Danach ist die Bahn ${s} Takte gesperrt: Ein zweiter Impuls muss stecken bleiben.`],
  'VIT-011':[`Halte die Last ${N} N am Arm ${N} durch Beuger\\. Zuggrenze ${N} N\\.`,'Halte $1 N am Arm der Länge $2. Welcher Muskel zieht, und wo setzt er an? Er schafft höchstens $3 N.'],
  'VIT-012':[`Nur virtueller Pfad ${N} freigegeben\\. Zieländerung ${N} Lehrmarken, Dauer ≤ ${N};.*`,'Nur Pfad $1 ist frei. Sende dort ein Signal der Stärke $2 in höchstens $3 Takten. Die anderen Pfade bleiben unberührt.'],
  'VIT-013':[`Licht ${N}, Wasser ${N}\\..*um ${N} Lichtmarken\\. Wachstum je Art ≥ ${N}\\.`,'Es gibt $1 Licht und $2 Wasser. Setze beide Arten auf verschiedene Plätze. Die hohe nimmt der Pflanze rechts neben ihr $3 Licht. Beide müssen mindestens $4 wachsen.'],
  'VIT-014':[`.*Schutz \\+${N}, höchstens ${N} Einsätze\\. Jede Phase ≥ ${N};.*`,'Wähle die Pflanze, die Frost, Sturm und Hitze am besten übersteht. Jede Phase braucht mindestens $3. Schutz gibt +$1, reicht aber nur für $2 Phasen. Es zählt die schwächste.'],
  'VIT-015':[`${N} Lehrperioden\\. Saatbestand ${N}, Boden ${N}, Wasser ${N}\\..*Gesamt-Ernte ≥ ${N}, Saat und Boden stets ≥ ?${N}\\..*`,'Plane $1 Jahre. Du beginnst mit $2 Saat, $3 Boden und $4 Wasser. Ernten kostet je 2 Boden und 3 Wasser, die Saat wächst um 2 minus Entnahme. Ruhen gibt 2 Boden und kostet 1 Wasser. Ernte mindestens $5 und lass Saat und Boden nie unter $6 fallen.'],
  'VIT-016':[`.*Zustand ${N}, Reserven ${N}\\. Nach erster Phase Modellstörung ${N}\\. Zielzustand ${N}–${N}, jeder Zwischenschritt ${N}–${N};.*`,'Die Lehrfigur steht bei $1 und hat $2 Reserven. Nach dem ersten Impuls kommt eine Störung von $3. Bring sie am Ende auf $4 bis $5, zwischendurch immer zwischen $6 und $7. Verbrauche so wenig wie möglich.']
 };
 for(const k in say)say[k][0]=new RegExp('^'+say[k][0]+'$','s');
 // German decimals, and no more digits than the picture shows.
 const zahl=s=>s.replace(/(\d+)\.(\d+)/g,(_,a,b)=>{let v=a+'.'+b;if(b.length>2)v=Number(v).toFixed(Number(v)>=1?2:3);return v.replace(/0+$/,'').replace(/\.$/,'').replace('.',',');});
 const dull=[[/\s*(Lokale mathematische Reflexionsreferenz\.|Gerundete Lehrmarken; keine Änderung am Hostvertrag\.|Historischer Diagnosekern; die Messungen werden je virtueller Anordnung frisch ausgewertet\.|Qualitative Lehrfeldwerte\.)/,''],[/Noch nicht alle Prüfsiegel erfüllt\./,'Noch stimmt nicht alles.'],[/Alle Prüfsiegel erfüllt\./,'Alles stimmt. Jetzt prüfen!'],[/\b1 (Schwingung|Einheit)en\b/,'1 $1'],[/ K_[LR] \(/,' ('],[/η_V/,'η'],[/ in F_A-Einheiten/,''],[/K_I (\d)/,'Riss $1'],[/ \(Lehr(maß|marken|wert)( MPa)?\)/,(_,a,m)=>m?' (MPa)':''],[/ \(relative (Lehrm|M)arken\)/,''],[/Lehrmarken/,'Marken']];
 const plain=s=>zahl(dull.reduce((t,[a,b])=>t.replace(a,b),s));
 // A number and its unit stay on one line.
 const tie=s=>s.replace(/(\d) (?=(?:N|V|A|W|J|K|g|kg|m|cm|mm|nm|s|L|Hz|MPa|kPa|µrad|Ω|°C|mol|N·m)(?![\wäöüß])|%)/g,'$1\u00a0');
 function task(id,text){return tie(told(id,text));}
 function told(id,text){const e=say[id];if(!e)return plain(text);const m=e[0].exec(text);if(!m)return plain(text);const g=m.slice(1).map(zahl);return typeof e[1]==='function'?zahl(e[1](...g)):e[1].replace(/\$(\d)/g,(_,n)=>g[n-1]);}
 // Bare 0/1 switches that carry no legend in the original label.
 const fields=[[/^Bindung \d–\d lösen|^Schutzphase/,['nein','ja']],[/^Reparaturfaden/,['ohne','mit']],[/^(Membranumhüllter Kern|Chloroplasten|Zellwand|Mitochondrien)$/,['fehlt','da']]];
 const names=(id,label,n)=>id==='MAT-013'&&/^Fehlstelle/.test(label)?['−','+']:(fields.find(f=>f[0].test(label)&&f[1].length===n)?.[1]??null);
 return Object.freeze({task,plain,names,has:id=>!!say[id]});
})();
/* One page for every lesson and examination (Decision 139): the picture first,
 * the task as a whispered thought, compact controls, small tools. Presentation
 * only; it moves the existing nodes and gives them back on undo. */
const VcStage=(()=>{
 'use strict';
 const line=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
 const ICON={book:'<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',reset:'<path d="M20 11a8 8 0 1 0-2.300 6"/><path d="M20 4v7h-7"/>',leave:'<path d="M6 6l12 12M18 6L6 18"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01"/>',};
 const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;};
 // The full name stays the accessible name; the eye gets a sign and one short word.
 function tool(node,icon,caption,name=node.textContent){node.classList.add('vcs-tool');node.setAttribute('aria-label',name);node.title=name;node.innerHTML=line(ICON[icon]);const s=el('span');s.textContent=caption;node.append(s);return node;}
 function mount({bank,title,leave,side,tools,submit,sheets=[]}){
  const $=id=>document.getElementById(id),controls=$('controls'),visual=$('visual'),readout=$('readout'),goal=$('goal'),notice=$('notice'),old=[...bank.childNodes];
  const homes=[notice,submit,...tools].map(n=>[n,n.parentNode]);
  const head=el('div','vcs-head'),scene=el('div','vcs-scene'),pill=el('div','vcs-pill'),voice=el('div','vcs-voice'),panel=el('div','vcs-panel'),bar=el('div','vcs-bar');
  head.append(leave,title,...side);pill.append(notice);voice.setAttribute('aria-hidden','true');scene.append(pill,voice);panel.append(controls,visual,readout);
  bar.append(...sheets,...tools,submit);submit.classList.add('vcs-check');submit.setAttribute('aria-label',submit.textContent);submit.textContent='Prüfen';
  bank.prepend(head,scene,goal,panel,bar);goal.classList.add('vcs-goal');document.body.classList.add('vcs');
  const style=el('style');style.textContent=css;document.head.append(style);
  const place=()=>{for(const n of panel.querySelectorAll(':scope > .vcl,:scope > .vcw'))scene.prepend(n);const free=scene.querySelector('.vcl-wild');if(free){panel.querySelector(':scope > .vcl-wild')?.remove();panel.append(free);}bank.classList.toggle('vcs-wave',!!scene.querySelector('.vcw'));};
  const moved=new MutationObserver(place);moved.observe(panel,{childList:true});place();
  // The models write their own sentences; what the player reads is said in plain words.
  const read=()=>{const id=$('lesson').value,raw=goal.textContent;if(goal.dataset.said!==raw){const said=VcWords.task(id,raw);goal.dataset.said=said;if(said!==raw)goal.textContent=said;}
   const walk=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('option,.vct-raw,script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});for(let n;n=walk.nextNode();){const said=VcWords.plain(n.data);if(said!==n.data)n.data=said;}};
  const words=new MutationObserver(read);words.observe(goal,{childList:true,characterData:true,subtree:true});words.observe(panel,{childList:true,characterData:true,subtree:true});read();
  let timer=0;const hush=()=>{clearTimeout(timer);voice.classList.remove('on');};
  const speak=()=>{clearTimeout(timer);voice.textContent=goal.textContent;requestAnimationFrame(()=>voice.classList.add('on'));timer=setTimeout(hush,9000);};
  const base=notice.textContent,told=()=>pill.classList.toggle('on',!!notice.textContent.trim()&&notice.textContent!==base&&!/^Deine Antwort wird im Spiel/.test(notice.textContent));
  const heard=new MutationObserver(told);heard.observe(notice,{childList:true,characterData:true,subtree:true});told();
  const touch=e=>{hush();for(const s of sheets)if(s.open&&!s.contains(e.target))s.open=false;},edited=()=>pill.classList.remove('on');
  bank.addEventListener('pointerdown',touch,true);controls.addEventListener('change',edited,true);
  return {speak,hush,undo(){hush();words.disconnect();delete goal.dataset.said;moved.disconnect();heard.disconnect();bank.removeEventListener('pointerdown',touch,true);controls.removeEventListener('change',edited,true);style.remove();goal.classList.remove('vcs-goal');document.body.classList.remove('vcs');bank.classList.remove('vcs-wave');submit.classList.remove('vcs-check');submit.removeAttribute('aria-label');
   for(const n of scene.querySelectorAll(':scope > .vcl,:scope > .vcw'))controls.before(n);bank.replaceChildren(...old);for(const [n,home] of homes)if(home&&home!==bank)home.append(n);}};
 }
 const css=`html,body.vcs{height:100%;overflow:hidden}body.vcs{background:#100e0b!important;font:.95rem/1.4 system-ui,sans-serif}.vcs main{height:100%;max-width:none!important;padding:0!important;margin:0!important}.vcs .vcs-bank .vc-lab-banner{display:none}.vcs .vcs-reader .vc-lab-banner{margin:-18px -18px 14px;border:0;border-radius:0;background:none}
 body.vcs .vcs-bank{position:relative;box-sizing:border-box;height:100%;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;display:grid!important;grid-template:48px auto auto minmax(0,1fr) auto/minmax(0,1fr)!important;gap:0!important;align-items:stretch!important}
 body.vcs .vcs-bank>*{grid-column:auto!important;grid-row:auto!important;min-width:0}.vcs-head{display:flex;align-items:center;gap:6px;padding:0 6px;min-width:0}.vcs-head h2{flex:1;min-width:0;margin:0!important;font-size:1.05rem!important;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .vcs .vcs-tool.vcs-leave{flex:0 0 44px;width:44px;min-height:44px;height:44px;padding:0;border:0;background:none;color:#e7c68a}.vcs .vcs-leave svg{width:26px;height:26px}.vcs .vcs-leave span{display:none}
 .vcs .vcs-side{flex:none;min-height:36px;margin:4px 0;padding:0 12px;border-radius:20px;border:1px solid #a68a58;background:#2b2117;color:#f0d9a6;font-size:.82rem;position:relative}.vcs .vcs-side:after{content:'';position:absolute;inset:-5px}
 .vcs-scene{position:relative;min-height:0}.vcs .vcs-scene .vcl{margin:0;position:static}.vcs .vcs-scene .vcl canvas,.vcs .vcs-scene .vcw canvas{border-width:1px 0;border-radius:0}.vcs .vcs-scene .vcw{margin:0}.vcs .vcs-scene .vcw canvas{height:clamp(240px,54vh,560px)}.vcs .vcw-say{margin:4px 10px;min-height:2.8em}.vcs .vcw-row{padding:0 8px}
 .vcs .vcl-wild{min-height:44px;margin:4px 0;font-size:.86rem;background:#241c33;border-color:#8d74c4;color:#e6d8ff}
 .vcs-voice{position:absolute;inset:0;display:grid;place-content:center;padding:12px 30px;text-align:center;font:italic clamp(1rem,4.3vw,1.5rem)/1.4 Georgia,serif;color:#e6d8ff;text-shadow:0 0 14px #a67cff,0 1px 3px #000;background:radial-gradient(closest-side,#0a0b1ef5,#0a0b1ed0 70%,#0a0b1e70);opacity:0;transition:opacity .7s;pointer-events:none}.vcs-voice.on{opacity:1}body.vcs #mode{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.vcs-wave .vcs-voice{place-content:start center;padding-top:24px;background:linear-gradient(#0a0b1ef0,#0a0b1e00 45%)}
 .vcs-pill{position:absolute;left:50%;bottom:8px;z-index:2;transform:translateX(-50%);display:none;align-items:center;gap:4px;width:max-content;max-width:calc(100% - 20px);padding:7px 14px;border-radius:18px;border:1px solid #e7c68a;background:#17110bf5;pointer-events:none}.vcs-pill.on{display:flex}.vcs-wave .vcs-pill{bottom:auto;top:12px}.vcs-pill #notice{margin:0!important;min-height:0!important;font-size:.9rem;line-height:1.25}.vcs-pill .vc-result-seal{width:28px!important;height:28px!important}
 .vcs .vcs-goal{margin:0!important;padding:7px 12px;font-size:.93rem!important;line-height:1.3;font-weight:600;color:#ffe9bd;background:#1c1610;border-bottom:1px solid #4b3d28}
 .vcs-panel{min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 8px}.vcs .vcs-panel #controls{margin:0!important;overflow:visible}.vcs .vcs-panel .row{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr))!important;gap:5px!important;align-items:stretch;margin:0 0 5px!important}
 .vcs .vct-field{flex-flow:row wrap!important;align-items:center;gap:3px 8px!important;margin:0!important;padding:4px 6px 4px 10px!important;border-color:#4b3d28}.vcs .vct-field>.vct-title{flex:0 1 25%;min-width:64px;font-size:.8rem;line-height:1.15;hyphens:auto}.vcs .vct-field>.vct-chips{flex:1 1 210px;min-width:min-content;gap:3px;flex-wrap:nowrap}.vcs .vct-field>.vct-chips:has(>:nth-child(7)){display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.vcs .vct-field>.vct-wheel{flex:1 1 210px}.vcs .vct-chip{min-width:40px;padding:2px 5px;font-size:.86rem;hyphens:auto;overflow-wrap:break-word}
 .vcs .vct-dials .vct-field{flex-flow:column!important;padding:2px 0 4px!important}.vcs .vct-dials .vct-title{flex:none;min-width:0}.vcs .vct-shell{padding:6px!important}.vcs .vct-shell .vct-hint{display:none}.vcs .vct-tile,.vcs .vct-slot{min-height:56px;padding:3px 2px}.vcs .vct-tile svg{width:28px;height:28px}.vcs .vct-rack{margin-top:6px;padding:5px;gap:5px}.vcs .vct-rack .vct-tile{min-height:48px}.vcs .vct-beneath{height:56px}
 .vcs .vcs-panel #visual{background:none!important;overflow:visible;margin:0}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))){display:block;width:auto!important;margin:2px 0;font-size:.82rem}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) tbody{display:flex;flex-wrap:wrap;gap:4px}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) tr:has(th){display:none}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) thead{display:none}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) tr{display:inline-flex;gap:6px;padding:2px 10px;border:1px solid #3d4a50;border-radius:13px;background:#131b1f}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) td{border:0;padding:0;text-align:left}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) td:first-child{color:#a9bac2}.vcs .data-table:not(:has(.barcell,tr>:nth-child(3))) td+td{font-weight:700;color:#ffe9bd}
 .vcs .data-table{font-size:.84rem;margin:4px 0}.vcs .data-table :is(td,th){hyphens:auto;overflow-wrap:break-word;padding:4px 3px}.vcs .vcs-panel h3{margin:8px 2px 2px;font-size:.95rem}.vcs .vcs-panel p{margin:6px 2px;font-size:.86rem;line-height:1.35}.vcs .vcs-panel fieldset{margin:0 0 8px;padding:2px 8px 6px;border:1px solid #4b3d28;border-radius:10px}.vcs .vcs-panel legend{padding:0 6px;color:#e7c68a;font-weight:700}
 .vcs .vcs-panel .readout{margin:4px 0!important;padding:4px 10px!important;font-size:.82rem;border-left-width:2px}.vcs details.vc-advanced-experiment{margin:4px 0!important;padding:0 10px!important;border-color:#3d3324}.vcs details.vc-advanced-experiment>summary{font-size:.82rem;font-weight:600;color:#bfa878}
 .vcs-bar{position:relative;display:flex;align-items:stretch;gap:6px;padding:6px 8px max(8px,env(safe-area-inset-bottom));background:#120e0a;border-top:1px solid #4b3d28}.vcs .vcs-tool{flex:0 0 52px;box-sizing:border-box;width:52px;min-height:48px;height:48px;margin:0;padding:3px 0;display:grid;justify-items:center;align-content:center;gap:1px;border:1px solid #6f5b3c;border-radius:8px;background:#241c13;color:#f0d9a6;font:600 .68rem/1 system-ui,sans-serif}.vcs .vcs-tool svg{width:21px;height:21px}.vcs .vcs-check{flex:1;min-width:0;min-height:48px;margin:0;border-radius:8px;font-weight:700;font-size:1rem;color:#241603!important;background:linear-gradient(#f3d48c,#c8953e)!important;border-color:#ffe9b8!important}
 .vcs-sheet{flex:0 0 52px;margin:0!important;padding:0!important;border:0!important;background:none!important}.vcs-sheet>summary{list-style:none}.vcs-sheet>summary::-webkit-details-marker{display:none}.vcs-sheet[open]>summary{border-color:#ffe9b8!important}.vcs-sheet>.vcs-leaf{position:absolute;left:0;right:0;bottom:100%;z-index:6;max-height:60vh;overflow:auto;padding:12px 14px;border-top:1px solid #a68a58;border-radius:14px 14px 0 0;background:#211a13;box-shadow:0 -10px 34px #000c}.vcs-leaf p{margin:6px 0}.vcs-leaf .toolbar{display:flex;gap:6px;margin:0}.vcs-leaf .toolbar button{flex:1;margin:0;padding:4px;font-size:.84rem}
 @media(orientation:landscape) and (min-width:640px){body.vcs .vcs-bank:not(.vcs-wave){grid-template:48px auto minmax(0,1fr) auto/minmax(0,1fr) minmax(290px,38%)!important}.vcs-bank:not(.vcs-wave)>.vcs-head{grid-column:1/-1!important}.vcs-bank:not(.vcs-wave)>.vcs-scene{grid-row:2/5!important;grid-column:1!important;display:grid;place-items:center;overflow:hidden}.vcs-bank:not(.vcs-wave)>.vcs-scene .vcl{width:min(100%,calc((100vh - 50px)*1.6))}.vcs-bank:not(.vcs-wave)>.vcs-goal{grid-row:2!important;grid-column:2!important}.vcs-bank:not(.vcs-wave)>.vcs-panel{grid-row:3!important;grid-column:2!important}.vcs-bank:not(.vcs-wave)>.vcs-bar{grid-row:4!important;grid-column:2!important}.vcs-bank.vcs-wave .vcw canvas{height:clamp(150px,56vh,520px)}}
 @media(min-width:760px) and (orientation:portrait){body.vcs{font-size:1.05rem}.vcs .vct-chip{font-size:1rem}.vcs .vcs-goal{font-size:1.1rem!important}.vcs .vct-field>.vct-title{font-size:.95rem}}
 @media(prefers-reduced-motion:reduce){.vcs-voice{transition:none}}`;
 return Object.freeze({mount,tool});
})();
/* The first sphere wave (ARC-001, Decision 106). The teacher's wave crosses the
 * table once and flares where a ring belongs. The player lays the rings, may let
 * the own wave run once as a trial, and binds the second run. Presentation only:
 * the rings are translated into frequency and wavelength and written through the
 * original selects; the original check decides. */
const VcWave=(()=>{
 'use strict';
 const SHOW=6.2,RUN=2.6,TX=.045,TY=.24,A1='#6fe3ff',A2='#ff8ad0',MIX='#d8c4ff';
 // Rune rings for the harder table: colour and sign belong together, so colour alone never decides.
 const RUNES=[['Blau','#6fb6ff'],['Gold','#ffc65a'],['Grün','#7cf0a0']];
 const wave=(k,x)=>Math.sin(2*Math.PI*k*x);
 // ring places for k waves on the table: crests and troughs, for few waves also points between
 const places=k=>(k===1?[.08,.25,.42,.58,.75,.92]:k===2?[.125,.25,.375,.5,.625,.75,.875]:Array.from({length:2*k},(_,i)=>(2*i+1)/(4*k))).map(x=>({x,y:wave(k,x)}));
 // rings are alike: compare them from left to right
 function judge(rings,k,runes=null){const want=places(k),have=[...rings].sort((a,b)=>a.x-b.x);return have.map((r,i)=>({ring:r,want:want[i],ok:!!want[i]&&Math.abs(r.x-want[i].x)<=TX&&Math.abs(r.y-want[i].y)<=TY&&(!runes||r.rune===runes[i])}));}
 function nearest(rings,k,all){const cost=q=>rings.reduce((s,r)=>s+(wave(q,Math.max(0,Math.min(1,r.x)))-r.y)**2,0);return all.filter(q=>q!==k).sort((a,b)=>cost(a)-cost(b))[0];}
 function mount({p,selects,before,submit,say}){
  const k=p.cycles/p.seconds,want=places(k),practice=p.practice!==false,box=document.createElement('div'),cv=document.createElement('canvas'),row=document.createElement('div'),text=document.createElement('p'),c=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  box.className='vcw';cv.tabIndex=-1;cv.setAttribute('role','img');cv.setAttribute('aria-label','Tisch mit silbernen Ringen. Statt der Ringe lassen sich Frequenz und Wellenlänge auch über die Auswahlfelder einstellen.');text.className='vcw-say';text.setAttribute('role','status');row.className='vcw-row';
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;row.append(b);return b;};
  const again=button('Welle noch einmal zeigen',()=>show()),trial=button('Probelauf',()=>run(false));
  const harder=button('Schwerer: Farbrunen',()=>{if(!['bereit','legen'].includes(phase)||submit.disabled)return;deal(!runes);show();});harder.hidden=!practice;
  box.append(cv,text,row);before.before(box);const hall=new Image();hall.src='visuals/lab-art/n2-background-ARC.webp';
  let W=0,H=0,last=null,clock=0,phase='bereit',t=0,drag=null,over=false,trials=practice?Infinity:1,sparks=[],flares=[],runes=null,passing=false,manual=false,own=false,end=null,verdict=null,wins=0,see=1;
  const rings=want.map((_,i)=>({home:(i+1)/(want.length+1),x:0,y:-2,placed:false,rise:0}));
  const FX=x=>W*(.06+.88*x),FY=y=>H*.4-y*H*.235,XF=px=>(px/W-.06)/.88,YF=py=>(H*.4-py)/(H*.235),shelf=()=>H*.87;
  const tell=s=>{text.textContent=s;};
  function deal(on){runes=on?want.map((_,i)=>i%RUNES.length).sort(()=>Math.random()-.5):null;const pile=runes?[...runes].sort(()=>Math.random()-.5):[];rings.forEach((r,i)=>Object.assign(r,{placed:false,rise:0,y:-2,rune:runes?pile[i]:null}));harder.textContent=on?'Einfacher: Silberringe':'Schwerer: Farbrunen';}
  function refresh(){const free=rings.filter(r=>!r.placed).length;again.hidden=!practice||phase!=='legen';harder.hidden=!practice||!['bereit','legen'].includes(phase);trial.hidden=phase!=='legen';trial.disabled=free>0||trials<1||submit.disabled;trial.textContent=practice?'Probelauf':'Probelauf (noch '+trials+')';}
  function show(){if(!['bereit','legen'].includes(phase)||submit.disabled)return;phase='zeigen';t=0;tell(runes?'Achte auf Ort und Farbe der Lichtblitze. Dorthin gehört der Ring mit derselben Rune.':'Achte auf die Lichtblitze. Dort gehört je ein Ring hin.');refresh();}
  function lay(){phase='legen';t=0;tell('Ziehe die Ringe dorthin, wo es geblitzt hat.');refresh();}
  function answer(q){own=true;for(const [s,v] of [[selects[0],q],[selects[1],p.speed/q]]){const i=[...s.options].findIndex(o=>Math.abs(Number(o.value)-v)<1e-9);if(i>=0&&i!==s.selectedIndex){s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}));}}own=false;}
  function run(final){
   if(phase!=='legen'||rings.some(r=>!r.placed)||submit.disabled||!final&&trials<1)return Promise.resolve(false);
   if(!final)trials--;verdict=judge(rings,k,runes);phase='lauf';t=0;tell(final?'Deine Welle läuft …':'Probelauf …');refresh();
   return new Promise(done=>{end=()=>{const good=verdict.every(v=>v.ok);
    if(good){phase='resonanz';t=0;for(const v of verdict)Object.assign(v.ring,v.want);tell('Resonanz! '+k+(k===1?' Schwingung':' Schwingungen')+' in jeder Sekunde, '+String(p.speed/k).replace('.',',')+' m von Berg zu Berg: '+k+' · '+String(p.speed/k).replace('.',',')+' = '+p.speed+' m/s.');setTimeout(()=>{if(over)return;if(!final){phase='legen';tell('Der Probelauf stimmt. Jetzt darfst du verbindlich prüfen.');refresh();}done(true);},calm?1200:4600);}
    else{phase='blitz';t=0;tell(final?'Die Welle ist zerrissen.':'Die Welle springt aus der Bahn. '+(trials>0?'Verschiebe die Ringe und versuche es noch einmal.':'Verschiebe die Ringe. Der nächste Lauf zählt.'));setTimeout(()=>{if(over)return;phase=final?'aus':'legen';refresh();done(true);},1500);}};});
  }
  const point=e=>{const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];},where=r=>r.placed?[FX(r.x),FY(r.y)]:[W*r.home,shelf()+(1-r.rise)*H*.2];
  cv.addEventListener('pointerdown',e=>{if(phase==='bereit'){show();return;}if(phase!=='legen'||submit.disabled||drag)return;const [x,y]=point(e);let best=null,m=Math.max(34,W*.05);for(const r of rings){const q=where(r),d=Math.hypot(q[0]-x,q[1]-y);if(d<m){m=d;best=r;}}if(!best)return;drag={id:e.pointerId,r:best,dx:where(best)[0]-x,dy:where(best)[1]-y};cv.setPointerCapture?.(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const [x,y]=point(e),r=drag.r;r.placed=true;r.x=Math.max(0,Math.min(1,XF(x+drag.dx)));r.y=Math.max(-2.1,Math.min(1.5,YF(y+drag.dy)));});
  const drop=e=>{if(drag?.id!==e.pointerId)return;const r=drag.r;drag=null;if(r.y<-1.45){r.placed=false;r.rise=1;}refresh();if(phase==='legen'){const n=rings.filter(q=>!q.placed).length;tell(n?'Noch '+n+(n===1?' Ring.':' Ringe.'):practice?'Alle Ringe liegen. Lass deine Welle laufen.':trials>0?'Alle Ringe liegen. Ein Probelauf ist frei, danach zählt es.':'Alle Ringe liegen. Der nächste Lauf zählt.');}};
  cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
  const rewire=list=>{selects=list;for(const s of selects)s.addEventListener('change',()=>{if(!own)manual=true;});};rewire(selects);
  // The original button stays the binding one; it first lets the player's wave run.
  const guard=e=>{if(over||!e.target.closest?.('#submit')||submit.disabled)return;if(passing){passing=false;return;}const any=rings.some(r=>r.placed);if(manual&&!any)return;
   e.preventDefault();e.stopImmediatePropagation();if(phase==='bereit'||phase==='zeigen'){say('Rufe zuerst die Welle und lege die Ringe.');return;}if(phase!=='legen')return;
   const free=rings.filter(r=>!r.placed).length;if(free){say('Es '+(free===1?'fehlt noch ein Ring.':'fehlen noch '+free+' Ringe.'));return;}
   const right=judge(rings,k,runes).every(v=>v.ok);void run(true).then(ok=>{if(!ok||over)return;answer(right?k:nearest(rings,k,p.frequencies));passing=true;if(practice&&!right)phase='legen';submit.click();passing=false;refresh();});};
  document.addEventListener('click',guard,true);
  // ---- drawing
  const glowLine=(pts,color,w=3,a=1)=>{if(pts.length<2)return;c.save();c.globalCompositeOperation='lighter';c.lineJoin=c.lineCap='round';c.strokeStyle=color;for(const [q,o] of [[w*5,.1],[w*2.6,.22],[w,.95]]){c.globalAlpha=o*a;c.lineWidth=q;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}c.strokeStyle='#fff';c.globalAlpha=.7*a;c.lineWidth=w*.35;c.stroke();c.restore();};
  const spark=(x,y,color,n=1)=>{if(!calm)for(let i=0;i<n;i++)sparks.push({x,y,vx:(Math.random()-.5)*50,vy:(Math.random()-.6)*50,t:.5+Math.random()*.7,c:color,r:1+Math.random()*1.8});};
  const flare=(x,y,a,color='#fff')=>{const R=Math.min(W,H)*.13*a;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(.25,'rgba(160,235,255,'+a*.6+')');g.addColorStop(1,'rgba(90,170,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill();c.strokeStyle=color;c.lineCap='round';for(let i=0;i<4;i++){const q=i*Math.PI/4+clock*.4,l=R*(i%2?.8:1.5);c.globalAlpha=a*(i%2?.5:.9);c.lineWidth=i%2?1:1.8;c.beginPath();c.moveTo(x-Math.cos(q)*l,y-Math.sin(q)*l);c.lineTo(x+Math.cos(q)*l,y+Math.sin(q)*l);c.stroke();}c.restore();};
  const sign=(u,x,y,q,a=1)=>{c.save();c.translate(x,y);c.globalAlpha=a;c.strokeStyle='#fff';c.lineWidth=Math.max(1.6,q*.2);c.lineCap=c.lineJoin='round';c.beginPath();const P=[[[0,-1],[.9,.7],[-.9,.7],[0,-1]],[[0,-1],[.8,0],[0,1],[-.8,0],[0,-1]],[[0,-1],[0,1],null,[-.8,-.35],[.8,.35],null,[.8,-.35],[-.8,.35]]][u];let open=true;for(const v of P){if(!v){open=true;continue;}c[open?'moveTo':'lineTo'](v[0]*q,v[1]*q);open=false;}c.stroke();c.restore();};
  const ring=(r,x,y,hot,see=1)=>{const R=Math.max(12,Math.min(20,W*.024)),lift=drag?.r===r?1.25:1;c.save();c.globalAlpha=see;c.translate(x,y);c.scale(lift,lift);if(hot||drag?.r===r){c.shadowColor=hot||'#bfe8ff';c.shadowBlur=18;}else{c.shadowColor='#000a';c.shadowBlur=6;c.shadowOffsetY=3;}
   const g=c.createLinearGradient(-R,-R,R,R);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#b9c6d8');g.addColorStop(.6,'#6f7d94');g.addColorStop(1,'#e8eef7');c.strokeStyle=g;c.lineWidth=R*.32;c.beginPath();c.arc(0,0,R,0,7);c.stroke();c.shadowColor='transparent';c.strokeStyle='#26304688';c.lineWidth=1;c.beginPath();c.arc(0,0,R*1.17,0,7);c.stroke();c.beginPath();c.arc(0,0,R*.83,0,7);c.stroke();
   if(r.rune!=null){const u=RUNES[r.rune][1];c.fillStyle=u+'44';c.beginPath();c.arc(0,0,R*.84,0,7);c.fill();c.strokeStyle=u;c.lineWidth=R*.22;c.beginPath();c.arc(0,0,R*1.02,0,7);c.stroke();sign(r.rune,0,0,R*.42,see);}
   c.strokeStyle=hot||'#8fdcff';c.globalAlpha=(hot?1:.75)*see;c.lineWidth=1.4;for(let i=0;i<6;i++){const q=i*Math.PI/3+clock*(hot?1.4:.25);c.beginPath();c.moveTo(Math.cos(q)*R*.88,Math.sin(q)*R*.88);c.lineTo(Math.cos(q+.16)*R*1.12,Math.sin(q+.16)*R*1.12);c.stroke();}c.restore();};
  const curve=(q,from,to,amp=1,shift=0)=>{const out=[];for(let i=0;i<=120;i++){const x=from+(to-from)*i/120;out.push([FX(x),FY(amp*Math.sin(2*Math.PI*(q*x-shift)))]);}return out;};
  let bolt=[],boltAt=0;
  function lightning(from,to){if(clock-boltAt>.07||!bolt.length){boltAt=clock;const rest=verdict.map(v=>v.ring).filter(r=>r.x>=from-.001),stops=[[FX(from),FY(wave(k,from))],...rest.map(r=>[FX(r.x),FY(r.y)]),[FX(1.04),FY((Math.random()-.5)*2.2)]];bolt=[];stops.forEach((s,i)=>{if(!i){bolt.push(s);return;}const a=stops[i-1],n=5;for(let j=1;j<=n;j++){const u=j/n,o=j<n?1:0;bolt.push([a[0]+(s[0]-a[0])*u+o*(Math.random()-.5)*W*.03,a[1]+(s[1]-a[1])*u+o*(Math.random()-.5)*H*.2]);}});}return bolt.filter(q=>q[0]<=FX(to));}
  function draw(dt){
   if(hall.complete&&hall.naturalWidth){const z=Math.max(W/hall.naturalWidth,H/hall.naturalHeight);c.drawImage(hall,(W-hall.naturalWidth*z)/2,(H-hall.naturalHeight*z)*.5,hall.naturalWidth*z,hall.naturalHeight*z);}else{c.fillStyle='#141126';c.fillRect(0,0,W,H);}
   const v=c.createLinearGradient(0,0,0,H);v.addColorStop(0,'rgba(8,6,24,.82)');v.addColorStop(.7,'rgba(10,8,28,.72)');v.addColorStop(1,'rgba(18,10,8,.92)');c.fillStyle=v;c.fillRect(0,0,W,H);
   // oak table, where the rings wait, and the rest line of the wave
   const wood=c.createLinearGradient(0,H*.77,0,H);wood.addColorStop(0,'#5b3b22');wood.addColorStop(.12,'#3b2413');wood.addColorStop(1,'#1f120a');c.fillStyle=wood;c.fillRect(0,H*.77,W,H*.23);c.fillStyle='#c9973f';c.fillRect(0,H*.77,W,2);c.strokeStyle='rgba(170,200,255,.16)';c.lineWidth=1;c.setLineDash([4,8]);for(const y of [-1,0,1]){c.beginPath();c.moveTo(FX(0),FY(y));c.lineTo(FX(1),FY(y));c.stroke();}c.setLineDash([]);
   if(phase==='bereit'){const a=.75+.25*Math.sin(clock*2.4);flare(W/2,H*.4,calm?.7:a*.85);c.fillStyle='#eaf6ff';c.textAlign='center';c.font='600 17px Georgia,serif';c.fillText('Tippe, um die Welle zu rufen',W/2,H*.62);c.textAlign='start';}
   if(phase==='zeigen'){const f=t/SHOW*1.35-.05,from=Math.max(0,f-.42),to=Math.min(1,f);if(to>from){const pts=curve(k,from,to),n=pts.length;for(let i=0;i<4;i++)glowLine(pts.slice(Math.floor(n*i/4)),A1,3.2,.35);if(f<=1){const h=pts.at(-1);flare(h[0],h[1],.42);spark(h[0],h[1],A1,1);}}
    for(const w of want)if(!w.lit&&f>=w.x){w.lit=true;{const u=runes?.[want.indexOf(w)];flares.push({x:w.x,y:w.y,t:1,u});spark(FX(w.x),FY(w.y),u==null?'#fff':RUNES[u][1],14);}}if(f>1.36){for(const w of want)w.lit=false;lay();}}
   if(phase==='lauf'){const f=t/RUN*1.08,bad=verdict.findIndex(q=>!q.ok),stop=bad<0?1:Math.max(.01,Math.min(verdict[bad].ring.x,verdict[bad].want?.x??1)-.03),to=Math.min(1,f);glowLine(curve(k,0,Math.min(to,stop)),A2,3.4);if(to>stop)glowLine(lightning(stop,f),'#ffd0f0',3);const h=to>stop?bolt.filter(q=>q[0]<=FX(f)).at(-1):[FX(to),FY(wave(k,to))];if(h){flare(h[0],h[1],to>stop?.6:.4,A2);spark(h[0],h[1],A2,to>stop?4:1);}if(f>=1.06){const e=end;end=null;e?.();}}
   if(phase==='blitz'){const bad=verdict.findIndex(q=>!q.ok),stop=Math.max(.01,Math.min(verdict[bad].ring.x,verdict[bad].want?.x??1)-.03),a=Math.max(0,1-t/1.3);if(t<.12&&!calm){c.fillStyle='rgba(255,220,245,.28)';c.fillRect(0,0,W,H);}glowLine(curve(k,0,stop),A2,3,a);glowLine(lightning(stop,1.1),'#ffd0f0',3.2,a);}
   let bob=null;
   if(phase==='resonanz'){const s=t*.55,g=Math.min(1,t/2.2),e=1+.5*g*g*(3-2*g);bob=x=>e*Math.sin(2*Math.PI*(k*x-s));const mix=Math.min(1,Math.max(0,(t-.7)/1.6));if(mix<1){const d=.16*(1-mix);glowLine(curve(k,0,1,1+.1*g,s+d),A1,3.4,1-mix*.8);glowLine(curve(k,0,1,1+.1*g,s-d),A2,3.4,1-mix*.8);}
    if(mix>0){const pts=curve(k,0,1,e,s),gl=c.createLinearGradient(FX(0),0,FX(1),0);for(let i=0;i<=8;i++)gl.addColorStop(i/8,[A1,MIX,A2][(i+Math.floor(t*3))%3]);glowLine(pts,gl,4.6,mix);if(Math.random()<.8){const q=pts[Math.floor(Math.random()*pts.length)];spark(q[0],q[1],[A1,A2,MIX][Math.floor(Math.random()*3)],2);}}}
   for(const o of flares){o.t-=dt*1.05;const a=Math.max(0,o.t),x=FX(o.x),y=FY(o.y);if(o.u!=null){const R=Math.min(W,H)*.17,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,RUNES[o.u][1]);g.addColorStop(1,RUNES[o.u][1]+'00');c.save();c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill();c.restore();}flare(x,y,a*(o.u==null?1:.7),o.u==null?'#fff':RUNES[o.u][1]);if(o.u!=null)sign(o.u,x,y,Math.min(W,H)*.045,a);}flares=flares.filter(o=>o.t>0);
   // while the teacher's wave runs again, the rings stay where they lie but let it shine through
   see+=((phase==='zeigen'?.28:1)-see)*(calm?1:Math.min(1,dt*7));
   if(phase!=='bereit')rings.forEach((r,i)=>{if(phase==='zeigen'){if(!r.placed&&!r.rise)return;}else if(!r.placed&&r.rise<1)r.rise=Math.min(1,Math.max(0,(t-i*.09)*2.2)+(phase==='legen'?0:r.rise));let [x,y]=where(r);if(bob&&r.placed)y=FY(bob(r.x));const hot=phase==='resonanz'?MIX:phase==='lauf'&&r.placed&&t/RUN*1.08>r.x?A2:null;ring(r,x,y,hot,see);});
   for(const s of sparks){s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;c.globalAlpha=Math.max(0,Math.min(1,s.t));c.fillStyle=s.c;c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill();}c.globalAlpha=1;sparks=sparks.filter(s=>s.t>0).slice(-260);
   if(phase==='aus'){c.fillStyle='rgba(6,4,14,.55)';c.fillRect(0,0,W,H);}
  }
  const loop=now=>{if(over||!box.isConnected)return;requestAnimationFrame(loop);if(last===null)last=now;const dt=Math.min(.1,(now-last)/1000);last=now;const r=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r);}clock+=dt;t+=dt;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W,H);draw(dt);};
  requestAnimationFrame(loop);tell(practice?'Tippe auf den Tisch, um die Welle zu rufen.':'Tippe auf den Tisch. Die Welle läuft nur einmal, also sieh genau hin.');refresh();
  return {spec:p,box,rewire,dispose(){over=true;document.removeEventListener('click',guard,true);box.remove();}};
 }
 const css=`.vcw{margin:8px 0}.vcw canvas{display:block;width:100%;height:clamp(300px,50vw,430px);border:1px solid #a68a58;border-radius:10px;background:#141126;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer}.vcw-say{margin:8px 0;min-height:2.6em;color:#f6e1b5}.vcw-row{display:flex;flex-wrap:wrap;gap:8px}.vcw-row button{flex:1 1 150px;min-height:44px}.vcw-row [hidden]{display:none}
  .vcw-raw{display:none}
  .vc-lab-art section[aria-labelledby=experiment]:has(.vcw){display:block}
  #controls.vcw-behind{position:absolute;width:1px;height:1px;min-height:48px;min-width:160px;overflow:hidden;opacity:0;pointer-events:none}#controls.vcw-behind:has(select:focus-visible){position:static;width:auto;height:auto;opacity:1;overflow:visible}`;
 return Object.freeze({mount,places,judge,css});
})();
(function(root){
 'use strict';
 let current=null;
 const id=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,60}$/.test(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const must=(v,c)=>{if(!v)throw Error(c);};
 const hide=n=>{if(n)n.style.display='none';};
 // Original approved art; only static backgrounds and static UI parts are
 // reused here. Reserve instrument sets are not substitutes for live models.
 function installArt(taskId){
  const prefix=taskId.slice(0,3),base='visuals/lab-art/';
  const names={ARC:'Arcana',MEC:'Mechanica',ELE:'Electrica',OPT:'Optica',ALC:'Alchemica',THE:'Thermica',MAT:'Materia',VIT:'Vitalis'};
  must(Object.hasOwn(names,prefix),'HOSTED_ART_DISCIPLINE');
  const main=$('experiment').closest('main'),banner=document.createElement('figure');
  banner.className='vc-lab-banner';banner.dataset.labDiscipline=prefix;
  const room=document.createElement('img');room.src=base+'n2-background-'+prefix+'.webp';room.alt='Labor der '+names[prefix];room.width=1440;room.height=810;
  const caption=document.createElement('figcaption');caption.textContent='Arkanum · '+names[prefix];
  banner.append(room,caption);const picker=main.querySelector(".vc-admin-picker");if(picker)picker.after(banner);else main.prepend(banner);
  const style=document.createElement('style');style.textContent=`
   .vc-lab-banner{position:relative;overflow:hidden;border:1px solid #a68a58;border-radius:8px;margin:4px 0 10px;background:#1f201e}
   .vc-lab-banner img{display:block;width:100%;height:auto;max-height:160px;object-fit:cover;object-position:center}
   .vc-lab-banner figcaption{position:absolute;bottom:0;left:0;right:0;padding:7px 10px;color:#f6e1b5;background:linear-gradient(transparent,#17120fec);font:600 1rem Georgia,serif}
   body.vc-lab-art{--gold:#e7c68a;--panel:#28231d;--bg:#181613;color:#f4efe5;background:#181613}
   .vc-lab-art #controls label{color:#ead7b3}
   .vc-lab-art #controls select{background:#30271e;border-color:#967950;color:#fff4da}
   .vc-lab-art #visual .chart{border:1px solid #806c48;background:#101820}
   .vc-lab-art #submit{color:#fff1cf;background:#574124;border-color:#c3a36a}
   .vc-lab-art .vc-result-seal{width:38px;height:38px;object-fit:contain;vertical-align:middle;margin-right:6px}
   .vc-lab-art #visual,.vc-lab-art #n2-board,.vc-lab-art #build-board{border-radius:8px;background:radial-gradient(ellipse at center,#282b2a,#111b20 75%)} 
   .vc-lab-art .deep-lab{background:linear-gradient(145deg,#30271e,#151d20);border-color:#a68a58}
   .vc-lab-art .deep-control{background:#28231d;border-color:#967950}
   .vc-lab-art .deep-scene{border-color:#967950}
   .vc-lab-art .deep-stepper{grid-template-columns:44px minmax(0,1fr) 44px}
   .vc-lab-art .deep-stepper button{font-size:0;background:#32291f url('visuals/lab-art/ui-arrow-left.webp') center/30px 30px no-repeat}
   .vc-lab-art .deep-stepper button:last-child{background-image:url('visuals/lab-art/ui-arrow-right.webp')}
   .vc-lab-art input[type=range]{accent-color:#e7c68a;min-height:44px;touch-action:pan-y}
   .vc-lab-art input[type=range]::-webkit-slider-thumb{appearance:none;width:30px;height:30px;background:url('visuals/lab-art/ui-slider-handle.webp') center/contain no-repeat}
   .vc-lab-art .bar{background-color:#83e3e3;border-radius:4px}
   .vc-lab-art .bar-target{background-color:#e7c68a}
   .vc-lab-art .readout{border-color:#bc9b61;background:#201c16;color:#f6e1b5}
   .vc-lab-art .tile,.vc-lab-art .deep-palette,.vc-lab-art .deep-investigation{border-color:#967950}
   .vc-lab-art .deep-rack button[aria-pressed=true]{background:#59442a;border-color:#f1d59d}
   .vc-lab-art button,.vc-lab-art select,.vc-lab-art summary{min-height:44px}
   .vc-lab-art button{touch-action:manipulation}
   .vc-lab-art .data-table{font-size:.875rem;max-width:100%;overflow-wrap:anywhere}
   .vc-lab-art #visual,.vc-lab-art #controls{width:100%;min-width:0;max-width:100%;overflow-x:auto}
   .vc-lab-art #visual > *, .vc-lab-art #controls > *{max-width:100%;min-width:0}
   .vc-lab-art .deep-control>*{min-width:0;max-width:100%}
   .vc-lab-art .deep-control button,.vc-lab-art .deep-toolbar button{min-width:0;white-space:normal;overflow-wrap:anywhere}
   .vc-lab-art .deep-rack button,.vc-lab-art .deep-investigation{max-width:100%;overflow-wrap:anywhere}
   .vc-lab-art .vc-scene-scroll{min-width:0;max-width:100%;overflow:auto;overscroll-behavior-x:contain;border:1px solid #806c48;border-radius:8px}
   .vc-lab-art .vc-scene-scroll svg{max-height:none;display:block}
   .vc-lab-art .vc-scene-note{font-size:.8rem;color:#ead7b3;margin:4px 0}
   @media(max-width:480px){.vc-lab-banner img{max-height:100px}.vc-lab-art .chart{max-height:none}.vc-lab-art .deep-toolbar button{flex:1 1 44%}.vc-lab-art .slots{grid-template-columns:1fr}}
   @media(prefers-reduced-motion:reduce){.vc-lab-art *{animation:none!important;scroll-behavior:auto!important}}
  `+VcTouch.css+VcWave.css+(typeof VcLight!=='undefined'?VcLight.css:'');document.head.append(style);document.body.classList.add('vc-lab-art');
  const image=(name)=>{const img=document.createElement('img');img.src=base+name+'.webp';img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;return img;};
  const visual=$('visual'),notice=$('notice');let sceneOffset=0,drawerOpen=false,game=null,light=null;
  const rememberDrawer=e=>{if(e.target.classList?.contains('vc-advanced-experiment')&&e.target.isConnected)drawerOpen=e.target.open;};visual.addEventListener('toggle',rememberDrawer,true);
  const rememberScroll=e=>{if(e.target.classList?.contains('vc-scene-scroll'))sceneOffset=e.target.scrollLeft;};visual.addEventListener('scroll',rememberScroll,true);
  function enhance(){
   for(const scene of visual.querySelectorAll('svg.deep-scene,svg[role=group]')){
    if(scene.parentElement.classList.contains('vc-scene-scroll'))continue;
    const wrap=document.createElement('div'),note=document.createElement('p');
    wrap.className='vc-scene-scroll';wrap.tabIndex=0;wrap.setAttribute('aria-label','Seitlich verschiebbare Versuchsbank');
    note.className='vc-scene-note';note.textContent='Die Runen im Bild lassen sich ebenfalls antippen.';note.hidden=!scene.querySelector('[role=button]')||!!visual.querySelector('.vc-scene-note:not([hidden])');
    const focused=scene.contains(document.activeElement)?document.activeElement:null;scene.before(note,wrap);wrap.append(scene);wrap.scrollLeft=sceneOffset;focused?.focus({preventScroll:true});
   }
   VcTouch.install($('controls'),()=>M.evaluate(p,a).measurement?.edges);
   VcTouch.tidy(visual,$('controls'),drawerOpen);
   // The Nexus preview borrows this discipline's art while another task stays loaded.
   if(p.taskId===taskId&&typeof VcLight!=='undefined'&&VcLight.has(taskId)){
    const selects=[...$('controls').querySelectorAll('select')];
    if(selects.length&&(light?.spec!==p||light.selects[0]!==selects[0])){if(light?.spec!==p){light?.dispose();light=VcLight.mount({p,selects,before:$('controls'),busy:()=>$('submit').disabled,read:()=>{const r=M.evaluate(p,a);return {p,a,ok:r.ok,d:r.diagram,m:r.measurement};}});}else light.rewire(selects);if(light)light.selects=selects;}
    // Where parts are dragged into slots, a chamber that stays on top would cover the slots on a phone.
    document.querySelector('.vcl')?.classList.toggle('vcl-frei',!!$('controls').querySelector('.vct-shell'));
    // The chamber shows what the schematic drawings showed; tables stay, drawings join the drawer.
    const drawer=visual.querySelector('.vc-advanced-experiment'),lab=visual.querySelector(':scope > .deep-lab');if(light&&drawer){if(lab){lab.before(drawer);drawer.append(lab);}for(const n of [...visual.children])if(n!==drawer&&(n.tagName==='svg'||n.querySelector?.('svg')||n.classList.contains('vc-scene-note')))drawer.append(n);if(visual.lastChild!==drawer)visual.append(drawer);}
   }
   if(taskId==='ARC-001'&&p.taskId==='ARC-001'){
    const selects=[...$('controls').querySelectorAll('select')];$('controls').classList.add('vcw-behind');
    if(selects.length===2&&(game?.spec!==p||game.selects[0]!==selects[0])){const fresh=game?.spec!==p;if(fresh){game?.dispose();game=VcWave.mount({p,selects,before:$('controls'),submit:$('submit'),say:text=>put('notice',text)});}else game.rewire(selects);game.selects=selects;}
    // The two measuring graphs join the optional experiments; the table is the main instrument.
    const drawer=visual.querySelector('.vc-advanced-experiment');if(drawer)for(const n of [...visual.children])if(n!==drawer)drawer.append(n);
    $('readout').classList.toggle('vcw-raw',true);
   }
  }
  const chambers={OPT:[],ELE:['hosted-spark-chamber.js','hosted-mana-maze.js'],THE:['hosted-heat-chamber.js'],ALC:['hosted-brew-chamber.js'],MAT:['hosted-forge-chamber.js'],VIT:['hosted-garden-chamber.js'],MEC:['hosted-force-chamber.js'],ARC:['hosted-sphere-chamber.js']}[prefix];
  if(chambers&&typeof VcLight==='undefined'&&VcAdapterUrl){const queue=['hosted-light-chamber.js',...chambers],next=()=>{if(!style.isConnected)return;const file=queue.shift();if(!file){style.textContent+=VcLight.css;enhance();return;}const s=document.createElement('script');s.src=new URL(file,VcAdapterUrl).href;s.onload=next;document.head.append(s);};next();}
  const obs=new MutationObserver(()=>{enhance();const text=notice.textContent;
   const good=/^(Forschungsprüfung bestätigt\.|Gut gemacht\.|Übung gelöst\.)/.test(text),bad=/^(Prüfung nicht bestanden\.|Noch nicht ganz\.)/.test(text);
   const old=notice.previousElementSibling?.classList.contains('vc-result-seal')?notice.previousElementSibling:null;
   if(good||bad){const asset=good?'ui-success-seal':'ui-error-seal';if(old?.dataset.asset!==asset){old?.remove();const seal=image(asset);seal.dataset.asset=asset;seal.className='vc-result-seal';notice.before(seal);}}else old?.remove();
  });
  obs.observe($('controls'),{childList:true,subtree:true});obs.observe(notice,{childList:true});obs.observe(visual,{childList:true,subtree:true});
  // Observe only replacement of control rows, not generated outputs: no
  // recursive redraws or additional model writes.
  enhance();
  return ()=>{obs.disconnect();game?.dispose();light?.dispose();$('controls').classList.remove('vcw-behind');$('readout').classList.remove('vcw-raw');visual.removeEventListener('toggle',rememberDrawer,true);visual.removeEventListener('scroll',rememberScroll,true);for(const wrapper of visual.querySelectorAll('.vc-scene-scroll'))wrapper.replaceWith(...wrapper.childNodes);for(const n of visual.querySelectorAll('.vc-scene-note'))n.remove();banner.remove();style.remove();document.body.classList.remove('vc-lab-art');for(const n of main.querySelectorAll('.vc-result-seal'))n.remove();};
 }
 function mount({launch,submitAnswer,requestHelp,newId,onClose=()=>{}}){
  const scalarKey={weigh:'slot',mirror:'slot',nodeRead:'other'}[launch?.scalar];
  const scalarTask={weigh:'MEC-001',mirror:'OPT-001',nodeRead:'ELE-006'}[launch?.scalar];
  must(!current&&launch&&id(launch.attemptId)&&M.ids.includes(launch.taskId)&&
   (scalarKey?scalarTask===launch.taskId&&[0,1,2].includes(launch.stage)&&launch.prompt:!['MEC-001','OPT-001','ELE-006'].includes(launch.taskId)&&typeof launch.modelRevision==='string')&&
   integer(launch.seed)&&launch.seed<=0xffffffff&&integer(launch.helpLevel)&&launch.helpLevel<=3&&
   [submitAnswer,requestHelp,newId,onClose].every(f=>typeof f==='function'),'HOSTED_ARCANE_BINDING');
  // The actual original generator/presenter owns the view. Seed is a
  // renderer input only; it is not shown or sent back on submit or help.
  // Reference trials persist stage independently of the original model RNG.
  // Choose a renderer seed for the exact saved stage, then verify every
  // public measurement against the authoritative launch prompt.
  let renderSeed=launch.seed;
  if(scalarKey){
   let found=false;
   for(let i=0;i<256;i++){const candidate=(launch.seed+i)>>>0;if(M.generate(launch.taskId,candidate,false).stage===launch.stage){renderSeed=candidate;found=true;break;}}
   must(found,'HOSTED_SCALAR_STAGE');
  }
  $('lesson').value=launch.taskId;$('seed').value=String(renderSeed);start(false,scalarKey?undefined:launch.modelRevision);
  must(p.taskId===launch.taskId&&p.seed===renderSeed&&p.practice===false&&(scalarKey?p.stage===launch.stage:p.revision===launch.modelRevision),'HOSTED_ARCANE_MODEL');
  if(scalarKey){
   const q=launch.prompt;
   must(launch.scalar==='weigh'?p.left===q.left&&p.arm===q.arm&&p.right===q.right:
    launch.scalar==='mirror'?Math.hypot(Math.cos(p.target*Math.PI/180)-q.target.x,Math.sin(p.target*Math.PI/180)-q.target.y)<1e-8:
    p.all===q.all&&p.lamp===q.lamp,'HOSTED_SCALAR_PROMPT');
   document.body.dataset.hostedScalar=launch.scalar;
  }
  const spec=p,attemptId=launch.attemptId,token={};current=token;
  let pending=false,finished=false,closed=false,level=launch.helpLevel;
  for(const key of ['academy','lesson','practice','trial','next','next-lesson','construction','nexus','nexus2','lecture-section','liber','exercise','design-details'])hide($(key));
  hide(document.querySelector('label[for="lesson"]'));hide(document.querySelector('nav[aria-label="Lernpfad"]'));hide($('seed').closest('.row'));
  // Keep the original reading and free workbench intact on its own page;
  // this hosted instance is assessment only, with one immutable attempt.
  for(const key of ['lesson','discipline','practice','trial','next','next-lesson','seed']){const el=$(key);el.disabled=true;el.onchange=null;el.onclick=null;}
  $('mode').textContent='Forschungsprüfung · gebundener Versuch (Lehrmodell)';
  const action=$('submit'),hint=$('hint'),notice=$('notice');
  const baseNotice='Die Werkstatt prüft nur deine eingereichte Stellung. Keine praktische Material- oder Zauberfreigabe.';
  notice.textContent=baseNotice;action.textContent='Verbindlich prüfen';
  const hints=$('hints');hints.replaceChildren();
  if(level){const n=document.createElement('p');n.textContent='Bisher genutzte Hilfestufe: '+level;hints.append(n);}
  const helpButtons=[];
  const helpBar=document.createElement('div');helpBar.className='toolbar';
  for(let n=1;n<=3;n++){
   const b=document.createElement('button');b.type='button';b.textContent=['I · Denkanstoß','II · Erkenntnis','III · Lösungsweg'][n-1];helpBar.append(b);helpButtons.push(b);
   b.onclick=()=>ask(n);
  }
  hide(hint);hint.onclick=null;hints.before(helpBar);
  const close=document.createElement('button');close.type='button';close.textContent='Versuch schließen';action.parentElement.append(close);
  function live(){return !closed&&current===token&&p===spec&&p.taskId===launch.taskId&&p.seed===renderSeed&&p.practice===false;}
  function update(){const busy=closed||pending||finished;action.disabled=busy;$('reset').disabled=busy;for(const [i,b] of helpButtons.entries())b.disabled=busy||i+1>level+1;}
  function dispose(){if(closed)return;closed=true;current=null;action.onclick=null;update();close.remove();helpBar.remove();removeArt();style.remove();view.undo();title.remove();close.remove();extra.before(hints);extra.remove();footer.before(actions,notice);footer.remove();actions.classList.remove('vc-workbench-actions');bank.classList.remove('vcs-bank');document.body.classList.remove('vc-hosted-workbench');reset.classList.remove('vcs-tool');reset.removeAttribute('aria-label');reset.textContent=resetText;resetHome.append(reset);delete document.body.dataset.hostedScalar;onClose();}
  async function ask(n){
   if(!live()||pending||finished||n>level+1)return;
   pending=true;update();
   try{
    const requestId=newId();must(id(requestId),'HOSTED_ARCANE_REQUEST');
    const r=await requestHelp({requestId,attemptId,level:n});
    if(!live())return;
    must(r?.attemptId===attemptId&&integer(r.helpLevel)&&r.helpLevel>=Math.max(n,level)&&r.helpLevel<=3&&
     r.dialogue?.level===n&&typeof r.dialogue.text==='string'&&typeof r.dialogue.mentorName==='string','HOSTED_ARCANE_HELP');
    level=r.helpLevel;
    const line=document.createElement('p');line.textContent=r.dialogue.mentorName+' – '+r.dialogue.text;hints.append(line);
   }catch{if(live()){finished=true;notice.textContent='Hilfestatus unklar. Bitte Versuch neu öffnen.';}}
   finally{pending=false;if(live())update();}
  }
  action.onclick=async()=>{
   if(!live()||pending||finished)return;
   pending=true;update();notice.textContent='Die Werkstatt prüft deine Stellung …';
   try{
    const requestId=newId();must(id(requestId),'HOSTED_ARCANE_REQUEST');
    // No local M.check result, seed, success flag, cost, or help level
    // leaves this view. The host independently verifies the saved attempt.
    const r=await submitAnswer({requestId,attemptId,answer:scalarKey?a[scalarKey]:structuredClone(a)});
    if(!live())return;
    must(r?.attemptId===attemptId&&['completed','incorrect'].includes(r.status)&&typeof r.retryAllowed==='boolean'&&
     !(r.status==='completed'&&r.retryAllowed),'HOSTED_ARCANE_RECEIPT');
    finished=r.status==='completed'||!r.retryAllowed;
    notice.textContent=r.status==='completed'?'Forschungsprüfung bestätigt.':finished?'Prüfung nicht bestanden.':'Noch nicht richtig. Du kannst es erneut versuchen.';
   }catch{if(live()){finished=true;notice.textContent='Prüfstatus unklar. Bitte Versuch neu öffnen.';}}
   finally{pending=false;if(live())update();}
  };
  // Hosted-only presentation: preserve the pinned lab and all native callbacks.
  // The standalone research preview is never modified.
  const bank=$('experiment').closest('section'),main=bank.closest('main'),visual=$('visual'),controls=$('controls');
  document.body.classList.add('vc-hosted-workbench');
  for(const node of [...main.children])if(node!==bank)hide(node);
  for(const node of [...bank.children])if(node.tagName==='P'&&!node.id)hide(node);
  hide($('experiment'));hide($('reset').parentElement);
  const title=document.createElement('h2');title.className='vc-workbench-title';title.textContent=L[launch.taskId].name;
  bank.prepend(title);
  const extra=document.createElement('details');extra.className='vc-workbench-help';
  const summary=document.createElement('summary');summary.textContent='Rat des Lehrmeisters';extra.append(summary,helpBar,hints);hide($('hint-heading'));
  const actions=action.parentElement;actions.classList.add('vc-workbench-actions');
  const footer=document.createElement('div');footer.className='vc-workbench-footer';footer.append(notice,actions);
  bank.append(extra,footer);
  const style=document.createElement('style');document.head.append(style);
  bank.classList.add('vcs-bank');close.classList.add('vcs-leave');VcStage.tool(close,'leave','');
  // The help stays a disclosure; its summary becomes a tool, its content a sheet.
  const leaf=document.createElement('div');leaf.className='vcs-leaf';leaf.append(helpBar,hints);extra.append(leaf);extra.classList.add('vcs-sheet');VcStage.tool(summary,'help','Rat');
  const task=document.createElement('details'),taskHead=document.createElement('summary'),page=document.createElement('div');task.className='vcs-sheet';taskHead.textContent='Aufgabe genau lesen';page.className='vcs-leaf';for(const text of [$('exercise').textContent,$('mode').textContent,baseNotice]){const q=document.createElement('p');q.textContent=text;page.append(q);}task.append(VcStage.tool(taskHead,'book','Buch'),page);
  const reset=$('reset'),resetHome=reset.parentElement,resetText=reset.textContent;VcStage.tool($('reset'),'reset','Neu');
  const view=VcStage.mount({bank,title,leave:close,side:[],sheets:[task,extra],tools:[$('reset')],submit:action});
  const removeArt=installArt(launch.taskId);view.speak();
  notice.textContent='Deine Antwort wird im Spiel geprüft und gespeichert.';
  close.onclick=dispose;update();
  return Object.freeze({dispose});
 }
 // Instruction is entirely local and deliberately has no submit/help/save
 // host callbacks. The original fixed guided example and prediction remain.
 function mountLesson({taskId,mentorName,lecture:reading=false,onRead,onFragen,onClose,onExam}){
  must(!current&&M.ids.includes(taskId)&&typeof onClose==='function'&&typeof onExam==='function','HOSTED_LESSON');
  $('lesson').value=taskId;$('seed').value='17';start(true);
  const lecture=$('lecture-section'),bank=$('experiment').closest('section'),main=bank.closest('main');
  for(const node of [...main.children])if(node!==lecture&&node!==bank)hide(node);
  for(const key of ['practice','trial','next','next-lesson','design-details','method','level-profile','hint-heading','hint'])hide($(key));
  hide($('seed').closest('.row'));hide($('reset').parentElement);
  for(const node of [...bank.children])if(node.tagName==='P'&&!node.id)hide(node);
  $('mentor').textContent=mentorName;
  $('mode').textContent='Angeleitete Übung · keine Prüfungskosten oder Forschungs-EP';
  $('submit').textContent='Übung überprüfen';
  $('submit').onclick=()=>{const result=M.check(p,a);put('notice',(result.ok?'Gut gemacht. ':'Noch nicht ganz. ')+result.feedback);};
  const make=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b;};
  const back=make('Zur Vorlesung',()=>show(false)),exam=make('Forschungsprüfung beginnen',onExam),exit=make('Zurück zur Werkstatt',onClose),practiceBtn=make('Zur Übung',()=>{onRead?.();show(true);});
  const title=document.createElement('h2');title.className='vc-workbench-title';title.textContent=L[taskId].name;hide($('experiment'));hide($('exercise'));hide($('mode'));
  exit.classList.add('vcs-leave');VcStage.tool(exit,'leave','');exam.className='vcs-side';exam.setAttribute('aria-label',exam.textContent);exam.textContent='Prüfung';VcStage.tool(back,'book','Lesen');VcStage.tool($('reset'),'reset','Neu');
  bank.classList.add('vcs-bank');const view=VcStage.mount({bank,title,leave:exit,side:[exam],tools:[back,$('reset')],submit:$('submit')});
  // The lecture is a book page of its own. A new lesson opens with it, a known one with the bench (Decision 144).
  // Questions to the mentor belong to the lecture, never to the exam. The host answers; here only the text of this lecture is handed over.
  if(typeof onFragen==='function')try{onFragen(lecture,L[taskId].name+'\n'+[...lecture.querySelectorAll('.lecture-line,p,li')].filter(n=>!n.querySelector('p,li')).map(n=>n.textContent.trim()).filter(Boolean).join('\n'));}catch(e){}
  const foot=document.createElement('div');foot.className='vcs-reader-foot';foot.append(practiceBtn);lecture.append(foot);lecture.classList.add('vcs-reader');
  function show(practiceMode){lecture.style.display=practiceMode?'none':'';bank.style.setProperty('display',practiceMode?'grid':'none','important');if(practiceMode)view.speak();else{view.hush();lecture.scrollTop=0;}}
  const style=document.createElement('style');style.textContent='.vcs .vcs-reader{box-sizing:border-box;height:100%;overflow:auto;margin:0;padding:18px max(18px,calc(50% - 340px)) 0;border:0;border-radius:0;background:#1a140e;font-size:1.02rem;line-height:1.6}.vcs-reader h2{font-size:1.5rem;margin:0}.vcs-reader .lecture-line{margin:12px 0}.vcs-reader-foot{position:sticky;bottom:0;margin:14px -18px 0;padding:8px 18px max(10px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#1a140e 26%)}.vcs-reader-foot button{width:100%;min-height:48px;font-weight:700;color:#241603;background:linear-gradient(#f3d48c,#c8953e);border-color:#ffe9b8}#visual .deep-lab>p.small{display:none}';document.head.append(style);
  if(taskId==='ARC-001'){const orig=draw;draw=function(){orig();for(const n of $('visual').querySelectorAll('.deep-lab'))hide(n);};draw();}
  installArt(taskId);const art=document.querySelector('.vc-lab-banner');if(art)lecture.prepend(art);show(!reading);document.body.dataset.hostedLesson=taskId;
 }
 // Admin-only caller supplies a current-save guard. No native game API,
 // resource, reward, persistence or unlock callback is passed to this view.
 function mountAdminPicker({active}){
  must(!current&&typeof active==='function'&&active(),'ADMIN_LAB_GATE');
  const main=$('experiment').closest('main'),bank=$('experiment').closest('section'),nexus=$('nexus2'),lecture=$('lecture-section'),build=$('construction');
  for(const node of [...main.children])hide(node);
  const panel=document.createElement('section');panel.className='vc-admin-picker';panel.dataset.adminLabPicker='true';
  const heading=document.createElement('h2');heading.textContent='Minispiel-Abnahme';panel.append(heading);
  const note=document.createElement('p');note.textContent='Einfachstes verfügbares Lehrbeispiel · ohne Kosten, Forschungs-EP oder Spielstandänderungen.';panel.append(note);
  const select=document.createElement('select');select.id='vc-admin-task';select.setAttribute('aria-label','Lehreinheit auswählen');
  const groupNames={ARC:'Arcana',MEC:'Mechanica',ELE:'Electrica',OPT:'Optica',ALC:'Alchemica',THE:'Thermica',MAT:'Materia',VIT:'Vitalis'};
  const add=(parent,id,name)=>{const o=document.createElement('option');o.value=id;o.textContent=name;parent.append(o);};
  for(const [prefix,name] of Object.entries(groupNames)){
   const group=document.createElement('optgroup');group.label=name;
   for(const row of ResearchCurriculum.filter(r=>r.id.startsWith(prefix+'-')))add(group,row.id,row.id+' · '+row.name);
   select.append(group);
  }
  const ng=document.createElement('optgroup');ng.label='Arcane Nexus';
  NexusCatalog.types.forEach((name,i)=>add(ng,i===0?'NEXUS':'NEXUS-'+i,name+' · Stufe '+Nexus2.minTiers[i]));
  select.append(ng);
  const bg=document.createElement('optgroup');bg.label='Offene Baukammer';add(bg,'BUILD-optics','Lioras Spiegelkammer');add(bg,'BUILD-circuit','Ilvanes Hextech-Werkbank');select.append(bg);
  panel.append(select);const controls=document.createElement('div');controls.className='toolbar';
  const btn=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{if(active())fn();};controls.append(b);return b;};
  btn('Minispiel neu starten',()=>load(false));const reading=btn('Professorentext',()=>load(true));panel.append(controls);main.prepend(panel);
  const status=document.createElement('p');status.id='vc-admin-progress';status.setAttribute('aria-live','polite');panel.append(status);
  // Device-local QA checklist, separate from player or research persistence.
  const key='valcrest.admin.research-review.v1';let accepted={};
  try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))accepted=saved;}catch{}
  const approval=document.createElement('button');approval.id='vc-admin-approve';approval.type='button';approval.textContent='Persönlich abnehmen';panel.append(approval);
  const revoke=document.createElement('button');revoke.type='button';revoke.textContent='Abnahme zurücknehmen';panel.append(revoke);
  const storageNote=document.createElement('p');storageNote.textContent='Abnahmen werden nur in diesem Browser gespeichert.';panel.append(storageNote);
  let solved=false,readMode=false;
  function refresh(){
   const options=[...select.options];for(const o of options){o.dataset.label??=o.textContent;o.textContent=(Object.hasOwn(accepted,o.value)?'✓ ':'')+o.dataset.label;}
   const count=options.filter(o=>Object.hasOwn(accepted,o.value)).length;
   status.textContent=count+'/'+options.length+' persönlich abgenommen · '+(Object.hasOwn(accepted,select.value)?'Abgenommen':solved?'Gelöst – persönliche Freigabe möglich':'Noch nicht abgenommen');
   approval.disabled=!solved||readMode||Object.hasOwn(accepted,select.value);revoke.disabled=!Object.hasOwn(accepted,select.value);
  }
  function save(){try{localStorage.setItem(key,JSON.stringify(accepted));}catch{storageNote.textContent='Browserspeicher nicht verfügbar – Abnahmen gelten nur für diese Sitzung.';}refresh();}
  approval.onclick=()=>{if(active()&&solved&&!readMode){accepted[select.value]=new Date().toISOString();save();}};
  revoke.onclick=()=>{if(active()){delete accepted[select.value];save();}};
  const style=document.createElement('style');style.textContent=`
   body{background:#181613;font:.94rem/1.45 system-ui,sans-serif}
   main{width:100%;max-width:100%;padding:4px;min-width:0;overflow-wrap:anywhere}
   section{padding:8px;margin:6px 0;min-width:0;border-color:#806c48;background:#28231d}
   .vc-admin-picker h2{margin:0 0 6px;font-size:1.2rem}
   .vc-admin-picker p{font-size:.8rem;margin:4px 0}
   .vc-admin-picker select{width:100%;min-height:44px;background:#30271e;border-color:#967950}
   .vc-admin-picker .toolbar{margin-top:5px;gap:4px}
   .vc-admin-picker button{flex:1;min-height:44px;font-size:.84rem;margin:2px}
   #controls .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:5px}
   #controls label{font-size:.85rem;min-width:0;margin:3px 0}
   #controls select{min-height:44px}
   .deep-controls{grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:5px}
   #visual{min-width:0}
   #n2-board{max-height:none}
   #n2-board .nexus-editable{touch-action:none}
   /* The atlas artwork may have a larger SVG bounding box than its hex.
      Hit-test only the editable hexagon itself, never its decoration or adjacent fixed tiles. */
   #n2-board g[data-key],#n2-board g[data-key] *{pointer-events:none}
   #n2-board g.nexus-editable > path:first-child{pointer-events:visiblePainted;cursor:pointer}
   #build-board{min-width:480px;max-height:none!important}
   #build-board svg{touch-action:manipulation}
   @media(max-width:480px){.deep-lab{padding:6px}.row>*{min-width:0}button{overflow-wrap:anywhere}.toolbar button{flex:1 1 44%}}
  `;document.head.append(style);
  for(const key of ['practice','trial','next','next-lesson','design-details','method','level-profile','hint-heading','hint'])hide($(key));
  hide($('seed').closest('.row'));
  for(const node of [...bank.children])if(node.tagName==='P'&&!node.id)hide(node);
  const title=document.createElement('h2');title.id='vc-admin-title';bank.prepend(title);
  hide($('experiment'));
  const wrap=document.createElement('div');wrap.style.cssText='max-width:100%;overflow:auto';$('build-board').before(wrap);wrap.append($('build-board'));
  // Give line-only SVG groups a nonzero midpoint touch target.
  const buildBoard=$('build-board');
  function wireTargets(){
   for(const g of buildBoard.querySelectorAll('g[data-build-key]')){
    const line=g.querySelector('line[stroke="transparent"]');
    if(!line||g.querySelector('[data-vc-wire-target]'))continue;
    const x=(Number(line.getAttribute('x1'))+Number(line.getAttribute('x2')))/2;
    const y=(Number(line.getAttribute('y1'))+Number(line.getAttribute('y2')))/2;
    const hit=document.createElementNS('http://www.w3.org/2000/svg','rect');
    for(const [k,v] of Object.entries({x:x-18,y:y-18,width:36,height:36,fill:'transparent','pointer-events':'all','data-vc-wire-target':'true'}))hit.setAttribute(k,v);
    g.append(hit);
   }
  }
  new MutationObserver(wireTargets).observe(buildBoard,{childList:true});
  wireTargets();
  let removeArt=null;
  const nCheck=$('n2-check').onclick,bCheck=$('build-check').onclick;
  function showSeal(target,ok){const n=$(target);n.parentElement.querySelector('.vc-admin-extra-seal')?.remove();const img=document.createElement('img');img.className='vc-admin-extra-seal';img.alt='';img.src='visuals/lab-art/ui-'+(ok?'success':'error')+'-seal.webp';img.style.cssText='width:38px;height:38px;object-fit:contain';n.before(img);}
  $('n2-check').onclick=()=>{if(active()){nCheck();solved=$('n2-status').textContent.startsWith('Das Lehrnetz ist geschlossen.');showSeal('n2-status',solved);refresh();}};
  $('build-check').onclick=()=>{if(active()){bCheck();solved=$('build-status').textContent.startsWith('Lehrbauplan erfüllt.');showSeal('build-status',solved);refresh();}};
  function load(read){
   if(!active())return;
   solved=false;readMode=read;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();removeArt?.();removeArt=null;hide(bank);hide(lecture);hide(nexus);hide(build);
   const task=select.value;document.body.dataset.adminLabTask=task;
   reading.disabled=task.startsWith('NEXUS')||task.startsWith('BUILD');refresh();
   if(task.startsWith('NEXUS')){
    const type=task==='NEXUS'?0:Number(task.slice(6));$('n2-type').value=String(type);$('n2-tier').value=String(Nexus2.minTiers[type]);$('n2-seed').value='17';$('n2-load').click();
    hide($('n2-type').parentElement);hide($('n2-tier').parentElement);hide($('n2-seed').parentElement);hide($('n2-load'));hide($('n2-new'));
    for(const node of nexus.querySelectorAll(':scope > p.small'))if(node.textContent.startsWith('Isolierte Entwicklungsfassung'))hide(node);
    removeArt=installArt('ARC-001');nexus.style.display='';return;
   }
   if(task.startsWith('BUILD')){
    const kind=task.slice(6);$('build-kind').value=kind;$('build-mode').value='challenge';$('build-seed').value='17';$('build-load').click();
    hide($('build-kind').closest('.row'));hide($('build-solve'));
    removeArt=installArt(kind==='optics'?'OPT-001':'ELE-001');build.style.display='';return;
   }
   $('lesson').value=task;$('seed').value='17';start(true);
   title.textContent=L[task].name;
   $('mode').textContent='Einfaches Lehrbeispiel · Admin-Abnahme';
   $('submit').textContent='Übung überprüfen';
   $('submit').onclick=()=>{if(!active())return;const result=M.check(p,a);solved=result.ok;refresh();put('notice',(result.ok?'Gut gemacht. ':'Noch nicht ganz. ')+result.feedback);};
   removeArt=installArt(task);
   (read?lecture:bank).style.display='';refresh();
   // An edited or reset answer must be checked again before acceptance.
  }
  document.addEventListener('valcrest:nexus-edited',()=>{if(solved&&select.value.startsWith('NEXUS')){solved=false;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();refresh();}});
  main.addEventListener('change',e=>{if(e.target!==select&&solved){solved=false;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();refresh();}},true);
  main.addEventListener('click',e=>{if(e.target.closest('#reset,#visual button,#visual [role=button],#n2-apply,#n2-remove,#n2-undo,#n2-reset,#build-board,#build-reset,#build-undo')){solved=false;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();refresh();}},true);
  select.onchange=()=>{if(active())load(false);};
  load(false);
 }
 root.ValcrestHostedArcanePresenter=Object.freeze({mount,mountLesson,mountAdminPicker});
})(globalThis);
