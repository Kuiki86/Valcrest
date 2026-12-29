/* ============ Neue Waffen: Rucksacksynergien und Handel (Entscheidung 192) ============
 * Jede Waffe der Normalgegner hat eine eigene Eigenschaft, die nur wirkt, wenn das passende Stück im Rucksack direkt daneben liegt.
 * Sie läuft über denselben Weg wie die Eigenschaften der alten Waffen (WPROP); Affixe, Güte und Zufallssynergien kommen wie überall aus rollAffixes. */
const wsTreffer=(x,I)=>x.it&&x.it.uid===I.u;
/** [Name, Nachbar, Text, Ereignisse]. Alles einmal je Kampf (K1) oder einmal je Runde (R1), damit nichts sich hochschaukelt. */
const WSYN={
 wurfmesser:['Messergurt','Klinge','jede Runde beim ersten Treffer +1 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&R1(s,'w'))e2x(x.e,1,'phys',n)}})],
 wurfaxt:['Axtpaar','Axt','erster Treffer im Kampf: 35 % Blutend',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2cond(x.e,'bleeding',.35,n)}})],
 wurfspeer:['Speer und Schild','Schild','erster Treffer im Kampf: 3 Schild',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2sh(3,n)}})],
 holzknueppel:['Nagelkeule','Metall','erster Treffer im Kampf: 35 % Blutend',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2cond(x.e,'bleeding',.35,n)}})],
 streitkolben:['Gesegneter Kolben','Heilig','jede Runde beim ersten Treffer +1 Licht',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&R1(s,'w'))e2x(x.e,1,'licht',n)}})],
 hellebarde:['Geschärfter Haken','Werkzeug','erster Treffer im Kampf: 35 % Verlangsamt',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2cond(x.e,'slowed',.35,n)}})],
 zweihaender:['Schwerer Schwung','Rüstung','erster Treffer im Kampf: +1W4 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2x(x.e,dice(1,4),'phys',n)}})],
 lanze:['Eingelegte Lanze','Rüstung','erster Treffer nach einer Bewegung: +1W6 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&c.moved&&K1(s,'w'))e2x(x.e,dice(1,6),'phys',n)}})],
 zweihandaxt:['Blutdurst','Fluch','erster besiegter Gegner: +3 LP',n=>({kill(x,s){if(K1(s,'w'))healHero(3)}})],
 schwerer_knueppel:['Eisenbeschlag','Metall','erster Treffer im Kampf: 35 % Verlangsamt',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2cond(x.e,'slowed',.35,n)}})],
 entersaebel:['Klinge und Pulver','Feuerwaffe','erster Treffer im Kampf: +1W4 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2x(x.e,dice(1,4),'phys',n)}})],
 langspeer:['Geschlossene Reihe','Stange','erster Fehlschlag eines Gegners: 3 Schild',n=>({acMiss(x,s){if(K1(s,'w'))e2sh(3,n)}})],
 pike:['Pikenwall','Stange','erster Treffer gegen einen heranrückenden Gegner: +1W6 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&approached(x.e)&&K1(s,'w'))e2x(x.e,dice(1,6),'phys',n)}})],
 kriegsgabel:['Erntezeit','Werkzeug','erster Treffer im Kampf: 35 % Blutend',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&K1(s,'w'))e2cond(x.e,'bleeding',.35,n)}})],
 rapier:['Fechterpaar','Klinge','nach dem ersten Fehlschlag eines Gegners trifft der nächste Stich mit +2 Schaden',n=>{const merk=(x,s)=>{if(K1(s,'w'))s.b=2};return{acMiss:merk,dodge:merk,hit(x,s,c,I){if(s.b&&wsTreffer(x,I)){const b=s.b;s.b=0;e2x(x.e,b,'phys',n)}}}}],
 saebel:['Reiterhieb','Stoff','jede Runde nach einer Bewegung: erster Treffer +1 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&c.moved&&R1(s,'w'))e2x(x.e,1,'phys',n)}})],
 schlagring:['Versteckte Faust','Stoff','erster Treffer mit Vorteil: +1W4 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&x.adv&&K1(s,'w'))e2x(x.e,dice(1,4),'phys',n)}})],
 buckler:['Schneller Schild','Klinge','erster Fehlschlag eines Gegners: 2 Schild',n=>({acMiss(x,s){if(K1(s,'w'))e2sh(2,n)}})],
 parierdolch:['Linke Hand','Klinge','erster Fehlschlag eines Gegners: +2 RK gegen den nächsten Nahkampfangriff',n=>({acMiss(x,s){if(K1(s,'w')){wmTAC(2,{melee:1});clog(n+': +2 RK gegen den nächsten Nahkampfangriff.')}}})],
 handarmbrust:['Verborgener Bolzen','Stoff','Treffer in der ersten Runde: +1W6 Schaden',n=>({hit(x,s,c,I){if(wsTreffer(x,I)&&c.round===1&&K1(s,'w'))e2x(x.e,dice(1,6),'phys',n)}})]};
/** Liegt neben diesem Stück gerade der Nachbar, den seine Eigenschaft braucht? */
function wsynAktiv(it){const w=WSYN[it?.def];if(!w||!it.placed||it.dur===0)return false;return S.inv.items.some(o=>o!==it&&o.placed&&o.dur!==0&&IT[o.def]?.tags?.includes(w[1])&&npcEquipmentAdjacent(it,o))}
for(const[id,w]of Object.entries(WSYN)){const on=w[3](w[0]),nur=f=>(x,s,c,I)=>{if(wsynAktiv(S.inv.items.find(i=>i.uid===I.u)))f(x,s,c,I)};WPROP[id]=Object.fromEntries(Object.entries(on).map(([ev,f])=>[ev,nur(f)]))}
/** Zeile für die Gegenstandskarte. */
const wsynZeile=it=>{const w=WSYN[it.def];return w?`◈ ${w[0]}, neben ${w[1]}: ${w[2]}${it.placed?wsynAktiv(it)?' (aktiv)':' (inaktiv)':''}`:''};

/* ---- Handel: welcher Laden was führt, ab welcher Stufe des Helden ---- */
const WSHOP={
 waffen:{n:3,w:[['holzknueppel',1],['wurfmesser',1],['wurfaxt',1],['wurfspeer',1],['streitkolben',2],['entersaebel',2],['langspeer',2],['kriegsgabel',2],['schlagring',2],['parierdolch',2],['hellebarde',3],['pike',3],['schwerer_knueppel',3],['handarmbrust',3],['zweihaender',4],['zweihandaxt',4],['rapier',4],['saebel',4],['lanze',5]]},
 ruestung:{n:2,w:[['streitkolben',2],['buckler',4],['langspeer',2],['hellebarde',3],['rapier',4],['saebel',4],['lanze',5]]},
 markt:{n:1,w:[['wurfmesser',1],['holzknueppel',1],['entersaebel',2],['wurfspeer',1]]},
 schwarz:{n:2,w:[['wurfmesser',1],['holzknueppel',1],['schlagring',2],['parierdolch',2],['entersaebel',2],['handarmbrust',3]]},
 natur:{n:1,w:[['wurfspeer',1],['wurfaxt',1],['langspeer',2]]},
 buerger:{n:1,w:[['holzknueppel',1],['wurfmesser',1],['wurfaxt',1],['kriegsgabel',2]]}};
/** Was es nirgends zu kaufen gibt: Zusammengesuchtes und der Trank, dessen Bild und Preis noch offen sind. */
const NICHT_IM_HANDEL=['improvisierte_waffe','krafttrank'];
/** Neue Waffen für ein frisch gefülltes Regal, jede höchstens einmal, mit Güte, Affixen und Synergie wie jede Ware. */
function wshopWare(k){const x=WSHOP[k];if(!x)return[];const L=H()?.level||1,l=x.w.filter(([,ab])=>ab<=L).map(([id])=>id),out=[];while(l.length&&out.length<x.n)out.push(makeItem(l.splice(rnd(l.length),1)[0],Math.random()<.2?1:Math.random()<.05?2:0));return out}
/** Ein Beutestück, das ein Gegner schlicht getragen hat: Seltenheit, Güte, Affixe und Synergie wie bei jeder Beute. Kennung und Haltbarkeit bleiben. */
function wbeute(it){const d=IT[it.def];if(!d||!AFFK.includes(d.k)||d.fixed||d.curse||it.rar||it.aff?.length||it.bonus?.dmg||it.bonus?.ac)return it;const n=makeItem(it.def,rollRar('normal'));return{...n,...Object.fromEntries(['uid','placed','x','y','rot','dur'].filter(k=>it[k]!==undefined).map(k=>[k,it[k]]))}}
