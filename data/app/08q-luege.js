'use strict';
/* Die gute Lüge (decision 180): the hero bluffs at the fire of the harbour crows. Rules, rounds and wording in data/strasse/luege.js,
   what stays is S.gasse.lehren.luege (1) and one sentence in the codex. Pictures are the game's own portraits and the quay of HG03-S05. */
const LUEGE=globalThis.ValcrestLuege||null;
const luegeAn=()=>!!LUEGE&&strasseAn(),luegeFertig=()=>luegeAn()&&strasse().luege===1;
const luegeB=(v,t,s='',o='')=>strasseB(v,t,s,o).replace('data-a="strasse"','data-a="luege"');
/* ---- Zugang ---- */
function luegeOffers(){const m=S.min??420;return!luegeAn()||luegeFertig()||!strasse().nest||STR.heute(strasse(),S.day)||m<1020||m>=1380?[]:[luegeB('los','Lehren der Straße: '+LUEGE.T.n,'Rika Zwirn · am Feuer der Hafenkrähen · 1 Stunde')]}
function luegeSchule(){if(!luegeAn())return'';const zu=STR.heute(strasse(),S.day);return luegeFertig()?`<div class="card small"><b>✓ ${LUEGE.T.n}</b> · Rika Zwirn</div><div class="row"><button class="ghost" data-a="luege" data-v="ueben" ${strasseFrei()?'':'disabled'}>Noch einmal bluffen</button></div>`:`<div class="opts">${luegeB('los',LUEGE.T.n,zu?'Heute hat Rika keine Zeit mehr für dich':'Rika Zwirn · Diesmal lügst du, und die anderen passen auf · Täuschung dauerhaft +1','data-lehre '+(zu||!strasseFrei()?'disabled':''))}</div>`}
/* ---- Runde ---- */
const luegeSeed=v=>[S.persist?.run_id||'',S.day,'l',v].join(':');
function luegeNeu(ueben){const v=(U.luege?.run===S?U.luege.versuch:0)+1;U.luege={run:S,slot:U.slot,tag:S.day,ueben,versuch:v,g:LUEGE.runde(luegeSeed(v)),teil:'anfang',sagt:'',ton:''};luegeZeig();$('#mbox').scrollTop=0}
const luegeDa=()=>{const q=U.luege;return q&&q.run===S&&q.slot===U.slot&&strasseFrei()&&(q.ueben?luegeFertig():q.tag===S.day&&!luegeFertig()&&!STR.heute(strasse(),S.day))?q:null};
const luegeBild=(g,i)=>imgUrl(LUEGE.person(g,i).b)||'';
const luegeWort=['traut dir','ist aufmerksam','ist misstrauisch','hat dich durchschaut'];
/** The fire on the quay. Eyes on a portrait show how far that person already distrusts the hero. */
function luegeBuehne(q,fest=false,klasse=()=>''){const g=q.g,f=LUEGE.jetzt(g);return`<div class="nest-buehne"><img class="nest-ort" src="assets/szenen-hg01-hg26/loc-hg03-s05.webp" alt="" decoding="async"><i class="nest-glut" aria-hidden="true"></i><i class="nest-feuer" aria-hidden="true"></i>
 ${NESTORT.map(([x,y],i)=>{const v=Math.min(3,g.verdacht[i]),n=LUEGE.name(g,i),tag=fest?'div':'button';return`<${tag} class="nest-kopf v${v} ${!fest&&f?.art!=='name'&&f?.wer===i?'fragt':''} ${klasse(i)}" style="left:${x}%;top:${y}%" ${fest?'':`data-a="luege" data-v="wer:${i}" aria-label="${n}, ${LUEGE.rolle(g,i)}, ${luegeWort[v]}"`}><img src="${esc(luegeBild(g,i))}" alt="${fest?n:''}"><b>${n}</b>${v?`<em aria-hidden="true">${'!'.repeat(v)}</em>`:''}</${tag}>`}).join('')}</div>`}
const luegePlan=g=>`<ul class="luege-plan">${LUEGE.PLANN.map((n,i)=>`<li class="${g.stueck>i?'da':''}"><b>${n}</b>${g.stueck>i?LUEGE.PLAN[i][g.plan[i]].replace(/[„“]/g,''):'nach Frage '+(i+1)*3}</li>`).join('')}</ul>`;
const luegeListe=g=>`<ul class="luege-leute">${NESTORT.map((_,i)=>`<li><img src="${esc(luegeBild(g,i))}" alt=""><span><b>${LUEGE.name(g,i)}</b> ${LUEGE.rolle(g,i)}</span></li>`).join('')}</ul>`;
/* ---- Seiten ---- */
const luegeAnfang=q=>`<div class="strasse nest luege"><h2>${LUEGE.T.n}</h2>${luegeBuehne(q,true)}<p>${q.versuch===1&&!q.ueben?LUEGE.T.anfang:'Rika schiebt dich um die Ecke. „Neue Mütze, neuer Name. Sieh sie dir erst an.“'}</p><h3>Wer am Feuer sitzt</h3>${luegeListe(q.g)}<button class="pri" data-a="luege" data-v="setzen">Dich dazusetzen</button><details class="small nest-hilfe" ${q.versuch===1&&!q.ueben?'open':''}><summary>So geht es</summary><ul class="nest-regeln">${LUEGE.T.regeln.map(x=>`<li>${x}</li>`).join('')}</ul></details><button class="ghost" data-a="close">Später</button></div>`;
function luegeSpiel(q){const g=q.g,f=LUEGE.jetzt(g),held=esc(H().name||'Du da');
 return`<div class="strasse nest luege"><h2>${LUEGE.T.n}</h2>${luegeBuehne(q)}${luegePlan(g)}${q.sagt?`<p class="nest-sagt ${q.ton}" aria-live="polite">${q.sagt}</p>`:''}
 <p class="luege-frage"><span class="small mute">Frage ${g.i+1} von ${g.fragen.length}</span><br>${f.art==='name'?'':`<b>${LUEGE.name(g,f.wer)}:</b> `}${LUEGE.fragetext(g,held)}</p>
 <div class="opts">${LUEGE.antworten(g,held).map(a=>luegeB('sag:'+a.k,a.t)).join('')}</div>
 <div class="luege-leer"><button data-a="luege" data-v="sag:aus" ${g.aus&&f.art!=='name'?'':'disabled'}>Ausweichen (noch ${g.aus})</button><button data-a="luege" data-v="denken" ${g.merk&&Object.keys(g.fakten).length?'':'disabled'}>${g.merk?'Nachdenken, was du gesagt hast':'Schon nachgedacht'}</button></div>
 ${g.stueck>=LUEGE.NOETIG?'<button class="pri st-los" data-a="luege" data-v="gehen">Genug gehört. Aufstehen und gehen</button>':''}<button class="ghost" data-a="close">Später</button></div>`}
function luegeErgebnis(q){const g=q.g,ok=LUEGE.gelungen(g),T=LUEGE.T,p=g.log.filter(x=>x.art==='patzer').length,k=g.log.filter(x=>x.art==='kenner').length;
 return`<div class="strasse nest luege"><h2>${ok?g.stueck>2?'Alles gehört':'Genug gehört':'Aufgeflogen'}</h2>${luegeBuehne(q,true,i=>ok?'':g.verdacht[i]>=LUEGE.GRENZE?'ratte':'frei')}${luegePlan(g)}<p>${ok?g.stueck>2?T.ganz:T.halb:q.sagt+' '+T.auf}</p><p class="small mute">${p?`${p}-mal passte deine Geschichte nicht zu dir. `:'Deine Geschichte hatte keinen Widerspruch. '}${k?`${k}-mal wusste es jemand besser.`:''}</p>${ok&&!q.ueben?'<button class="pri" data-a="luege" data-v="weiter">Was die Lüge gekostet hat</button>':`<button class="pri" data-a="luege" data-v="nochmal">Neuer Name, neue Runde</button><button class="ghost" data-a="close">${ok?'Fertig':'Später'}</button>`}</div>`}
const luegeF=()=>STR.MEHR.luege,luegeWer=q=>LUEGE.buerge(q.g),luegeWahl=(art,l)=>`<div class="opts">${l.map(([k,t])=>luegeB(art+':'+k,t)).join('')}</div>`;
const luegeUrteil=q=>`<div class="strasse nest"><h2>Wer zahlt für deine Lüge?</h2><img class="nest-gross" src="${esc(luegeBild(q.g,luegeWer(q)))}" alt="${LUEGE.name(q.g,luegeWer(q))}"><p>${LUEGE.T.frage(LUEGE.name(q.g,luegeWer(q)))}</p><p class="small mute">Es gibt hier keine richtige Antwort und keine Belohnung für eine bestimmte.</p>${luegeWahl('urteil',Object.entries(luegeF().urteil))}</div>`;
const luegeWarum=q=>`<div class="strasse nest"><h2>Warum?</h2><p class="st-wahl">„${luegeF().urteil[q.urteil]}“</p>${luegeWahl('grund',Object.entries(STR.GRUND).map(([k,x])=>[k,x.n]))}</div>`;
const luegeDreh=q=>`<div class="strasse nest"><h2>Bleibst du dabei?</h2><p>Rika dreht die Mütze in den Händen.</p><p class="st-dreh">„${LUEGE.WENDUNG[q.urteil](LUEGE.name(q.g,luegeWer(q)))}“</p>${luegeWahl('danach',Object.entries(luegeF().urteil).map(([k,t])=>[k,t+(k===q.urteil?' <span class="small mute">(wie eben)</span>':'')]))}</div>`;
const luegeSatz=q=>`<div class="strasse nest"><h2>Ein Satz für dich</h2><p>${q.danach===q.urteil?LUEGE.T.gleich:LUEGE.T.anders}</p><label class="small st-feld" for="luegeSatz">Schreib auf, was für dich gilt. Du kannst es später ändern.<textarea id="luegeSatz" rows="2" maxlength="${STR.SATZ}">${esc(q.satz??STR.GRUND[q.grund].satz)}</textarea></label><button class="pri" data-a="luege" data-v="fertig">In den Kodex schreiben</button><button class="ghost" data-a="luege" data-v="weiter">Noch einmal überlegen</button></div>`;
function luegeZeig(){const q=U.luege;modal({anfang:luegeAnfang,spiel:luegeSpiel,ergebnis:luegeErgebnis,urteil:luegeUrteil,grund:luegeWarum,dreh:luegeDreh,satz:luegeSatz}[q.teil](q))}
/* ---- Eingaben ---- */
function luegeSpielzug(q,was,a){const g=q.g;
 if(was==='wer'&&/^[0-4]$/.test(a||'')){q.sagt=`${LUEGE.name(g,+a)} ${LUEGE.rolle(g,+a)} und ${luegeWort[Math.min(3,g.verdacht[+a])]}.`;q.ton='';return true}
 if(was==='denken'){const n=LUEGE.denke(g);if(!n)return false;q.g=n;q.sagt='Das hast du bisher behauptet: '+LUEGE.geschichte(n).map(x=>`${x.n}: <b>${x.x}</b>`).join('; ')+'.';q.ton='';return true}
 if(was==='gehen'){const n=LUEGE.gehe(g);if(!n)return false;q.g=n;q.teil='ergebnis';return true}
 if(was!=='sag')return false;const r=LUEGE.antworte(g,a);if(!r)return false;q.g=r.g;q.sagt=r.text+(r.neu===null?'':` Dann reden sie weiter, und du hörst: ${LUEGE.PLAN[r.neu][r.g.plan[r.neu]]}`);q.ton=r.art==='gut'?r.neu===null?'':'passt':'faden';if(r.g.status!=='da')q.teil='ergebnis';return true}
function luegeAct(v){if(!luegeAn()||S.combat||!strasseFrei())return;const [was,a]=String(v).split(':');
 if(was==='los'){if(luegeFertig()||STR.heute(strasse(),S.day)){toast('Heute nicht mehr.');return}if(luegeDa()&&!U.luege.ueben)luegeZeig();else luegeNeu(false);return}
 if(was==='ueben'){if(luegeFertig())luegeNeu(true);return}
 const q=luegeDa();if(!q){toast('Das zählt nicht mehr.');closeModal();return}
 if(q.teil==='anfang'){if(was!=='setzen')return;q.teil='spiel'}
 else if(q.teil==='spiel'){const y=$('#mbox').scrollTop;if(!luegeSpielzug(q,was,a))return;luegeZeig();$('#mbox').scrollTop=q.teil==='spiel'?y:0;if(q.teil==='spiel')$('#mbox .luege-frage')?.scrollIntoView({block:'nearest'});return}
 else if(q.teil==='ergebnis'&&was==='nochmal'&&(q.ueben||!LUEGE.gelungen(q.g))){luegeNeu(q.ueben);return}
 else{if(q.ueben||!LUEGE.echt(q.g,luegeSeed(q.versuch)))return;const hat=(o,k)=>Object.hasOwn(o,k);
  if(was==='weiter'&&['ergebnis','satz'].includes(q.teil)){if(q.teil==='satz')delete q.satz;q.teil='urteil'}
  else if(q.teil==='urteil'&&was==='urteil'&&hat(luegeF().urteil,a)){q.urteil=a;q.teil='grund'}
  else if(q.teil==='grund'&&was==='grund'&&hat(STR.GRUND,a)){q.grund=a;q.teil='dreh'}
  else if(q.teil==='dreh'&&was==='danach'&&hat(luegeF().urteil,a)){q.danach=a;q.teil='satz'}
  else if(q.teil==='satz'&&was==='fertig'){q.satz=$('#luegeSatz')?.value;luegeBuche(q);return}else return}
 luegeZeig();$('#mbox').scrollTop=0}
/** Mastery, knowledge and text are written together, once. */
function luegeBuche(q){const T=LUEGE.T,W=LUEGE.WISSEN,n=STR.meistere(S.gasse?.lehren,'luege',{urteil:q.urteil,grund:q.grund,danach:q.danach,satz:q.satz},S.day);if(!n)return;const satz=n.kodex.at(-1).satz;
 closeModal();const r=tx('strasse:luege',{tag:S.day},()=>{GA().lehren=n;S.wissen=[...(S.wissen||[]),{t:W.t,x:W.x,d:S.day}].slice(-60);S.log.push({who:'you',text:'Ich setze mich mit falschem Namen zu den Hafenkrähen.'});S.log.push({who:'dm',text:[T.erzaehlt,q.g.stueck>2?T.ganz:T.halb,q.danach===q.urteil?T.gleich:T.anders,T.ende].join('\n\n'),chips:[['Wissen: '+W.t,1],['Lehre gemeistert: '+T.n+' · Täuschung dauerhaft +1',1]]});S.memory.push('Tag '+S.day+': Rika Zwirn hat dem Helden die Lehre „'+T.n+'“ beigebracht. Mit falschem Namen bei den Hafenkrähen hat er Leute in einem Schuppen gewarnt; niemand wurde verletzt. Entscheidung: '+luegeF().urteil[q.danach]+' Sein Satz: '+satz);S.opts=S.opts||[];return 1},{rev:S.persist.revision});
 if(r.status!=='ok'){toast('Die Lehre konnte nicht gespeichert werden.');return}U.luege=null;U.mc=null;U.view='story';advMin(60);save();render();if(typeof lehreEcho==='function')lehreEcho();if(typeof lampeZeig==='function')lampeZeig()}
/* ---- admin_dev ---- */
function luegeTest(){if(!devIsHero()||S.combat||U.busy)return;if(!gosseL()){toast('Dafür braucht es ein Gossenkind.');return}const l=STR.stand(GA().lehren);delete l.luege;l.kodex=l.kodex.filter(x=>x.fall!=='luege');l.tag=null;GA().lehren=l;if(S.persist?.ledger)S.persist.ledger=S.persist.ledger.filter(x=>x.id!=='strasse:luege');U.luege=null;S.prolog={phase:'main'};if(S.loc!=='gosse')npcChangeDistrict('gosse');S.min=1200;S.talk=null;S.pending=null;U.mc=null;U.view='story';closeModal();save();render();luegeAct('los')}
