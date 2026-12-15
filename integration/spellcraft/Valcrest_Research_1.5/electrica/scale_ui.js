'use strict';
const scaleStory={title:'Die Waage des Händlers',voice:'Jorin, Glockengießer',
 story:'„Der Fuchs hat die Preisschilder gefressen! Zum Glück hat der Händler seine Mondsteine schon abgewogen. Alle Steine sind gleich schwer, alle Münzen auch.“',
 goal:'Finde heraus, wie viele Münzen ein Mondstein wiegt. Nimm links die Münzen weg. Nimm rechts genauso viele weg, damit die Waage wieder im Lot ist.',
 hint:'„Die schwerere Schale sinkt. Wenn links nur noch Mondsteine liegen, verteile die Münzen rechts gleichmäßig auf die Steine.“'};
let deal=0,L=0,R=0,confirmed=0,stepHistory=[],note='';
function restartScale(n){
 deal=n;L=R=confirmed=0;stepHistory=[];note='';won=false;
 $('#legend').hidden=true;put('#guide','');put('#prompt','');html('#message','');
 html('#controls',`<div id="change" class="row">${['Links','Rechts'].map((name,k)=>`<div class="pan"><b>${name}</b><button onclick="shiftCoin(${k},1)" id="take${k}" aria-label="${name} eine Münze abnehmen">− Münze</button><button onclick="shiftCoin(${k},-1)" id="give${k}" aria-label="${name} eine Münze zurücklegen">+ zurück</button></div>`).join('')}</div>
 <button class="action" id="commit" onclick="commitScale()">Zug übernehmen</button>
 <div id="answerScale" hidden><p>Wie viele Münzen wiegt ein einzelner Mondstein?</p><div class="row">${[1,2,3,4,5].map(n=>`<button onclick="price(${n})" aria-label="Gewicht ${n}">${n}</button>`).join('')}</div></div>
 <div class="row"><button id="undo" onclick="undoScale()">Zurück</button><button onclick="restartScale(deal)">Neu beginnen</button></div>
 <div id="ledger"></div>`);
 renderScale();
}
function shiftCoin(side,n){
 if(side)R+=n;else L+=n;
 note='';renderScale();
}
function commitScale(){
 const s=balance(deal,L,R);
 if(!s.balanced||L<=confirmed)return;
 stepHistory.push(confirmed);note='Beide Schalen tragen jetzt je '+(L-confirmed)+' Münze'+(L-confirmed===1?'':'n')+' weniger. Die Waage bleibt im Lot.';
 confirmed=L;tone(523);renderScale();
}
function undoScale(){
 if(L!==confirmed||R!==confirmed){L=R=confirmed;}
 else if(stepHistory.length){confirmed=stepHistory.pop();L=R=confirmed;}
 note='';won=false;renderScale();
}
function price(n){
 const s=balance(deal,L,R);
 if(!proves(s,n)){
  put('#message',s.stones+' Steine zu je '+n+' Münzen wären '+(s.stones*n)+'. Rechts liegen '+s.right+'. Versuche '+(s.stones*n>s.right?'weniger.':'mehr.'));
  return;
 }
 won=true;tone(660);if(deal===cases.length-1)solved.add(4);navigation();renderScale();
 html('#message',`<p>„Genau! ${s.right} Münzen für ${s.stones} gleiche Steine, also ${n} Münzen für jeden.“</p>`+(deal<cases.length-1?`<button id="more" onclick="restartScale(deal+1)">Nächster Handel ›</button>`:'<p>Jorin steckt die neuen Schilder in sein Wams. Der Fuchs leckt sich die letzte Spur Tinte von der Nase.</p><button onclick="openChapter(0)">Zur Glocke</button>'));
 $('#message').scrollIntoView({block:'nearest'});
}
function renderScale(){
 const s=balance(deal,L,R),c=cases[deal],done=confirmed===c.coins;
 const tilt=s.angle*Math.PI/180;
 const pan=(sign,count,stones)=>{
  const x=180+sign*101*Math.cos(tilt),y=50+sign*101*Math.sin(tilt);
  const items=count+stones;
  return `<g transform="translate(${x} ${y})"><path d="M-59 86L0 0L59 86" stroke="#dcba78" fill="none"/>
  <path d="M-63 86Q0 122 63 86Z" fill="#946533" stroke="#ffe0a2" stroke-width="2"/>
  ${repeat(items,k=>{const width=Math.min(6,items-6*Math.floor(k/6));
  return `<g transform="translate(${(k%6-(width-1)/2)*16} ${77-Math.floor(k/6)*19})">`+(k<stones?'<path d="M0 -11L8 0L0 9L-8 0Z" fill="#55dbea" stroke="#beffff"/><path d="M0 -9V7" stroke="#07768e"/>':'<circle r="7" fill="#d89639" stroke="#ffe59e"/><circle r="4" stroke="#88561f" fill="none"/>')+'</g>'})}
  </g>`;
 };
 const outcome=s.balanced?'Im Gleichgewicht':(s.delta>0?'Rechts':'Links')+' schwerer';
 html('#sigil',`<svg viewBox="0 0 360 190" role="img" aria-label="${outcome}. Links ${s.stones} Steine und ${s.left} Münzen. Rechts ${s.right} Münzen.">
 <path d="M180 50L164 168H196Z M138 168H222L232 176H128Z" fill="#916535" stroke="#efcb86"/>
 <path d="M40 50H320" stroke="#c9a15d" stroke-dasharray="4 5"/>
 <g transform="rotate(${s.angle} 180 50)"><path d="M79 50H281" stroke="#fdd68a" stroke-width="6"/><path d="M180 50V17" stroke="#8ffaff" stroke-width="3"/></g>
 <path d="M174 7H186L180 15Z" fill="#ffd58d"/><circle cx="180" cy="50" r="8" fill="#0c2532" stroke="#fedd9e"/>
 ${pan(-1,s.left,s.stones)}${pan(1,s.right,0)}</svg>`);
 put('#caption','Handel '+(deal+1)+' von 3 · '+outcome);
 const coins=n=>n+(n===1?' Münze':' Münzen');put('#guide','Links '+s.stones+' Steine und '+coins(s.left)+' · Rechts '+coins(s.right));
 put('#prompt',done?'Die Münzen rechts gehören zu gleichen Teilen zu den Steinen.':R>c.coins?'Lege rechts zunächst '+(R-c.coins)+' zurück. Links reichen die Münzen sonst nicht aus.':!s.balanced?'Nimm auf der schwereren Seite noch '+Math.abs(s.delta)+(Math.abs(s.delta)===1?' Münze':' Münzen')+' weg oder lege auf der anderen Seite zurück.':L===confirmed?'Nimm auf beiden Seiten gleich viele Münzen weg.':'Der Balken ist waagerecht. Du kannst den Zug übernehmen.');
 $('#change').hidden=done;$('#commit').hidden=done;$('#commit').disabled=!s.balanced||L<=confirmed;
 $('#answerScale').hidden=!done||won;
 $('#take0').disabled=!s.left;$('#take1').disabled=!s.right;$('#give0').disabled=L===confirmed;$('#give1').disabled=R===confirmed;
 $('#undo').disabled=!stepHistory.length&&L===confirmed&&R===confirmed;
 put('#ledger',note);html('#message','');
 html('#notes',`<p>Mechanica · MEC-001</p><p>Bei gleich langen Armen und gleichen leeren Schalen herrscht Gleichgewicht, wenn die Gewichtskräfte gleich groß sind. Der Balken zeigt die Richtung des Ungleichgewichts. Der Winkel ist eine Spielanzeige.</p>
 <p>Ein Stein wiegt x Münzen. Zu Beginn gilt ${c.stones}x + ${c.coins} = ${c.total}. Ziehst du auf beiden Seiten dieselbe Zahl ab, bleibt die Gleichung wahr.</p>
 <p>Aktuell gilt ${s.stones}x${s.left?' + '+s.left:''} ${s.delta>0?'&lt;':s.delta<0?'&gt;':'='} ${s.right}.${won?' Damit ist x = '+s.right/s.stones+'.':''}</p>
 <a href="https://www.leifiphysik.de/mechanik/einfache-maschinen/grundwissen/hebel">LEIFIphysik · Hebel</a><a href="https://de.serlo.org/mathe/1847/aequivalenzumformungen">Serlo · Äquivalenzumformungen</a>`);
}
