'use strict';
/* ============ Der Spieltisch im Hafen (Taverne zum Ertrunkenen König, HAF-035) ============
 * „Der Ertrunkene König": Jeder Wurf lässt das Wasser steigen. Wer näher an 15 kommt als die Bankhalterin, gewinnt; über 15 ist man ertrunken.
 * Eigener Tisch, unabhängig von der Goldenen Ratte. Nach einem Sieg mit hohem Einsatz: Gewinn oder die Sonderausgabe des Reiseführers (Vorgabe des Autors).
 * Stand in S.hafentisch, damit Neuladen keinen Wurf zurückholt; der Einsatz geht beim ersten Wurf ab. Der Besitz des Buches steht in S.libOwned. */
const HT={G:15,BANK:12,EINSATZ:[50,250,500],BUCH_AB:250,BUCH:'sonderausgabe-wege-und-orte-valcrestis.01-kirchenviertel',ORT:'HAF-035'};
const htSumme=w=>w.reduce((a,b)=>a+b,0),htHat=()=>!!S.libOwned?.[HT.BUCH];
const htStand=()=>{const r=S.hafentisch;return r&&Array.isArray(r.w)&&['zug','preis'].includes(r.st)&&HT.EINSATZ.includes(r.b)?r:null};
const htFrei=()=>S.loc==='hafen'&&!S.combat&&!S.suspendedCombat&&!inPrologue()&&!U.busy&&!U.play&&!S.talk&&!S.pending&&!S.persistPending&&!U.saveConflict&&!S.heist?.on;
function htOffers(){return htFrei()&&(nightOpen()||htStand())?[`<button class="opt" data-a="ht" data-v="auf"><span><b>Spieltisch im Ertrunkenen König</b><br><span class="small mute">${htStand()?'Deine Runde ist noch offen':htHat()?'Würfel, Wasser, Silber · Einsatz ab '+fm(HT.EINSATZ[0]):'Heute liegt ein altes Buch neben dem Geld'}</span></span></button>`]:[]}
/** Eine Runde der Bank: sie wirft, bis sie 12 erreicht. */
function htBank(wurf){const h=[];while(htSumme(h)<HT.BANK)h.push(wurf());return h}
const htSieg=(ich,bank)=>ich<=HT.G&&(bank>HT.G||ich>bank);
const htAugen={1:[[12,12]],2:[[7,7],[17,17]],3:[[6,6],[12,12],[18,18]],4:[[7,7],[17,7],[7,17],[17,17]],5:[[6,6],[18,6],[12,12],[6,18],[18,18]],6:[[7,5.5],[17,5.5],[7,12],[17,12],[7,18.5],[17,18.5]]};
const htWuerfel=(n,neu)=>`<svg class="ht-w${neu?' neu':''}" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="4.5"/>${htAugen[n].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.1"/>`).join('')}</svg>`;
function htPegel(wer,w,neu,tot){const s=htSumme(w),h=Math.min(100,s/HT.G*82),aus=s>HT.G;
 return`<div class="ht-seite${aus?' aus':''}"><b>${wer}</b><div class="ht-glas" role="img" aria-label="${wer}: Wasser steht bei ${s} von ${HT.G}${aus?', ertrunken':''}"><i class="ht-wasser" style="height:${aus?100:h}%"></i><i class="ht-linie" aria-hidden="true"></i><svg class="ht-krone" viewBox="0 0 24 16" aria-hidden="true"><path d="M2 14 1 4l6 4 5-7 5 7 6-4-1 10z"/></svg><span>${s||''}</span></div><div class="ht-wurf">${w.map((n,i)=>htWuerfel(n,neu&&i===w.length-1)).join('')||'<span class="small mute">'+tot+'</span>'}</div></div>`}
function htModal(){const r=htStand(),z=r?null:U.htEnde,cu=H().cu,b=HT.EINSATZ.includes(U.htB)?U.htB:HT.BUCH_AB,w=r?.w||z?.w||[],bank=r?.h||z?.h||[],zug=r?.st==='zug',preis=r?.st==='preis',s=htSumme(w);
 const text=preis?`<b>Gewonnen.</b> Die Bankhalterin schiebt dir ${fm(r.b*2)} hin und legt das Buch daneben. „Eins von beidem.“`:zug?(s?`Das Wasser steht bei ${s}. Noch ein Wurf?`:'Der erste Würfel gehört dir.'):z?z.t:'Jeder Wurf lässt das Wasser steigen. Komm näher an die Krone als die Bankhalterin, aber nicht darüber.';
 return`<div class="ht"><h2>Der Ertrunkene König</h2><p class="small mute">Hinterzimmer der Taverne · Krone bei ${HT.G} · bei Gleichstand gewinnt die Bank</p>
 <div class="ht-tisch">${htPegel('Du',w,U.htNeu,'noch trocken')}${htPegel('Bank',bank,false,zug?'wartet':'noch trocken')}</div><p class="ht-sagt" aria-live="polite">${text}</p>
 ${zug?`<div class="ht-knopf"><button class="pri" data-a="ht" data-v="wurf">Würfeln</button><button data-a="ht" data-v="halt" ${s?'':'disabled'}>Stehen bleiben</button></div>`
 :preis?`<div class="opts"><button class="opt" data-a="ht" data-v="buch">${htBuchBild()}<span><b>Das Buch nehmen</b><br><span class="small mute">Sonderausgabe des Reiseführers, dazu dein Einsatz zurück</span></span></button><button class="opt" data-a="ht" data-v="geld"><span><b>Das Geld nehmen</b><br><span class="small mute">${fm(r.b*2)}. Das Buch liegt auch morgen noch hier.</span></span></button></div>`
 :`<div class="pick" role="group" aria-label="Einsatz">${HT.EINSATZ.map(x=>`<button data-a="ht" data-v="einsatz:${x}" class="${x===b?'on':''}" aria-pressed="${x===b}" ${cu<x?'disabled':''}>${fm(x)}</button>`).join('')}</div>${htHat()?'':`<p class="small mute">Das Buch gibt es ab ${fm(HT.BUCH_AB)} Einsatz.</p>`}<div class="ht-knopf"><button class="pri" data-a="ht" data-v="los" ${cu<b||!nightOpen()?'disabled':''}>${cu<b?'Zu wenig Geld':z?'Neue Runde':'Einsatz setzen'}</button>${htHat()&&!libEdDone({id:HT.BUCH,ed:{rewards:[{kind:'skill',id:'Gassenwissen'}]}})?'<button data-a="ht" data-v="lesen">Buch aufschlagen</button>':''}</div>`}
 <div class="row" style="margin-top:12px"><span class="small mute">Dein Geld: ${fm(cu)}</span><button class="ghost" data-a="ht" data-v="weg">Gehen</button></div></div>`}
const htBuchBild=()=>`<img src="assets/ui_v2/book-covers/Wege_und_Orte_Valcrestis_I.svg" alt="" width="50" height="70" decoding="async">`;
function htZeig(){const m=$('#mbox'),y=m?.scrollTop||0;modal(htModal());if(m)m.scrollTop=y;$('#mbox .ht .pri')?.focus({preventScroll:true});U.htNeu=false}
/** Buch gewonnen: einmal, mit Eintrag im Rucksack und Umschlag in der Geschichte. */
function htBuchGeben(){if(htHat())return false;S.libOwned={...(S.libOwned||{}),[HT.BUCH]:S.day};
 const d=typeof dingGeben==='function'?dingGeben({name:'Wege und Orte I, Sonderausgabe',text:'Am Spieltisch im Hafen gewonnen. Jemand hat die Ränder vollgeschrieben. Es lohnt sich, das Buch ganz zu lesen.'}):null;if(d)d.buch=HT.BUCH;
 S.log.push({who:'sys',text:'Du gewinnst am Spieltisch die Sonderausgabe von „Wege und Orte Valcrestis I“. Sie liegt im Rucksack bei den Quest-Gegenständen.',books:[HT.BUCH],chips:[['Sonderausgabe gewonnen',1]]});
 S.memory.push('Tag '+S.day+': Der Held gewann in der Taverne zum Ertrunkenen König beim Würfeln eine Sonderausgabe des Reiseführers über das Kirchenviertel.');return true}
function htAct(v){if(v==='weg'){closeModal();U.htEnde=null;render();return}if(!htFrei()){toast('Das geht gerade nicht.');return}const h=H(),r=htStand(),w6=()=>1+rnd(6);
 if(v==='auf'){U.htEnde=null;geoRecordVisit(HT.ORT);htZeig();return}
 if(v==='lesen'){closeModal();void libOpen(HT.BUCH);return}
 if(!r){if(v.startsWith('einsatz:')){const b=+v.slice(8);if(HT.EINSATZ.includes(b))U.htB=b;htZeig();return}
  if(v!=='los')return;const b=HT.EINSATZ.includes(U.htB)?U.htB:HT.BUCH_AB;if(h.cu<b||!nightOpen())return;h.cu-=b;advMin(10);U.htEnde=null;S.hafentisch={b,w:[],h:null,st:'zug'};save();htZeig();return}
 if(r.st==='preis'){if(v!=='buch'&&v!=='geld')return;S.hafentisch=null;if(v==='buch'&&htBuchGeben()){h.cu+=r.b;U.htEnde={w:r.w,h:r.h,t:'Du klappst das Buch auf. Auf der ersten Seite steht in fremder Schrift: „Lies auch den Rand.“'}}else{h.cu+=r.b*2;U.htEnde={w:r.w,h:r.h,t:'Du streichst '+fm(r.b*2)+' ein.'}}save();htZeig();return}
 if(v==='wurf'){r.w.push(w6());U.htNeu=true;const s=htSumme(r.w);if(s>HT.G){S.hafentisch=null;U.htEnde={w:r.w,h:[],t:'<b>Ertrunken.</b> Das Wasser steht bei '+s+', dein Einsatz ist weg.'};save();htZeig();return}if(s<HT.G){save();htZeig();return}v='halt'}
 if(v==='halt'&&r.w.length){r.h=htBank(w6);const ich=htSumme(r.w),bank=htSumme(r.h);
  if(!htSieg(ich,bank)){S.hafentisch=null;U.htEnde={w:r.w,h:r.h,t:'<b>Verloren.</b> '+(ich===bank?'Gleichstand bei '+ich+', und der gehört der Bank.':'Du stehst bei '+ich+', die Bank bei '+bank+'.')}}
  else if(r.b>=HT.BUCH_AB&&!htHat())r.st='preis';
  else{S.hafentisch=null;h.cu+=r.b*2;U.htEnde={w:r.w,h:r.h,t:'<b>Gewonnen.</b> '+(bank>HT.G?'Die Bank ist ertrunken.':'Du stehst bei '+ich+', die Bank bei '+bank+'.')+' Du bekommst '+fm(r.b*2)+'.'}}
  save();htZeig()}}
