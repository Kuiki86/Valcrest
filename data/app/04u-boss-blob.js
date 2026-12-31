/* ============ Boss: Der Blob ============
 * Entwurf vom Autor freigegeben am 30.12.2026, Regeln in integration/npc-encounter/bosse/BLOB.md, Test tests/boss-blob.cjs.
 * Drei Phasen, jede mit einer Antwort: Schleim (weglocken oder verbrennen), Brocken (abfangen), Verschlingen (ausweichen, befreien, von innen kämpfen).
 * Der Zustand steht in e.blob und c.blobDrin und ist reines JSON. Schleimfelder liegen wie alle Bodenfelder in c.npcBoden (art: schleim). */
const BLOB={phase2:.65,phase3:.3,spuckAlle:3,schleim:4,wellen:2,reif:.2};
const istBlob=e=>e?.boss==='blob'&&e.tier==='boss';
/* Die Schadenswerte stehen am Gegner selbst, damit die Anzeige „% Treffer“ stimmt. */
const blobStand=e=>{if(!e.blob){e.blob={p:1,cd:{},wellen:0,ruf:0};e.dmg=[1,8];e.db=2+Math.floor(e.L*.45)}return e.blob};
const blobIm=c=>c?.en?.find(e=>istBlob(e)&&e.hp>0);
const blobTeile=(c,e)=>c.en.filter(x=>x.blobTeil===e.id&&x.hp>0);
const blobSchleimZahl=(c,e)=>eCells(e).filter(([x,y])=>npcFelder(c,'schleim').some(q=>q.x===x&&q.y===y)).length;
/* Er heilt sich nur, wenn er fast ganz auf Schleim sitzt: Wer ihn einen Schritt weit lockt, verhindert das. */
const blobSatt=(c,e)=>blobSchleimZahl(c,e)>=Math.ceil(eCells(e).length*.75);
const blobKreuz=(q,x,y)=>Math.abs(q.x-x)+Math.abs(q.y-y)<=1;
const blobSG=e=>11+Math.floor(e.L/2);
function blobSchleimLege(c,e,zellen){npcFeldLege(c,e,'schleim',zellen.filter(([x,y])=>inG(x,y)&&!['deckung','fass'].includes(gTer(x,y))),BLOB.schleim)}
/* Treffer auf den Blob: Feuer verödet, Frost lässt ihn erstarren, Waffen versinken halb in der Masse. Wer in ihm steckt, trifft doppelt. */
function blobRein(c,e,n,el,SR){const b=blobStand(e);
 if(el==='feuer'){b.feuer=c.round;const alt=npcFelder(c,'schleim').length;if(alt){c.npcBoden=c.npcBoden.filter(q=>q.art!=='schleim'||gDistP(q.x,q.y,e)>1);if(npcFelder(c,'schleim').length<alt)clog('Der Schleim um ihn verkohlt.')}}
 if(el==='frost'&&!(b.frost>=c.round)){b.frost=c.round+1;clog('Der Schleim gefriert an den Rändern. Jetzt treffen Waffen härter!')}
 if(!el||el==='phys')n=Math.max(1,Math.round(n*(b.frost>=c.round?1.25:.9)));
 if(c.blobDrin?.id===e.id&&SR?.manual)n*=2;return n}
function blobTeilKommt(c,e){let k=0;for(let i=0;i<2;i++){const f=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y))f.push([x,y,gDistP(x,y,e)+Math.random()*.5]);if(!f.length||c.en.filter(npcAktiv).length>=6)break;f.sort((a,b)=>b[2]-a[2]);const s=mkEnemy({name:'Schleimbrocken',tier:'normal',element:'natur',level:Math.max(1,e.L-2)}),hp=3+Math.floor(e.L/2);
  Object.assign(s,{x:f[0][0],y:f[0][1],sz:1,hp,max:hp,role:null,boss:null,summon:1,blobTeil:e.id,npcBildPfad:'080/saeureschleim_m1.webp'});c.en.push(s);k++}return k}
/* Ein Brocken greift nicht an, er will nur zurück. */
function blobTeilZug(c,s){const e=c.en.find(x=>x.id===s.blobTeil);if(!e||e.hp<=0){s.hp=0;s.fled=1;return true}if(s.scRooted||s.heldBy)return true;const m=eCells(e).reduce((a,p)=>[a[0]+p[0]/eCells(e).length,a[1]+p[1]/eCells(e).length],[0,0]),wert=(x,y)=>gDistP(x,y,e)*10+Math.hypot(x-m[0],y-m[1]);
 if(gDistP(s.x,s.y,e)>1){const p=gNb(s.x,s.y).filter(q=>gFree(...q)&&wert(...q)<wert(s.x,s.y)).sort((a,b)=>wert(...a)-wert(...b))[0];if(p){[s.x,s.y]=p;clog(`${s.name} kriecht auf den Blob zu.`)}else clog(`${s.name} findet keinen Weg.`);return true}
 const n=Math.min(e.max-e.hp,s.hp);s.hp=0;s.fled=1;e.hp+=n;gCombat2EnemyHighlight(c,e,'heal','power',e.el,'Schleim kehrt zurück',e.name);clog(`Ein Brocken verschmilzt wieder mit dem Blob: +${n} LP.`);return true}
function blobSchlag(c,e){const b=blobStand(e);if(dHero(e)>1)gMoveEnemyToward(e,1,1);if(dHero(e)>1){clog(`${e.name} wälzt sich näher.`);return}const zahm=b.zoegert===c.round;npcSchlag(c,e,{name:zahm?'Zögernder Hieb':'Scheinarm',el:'natur',mul:zahm?.5:1})}
function blobSpuckt(c,e,q){const b=blobStand(e);b.cd.spuck=c.round+BLOB.spuckAlle;const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(blobKreuz(q,x,y))l.push([x,y]);const auf=(x,y)=>blobKreuz(q,x,y);
 if(auf(...c.g.h)){const p=npcProbe('GES',blobSG(e)),n=dice(2,8)+Math.floor(e.L/2),g=hurtHero(p.ok?Math.ceil(n/2):n,'natur',e);gCombat2EnemyHighlight(c,e,g>0?'corrode':'blocked','power','natur','Säureschwall');clog(`Der Säureschwall trifft dich: ${g} Natur-Schaden (${p.t}).`);if(g>0&&!p.ok&&(c.acid||0)<2&&H().hp>0){c.acid=(c.acid||0)+1;c.heroCorr={level:c.acid,remaining:3};clog(`☣ Die Säure zerfrisst deine Rüstung: RK −${c.acid}.`)}}else clog('Der Säureschwall klatscht auf leeren Boden.');
 for(const a of [...allyAll(c)])if(a.hp>0&&auf(a.x,a.y))allyHurt(c,a,dice(2,6),'natur',{name:e.name});blobSchleimLege(c,e,l.filter(([x,y])=>!(x===c.g.h[0]&&y===c.g.h[1])))}
/* ---- Verschlingen ---- */
function blobFreilassen(c,text){if(!c.blobDrin)return;delete c.blobDrin;delete c.scRooted;if(text)clog(text)}
function blobSchluckt(c,e){const b=blobStand(e);b.cd.schlund=c.round+4;if(dHero(e)>1){clog(`${e.name} schnappt ins Leere.`);return}if(rolleWeicht(c,e,'Verschlingen'))return;const p=npcProbe('GES',blobSG(e)-1);if(p.ok){clog(`Du reißt dich los, bevor sich die Masse schließt (${p.t}).`);return}
 c.blobDrin={id:e.id,r:c.round,lp:e.hp};c.scRooted=99;gCombat2EnemyHighlight(c,e,'critical','power','natur','Verschlingen');clog(`Der Blob schließt sich über dir (${p.t}). Drinnen brennt die Säure, aber von innen triffst du doppelt so hart!`)}
function blobVerdaut(c,e){const q=c.blobDrin;if(e.hp<=q.lp-e.max*BLOB.reif){blobFreilassen(c,'Der Blob krampft und speit dich aus.');return false}const g=hurtHero(dice(1,8)+Math.floor(e.L/2),'natur',e);clog(`Die Säure frisst an dir: ${g} Natur-Schaden.`);if(H().hp>0&&c.round-q.r>=3)blobFreilassen(c,'Der Blob würgt dich wieder heraus.');return true}
function blobBefreien(){const c=C(),e=blobIm(c);if(!e||!c.blobDrin)return false;const k=H().st.GES>H().st.STR?'GES':'STR',p=npcProbe(k,blobSG(e)-1);if(p.ok)blobFreilassen(c,`Du stößt dich durch die Masse ins Freie (${p.t}).`);else clog(`Deine Hände gleiten ab (${p.t}).`);return true}
/* ---- Erlösung ---- In der letzten Phase kann der Held Wim beim Namen rufen. Jeder Versuch macht den nächsten leichter. */
const blobRufbar=c=>{const e=blobIm(c);return e&&blobStand(e).p===3&&(c.blobDrin||dHero(e)<=3)?e:null};
function blobRuf(){const c=C(),e=blobRufbar(c);if(!e)return false;const b=blobStand(e),k=H().st.CHA>H().st.WEI?'CHA':'WEI',p=npcProbe(k,14+Math.floor(e.L/4)-2*b.ruf-(c.blobDrin?2:0));clog('Du rufst: „Wim!“');
 if(p.ok||e.hp<=e.max*.1){b.erloest=1;blobFreilassen(c);e.hp=0;for(const s of blobTeile(c,e)){s.hp=0;s.fled=1}clog('Die Augen des Mannes gehen auf. Der Schleim rinnt von ihm ab wie Wasser, und der alte Wim sinkt auf den Stein. Er atmet noch einmal ruhig aus, dann ist er frei. Etwas Kleines, Grünes löst sich von ihm und gleitet still in den Kanal zurück.')}
 else{b.ruf++;b.zoegert=c.round;clog(`Für einen Augenblick sehen dich die Augen im Schleim an (${p.t}). Der Blob zögert.`)}return true}
const blobErloest=c=>c?.en?.some(e=>istBlob(e)&&e.blob?.erloest);
/* ---- Zug ---- */
function blobPhase(e){const r=e.hp/e.max;return r<BLOB.phase3?3:r<BLOB.phase2?2:1}
function blobZug(c,e){const b=blobStand(e),neu=Math.max(b.p,blobPhase(e));e.bc=(e.bc||0)+1;
 try{
  if(c.blobDrin?.id===e.id&&blobVerdaut(c,e))return true;if(H().hp<=0)return true;
  if(neu>b.p){b.p=neu;delete b.spuck;if(neu===3){clog('Der Schleim wird klar wie Glas. Mitten darin siehst du einen Mann mit geschlossenen Augen: den alten Wim. Du könntest ihn beim Namen rufen.');gCombat2EnemyHighlight(c,e,'phase');b.cd.schlund=c.round+1;return true}}
  if(b.p===2&&b.wellen<BLOB.wellen&&!(b.cd.welle>c.round)&&!blobTeile(c,e).length){if(blobTeilKommt(c,e)){b.wellen++;b.cd.welle=c.round+4;gCombat2EnemyHighlight(c,e,'split','power',e.el,'Schleimteilung',e.name);clog('Der Blob reißt auf. Für einen Augenblick sind es zwei, dann kriechen die Brocken wieder aufeinander zu. Halt sie auf!');return true}}
  if(b.p===1&&e.hp<e.max&&blobSatt(c,e)){if(b.feuer===c.round||e.cond.burning)clog('Verkohlter Schleim heilt nicht.');else{const n=Math.min(e.max-e.hp,2+Math.floor(e.L/3));e.hp+=n;gCombat2EnemyHighlight(c,e,'heal','power',e.el,'Regeneration',e.name);clog(`${e.name} saugt den Schleim unter sich auf: +${n} LP. Lock ihn fort!`)}}
  if(b.schlund){const r=b.schlund;delete b.schlund;if(r===c.round-1&&b.zoegert!==c.round){blobSchluckt(c,e);return true}}
  if(b.spuck){const q=b.spuck;delete b.spuck;if(q.r===c.round-1){blobSpuckt(c,e,q);return true}}
  if(b.p===3&&!c.blobDrin&&dHero(e)<=1&&!(b.cd.schlund>c.round)&&b.zoegert!==c.round){b.schlund=c.round;npcSag(c,e,'Verschlingen','blocked');clog('⚠ Der Blob türmt sich über dir auf. Weg von ihm, sonst verschlingt er dich!');return true}
  if(b.p<3&&!(b.cd.spuck>c.round)&&dHero(e)<=4&&npcRuhig(c)&&c.round>1){b.spuck={x:c.g.h[0],y:c.g.h[1],r:c.round};npcSag(c,e,'Säureschwall','blocked');clog('⚠ Der Blob bläht sich auf. Geh von den leuchtenden Feldern!');if(dHero(e)>1)return true}
  blobSchlag(c,e);return true
 }finally{if(e.hp>0&&b.p===1)blobSchleimLege(c,e,eCells(e))}}
/* Vor jeder Prüfung auf das Kampfende: Mit dem Blob vergehen seine Brocken, und er gibt den Helden frei. */
function blobProbe(c){if(!c.en.some(e=>istBlob(e)))return;const e=blobIm(c);if(!e){blobFreilassen(c,'Die Masse fällt in sich zusammen und gibt dich frei.');for(const s of c.en)if(s.blobTeil&&s.hp>0){s.hp=0;s.fled=1}}}
function blobTakt(c){const e=blobIm(c);if(!e||c.blobDrin)return;if(npcFelder(c,'schleim').some(q=>q.x===c.g.h[0]&&q.y===c.g.h[1])&&!H().hc?.slowed)npcLangsam(e,1)}
/* ---- Anzeige ---- */
const blobFeld=(c,x,y)=>{const e=blobIm(c),b=e?.blob;return!!b&&(b.spuck&&blobKreuz(b.spuck,x,y)||b.schlund&&gDistP(x,y,e)<=1)};
const BLOB_PHASE=['','Der Fresser','Das Gewimmel','Der alte Wim'];
function blobChips(e){const c=C(),b=blobStand(e);return[BLOB_PHASE[b.p],b.p===1&&blobSatt(c,e)&&!(b.feuer===c.round||e.cond.burning)?'heilt sich auf dem Schleim':'',b.frost>=c.round?'halb gefroren':'',c.blobDrin?'du steckst in ihm':'',b.zoegert===c.round?'zögert':''].filter(Boolean).map(x=>`<span class="chip">${esc(x)}</span>`).join('')}
const blobAbsicht=e=>{const b=blobStand(e),t=C().blobDrin?'⚠ verdaut dich':b.schlund?'⚠ will dich verschlingen':b.spuck?'⚠ spuckt gleich Säure':'';return t?`<span class="chip" title="Absicht">${t}</span>`:''};
const blobKnoepfe=c=>(c.blobDrin?'<button class="bt-item" data-a="blobBefreien"><span>Dich befreien</span><span class="bt-cost">Stärke oder Geschick</span></button>':'')+(blobRufbar(c)?'<button class="bt-item" data-a="blobRuf"><span>Wim beim Namen rufen</span><span class="bt-cost">Weisheit oder Charisma</span></button>':'');
