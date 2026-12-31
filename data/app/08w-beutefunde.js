'use strict';
/* ============ Auftragsbriefe und Stadtschlüssel (Entscheidungen 200 und 206) ============
 * Was besiegte Söldner und Wachen bei sich tragen. Beides ist keine Beute für den Rucksack, sondern ein Fund mit fester Bedeutung:
 * Der Brief ist eine Spur und nie eine Pflicht, der Schlüssel passt zu genau einem Schloss der Stadt. Gespeichert unter S.funde. */
const FUND={brief:20,briefPause:3,schluessel:10,fahndung:10,merken:12};
/** Reads old and foreign saves safely; nothing is written here. */
function fundeStand(o=S?.funde){const s=o&&typeof o==='object'&&!Array.isArray(o)?o:{},t=(x,n)=>typeof x==='string'?x.slice(0,n):'';
 return{v:1,nr:Number.isSafeInteger(s.nr)&&s.nr>0?s.nr:0,briefe:(Array.isArray(s.briefe)?s.briefe:[]).filter(b=>b&&Number.isSafeInteger(b.nr)).slice(-FUND.merken).map(b=>({nr:b.nr,tag:Number.isSafeInteger(b.tag)?b.tag:0,ort:DIST[b.ort]?b.ort:'gosse',von:t(b.von,60),lohn:Number.isSafeInteger(b.lohn)&&b.lohn>0?b.lohn:0,wer:t(b.wer,60),ziel:t(b.ziel,140),...(b.los?{los:Math.min(9,b.los|0)}:{})})),
  schluessel:(Array.isArray(s.schluessel)?s.schluessel:[]).filter(k=>SCHLOSS_WELT.some(l=>l.id===k))}}
/* ---- Fund nach dem Sieg ---- */
const fundTot=e=>e.hp<=0&&!e.fled&&!e.yielded&&!e.summon;
/** Locks of the city that a watchman may carry a key for: owned, mechanical, no vault, still shut, no key yet. First here, then on his other beats. */
function fundSchloesser(){const s=fundeStand(),l=SCHLOSS_WELT.filter(x=>x.besitz&&x.mech>0&&x.mech<=3&&!schlossWeltStand(x.id)?.o&&!s.schluessel.includes(x.id)&&!(x.magie&&schlossWeltMech(x))),hier=l.filter(x=>x.loc===S.loc);return hier.length?hier:l.filter(x=>['steinbezirk','gildenring','kronhuegel'].includes(x.loc))}
function fundSieg(c,ch){if(!c||c.duel||inPrologue())return;const tot=c.en.filter(fundTot),s=fundeStand();let neu=false;
 const so=tot.find(e=>npcF(e)?.n==='Söldner');
 if(so&&!s.briefe.some(b=>!b.wer||S.day-b.tag<FUND.briefPause)&&npcProz(FUND.brief)){s.nr++;s.briefe=[...s.briefe,{nr:s.nr,tag:S.day,ort:S.loc,von:so.name,lohn:50*Math.max(2,Math.round(so.L*(1.5+Math.random()*1.5))),wer:'',ziel:''}].slice(-FUND.merken);ch.push(['Fund: ein Auftragsbrief',1]);neu=true}
 if(tot.some(istWache)&&npcProz(FUND.schluessel)){const l=fundSchloesser();if(l.length){const x=pick(l);s.schluessel=[...s.schluessel,x.id];ch.push([`Fund: Schlüssel, ${x.ort}`,1]);neu=true}}
 if(neu)S.funde=s}
/* ---- Auftragsbriefe ---- */
const briefText=b=>b.wer?`Auftraggeber: <b>${esc(b.wer)}</b><br>Ziel: ${esc(b.ziel)}<br>Lohn: ${fm(b.lohn)}`:'Noch nicht gelesen. Das Siegel ist gebrochen.';
const briefFrei=()=>!!S&&!S.combat&&!U.busy&&!U.play&&!S.talk&&!S.pending&&!inPrologue();
/** Nobody the player must not know yet, no god, not the hero himself as his own patron. */
function briefWerOk(w){const n=w.toLowerCase();return w.length>2&&/\p{L}/u.test(w)&&!Object.values(GODS).some(g=>n.includes(g[0].toLowerCase()))&&!/schläfer|dreizehn|drahtzieher|\bheld(in)?\b/i.test(w)&&!(H().name&&n===H().name.toLowerCase())&&![S.story?.myst?.drahtzieher].filter(Boolean).some(d=>{const k=String(d).toLowerCase().split(' ').at(-1);return n.includes(k)})}
function briefLesen(nr){const b=fundeStand().briefe.find(x=>x.nr===nr);if(!b||b.wer||!briefFrei())return;closeModal();U.view='story';
 dm({kind:'free',say:'Ich lese den Brief, den der Söldner bei sich trug.',brief:b.nr,text:`Ich lese den Auftragsbrief. [Vom Spiel bestätigt: ${b.von} trug am Tag ${b.tag} (${DIST[b.ort].n}) einen Auftragsbrief. Lohn: ${fm(b.lohn)}. Lege jetzt einmalig fest, wer den Söldner bezahlt hat und wofür, passend zu dem, was der Held schon erlebt hat. Der Auftraggeber ist eine Randfigur: Händler, Hausverwalter, Bandenmitglied, kleiner Adliger. Kein Gott, keine Schlüsselfigur der Hauptgeschichte, niemand, den der Held noch nicht kennen darf, kein Kind. Melde es im Feld "brief":{"nr":${b.nr},"auftraggeber":"Name und Stand","ziel":"ein kurzer Satz, was der Söldner tun sollte"} und erzähle in zwei bis vier Sätzen, was im Brief steht. Es ist nur eine Spur: keine neue Quest, keine Pflicht, keine Frist.]`})}
/** The narrator fixes patron and purpose once; afterwards neither he nor anyone else changes them. */
function briefApply(j,ch,a){const nr=a?.brief;if(!Number.isSafeInteger(nr))return;const s=fundeStand(),b=s.briefe.find(x=>x.nr===nr);if(!b||b.wer)return;const x=j?.brief,rein=(t,n)=>String(t??'').replace(/[<>{}\[\]`*„“"\\]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
 let wer=rein(x?.auftraggeber,60),ziel=rein(x?.ziel,140);if(!wer||!ziel||!briefWerOk(wer)){b.los=(b.los||0)+1;if(b.los<2){S.funde=s;ch.push(['Der Brief ist noch nicht entziffert',0]);return}wer='unbekannt, nur ein verwischtes Siegel';ziel='Die Zeilen sind vom Regen unleserlich.'}
 b.wer=wer;b.ziel=ziel;delete b.los;S.funde=s;ch.push(['Auftragsbrief: '+wer,1])}
const fundeDM=()=>{const l=S?.funde?fundeStand().briefe.filter(b=>b.wer).slice(-3):[];return l.length?`\nAUFTRAGSBRIEFE (verbindlich, vom Helden gelesen): ${l.map(b=>`${b.von} wurde bezahlt von ${b.wer}. Ziel: ${b.ziel}`).join(' | ')} Diese Angaben ändern sich nicht. Es sind Spuren: Greife sie nur auf, wenn der Held ihnen nachgeht.`:''};
/* ---- Stadtschlüssel ---- */
const schluesselDa=id=>!!S?.funde&&fundeStand().schluessel.includes(id);
/** Who is standing here and sees it. The hero's own companion looks the other way. */
const schluesselZeugen=()=>(Array.isArray(S.present)?S.present:[]).filter(n=>typeof n==='string'&&n&&n!==S.comp?.n&&S.npcs?.[n]?.dead!==true);
function schluesselKnopf(l){return schluesselDa(l.id)&&!schlossWeltMech(l)?`<button class="opt" data-a="stadtschluessel" data-v="${l.id}"><span><b>${esc(l.titel)} mit dem Schlüssel der Wache aufschließen</b><br><span class="small mute">leise und ohne Dietrich${l.magie?', das Siegel bleibt':''}${schluesselZeugen().length?' · Hier sieht jemand zu: Fahndung +'+FUND.fahndung:''}</span></span></button>`:''}
function schluesselNutze(id){const l=schlossWeltHier().find(x=>x.id===id);if(!l||!briefFrei()||!schluesselDa(id)||schlossWeltMech(l)||schlossWeltStand(id)?.o)return;const zeugen=schluesselZeugen(),ganz=!l.magie;
 const r=tx('stadtschluessel:'+id,{id},()=>{const s=fundeStand();s.schluessel=s.schluessel.filter(k=>k!==id);S.funde=s;if(ganz)schlossWeltBuche(l);else schlossWeltMerke(id,{m:1});if(zeugen.length)S.wanted=clamp((S.wanted||0)+FUND.fahndung,0,100);return{id}},{rev:S.persist.revision});
 if(r.status!=='ok'){toast('Das Ergebnis konnte nicht gespeichert werden.');return}advMin(2);save();render();
 dm({kind:'free',say:`Ich schließe ${l.wen} mit dem Schlüssel der Wache auf.`,text:`Ich schließe ${l.wen} mit dem Schlüssel der Wache auf. [Vom Spiel bestätigt: ${ganz?`Das Schloss ist offen: ${l.titel}, keine Probe nötig.`:`Das mechanische Schloss ist offen, das magische Siegel hält noch: ${l.titel} bleibt zu.`} Es blieb leise. Der Schlüssel steckt jetzt und ist verbraucht. ${zeugen.length?`${zeugen.join(', ')} hat es gesehen und den Schlüssel der Stadtwache erkannt. Fahndung +${FUND.fahndung} ist schon gebucht, melde dafür kein "verbrechen".`:'Niemand hat es gesehen, melde kein "verbrechen".'} Das Schloss selbst bringt keine Beute. Was dahinter liegt, gehört nicht dem Helden.]`})}
/* ---- Anzeige ---- */
function fundeCard(){if(!S?.funde)return'';const s=fundeStand();if(!s.briefe.length&&!s.schluessel.length)return'';
 return`<div class="card" data-funde><h3>Briefe und Schlüssel</h3>${s.briefe.slice().reverse().map(b=>`<details class="small" style="margin-bottom:6px" ${b.wer?'':'open'}><summary><b>${b.wer?'Auftragsbrief':'Ungelesener Brief'}</b> <span class="mute">Tag ${b.tag} · ${esc(b.von)}</span></summary><p style="margin:4px 0">${briefText(b)}</p>${b.wer?'':`<button class="sm" data-a="briefLesen" data-v="${b.nr}" ${briefFrei()?'':'disabled'}>Brief lesen</button>`}</details>`).join('')}${s.schluessel.map(k=>{const l=SCHLOSS_WELT.find(x=>x.id===k);return`<p class="small" style="margin:0 0 6px"><b>Schlüssel der Stadtwache</b><br>${esc(l.titel)} · ${esc(l.ort)}, ${esc(DIST[l.loc].n)}</p>`}).join('')}<p class="small mute" style="margin:0">Briefe sind nur Spuren. Du musst ihnen nicht folgen.</p></div>`}
/* ---- admin_dev ---- */
function fundeTest(){if(!devIsHero()||S.combat||U.busy)return;const s=fundeStand(),l=fundSchloesser();s.nr++;s.briefe=[...s.briefe.filter(b=>b.wer),{nr:s.nr,tag:S.day,ort:S.loc,von:'Söldner (Test)',lohn:300,wer:'',ziel:''}].slice(-FUND.merken);if(l.length)s.schluessel=[...s.schluessel,l[0].id];S.funde=s;U.htab='welt';U.view='hero';closeModal();save();render()}
