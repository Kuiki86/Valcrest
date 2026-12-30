'use strict';
/* Wer für dich kommt (decision 208): the fight in the third act that the lessons of the street lead to. Who comes and with which words is in data/strasse/kommt.js;
   here it is a real fight of the engine: three waves of looters, the helpers are allies of the kind „helfer“. State: S.gasse.kommt {tag, sieg}, in the fight c.kommt. */
const KOMMT=globalThis.ValcrestKommt||null;
const kommtStand=()=>{const k=S.gasse?.kommt;return{tag:Number.isInteger(k?.tag)?k.tag:null,sieg:k?.sieg===1}};
const kommtAkt=()=>{const a=STY().arc;return(a.n||0)>0||a.act>=2},kommtNacht=()=>{const m=S.min??420;return m>=1200||m<240};
const kommtOffen=()=>!!KOMMT&&strasseFrei()&&kommtAkt()&&!kommtStand().sieg&&kommtStand().tag!==S.day&&kommtNacht();
function kommtOffers(){return kommtOffen()?[`<button class="opt" data-a="kommt" data-v="zeig"><span><b>Schritte in der Gasse</b><br><span class="small mute">Plünderer kommen, und du stehst allein da · schwerer Kampf</span></span></button>`]:[]}
function kommtAct(v){if(v==='zeig'){if(kommtOffen())modal(`<div class="strasse"><h2>${KOMMT.T.n}</h2><p>${KOMMT.T.anfang}</p><p class="small mute">${KOMMT.T.warnung}</p><button class="pri" data-a="kommt" data-v="los">Stehen bleiben</button><button class="ghost" data-a="close">Heute nicht</button></div>`);return}
 if(v==='los'&&kommtOffen()){closeModal();kommtLos(KOMMT.wer(strasse(),STR.fertig(strasse())))}}
function kommtLos(warten){const G=GA();G.kommt={tag:S.day,sieg:0};U.view='story';S.log.push({who:'you',text:'Ich bleibe in der Gasse stehen.'});U.kommtLos={warten,kam:[],welle:0};
 try{startCombat(kommtWer(0),null,{npc:true})}finally{U.kommtLos=null}save();render()}
const kommtWer=n=>[[['Schläger'],['Bandit'],['Schläger']],[['Bandit'],['Schläger'],['Messerwerfer'],['Bandit']],[['Schläger'],['Anführer der Plünderer','elite'],['Bandit'],['Messerwerfer']]][n].map(([name,tier='normal'])=>({name,tier,element:'phys',level:H().level}));
/* ---- Im Kampf ---- */
const kommtDa=c=>allyAll(c).filter(a=>a.kind==='helfer');
/** Free cells, near the given point first. */
function kommtPlatz(x0,y0,min=0){const z=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const d=cheb(x,y,x0,y0);if(d>=min&&gFree(x,y))z.push([x,y,d])}z.sort((a,b)=>a[2]-b[2]);return z.length?[z[0][0],z[0][1]]:null}
function kommtRuf(c){const k=c?.kommt;if(!KOMMT||!k||!c.g||c.round<2)return;if(!k.ruf){k.ruf=1;clog(k.warten.length?KOMMT.T.ruf:KOMMT.T.leer)}
 const weg=KOMMT.abloesen(kommtDa(c),k.warten,c.round),w=weg&&allyById(c,weg);if(w){clog(KOMMT.T.geht(w.name));allyRemove(c,w)}
 for(let id;(id=KOMMT.naechster(k.warten,kommtDa(c).length));){const h=KOMMT.kennt(id),z=kommtPlatz(...c.g.h,1);if(!z)break;k.warten=k.warten.slice(1);if(!h)continue;const s=KOMMT.werte(id,H().level);
  const a=allyAdd(c,{kind:'helfer',art:'helfer:'+id,helfer:id,name:h.n,x:z[0],y:z[1],hp:s.hp,max:s.hp,ac:s.ac,atk:s.atk,movement:3,seit:c.round});k.kam.push(id);clog(h.kommt);kommtTat(c,a,h)}
 U.mc=null}
const kommtNah=c=>alive().sort((a,b)=>dHero(a)-dHero(b));
/** What each of them does on arrival, once. */
function kommtTat(c,a,h){const l=kommtNah(c),t=l[0],L=H().level;if(!t)return;const src={src:a.name};
 if(h.tat==='guertel'){spellcraftEnemyWrite(t,'slowed','max',2);clog(`${t.name} stolpert über die eigene Hose.`)}
 else if(h.tat==='luege'){for(const e of l)spellcraftEnemyWrite(e,'feared','max',1);clog('Die Plünderer fahren herum.')}
 else if(h.tat==='schild'){spellcraftShieldAdd(c,8+L);clog(`${a.name} deckt dich: Schild ${8+L}.`)}
 else if(h.tat==='zeigen'){const z=target()||t;spellcraftEnemyWrite(z,'marked','max',3);clog(`${z.name} ist markiert.`)}
 else if(h.tat==='ziegel')hitEnemy([...l].sort((x,y)=>x.hp-y.hp)[0],dice(2,6)+Math.floor(L/2),'phys',src);
 else if(h.tat==='decke'){const n=dice(2,8)+Math.floor(L/2);healHero(n);clog(`Der Becher tut gut.`)}
 else if(h.tat==='karren')for(const e of l.slice(0,3))hitEnemy(e,dice(1,8)+Math.floor(L/3),'phys',src);
 else if(h.tat==='hammer'){hitEnemy(t,dice(1,10)+Math.floor(L/3),'phys',src);if(t.hp>0&&enemyApplyControlAware(t,'stunned',1))clog(`${t.name} sieht Sterne.`)}}
function kommtSchlag(c,a,t,st){const h=KOMMT.kennt(a.helfer),s=KOMMT.werte(a.helfer,H().level);if(!h||!s)return;const r0=1+rnd(20),r=st.blind?Math.min(r0,1+rnd(20)):r0;if(!attackTargetCheck(t,r,r+a.atk).hit){clog(`${a.name} verfehlt ${t.name}.`);return}hitEnemy(t,Math.max(1,dice(...s.w)+s.plus),'phys',{src:a.name})}
function kommtHandelt(c,a,st={}){if(!KOMMT||!c.g)return;const l=alive();if(!l.length)return;const nah=()=>alive().find(e=>spellcraftAdj(a,e));let t=nah();
 if(!t){const z=target()&&target().hp>0?target():l[0];tierSchritt(c,a,z,st.slow?Math.max(1,Math.floor((a.movement||3)/2)):a.movement||3);t=nah()}
 if(!t||!allyAlive(a))return;kommtSchlag(c,a,t,st);if(KOMMT.kennt(a.helfer)?.tat==='doppelt'){t=nah();if(t)kommtSchlag(c,a,t,st)}}
ALLY_KINDS.helfer={act:kommtHandelt,targetable:()=>true,down:(c,a)=>KOMMT.T.faellt(a.name)};
combatOn('combatStart',c=>{if(U.kommtLos){c.kommt=U.kommtLos;U.kommtLos=null}});
combatOn('roundStart',kommtRuf);
/** Who has just arrived, with picture and words, below the field for one round. */
function kommtZeigt(c){return kommtDa(c).filter(a=>a.seit===c.round).map(a=>{const h=KOMMT.kennt(a.helfer),i=btAllyArt(a);return h?`<div class="kommt-da">${i?`<img src="${esc(i)}" alt="">`:''}<p><b>${esc(h.n)}</b><br>${h.kommt}</p></div>`:''}).join('')}
/** Called when no foe is left standing: the next group steps in, until all three were there. */
function kommtWelle(c){const k=c?.kommt;if(!KOMMT||!k||!c.g||k.welle>=KOMMT.WELLEN.length-1)return false;k.welle++;clog(KOMMT.T.welle[k.welle]);let n=0;
 for(const x of kommtWer(k.welle)){const z=kommtPlatz(gW()-1-c.g.h[0],gH()-1-c.g.h[1])||null;if(!z)break;const e=mkEnemy(x);if(e.tier==='normal')try{npcAuftritt(e,{});for(const g of e.npcGear?.items||[])delete g.placed}catch(err){console.warn('NPC-Auftritt',err)}[e.x,e.y]=z;e.sz=1;c.en.push(e);n++}
 if(!n)return false;c.target=null;target();if(typeof blickEnsure==='function')blickEnsure(c);U.mc=null;return true}
/* ---- Ausgang ---- */
const kommtNamen=k=>k.kam.map(id=>KOMMT.kennt(id)?.n).filter(Boolean);
function kommtSieg(c,ch){const k=c?.kommt;if(!KOMMT||!k||U.sim)return;GA().kommt={tag:S.day,sieg:1};gaRuf(10,ch);const l=kommtNamen(k);S.log.push({who:'dm',text:KOMMT.T.gewonnen(l)});
 S.memory.push(`Tag ${S.day}: Der Held hat nachts die Gasse gegen Plünderer gehalten. ${l.length?'Für ihn gekommen sind: '+l.join(', ')+'. Fips hat sie geholt und selbst nicht gekämpft.':'Niemand ist ihm zu Hilfe gekommen.'}`)}
function kommtVerloren(){const c=C(),h=H();if(!c?.kommt||!KOMMT)return false;gCombat2Remember(c);krEnd(c);shEnd(c);const finale=gCombat2Finale(c);/* „Du verlierst nichts“ holds against thieves, too. */for(const e of c.en)if(e.npcZ?.beute>0){h.cu+=e.npcZ.beute;e.npcZ.beute=0}S.combat=null;h.hp=Math.max(1,Math.ceil(maxHp()/2));advMin(60);S.log.push({who:'dm',text:KOMMT.T.verloren});S.memory.push(`Tag ${S.day}: Der Held hat nachts die Gasse gegen Plünderer nicht halten können. Niemand ist gestorben.`);save();render();
 dm({kind:'duel',text:'Der Held ist im Kampf gegen Plünderer in der Gosse zu Boden gegangen und wieder aufgewacht. Fips sitzt bei ihm. Niemand ist gestorben, nichts wurde gestohlen.',combatFinale:finale});return true}
/* ---- admin_dev ---- */
function kommtTest(v){if(!KOMMT||!devIsHero()||S.combat||U.busy)return;if(!gosseL()){toast('Dafür braucht es ein Gossenkind.');return}S.prolog={phase:'main'};if(S.loc!=='gosse')npcChangeDistrict('gosse');S.talk=null;S.pending=null;U.mc=null;S.min=1260;closeModal();kommtLos(v==='alle'?KOMMT.HELFER.map(h=>h.id):KOMMT.wer(strasse(),STR.fertig(strasse())))}
