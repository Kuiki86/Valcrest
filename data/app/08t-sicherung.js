'use strict';
/* Nicht zwei fallen (decision 185): the lesson of Krähe Lin. Rules in data/sicherung/sicherung.mjs, view in data/sicherung/sicherung-ansicht.mjs,
   what stays is S.gasse.lehren.fallen (1) and one sentence in the codex. Pictures are cut from the painted objects of the battle map. */
const SEIL_TEXT=Object.freeze({n:'Nicht zwei fallen',
 anfang:'Krähe Lin zieht dich am Kragen von der Dachkante weg. „Da unten hing schon mancher“, sagt sie. „Und neben ihm hing der, der ihm helfen wollte.“ Sie wirft dir ein Seil zu. „Erst sichern, dann helfen. In der Reihenfolge.“',
 regeln:['Such dir etwas, das hält. Sieh es dir an und rüttle daran.','Leg das Seil herum. Jede Umdrehung vervielfacht, was deine Hände halten können, aber sie braucht Seil.','Eine Blechkante scheuert ein Seil durch. Leg die Jacke darüber.','Bei losen Ziegeln bindest du zuerst dich selbst an.','Dann wirf und lass langsam hinunter. Unten liegt immer Heu.'],
 geschafft:['„Der Sack lebt“, sagt Lin. „Jetzt mit jemandem, der schreien kann.“','„Du hast erst an dich gedacht und dann an ihn. Genau deshalb stehen jetzt zwei da unten auf der Straße und keiner liegt.“','Lin nickt und sagt lange nichts. „Bei Regen hätte ich es auch nicht besser gemacht.“'],
 geschafftW:['„Der Sack lebt“, sagt Lin. „Jetzt mit jemandem, der schreien kann.“','„Du hast erst an dich gedacht und dann an sie. Genau deshalb ist heute keiner gefallen.“','Lin nickt und sagt lange nichts. „Bei Regen hätte ich es auch nicht besser gemacht.“'],
 frage:'„Eine Frage noch“, sagt Lin. „Dein Freund hängt an der Dachkante, und der Ziegel unter seinen Fingern bröckelt. Das Seil liegt zwei Häuser weiter. Geh nicht weg, sagt er. Was tust du?“',
 wendung:'Und wenn er nur deinetwegen gesprungen ist?',
 gleich:'„Bleibst dabei“, sagt Lin. „Dann weißt du es schon, wenn es schnell gehen muss.“',anders:'„Anders also“, sagt Lin. „Gut, dass du das hier unten merkst und nicht erst an der Kante.“',
 erzaehlt:'Eine Nacht lang übst du mit Krähe Lin auf einem hohen Dach: Halt suchen, Seil herumlegen, die Kante polstern, dich selbst anbinden. Erst dann wirfst du. Alle kommen heil auf der Straße an.',
 ende:'Lin rollt das Seil auf. „Merk dir das Gefühl in den Händen“, sagt sie. „Das vergisst man sonst als Erstes.“'});
const SEIL_WISSEN=Object.freeze({t:'Eigenschutz',x:'Wer hilft, achtet zuerst auf die eigene Sicherheit. So lernt man es in jedem Erste-Hilfe-Kurs. Ein Seil um einen festen Pfosten hilft beim Halten: Jede Umdrehung vervielfacht durch Reibung, was eine Hand schafft. So halten Seeleute sogar Schiffe fest.'});
const SEIL_TON={herz:()=>TASCHE_TON.herz(),tippen:()=>tone(520,.05,'triangle',.05),schritt:()=>{noise(.05,.07,480);tone(170,.07,'triangle',.025,0,.8)},ruetteln:()=>{for(let i=0;i<5;i++)noise(.05,.07,700,i*.12)},seil:()=>noise(.5,.05,1500),daneben:()=>tone(240,.1,'triangle',.05),gefangen:()=>{noise(.08,.09,900);tone(440,.12,'triangle',.06,.04,1.3)},greifen:()=>noise(.04,.04,1200),rutschen:()=>{noise(.3,.12,600);tone(330,.4,'triangle',.07,0,.5)},bruch:()=>{noise(.09,.32,1500);noise(.16,.2,520);tone(130,.3,'square',.05,0,.5)},riss:()=>{noise(.06,.2,2200);tone(300,.3,'triangle',.07,.05,.5)},sturz:()=>{tone(400,.45,'triangle',.08,0,.4);noise(.14,.14,420)},fertig:()=>[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.09,i*.07))};
const seilAn=()=>strasseAn(),seilFertig=()=>seilAn()&&strasse().fallen===1,seilF=()=>STR.MEHR.fallen;
const seilB=(v,t,s='',o='')=>strasseB(v,t,s,o).replace('data-a="strasse"','data-a="seil"');
/* ---- Zugang ---- */
const seilKennt=()=>!!(GA().tricks.dachlauf||GA().prog.dachlauf);
function seilOffers(){const m=S.min??420;return!seilAn()||seilFertig()||!seilKennt()||STR.heute(strasse(),S.day)||m<1020||m>=1380?[]:[seilB('los','Lehren der Straße: '+SEIL_TEXT.n,'Krähe Lin · auf einem hohen Dach · 1 Stunde')]}
function seilSchule(){if(!seilAn())return'';const zu=STR.heute(strasse(),S.day);return seilFertig()?`<div class="card small"><b>✓ ${SEIL_TEXT.n}</b> · Krähe Lin</div><div class="row">${['I','II','III'].map((r,i)=>`<button class="ghost" data-a="seil" data-v="ueben:${i+1}" ${strasseFrei()?'':'disabled'}>Seil: Runde ${r}</button>`).join('')}</div>`:`<div class="opts">${seilB('los',SEIL_TEXT.n,zu?'Heute hat Lin keine Zeit mehr für dich':'Krähe Lin · Jemand hängt an der Dachkante · Athletik dauerhaft +1','data-lehre '+(zu||!strasseFrei()?'disabled':''))}</div>`}
/* ---- Runden ---- */
let seilSpiel=null;
const seilSaat=(q,v)=>[S.persist?.run_id||'',q.tag,'f',q.stufe,v].join(':');
const seilDa=()=>{const q=U.seil;return q&&q.run===S&&q.slot===U.slot&&strasseFrei()&&(q.ueben?seilFertig():q.test||q.tag===S.day&&!seilFertig()&&!STR.heute(strasse(),S.day))?q:null};
/** The one who hangs there is a grown runner of Lin's and never looks like the hero. */
function seilAndere(){const frau=bodyG()==='m',k='char_leder_'+(frau?'w3':'m');return{frau,bild:IMGS.has(k)?imgPath(k):null}}
async function seilRunde(q){
 seilSpiel?.dispose();seilSpiel=null;modal(`<h2>${SEIL_TEXT.n}</h2><div data-sicherung><p>Wird geladen …</p></div><button data-a="close">Schließen</button>`);
 const root=$('#mbox').querySelector('[data-sicherung]'),owner=S,slot=U.slot,da=()=>owner===S&&slot===U.slot&&U.seil===q&&root.isConnected&&$('#modal').classList.contains('on'),n=q.stufe,a=seilAndere();
 try{const [rules,view]=await Promise.all(['sicherung.mjs','sicherung-ansicht.mjs'].map(x=>import(new URL('data/sicherung/'+x,document.baseURI).href)));if(!da())return;let v=0;
  seilSpiel=view.mountSicherung(root,{saat:x=>{v=x;return seilSaat(q,x)},stufe:n,held:rolleFigur(),andere:a,frau:a.frau,base:new URL('assets/',document.baseURI).href,ton:t=>{try{SEIL_TON[t]?.()}catch(e){}},aktiv:da,weiter:q.ueben||q.test?'Fertig':n<3?'Weiter':'Mit Lin reden',
   onFertig:g=>{if(!rules.echt(g,seilSaat(q,v),n))return'Diese Runde zählt nicht.';q.ok[n]=1;return(a.frau?SEIL_TEXT.geschafftW:SEIL_TEXT.geschafft)[n-1]},
   onBack:ok=>{if(q.test){seilTest('');return}if(q.ueben){U.seil=null;modal(gaSchoolModal());return}if(!ok||!q.ok[n]){closeModal();return}if(n<3){q.stufe=n+1;seilRunde(q)}else{q.teil='urteil';seilZeig();$('#mbox').scrollTop=0}}});
 }catch(e){if(root.isConnected)root.innerHTML='<p>Das Dach ist derzeit nicht erreichbar.</p><button data-a="close">Schließen</button>'}
}
/* ---- Seiten ---- */
const seilWahl=(art,l)=>`<div class="opts">${l.map(([k,t])=>seilB(art+':'+k,t)).join('')}</div>`;
const seilAnfang=()=>`<div class="strasse seil"><h2>${SEIL_TEXT.n}</h2><p>${SEIL_TEXT.anfang}</p><ol class="nest-regeln">${SEIL_TEXT.regeln.map(x=>`<li>${x}</li>`).join('')}</ol><button class="pri" data-a="seil" data-v="aufs-dach">Das Seil nehmen</button><button class="ghost" data-a="close">Später</button></div>`;
const seilUrteil=()=>`<div class="strasse seil"><h2>Die morsche Kante</h2><p>${SEIL_TEXT.frage}</p><p class="small mute">Es gibt hier keine richtige Antwort und keine Belohnung für eine bestimmte.</p>${seilWahl('urteil',Object.entries(seilF().urteil))}</div>`;
const seilWarum=q=>`<div class="strasse seil"><h2>Warum?</h2><p class="st-wahl">„${seilF().urteil[q.urteil]}“</p>${seilWahl('grund',Object.entries(STR.GRUND).map(([k,x])=>[k,x.n]))}</div>`;
const seilDreh=q=>`<div class="strasse seil"><h2>Bleibst du dabei?</h2><p>Lin zieht einen Knoten fest.</p><p class="st-dreh">„${SEIL_TEXT.wendung}“</p>${seilWahl('danach',Object.entries(seilF().urteil).map(([k,t])=>[k,t+(k===q.urteil?' <span class="small mute">(wie eben)</span>':'')]))}</div>`;
const seilSatz=q=>`<div class="strasse seil"><h2>Ein Satz für dich</h2><p>${q.danach===q.urteil?SEIL_TEXT.gleich:SEIL_TEXT.anders}</p><label class="small st-feld" for="seilSatz">Schreib auf, was für dich gilt. Du kannst es später ändern.<textarea id="seilSatz" rows="2" maxlength="${STR.SATZ}">${esc(q.satz??STR.GRUND[q.grund].satz)}</textarea></label><button class="pri" data-a="seil" data-v="fertig">In den Kodex schreiben</button><button class="ghost" data-a="seil" data-v="weiter">Noch einmal überlegen</button></div>`;
function seilZeig(){const q=U.seil;if(q.teil==='spiel'){seilRunde(q);return}modal({anfang:seilAnfang,urteil:seilUrteil,grund:seilWarum,dreh:seilDreh,satz:seilSatz}[q.teil](q))}
/* ---- Eingaben ---- */
function seilAct(v){if(!seilAn()||S.combat||!strasseFrei())return;const [was,a]=String(v).split(':');
 if(was==='los'){if(seilFertig()||STR.heute(strasse(),S.day)){toast('Heute nicht mehr.');return}if(!seilDa()||U.seil.ueben||U.seil.test)U.seil={run:S,slot:U.slot,tag:S.day,stufe:1,ok:{},teil:'anfang'};seilZeig();return}
 if(was==='ueben'){if(seilFertig()&&['1','2','3'].includes(a)){U.seil={run:S,slot:U.slot,tag:'u'+Math.floor(Math.random()*1e9),stufe:+a,ok:{},teil:'spiel',ueben:true};seilZeig()}return}
 const q=seilDa();if(!q){toast('Das zählt nicht mehr.');closeModal();return}
 if(q.teil==='anfang'){if(was==='aufs-dach'){q.teil='spiel';seilZeig()}return}
 if(q.teil==='spiel'||q.ueben||q.test||!(q.ok[1]&&q.ok[2]&&q.ok[3]))return;const hat=(o,k)=>Object.hasOwn(o,k);
 if(was==='weiter'&&q.teil==='satz'){delete q.satz;q.teil='urteil'}
 else if(q.teil==='urteil'&&was==='urteil'&&hat(seilF().urteil,a)){q.urteil=a;q.teil='grund'}
 else if(q.teil==='grund'&&was==='grund'&&hat(STR.GRUND,a)){q.grund=a;q.teil='dreh'}
 else if(q.teil==='dreh'&&was==='danach'&&hat(seilF().urteil,a)){q.danach=a;q.teil='satz'}
 else if(q.teil==='satz'&&was==='fertig'){q.satz=$('#seilSatz')?.value;seilBuche(q);return}else return;
 seilZeig();$('#mbox').scrollTop=0}
/** Mastery, knowledge and text are written together, once. */
function seilBuche(q){const T=SEIL_TEXT,W=SEIL_WISSEN,n=STR.meistere(S.gasse?.lehren,'fallen',{urteil:q.urteil,grund:q.grund,danach:q.danach,satz:q.satz},S.day);if(!n)return;const satz=n.kodex.at(-1).satz;
 closeModal();const r=tx('strasse:fallen',{tag:S.day},()=>{GA().lehren=n;S.wissen=[...(S.wissen||[]),{t:W.t,x:W.x,d:S.day}].slice(-60);S.log.push({who:'you',text:'Ich gehe mit Krähe Lin und einem Seil aufs Dach.'});S.log.push({who:'dm',text:[T.erzaehlt,q.danach===q.urteil?T.gleich:T.anders,T.ende].join('\n\n'),chips:[['Wissen: '+W.t,1],['Lehre gemeistert: '+T.n+' · Athletik dauerhaft +1',1]]});S.memory.push('Tag '+S.day+': Krähe Lin hat dem Helden die Lehre „'+T.n+'“ beigebracht: erst sichern, dann helfen. Es war eine Übung, niemand wurde verletzt. Entscheidung: '+seilF().urteil[q.danach]+' Sein Satz: '+satz);S.opts=S.opts||[];return 1},{rev:S.persist.revision});
 if(r.status!=='ok'){toast('Die Lehre konnte nicht gespeichert werden.');return}U.seil=null;U.mc=null;U.view='story';advMin(60);save();render();if(typeof lehreEcho==='function')lehreEcho();if(typeof lampeZeig==='function')lampeZeig()}
/* ---- admin_dev: single rounds, nothing is saved ---- */
function seilTest(v){if(!devIsHero()||S.combat||U.busy)return;const n=Number(v);if(![1,2,3].includes(n)){U.seil=null;modal(`<h2>${SEIL_TEXT.n} · admin_dev</h2><p class="small mute">Nichts wird gespeichert.</p><div class="row">${[1,2,3].map(i=>`<button class="ghost" data-a="seilTest" data-v="${i}">Runde ${['I','II','III'][i-1]}</button>`).join('')}</div><button class="ghost" data-a="close">Schließen</button>`);return}
 U.seil={run:S,slot:U.slot,tag:'t'+Math.floor(Math.random()*1e9),stufe:n,ok:{},teil:'spiel',test:true};seilRunde(U.seil)}
