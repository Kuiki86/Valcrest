'use strict';
const $=q=>document.querySelector(q),put=(q,t)=>$(q).textContent=t,html=(q,t)=>$(q).innerHTML=t;
const fmt=x=>x.toLocaleString('de-DE',{maximumFractionDigits:2});
const names=['Dorn','Mond','Stern','Feder'],sigils=['M-10 7L0 -12L10 7L0 2Z M0 2V14','M6 -12A13 13 0 1 0 6 12Q-9 0 6 -12Z','M0 -14L4 -4L13 0L4 4L0 14L-4 4L-13 0L-4 -4Z','M-10 13L7 -7M-6 8Q-12 -8 12 -13Q12 6 -6 8M-5 3V-4M-2 5H5'];
const last={title:'Die erloschene Schrift',voice:'Mira, Hüterin des Archivs',
 story:'„Dorn, Mond, Stern und Feder. Einer dieser vier Wächter hat seinen Schwur gebrochen. Seitdem ruht der Äther im ganzen Tor. Mein Auge aus Bergkristall kann zweimal für dich blinzeln.“',
 goal:'Befrage das Auge zu einem Wächter oder einem benachbarten Paar. Finde den Eidbrecher und erkläre, woran du ihn erkennst.',
 hint:'„Das Auge leuchtet nur, wenn der Riss unter seinem Blick liegt. Prüfe zuerst Dorn und Mond zusammen. Leuchtet das Auge, such unter diesen beiden weiter. Bleibt es dunkel, wende dich den anderen zu.“'};
const solved=new Set(),attempts=[{},{},{}];
let index,chosen,reading,trial,log,pick,won,fault=crypto.getRandomValues(new Uint8Array(1))[0]%4,audio;
function tone(freq){
 if(!audio||$('#sound').getAttribute('aria-pressed')!=='true')return;
 for(const [ratio,amp] of [[1,.09],[2,.035],[3.01,.015]]){
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.frequency.value=freq*ratio;o.connect(g).connect(audio.destination);g.gain.setValueAtTime(.0001,t);
 g.gain.exponentialRampToValueAtTime(amp,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.start();o.stop(t+1.7);
 }}
$('#sound').onclick=function(){
 if(!window.AudioContext){this.textContent='Kein Klang verfügbar';return}
 audio??=new AudioContext();audio.resume();
 const on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',String(on));this.textContent=on?'Klang an':'Klang aus';if(on)tone(440);
};
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function stone(i){
 return `<svg viewBox="-35 -35 70 70" aria-hidden="true"><path d="M0 -31L24 -16L27 12L0 31L-27 12L-24 -16Z" fill="${['#243f3d','#303954','#31304e','#4c3041'][i]}" stroke="#ddb879"/><circle r="22" stroke="#b48b50" fill="#101825"/><g stroke="#c6f8ff" fill="none" stroke-width="2"><path d="${sigils[i]}"/></g>${repeat(choices[i],j=>`<circle transform="rotate(${j*360/choices[i]})" cy="-22" r="2" fill="#ffe1a3"/>`)}</svg>`;
}
const symbol=[
 '<path d="M-36 24Q-24 13 -24 -6Q-24 -34 0 -34Q24 -34 24 -6Q24 13 36 24Q0 33 -36 24ZM-27 14Q0 22 27 14M-8 29Q0 46 8 29M0 -34V-43"/><circle cy="-45" r="4"/>',
 '<path d="M0 -46L24 -12L16 20L0 44L-16 20L-24 -12ZM0 -46L-9 -10L0 44L9 -10Z M-24 -12L-9 -10L9 -10L24 -12"/><path d="M-35 -20H-44M-35 -8H-44M-35 4H-44M-35 16H-44"/>',
 '<circle cy="-21" r="20"/><circle cy="-21" r="11"/><path d="M-5 -2V41H14V32H6V24H17V14H5V-2M-52 -19H-42M-52 -7H-42M-52 5H-42M-52 17H-42"/>',
 '<path d="M-51 0Q0 -49 51 0Q0 49 -51 0Z"/><circle r="19"/><path d="M0 -15L6 0L0 15L-6 0Z"/>'
];
function indicators(angle,lit){
 return [-1,1].map(n=>{
  
  return `<g transform="scale(${n} 1)">
   <path d="M37 -80 A88 88 0 0 1 37 80" stroke="#071727" stroke-width="15"/>
   <path d="M37 -80 A88 88 0 0 1 37 80" stroke="#47727e" stroke-width="1.5"/>
   ${repeat(13,k=>`<path transform="rotate(${(k-6)*10})" d="M83 0H93" stroke="#7296a0" opacity=".8"/>`)}
   <path d="M107 -8L97 0L107 8Z M69 -7L78 0L69 7Z" stroke="#ffda88" fill="#efb858"/>
   <circle class="target-notch" cx="88" r="10" stroke="#ffda88" stroke-width="2.5" fill="${lit?'#a67829':'#251c0b'}"/>
   <g class="needle" transform="rotate(${-angle})"><circle cx="88" r="6.5" class="glow" fill="#61f6ff" stroke="#edffff" stroke-width="1.8"/></g>
  </g>`;
 }).join('');
}
function explainGauge(g){
 const r=chosen,v=Math.round(g.value),goal=Math.round(g.goal);
 const moon=index===1;
 const fraction=moon?'4 von '+(4+r):v+' Funken';
 const verdict={high:'Zu stark · mehr Ringe',low:'Zu schwach · weniger Ringe',win:'Genau richtig'}[g.direction];
 const marks=moon?4:v, size=moon?4+r:12;
 const target=moon?size/2:goal;
 const bar=`<div class="sparkbar" style="--cells:${size}" aria-hidden="true">${repeat(size,k=>`<i class="${k<marks?'on':moon?'stonepart':''}"></i>`)}<b style="left:${target/size*100}%"></b></div>`;
 const step=g.direction==='win'?'':moon?`Vier der ${size} Ringe gehören dem Kristall. Er erhält ${g.direction==='win'?'genau':g.direction==='high'?'mehr als':'weniger als'} die Hälfte.`:
 `24 Funken auf ${r} Ringe verteilt ergeben ${v} je Ring.`;
 const change=moon?'Mehr Ringe am Stein lassen dem Kristall weniger Licht.':'Mehr Ringe bedeuten weniger Funken je Ring.';
 const face=moon?'Kristall':index===0?'Glocke':'Schlüssel';
 html('#caption',`<div class="gaugedata"><span>● ${face} <strong>${fraction}</strong></span><span>◇ Ziel <strong>${moon?'die Hälfte':goal+' Funken'}</strong></span></div>${bar}<div class="cause">${step}</div><div class="verdict">${verdict}</div>`);
 put('#guide',g.direction==='win'?['Vier Ringe mit je sechs Funken ergeben genau 24.','Vier Ringe am Stein und vier am Kristall teilen den Zauber gleich auf.','Doppelt so viele Ringe wie beim Leselicht lassen halb so viel Äther fließen.'][index]:change);
}
function seal(){
 const lit=index===3?(won||log.at(-1)?.lit):reading?.result==='win',color=lit?'#89ffff':'#ebc789';
 const g=index===3?null:gaugeModel(index,chosen,reading);
 const previous=$('#sigil .needle')?.getAttribute('transform');
 if(g)explainGauge(g);
 html('#sigil',`<svg viewBox="-183 -115 366 230" role="img" aria-label="${['Glockensiegel','Mondkristall mit vier Kerben','Schlüssel und vier Kerben des Leselichts','Auge aus Bergkristall'][index]}">
 <defs><radialGradient id="mist"><stop stop-color="${lit?'#34cdd8':'#21687c'}" stop-opacity=".5"/><stop offset="1" stop-color="#0b1720" stop-opacity="0"/></radialGradient></defs>
 <ellipse rx="178" ry="115" fill="url(#mist)"/>
 <g fill="none" stroke="#bb945a"><path d="M-179 0H-101M101 0H179M-151 0l11 -6 11 6 -11 6Z M151 0l-11 -6 -11 6 11 6Z"/>
 ${[103,98,78,73,55].map(r=>`<circle r="${r}" opacity=".72"/>`).join('')}
 ${repeat(12,i=>`<g transform="rotate(${30*i})"><path d="M-13 -98L0 -109L13 -98L0 -78Z" opacity=".52"/><path transform="translate(0 -89) scale(.48)" stroke-width="2" d="${sigils[i%4]}"/></g>`)}
 <path d="M0 -75L65 37H-65ZM0 75L-65 -37H65Z" opacity=".6"/>
 <g stroke="${color}" stroke-width="2.4" stroke-linejoin="round" fill="#0c2532" class="${lit?'glow':''}">${symbol[index]}</g>
 ${g?indicators(g.angle,lit):''}
 </g>${g?`<g font-size="16" text-anchor="middle" font-family="Georgia" fill="#a5f1fb"><text x="0" y="-117">zu stark</text><text x="0" y="128">zu schwach</text><text x="-142" y="-10" fill="#ffda88">Ziel</text><text x="142" y="-10" fill="#ffda88">Ziel</text></g>`:''}</svg>`);
 if(g){
  const svg=$('#sigil svg');svg.setAttribute('viewBox','-171 -136 342 272');
  svg.setAttribute('aria-label',$('#caption').textContent+' · Beide blauen Punkte zeigen dieselbe Stärke.');
  if(previous&&$('#sigil').dataset.chapter===String(index)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   for(const needle of svg.querySelectorAll('.needle')){
    const from=parseFloat(previous.slice(7));
    needle.animate([{transform:'rotate('+from+'deg)'},{transform:'rotate('+(-g.angle)+'deg)'}],{duration:380,easing:'ease-out'});
   }
  }
 }
 $('#sigil').dataset.chapter=String(index);
}
function showBook(){
 const intro=(index<3?'<p>Die beiden blauen Punkte spiegeln denselben Wert. Ihre Höhe zeigt die Abweichung vom Ziel auf einer nichtlinearen Skala. Die goldene Linie im Balken markiert das Ziel auf einer linearen Skala.</p>':'')+(index===0||index===2?'<p>Vier Funken je Ring entsprechen hier 1 A. Bei der festen Quelle von 6 V ergibt sich der Spielwert aus 24 geteilt durch die Ringzahl. Das ist eine Anzeige für die Stromstärke, kein Vorrat, der sich verbraucht.</p>':index===1?'<p>Blau ist der Spannungsanteil am Kristall, Bronze der Anteil am Stein. Der Anteil des Kristalls beträgt vier geteilt durch die gesamte Ringzahl.</p>':'')+'<p>Die Worte der Electrica sind Bilder. Im Modell entspricht Sphärendruck der Spannung U in Volt, Ätherfluss der Stromstärke I in Ampere und Inhibition dem Widerstand R in Ohm. Jeder Bannring steht für 1 Ω. Wir rechnen mit idealen Leitungen und einer idealen Gleichspannungsquelle.</p>';
 if(index===3){
 html('#notes',intro+'<p>Vier Widerstände mit je 2 Ω liegen an 12 V in Reihe. Einer ist unterbrochen. Das Auge ist ein idealer Spannungsmesser parallel zum gewählten Abschnitt. Es leuchtet bei 12 V und bleibt bei 0 V dunkel.</p>'+log.map(m=>'<p>'+label(m.key)+' · '+(m.lit?'12':'0')+' V</p>').join('')+(won?'<p>Bei 0 A fällt an intakten Widerständen keine Spannung ab. Die gesamte Spannung liegt an der Lücke. Nach der Reparatur gilt I = 12 V / 8 Ω = 1,5 A.</p>':'')+'<a href="https://www.leifiphysik.de/elektrizitaetslehre/elektrische-grundgroessen/grundwissen/schaltung-von-messgeraeten">LEIFIphysik · Messgeräte</a><a href="https://bharatskills.gov.in/pdf/E_Books/Electrician_1st_year_%28Volume_I_of_II%29_TT.pdf#page=172">Bharat Skills · Open circuit in series circuit</a>');return;
 }
 const c=chapters[index],m=reading;
 html('#notes',intro+'<p>'+['Ein ohmscher Widerstand an 6 V. Zielwert 1,5 A.','Reihenschaltung an 12 V. Der Kristall hat 4 Ω und soll 6 V erhalten.','Parallelschaltung an 6 V. Das Leselicht hat 4 Ω. Im Schlüsselzweig soll halb so viel Strom fließen wie im Lichtzweig.'][index]+'</p>'+(m?`<p>Bannstein mit ${chosen} Ω · ${fmt(m.u)} V · ${fmt(m.i)} A<br>Gesamtstrom ${fmt(m.total)} A${index?'<br>Kristall · '+fmt(m.lampU)+' V · '+fmt(m.lampI)+' A':''}</p>${m.limit?'<p>Der Versuch überschreitet die Spielgrenze von 3 A. Angezeigt wird die rechnerische Vorschau.</p>':''}`:'')+(won?'<p>'+c.fact+'</p>':'')+'<p>Die Anzeigen sind auf zwei Nachkommastellen gerundet. Glocke, Kerben und Schloss erzählen das Ergebnis und sind keine zusätzlichen Bauteile.</p>'+c.sources.map(k=>`<a href="${books[k][1]}">${books[k][0]}</a>`).join(''));
}
function openChapter(i){
 index=i;chosen=reading=pick=null;log=[];won=false;
 const c=i>=5?journeys[i-5]:i===4?scaleStory:chapters[i]??last;
 for(const k of ['title','voice','story','goal'])put('#'+k,c[k]);
 put('#hint p',c.hint);$('#hint').open=$('#book').open=false;
 navigation();
 html('#message','');
 if(i>=5){startTrial(0);scrollTo(0,0);return;}
 if(i===4){restartScale(0);scrollTo(0,0);return;}
 if(i===3){$('#legend').hidden=true;put('#guide','');put('#prompt','');startGate()}else{
 chosen=2;reading=measure(i,chosen);
 $('#legend').hidden=false;
 put('#prompt','Versuche einen anderen Stein.');
 
 html('#controls','<div id="choices">'+choices.map((x,k)=>`<button aria-label="${x} Ringe" aria-pressed="${x===chosen}" onclick="chooseStone(this,${x})">${stone(k)}${x} Ringe<span class="mark">${attempts[i][x]??''}</span></button>`).join('')+'</div>');
 }
 showBook();seal();scrollTo(0,0);
}
function navigation(){
 let saved=false;
 try{localStorage.setItem('valcrest-nexus-v1',JSON.stringify([...solved]));saved=true;}catch{}
 put('#progress','Arkanum · '+solved.size+' von 8 Kapiteln gelöst · '+(saved?'lokal gespeichert':'nur diese Sitzung'));

 const i=index;
 html('nav',['Glocke','Mondlicht','Schlüssel','Tor','Waage','Hebel','Spiegel','Fluss'].map((t,k)=>`<button aria-pressed="${i===k}" onclick="openChapter(${k})">${solved.has(k)?'✓ ':''}${t}</button>`).join(''));
}
function chooseStone(el,r){
 chosen=r;reading=null;won=false;put('#prompt','');
 for(const b of $('#choices').children)b.setAttribute('aria-pressed',String(el===b));
 invoke();
 el.querySelector('.mark').textContent=attempts[index][r];
}
function invoke(){
 reading=measure(index,chosen);won=reading.result==='win';
 const state=reading.result;
 attempts[index][chosen]=won?'✓ Passt':state==='low'?'← weniger':'mehr →';
 if(won){solved.add(index);navigation();}
 tone({low:147,high:782,win:523}[state]);seal();showBook();
 html('#message','<p>'+chapters[index][state]+'</p>'+(won?`<button id="next" onclick="openChapter(${index+1})">${['Mira suchen','Dem Fuchs folgen','Das Tor untersuchen'][index]}　›</button>`:''));
 const box=$('#sigil').parentElement.getBoundingClientRect();
 if(box.top<0||box.bottom>innerHeight){
  if(box.height<=innerHeight)$('#sigil').parentElement.scrollIntoView({block:'nearest'});
  else $('#sigil').scrollIntoView({block:'start'});
 }
}
function label(key){return [...key].map(l=>names[letters.indexOf(l)]).join(' und ')}
function startGate(){
 log=[];pick=null;won=false;trial=experiment(fault);
 put('#caption','✧　Zwei Blicke frei　✧');html('#message','');
 html('#controls',`<div id="trace" aria-live="polite"></div>
 <div id="explore">
 <b id="step">Wohin soll das Auge blicken?</b>
 <p class="tip">Leuchtet es, liegt der Riss im gewählten Bereich. Bleibt es dunkel, liegt er außerhalb.</p>
 <div id="view"><div class="group">Ein Wächter</div>${probes.map((key,i)=>(i===4?'<div class="group">Ein Paar · kostet ebenfalls nur einen Blick</div>':'')+`<button data-key="${key}" onclick="probe(this,'${key}')">${i<4?stone(i):''}${label(key)}</button>`).join('')}</div>
 </div>
 <div id="solve" hidden>
 <b>Wessen Schwur ist gebrochen?</b>
 <div id="parts" class="row">${names.map((n,i)=>`<button aria-pressed="false" onclick="mark(this,'${letters[i]}')">${stone(i)}${n}</button>`).join('')}</div>
 <div id="explain" hidden><b>Warum leuchtet das Auge am Riss?</b>
 <div id="reasons">${[['all','Weil der Äther dort am stärksten fließt.'],['gap','Weil dort der ganze Sphärendruck liegt.'],['equal','Weil sich der Druck gleichmäßig verteilt.']].map(([key,text])=>`<button data-why="${key}" onclick="repair('${key}')">${text}</button>`).join('')}</div></div></div>
 <button id="reset" hidden onclick="startGate()">Noch einmal hinsehen</button>`);
 seal();showBook();
}
function mark(el,key){
 pick=key;for(const b of $('#parts').children)b.setAttribute('aria-pressed',String(el===b));
 html('#message','');$('#explain').hidden=false;
 $('#explain').scrollIntoView({block:'nearest'});
}
function probe(el,key){
 const lit=trial.measure(key)>1e-8;log.push({key,lit});el.disabled=true;tone(lit?587:165);seal();showBook();
 const certain=trial.candidates().length===1,done=certain||log.length===2;
 put('#caption',certain?'Die Spur ist eindeutig.':done?'Beide Blicke sind verbraucht.':'✧　Ein Blick bleibt dir noch.');
 html('#trace',log.map(x=>'<p>'+label(x.key)+' · '+(x.lit?'✦ Licht · Riss darin':'○ Dunkel · Riss außerhalb')+'</p>').join(''));
 $('#explore').hidden=done;$('#solve').hidden=!certain;$('#reset').hidden=certain;
 if(!done)put('#step','Wähle jetzt einen anderen Bereich.');
 put('#message',done&&!certain?'„Zwei Wächter kommen noch infrage. Versuch zuerst ein Paar und dann einen einzelnen Wächter.“':'');
 if(done)$('#controls').scrollIntoView({block:'nearest'});
}
function repair(reason){
 const res=trial.repair(pick,reason);
 if(typeof res==='number'){
  won=true;solved.add(3);navigation();tone(659);showBook();seal();
  $('#solve').hidden=true;
  put('#caption','✦　Das Archiv ist offen　✦');
  html('#message','<p>Goldene Schrift wächst aus dem Stein. Der Fuchs schlüpft durch den Türspalt. Aus der Ferne klingt die kleine Glocke, und eine verschlafene Stimme murmelt „Endlich wieder Ruhe.“</p><button onclick="openChapter(4)">Zur Runenwaage ›</button><button id="again" onclick="newGate()">Ein anderes Siegel prüfen</button><button onclick="openChapter(0)">Zur Glocke zurückkehren</button>');
 }else if(res==='location'){
  $('#explain').hidden=true;
  put('#message','„Schau auf die Spuren des Auges. Welcher Wächter passt zu jedem Blick?“');
 }else put('#message','„Der Äther ruht im ganzen Tor. An den treuen Wächtern spürst du keinen Druck. Was bleibt für den Riss?“');
 $('#message').scrollIntoView({block:'nearest'});
}
function newGate(){fault=(fault+1+Math.floor(Math.random()*3))%4;startGate();scrollTo(0,0)}
try{for(const n of JSON.parse(localStorage.getItem('valcrest-nexus-v1')||'[]'))if(Number.isInteger(n)&&n>=0&&n<8)solved.add(n);}catch{}
openChapter(START_CHAPTER);
