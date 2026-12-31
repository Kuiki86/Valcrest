/* ============ Techniken, die der Held von seinen Gegnern lernt (Entscheidung 193) ============
 * Drei Wege: abgeschaut (hundertmal beim Gegner gesehen), beim Lehrmeister mit Prüfungskampf, oder mit dem Rang der Waffenmeisterschaft.
 * Stand am Helden: h.tech = {seen:{sandwurf:37}, kann:{meisterparade:12}} (kann: Tag, an dem er sie gelernt hat). Fehlt es, kann er noch nichts; alte Spielstände bleiben, wie sie sind.
 * Im Kampf laufen sie als Kategorie T über wmList und wmRun wie jede Waffentechnik: eine Aktion, danach Pause. */
const TECH_ZIEL=100,TECH_GEBUEHR=5; // Gebühr in Trainingseinheiten
const techNah=()=>['klinge','wucht','stange','peitsche','stab'];
const TT=(n,weg,cd,d,run,o={})=>({n,weg,cd,d,run,...o});
const techBlende=(t,p,n)=>e2cond(t,'blinded',p,n);
const TECH={
 sandwurf:TT('Sandwurf','gesehen',3,'Statt Angriff: 60 % Geblendet',(it,t)=>{techBlende(t,.6,'Sandwurf');return true},{frei:1,stance:1,req:'das Ziel steht neben dir',legal:(it,t)=>!C().g||dHero(t)<=1}),
 dreckiger_tritt:TT('Dreckiger Tritt','gesehen',2,'Treffer stößt das Ziel ein Feld zurück',(it,t)=>attack(it,{onHit:t=>{if(t.hp>0&&t.tier!=='boss')gPush(t,1,'Dreckiger Tritt')}}),{wc:techNah,pos:1,req:'das Ziel steht neben dir',legal:(it,t)=>dHero(t)<=1}),
 schmutziger_trick:TT('Schmutziger Trick','gesehen',4,'Treffer: 50 % Geblendet',(it,t)=>attack(it,{onHit:t=>techBlende(t,.5,'Schmutziger Trick')}),{wc:techNah}),
 einschuechtern:TT('Einschüchtern','gesehen',4,'Statt Angriff: 60 % Verängstigt',(it,t)=>{e2cond(t,'feared',.6,'Einschüchtern');return true},{frei:1,stance:1,req:'das Ziel steht höchstens zwei Felder entfernt',legal:(it,t)=>!C().g||dHero(t)<=2}),
 kriegsschrei:TT('Kriegsschrei','gesehen',4,'Statt Angriff: alle Gegner im Umkreis von drei Feldern, je 40 % Verängstigt',()=>{for(const e of alive())if(!C().g||dHero(e)<=3)e2cond(e,'feared',.4,'Kriegsschrei');return true},{frei:1,stance:1,req:'ein Gegner steht höchstens drei Felder entfernt',legal:()=>alive().some(e=>!C().g||dHero(e)<=3)}),
 gewandter_rueckzug:TT('Gewandter Rückzug','gesehen',2,'Statt Angriff: bis zu zwei Felder zurück, ohne Gelegenheitsangriff',()=>techAbsetzen(),{frei:1,stance:1,pos:1,req:'ein Gegner steht neben dir',legal:()=>wmNah()}),

 meisterparade:TT('Meisterparade','lehrer',2,'Statt Angriff: +3 RK gegen den nächsten Nahkampfangriff',()=>{wmTAC(3,{melee:1});clog('Meisterparade: +3 RK gegen den nächsten Nahkampfangriff.');return true},{wc:techNah,stance:1,fam:'NPC-012'}),
 ausfallschritt:TT('Ausfallschritt','lehrer',3,'Bis zu zwei Felder an das Ziel heran, dann sofort ein Angriff',(it,t)=>techAusfall(it,t),{wc:techNah,pos:1,fam:'NPC-012',req:'das Ziel ist knapp außer Reichweite und der Weg frei',legal:(it,t)=>!!techAusfallZiel(it,t)}),
 doppelfinte:TT('Doppelfinte','lehrer',4,'Zwei Angriffe mit je drei Vierteln des Schadens',(it,t)=>techDoppel(it,t),{wc:()=>['klinge'],fam:'NPC-012'}),
 schildwall:TT('Schildwall','lehrer',4,'Statt Angriff: halber Waffenschaden bis zu deinem nächsten Zug',()=>{C().techWall=C().round;clog('Schildwall: Waffen treffen dich bis zu deinem nächsten Zug nur halb.');return true},{wc:()=>['schild'],stance:1,fam:'NPC-006',lp:.45}),
 festnageln:TT('Festnageln','lehrer',4,'Treffer: Das Ziel kommt in seinem nächsten Zug nicht von der Stelle',(it,t)=>attack(it,{onHit:t=>{if(t.hp>0&&t.tier!=='boss'){t.scRooted=Math.max(t.scRooted||0,1);clog(t.name+' ist festgenagelt.')}}}),{wc:()=>['fern'],nur:['armbrust','handarmbrust'],pos:1,fam:'NPC-014',lp:1.2}),
 durchdringender_schuss:TT('Durchdringender Schuss','lehrer',3,'Die Rüstung des Ziels zählt nicht; ein zweiter Gegner in Reichweite erleidet 1W6',(it,t)=>{const c=C();c.techDurch=1;try{return attack(it,{onHit:t=>{const o=wmOther(t,2)[0];if(o)e2x(o,dice(1,6),'phys','Durchdringender Schuss')}})}finally{delete c.techDurch}},{wc:()=>['fern'],fam:'NPC-013',lp:1.2}),

 wuchtschlag:TT('Wuchtschlag','rang',2,'Angriff mit anderthalbfachem Schaden',(it,t)=>attack(it,{mult:1.5}),{wc:()=>['wucht'],rang:2}),
 beinschnitt:TT('Beinschnitt','rang',3,'Treffer: 60 % Verlangsamt',(it,t)=>attack(it,{onHit:t=>e2cond(t,'slowed',.6,'Beinschnitt')}),{wc:()=>['klinge'],rang:2}),
 blutender_schnitt:TT('Blutender Schnitt','rang',2,'Treffer: 75 % Blutend',(it,t)=>attack(it,{onHit:t=>e2cond(t,'bleeding',.75,'Blutender Schnitt')}),{wc:()=>['klinge'],rang:3}),
 durchbohren:TT('Durchbohren','rang',3,'Treffer: 75 % Blutend',(it,t)=>attack(it,{onHit:t=>e2cond(t,'bleeding',.75,'Durchbohren')}),{wc:()=>['stange'],rang:2}),
 rundschlag:TT('Rundschlag','rang',3,'Angriff mit drei Vierteln des Schadens; jeder andere Gegner in Reichweite erleidet die Hälfte davon',(it,t)=>attack(it,{mult:.75,onHit:(t,n)=>{for(const o of wmOther(t,techWeite(it)))e2x(o,Math.max(1,Math.round(n/2)),'phys','Rundschlag')}}),{wc:()=>['wucht','stange'],rang:3,req:'mindestens zwei Gegner stehen in Reichweite',legal:(it,t)=>wmOther(t,techWeite(it)).length>0}),
 beinschuss:TT('Beinschuss','rang',3,'Treffer: 60 % Verlangsamt',(it,t)=>attack(it,{onHit:t=>e2cond(t,'slowed',.6,'Beinschuss')}),{wc:()=>['fern'],rang:2}),
 schnellladen:TT('Schnellladen','rang',4,'Zwei Schüsse mit je drei Vierteln des Schadens',(it,t)=>techDoppel(it,t),{wc:()=>['fern','feuer'],nur:['armbrust','handarmbrust','pistole','revolver','gewehr'],rang:3})};
const TECH_WEG={gesehen:'Abgeschaut',lehrer:'Beim Lehrmeister gelernt',rang:'Mit der Waffenmeisterschaft gelernt'};
const techStand=()=>H()?.tech||{};
const techKlassen=x=>x.wc?x.wc():[];
/** Beherrscht der Held diese Technik? Bei den Rangtechniken entscheidet der Rang der Waffenart. */
function techKann(id,wc){const x=TECH[id];if(!x)return false;if(x.weg==='rang')return(wc?[wc]:techKlassen(x)).some(k=>techKlassen(x).includes(k)&&wmRank(k)>=x.rang);return!!techStand().kann?.[id]}
const techWeite=it=>IT[it.def].npcEquipment?.reach??(IT[it.def].tags.includes('Stange')?2:1);
/** Was wmList zu dieser Waffe anbietet. Techniken ohne Waffe hängen an der ersten Waffe im Rucksack, damit sie nur einmal dastehen. */
function techListe(w,wc){const erste=weaponsInBag()[0]?.uid===w.uid;return Object.entries(TECH).filter(([id,x])=>x.frei?erste&&techKann(id):techKlassen(x).includes(wc)&&(!x.nur||x.nur.includes(w.def))&&techKann(id,wc)).map(([id,x])=>['T',{...x,id:'t_'+id,kurz:x.d+(x.req?' · Bedingung: '+x.req:'')+'.'}])}
function techDoppel(it,t){const r=attack(it,{mult:.75});if(r===false)return false;if(C()&&t.hp>0)attack(it,{mult:.75,noDouble:true});return true}
/** Schritte ohne Gelegenheitsangriff: die Technik kostet die Aktion, nicht die Bewegung. */
function techSchritt(x,y){const c=C(),m=c.moved;c.techFrei=1;c.moved=0;try{return gHeroMove(x,y,true)!==false}finally{delete c.techFrei;if(C()===c)c.moved=m||1}}
function techFelder(){const c=C();if(!c?.g||c.scRooted>0||c.npcTrapProne)return{};return gReach(c.g.h[0],c.g.h[1],H().hc?.slowed?1:2,'hero')}
function techAbsetzen(){const h=C().g.h,nah=(x,y)=>Math.min(...alive().map(e=>gDistP(x,y,e)));let best=null,bd=nah(h[0],h[1]);for(const k in techFelder()){const[x,y]=k.split(',').map(Number),d=nah(x,y);if(d>bd){bd=d;best=[x,y]}}
 if(!best){clog('Kein Platz für einen Rückzug.');return false}if(!techSchritt(...best))return false;clog('Du löst dich geschickt aus dem Nahkampf.');return true}
function techAusfallZiel(it,t){if(!C()?.g||dHero(t)<=techWeite(it))return null;let best=null,bk=99;const F=techFelder();for(const k in F){const[x,y]=k.split(',').map(Number);if(gDistP(x,y,t)<=techWeite(it)&&F[k]>0&&F[k]<bk){bk=F[k];best=[x,y]}}return best}
function techAusfall(it,t){const z=techAusfallZiel(it,t);if(!z||!techSchritt(...z))return false;clog(`Ausfallschritt: Du bist mit einem Satz bei ${t.name}.`);if(!C()||H().hp<=0||t.hp<=0||dHero(t)>techWeite(it))return true;return attack(it,{})!==false||true}
/** Schildwall: halbiert, was Waffen anrichten; Zauber und Elemente gehen durch. */
function techWall(n,el,src){const c=C();if(!c||c.techWall!==c.round||!src||(el&&el!=='phys')||n<=1)return n;const r=Math.ceil(n/2);clog(`Dein Schildwall hält ${n-r} Schaden ab.`);return r}

/* ---- Abschauen ---- */
/** Ein Gegner hat vor dem Helden diese Fähigkeit benutzt. Trifft sie ihn selbst, zählt sie doppelt. */
function techGesehen(k,n=1){const x=TECH[k],h=H();if(!h||x?.weg!=='gesehen'||techKann(k))return;const T=h.tech??={},s=T.seen??={};s[k]=Math.min(TECH_ZIEL,(s[k]||0)+n);
 if(s[k]>=TECH_ZIEL){techLernen(k);if(C())clog(`✧ Hundertmal gesehen: Du beherrschst jetzt „${x.n}“.`)}}
const techSpur=()=>[H().hp,...['blinded','feared','marked'].map(k=>H().hc?.[k]||0)];
const techSpuerbar=vor=>{const n=techSpur();return n[0]<vor[0]||n.slice(1).some((v,i)=>v>vor[i+1])};
function techLernen(k){const T=H().tech??={};(T.kann??={})[k]=S.day||1;toast('Neue Technik: '+TECH[k].n);S.log.push({who:'sys',text:`Du beherrschst jetzt „${TECH[k].n}“. ${TECH[k].d}. Sie steht im Kampf unter „Waffentechniken“.`})}

/* ---- Lehrmeister: an den Übungsplätzen, mit Gebühr, Voraussetzung und Prüfungskampf ---- */
const techLehre=()=>Object.entries(TECH).filter(([,x])=>x.weg==='lehrer');
const techPreis=()=>H().origin==='knappe'&&S.loc==='kronhuegel'?0:TECH_GEBUEHR*ARENA;
const techAb=x=>NPC_FAM[x.fam].min;
const techReif=x=>H().level>=techAb(x)&&techKlassen(x).some(k=>wmRank(k)>=2);
function techPruefbar(id){const x=TECH[id];return!!x&&x.weg==='lehrer'&&!techKann(id)&&techReif(x)&&canTrain()&&H().cu>=techPreis()&&S.flags.techTag!==S.day}
function techLehrerHtml(){const p=techPreis();return`<h3 style="margin:16px 0 4px">Techniken lernen</h3><p class="small mute" data-kurz>Wer den Lehrmeister im Übungskampf besiegt, lernt seine Technik. Ein Versuch am Tag${p?', '+fm(p):''}.</p><div class="opts">${techLehre().map(([id,x])=>{const k=techKann(id),reif=techReif(x),arten=techKlassen(x).map(c=>WCL[c]).join(', ');return`<button class="opt" data-a="techPruefung" data-v="${id}" ${techPruefbar(id)?'':'disabled'}><span><b>${x.n}</b>${k?' ✓':''}<br><span class="small mute">${k?'gelernt':!reif?'braucht '+[H().level<techAb(x)?'Stufe '+techAb(x):'',techKlassen(x).some(c=>wmRank(c)>=2)?'':`Rang „${WMR[2][1]}“ mit: ${x.nur?'Armbrust':arten}`].filter(Boolean).join(' und '):S.flags.techTag===S.day?'heute schon versucht':x.d}</span></span></button>`}).join('')}</div>`}
function techPruefung(id){if(!techPruefbar(id)||U.busy)return;const x=TECH[id],h=H(),f=NPC_FAM[x.fam],v=f.v.filter(v=>v.a.includes(id)),wo=h.origin==='knappe'&&S.loc==='kronhuegel'?'der Silbernen Lanze':'der Arena am Hafen';h.cu-=techPreis();S.flags.techTag=S.day;S.flags.train=(S.flags.train||0)+1;closeModal();advMin(60);
 const name='Lehrmeister '+wo;startCombat([{name,tier:'normal',element:'phys',level:h.level}]);const c=S.combat;if(!c)return;const e=c.en[0];c.en=[];npcAuftritt(e,{fam:x.fam,var:(v.length?pick(v):f.v[0]).k});c.en=[e];e.hp=e.max=Math.max(1,Math.round(e.max*(x.lp||.7)));/* Er prüft, er kämpft nicht bis zum Letzten: weniger LP; ausgerüstet wird nur, wer noch nicht im Kampf steht */if(typeof blickEnsure==='function')blickEnsure(c);c.duel={kind:'t_pruefung',tech:id,name};clog(`Prüfung „${x.n}“: Besiege den Lehrmeister. Es ist eine Übung, niemand stirbt.`);save();render()}
function techDuelEnd(win){const c=C(),d=c.duel,h=H(),ch=[],x=TECH[d.tech];S.combat=null;h.hp=Math.max(Math.ceil(maxHp()/2),h.hp);if(win){techLernen(d.tech);gainXP(epDuell(true,40),ch)}else gainXP(epDuell(false),ch);
 const text=`Prüfung „${x.n}“ beim ${d.name}: ${win?'bestanden, der Held beherrscht die Technik':'nicht bestanden, morgen darf er es wieder versuchen'}.`;S.log.push({who:'sys',text,chips:ch});save();render();dm({kind:'duel',text,combatFinale:gCombat2Finale(c)})}

/* ---- Karte im Heldenbogen ---- */
function techCard(){const T=techStand(),z=(id,x,s)=>`<p class="small${s===true?'':' mute'}"><b>${x.n}</b>${s===true?'':' · '+s}<br>${esc(x.d)}.</p>`,seen=Object.entries(TECH).filter(([id,x])=>x.weg==='gesehen'&&(techKann(id)||T.seen?.[id])),n=Object.keys(TECH).filter(id=>techKann(id)).length;
 return`<details class="card" data-tech><summary><b>✧ Techniken deiner Gegner${n?' · '+n+' gelernt':''}</b></summary>
 <h3>Abgeschaut</h3>${seen.length?seen.map(([id,x])=>z(id,x,techKann(id)||`${T.seen[id]}/${TECH_ZIEL} gesehen`)).join(''):'<p class="small mute">Noch nichts. Manche Kniffe lernst du, wenn du sie hundertmal bei Gegnern gesehen hast. Treffen sie dich selbst, zählt das doppelt.</p>'}
 <h3>Vom Lehrmeister</h3>${techLehre().map(([id,x])=>z(id,x,techKann(id)||'Arena am Hafen'+(H().origin==='knappe'?' oder Silberne Lanze':''))).join('')}
 <h3>Von Elitegegnern</h3>${(m=>m.length?m.map(([id,x])=>z(id,x,techKann(id)||`${T.meister[id]} von ${ELITE_LERN} durchschaut`)).join(''):'<p class="small mute">Noch nichts. Weiche der Meistertechnik eines Elitegegners aus und gewinne den Kampf. Nach dreimal Ausweichen beherrschst du sie selbst.</p>')(Object.entries(TECH).filter(([id,x])=>x.weg==='meister'&&(techKann(id)||T.meister?.[id])))}
 <h3>Aus der Waffenmeisterschaft</h3>${Object.entries(TECH).filter(([,x])=>x.weg==='rang').map(([id,x])=>z(id,x,techKann(id)||techKlassen(x).map(k=>WCL[k]).join(' oder ')+` ab „${WMR[x.rang][1]}“`)).join('')}</details>`}
