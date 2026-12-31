/* ============ Quest-Gegenstände und Siegelsteine (Entscheidung 235) ============
 * Quest-Gegenstände liegen in S.dinge, nicht im Rucksack: Sie brauchen keinen Platz und gehen nie verloren.
 * Siegelsteine sind Quest-Gegenstände, die Ziel und Transport einer Reise aus der Stadt vorschreiben. Unterwegs ist S.loc 'fern' und S.reise gesetzt. */
const KOENIG='König Theoderan III.';
const SIEGEL={
 /* Transport: Abfahrt und Rückkehr im Bezirk, Stunden je Weg, im Satz */
 tr:{Schiff:['hafen',8,'mit dem Schiff'],Kutsche:['steinbezirk',8,'mit der Kutsche'],Pferd:['kronhuegel',6,'zu Pferd'],Luftschiff:['messing',4,'mit dem Luftschiff'],Portal:['arkanum',0,'durch ein Portal']},
 von:{rektorin:['arkanum',/maelis|sternwart|rektorin/i,REKTORIN],koenig:['kronhuegel',/theoderan|(?<!\p{L})könig(?!\p{L})/iu,KOENIG]},
 st:{offen:'Bereit zum Aufbruch',unterwegs:'Im Einsatz',benutzt:'Benutzt, als Andenken behalten'}};
/* „fern“ ist kein Stadtteil: DIST[S.loc] funktioniert überall, Listen der Stadtteile (Karte, Aushang) sehen ihn nicht. */
Object.defineProperty(DIST,'fern',{enumerable:false,value:{get n(){const r=S?.reise;return!r?'Auf Reisen':r.da?r.ziel:'Unterwegs nach '+r.ziel},d:'Außerhalb der Stadt',shop:null}});
/* Das Portal im Arkanum ist im ersten Band noch im Bau (Entscheidung 253). Ein früher ausgestellter Portalstein gilt bis dahin für das Luftschiff. */
const siegelFrei=k=>k!=='Portal'||typeof hauptFertig==='function'&&hauptFertig(),siegelWege=()=>Object.keys(SIEGEL.tr).filter(siegelFrei);
const questDinge=()=>S.dinge??=[],steineOffen=()=>questDinge().filter(x=>x.art==='stein'&&x.st==='offen').map(x=>{if(!siegelFrei(x.tr))x.tr='Luftschiff';return x});
/* Ein Name, ein Gegenstand: Nochmal gemeldet ändert nur Text oder Verbleib. */
function dingGeben(o,ch){const n=String(o?.name||'').trim().slice(0,60);if(n.length<2)return null;const L=questDinge(),alt=L.find(x=>x.art!=='stein'&&x.n.toLowerCase()===n.toLowerCase());
 if(alt){if(o.abgegeben===true&&!alt.ab){alt.ab=S.day;ch?.push(['Abgegeben: '+alt.n,1])}else if(o.text&&!alt.ab)alt.d=String(o.text).slice(0,200);return alt}
 if(o.abgegeben===true||L.length>=120)return null;const x={id:'d'+uid(),n,d:String(o.text||'').trim().slice(0,200),q:o.quest?String(o.quest).slice(0,40):null,tag:S.day};L.push(x);ch?.push(['Quest-Gegenstand: '+n,1]);return x}
const SIEGEL_STADT=/^(valcrest|(die |der )?stadt|arkanum|gildenring|messingviertel|hafen.*|die gosse|gosse|die tiefe|tiefe|hainmauer|steinbezirk|kirchenbezirk|kronhügel)$/i;
/* Ausstellen dürfen nur die Rektorin im Arkanum und der König auf dem Kronhügel, und nur persönlich. */
function siegelGeben(o,ch,dabei){const nein=t=>{dmGuardLog('siegelstein',t);ch?.push(['Kein Siegelstein: '+t,0]);return null};if(!o||typeof o!=='object')return null;
 const ziel=String(o.ziel||'').trim().slice(0,40),tr=Object.keys(SIEGEL.tr).find(k=>k.toLowerCase()===String(o.transport||'').trim().toLowerCase()),wer=Object.values(SIEGEL.von).find(v=>v[0]===S.loc);
 if(ziel.length<2||SIEGEL_STADT.test(ziel))return nein('das Ziel muss außerhalb der Stadt liegen');if(!tr)return nein('der Transport fehlt');if(!siegelFrei(tr))return nein('das Portal im Arkanum ist noch nicht fertig');
 if(!wer||![...dabei].some(n=>wer[1].test(n)))return nein('nur '+REKTORIN+' oder '+KOENIG+' stellt ihn persönlich aus');
 const alt=steineOffen().find(x=>x.ziel.toLowerCase()===ziel.toLowerCase());if(alt){alt.tr=tr;return alt}
 const x={id:'s'+uid(),art:'stein',n:'Siegelstein nach '+ziel,ziel,tr,von:wer[2],st:'offen',tag:S.day};questDinge().push(x);ch?.push(['Siegelstein erhalten: '+ziel+' ('+tr+')',1]);S.memory.push(`Tag ${S.day}: ${wer[2]} stellte einen Siegelstein nach ${ziel} aus (${tr}).`);return x}
function dingeAusAntwort(j,ch,dabei,finale){for(const o of(Array.isArray(j?.questding)?j.questding:[j?.questding]).slice(0,3))if(o&&typeof o==='object')dingGeben(o,ch);if(!finale&&j?.siegelstein)siegelGeben(j.siegelstein,ch,dabei)}

/* ---- Reisen ---- */
const RX_REISE=/(?<!\p{L})(brech\p{L}* (.* )?auf|reis\p{L}*|fahr\p{L}*|segl\p{L}*|segel\p{L}*|flieg\p{L}*|reit\p{L}*|geh\p{L}* an bord|mach\p{L}* mich (.* )?auf|tret\p{L}* .*portal|kehr\p{L}*)(?!\p{L})/iu,RX_REISE_NICHT=/\?|(?<!\p{L})(nicht|frage?|bevor|ob|erst wenn|erzähle?)(?!\p{L})/iu,
 RX_HEIM=/(?<!\p{L})(nach hause|heim|heimwärts|valcrest|(ins|zum|zur|in den|in die|auf den) (arkanum|akademie|stadt|gildenring|messingviertel|hafen von valcrest|gosse|steinbezirk|kirchenbezirk|kronhügel))(?!\p{L})/iu;
function reiseZiel(a){if(!a||!['free','option'].includes(a.kind)||S.combat||S.heist?.on)return null;const t=String(a.say||a.text||'').replace(/\[Vom Spiel[^\]]*\]/g,'');if(RX_REISE_NICHT.test(t))return null;
 if(S.loc==='fern')return RX_REISE.test(t)&&(RX_HEIM.test(t)||/(reis|fahr|segl|flieg)\p{L}* (.* )?zurück/iu.test(t))||/^ich gehe (nach hause|heim)/i.test(t)?{typ:'heim'}:null;
 if(!RX_REISE.test(t))return null;const k=t.toLowerCase(),x=steineOffen().find(x=>k.includes(x.ziel.toLowerCase()));return x?{typ:'hin',id:x.id}:null}
/* Einmal vor der Antwort des Erzählers entschieden, danach fest. */
const reiseVon=a=>!a?null:a._reise!==undefined?a._reise:(a._reise=reiseZiel(a));
function reiseSauber(){if(!S)return;if(S.reise&&S.loc!=='fern'){const x=questDinge().find(x=>x.id===S.reise.id);if(x)x.st='benutzt';S.reise=null}else if(S.loc==='fern'&&!S.reise)S.loc='hafen'}
function reiseAnwenden(a,j,ch){reiseSauber();const r=reiseVon(a),x=r&&questDinge().find(x=>x.id===(r.id||S.reise?.id)),T=x&&SIEGEL.tr[x.tr];
 if(r&&T&&(r.typ==='hin'?S.loc!=='fern'&&x.st==='offen':S.loc==='fern')){const hin=r.typ==='hin';npcChangeDistrict(hin?'fern':T[0]);S.safe=false;S.scene=null;S.veil=null;if(T[1])advMin(T[1]*60);
  x.st=hin?'unterwegs':'benutzt';S.reise=hin?{id:x.id,ziel:x.ziel,tr:x.tr,seit:S.day,da:false}:null;ch.push([hin?'Aufbruch: '+x.ziel+' ('+x.tr+')':'Zurück in Valcrest: '+DIST[T[0]].n,1]);S.memory.push(`Tag ${S.day}: `+(hin?`Aufbruch ${T[2]} nach ${x.ziel}.`:`Rückkehr aus ${x.ziel}.`));if(j)j.loc=null;return true}
 if(S.loc==='fern'&&j?.loc){dmGuardLog('ort','Heimkehr ohne Heimreise verhindert');j.loc=null}
 if(S.loc!=='fern'&&j?.loc==='fern'){dmGuardLog('ort','Aufbruch ohne Siegelstein verhindert');j.loc=null;if(j.szene)j.szene.ort=S.scene?.ort||DIST[S.loc].n;ch.push(['Stadtgrenze: Reisen braucht einen Siegelstein',0])}
 return false}
/* Angekommen ist, wer laut Szene am Ziel steht, nicht „auf dem Weg nach“ dort. */
function reiseStand(){const r=S.reise,o=String(S.scene?.ort||'').toLowerCase(),z=r?.ziel.toLowerCase();if(r&&!r.da&&S.scene?.loc==='fern'&&o.includes(z)&&!new RegExp('(nach|richtung|vor) (der |dem |den )?'+z.replace(/[^\p{L} -]/gu,'.'),'u').test(o))r.da=true}

/* ---- Was der Erzähler wissen muss ---- */
function dingeDM(){const L=questDinge().filter(x=>x.art!=='stein'&&!x.ab&&!S.quests.find(q=>q.id===x.q&&q.done)).slice(-12);return`\n\nQUEST-GEGENSTÄNDE: ${L.length?'Der Held hat sicher bei sich: '+L.map(x=>x.n+(x.d?' ('+x.d.slice(0,80)+')':'')).join('; ')+'. Sie gehen nie verloren und werden nicht gestohlen.':'keine.'} Erhält er etwas, das für einen Auftrag oder eine Geschichte wichtig ist, setze "questding":{"name":"…","text":"ein Satz, was es ist","quest":"Auftrags-ID oder leer"}; gibt er es ab, "questding":{"name":"derselbe Name","abgegeben":true}.`}
function grenzeDM(){const L=steineOffen();return`\n\nSTADTGRENZE (verbindlich): Valcrest verlässt man nur mit einem Siegelstein. Er schreibt Ziel und Transport vor. Ausstellen können ihn nur ${REKTORIN} (im Arkanum) und ${KOENIG} (auf dem Kronhügel), persönlich und mit gutem Grund. ${L.length?'Der Held hat: '+L.map(x=>x.ziel+' ('+x.tr+', von '+x.von+')').join('; ')+'. Nur dorthin und nur so kann er reisen; biete den Aufbruch als Option an („Ich breche nach '+L[0].ziel+' auf.“) und erzähle die Reise erst, wenn er sie wählt.':'Der Held hat keinen.'} Ohne passenden Stein lassen Tor, Kai und Landeplatz niemanden hinaus: Erzähle dann keine Reise, sondern dass der Stein fehlt und wer ihn ausstellt. Stellt eine der beiden Personen in dieser Szene einen aus, setze "siegelstein":{"ziel":"Ort außerhalb","transport":"${siegelWege().join('|')}"}.${siegelFrei('Portal')?'':' Das Portal im Arkanum ist noch im Bau und nicht fertig: Niemand reist hindurch, und niemand verspricht es für bald.'}`}
function reiseDM(a){const r=reiseVon(a),x=r?.typ==='hin'&&questDinge().find(x=>x.id===r.id);
 if(x&&S.loc!=='fern')return`\n\nAUFBRUCH MIT SIEGELSTEIN (verbindlich): Der Held bricht jetzt ${SIEGEL.tr[x.tr][2]} nach ${x.ziel} auf. Erzähle die Abfahrt (${DIST[SIEGEL.tr[x.tr][0]].n}) und den Beginn der Reise. Setze "loc":null und in szene.ort den Ort unterwegs.`;
 if(S.loc!=='fern')return'';const T=SIEGEL.tr[S.reise?.tr]||SIEGEL.tr.Schiff;
 if(r?.typ==='heim')return`\n\nHEIMREISE (verbindlich): Der Held reist jetzt ${T[2]} zurück nach Valcrest. Erzähle die Rückfahrt und die Ankunft im Stadtteil ${DIST[T[0]].n}. Setze "loc":null.`;
 return`\n\nREISE (verbindlich): Der Held ist mit Siegelstein ${S.reise?.da?'in '+S.reise.ziel:T[2]+' unterwegs nach '+S.reise?.ziel}, außerhalb der Stadt. Er bleibt dort, bis der Spieler selbst heimreist; andere Ziele gibt der Stein nicht her. Setze "loc":null und nenne den genauen Ort in szene.ort${S.reise?.da?'':'; ist er angekommen, steht darin „'+S.reise?.ziel+'“'}. Einrichtungen der Stadt (Händler, Unterricht, Aushang) gibt es hier nicht. Biete ab und zu die Heimreise an.`}
/* Wendepunkte außerhalb der Stadt */
const BEAT_FERN={n2c:['Niewinter','Schiff'],n2d:['Niewinter','Schiff']};
function beatReise(next){const f=next&&BEAT_FERN[next[0]];if(!f||S.loc==='fern')return'';return steineOffen().some(x=>x.ziel===f[0])?` Er spielt auf der Reise nach ${f[0]}; den Siegelstein hat der Held schon.`:` Er spielt auf der Reise nach ${f[0]}, der Held braucht dafür zuerst einen Siegelstein (Ziel ${f[0]}, Transport ${f[1]}). Lass ihn zu ${REKTORIN} rufen, die ihn ausstellt; den Wendepunkt setzt du erst unterwegs.`}

/* ---- Ansicht ---- */
const DING_SVG={stein:'<path d="M12 2.5 19.5 7v10L12 21.5 4.5 17V7z"/><circle cx="12" cy="12" r="4.2"/><path d="M12 7.8v2.4M12 13.8v2.4M7.8 12h2.4M13.8 12h2.4"/>',ding:'<path d="M5 7.5h9l5 4.5-5 4.5H5z"/><circle cx="8.6" cy="12" r="1.3"/>'};
const dingBild=x=>`<svg viewBox="0 0 24 24" class="ding-bild" fill="none" stroke="${x.art==='stein'?'var(--gold)':'var(--hex)'}" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true" style="width:34px;height:34px${x.ab||x.st==='benutzt'?';opacity:.45':''}">${DING_SVG[x.art==='stein'?'stein':'ding']}</svg>`;
function vcQuestBag(){const L=questDinge().slice().reverse(),I=S.inv.items.filter(istQuestDing),n=L.length+I.length;
 return`<details class="vc-inv-fold" data-vc-fold="quest" ${U.vcInvFold?.quest===true?'open':''}><summary>Quest-Gegenstände <span class="vc-fold-count">${n}</span></summary>${infoP('Quest-Gegenstände brauchen keinen Rucksackplatz und gehen nie verloren.','margin:0 0 6px')}${n?`<div class="ground">${L.map(x=>`<button class="it" data-a="dingZeig" data-v="${esc(x.id)}">${dingBild(x)}<span>${esc(x.n)}</span></button>`).join('')}${I.map(i=>`<button class="it" data-a="dingZeig" data-u="${esc(i.uid)}">${itemPic(i.def)?`<img class="vc-item-icon" src="${esc(itemPic(i.def))}" alt="" style="width:34px;height:34px;object-fit:contain">`:dingBild({})}<span>${esc(itemName(i))}</span></button>`).join('')}</div>`:`<p class="small mute" style="margin:0 0 10px">Noch nichts. Aus der Stadt kommst du nur mit einem Siegelstein. Den stellen ${REKTORIN} oder ${KOENIG} aus.</p>`}</details>`}
function dingModal(ds){const i=ds.u&&S.inv.items.find(i=>i.uid===ds.u);if(i)return`<h2>${esc(itemName(i))}</h2><p>${esc(IT[i.def].pd||'')}</p><p class="small mute">Quest-Gegenstand · geht nicht verloren</p><button class="ghost" data-a="close">Schließen</button>`;
 const x=questDinge().find(x=>x.id===ds.v);if(!x)return'';const q=x.q&&S.quests.find(q=>q.id===x.q),z=(a,b)=>`<p class="small" style="margin:0 0 4px"><span class="mute">${a}:</span> ${esc(b)}</p>`,frei=!S.combat&&!U.busy;
 return`<h2>${esc(x.n)}</h2><div class="row" style="flex-wrap:nowrap;gap:12px;align-items:flex-start">${dingBild(x)}<div>${x.art==='stein'?z('Ziel',x.ziel)+z('Transport',x.tr)+z('Ausgestellt von',x.von)+z('Zustand',SIEGEL.st[x.st]):(x.d?`<p style="margin:0 0 6px">${esc(x.d)}</p>`:'')+(q?z('Auftrag',q.title+(q.done?' (erledigt)':'')):'')+(x.ab?z('Abgegeben','Tag '+x.ab):'')}${z('Erhalten','Tag '+x.tag)}</div></div>
 <div class="row" style="gap:8px;margin-top:12px"><button class="ghost" data-a="close">Schließen</button>${x.buch&&S.libOwned?.[x.buch]?`<button class="pri" data-a="dingLesen" data-v="${esc(x.buch)}" ${frei?'':'disabled'}>Lesen</button>`:x.st==='offen'&&S.loc!=='fern'?`<button class="pri" data-a="reiseLos" data-v="${esc(x.id)}" ${frei?'':'disabled'}>Aufbrechen</button>`:x.st==='unterwegs'?`<button class="pri" data-a="reiseHeim" ${frei?'':'disabled'}>Heimreise</button>`:''}</div>`}
function dingAct(a,ds){if(a==='dingZeig'){const m=dingModal(ds);if(m)modal(m);return}if(S.combat||U.busy)return;
 const x=a==='reiseLos'&&steineOffen().find(x=>x.id===ds.v);if(a==='reiseLos'&&!x||a==='reiseHeim'&&S.loc!=='fern')return;closeModal();U.view='story';S.talk=null;S.pending=null;dm({kind:'free',say:x?`Ich breche ${SIEGEL.tr[x.tr][2]} nach ${x.ziel} auf.`:'Ich reise zurück nach Valcrest.'})}
