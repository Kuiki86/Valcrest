/* Nicht zwei fallen (Entscheidung 185): die dritte Lehre der Straße, bei Krähe Lin. Jemand hängt an der Dachkante. Wer hinrennt und
   zupackt, hängt daneben. Erst sichern, dann helfen: Halt suchen, Seil herumlegen, Kante polstern, sich selbst anbinden, werfen, ablassen.
   Reine Regeln mit festem Zeitschritt; data/sicherung/sicherung-ansicht.mjs zeichnet nur.
   Die Reibung ist echt (Euler-Eytelwein): Was eine Hand halten kann, wächst mit jeder Umdrehung um den Faktor e^(2·pi·mu). */
const F=Object.freeze;
export const DT=1/60,ROEM=F(['I','II','III']),HAND=25,LOSE=4,TIEFE=5.5,SELBST=1.5,TRAEGE=.6,TREFFER=.34,MAXN=5;
/* Woran man ein Seil legen kann. fest: hält eine Last. um: ein Umfang in Metern. */
export const HALT=F({
 schlot:F({fest:true,um:2.4,n:'der große Schornstein',s:'gemauert, die Fugen sind zu',r:'Du stemmst dich dagegen. Nichts rührt sich.'}),
 schlotriss:F({fest:false,um:2.4,n:'der große Schornstein',s:'ein Riss läuft rundherum',r:'Er knirscht, und Mörtel rieselt aus dem Riss. Der kommt mit, wenn jemand daran hängt.'}),
 kamin:F({fest:true,um:2.2,n:'der kleine Kamin',s:'gemauert, die Fugen sind zu',r:'Du rüttelst mit beiden Händen. Er steht.'}),
 kaminriss:F({fest:false,um:2.2,n:'der kleine Kamin',s:'er steht schief, ein Riss läuft rundherum',r:'Der obere Teil wackelt. Der kommt mit, wenn jemand daran hängt.'}),
 rohr:F({fest:false,um:.7,n:'das Ofenrohr',s:'dünnes Blech auf einem Sockel',r:'Das Blech gibt nach und scheppert. Das knickt weg.'}),
 pfosten:F({fest:true,um:.6,n:'der Pfosten',s:'dunkles, hartes Holz',r:'Fest im Dachbalken. Er bewegt sich kein Stück.'}),
 pfostenmoder:F({fest:false,um:.6,n:'der Pfosten',s:'graues Holz, unten wachsen Pilze',r:'Unten ist er weich wie Brot. Der bricht ab.'})});
/* Wie weit es von jedem Platz auf dem Dach bis zur Kante ist, in Metern. Platz 3 ist der große Schornstein. */
export const WEG=F([3,1.5,2,3.5]);
/* frei: so viel Seil bleibt oben auf dem Dach. kraft: so lange kann sich jemand festhalten, in Sekunden. */
export const STUFEN=F([null,
 F({name:'Der Sandsack',last:60,sack:true,frei:8,kraft:120,mu:.3,takt:1.5,blech:0,selbst:false,vmax:4,sanft:2,lehre:'Erst üben wir mit einem Sandsack. Such dir etwas, das hält, leg das Seil herum und lass ihn langsam hinunter.'}),
 F({name:'Lose Ziegel',last:78,sack:false,frei:6.5,kraft:110,mu:.3,takt:1.8,blech:.6,selbst:true,vmax:3.4,sanft:1.6,lehre:'Jetzt hängt da ein Mensch, und an der Kante liegen die Ziegel lose. Wer wird dich halten, wenn du rutschst?'}),
 F({name:'Regen',last:78,sack:false,frei:6.4,kraft:100,mu:.16,takt:2,blech:.7,selbst:true,wind:true,vmax:3.4,sanft:1.9,lehre:'Es regnet, und ein nasses Seil rutscht. Eine Umdrehung hält jetzt viel weniger. Ich sage heute nichts mehr.'})]);
function zufall(t){let n=2166136261;for(const c of String(t))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/** n counts half turns. */
export const mal=(g,n)=>Math.exp(STUFEN[g.stufe].mu*Math.PI*n);
export const haelt=(g,n)=>Math.round(HAND*mal(g,n));
const last=g=>STUFEN[g.stufe].last;
/** Rope that is left on the roof with this plan; below zero it does not reach the ground. */
export const rest=(g,i,n,selbst=g.selbst)=>Math.round((STUFEN[g.stufe].frei-WEG[i]-n/2*HALT[g.plaetze[i]].um-(selbst?SELBST:0))*10)/10;
/** wenig: the rope runs through the hands. viel: it does not run at all. */
export const wicklung=(g,n)=>HAND*mal(g,n)<last(g)*1.1?'wenig':LOSE*mal(g,n)>last(g)*.9?'viel':'gut';
export function loesungen(g){const q=STUFEN[g.stufe],l=[];g.plaetze.forEach((p,i)=>{if(p&&HALT[p].fest)for(let n=1;n<=MAXN;n++)if(wicklung(g,n)==='gut'&&rest(g,i,n,q.selbst)>=0)l.push({i,n})});return l}
export function runde(id,stufe){const q=STUFEN[stufe];if(!q)return null;const r=zufall('seil|'+id+'|'+stufe),z=l=>l[Math.floor(r()*l.length)];
 let g;for(let v=0;v<400;v++){const p=stufe===1?[z(['rohr','pfosten','pfostenmoder']),z(['rohr','kamin','kaminriss']),null,z(['schlot','schlotriss'])]:[z(['pfosten','pfostenmoder']),z(['kamin','kaminriss','rohr']),z(['kamin','kaminriss','rohr']),z(['schlot','schlot','schlotriss'])];
  g={id:String(id),stufe,plaetze:p,blech:r()<q.blech,phase:'bau',status:'active',t:0,kraft:1,wahl:1,n:1,geprueft:[],seil:null,polster:false,selbst:false,tut:0,was:null,zeit:0,ring:r()*6,fehl:0,tiefe:0,v:0,zug:0,faser:1,spitze:0,neu:[],ruhe:false};
  const s=new Set(loesungen(g).map(x=>x.i)),schwach=p.filter(x=>x&&!HALT[x].fest).length;
  /* Genau ein Halt führt zum Ziel. Ab der zweiten Runde steht daneben auch einer, der fest ist, für den aber das Seil nicht reicht. */
  if(s.size!==1||!schwach||p[0]==='rohr'&&p[1]==='rohr')continue;if(stufe>1&&p[3]!=='schlot'&&r()<.6)continue;break}
 return g}
export const dran=g=>g.status==='active'&&g.phase==='bau'&&!g.tut;
export function waehle(g,i){if(!dran(g)||!g.plaetze[i])return false;g.wahl=i;return true}
export function drehe(g,d){if(!dran(g))return false;const n=g.n+Math.sign(d);if(n<1||n>MAXN)return false;g.n=n;return true}
/* Jede Handlung braucht Zeit, und solange hält sich unten jemand fest. */
const DAUER={ruetteln:3,seil:3,polster:2.5,selbst:3,fehl:2.6};
function beginne(g,was,mehr=0){g.was=was;g.tut=DAUER[was]+mehr;g.neu.push({art:'tut',was});return true}
export const ruettle=g=>dran(g)?beginne(g,'ruetteln'):false;
export const lege=g=>dran(g)&&rest(g,g.wahl,g.n)>=0?beginne(g,'seil',g.n*.4):false;
export const polstere=g=>dran(g)&&!g.polster?beginne(g,'polster'):false;
export const sichere=g=>dran(g)&&!g.selbst&&(!g.seil||rest(g,g.seil.i,g.seil.n,true)>=0)?beginne(g,'selbst'):false;
function aus(g,grund){g.status='failed';g.grund=grund;g.phase='ende';g.neu.push({art:'ende',grund})}
/** Running to the edge and grabbing: the mistake the lesson is about. */
export function zupacken(g){if(!dran(g))return false;aus(g,'zwei');return true}
/** To throw, the hero has to step to the edge. On loose tiles he slips unless he is tied himself. */
export function wirf(g){if(!dran(g)||!g.seil)return false;if(STUFEN[g.stufe].selbst&&!g.selbst){aus(g,'rutscht');return true}g.phase='wurf';g.zeit=0;g.neu.push({art:'wurf'});return true}
export const ring=g=>Math.sin(g.zeit*STUFEN[g.stufe].takt+g.ring);
export function fange(g){if(g.status!=='active'||g.phase!=='wurf'||g.tut)return false;
 if(Math.abs(ring(g))>TREFFER){g.fehl++;g.was='fehl';g.tut=DAUER.fehl;g.neu.push({art:'daneben'});return true}
 g.neu.push({art:'gefangen'});const s=g.seil;if(!HALT[g.plaetze[s.i]].fest){aus(g,'bricht');return true}if(wicklung(g,s.n)==='wenig'){aus(g,'rauscht');return true}g.phase='ab';g.zeit=0;g.v=0;g.tiefe=0;g.zug=1;return true}
/** Too much friction: half a turn comes off, the hands stay on the rope. */
export function lockere(g){if(g.status!=='active'||g.phase!=='ab'||g.seil.n<2||wicklung(g,g.seil.n)!=='viel')return false;g.seil.n--;g.neu.push({art:'locker'});return true}
export const klemmt=g=>g.phase==='ab'&&wicklung(g,g.seil.n)==='viel';
function fertig(g){const w=g.was;g.was=null;g.tut=0;if(w==='ruetteln'){if(!g.geprueft.includes(g.wahl))g.geprueft.push(g.wahl)}else if(w==='seil')g.seil={i:g.wahl,n:g.n};else if(w==='polster')g.polster=true;else if(w==='selbst')g.selbst=true;g.neu.push({art:'fertig',was:w})}
export function schritt(g,halten=false,dt=DT){if(g.status!=='active')return g;const q=STUFEN[g.stufe];g.t+=dt;g.zeit+=dt;
 if(g.tut){g.tut-=dt;if(g.tut<=0)fertig(g)}
 if(g.phase!=='ab'){if(!g.ruhe)g.kraft=Math.max(0,g.kraft-dt/q.kraft);if(!g.kraft)aus(g,'kraft');return g}
 /* Die Hand greift schneller zu, als sie loslässt. Reibung bremst nur, sie zieht niemanden hinauf. */
 g.zug+=((halten?1:0)-g.zug)*Math.min(1,dt/(halten?.12:.22));const kg=q.last*(q.wind?1+.16*Math.sin(g.zeit*1.9+g.ring)+.07*Math.sin(g.zeit*4.3):1),brems=(LOSE+(HAND-LOSE)*g.zug)*mal(g,g.seil.n);
 g.v=Math.max(0,g.v+9.81*TRAEGE*(1-brems/kg)*dt);g.tiefe+=g.v*dt;g.spitze=Math.max(g.spitze,g.v);
 if(g.blech&&!g.polster){g.faser-=g.v*dt/3.2;if(g.faser<=0){aus(g,'reisst');return g}}
 if(g.v>q.vmax){aus(g,'schnell');return g}
 if(g.tiefe>=TIEFE){g.tiefe=TIEFE;if(g.v>q.sanft){aus(g,'hart');return g}g.v=0;g.status='passed';g.phase='ende';g.neu.push({art:'ende'})}
 return g}
/** The same round from the same seed, and nothing left out that the lesson is about. */
export function echt(g,id,stufe){const a=runde(id,stufe),q=STUFEN[stufe];return!!a&&g?.status==='passed'&&g.id===a.id&&g.stufe===stufe&&JSON.stringify(g.plaetze)===JSON.stringify(a.plaetze)&&g.blech===a.blech&&!!g.seil&&!!HALT[g.plaetze[g.seil.i]]?.fest&&wicklung(g,g.seil.n)==='gut'&&rest(g,g.seil.i,g.seil.n)>=0&&(!q.selbst||g.selbst)&&(!g.blech||g.polster)&&g.tiefe>=TIEFE&&g.spitze<=q.vmax&&g.t>=9}
/** A player for the tests. denk: seconds for every decision, verzug: how late the hands follow the eyes. */
export function probe(id,stufe,{denk=2.5,verzug=.25,plan=null,polster=true,selbst=true,pruefe=false,bremst=.9}={}){const g=runde(id,stufe),q=STUFEN[stufe],l=plan||loesungen(g)[0],warte=s=>{for(let i=0;i<s/DT&&g.status==='active';i++)schritt(g)},bis=()=>{while(g.tut&&g.status==='active')schritt(g)};
 const tu=f=>{warte(denk);f(g);bis()};if(pruefe)for(const i of[0,1,2,3])if(g.plaetze[i])tu(g=>{waehle(g,i);ruettle(g)});
 tu(g=>{waehle(g,l.i);while(g.n<l.n&&drehe(g,1));while(g.n>l.n&&drehe(g,-1));lege(g)});if(g.blech&&polster)tu(polstere);if(q.selbst&&selbst)tu(sichere);tu(wirf);
 while(g.phase==='wurf'&&g.status==='active'){const a=ring(g);schritt(g);if(!g.tut&&g.zeit>1&&Math.abs(ring(g))<TREFFER*.6&&Math.abs(a)>=TREFFER*.6){warte(Math.min(verzug,.08));fange(g);bis()}}
 const alt=[];while(g.phase==='ab'&&g.status==='active'&&g.t<400){alt.push(g.v>(g.tiefe>TIEFE-1.6?bremst*.35:bremst));if(klemmt(g))lockere(g);schritt(g,alt[Math.max(0,alt.length-1-Math.round(verzug/DT))])}return g}
/* Wortlaut für alles, was schiefgehen kann. Unten liegt immer Heu. w: wer dort hängt. */
const gross=s=>s[0].toUpperCase()+s.slice(1);
export const WER=F({m:F({n:'Jaro',er:'er',ihn:'ihn',ihm:'ihm'}),w:F({n:'Tove',er:'sie',ihn:'sie',ihm:'ihr'}),sack:F({n:'Der Sandsack',er:'er',ihn:'ihn',ihm:'ihm'})});
export function grundtext(g,w){const heu=STUFEN[g.stufe].sack?' Der Sack plumpst ins Heu.':` ${w.n} landet weich im Heu und schimpft.`,h=g.seil?HALT[g.plaetze[g.seil.i]].n:'';return{
 zwei:STUFEN[g.stufe].sack?'Du rennst hin und packst den Sack. Er ist schwerer als gedacht und zieht dich über die Kante. Jetzt hängen zwei.':`Du rennst hin und bekommst ${w.ihn} am Ärmel. Dann rutschst du über die Kante. Jetzt hängen zwei.`,
 rutscht:'An der Kante kippt ein loser Ziegel unter deinem Fuß, und dich hält nichts. Jetzt hängen zwei.',
 bricht:`${h&&gross(h)} gibt nach, sobald das Gewicht am Seil hängt.${heu}`,
 rauscht:`Das Seil rauscht dir durch die Hände. So wenig Reibung hält ${last(g)} Kilo nicht.${heu}`,
 reisst:`Das Blech an der Kante hat das Seil durchgescheuert.${heu}`,
 schnell:`Zu schnell! Das Seil brennt dir in den Händen, und du lässt los.${heu}`,
 hart:STUFEN[g.stufe].sack?'Der Sack schlägt auf und platzt. Kurz vor dem Boden musst du fester zugreifen.':`Zu schnell für die Straße. ${w.n} rollt sich gerade noch ins Heu. Kurz vor dem Boden musst du fester zugreifen.`,
 kraft:STUFEN[g.stufe].sack?'Der alte Haken gibt nach, bevor du fertig bist. Der Sack plumpst ins Heu.':`${w.n} kann sich nicht mehr halten, bevor du fertig bist.${heu}`}[g.grund]||''}
