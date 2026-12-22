/* Adapter for the original pinned #163 presenter, loaded AFTER its scripts.
 * Review-only: preserves its controls, visualisations, measurements, and deep
 * laboratory interactions. Host callback owns completion and help. No save,
 * grant, inventory, physical execution, or self-installation in this script.
 */
(function(root){
 'use strict';
 let current=null;
 const id=x=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,60}$/.test(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const must=(v,c)=>{if(!v)throw Error(c);};
 const hide=n=>{if(n)n.style.display='none';};
 // ARC-002: local musical skill exercise in front of the unchanged, approved
 // amplitude/energy model. Neither waveform samples nor audio state enter a save
 // or the host receipt; the original amplitude remains independently checked.
 let potencyGame=null;
 function potencyReady(){return p.taskId!=='ARC-002'||potencyGame?.ready()===true;}
 function installPotencyGame(){
  const spec=p,cycles=spec.practice?3:2+(spec.seed>>>0)%4,windowSeconds=1/110;
  const panel=document.createElement('section');panel.dataset.potencyGame='true';
  panel.className='vc-potency-panel';
  const create=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
  const button=(label,action)=>{const b=create('button',label);b.type='button';b.onclick=action;return b;};
  const goal=create('p','Stimme die Lehrsphäre auf den Referenzton ein. Bringe danach ihre Energie auf den geforderten Wert.');
  const toneRow=create('div',undefined,'vc-potency-buttons'),toneStatus=create('p','Ton nur auf Wunsch · leise Hörprobe','small');
  let audio=null,playing=null,points=[],detected=null,showGuide=false,pointer=null,matched=false,disposed=false;
  async function listen(n,amp){
   if(disposed||!n||$('submit').disabled)return;
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('audio unsupported');
    audio??=new Audio();await audio.resume();if(disposed||document.hidden)return;
    stopTone();const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    oscillator.type='sine';oscillator.frequency.value=n*110;
    const level=.035*Math.max(1,Math.min(6,amp))/6;
    gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(level,now+.03);
    gain.gain.setValueAtTime(level,now+.8);gain.gain.linearRampToValueAtTime(0,now+.95);
    oscillator.connect(gain);gain.connect(audio.destination);playing=oscillator;
    oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();if(playing===oscillator)playing=null;};
    oscillator.start(now);oscillator.stop(now+.96);
    toneStatus.textContent='Hörprobe läuft · Tonhöhe = Frequenz, Ausschlag = Signalpotenz.';
   }catch{toneStatus.textContent='Ton nicht verfügbar. Verwende die optische Messspur.'}
  }
  function stopTone(){if(playing){try{playing.stop()}catch{}playing=null}}
  const listenTarget=button('Referenzton hören',()=>listen(cycles,spec.ref));
  const listenOwn=button('Eigene Welle hören',()=>listen(detected,a.amplitude));
  const reveal=button('Messspur einblenden',()=>{showGuide=!showGuide;reveal.textContent=showGuide?'Messspur ausblenden':'Messspur einblenden';paint()});
  toneRow.append(listenTarget,listenOwn,reveal);
  const drawHeading=create('h3','1 · Frequenz auf die Runenrolle zeichnen');
  const instructions=create('p','Von links nach rechts zeichnen: abwechselnd Berge und Täler. Die Rolle zeigt immer '+(windowSeconds*1000).toFixed(2).replace('.',',')+' ms. Engere Wellen bedeuten höhere Tonhöhe.');
  const canvas=create('canvas');canvas.width=700;canvas.height=260;canvas.dataset.potencyDraw='true';
  canvas.setAttribute('aria-label','Zeichenfeld für eine Schwingung. Alternativ die Frequenz mit den darunterliegenden Tasten einstellen.');
  canvas.style.cssText='display:block;width:100%;height:auto;aspect-ratio:700/260;touch-action:none;border:1px solid #a68a58;border-radius:8px;background:#111b20';
  const result=create('p','Noch keine Welle gezeichnet.','vc-potency-result');result.setAttribute('aria-live','polite');result.dataset.potencyResult='true';
  const accessible=create('details');accessible.append(create('summary','Alternative Eingabe ohne Zeichnen'));
  const keys=create('div',undefined,'vc-potency-buttons');
  for(const n of [2,3,4,5]){const b=button(n+' Schwingungen',()=>{if($('submit').disabled)return;points=Array.from({length:161},(_,i)=>[i/160,.5-.30*Math.sin(2*Math.PI*n*i/160)]);finishTrace();});b.dataset.potencyCycles=n;keys.append(b)}
  accessible.append(keys);
  const erase=button('Welle löschen',()=>{if($('submit').disabled)return;points=[];detected=null;matched=false;update();emitChange();});
  const ampHeading=create('h3','2 · Potenz des Energiekristalls');
  const ampIntro=create('p','Bei gleicher Frequenz und gleichem Medium gilt: E/E₀ = (A/A₀)².');
  const target=create('p','Referenzpotenz A₀ = '+spec.ref+' · Sollenergie: '+spec.ratioNumerator+'/'+spec.ratioDenominator+' der Referenz.');
  const amp=create('input');amp.type='range';amp.min='1';amp.max='6';amp.step='1';amp.value=String(a.amplitude);amp.dataset.potencyAmplitude='true';amp.setAttribute('aria-label','Potenz des Kristalls (Amplitude)');
  const ampOut=create('output');ampOut.setAttribute('aria-live','polite');ampOut.dataset.potencyEnergy='true';
  const meter=create('div',undefined,'vc-potency-meter'),bar=create('div'),mark=create('div');meter.setAttribute('aria-hidden','true');meter.append(bar,mark);
  const ampRow=create('div',undefined,'vc-potency-amp');
  const changeAmp=value=>{
   if(!matched||$('submit').disabled)return;
   const control=$('controls').querySelector('select');if(!control)return;
   control.value=String(value);control.dispatchEvent(new Event('change',{bubbles:true}));update();
  };
  const lower=button('−',()=>changeAmp(Math.max(1,a.amplitude-1))),higher=button('+',()=>changeAmp(Math.min(6,a.amplitude+1)));
  lower.setAttribute('aria-label','Potenz verringern');higher.setAttribute('aria-label','Potenz erhöhen');
  lower.dataset.potencyMinus='true';higher.dataset.potencyPlus='true';
  amp.oninput=()=>changeAmp(Number(amp.value));ampRow.append(lower,amp,higher);
  panel.append(goal,toneRow,toneStatus,drawHeading,instructions,canvas,result,erase,accessible,ampHeading,ampIntro,target,ampRow,meter,ampOut);
  const style=create('style');style.textContent=`
   body.vc-potency-active #controls,body.vc-potency-active #visual,body.vc-potency-active #goal,body.vc-potency-active #readout{display:none!important}
   .vc-potency-panel{margin:8px 0;padding:10px;min-width:0;background:#211e18;border:1px solid #a68a58;border-radius:8px;color:#f4efe5;overflow-wrap:anywhere}
   .vc-potency-panel h3{margin:14px 0 5px;color:#e7c68a;font:600 1.08rem Georgia,serif}
   .vc-potency-panel p{margin:5px 0}
   .vc-potency-buttons,.vc-potency-amp{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;min-width:0}
   .vc-potency-buttons button{flex:1 1 125px;min-height:44px}
   .vc-potency-panel button,.vc-potency-panel summary{min-height:44px;touch-action:manipulation}
   .vc-potency-amp input{flex:1;min-width:90px;max-width:100%;accent-color:#e7c68a;min-height:44px}
   .vc-potency-amp button{min-width:44px}.vc-potency-result{color:#f4d69a;font-weight:600}
   .vc-potency-meter{position:relative;height:22px;border:1px solid #a68a58;border-radius:5px;background:#111b20;overflow:hidden}
   .vc-potency-meter>div:first-child{height:100%;background:linear-gradient(90deg,#347c80,#8fe0dc)}
   .vc-potency-meter>div:last-child{position:absolute;top:0;bottom:0;width:3px;background:#e7c68a}
   @media(max-width:480px){.vc-potency-panel{padding:7px}.vc-potency-buttons button{flex-basis:100%}}
  `;document.head.append(style);document.body.classList.add('vc-potency-active');$('goal').after(panel);
  function paint(){
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;if(!ctx)return;
   ctx.clearRect(0,0,w,h);ctx.fillStyle='#111b20';ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#38545a';ctx.lineWidth=1;
   for(let i=0;i<=10;i++){ctx.beginPath();ctx.moveTo(i*w/10,0);ctx.lineTo(i*w/10,h);ctx.stroke()}
   ctx.strokeStyle='#a68a58';ctx.beginPath();ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);ctx.stroke();
   const trace=(arr,color,width)=>{if(!arr.length)return;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();arr.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));ctx.stroke()};
   if(showGuide)trace(Array.from({length:201},(_,i)=>[i/200,.5-.30*Math.sin(2*Math.PI*cycles*i/200)]),'#d0b477',2);
   trace(points,matched?'#abf2cc':'#83e3e3',4);
  }
  function identify(){
   if(points.length<12||points[0][0]>.12||points.at(-1)[0]<.88)return null;
   // Resample by horizontal position rather than event timing. Fit both sine
   // and cosine so starting phase and drawing speed do not determine pitch.
   const N=96,samples=[];let j=0;
   for(let i=0;i<N;i++){const x=i/(N-1);while(j+1<points.length&&points[j+1][0]<x)j++;
    const [x0,y0]=points[j],q=points[j+1];
    samples.push(!q||x<=x0?y0:y0+(q[1]-y0)*Math.min(1,(x-x0)/Math.max(.00001,q[0]-x0)));}
   const mean=samples.reduce((u,v)=>u+v,0)/N,ys=samples.map(y=>y-mean),power=ys.reduce((u,y)=>u+y*y,0);
   if(power/N<.0064)return null;
   const fits=[2,3,4,5].map(n=>{let s=0,c=0;ys.forEach((y,i)=>{const x=2*Math.PI*n*i/(N-1);s+=y*Math.sin(x);c+=y*Math.cos(x)});return {n,score:2*(s*s+c*c)/(N*power)}});
   fits.sort((u,v)=>v.score-u.score);return fits[0].score>=.63?fits[0].n:null;
  }
  function emitChange(){panel.dispatchEvent(new Event('change',{bubbles:true}));put('notice','');}
  function finishTrace(){detected=identify();matched=detected===cycles;update();emitChange();}
  function xy(e){const b=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))]}
  canvas.addEventListener('pointerdown',e=>{if(pointer!==null||$('submit').disabled)return;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);points=[xy(e)];detected=null;matched=false;update();emitChange();e.preventDefault();});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const q=xy(e);if(q[0]>points.at(-1)[0]+.001&&points.length<1000)points.push(q);paint();e.preventDefault();});
  canvas.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;const q=xy(e);if(q[0]>points.at(-1)[0])points.push(q);pointer=null;finishTrace();});
  canvas.addEventListener('pointercancel',e=>{if(e.pointerId===pointer){pointer=null;points=[];detected=null;matched=false;update();emitChange()}});
  function update(){
   listenOwn.disabled=detected===null||$('submit').disabled;
   result.textContent=matched?'Resonanz stimmt! '+detected+' Schwingungen · '+detected*110+' Hz. Stelle nun die Potenz ein.':detected===null?'Zeichne eine vollständige, regelmäßige Welle über die Rolle.':detected+' Schwingungen · '+detected*110+' Hz: '+(detected<cycles?'Ton zu tief. Zeichne mehr Berge und Täler.':'Ton zu hoch. Zeichne weniger Berge und Täler.');
   const v=a.amplitude,energy=v*v/(spec.ref*spec.ref),wanted=spec.ratioNumerator/spec.ratioDenominator,max=36/(spec.ref*spec.ref);
   amp.value=String(v);amp.disabled=!matched||$('submit').disabled;lower.disabled=amp.disabled||v===1;higher.disabled=amp.disabled||v===6;
   ampOut.textContent=matched?'A = '+v+' · Energie: '+Number(energy.toFixed(2))+'-fach der Referenz.':'Der Kristall reagiert erst bei passender Frequenz.';
   bar.style.width=(matched?100*energy/max:0)+'%';mark.style.left=Math.min(99,100*wanted/max)+'%';
   paint();
  }
  function reset(){points=[];detected=null;matched=false;pointer=null;update();}
  const resetButton=$('reset');resetButton.addEventListener('click',reset);
  const mute=()=>{if(document.hidden)stopTone()};window.addEventListener('pagehide',stopTone);document.addEventListener('visibilitychange',mute);
  const observer=new MutationObserver(update);observer.observe($('submit'),{attributes:true,attributeFilter:['disabled']});
  const api={ready:()=>matched&&p===spec,dispose:()=>{disposed=true;observer.disconnect();stopTone();audio?.close().catch(()=>{});resetButton.removeEventListener('click',reset);window.removeEventListener('pagehide',stopTone);document.removeEventListener('visibilitychange',mute);panel.remove();style.remove();document.body.classList.remove('vc-potency-active');if(potencyGame===api)potencyGame=null;}};
  update();return api;
 }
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
   .vc-lab-art .vc-rune-controls{display:flex;align-items:center;justify-content:space-between;gap:4px;margin:4px 0}
   .vc-lab-art .vc-rune-controls button{flex:0 0 44px;width:44px;min-height:44px;padding:4px;background:#32291f;border-color:#a88b58}
   .vc-lab-art .vc-rune-controls img{display:block;width:30px;height:30px;object-fit:contain;pointer-events:none}
   .vc-lab-art .vc-rune-controls output{flex:1;min-width:0;text-align:center;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;color:#f4d69a;font-weight:600;overflow-wrap:anywhere}
   .vc-lab-art #visual .chart{border:1px solid #806c48;background:#101820}
   .vc-lab-art #submit{color:#fff1cf;background:#574124;border-color:#c3a36a}
   .vc-lab-art .vc-result-seal{width:38px;height:38px;object-fit:contain;vertical-align:middle;margin-right:6px}
   .vc-lab-art .vc-bench-art{display:block;max-height:96px;width:100%;object-fit:contain;pointer-events:none}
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
   .vc-lab-art .vc-scene-scroll svg{min-width:680px;max-height:none;display:block}
   .vc-lab-art .vc-scene-note{font-size:.8rem;color:#ead7b3;margin:4px 0}
   @media(min-width:681px){.vc-lab-art .vc-scene-note{display:none}.vc-lab-art .vc-scene-scroll svg{min-width:0}}
   @media(max-width:480px){.vc-lab-banner img{max-height:100px}.vc-lab-art .vc-bench-art{max-height:64px}.vc-lab-art .chart{max-height:none}.vc-lab-art .deep-toolbar button{flex:1 1 44%}.vc-lab-art .slots{grid-template-columns:1fr}}
   @media(prefers-reduced-motion:reduce){.vc-lab-art *{animation:none!important;scroll-behavior:auto!important}}
  `;document.head.append(style);document.body.classList.add('vc-lab-art');
  const image=(name)=>{const img=document.createElement('img');img.src=base+name+'.webp';img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;return img;};
  const visual=$('visual'),notice=$('notice');let sceneOffset=0;
  const rememberScroll=e=>{if(e.target.classList?.contains('vc-scene-scroll'))sceneOffset=e.target.scrollLeft;};visual.addEventListener('scroll',rememberScroll,true);
  const bench=['ARC','MEC','ELE','OPT'].includes(prefix)?image('shared-'+prefix.toLowerCase()+'-bench'):null;
  if(bench){bench.className='vc-bench-art';visual.before(bench);}
  function enhance(){
   for(const scene of visual.querySelectorAll('svg.deep-scene,svg[role=group]')){
    if(scene.parentElement.classList.contains('vc-scene-scroll'))continue;
    const wrap=document.createElement('div'),note=document.createElement('p');
    wrap.className='vc-scene-scroll';wrap.tabIndex=0;wrap.setAttribute('aria-label','Seitlich verschiebbare Versuchsbank');
    note.className='vc-scene-note';note.textContent='Versuchsbank seitlich wischen oder die Stellrunen darunter verwenden.';
    const focused=scene.contains(document.activeElement)?document.activeElement:null;scene.before(note,wrap);wrap.append(scene);wrap.scrollLeft=sceneOffset;focused?.focus({preventScroll:true});
   }
   for(const select of $('controls').querySelectorAll('select')){
    if(select.multiple||select.parentElement.querySelector('.vc-rune-controls'))continue;
    const field=select.parentElement,bar=document.createElement('div'),out=document.createElement('output');
    bar.className='vc-rune-controls';
    const name=field.firstChild?.textContent?.trim()||'Stellrune';
    function move(delta){if(select.disabled||$('submit').disabled)return;const next=select.selectedIndex+delta;if(next<0||next>=select.options.length)return;select.selectedIndex=next;select.dispatchEvent(new Event('change',{bubbles:true}));}
    const make=(delta,asset,word)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name+' '+word);b.append(image(asset));b.onclick=()=>move(delta);return b;};
    const left=make(-1,'ui-arrow-left','verringern'),right=make(1,'ui-arrow-right','erhöhen');
    function sync(){out.textContent=select.selectedOptions[0]?.textContent??'—';left.disabled=select.disabled||$('submit').disabled||select.selectedIndex<=0;right.disabled=select.disabled||$('submit').disabled||select.selectedIndex>=select.options.length-1;}
    select.addEventListener('change',sync);bar.append(left,out,right);field.append(bar);sync();
   }
  }
  const obs=new MutationObserver(()=>{enhance();const text=notice.textContent;
   const good=/^(Forschungsprüfung bestätigt\.|Gut gemacht\.|Übung gelöst\.)/.test(text),bad=/^(Prüfung nicht bestanden\.|Noch nicht ganz\.)/.test(text);
   const old=notice.previousElementSibling?.classList.contains('vc-result-seal')?notice.previousElementSibling:null;
   if(good||bad){const asset=good?'ui-success-seal':'ui-error-seal';if(old?.dataset.asset!==asset){old?.remove();const seal=image(asset);seal.dataset.asset=asset;seal.className='vc-result-seal';notice.before(seal);}}else old?.remove();
  });
  obs.observe($('controls'),{childList:true,subtree:true});obs.observe(notice,{childList:true});obs.observe(visual,{childList:true,subtree:true});
  // Observe only replacement of control rows, not generated outputs: no
  // recursive redraws or additional model writes.
  enhance();
  const resonance=taskId==='ARC-002'?(potencyGame=installPotencyGame()):null;
  return ()=>{resonance?.dispose();obs.disconnect();visual.removeEventListener('scroll',rememberScroll,true);for(const wrapper of visual.querySelectorAll('.vc-scene-scroll'))wrapper.replaceWith(...wrapper.childNodes);for(const n of visual.querySelectorAll('.vc-scene-note'))n.remove();banner.remove();style.remove();bench?.remove();document.body.classList.remove('vc-lab-art');for(const n of main.querySelectorAll('.vc-rune-controls,.vc-result-seal'))n.remove();};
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
  $('lesson').value=launch.taskId;$('seed').value=String(renderSeed);start(false);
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
  function dispose(){if(closed)return;closed=true;current=null;action.onclick=null;update();close.remove();helpBar.remove();draw=originalDraw;removeArt();style.remove();title.remove();extra.before(hints);extra.remove();footer.before(actions,notice);footer.remove();actions.classList.remove('vc-workbench-actions');document.body.classList.remove('vc-hosted-workbench');delete document.body.dataset.hostedScalar;onClose();}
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
   if(!potencyReady()){notice.textContent='Stimme zuerst die magische Frequenz ein.';return;}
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
  const style=document.createElement('style');style.textContent=`
   body.vc-hosted-workbench{background:transparent;font: .94rem/1.4 system-ui,sans-serif}
   .vc-hosted-workbench main{padding:0;max-width:none}
   .vc-hosted-workbench section[aria-labelledby=experiment]{border:0;background:transparent;padding:4px;margin:0}
   .vc-hosted-workbench .vc-workbench-title{font-size:1.35rem;margin:4px 0 8px}
   .vc-hosted-workbench #mode{font-size:.76rem;margin:4px 0;color:#c6d6de}
   .vc-hosted-workbench #goal{margin:8px 0;font-size:1rem}
   .vc-hosted-workbench #controls{margin:8px 0}
   .vc-hosted-workbench #controls .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:6px}
   .vc-hosted-workbench #controls label{font-size:.85rem;margin:0;min-width:0}
   .vc-hosted-workbench #controls select{min-height:44px}
   .vc-hosted-workbench #visual{min-width:0}
   .vc-hosted-workbench .chart{max-height:250px}
   .vc-hosted-workbench .deep-lab{padding:6px;margin:6px 0}
   .vc-hosted-workbench .deep-controls{grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:6px;margin:6px 0}
   .vc-hosted-workbench .deep-control{padding:6px}
   .vc-hosted-workbench #readout{margin:8px 0;padding:8px;font-size:.88rem}
   .vc-hosted-workbench .vc-workbench-help{padding:4px 8px;margin:8px 0;background:transparent}
   .vc-hosted-workbench .vc-workbench-footer{position:sticky;bottom:0;background:#101820;padding:6px 0;border-top:1px solid #536674;z-index:5}
   .vc-hosted-workbench #notice{min-height:0;margin:0 0 6px;font-size:.85rem}
   .vc-hosted-workbench .vc-workbench-actions{display:flex;flex-wrap:wrap;gap:6px}
   .vc-hosted-workbench .vc-workbench-actions button{flex:1;min-height:44px;font-size:.9rem}
   .vc-hosted-workbench #submit{background:#69502e;border-color:#e7c68a}
  `;document.head.append(style);
  const originalDraw=draw;
  function compactVisual(){
   // ARC-001: the two original physical diagrams are the main instrument.
   // Preserve the detailed workbench as an optional experiment, not a third
   // mandatory graph and duplicate set of inputs. Other disciplines retain
   // their original interactive constructions.
   for(const lab of visual.querySelectorAll('.deep-lab')){
    const intro=lab.querySelector(':scope > p.small');if(intro)hide(intro);
    if(launch.taskId==='ARC-001'){
     const details=document.createElement('details');details.className='vc-advanced-experiment';
     const label=document.createElement('summary');label.textContent='Weitere Experimente und Messreihen';details.append(label);
     lab.before(details);details.append(lab);
    }
   }
  }
  let advancedOpen=false;
  draw=function(){advancedOpen=visual.querySelector('.vc-advanced-experiment')?.open??advancedOpen;originalDraw();compactVisual();const d=visual.querySelector('.vc-advanced-experiment');if(d)d.open=advancedOpen;};
  compactVisual();
  const removeArt=installArt(launch.taskId);
  notice.textContent='Deine Antwort wird im Spiel geprüft und gespeichert.';
  close.onclick=dispose;update();
  return Object.freeze({dispose});
 }
 // Instruction is entirely local and deliberately has no submit/help/save
 // host callbacks. The original fixed guided example and prediction remain.
 function mountLesson({taskId,mentorName,onClose,onExam}){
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
  $('submit').onclick=()=>{if(!potencyReady()){put('notice','Stimme zuerst die magische Frequenz ein.');return;}const result=M.check(p,a);put('notice',(result.ok?'Gut gemacht. ':'Noch nicht ganz. ')+result.feedback);};
  const nav=document.createElement('div');nav.className='lesson-nav';
  const make=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b;};
  const back=make('Zur Vorlesung',()=>show(false)),practiceBtn=make('Zur Übung',()=>show(true)),exam=make('Forschungsprüfung beginnen',onExam),exit=make('Zurück zur Werkstatt',onClose);
  nav.append(back,practiceBtn,exam,exit);main.prepend(nav);
  function show(practiceMode){lecture.style.display=practiceMode?'none':'';bank.style.display=practiceMode?'':'none';back.hidden=!practiceMode;practiceBtn.hidden=practiceMode;window.scrollTo(0,0);}
  const next=make('Jetzt selbst ausprobieren',()=>show(true));lecture.append(next);
  const style=document.createElement('style');style.textContent='body{background:#101820;font:.95rem/1.5 system-ui,sans-serif}main{padding:6px;max-width:none}section{padding:10px;margin:6px 0}h2{font-size:1.35rem}.lesson-nav{position:sticky;top:0;background:#101820;z-index:5;display:flex;flex-wrap:wrap;gap:6px;padding:4px 0}.lesson-nav button{flex:1 1 42%;font-size:.85rem;min-height:44px}.lecture-line{margin:10px 0}#visual .deep-lab>p.small{display:none}';document.head.append(style);
  if(taskId==='ARC-001'){const orig=draw;draw=function(){orig();for(const n of $('visual').querySelectorAll('.deep-lab'))hide(n);};draw();}
  installArt(taskId);show(false);document.body.dataset.hostedLesson=taskId;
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
   $('submit').onclick=()=>{if(!active())return;if(!potencyReady()){solved=false;refresh();put('notice','Stimme zuerst die magische Frequenz ein.');return;}const result=M.check(p,a);solved=result.ok;refresh();put('notice',(result.ok?'Gut gemacht. ':'Noch nicht ganz. ')+result.feedback);};
   removeArt=installArt(task);
   (read?lecture:bank).style.display='';refresh();
   // An edited or reset answer must be checked again before acceptance.
  }
  main.addEventListener('change',e=>{if(e.target!==select&&solved){solved=false;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();refresh();}},true);
  main.addEventListener('click',e=>{if(e.target.closest('#reset,#visual button,#visual [role=button],#build-board,#build-reset,#build-undo')){solved=false;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();refresh();}},true);
  document.addEventListener('valcrest:nexus-edited',()=>{if(solved){solved=false;for(const img of main.querySelectorAll('.vc-admin-extra-seal'))img.remove();refresh();}});
  select.onchange=()=>{if(active())load(false);};
  load(false);
 }
 root.ValcrestHostedArcanePresenter=Object.freeze({mount,mountLesson,mountAdminPicker});
})(globalThis);
