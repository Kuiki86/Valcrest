/* ============ Wer kommt mit? (Entscheidung 256) ============
 * Vor dem Gang durch das Portal wählt der Spieler bis zu drei Gefährten: wer in einem früheren Bosskampf verschont wurde und wer ihm nahe steht (Beziehung ab 40).
 * Sie helfen im Kampf gegen das Gefäß (gefaessFreunde, 04z). Erst nach der Wahl zählt der Wendepunkt p2a (beatFehlt, 08zd).
 * Spielstand: S.trupp={tag,n:[Namen]}. Ältere Spielstände, die schon jenseits des Portals sind, haben keinen und behalten die Auswahl von selbst.
 * Musik: „Aufbruch“ von der Wahl bis zum letzten Abschnitt des Endkampfs, „Nachklang“ im letzten Kapitel (gefMusik, benutzt in 07). */
const GEF_MAX=3,GEF_REL=40;
const GEF_TAT={heilt:'heilt dich um ein Drittel deiner Lebenspunkte',schirmt:'schließt einen Riss und legt einen Schild um dich','schlägt':'schlägt einmal mit voller Wucht zu',lenkt:'lenkt den Gegner ab, einmal greift er nicht an'};
const gefAkt=()=>{try{const x=arcNow();return x.a.id==='portal'&&x.st.act===1&&!!x.act&&H().level>=x.act.lvl}catch(e){return false}};
const gefOffen=()=>gefAkt()&&!S.trupp&&arcNow().next?.[0]==='p2a';
/** Alle, die mitgehen würden, die Vertrautesten zuerst; Verschonte vorn. */
function gefWer(){const v=(S.bossFreunde||[]).map(n=>({n,a:'lenkt',r:'Du hast ihn verschont'}));
 for(const[n,x]of bossBekannte().filter(([n,x])=>num(x.rel)>=GEF_REL&&!x.rival&&!v.some(y=>y.n===n)).sort((a,b)=>b[1].rel-a[1].rel))v.push({n,a:FREUND_ART(String(x.role||'')),r:String(x.role||'')});return v}
/** Die gewählten Gefährten, soweit sie noch da sind; ohne Wahl null. */
const gefTrupp=()=>S.trupp?gefWer2().filter(x=>S.trupp.n.includes(x.n)):null;
/* Wer mitging, bleibt dabei, auch wenn die Beziehung unterwegs unter 40 fällt. */
const gefWer2=()=>{const da=gefWer(),b=new Map(bossBekannte());return[...da,...(S.trupp?.n||[]).filter(n=>b.has(n)&&!da.some(x=>x.n===n)).map(n=>({n,a:FREUND_ART(String(b.get(n).role||'')),r:String(b.get(n).role||'')}))]};
const gefBeinah=()=>bossBekannte().filter(([,x])=>num(x.rel)>=15&&num(x.rel)<GEF_REL&&!x.rival).sort((a,b)=>b[1].rel-a[1].rel).slice(0,3).map(([n])=>n);
function gefOffers(){return gefOffen()&&!S.combat&&!S.talk&&!S.pending?[`<button class="opt sl-karte" data-a="trupp" data-v="zeig" ${U.busy?'disabled':''}><span><b>★ Wer kommt mit?</b><br><span class="small mute">Vor dem Portal: Wähle, wer mit dir auf die andere Seite geht.</span></span></button>`]:[]}
function gefModal(){const l=gefWer(),w=U.gef||[],z=w.length,fast=gefBeinah();
 return`<div class="tut-top"><span class="tut-prog">Vor dem Portal</span><button class="tut-x" data-a="trupp" data-v="zu" aria-label="Schließen"><img src="assets/ui_v2/close.webp" alt=""></button></div>
 <div class="tut-body"><h2 class="tut-h" id="tutH">Wer kommt mit?</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div>
 <p class="tut-p" id="tutD">${l.length?`Auf der anderen Seite kennt dich niemand. Es ist gut, jemanden mitzubringen. Bis zu drei gehen mit dir, und im letzten Kampf rufst du jeden einmal.`:'Auf der anderen Seite kennt dich niemand. Noch steht dir keiner nahe genug, um mitzugehen. Du kannst allein gehen oder vorher Freunde suchen.'}</p>
 ${l.length?`<div class="gef" role="group" aria-label="Gefährten">${l.map((x,i)=>{const an=w.includes(x.n);return`<button class="gef-b" data-a="trupp" data-v="${i}" aria-pressed="${an}" ${!an&&z>=GEF_MAX?'disabled':''}><b>${esc(x.n)}</b>${x.r?`<span class="mute">${esc(x.r)}</span>`:''}<span>${GEF_TAT[x.a]}</span></button>`}).join('')}</div>`:''}
 ${fast.length?`<p class="tut-p tut-more">Fast so weit: ${fast.map(esc).join(', ')}. Ab Beziehung ${GEF_REL} geht jemand mit.</p>`:''}</div>
 <div class="tut-act"><button class="tut-b gold" data-a="trupp" data-v="los">${z?`Aufbrechen, zu ${['zweit','dritt','viert'][z-1]}`:'Allein aufbrechen'}</button><button class="tut-b dark" data-a="trupp" data-v="zu">Noch nicht</button></div>`}
/** Neu zeichnen, ohne dass die Liste springt. */
function gefZeig(){const s=document.querySelector('#mbox .gef')?document.querySelector('#mbox .tut-body').scrollTop:0,f=document.activeElement?.dataset?.v;U.gefAuf=1;panOpen(gefModal(),'tutD');const b=document.querySelector('#mbox .tut-body');if(b)b.scrollTop=s;if(f&&/^\d+$/.test(f))document.querySelector(`#mbox .gef-b[data-v="${f}"]`)?.focus({preventScroll:true});ambient()}
function gefAct(v){if(v==='zu'){U.gefAuf=0;closeModal();ambient();return}
 if(!gefOffen()||U.busy||S.combat)return;
 if(v==='zeig'){U.gef=[];gefZeig();return}
 if(v==='los'){const n=(U.gef||[]).filter(x=>gefWer().some(y=>y.n===x)).slice(0,GEF_MAX),wer=gefWer().filter(x=>n.includes(x.n));S.trupp={tag:S.day,n};U.gefAuf=0;U.gef=null;closeModal();
  const namen=n.length>1?n.slice(0,-1).join(', ')+' und '+n.at(-1):n[0]||'';S.memory.push(`Tag ${S.day}: ${n.length?`${namen} ${n.length>1?'gehen':'geht'} mit ${H().name} durch das Portal.`:`${H().name} geht allein durch das Portal.`}`);save();
  return dm({kind:'visit',key:true,say:n.length?`Ich rufe zusammen, wer mit mir geht: ${namen}.`:'Ich gehe allein durch das Portal.',text:n.length?`Die Nacht vor dem Aufbruch: Der Held sammelt, wer mit ihm durch das Portal geht: ${wer.map(x=>x.n+(x.r?` (${x.r})`:'')).join(', ')}. Jeder kommt auf seine eigene Art an, bringt etwas Kleines mit und sagt höchstens einen Satz, den nur dieser Mensch so sagt. Greife auf, was sie mit dem Helden erlebt haben. Keine Heldenrede, kein Schwur. Der Gang durch das Portal geschieht noch nicht in dieser Szene; eine Option führt hindurch.`:'Die Nacht vor dem Aufbruch: Der Held geht allein durch das Portal. Erzähle still, wer davon weiß und wer nicht, und was er zurücklässt. Der Gang durch das Portal geschieht noch nicht in dieser Szene; eine Option führt hindurch.'})}
 const x=gefWer()[+v];if(!x)return;const w=U.gef||(U.gef=[]),i=w.indexOf(x.n);if(i>=0)w.splice(i,1);else if(w.length<GEF_MAX)w.push(x.n);gefZeig()}
/** Zusatz für den Erzähler im Portal-Akt. */
function gefPrompt(){if(gefOffen())return' NOCH NICHT AUFBRECHEN: Der Spieler wählt vorher in der Szene „Wer kommt mit?“ selbst, wer ihn begleitet. Führe ihn bis an das Portal, aber nicht hindurch, und bestimme keine Gefährten.';
 if(!S.trupp||S.flags.portal==='besiegt'||S.flags.portal==='verbannt')return'';const t=gefTrupp();return t.length?` GEFÄHRTEN AUF DER ANDEREN SEITE: ${t.map(x=>x.n+(x.r?` (${x.r})`:'')).join(', ')}. Sie sind da und haben eigene Stimmen, nehmen dem Helden aber keine Entscheidung ab. Niemand von ihnen stirbt oder verschwindet. Im Endkampf bringt das Spiel sie selbst ein.`:' Der Held ist allein durch das Portal gegangen; niemand begleitet ihn.'}
/* ---- Musik ---- */
const gefEpilog=()=>{const r=typeof schlussVon==='function'&&schlussVon('portal');if(U.slArt==='portal'&&document.querySelector('#modal.on .sl-name'))return true;if(U.slPortal)return true;if(!r?.kap)return false;const e=(S.log||[]).filter(x=>x.who==='dm'&&x.text).pop();return e?.text.slice(0,9000)===r.kap};
/** „aufbruch“, „nachklang“ oder null. */
function gefMusik(){if(!S?.hero||S.combat)return null;try{if(gefEpilog())return'nachklang';if(U.gefAuf&&document.querySelector('#modal.on .gef-b,#modal.on [data-a=trupp]'))return'aufbruch';
  if(S.trupp&&gefAkt()&&!['besiegt','verbannt'].includes(S.flags.portal)&&(S.trupp.tag===S.day||STY().arc.done.includes('p2a')))return'aufbruch'}catch(e){}return null}
