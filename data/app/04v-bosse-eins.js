/* ============ Bosse, Paket 1: gemeinsame Technik, Eisenbart, Kurbelkopf, Gorrak, Stille Klinge ============
 * Entwurf vom Autor freigegeben am 30.12.2026, Regeln in integration/npc-encounter/bosse/PAKET-1.md, Test tests/boss-paket-eins.cjs.
 * Jeder Boss hat drei Abschnitte, und jeder schwere Angriff wird eine Runde vorher angesagt.
 * Der Zustand steht in e.bz und ist reines JSON: p Abschnitt, cd Pausen, droht angesagter Angriff {art,z,r}, aus besonderer Ausgang. */
const BOSSNEU={};
const bossNeu=e=>e?.tier==='boss'&&!e.npcTrug&&BOSSNEU[e.boss]||null;
/* Die Schadenswerte stehen am Gegner selbst, damit die Anzeige „% Treffer“ stimmt. */
const bossZ=e=>{if(!e.bz){const B=bossNeu(e);e.bz={p:1,cd:{},ruf:0};e.dmg=[...(B.dmg||[1,8])];e.db=2+Math.floor(e.L*(B.db||.45));B.start?.(C(),e,e.bz)}return e.bz};
const bossIm=(c,k)=>c?.en?.find(e=>bossNeu(e)&&(!k||e.boss===k)&&npcAktiv(e));
const bossSG=e=>11+Math.floor(e.L/2);
const bossLeute=(c,e)=>c.en.filter(x=>x.bossVon===e.id&&!x.bossDing&&npcAktiv(x));
const bossKreuz=(x,y)=>[[x,y],[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(p=>inG(...p));
const bossIn=(z,x,y)=>z.some(p=>p[0]===x&&p[1]===y);
function bossDroht(c,e,art,z,name,text){bossZ(e).droht={art,z,r:c.round};npcSag(c,e,name,'blocked');clog('⚠ '+text)}
/* Angesagter Flächentreffer: halber Schaden bei gelungener Probe. Rückgabe: Der Held wurde voll getroffen. */
function bossBereich(c,e,z,o){let voll=false;const drin=bossIn(z,...c.g.h);
 if(drin&&rolleWeicht(c,e,o.name));
 else if(drin){const p=npcProbe('GES',bossSG(e)),n=dice(...o.d)+Math.floor(e.L/2)+(o.plus||0),g=hurtHero(p.ok?Math.ceil(n/2):n,o.el,e);gCombat2EnemyHighlight(c,e,g>0?'hit':'blocked','power',o.el,o.name);clog(`${o.name} trifft dich: ${g} ${EL[o.el][0]}-Schaden (${p.t}).`);voll=!p.ok&&g>0&&H().hp>0}else clog(o.leer||`${o.name} geht ins Leere.`);
 for(const a of [...allyAll(c)])if(a.hp>0&&bossIn(z,a.x,a.y))allyHurt(c,a,dice(2,6),o.el,{name:e.name});
 if(o.eigene)for(const s of c.en.filter(x=>x!==e&&npcAktiv(x)&&eCells(x).some(p=>bossIn(z,...p))))hitEnemy(s,dice(2,6)+Math.floor(e.L/2),o.el,{src:o.name});
 return voll}
/* Gefolge ist halb so erfahren wie der Boss und trifft halb so hart (hurtHero): Es soll stören, nicht den Kampf entscheiden. */
function bossRuft(c,e,name,anteil){if(c.en.filter(npcAktiv).length>=5)return null;const f=[];for(let i=0;i<gW();i++)for(let j=0;j<gH();j++)if(gFree(i,j)&&cheb(i,j,...c.g.h)>1)f.push([i,j,gDistP(i,j,e)+Math.random()]);if(!f.length)return null;f.sort((x,y)=>x[2]-y[2]);
 const s=mkEnemy({name,tier:'normal',element:'phys',level:Math.max(1,Math.ceil(e.L/2))});s.max=s.hp=Math.ceil((6+3*e.L)*anteil);[s.x,s.y]=f[0];Object.assign(s,{sz:1,role:null,summon:1,bossVon:e.id});c.en.push(s);gCombat2EnemyHighlight(c,e,'reinforce',null,'phys','Verstärkung',s.name);return s}
function bossSchlag(c,e,o){if(dHero(e)>(o.weit||1))gMoveEnemyToward(e,o.mv??2,o.weit||1);if(dHero(e)>(o.weit||1)){clog(`${e.name} rückt näher.`);return false}return npcSchlag(c,e,o)}
/* Aufgeben, Überreden, Erinnern: jeder Versuch macht den nächsten um zwei leichter. */
function bossRede(k){const c=C(),e=bossIm(c),B=bossNeu(e),q=e&&B.rede?.(c,e,bossZ(e));if(!q)return false;const b=bossZ(e),st=q.st.reduce((a,x)=>H().st[x]>H().st[a]?x:a),p=q.sicher?{ok:true}:npcProbe(st,q.sg-2*(b.worte||0));clog(q.sagt);
 if(p.ok){b.aus=q.aus;e.yielded=1;e.hp=0;delete b.droht;gCombat2EnemyHighlight(c,e,'surrender',null,e.el,'Kapitulation',e.name);clog(q.gut)}else{b.worte=(b.worte||0)+1;clog(`${q.schlecht} (${p.t})`)}return true}
const bossRedeKnopf=c=>{const e=bossIm(c),q=e&&bossNeu(e).rede?.(c,e,bossZ(e));return q?`<button class="bt-item" data-a="bossRede"><span>${q.knopf}</span><span class="bt-cost">${q.sicher||q.st.map(x=>STL[x]).join(' oder ')}</span></button>`:''};
const bossKnoepfe=c=>{const e=bossIm(c);return e?bossRedeKnopf(c)+bossTatKnoepfe(c,e)+(bossNeu(e).knoepfe?.(c,e,bossZ(e))||''):''};
/* ---- Anschlüsse an den Kampf ---- */
function bossRein(c,e,n,el,SR){if(el==='licht')bossLicht(c);return Math.max(1,Math.round(bossNeu(e).rein?.(c,e,bossZ(e),n,el,SR)??n))}
function bossLicht(c){for(const s of c.en)if(s.npcTrug&&s.bossVon&&s.hp>0)s.npcTrug=2}
function bossNeuZug(c,e){const B=bossNeu(e),b=bossZ(e),r=e.hp/e.max,neu=Math.max(b.p,1+B.teile.filter(t=>r<t).length);e.bc=(e.bc||0)+1;
 if(neu>b.p){b.p=neu;if(!B.haelt)delete b.droht;gCombat2EnemyHighlight(c,e,'phase');if(B.wechsel?.(c,e,b))return true}
 if(b.stockt===c.round&&npcAktiv(e)){clog(B.stockt);if(b.droht)b.droht.r=c.round;return true}
 const d=b.droht;if(d){delete b.droht;if(d.r===c.round-1){B.loest(c,e,b,d);return true}clog(`${e.name} verliert den Faden. Der angesagte Angriff verpufft.`)}
 B.zug(c,e,b);return true}
/* Vor jeder Prüfung auf das Kampfende: Wechsel, die sofort passieren, und Gefolge ohne Anführer gibt auf. */
function bossProbe(c){eliteProbe(c);for(const e of [...c.en]){const B=bossNeu(e);if(!B)continue;B.probe?.(c,e,bossZ(e));if(npcAktiv(e))continue;let k=0;for(const s of c.en)if(s.bossVon===e.id&&npcAktiv(s)){s.hp=0;s.fled=1;if(!s.npcTrug&&!s.bossDing)k++}if(k)clog(B.gefolge||'Ohne Anführer gibt das Gefolge auf und läuft davon.')}}
const bossFeld=(c,x,y)=>c.en.some(e=>bossNeu(e)&&npcAktiv(e)&&e.bz?.droht&&bossIn(e.bz.droht.z,x,y));
const bossHerr=e=>(e.npcTrug||e.bossSchemen)&&e.bossVon?C().en.find(x=>x.id===e.bossVon):e;
function bossChips(q){const e=bossHerr(q),B=bossNeu(e);if(!B)return'';const b=bossZ(e);return[B.namen[b.p],...(B.chips?.(C(),e,b,q)||[])].filter(Boolean).map(x=>`<span class="chip">${esc(x)}</span>`).join('')+(q!==e&&q.npcEntlarvt?'<span class="chip">nur ein Trugbild</span>':'')}
function bossAbsicht(q){const e=bossHerr(q),B=bossNeu(e);if(!B)return'';const t=B.absicht?.(C(),e,bossZ(e));return t?`<span class="chip" title="Absicht">⚠ ${esc(t)}</span>`:''}
/* Was am Boden steht und kein Angriff ist: Schalter, Seile, Rinnen. */
const bossSchalter=(c,x,y)=>{for(const e of c.en)if(bossNeu(e)&&npcAktiv(e)){const s=e.bz?.schalter?.find(s=>s.x===x&&s.y===y);if(s)return{e,s}}return null};
function bossBodenZeichen(c,x,y){const q=bossSchalter(c,x,y);return q?`<span class="boss-schalter${q.s.aus?' aus':''}" title="${esc(q.s.n)}" aria-label="${esc(q.s.n+(q.s.aus?', erledigt':''))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15"/><path d="${q.s.aus?'M12 20h16':'M20 9v13M20 28v1'}"/></svg></span>`:''}
/* Freie Randfelder, möglichst weit auseinander und nicht dort, wo der Held oder der Boss gerade steht. */
function bossRandplaetze(c,e,n){const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if((!x||!y||x===gW()-1||y===gH()-1)&&gFree(x,y))f.push([x,y]);const o=[];while(o.length<n&&f.length){f.sort((a,b)=>{const w=p=>Math.min(9,...o.map(q=>cheb(...q,...p)))*10+Math.min(3,cheb(...p,...c.g.h));return w(b)-w(a)});o.push(f.shift())}return o}
function bossSchalten(){const c=C(),q=bossSchalter(c,...c.g.h);if(!q||q.s.aus||q.s.fest)return false;const b=bossZ(q.e),B=bossNeu(q.e);if(B.schaltbar&&!B.schaltbar(c,q.e,b))return false;if(B.schalte){B.schalte(c,q.e,b,q.s);return true}const st=B.schalterSt.reduce((a,x)=>H().st[x]>H().st[a]?x:a),p=npcProbe(st,bossSG(q.e)-1-(B.schalterHilfe||0)-2*(q.s.v||0));
 if(p.ok){q.s.aus=1;clog(`${q.s.n}: geschafft (${p.t}).`);if(B.stockt)b.stockt=c.round;B.geschaltet(c,q.e,b,q.s)}else{q.s.v=(q.s.v||0)+1;clog(`${q.s.n}: Es klemmt noch (${p.t}).`)}return true}
const bossSchalterKnopf=c=>{const q=bossSchalter(c,...c.g.h);if(!q||q.s.aus||q.s.fest)return'';const B=bossNeu(q.e),zu=B.schaltbar&&!B.schaltbar(c,q.e,bossZ(q.e));return`<button class="bt-item" data-a="bossSchalten" ${zu?'disabled':''}><span>${esc(q.s.tun)}</span><span class="bt-cost">${zu?esc(B.gesperrt):B.schalte?'eine Runde':B.schalterSt.map(x=>STL[x]).join(' oder ')}</span></button>`};
/* Besonderer Ausgang für Chronik, Ereignis und Spielleiter. */
const bossAus=c=>{for(const e of c?.en||[]){const B=bossNeu(e),q=e.bz?.aus&&B?.ausgaenge?.[e.bz.aus];if(q)return{e,k:e.bz.aus,...q}}return null};

/* ============ Käpt’n Eisenbart Vorn: Mannschaft, Gewitter, Sturmflagge ============ */
BOSSNEU.pirat={teile:[.65,.3],db:.35,mensch:1,namen:['','Die Mannschaft','Das Gewitter','Die Sturmflagge'],gefolge:'Ohne ihren Käpt’n springen die Piraten über Bord.',
 wechsel:(c,e,b)=>{clog(b.p===2?'Eisenbart reißt den Säbel hoch. Über ihm zieht sich der Himmel zu, und der Wind riecht nach Metall.':'Blitze laufen durch seinen Bart. „Dann nehme ich dich mit!“ Er ist angeschlagen. Vielleicht gibt er auf, wenn du ihn dazu bringst.');return false},
 zug:(c,e,b)=>{
  if(b.atem===c.round){clog(`${e.name} ringt nach Luft.`);return}
  if(b.p===1&&b.ruf<3&&bossLeute(c,e).length<2&&!(b.cd.ruf>c.round)&&bossRuft(c,e,'Enterpirat',.3)){b.ruf++;b.cd.ruf=c.round+3;clog('„Alle Mann an Deck!“ Ein Enterpirat schwingt sich heran.');return}
  if(b.p===2&&!(b.cd.wetter>c.round)&&npcRuhig(c)){b.cd.wetter=c.round+3;const z=[[...c.g.h]],f=gNb(...c.g.h);while(z.length<3&&f.length)z.push(f.splice(rnd(f.length),1)[0]);bossDroht(c,e,'blitz',z,'Gewitter','Eisenbart ruft das Gewitter. Drei Felder knistern, gleich schlägt es dort ein!');if(dHero(e)>1)return}
  if(b.p===3&&!(b.cd.sprung>c.round)&&npcRuhig(c)){b.cd.sprung=c.round+4;bossDroht(c,e,'sprung',bossKreuz(...c.g.h),'Donnersprung','Eisenbart geht in die Knie, Blitze sammeln sich in seinen Stiefeln. Gleich springt er auf die leuchtenden Felder!');b.ziel=[...c.g.h];return}
  bossSchlag(c,e,{name:'Entersäbel',el:'phys',plus:b.p===1&&bossLeute(c,e).some(s=>gDistP(s.x,s.y,e)<=1)?[1,4]:null})},
 loest:(c,e,b,d)=>{
  if(d.art==='blitz'){const nass=gTer(...c.g.h)==='wasser';if(bossBereich(c,e,d.z,{name:'Blitzschlag',el:'blitz',d:[2,8],eigene:1,leer:'Die Blitze schlagen neben dir ein.'})&&nass)npcZustand(e,'stunned',1);return}
  const [x,y]=b.ziel||c.g.h,f=[[x,y],...gNb(x,y)].filter(p=>gFree(...p,e));if(f.length&&!e.scRooted&&!e.heldBy)[e.x,e.y]=f[0];
  bossBereich(c,e,d.z,{name:'Donnersprung',el:'blitz',d:[3,8],eigene:1,leer:'Der Donnersprung zerschlägt nur die Planken.'});b.atem=c.round+1;clog('Danach ist er außer Atem. Jetzt!')},
 rein:(c,e,b,n)=>b.atem>=c.round?n*1.5:n,
 absicht:(c,e,b)=>b.droht?.art==='blitz'?'gleich schlagen Blitze ein':b.droht?'springt gleich':b.atem===c.round?'ringt nach Luft':'',
 chips:(c,e,b)=>[b.atem>=c.round?'außer Atem: mehr Schaden':'',b.p===1&&bossLeute(c,e).some(s=>gDistP(s.x,s.y,e)<=1)?'stärker neben seinem Mann':''],
 rede:(c,e,b)=>b.p===3&&dHero(e)<=4?{knopf:'Zur Aufgabe auffordern',st:['CHA','STR'],sg:15+Math.floor(e.L/4)-(b.atem>=c.round?3:0),sagt:'Du rufst: „Es ist vorbei, Käpt’n. Leg den Säbel nieder!“',gut:'Eisenbart sieht auf sein zerschossenes Deck, dann auf dich. Der Säbel fällt auf die Planken. „Eine gute Jagd“, brummt er.',schlecht:'Eisenbart lacht dir ins Gesicht.',aus:'festgenommen'}:null,
 ausgaenge:{festgenommen:{log:'Eisenbart hat sich ergeben.',dm:'Käpt’n Eisenbart Vorn hat den Säbel niedergelegt und sich ergeben. Er lebt und wird festgenommen; seine Mannschaft ist geflohen.'}}};

/* ============ Professor Kurbelkopf im Hextech-Mech: Panzer, Überdruck, der Professor ============ */
const mechAn=(b,k)=>!b.schalter?.some(s=>s.k===k&&s.aus);
function mechAusstieg(c,e,b,text){b.prof=1;b.p=3;delete b.droht;delete b.druck;delete b.schalter;e.name='Professor Ignaz Kurbelkopf';e.sz=1;e.mensch=1;e.max=Math.ceil(e.max*.2);e.hp=e.max;e.shield=0;e.construct=false;e.ac-=2;b.benommen=c.round;gCombat2EnemyHighlight(c,e,'eject','power',e.el,'Mech-Ausstieg',e.name);clog(text)}
BOSSNEU.mech={schalterHilfe:5,stockt:'Der Mech ruckt und bleibt für einen Augenblick stehen.',teile:[.5,-1],dmg:[1,10],db:.75,namen:['','Der Panzer','Überdruck','Der Professor'],schalterSt:['INT','GES'],
 start:(c,e,b)=>{const p=bossRandplaetze(c,e,3);b.schalter=[['beine','Hebel','Hebel umlegen'],['kanone','Druckventil','Druckventil öffnen'],['panzer','Stromkreis','Stromkreis trennen']].slice(0,p.length).map(([k,n,tun],i)=>({k,n,tun,x:p[i][0],y:p[i][1]}))},
 wechsel:(c,e,b)=>{if(!mechAn(b,'kanone'))return false;b.druck=3;clog('⚠ Zeiger schlagen in den roten Bereich, Nieten springen aus dem Kessel. In drei Runden fliegt der Mech in die Luft! Öffne das Druckventil oder geh weit weg.');return false},
 zug:(c,e,b)=>{
  if(b.prof){if(b.benommen===c.round)return;if(dHero(e)>1&&npcRuhig(c)){npcSchlag(c,e,{name:'Hextech-Pistole',fern:1,dice:[1,8],el:'blitz'});return}npcSchlag(c,e,{name:'Schraubenschlüssel',dice:[1,6],el:'phys'});return}
  if(b.druck){b.druck--;if(b.druck<=0){const z=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gDistP(x,y,e)<=2)z.push([x,y]);bossBereich(c,e,z,{name:'Kesselexplosion',el:'feuer',d:[4,8],eigene:1,leer:'Der Kessel explodiert, aber du stehst weit genug weg.'});if(H().hp>0)mechAusstieg(c,e,b,'Aus dem Rauch taumelt der Professor, die Brille schief, die Pistole in der Hand.');return}clog(`Der Kessel pfeift. Noch ${b.druck} ${b.druck===1?'Runde':'Runden'}!`)}
  if(mechAn(b,'kanone')&&!(b.cd.kanone>c.round)&&npcRuhig(c)&&c.round>1){b.cd.kanone=c.round+3;const[hx,hy]=c.g.h,quer=Math.random()<.5,z=[];for(let i=0;i<(quer?gW():gH());i++)z.push(quer?[i,hy]:[hx,i]);bossDroht(c,e,'kanone',z,'Kanone','Die Kanone schwenkt und rastet ein. Gleich fegt sie die ganze leuchtende Reihe leer!');return}
  const lahm=!mechAn(b,'beine');if(lahm&&dHero(e)>1){clog('Die Beine des Mechs sind blockiert. Er kommt nicht vom Fleck.');return}bossSchlag(c,e,{name:lahm?'Hieb im Stehen':'Stampfer',mv:1,el:'phys',mul:lahm?.5:1})},
 loest:(c,e,b,d)=>{if(!mechAn(b,'kanone')){clog('Die Kanone zischt nur noch.');return}bossBereich(c,e,d.z,{name:'Kanonensalve',el:'feuer',d:[2,10],eigene:1,leer:'Die Salve reißt die leere Reihe auf.'});if(b.druck)b.druck=Math.max(1,b.druck-1)},haelt:1,
 geschaltet:(c,e,b,s)=>{if(s.k==='beine')clog('Die Beine rasten ein. Der Mech steht fest.');if(s.k==='kanone'){delete b.druck;if(b.droht)delete b.droht;clog('Dampf schießt aus dem Ventil. Die Kanone verstummt, und der Kessel beruhigt sich.')}if(s.k==='panzer')clog('Das Leuchten auf den Platten erlischt. Die Platten klaffen auf, jeder Treffer geht jetzt tief.')},
 rein:(c,e,b,n,el)=>b.prof||b.schalter===undefined?n:!mechAn(b,'panzer')?n*1.25:!el||el==='phys'?n*.7:n,
 probe:(c,e,b)=>{if(!b.prof&&!e.fled&&!e.yielded&&e.hp<=e.max*.25)mechAusstieg(c,e,b,'Die Kuppel zerspringt, der Mech sackt in sich zusammen. Fluchend springt der Professor heraus und zieht eine Hextech-Pistole.')},
 absicht:(c,e,b)=>b.droht?'schießt gleich in die Reihe':b.druck?`fliegt in ${b.druck} ${b.druck===1?'Runde':'Runden'} in die Luft`:'',
 chips:(c,e,b)=>b.prof?[]:[mechAn(b,'panzer')?'Panzer an':'Panzer offen: mehr Schaden',mechAn(b,'kanone')?'':'Kanone aus',mechAn(b,'beine')?'':'steht fest'],
 knoepfe:c=>bossSchalterKnopf(c),
 rede:(c,e,b)=>(b.prof||b.p>1)&&dHero(e)<=4?{knopf:'Kurbelkopf überreden',st:['CHA','INT'],sg:16+Math.floor(e.L/4)-(b.prof?2:0)-(b.schalter||[]).filter(s=>s.aus).length,sagt:'Du rufst: „Professor! Ihre Erfindung ist großartig. Aber nicht so!“',gut:'Kurbelkopf nimmt die Hand vom Hebel. Seine Augen sind feucht. „Großartig … haben Sie das wirklich gesagt?“ Der Kessel wird leise.',schlecht:'„Das haben die von der Gilde auch gesagt!“, kreischt er.',aus:'ueberredet'}:null,
 ausgaenge:{ueberredet:{log:'Professor Kurbelkopf hat aufgegeben.',dm:'Der Held hat Professor Kurbelkopf überredet. Er hat aufgegeben und lebt; niemand muss mehr kämpfen.'}}};

/* ============ Kriegshäuptling Gorrak Schädelspalter: Wut, Kriegshorn, Blutrausch ============ */
const gorrakFest=e=>e.cond?.slowed>0||e.scRooted||e.heldBy;
BOSSNEU.orc={teile:[.65,.3],db:.2,namen:['','Die Wut','Das Kriegshorn','Der Blutrausch'],gefolge:'Als Gorrak fällt, bricht der Kampfruf der Orks ab. Sie weichen zurück.',
 wechsel:(c,e,b)=>{if(b.p===3){clog('Gorrak leckt sich das Blut von den Lippen. Jede Wunde, die er schlägt, schließt jetzt eine eigene. Lass dich nicht treffen!');return false}
  if(b.duell){clog('Die Orks brüllen seinen Namen, aber keiner rührt sich. Es ist ein Zweikampf.');return false}
  let k=0;for(let i=0;i<2;i++)if(bossRuft(c,e,'Ork-Krieger',.3))k++;if(k)clog('Gorrak stößt ins Kriegshorn. Orks brechen durch die Reihen und stellen sich Schulter an Schulter neben ihn.');return!!k},
 zug:(c,e,b)=>{
  if(b.offen===c.round){clog('Gorrak zerrt an seiner Axt. Sie steckt fest.');return}
  if(gorrakFest(e)){if(b.wut)clog('Er kommt nicht vom Fleck. Seine Wut wächst nicht weiter.')}else b.wut=Math.min(5,(b.wut||0)+1);
  if(!(b.cd.axt>c.round)&&dHero(e)<=2&&npcRuhig(c)&&c.round>1){b.cd.axt=c.round+4;bossDroht(c,e,'axt',bossKreuz(...c.g.h),'Schädelspalter','Gorrak hebt die Axt weit über den Kopf. Runter von den leuchtenden Feldern!');return}
  const schulter=bossLeute(c,e).some(s=>gDistP(s.x,s.y,e)<=1),lp=H().hp;bossSchlag(c,e,{name:'Axthieb',el:'phys',mul:(b.duell?1.2:1)*(1+(b.wut||0)*.05),plus:schulter?[1,4]:null});bossTrinkt(c,e,b,lp-H().hp)},
 loest:(c,e,b,d)=>{const lp=H().hp;if(bossIn(d.z,...c.g.h)){bossBereich(c,e,d.z,{name:'Schädelspalter',el:'phys',d:[3,8],plus:b.wut||0});bossTrinkt(c,e,b,lp-H().hp)}else{bossBereich(c,e,d.z,{name:'Schädelspalter',el:'phys',d:[3,8],leer:'Die Axt fährt tief in den Boden und steckt fest. Seine Wut verraucht. Jetzt!'});b.wut=0;b.offen=c.round+1}},
 rein:(c,e,b,n)=>b.offen>=c.round?n*1.4:n,
 absicht:(c,e,b)=>b.droht?'spaltet gleich zu':b.offen===c.round?'Axt steckt fest':'',
 chips:(c,e,b)=>[b.wut?'Wut '+b.wut:'',b.offen>=c.round?'offen: mehr Schaden':'',b.duell?'Zweikampf':'',bossLeute(c,e).some(s=>gDistP(s.x,s.y,e)<=1)?'Schulter an Schulter':''],
 knoepfe:(c,e,b)=>c.round<=2&&!b.duell&&b.p===1?'<button class="bt-item" data-a="bossZweikampf"><span>Zum Zweikampf fordern</span><span class="bt-cost">kein Horn, aber härtere Hiebe</span></button>':''};
function bossTrinkt(c,e,b,g){if(b.p!==3||!(g>0)||e.hp<=0)return;const n=Math.min(e.max-e.hp,Math.ceil(g/2));if(n<=0)return;e.hp+=n;gCombat2EnemyHighlight(c,e,'heal','power','blut','Blutrausch',e.name);clog(`Blutrausch: ${e.name} heilt sich um ${n} LP.`)}
function bossZweikampf(){const c=C(),e=bossIm(c,'orc');if(!e||bossZ(e).duell||c.round>2)return false;bossZ(e).duell=1;clog('Du trittst vor und nennst deinen Namen. Gorrak grinst und winkt seine Krieger zurück. „Nur du und ich.“');return true}

/* ============ Meister der Stillen Klinge: Schatten, Trugbilder, Todesstoß ============ */
function klingeBilder(c,e,n){const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y,e)){const d=cheb(x,y,...c.g.h);if(d>=1&&d<=3)f.push([x,y])}let k=0;const nimm=()=>f.splice(rnd(f.length),1)[0];if(f.length&&!e.scRooted&&!e.heldBy)[e.x,e.y]=nimm();
 for(let i=0;i<n&&f.length&&c.en.filter(npcAktiv).length<6;i++){const s=mkEnemy({name:e.name,tier:'boss',element:e.el,level:e.L}),p=nimm();Object.assign(s,{x:p[0],y:p[1],sz:1,mensch:1,hp:e.hp,max:e.max,ac:e.ac,atk:e.atk,dmg:[...e.dmg],db:e.db,boss:null,sig:null,role:null,summon:1,npcHerr:e.id,bossVon:e.id,npcTrug:1,npcSeit:c.round,npcAbgang:'löst sich auf'});const b=foeImg(e);if(b)s.bossBild=b;c.en.push(s);k++}
 for(let i=c.en.length-1;i>0;i--){const j=rnd(i+1);[c.en[i],c.en[j]]=[c.en[j],c.en[i]]}
 /* Der Zielring darf die echte Gestalt nicht verraten. */
 if(k){const alle=[e,...klingeBildVon(c,e)];if(alle.some(x=>x.id===c.target))c.target=pick(alle).id}return k}
const klingeBildVon=(c,e)=>c.en.filter(x=>x.npcTrug&&x.bossVon===e.id&&x.hp>0);
const klingeWeg=(c,e)=>{for(const s of klingeBildVon(c,e)){s.hp=0;s.fled=1}};
const klingeKesh=e=>/kesh/i.test(e.name);
BOSSNEU.klinge={teile:[.65,.3],mensch:1,dmg:[1,6],db:.4,namen:['','Der Schatten','Die Trugbilder','Der Todesstoß'],
 wechsel:(c,e,b)=>{klingeWeg(c,e);delete b.schatten;clog(b.p===2?'„Gut. Dann sieh genau hin.“ Die Gestalt zerfließt und steht plötzlich mehrfach vor dir.':'Die Klinge atmet schwer. Alle Schatten im Raum ziehen sich in eine einzige Schneide zusammen.');return false},
 zug:(c,e,b)=>{
  if(b.p===1&&b.schatten){const s=b.schatten;delete b.schatten;const frei=e.hp<=s.lp-e.max*.06||b.gesehen===c.round;klingeWeg(c,e);
   if(frei){clog(`${e.name} steht wieder offen vor dir. Der Schattenstich ist vereitelt.`);bossSchlag(c,e,{name:'Dolch',el:'phys'});return}
   if(dHero(e)>1)gMoveEnemyToward(e,2,1);if(dHero(e)>1){clog('Der Stich aus dem Schatten verfehlt dich um Haaresbreite.');return}if(rolleWeicht(c,e,'Schattenstich'))return;
   const p=npcProbe('WEI',bossSG(e)),n=dice(2,8)+e.db,g=hurtHero(p.ok?Math.ceil(n/2):n,'schatten',e);gCombat2EnemyHighlight(c,e,g>0?'hit':'blocked','power','schatten','Schattenstich');clog(`Schattenstich: ${g} Schatten-Schaden (${p.t}).`);return}
  if(b.p===1&&!(b.cd.schatten>c.round)&&npcRuhig(c)){b.cd.schatten=c.round+3;if(klingeBilder(c,e,1)){b.schatten={r:c.round,lp:e.hp};npcSag(c,e,'Schattenschritt','blocked');clog('⚠ Die Gestalt verschwindet. Zwei Schatten bleiben zurück, aus einem kommt gleich der Stich. Licht zeigt den richtigen, ein kräftiger Treffer verrät ihn.');return}}
  if(b.p===2&&!(b.cd.bilder>c.round)&&!klingeBildVon(c,e).length&&klingeBilder(c,e,2)){b.cd.bilder=c.round+4;npcSag(c,e,'Trugbilder','blocked');clog('⚠ Drei Klingen, nur eine ist echt. Flächenangriffe und Licht lassen die Bilder platzen.');return}
  if(b.p===3&&!b.stoss&&!(b.cd.stoss>c.round)&&npcRuhig(c)){b.stoss={r:c.round,lp:e.hp};npcSag(c,e,'Todesstoß','blocked');clog(`⚠ Die Klinge sammelt sich zum Todesstoß. Zwei Runden bleiben dir. Füge ihr ${Math.ceil(e.max*KLINGE_BRUCH)} Schaden zu, dann bricht sie ab!`);return}
  if(b.stoss){const s=b.stoss;if(e.hp<=s.lp-e.max*KLINGE_BRUCH){delete b.stoss;b.cd.stoss=c.round+3;b.offen=c.round+1;clog('Deine Treffer reißen sie aus der Sammlung. Der Todesstoß zerfällt, und sie taumelt.');return}
   if(c.round-s.r<2){clog(`${e.name} rührt sich nicht. Nächste Runde fällt der Todesstoß!`);return}delete b.stoss;b.cd.stoss=c.round+3;if(rolleWeicht(c,e,'Todesstoß'))return;const p=npcProbe('GES',bossSG(e)+1),n=dice(5,8)+e.L,g=hurtHero(p.ok?Math.ceil(n/2):n,'schatten',e);gCombat2EnemyHighlight(c,e,g>0?'critical':'blocked','power','schatten','Todesstoß');clog(`Todesstoß: ${g} Schatten-Schaden (${p.t}).`);return}
  if(b.offen===c.round)return;const vor=H().hp;bossSchlag(c,e,{name:b.p===2?'Vergiftete Klinge':'Dolch',el:'phys'});if(b.p===2&&H().hp>0&&H().hp<vor&&!(H().hc?.poisoned>0))npcZustand(e,'poisoned',2)},
 loest:()=>{},
 rein:(c,e,b,n,el)=>{if(el==='licht')b.gesehen=c.round;return b.offen>=c.round?n*1.25:n},
 absicht:(c,e,b)=>b.schatten?'gleich kommt ein Stich aus dem Schatten':b.stoss?`Todesstoß ${c.round-b.stoss.r>=2?'gleich':'in zwei Runden'}`:'',
 chips:(c,e,b)=>[b.stoss?`noch ${Math.max(0,Math.ceil(e.hp-(b.stoss.lp-e.max*KLINGE_BRUCH)))} Schaden zum Abbrechen`:'',b.offen>=c.round?'offen: mehr Schaden':''],
 probe:(c,e,b)=>{if(e.hp<=0&&!e.fled&&!e.yielded&&/sorrow/i.test(e.name)){e.yielded=1;clog('Meisterin Sorrow sinkt auf ein Knie und lässt die Klinge los. Sie lebt.')}},
 rede:(c,e,b)=>b.p>1&&klingeKesh(e)&&H().origin==='gosse'&&S.flags.kesh!=='verraten'?{knopf:'Kesh an früher erinnern',st:['CHA','WEI'],sg:16+Math.floor(e.L/4)-(b.p===3?1:0),sagt:'Du sagst: „Weißt du noch, Kesh? Ein Brot, eine Decke, zwei Kinder.“',gut:'Die Schatten fallen von ihm ab. Kesh sieht auf den Dolch in seiner Hand, als gehöre er jemand anderem, und lässt ihn fallen.',schlecht:'Seine Hand zittert, nur einen Herzschlag lang. „Der Junge ist tot.“',aus:'erinnert'}:null,
 ausgaenge:{erinnert:{log:'Kesh hat den Dolch fallen lassen.',dm:'Der Held hat Kesh Rabenfeder an die gemeinsame Zeit in der Gosse erinnert, an geteiltes Brot und geteilte Decken. Kesh hat den Dolch fallen lassen und aufgegeben. Er lebt; was nun mit ihm geschieht, ist offen.'}}};
const KLINGE_BRUCH=.12;
