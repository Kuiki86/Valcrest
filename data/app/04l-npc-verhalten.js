/* ============ NPC Encounter 2.0: Auftritt, Fähigkeiten und Verhalten der Normalgegner ============
 * Daten: 04k-npc-familien.js · Ausrüstung, Munition, Fallen, Beute: 04i · Rüstungsklasse und Schutz: 04j.
 * Alles, was ein Gegner tut, läuft über die vorhandenen Wege für Treffer, Schaden, Zustände und Bewegung. Zustand je Gegner in e.npcZ (reines JSON). */
Object.assign(IT,{
 floete:{n:'Flöte',ab:'Flö',k:'werkzeug',sh:[[0,0],[0,1]],tags:['Werkzeug','Instrument'],v:15,img:'floete'},
 geige:{n:'Geige',ab:'Gei',k:'werkzeug',sh:[[0,0],[0,1]],tags:['Werkzeug','Instrument'],v:15,img:'geige'},
 kriegstrommel:{n:'Kriegstrommel',ab:'Kri',k:'werkzeug',sh:[[0,0],[0,1]],tags:['Werkzeug','Instrument'],v:15,img:'kriegstrommel'},
 laute:{n:'Laute',ab:'Lau',k:'werkzeug',sh:[[0,0],[0,1]],tags:['Werkzeug','Instrument'],v:15,img:'laute'},
 improvisierte_waffe:{n:'Improvisierte Waffe',ab:'Imp',k:'waffe',sh:[[0,0],[1,0]],tags:['Wucht'],v:1,dice:[1,4],st:'STR',ico:'hammer',img:'hammer',npcEquipment:{hands:1,reach:1}},
 parierdolch:{n:'Parierdolch',ab:'Par',k:'waffe',sh:[[0,0],[1,0]],tags:['Klinge','Metall'],v:12,dice:[1,4],st:'fin',stars:[{c:[-1,0],tag:'Klinge',b:{dmg:1},d:'Klinge links neben dem Gegenstand: +1 Waffenschaden'}],ico:'dolch',img:'dolch',npcEquipment:{hands:1,reach:1}},
 handarmbrust:{n:'Handarmbrust',ab:'Han',k:'waffe',sh:[[0,0],[1,0],[0,1]],tags:['Fernwaffe'],v:24,dice:[1,6],st:'GES',ammo:1,ico:'armbrust',img:'armbrust',npcEquipment:{hands:1,reach:4}},
 bolzen:{n:'Armbrustbolzen',ab:'Bol',k:'munition',sh:[[0,0],[0,1]],tags:['Munition'],v:4,ico:'pfeile',img:'pfeile'},
 flasche:{n:'Flasche',ab:'Fla',k:'trank',sh:[[0,0]],tags:['Wurf'],use:{throw:{d:[1,4],el:'phys'}},v:1,ico:'heiltrank',img:'gefaess'},
 blendpulver:{n:'Blendpulver',ab:'Ble',k:'trank',sh:[[0,0]],tags:['Wurf'],use:{throw:{d:[1,1],el:'phys',cond:'blinded'}},v:8,ico:'giftphiole',img:'giftphiole'},
 rauchbombe:{n:'Rauchbombe',ab:'Rau',k:'trank',sh:[[0,0]],tags:['Wurf'],use:{throw:{d:[1,1],el:'phys',cond:'blinded',all:1}},v:12,ico:'feuerbombe',img:'feuerbombe'},
 rumflasche:{n:'Rumflasche',ab:'Rum',k:'trank',sh:[[0,0]],tags:['Trank'],use:{kraft:'rum'},v:6,ico:'heiltrank',img:'gefaess'},
 krafttrank:{n:'Kraftsteigernder Trank',ab:'Kra',k:'trank',sh:[[0,0]],tags:['Trank'],use:{kraft:'trank'},v:18,ico:'heiltrank',img:'heiltrank'},
 enterhaken:{n:'Enterhaken',ab:'Ent',k:'werkzeug',sh:[[0,0],[0,1]],tags:['Werkzeug','Metall'],v:12,ico:'kletterhaken',img:'kletterhaken'},
 armbrust_autolader:{n:'Armbrust-Autolader',ab:'Aut',k:'werkzeug',sh:[[0,0],[1,0]],tags:['Werkzeug','Metall'],v:40,ico:'zahnrad',img:'zahnrad'},
 ...Object.fromEntries([['eisenfalle','Eisenfalle'],['schlingenfalle','Schlingenfalle'],['giftfalle','Giftfalle'],['blendfalle','Blendfalle'],['brandfalle','Brandfalle'],['netzfalle','Netzfalle']].map(([k,n])=>[k,{n,ab:n.slice(0,3),k:'werkzeug',sh:[[0,0],[1,0]],tags:['Werkzeug'],v:10,ico:'dietrich',img:'dietrich'}]))
});
const npcF=e=>e?.npcProfile?.schema===1?NPC_FAM[e.npcProfile.familyId]:null;
const npcV=e=>{const f=npcF(e);return f?f.v.find(v=>v.k===e.npcProfile.variante)||f.v[0]:null};
const npcZ=e=>e.npcZ??={cd:{},r:0,einmal:{}};
const npcWahl=L=>{const g=L.reduce((a,x)=>a+x[1],0);let r=Math.random()*g;for(const x of L)if((r-=x[1])<0)return x;return L[L.length-1]};
const npcProz=p=>Math.random()*100<p;
/* Welche Familie steckt hinter dem Namen, den der Spielleiter nennt? Erst die Variante, dann die Familie. */
function npcFamilieZu(name){const n=String(name||'');if(!n)return null;const tot=UNDEAD_RE.test(n); // Untote Namen gehören nur zu untoten Familien: Ein „Untoter Ritter“ ist kein Ritter.
 if(/exorzist(in)? der zw(ö|oe)lf/i.test(n)){const f=NPC_FAM['NPC-029'];return{id:'NPC-029',f,v:f.v.find(v=>v.k==='EXORZIST')}}
 // Der längste passende Variantenname zählt: ein Kurierreiter ist kein Kurier.
 {const k=n.toLowerCase();let b=null;for(const [id,f] of Object.entries(NPC_FAM))if(!tot||f.tot)for(const v of f.v)if(k.includes(v.n.toLowerCase())&&(!v.genau||k===v.n.toLowerCase())&&(!b||v.n.length>b.v.n.length))b={id,f,v};if(b)return b}
 for(const [id,f] of Object.entries(NPC_FAM))if((!tot||f.tot)&&f.rx.test(n))return{id,f,v:null};return null}
/* ---- Auftritt: aus einem gewöhnlichen Gegner des Spielleiters wird ein ausgerüstetes Mitglied seiner Familie ---- */
const NPC_AB=[['plattenpanzer',5,'kettenhemd'],['kettenhemd',2,'lederwams']]; // schwere Rüstung erst ab dieser Stufe, sonst die nächstleichtere
function npcKram(def,units){const it=makeItem(def,0);if(units!=null)it.units=units;return it}
function npcAuftritt(e,o={}){
 if(!e||!npcRang(e)||e.npcProfile||e.boss||e.mon||e.krampus||e.sh)return false;
 const q=o.fam?{id:o.fam,f:NPC_FAM[o.fam],v:NPC_FAM[o.fam].v.find(v=>v.k===o.var)||null}:npcFamilieZu(e.name);if(!q)return false;const {id,f}=q;if(e.L<f.min||e.undead&&!f.tot||e.construct&&!f.bau)return false;
 let v=q.v,waffe;
 if(!v){if(id==='NPC-028'&&(S.loc==='tempel'||o.kirche)&&npcProz(20))v=f.v.find(x=>x.k==='INQUISITOR');
  else if(id==='NPC-028'&&/inquisitor/i.test(e.name))v=f.v.find(x=>x.k==='INQUISITOR');
  else v=npcWahl(f.v.filter(x=>x.w||x.g).map(x=>[x,x.w?x.w.reduce((a,w)=>a+w[1],0):x.g]))[0]}
 waffe=npcWahl(v.waffen||f.waffen||v.w);
 const st=[...f.st];if(v.str)st[0]=v.str;let hp=f.hp;if(f.streu){for(let i=0;i<6;i++)st[i]+=rnd(5)-2;hp=Math.max(1,Math.round(hp*(.9+Math.random()*.2)))}
 hp+=3*(e.L-1);const elite=e.tier==='elite';if(elite)hp=Math.round(hp*1.25);const mana=f.mana?f.mana+2*(e.L-1):0;
 // Ausrüstung: nur echte Gegenstände, jeder mit eigener Kennung
 const items=[],slots={main:null,off:null,armor:null},lege=(def,units)=>{const it=npcKram(def,units);items.push(it);return it},eigen=def=>{if(!elite)return lege(def);const it=makeItem(def,ELITE_WAFFE(e.L));items.push(it);return it};
 let r=npcWahl(f.r)[0];if(r==='*robe')r=f.robe;for(const [k,ab,statt] of NPC_AB)if(r===k&&e.L<ab)r=statt;if(r&&IT[r])slots.armor=lege(r).uid;
 let hand=0;
 if(waffe[0]&&IT[waffe[0]]?.k==='waffe'){const w=eigen(waffe[0]);slots.main=w.uid;hand=npcGearHands(waffe[0]);const mr=npcGearAmmoRule(waffe[0]);if(mr)npcMunition(e,f,v,waffe[0],mr,lege)}
 if(waffe[2])slots.off=lege(waffe[2]).uid;
 const frei=()=>slots.main&&hand===1&&!slots.off;
 if((v.schild||f.sch)&&frei()&&!npcGearAmmoRule(waffe[0])&&npcProz(v.schild||f.sch))slots.off=lege('holzschild').uid;
 if(f.parier&&frei()&&npcProz(f.parier))slots.off=lege('parierdolch').uid;
 if(f.zweitpistole&&frei()&&!(id==='NPC-009'&&npcGearAmmoRule(waffe[0]))&&npcProz(f.zweitpistole)){slots.off=lege('pistole').uid;if(id==='NPC-009')lege(pick(NPC_GEAR_RUNES),2)}
 for(const [k,p] of [...f.kram,...(v.extra||[]),...(f.kram.some(x=>x[0]==='*hextech')||!v.hextech?[]:[['*hextech',v.hextech]])])if(npcProz(p)){
  if(k==='*jagdfalle')lege(pick(['eisenfalle','schlingenfalle']));else if(k==='*hextech')lege(pick(['zahnrad','reihenkristall'].filter(x=>IT[x])));else if(IT[k])lege(k)}
 if(f.trankpool){const n=+npcWahl([[0,10],[1,40],[2,35],[3,15]])[0],P=['heiltrank','manatrank','krafttrank'].sort(()=>Math.random()-.5);for(let i=0;i<n;i++)lege(P[i])}
 if(f.fallen)for(let i=f.fallen[0]+rnd(f.fallen[1]-f.fallen[0]+1);i>0;i--)lege(npcWahl(Object.entries(f.fw).filter(([k])=>v.fa.includes(k)))[0]);
 if(!slots.main&&waffe[0]&&f.res){const z=npcWahl(f.res)[0];if(z)slots.main=lege(z).uid}
 if(v.vorrat){const n=v.vorrat[0]+rnd(v.vorrat[1]-v.vorrat[0]+1);for(let i=IT[waffe[0]].k==='waffe'?1:0;i<n;i++)lege(waffe[0])}
 if(f.res&&(!waffe[0]||IT[waffe[0]].k==='waffe')){const z=npcWahl(f.res)[0];if(z&&z!==waffe[0])lege(z)}
 const gear={schema:1,owner:e.id,revision:0,claimed:false,items,slots,loaded:[]};
 // geladen beginnt nur, wer wirklich Bolzen hat
 if(slots.main){const w=items.find(i=>i.uid===slots.main),mr=npcGearAmmoRule(w.def);if(mr?.reload){const a=items.find(i=>mr.ids.includes(i.def));if(a)gear.loaded.push({weapon:w.uid,ammo:a.uid})}}
 const name=e.name,alt={role:e.role,undead:e.undead};
 const ok=npcProfileInit(e,{familyId:id,variantId:id+'-'+v.k,name,level:e.L,attributes:Object.fromEntries(['STR','GES','KON','INT','WEI','CHA'].map((k,i)=>[k,st[i]])),hp,mana,move:f.mv,unarmed:!slots.main},gear);
 if(!ok){e.role=alt.role;return false}
 if(elite)e.atk+=1;e.npcProfile.variante=v.k;e.npcProfile.manaMax=mana;e.role=null;e.npcZ={cd:{},r:0,einmal:{}};
 if(id==='NPC-003'&&v.a.includes('taschendiebstahl'))e.npcZ.handReserve=5;
 npcEigenStart(e,v);npcFanatisch(e);npcInfiziert(e);npcBardenPraefixe(e);if(id==='NPC-029'||id==='NPC-030'||id==='NPC-031')e.npcZ.portrait=['m1','m2','w1','w2'][rnd(4)];else if(npcNeuesBild(id))e.npcZ.portrait=FOEFRAU.test(name)?'w1':['m1','w1'][rnd(2)];
 if(f.fest)e.res={...(e.res||{}),...f.fest};if(v.fest)e.res={...(e.res||{}),...v.fest};if(id==='NPC-021'){e.res={...(e.res||{}),[v.el]:30,[v.gegen]:-20}}
 if(items.some(x=>x.npcArrow||Object.hasOwn(NPC_TRAP_PROFILES,x.def))&&typeof jagdLaden==='function')void jagdLaden();
 return true}
function npcMunition(e,f,v,waffe,mr,lege){
 if(v.kugel){lege(v.kugel,f.kugeln[0]+rnd(f.kugeln[1]-f.kugeln[0]+1)+4);if(v.zweit)lege(pick(v.zweit),f.kugeln[0]+rnd(f.kugeln[1]-f.kugeln[0]+1));return}
 const sonder=()=>f.spezial[1]+rnd(f.spezial[2]-f.spezial[1]+1),hat=f.spezial&&npcProz(f.spezial[0]);
 if(mr.ids[0]==='pfeile'){if(hat){const it=lege('pfeile',sonder());it.npcArrow=npcWahl(f.pfeile||[['gift',1],['saeure',1],['fessel',1],['bann',1]])[0]}lege('pfeile',12)}
 else if(mr.ids[0]==='bolzen'){if(hat&&waffe!=='pistole'){const it=lege('bolzen',sonder());it.npcBolt='durchschlagend'}lege('bolzen',12)}
 else lege(pick(NPC_GEAR_RUNES),6)}
/* Ruf aus startCombat: nur gewöhnliche Gegner, die der Spielleiter oder eine Straßenszene bringt. Duelle, Bosse und erzählte Sondergegner bleiben, wie sie sind. */
/* Ein ausgebildeter Gegner ist etwa doppelt so stark wie ein bisheriger. Einzeln tritt jeder voll auf. In einer Gruppe tragen nur so viele die volle
 * Ausrüstung, wie der Held verträgt; die übrigen sind Mitläufer mit den bisherigen Werten. Kräftige Familien (ab 16 LP) und Zauberkundige zählen doppelt, ab Stufe 9 (große Zauber) dreifach. */
const npcSpielraum=(L,n)=>n<2?99:L<3?(n<3?1:0):L<5?1:L<8?2:L<11?3:4;
const npcGewicht=(f,L)=>f.gew?f.gew:f.zauber&&L>=9?3:f.hp>=16||f.zauber?2:1;
// Nur die ausdrücklich angeforderte Formation umgeht das Budget für zufällige Gruppen.
const NPC_KIRCHE=['Inquisitor','Tempelhüter','Tempelhüter','Hospitalpriester'];
function npcKirchenListe(liste){
 if(liste.length!==1||liste[0].name!=='Kirchliches Einsatzkommando'||liste[0].npc===false||
    (liste[0].tier||'normal')!=='normal'||H().level<NPC_FAM['NPC-028'].min)return liste;
 return NPC_KIRCHE.map(name=>({name,tier:'normal',level:H().level,fraktion:'Kirche',element:'phys',kirchenTrupp:true}));
}
function npcAuftritte(c,liste){
 if(liste.length===4&&NPC_KIRCHE.every((name,i)=>liste[i].kirchenTrupp===true&&liste[i].name===name&&liste[i].tier==='normal')){
  const trupp=c.en.map(e=>({...e}));
  if(trupp.length===4&&trupp.every(e=>npcAuftritt(e,{kirche:true}))){
   c.en=trupp;
   for(const e of trupp)for(const it of e.npcGear.items)delete it.placed;
   return 4;
  }
  return 0;
 }
 eliteFeindRein(c);npcAlarmDazu(c,liste);let n=0,frei=npcSpielraum(H().level,c.en.length);for(let i=0;i<c.en.length;i++){const e=c.en[i],x=liste[i]||{},q=x.npc===false?null:e.ezF?{id:e.ezF.fam,f:NPC_FAM[e.ezF.fam]}:npcFamilieZu(e.name);if(!q||e.tier==='boss'||e.tier==='normal'&&npcGewicht(q.f,e.L)>frei)continue;frei-=npcGewicht(q.f,e.L);try{if(npcAuftritt(e,{kirche:/kirche/i.test(String(x.fraktion||'')),...(e.ezF?{fam:e.ezF.fam,var:e.ezF.var}:{})})){n++;if(e.ezF?.bild)e.npcZ.portrait=e.ezF.bild}}catch(err){console.warn('NPC-Auftritt',err)}}
 for(const e of c.en)for(const g of e.npcGear?.items||[])delete g.placed;eliteAuftritt(c,liste);return n}
/* ---- kleine Helfer ---- */
const npcMod=(e,k)=>md(e.npcProfile.attributes[k]);
const npcSG=(e,k)=>8+combatProficiency(e.L)+npcMod(e,k);
/* Widerstandsprobe des Helden ohne Nebenwirkungen auf Relikte oder Talente. */
function npcProbe(stat,sg,abzug=0){const h=H(),n=1+rnd(20),b=md(rc11EffectiveStat(h,stat))+Math.floor(prof()/2)-abzug,ok=n===20||(n!==1&&n+b>=sg);return{ok,t:`${STL[stat]||stat} ${n+b} gegen ${sg}`}}
const npcAktiv=e=>e.hp>0&&!e.fled&&!e.yielded;
const npcFreunde=e=>C().en.filter(x=>x!==e&&npcAktiv(x)&&!x.npcTotem);
const npcHat=(e,def)=>e.npcGear?.items.find(i=>i.def===def&&i.dur!==0)||null;
const npcVerbrauch=(e,it)=>npcGearApply(e,{kind:'consume',uid:it.uid,revision:e.npcGear.revision}).ok;
const npcReach=e=>npcGearRangedWeapon(e)?99:npcProfileMeleeReach(e)||1;
const npcAn=e=>dHero(e)<=npcReach(e);
function npcKannSchlagen(e){if(e.npcThrowAwaitingWeapon&&!npcGearReserveMelee(e))return false;const c=C();if(npcGearRangedWeapon(e))return npcGearRangedPlan(c,e)?.kind==='shot';if(npcGearThrowEquipped(e)&&dHero(e)>npcProfileMeleeReach(e))return!!npcGearThrowPlan(c,e);const d=dHero(e)-npcReach(e);return d<=0||d===1&&!e.scRooted&&!e.heldBy}
const npcRuhig=c=>!(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)||c.scVeil&&!spellcraftInNullzone('hero'));
function npcSag(c,e,was,art){gCombat2EnemyHighlight(c,e,art||'hit',null,e.el,was)}
function npcWeg(e,n){let k=0;while(k<n&&gStepAway(e))k++;return k}
function npcStossHeld(e,zug){const c=C(),[hx,hy]=c.g.h,m=blickMitte(e),s=zug?-1:1,dx=Math.sign(hx-m[0])*s,dy=Math.sign(hy-m[1])*s;for(const [a,b] of [[dx,dy],[dx,0],[0,dy]])if((a||b)&&rc11ForcedHeroMove(hx+a,hy+b)){clog(zug?`${e.name} reißt dich heran.`:`${e.name} stößt dich ein Feld zurück.`);return true}return false}
function npcLangsam(e,n){const c=C(),alt=H().hc?.slowed||0;if(heroCond('slowed',Math.max(n,alt),e)){c.rc11SlowUntil=Math.max(c.rc11SlowUntil||0,c.round+n);clog('Du bist verlangsamt.');return true}return false}
function npcZustand(e,k,n){if(H().hp<=0)return false;if(k==='slowed')return npcLangsam(e,n);if(heroCond(k,Math.max(n,H().hc?.[k]||0),e)){clog('Du bist '+COND[k].toLowerCase()+'.');return true}return false}
function npcHeile(e,z,n,was){const alt=z.hp;z.hp=Math.min(z.max,z.hp+n);gCombat2EnemyHighlight(C(),e,'enemyHeal','power','licht',was,z.name);clog(`✚ ${e.name}: ${was} – ${z===e?'':z.name+' '}+${z.hp-alt} LP.`)}
function npcSchildAuf(e,z,n,was){z.shield=(z.shield||0)+n;npcSag(C(),e,was,'blocked');clog(`${e.name}: ${was} – ${z===e?'':z.name+', '}Schild ${n}.`)}
/* ---- Zustände, die der Held von Gegnern bekommt: geblendet schlechterer von zwei Würfen, verängstigt −2 auf Angriffe, markiert −2 auf die eigene RK ---- */
const NPC_HELD_ZUSTAND=['blinded','feared','marked','cursed'];
function npcHeldWurf(n,r1,r2){return H().hc?.blinded?Math.min(n,r1,r2):n}
const npcHeldAbzug=()=>(C()?.npcSpottBis>=C()?.round?2:0)+(C()?.npcDissonanzBis>=C()?.round?2:0)+(H().hc?.feared?2:0)+(C()?.npcHandlos>=C()?.round?4:0);
const npcHeldBloss=c=>(H().hc?.marked?2:0)+(c.npcBloss?.r===c.round?c.npcBloss.v:0);
function npcHeldTick(c){for(const k of NPC_HELD_ZUSTAND)if(H().hc?.[k]>0){const n=H().hc[k]-1;if(n>0)spellcraftHeroStatusWrite(k,'set',n);else spellcraftHeroStatusWrite(k,'clear')}
 if(c.krafttrank&&c.krafttrank<=c.round)delete c.krafttrank;if(c.rum&&c.rum<=c.round)delete c.rum}
function npcHeldRein(){for(const k of NPC_HELD_ZUSTAND)if(H().hc?.[k])spellcraftHeroStatusWrite(k,'clear')}
/* ---- Rüstungsklasse, Schutz und Ausweichen ---- */
function npcRk(e){const f=npcF(e),c=C();if(!f||!c)return 0;const z=npcZ(e);let v=0;if(z.par)v+=z.par;if(z.wehr)v+=z.wehr;if(z.tarn>c.round)v+=3;
 if(f.n==='Berserker'){const p=e.hp/e.max;v-=p<=.25?2:p<=.5?1:0}
 if(f.n==='Stadtwache'&&npcSchildAn(e)&&npcFreunde(e).some(x=>npcF(x)===f&&npcSchildAn(x)&&gDistP(x.x,x.y,e)<=1))v++;
 if(f.n==='Duellant'){if((z.duell||0)>=3)v++;v++}
 if(f.n==='Speerkämpfer'&&c.g&&dHero(e)===2)v++;return v}
const npcSchildAn=e=>{const o=e.npcGear?.items.find(i=>i.uid===e.npcGear.slots.off);return !!o&&IT[o.def]?.k==='schild'};
function npcWeicht(e){const f=npcF(e);if(e.variantId==='NPC-031-NARR'&&!e.cond.stunned&&!e.cond.frozen&&!e.scRooted&&npcProz(20)){
  npcNarrenbild(C(),e);clog('Letztes Lachen: Der Narr weicht aus und hinterlässt ein Trugbild.');return true}
 const weich=f?.weich||npcV(e)?.weich;if(!weich||e.cond.stunned||e.cond.frozen||e.scRooted||!npcProz(weich))return false;clog(`${e.name} weicht aus.`);return true}
/* Schaden an einem profilierten Gegner, nach dem Schutz: Schildwall, Geisterschild, Opferbereitschaft. */
function npcSchadenRein(e,n,el){const c=C(),z=npcZ(e);if(!c||n<=1)return n;if(z.wall>=c.round){n=Math.ceil(n/2);clog(`${e.name} fängt die Hälfte hinter dem Schild ab.`)}
 n=npcSchadenJ(c,e,z,n,el);
 if(z.haltung==='stein'){n=Math.max(1,Math.ceil(n*.6));clog(`Steinhaltung: ${e.name} steckt den Schlag weg.`)}
 const v=npcV(e);if(v.geistschild){const g=c.en.filter(x=>x.hp>0&&x.npcHerr===e.id).sort((a,b)=>b.hp-a.hp)[0];if(g){const t=Math.min(g.hp,Math.floor(n/2));if(t){g.hp-=t;n-=t;clog(`${g.name} nimmt ${t} Schaden auf sich.${g.hp<=0?' '+g.name+' vergeht.':''}`)}}}
 const p=c.en.find(x=>x!==e&&npcAktiv(x)&&npcF(x)?.n==='Paladin'&&!x.cond.stunned&&!x.cond.frozen&&gDistP(x.x,x.y,e)<=1&&npcZ(x).opferR!==c.round&&npcProz(30));
 if(p){npcZ(p).opferR=c.round;const t=Math.min(p.hp,Math.floor(n/2));if(t){p.hp-=t;n-=t;clog(`Opferbereitschaft: ${p.name} stellt sich vor ${e.name} und nimmt ${t} Schaden.${p.hp<=0?' '+p.name+' fällt!':''}`)}}
 return n}
/* ---- Waffenangriff: feste Vorteile der Familie und die gewählte Fähigkeit ---- */
function npcTon(c,e,schuss){const f=npcF(e),v=npcV(e),z=npcZ(e),t=z.ton||{},an=npcFreunde(e).filter(x=>dHero(x)<=1),o={k:t.k,name:t.name,hit:(t.hit||0)+(e.marschBis>=c.round?2:0),mul:t.mul||1,plus:t.plus||null,flat:e.taktBis>=c.round?2:0,n:t.n||1,krit:f.krit||20,sicher:false,durch:(t.durch||0),bloss:t.bloss||0,nach:t.nach||null};
 if(f.n==='Bandit'&&an.some(x=>npcF(x)===f))o.hit++;
 if(f.n==='Speerkämpfer'&&npcFreunde(e).some(x=>npcF(x)===f&&gDistP(x.x,x.y,e)<=1))o.hit++;
 if(f.n==='Pirat'&&S.loc==='hafen')o.hit++;if(f.werfer&&schuss)o.hit++;
 if(schuss&&IT[schuss.def]?.ammo){if(!z.bewegt&&(f.n==='Bogenschütze'||f.n==='Armbrustschütze'||f.n==='Hextech-Schütze'))o.hit++;if(dHero(e)<=1)o.hit-=2;if(f.durch&&!t.durch)o.durch=f.durch;if(f.n==='Hextech-Schütze')o.hit-=z.hitze>=75?2:z.hitze>=50?1:0}
 if(f.n==='Fallensteller'&&(c.scRooted>0||c.npcTrapProne))o.hit+=2;
 if(f.n==='Duellant')o.hit+=(z.duell||0)>=4?2:(z.duell||0)>=2?1:0;
 if(f.n==='Berserker'){const p=e.hp/e.max;o.mul*=p<=.25?1.5:p<=.5?1.3:p<=.75?1.15:1;if(z.rausch>=c.round)o.mul*=1.15}
 if(z.kraft>=c.round)o.flat++,o.hit++;if(v.stapel)o.flat+=z.stapel||0;
 if(f.n==='Meuchler'&&!schuss&&!e.ranged){if(t.k!=='meuchelstich'&&(gFlankHero(e)||blickOffen(e)))o.plus2=[1,4];if(typeof heldHinten==='function'&&heldHinten(c,e))o.sicher=true}
 if(z.tarn>c.round&&t.k!=='meuchelstich')o.hit+=2;
 npcEigenTon(f,v,z,o,schuss,e);if(v.k==='NULLWAECHTER'&&c.npcNull&&npcInNull(c,e.x,e.y))o.flat+=2;o.mul*=npcSeelenschmerz(e);return o}
/* Die Fähigkeit gilt als eingesetzt, sobald wirklich zugeschlagen oder geschossen wird. */
function npcTonAn(c,e,nt){const z=npcZ(e);if(z.ton){z.cd[z.ton.k]=c.round+z.ton.cd;if(z.ton.einmal)z.einmal[z.ton.k]=1;clog(`${e.name}: ${z.ton.name}.`);techGesehen(z.ton.k);delete z.ton}if(nt.bloss)c.npcBloss={v:nt.bloss,r:c.round};delete z.tarn;c.npcDurch=nt.durch||0;if(npcF(e).n==='Hextech-Schütze')z.hitze=Math.min(100,(z.hitze||0)+(nt.k==='ueberladener_schuss'?40:20))}
function npcTonAus(c){delete c.npcDurch}
const npcMehr=nt=>(nt.plus?dice(nt.plus[0],nt.plus[1]):0)+(nt.plus2?dice(nt.plus2[0],nt.plus2[1]):0)+nt.flat;
/* Nach einem Treffer: Waffenverzauberung, Gift, Fähigkeit. got ist der Schaden, der wirklich ankam. */
function npcNach(c,e,nt,got,fern){npcEigenNach(c,e,got);npcAnsteckung(c,e,fern,got);if(nt.k&&got>0)techGesehen(nt.k);if(H().hp<=0||e.hp<=0&&!nt.nach)return;const z=npcZ(e),f=npcF(e);
 if(!fern&&z.beistand){delete z.beistand;const licht=hurtHero(dice(1,4),'licht',e,true);clog('Göttlicher Beistand: '+licht+' Licht-Schaden.')}
 if(H().hp>0&&z.klinge>=c.round&&!fern&&got>0){const g=hurtHero(dice(1,6),z.klingeEl,e,true);clog(`${NPC_KLINGE[z.klingeEl]||'Die Klinge'}: ${g} ${EL[z.klingeEl][0]}-Schaden.`)}
 if(H().hp<=0)return;if(z.gift>=c.round&&got>0)npcZustand(e,'poisoned',2);
 if(f.werfer&&fern&&got>0&&npcGearBoltBleedChance(rkTraegt('ruestung'))>0&&npcProz(20))npcZustand(e,'bleeding',2);
 const F=NPC_NACH[nt.nach];if(F&&got>0)F(c,e,got);
 if(nt.k==='wirbelangriff'||nt.k==='rundschlag')for(const a of allyAll(c))if(a.hp>0&&allyAdj(a,e))allyAttacked(c,e,a,1+rnd(20));
 if(f.n==='Duellant'&&!fern){z.schlaege=(z.schlaege||0)+1;if(z.schlaege%2===0&&e.hp>0&&dHero(e)<=1&&!e.scRooted&&gStepAway(e))clog(`${e.name} löst sich mit einem Schritt zurück.`)}}
const NPC_KLINGE={licht:'Segensklinge',feuer:'Flammenklinge',frost:'Frostklinge',blitz:'Sturmklinge',arkan:'Arkane Klinge',natur:'Giftklinge'};
const NPC_NACH={
 stoss:(c,e)=>npcStossHeld(e),langsam:(c,e)=>npcZustand(e,'slowed',2),blut2:(c,e)=>npcZustand(e,'bleeding',2),blut3:(c,e)=>npcZustand(e,'bleeding',3),
 betaeubt:(c,e)=>{const p=npcProbe('KON',npcSG(e,'STR'));if(!p.ok)npcZustand(e,'stunned',1);else clog('Du bleibst bei Sinnen ('+p.t+').')},
 rost1:(c,e)=>npcRost(c,1),rost2:(c,e)=>npcRost(c,2),
 entwaffnet:(c,e)=>{const p=npcProbe('STR',npcSG(e,'STR'));if(p.ok)clog('Du hältst deine Waffe fest ('+p.t+').');else{c.npcHandlos=c.round+1;clog('Deine Waffe wird dir fast aus der Hand geschlagen: −4 auf Waffenangriffe in deinem nächsten Zug ('+p.t+').')}},
 liegt:(c,e)=>{const p=npcProbe('GES',npcSG(e,'GES'));if(p.ok)clog('Du bleibst auf den Beinen ('+p.t+').');else{c.npcTrapProne=true;clog('Du wirst niedergeworfen ('+p.t+').')}},
 fest:(c,e)=>{const p=npcProbe('GES',npcSG(e,'GES'));if(p.ok)clog('Du reißt dich los ('+p.t+').');else npcGearTrapRoot(c)},
 stoerung:(c,e)=>{const p=npcProbe('KON',npcSG(e,'INT'));if(!p.ok&&H().mana>0){const n=Math.min(H().mana,2);H().mana-=n;clog(`Der Störschuss bringt dich aus der Sammlung: −${n} Mana.`)}},
 schritt:(c,e)=>{if(gStepAway(e))clog(`${e.name} setzt sich ab.`)},
 binden:(c,e)=>{hurtHero(2,'phys',e);if(npcProz(25))npcZustand(e,'slowed',1)}};
function npcRost(c,n){c.npcRost=Math.min(4,(c.npcRost||0)+n);U.mc=null;clog(`Deine Rüstung ist angeschlagen: −${c.npcRost} Schutz bis zum Ende des Kampfes.`)}
const npcSchutzMinus=()=>{const c=S?.combat;return c?(c.npcRost||0)+(c.npcDurch||0):0};
/* Ein einzelner Schlag außer der Reihe (Riposte, Abwehrstoß, Schildstoß). Folgt gOpp, nutzt dieselben Ausweich- und Umlenkregeln. */
function npcSchlag(c,e,o={}){if(!npcAktiv(e)||H().hp<=0||e.cond.stunned||e.cond.frozen||!npcRuhig(c)||e.scStasis)return false;
 const m=M(),r1=1+rnd(20),r=e.cond.blinded?Math.min(r1,1+rnd(20)):r1,hit=o.hit||0,tot=r+heldAtk(e)+hit,ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0)-(c.acid||0)-npcHeldBloss(c)+wmAC(e);
 if(r!==20&&(r===1||tot<ac)){cev({k:'emiss',id:e.id});e2('acMiss',{e});gCombat2EnemyHighlight(c,e,'miss');clog(`${e.name}: ${o.name} – verfehlt (${tot} gegen RK ${ac}).`);return true}
 const fern=e.ranged;e.ranged=!!o.fern;try{if(e.ranged&&rolleWeicht(c,e)||heldWeichtAus(c,e,m))return true;const w=o.dice||e.dmg,el=o.el||(o.fern?'phys':e.el);let n=Math.max(1,Math.round((dice(w[0]*(r===20?2:1),w[1])+(o.db??e.db))*(o.mul||1))+(o.plus?dice(o.plus[0],o.plus[1]):0));
  if(typeof spellcraftRedirect==='function'&&spellcraftRedirect(e,n,el))return true;if(typeof vermBild==='function'&&vermBild(e))return true;
  const got=hurtHero(n,el,e,true);gCombat2EnemyHighlight(c,e,got<=0?'blocked':r===20?'critical':'hit',null,el);clog(`${e.name}: ${o.name} trifft${r===20?' kritisch':''} – ${got} ${EL[el][0]}-Schaden.`);if(got>0&&o.nach&&NPC_NACH[o.nach]&&H().hp>0)NPC_NACH[o.nach](c,e,got);return true}finally{e.ranged=fern}}
/* Reaktionen auf den Helden */
function npcHeldFehl(c,e){const f=npcF(e);if(!f||!npcAktiv(e)||dHero(e)>npcReach(e)||npcGearRangedWeapon(e))return;const z=npcZ(e),v=npcV(e);delete z.par;if(z.reaktR===c.round)return;
 const rip=v.a.includes('riposte')&&!(z.cd.riposte>c.round);if(rip||f.n==='Duellant'&&npcProz(25)){z.reaktR=c.round;if(rip)z.cd.riposte=c.round+(f.n==='Duellant'?2:f.n==='Bannmagier'?1:3);npcSchlag(c,e,f.n==='Bannmagier'?{name:'Riposte',hit:2,plus:[1,8]}:{name:'Riposte'})}}
function npcHeldTrifft(c,e){const f=npcF(e);if(!f)return;const z=npcZ(e),v=npcV(e);delete z.par;if(!npcAktiv(e)||H().hp<=0||dHero(e)>1)return;
 if(v.dornen&&z.dornR!==c.round){z.dornR=c.round;const g=hurtHero(dice(...v.dornen),'natur',e);clog(`Dornen: Du erleidest ${g} Schaden.`)}
 npcSplittert(c,e,z,v);if(H().hp<=0)return;npcMoenchKonter(c,e);if(H().hp<=0)return;
 if(f.konterstoss&&z.stossR!==c.round&&npcProz(f.konterstoss)&&npcManaDa(e,2)&&!npcZauberStoert(c,e,'Kraftstoß')){z.stossR=c.round;e.npcProfile.mana-=2;const g=hurtHero(dice(2,6),'arkan',e);clog(`${e.name}: magischer Konter, ${g} Arkan-Schaden.`);if(H().hp>0)npcStossHeld(e)}}
/* Trugbilder mit Rückschlag: wer das Doppel eines Illusionisten zerschlägt, zahlt dafür. */
function npcTrugSchmerz(e){const c=C();if(!npcF(e)?.schmerz||H().hp<=0)return;const g=hurtHero(dice(1,4)+1,'arkan',e);clog(`Mentaler Schmerz: Das Trugbild zerspringt in deinem Kopf, ${g} Arkan-Schaden.`)}
function npcHeldBewegt(c,von,weg){if(!c||c.duel||H().hp<=0)return;npcTorTritt(c);npcMinenTritt(c,weg);if(weg?.length)npcVerstoss('schritt');if(H().hp<=0)return;for(const e of c.en){const f=npcF(e);if(!f||!npcAktiv(e)||e.cond.stunned||e.cond.frozen||e.heldBy||!npcRuhig(c))continue;const z=npcZ(e),v=npcV(e),vor=gDistP(von[0],von[1],e),jetzt=dHero(e);
  if(e.npcZ.pistole===undefined&&f.n==='Pirat'&&npcPistolengruss(c,e))continue;
  if(f.eroeffnung&&!z.einmal.eroeffnung&&npcGearThrowEquipped(e)&&jetzt>1){const p=npcGearThrowPlan(c,e);if(p){z.einmal.eroeffnung=1;if(npcProz(f.eroeffnung)&&npcGearThrowCommit(c,e,p)){npcSchlag(c,e,{name:'Eröffnungswurf',fern:1,dice:p.dice});npcNachziehen(e)}continue}}
  const R=npcReach(e);
  for(const k of ['speerbarriere','abwehrstoss'])if(v.a.includes(k)&&!(z.cd[k]>c.round)&&z.reaktR!==c.round&&R===2&&vor>R&&jetzt<=R){z.reaktR=c.round;z.cd[k]=c.round+(k==='abwehrstoss'?3:1);npcSchlag(c,e,{name:k==='abwehrstoss'?'Abwehrstoß':'Speerbarriere',mul:k==='speerbarriere'&&vor-jetzt>=2?1.5:1});break}
  for(const k of ['deckungsschuss','abwehrschuss'])if(v.a.includes(k)&&!(z.cd[k]>c.round)&&z.reaktR!==c.round&&jetzt<vor){const p=npcGearRangedPlan(c,e);if(p?.kind==='shot'&&npcGearRangedCommit(c,e,p)){z.reaktR=c.round;z.cd[k]=c.round+(k==='deckungsschuss'?4:3);npcSchlag(c,e,{name:k==='deckungsschuss'?'Deckungsschuss':'Abwehrschuss',fern:1,dice:p.dice,el:p.element});break}}
  if(H().hp<=0)return}}
function npcPistolengruss(c,e){const z=npcZ(e),s=e.npcGear,w=s.items.find(i=>i.uid===s.slots.off&&i.def==='pistole');if(!w){z.pistole=0;return false}const a=s.items.find(i=>NPC_GEAR_RUNES.includes(i.def)&&i.units>0);if(!a||gCombat2Line(e,c.g.h)?.blocked!==false)return false;
 if(!npcGearApply(e,{kind:'shot',weapon:w.uid,ammo:a.uid,revision:s.revision}).ok)return false;z.pistole=1;npcSchlag(c,e,{name:'Pistolengruß',fern:1,dice:IT.pistole.dice,el:IT[a.def].el,db:npcMod(e,'GES')});return true}
/* Zweitwaffe ziehen: die nächste Wurfwaffe oder eine echte Nahkampfwaffe. */
function npcNachziehen(e){const s=e.npcGear;if(!e.npcThrowAwaitingWeapon||s.slots.main)return false;const x=s.items.find(i=>Object.hasOwn(NPC_THROW_REACH,i.def))||null;return !!x&&npcGearApply(e,{kind:'equip',slot:'main',uid:x.uid,revision:s.revision}).ok&&(delete e.npcThrowAwaitingWeapon,true)}
function npcZiehe(e,x){return !!x&&e.npcGear.slots.main!==x.uid&&(e.npcGear.slots.off===null||npcGearHands(x.def)===1)&&npcGearApply(e,{kind:'equip',slot:'main',uid:x.uid,revision:e.npcGear.revision}).ok}
const npcNahwaffe=e=>e.npcGear.items.find(i=>IT[i.def].k==='waffe'&&!IT[i.def].ammo&&i.uid!==e.npcGear.slots.main&&i.uid!==e.npcGear.slots.off&&i.dur!==0);
/* ---- Zauber der Gegner: eigene Manakosten, vorhandene Kerne, Gegenzauber, Nullzone und Stille des Helden gelten ---- */
const NPC_ZAUBER={erdstoss:{n:'Erdstoß',el:'erde',dc:[2,6],m:2,k:'dmg'},seuchenfluch:{n:'Seuchenfluch',el:'natur',dc:[1,8],m:2,k:'dmg',cond:'poisoned'},kochendes_blut:{n:'Kochendes Blut',el:'blut',dc:[2,8],flat:4,m:9,k:'dmg'},dornenranken:{kern:'dornen'},lebenskraft:{kern:'natur_heilung'},ahnengeister:{n:'Ahnengeister',el:'natur',dc:[2,6],m:3,k:'heal'}};
const npcKern=k=>{const q=NPC_ZAUBER[k];return q?.kern?CORES[q.kern]:q||CORES[k]};
function npcManaKosten(e,k){const K=npcKern(k);let m=K.m;const z=npcZ(e);if(z.ueber>=C().round&&K.k==='dmg')m=Math.ceil(m*1.5);return m}
const npcManaDa=(e,m)=>(e.npcProfile.mana||0)>=m;
/* Große Zauber erst ab der Stufe, ab der ein Held sie übersteht (gemessen in Probekämpfen). */
const npcReif=(e,k)=>{const K=npcKern(k),s=K.dc[0]*(K.dc[1]+1)/2+(K.flat||0);return e.L>=(s>13?12:s>10?4:1)};
function npcZauberStoert(c,e,name){if(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e)){clog(`Nullzone: ${e.name}s Zauber erstickt.`);return true}if(typeof spellcraftFieldSilenced==='function'&&spellcraftFieldSilenced(e)){clog(`Stillefeld: ${e.name}s Zauber bleibt stumm.`);return true}
 if(npcInNull(c,e.x,e.y)&&npcV(e).k!=='x'){clog(`Die Nullzone erstickt ${e.name}s Zauber.`);return true}
 if(typeof spellcraftCounter==='function'&&spellcraftCounter(e,name))return true;if(c.rc11NullWard){c.rc11NullWard=false;clog('Leerenartefakt: gegnerischer Zauber neutralisiert.');return true}return false}
function npcZahle(e,k){const m=npcManaKosten(e,k),p=e.npcProfile,v=npcV(e),z=npcZ(e);if(npcManaDa(e,m)){p.mana-=m;return true}
 if(v.opfer&&['blutpakt','blutdornen'].includes(k)&&z.opferR!==C().round&&e.hp>v.opfer){z.opferR=C().round;e.hp-=v.opfer;clog(`${e.name} bezahlt mit ${v.opfer} eigenen LP.`);return true}return false}
const npcKannZahlen=(e,k)=>{const m=npcManaKosten(e,k),v=npcV(e);return npcManaDa(e,m)||!!v.opfer&&['blutpakt','blutdornen'].includes(k)&&npcZ(e).opferR!==C().round&&e.hp>v.opfer};
const npcUnheilig=a=>!!(a.undead||a.demon||(a.kind==='summon'&&[C()?.scSummon,C()?.scSummon?.second].some(q=>q&&q.allyId===a.id&&(q.raised||q.key==='todesgriff'||q.key==='daemon'||q.key==='demon')))||['undead','demon','untot','daemon'].includes(a.kind)||['undead','demon'].includes(a.type));
function npcExorzismus(c,e){
 const a=allyAll(c).filter(t=>t.hp>0&&npcUnheilig(t)&&!gCombat2Line(e,[t.x,t.y])?.blocked)
  .sort((a,b)=>gDistP(a.x,a.y,e)-gDistP(b.x,b.y,e))[0];
 if(!a||!npcReif(e,'heiligfeuer'))return;
 return npcWirkt(c,e,'heiligfeuer',K=>{
  const r=1+rnd(20),bonus=combatProficiency(e.L)+npcMod(e,'WEI')-HELDWERT.atkLess;
  if(!attackTargetCheck(a,r,r+bonus).hit){clog(K.n+' verfehlt '+a.name+'.');return}
  const n=dice(K.dc[0]*(r===20?2:1),K.dc[1])+Math.floor(e.L/3);
  if(allyHurt(c,a,Math.round(n*1.25*wxMul(K.el)),K.el,{name:'Läuterung'})&&K.cond&&npcProz(50))allyCond(c,a,K.cond,1);
 });
}
function npcZauber(c,e,k,o={}){const K=npcKern(k),z=npcZ(e),v=npcV(e),f=npcF(e),line=gCombat2Line(e,c.g.h);if(!K||line?.blocked||!npcKannZahlen(e,k)||!npcReif(e,k))return undefined;
 npcZahle(e,k);clog(`✦ ${e.name} wirkt ${K.n}.`);if(npcZauberStoert(c,e,K.n))return'zug';
 if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(`${K.n} trifft ein Trugbild von dir.`);return'zug'}
 if(c.scVeil&&!spellcraftInNullzone('hero')){clog(`${K.n} geht ins Leere: ${e.name} sieht dich nicht.`);return'zug'}
 const m=M(),fern=e.ranged;e.ranged=true;try{const r1=1+rnd(20),r=e.cond.blinded?Math.min(r1,1+rnd(20)):r1,b=combatProficiency(e.L)+npcMod(e,f.zauber)-HELDWERT.atkLess,tot=r+b-(typeof spellcraftAuraMalus==='function'?spellcraftAuraMalus(e):0),ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0)-(c.acid||0)-npcHeldBloss(c)+gCoverPenalty(e,line)+wmAC(e);
  if(r!==20&&(r===1||tot<ac)){cev({k:'emiss',id:e.id});gCombat2EnemyHighlight(c,e,'miss','power',K.el,K.n);clog(`${K.n} verfehlt dich (${tot} gegen RK ${ac}).`);return'zug'}
  if(rolleWeicht(c,e,K.n)||heldWeichtAus(c,e,m,K.n))return'zug';
  let n=dice(K.dc[0]*(r===20?2:1),K.dc[1])+(K.flat||0)+Math.floor(e.L/3)+(v.stapel?z.stapel||0:0);const hc=H().hc||{};
  if(e.variantId==='NPC-029-EXORZIST'&&K.el==='licht'&&npcUnheilig(H()))n*=1.25;
  if(f.ueberladung&&K.el===v.el)n*=1.1;if(z.ueber>=c.round&&K.el===v.el)n*=1.25;if(f.fluchmehr&&hc.cursed)n*=1+f.fluchmehr/100;if(v.blutmehr&&K.el==='blut'&&hc.bleeding)n*=1+v.blutmehr/100;if(v.giftmehr&&K.el==='natur'&&hc.poisoned)n*=1+v.giftmehr/100;
  n=Math.max(1,Math.round(n*wxMul(K.el)));if(c.halve>0)n=Math.ceil(n/2);if(typeof spellcraftRedirect==='function'&&spellcraftRedirect(e,n,K.el))return'zug';
  const got=hurtHero(n,K.el,e,true);gCombat2EnemyHighlight(c,e,got<=0?'blocked':r===20?'critical':'hit','power',K.el,K.n);e2('struck',{e,el:K.el,direct:1,melee:false,phys:false,n:got});clog(`${K.n} trifft dich${r===20?' kritisch':''}: ${got} ${EL[K.el][0]}-Schaden.`);
  if(got>0&&H().hp>0){const spiegel=c.shield>0&&(c.shieldTr||[]).includes('spiegel');
   if(!spiegel){const zu=K.cond;if(zu&&npcProz(['stunned','frozen'].includes(zu)?25:50))npcZustand(e,zu,['stunned','frozen'].includes(zu)?1:zu==='cursed'?3:2);else if(!zu){const ec=ELCOND[K.el];if(ec&&['burning','poisoned','bleeding','stunned'].includes(ec[0])&&Math.random()<ec[1]*.6)npcZustand(e,ec[0],ec[0]==='stunned'?1:2)}}
   if(o.nach)NPC_NACH[o.nach]?.(c,e,got);
   if(k==='kochendes_blut'){npcZustand(e,'slowed',1);if(npcProz(10)){c.npcTechnikSperre=c.round+1;clog('Dein Blut kocht: Waffentechniken sind bis zum Ende deines nächsten Zuges gesperrt.')}}
   if(v.sauger&&z.saugR!==c.round&&e.hp>0){z.saugR=c.round;const a=e.hp;e.hp=Math.min(e.max,e.hp+v.sauger);if(e.hp>a)clog(`${e.name} heilt sich um ${e.hp-a}.`)}
   if(v.sprung&&K.el==='blitz'){const a=allyAll(c).filter(a=>a.hp>0).sort((p,q)=>cheb(p.x,p.y,...c.g.h)-cheb(q.x,q.y,...c.g.h))[0];if(a&&cheb(a.x,a.y,...c.g.h)<=3){clog('Der Blitz springt über.');if(allyHurt(c,a,Math.floor(n/2),'blitz',{name:K.n})&&npcProz(20))allyCond(c,a,'stunned',1)}}}
  if(v.stapel&&K.el==='natur')npcStapel(e);return'zug'}finally{e.ranged=fern}}
function npcStapel(e){const z=npcZ(e),v=npcV(e);if((z.stapel||0)<v.stapel){z.stapel=(z.stapel||0)+1;clog(`${e.name} nimmt die Kraft des Hains auf: +${z.stapel} Schaden.`)}}
function npcWirkt(c,e,k,tu){const K=npcKern(k);if(!K||!npcManaDa(e,npcManaKosten(e,k)))return undefined;npcZahle(e,k);clog(`✦ ${e.name} wirkt ${K.n}.`);if(npcZauberStoert(c,e,K.n))return'zug';tu(K);if(npcV(e).stapel&&K.el==='natur')npcStapel(e);return'zug'}
const npcSchild=(c,e,k)=>{const v=npcV(e);if(v.k==='TEMPELHUETER'){
 const ziel=npcFreunde(e).filter(x=>x.hp<x.max&&!(x.shield>0)&&gDistP(x.x,x.y,e)<=4).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
 if(ziel)return npcWirkt(c,e,k,K=>npcSchildAuf(e,ziel,dice(...K.dc),K.n));
 }if((e.shield||0)>2)return undefined;return npcWirkt(c,e,k,K=>npcSchildAuf(e,e,dice(...K.dc)+(k==='arkanschild'?v.schildplus||0:0),K.n))};
function npcPriesterHeilung(c,e){
 const v=npcV(e),verletzte=npcFreunde(e).filter(x=>!x.undead&&x.hp<x.max/2&&gDistP(x.x,x.y,e)<=4);
 const ziel=verletzte.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||(e.hp<e.max/2?e:null);
 if(!ziel)return;
 return npcWirkt(c,e,'heiligeslicht',K=>{
  const ornat=npcHat(e,'priesterornat'),symbol=npcHat(e,'symbol');
  const bonus=(ornat&&ornat.uid===e.npcGear.slots.armor?IT[ornat.def].fx.heal:0)+(symbol?IT[symbol.def].fx.heal:0);
  const mild=ziel!==e&&v.k==='HOSPITALPRIESTER';
  npcHeile(e,ziel,dice(...K.dc)+bonus+(mild?2:0),mild?'Barmherzigkeit':K.n);
  if(ziel!==e&&v.k==='FELDKAPLAN')npcZ(e).beistand=1;
 });
}
const npcHeilt=(c,e,k)=>{if(e.familyId==='NPC-029')return npcPriesterHeilung(c,e);
 const z=[e,...npcFreunde(e)].filter(x=>x.hp<x.max*.5&&!x.undead&&gDistP(x.x,x.y,e)<=4).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!z)return undefined;return npcWirkt(c,e,k,K=>npcHeile(e,z,dice(...K.dc)+(npcV(e).heilplus||0),K.n))};
/* Nullzone des Nullwächters: 3×3 Felder um den Zielort, drei Runden, auch für seine eigenen Zauber. */
const npcInNull=(c,x,y)=>!!c?.npcNull&&c.npcNull.bis>=c.round&&cheb(x,y,...c.npcNull.m)<=1;
/* Gegenzauber gegen den Helden: Bannmagier (jede Magie) und Kampfmagier (nur ihr Gegenelement). Höchstens ein Versuch je Runde und Kampf-Runde. */
function npcGegenzauber(c,sp,co){if(c)npcVerstoss('zauber');if(!c||c.duel||!co)return false;if(npcInNull(c,...c.g.h)){clog('Die Nullzone schluckt deinen Zauber.');return true}if(npcFluesterStoert(c))return true;if(c.npcKonterR===c.round)return false;
 for(const e of c.en){const f=npcF(e),v=npcV(e);if(!f||!npcAktiv(e)||e.cond.stunned||e.cond.frozen||e.cond.blinded||npcZ(e).konterR===c.round)continue;const bann=v.gegen0!=null,klinge=(v.konter||[]).includes(co.el);if(!bann&&!klinge)continue;const m=bann?11:4;
  if(!npcManaDa(e,m)||dHero(e)>4||gCombat2Line(e,c.g.h)?.blocked)continue;if(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e))continue;
  npcZ(e).konterR=c.round;c.npcKonterR=c.round;e.npcProfile.mana-=m;const n=1+rnd(20),b=combatProficiency(e.L)+npcMod(e,'INT')+(v.gegen0||0)+(v.ketzer&&FORB.includes(co.sc)?v.ketzer:0),sg=13+Math.floor(H().level/3)+Math.max(0,castMod());
  if(n===20||n!==1&&n+b>=sg){gCombat2EnemyHighlight(c,e,'blocked','power','arkan','Gegenzauber');clog(`${e.name} unterbricht deinen Zauber (Gegenzauber ${n+b} gegen ${sg}).`);return true}clog(`${e.name} versucht einen Gegenzauber und scheitert (${n+b} gegen ${sg}).`);return false}
 return false}
/* ---- Gerufene Helfer: höchstens einer je Rufer, keine Erfahrung, keine Beute, sie vergehen mit ihm ---- */
function npcRufe(c,e,o){if(c.en.filter(npcAktiv).length>=6||c.en.some(x=>x.npcHerr===e.id&&x.hp>0))return null;const s=mkEnemy({name:o.name,tier:'normal',element:o.el||'phys',level:Math.max(1,e.L),untot:!!o.untot,fernkampf:!!o.fern});
 s.max=s.hp=Math.max(1,o.hp);s.role=null;s.summon=1;s.npcHerr=e.id;if(o.dmg)s.dmg=o.dmg;if(o.db!=null)s.db=o.db;if(o.totem){s.npcTotem=o.totem;s.bis=c.round+3}
 const z=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&gDistP(x,y,e)<=2)z.push([x,y]);if(!z.length)return null;const p=o.wo&&gFree(...o.wo)?o.wo:pick(z);s.x=p[0];s.y=p[1];s.sz=1;c.en.push(s);gCombat2EnemyHighlight(c,e,'reinforce','power',s.el,'Beschwörung',s.name);return s}
function npcDienerTakt(c){for(const s of c.en)if(s.npcHerr&&s.hp>0){const h=c.en.find(x=>x.id===s.npcHerr);if(npcDaemonFrei(c,s,h))continue;if(!h||h.hp<=0||s.bis&&s.bis<=c.round){s.hp=0;s.fled=1;clog(`${s.name} ${s.npcAbgang||'vergeht'}.`)}}}
function npcTotemZug(c,e){const h=c.en.find(x=>x.id===e.npcHerr);e.npcZaehl=(e.npcZaehl||0)+1;
 if(e.npcTotem==='leben'){const z=c.en.filter(x=>x!==e&&npcAktiv(x)&&x.hp<x.max&&gDistP(x.x,x.y,e)<=2);for(const x of z)x.hp=Math.min(x.max,x.hp+dice(1,4));if(z.length)clog(`${e.name} stärkt ${z.map(x=>x.name).join(', ')}.`)}
 if(e.npcTotem==='sturm'&&e.npcZaehl%3===0&&dHero(e)<=3&&!gCombat2Line(e,c.g.h)?.blocked){const g=hurtHero(dice(2,6),'blitz',e);clog(`${e.name} entlädt sich: ${g} Blitz-Schaden.`)}return true}
/* Kampfrunen: höchstens zwei, sichtbar gelegt, sie zünden im nächsten Gegnerzug auf drei mal drei Feldern. */
function npcRunenTakt(c){if(!c.npcRunen?.length)return;const alle=c.npcRunen;c.npcRunen=[];for(const r of alle){if(r.r>=c.round){c.npcRunen.push(r);continue}const e=c.en.find(x=>x.id===r.von);if(!e||e.hp<=0)continue;if(cheb(r.x,r.y,...c.g.h)<=1){const p=npcProbe('GES',r.sg),n=dice(2,6)+Math.floor(e.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,r.el,e);clog(`Die Rune bricht auf: ${g} ${EL[r.el][0]}-Schaden (${p.t}).`)}else clog('Eine Rune bricht auf, du stehst nicht mehr dort.');if(H().hp<=0)return}}
/* ---- Fähigkeiten: undefined = passt gerade nicht, 'zug' = Zug verbraucht, 'frei' = danach wird noch angegriffen, Objekt = Angriff mit Zusatz ---- */
const npcS=(name,cd,o)=>({name,cd,schlag:o});
// Schall ist ein Schadenstyp. Normale akustische Signale bleiben folgenlos.
function npcSchallAktion(name,mana,radius){
 return {name,cd:1,zauber:true,el:'schall',tu(c,e){
  if(e.familyId!=='NPC-031'||!c.g||!npcManaDa(e,mana)||!npcMusikOffen(c,e))return;
  const [x,y]=c.g.h,quelle={x:e.x,y:e.y};
  const staerke=(x,y)=>spellcraftSoundPropagation(c,quelle,{x,y}).strength;
  const laut=radius&&cheb(e.x,e.y,x,y)>radius?0:staerke(x,y);
  const ziele=radius?allyAll(c).filter(a=>a.hp>0&&cheb(e.x,e.y,a.x,a.y)<=radius)
   .map(a=>[a,staerke(a.x,a.y)]).filter(([,s])=>s>0):[];
  if(!(laut>0)&&!ziele.length)return;
  e.npcProfile.mana-=mana;
  if(npcZauberStoert(c,e,name))return 'zug';
  const wurf=dice(2,6),betrag=s=>Math.max(1,Math.round(wurf*s/100));
  const n=laut>0?hurtHero(Math.round(betrag(laut)*npcSeelenschmerz(e)),'schall',e):0;
  gCombat2EnemyHighlight(c,e,n>0?'hit':'blocked','power','schall',name);
  clog(`${e.name} spielt ${name} – ${n} Schallschaden.`);
  if(n>0){
   npcMelodieTreffer(e);
   if(!radius){c.npcDissonanzBis=c.round+2;clog('Dissonanz: −2 auf Angriff für zwei Runden.')}
  }
  for(const [a,s] of ziele)allyHurt(c,a,betrag(s),'schall',e);
  return 'zug';
 }};
}
const NPC_K={
 erholung:npcLied('Lied der Erholung',5,3),
 mutlied:npcLied('Lied des Mutes',3,1),
 kriegsmarsch:npcLied('Kriegsmarsch',6,2),
 totenklage:npcLied('Totenklage',5,3),
 spott:npcLied('Spott',0,2),
 donnerwirbel:npcSchallAktion('Donnerwirbel',5,2),
 dissonanz:npcSchallAktion('Dissonanz',4,0),
 wuchtschlag:npcS('Wuchtschlag',3,{mul:1.5}),wuchtangriff:npcS('Wuchtangriff',3,{mul:1.5}),schubser:npcS('Schubser',2,{nach:'stoss',nah:1}),gezielter_hieb:npcS('Gezielter Hieb',3,{hit:2}),gezielter_angriff:npcS('Gezielter Angriff',3,{hit:2}),gezielter_stoss:npcS('Gezielter Stoß',3,{hit:2}),
 finte:npcS('Finte',4,{bloss:2}),beinschnitt:npcS('Beinschnitt',4,{nach:'langsam'}),sehnenschnitt:npcS('Sehnenschnitt',4,{nach:'langsam'}),hinterhaeltiger_stich:npcS('Hinterhältiger Stich',3,{plus:[1,4],flanke:1}),
 entwaffnen:npcS('Entwaffnen',5,{nach:'entwaffnet',nah:1}),ruestungsbrecher:npcS('Rüstungsbrecher',5,{nach:'rost1'}),ruestungsbrecher_ritter:npcS('Rüstungsbrecher',5,{nach:'rost2'}),kraftvoller_hieb:npcS('Kraftvoller Hieb',4,{plus:[1,8]}),brutaler_hieb:npcS('Brutaler Hieb',3,{plus:[1,8]}),
 meuchelstich:{...npcS('Meuchelstich',99,{plus:[2,6]}),einmal:1,wenn:(c,e,z)=>z.tarn>c.round||z.r<=1&&(c.round===1||!e.npcGesehen)},
 doppelstich:npcS('Doppelstich',4,{n:2,mul:.75}),doppelfinte:npcS('Doppelfinte',5,{n:2,mul:.75}),blutender_schnitt:npcS('Blutender Schnitt',3,{nach:'blut3'}),zerreissender_hieb:npcS('Zerreißender Hieb',4,{nach:'blut2'}),durchbohren:npcS('Durchbohren',4,{nach:'blut2'}),
 erschuetterung:npcS('Erschütterung',5,{nach:'betaeubt'}),saebelhieb:npcS('Säbelhieb',3,{plus:[1,4]}),dreckiger_tritt:npcS('Dreckiger Tritt',3,{nach:'stoss',nah:1}),distanzstoss:npcS('Distanzstoß',3,{nach:'stoss'}),niederringen:npcS('Niederringen',4,{nach:'liegt'}),stolperangriff:npcS('Stolperangriff',3,{nach:'liegt'}),praezisionsstich:npcS('Präzisionsstich',3,{hit:3}),bindender_schnitt:npcS('Bindender Schnitt',2,{nach:'binden'}),
 wirbelangriff:{...npcS('Wirbelangriff',4,{mul:.75}),wenn:(c,e)=>allyAll(c).some(a=>a.hp>0&&allyAdj(a,e))},rundschlag:{...npcS('Rundschlag',4,{mul:.75}),wenn:(c,e)=>allyAll(c).some(a=>a.hp>0&&allyAdj(a,e))},
 gezielter_schuss:npcS('Gezielter Schuss',3,{hit:2}),praezisionsschuss:npcS('Präzisionsschuss',3,{hit:3}),praezisionsschuss2:npcS('Präzisionsschuss',3,{hit:2}),durchdringender_schuss:npcS('Durchdringender Schuss',4,{durch:1}),panzerbrecher:npcS('Panzerbrecher',4,{durch:2}),doppelschuss:npcS('Doppelschuss',4,{n:2,mul:.75}),beinschuss:npcS('Beinschuss',4,{nach:'langsam'}),festnageln:npcS('Festnageln',5,{nach:'fest'}),schwerer_bolzen:npcS('Schwerer Bolzen',4,{plus:[1,6]}),
 jagdschuss:{...npcS('Jagdschuss',3,{plus:[1,6]}),wenn:()=>!!H().hc?.marked},ueberladener_schuss:npcS('Überladener Schuss',4,{mul:1.5}),stoerschuss:npcS('Störschuss',4,{nach:'stoerung'}),runensalve:{...npcS('Runensalve',4,{n:2,mul:.75}),wenn:(c,e)=>e.npcGear.items.filter(i=>i.def==='pistole').length>1},
 praezisionswurf:npcS('Präzisionswurf',3,{hit:2,wurf:1}),durchdringender_wurf:npcS('Durchdringender Wurf',4,{durch:1,wurf:1}),beintreffer:npcS('Beintreffer',4,{nach:'langsam',wurf:1}),blutender_treffer:npcS('Blutender Treffer',4,{nach:'blut2',wurf:1}),rueckzugswurf:npcS('Rückzugswurf',3,{nach:'schritt',wurf:1}),doppelwurf:{...npcS('Doppelwurf',4,{n:2,mul:.75,wurf:1}),wenn:(c,e)=>e.npcGear.items.filter(i=>i.def===npcGearThrowEquipped(e)?.def).length>1},
 sandwurf:{name:'Sandwurf',cd:4,tu:(c,e)=>npcBlende(c,e,'Sandwurf','GES')},schmutziger_trick:{name:'Schmutziger Trick',cd:5,tu:(c,e)=>npcBlende(c,e,'Schmutziger Trick','GES')},
 einschuechtern:{name:'Einschüchtern',cd:5,tu:(c,e)=>npcFurcht(c,e,'Einschüchtern',2)},kriegsschrei:{name:'Kriegsschrei',cd:5,tu:(c,e)=>npcFurcht(c,e,'Kriegsschrei',3)},
 umgebung:{name:'Wurf mit dem Nächstbesten',cd:3,tu:(c,e)=>{if(dHero(e)<2||dHero(e)>3||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'wirft, was gerade daliegt',fern:1,dice:[1,4],db:npcMod(e,'STR')});return'zug'}},
 rueckzug:{name:'Rückzugsschritt',cd:3,tu:(c,e)=>npcAbsetzen(e,1,npcGearRangedWeapon(e)?1:.5)},gewandter_rueckzug:{name:'Gewandter Rückzug',cd:3,tu:(c,e)=>npcAbsetzen(e,2,.5)},schattenrueckzug:{name:'Schattenrückzug',cd:4,tu:(c,e)=>npcAbsetzen(e,3,.6)},
 taschendiebstahl:{name:'Taschendiebstahl',cd:99,einmal:1,tu:(c,e,z)=>{if(z.einmal?.taschendiebstahl||(dHero(e)>1&&!npcHandNah(c,e))||H().cu<20||!npcRuhig(c))return;const p=npcDiebesprobe(e);if(p.ok)clog(`Du merkst, wie ${e.name} nach deinem Beutel greift (${p.t}).`);else{const n=Math.min(H().cu,Math.max(10,Math.min(50*e.L,Math.round(H().cu*.1))));H().cu-=n;z.beute=(z.beute||0)+n;clog(`${e.name} stiehlt dir ${fm(n)}. Besiege ihn, bevor er entkommt.`)}return'zug'}},
 wachruf:{name:'Wachruf',cd:99,einmal:1,tu:(c,e)=>{if(e.L<3||e.hp>e.max*.6||c.npcWachruf||c.en.filter(npcAktiv).length>=3)return;c.npcWachruf=1;const x=mkEnemy({name:'Stadtwache',tier:'normal',element:'phys',level:e.L}),z=[];for(let i=0;i<gW();i++)for(let j=0;j<gH();j++)if(gFree(i,j)&&cheb(i,j,...c.g.h)>1)z.push([i,j]);if(!z.length)return;[x.x,x.y]=pick(z);x.sz=1;x.role=null;c.en.push(x);gCombat2EnemyHighlight(c,e,'reinforce',null,'phys','Wachruf',x.name);clog(`${e.name} ruft die Wache. Eine weitere Stadtwache kommt dazu!`);return'zug'}},
 festhaltegriff:{name:'Festhaltegriff',cd:4,tu:(c,e)=>{if(dHero(e)>1||c.scRooted>0||!npcRuhig(c)||npcProz(40))return;const p=npcProbe('STR',npcSG(e,'STR'));npcSag(c,e,'Festhaltegriff');if(p.ok)clog(`Du schüttelst ${e.name}s Griff ab (${p.t}).`);else{clog(`${e.name} packt dich (${p.t}).`);npcGearTrapRoot(c)}return'zug'}},
 schildstoss:{name:'Schildstoß',cd:3,tu:(c,e)=>{if(dHero(e)>1||!npcSchildAn(e)||npcProz(40))return;npcSchlag(c,e,{name:'Schildstoß',dice:[1,4],nach:'stoss'});return'zug'}},
 waffenparade:npcHaltungDef('Waffenparade',3,'par',2),meisterparade:npcHaltungDef('Meisterparade',3,'par',3),defensive_haltung:npcHaltungDef('Defensive Haltung',3,'wehr',2),
 schildwall:{name:'Schildwall',cd:5,tu:(c,e,z)=>{if(e.hp>e.max*.6||!npcSchildAn(e))return;z.wall=c.round+1;clog(`${e.name} geht hinter den Schildwall: halber Schaden bis zu seinem nächsten Zug.`);return'zug'}},
 zweiter_atem:{name:'Zweiter Atem',cd:99,einmal:1,tu:(c,e)=>{if(e.hp>e.max*.3)return;npcHeile(e,e,dice(1,10)+e.L,'Zweiter Atem');return'zug'}},letztes_gebet:{name:'Letztes Gebet',cd:99,einmal:1,tu:(c,e)=>{if(e.hp>e.max*.25)return;if(npcZauberStoert(c,e,'Letztes Gebet'))return'zug';npcHeile(e,e,dice(1,8)+e.L,'Letztes Gebet');return'zug'}},
 sturmangriff:{name:'Sturmangriff',cd:4,tu:(c,e)=>npcSturm(c,e,'Sturmangriff',{plus:[1,6]})},ausfallschritt:{name:'Ausfallschritt',cd:4,tu:(c,e)=>npcSturm(c,e,'Ausfallschritt',{})},
 gift_auftragen:{name:'Gift auftragen',cd:99,einmal:1,tu:(c,e,z)=>{const g=npcHat(e,'giftphiole');if(!g||npcAn(e)||!npcVerbrauch(e,g))return;z.gift=c.round+4;clog(`${e.name} streicht Gift auf die Klinge.`);return'zug'}},
 tarnung:{name:'Tarnung',cd:5,tu:(c,e,z)=>{if(dHero(e)<=1||z.tarn>c.round||npcProz(35))return;z.tarn=c.round+2;clog(`${e.name} verschwindet im Schatten: schwerer zu treffen, bis er zuschlägt.`);return'zug'}},
 rauchbombe:{name:'Rauchbombe',cd:99,einmal:1,tu:(c,e,z)=>{const r=npcHat(e,'rauchbombe');if(!r||(!(z.fanatisch&&!npcHat(e,'feuerbombe'))&&(dHero(e)>2||e.hp>e.max*.7))||!npcVerbrauch(e,r))return;clog(`${e.name} wirft eine Rauchbombe.`);if(dHero(e)<=2&&npcRuhig(c)){const p=npcProbe('KON',npcSG(e,'GES'));if(p.ok)clog('Du hältst den Atem an und blinzelst den Rauch weg ('+p.t+').');else npcZustand(e,'blinded',1)}if(!z.fanatisch)npcWeg(e,2);z.tarn=c.round+2;return'zug'}},
 blendpulver:{name:'Blendpulver',cd:99,einmal:1,tu:(c,e)=>{if(!npcHat(e,'blendpulver')||dHero(e)!==1||!['NPC-007','NPC-009'].includes(e.familyId))return;e.npcConsumableIntent='blendpulver';return npcGearConsumableTurn(c,e)?'zug':undefined}},
 rum:{name:'Rum',cd:99,einmal:1,tu:(c,e)=>{if(!npcHat(e,'rumflasche')||npcAn(e)&&!npcGearRangedWeapon(e))return;e.npcConsumableIntent='rumflasche';return npcGearConsumableTurn(c,e)?'zug':undefined}},
 krafttrank:{name:'Krafttrank',cd:4,tu:(c,e,z)=>{const t=npcHat(e,'krafttrank');if(!t||z.kraft>=c.round||npcAn(e)&&npcProz(50)||!npcVerbrauch(e,t))return;z.kraft=c.round+3;clog(`${e.name} trinkt einen Krafttrank.`);return'zug'}},
 enterhaken:{name:'Enterhaken',cd:4,tu:(c,e)=>{if(!npcHat(e,'enterhaken')||dHero(e)<2||dHero(e)>3||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;const p=npcProbe('STR',npcSG(e,'STR'));if(p.ok){clog(`Du hältst gegen ${e.name}s Enterhaken (${p.t}).`);return'zug'}npcStossHeld(e,true);return'frei'}},
 wurfgriff:{name:'Wurfmesser',cd:3,tu:(c,e)=>npcWurfAus(c,e,'wurfmesser')},speerwurf:{name:'Speerwurf',cd:3,tu:(c,e)=>npcWurfAus(c,e,'wurfspeer')},
 // Paladin und Heiler
 segensklinge:{name:'Segensklinge',cd:4,tu:(c,e,z)=>npcKlinge(c,e,z,'segensklinge','licht')},heiligfeuer:{name:'Heiliges Feuer',cd:3,tu:(c,e)=>(e.variantId==='NPC-029-EXORZIST'?npcExorzismus(c,e):undefined)??(npcProz(45)||!npcAn(e)?npcZauber(c,e,'heiligfeuer'):undefined)},
 handauflegung:{name:'Handauflegung',cd:2,tu:(c,e)=>npcHeilt(c,e,'heiligeslicht')},heiligeslicht:{name:'Heiliges Licht',cd:2,tu:(c,e)=>npcHeilt(c,e,'heiligeslicht')},lebenskraft:{name:'Lebenskraft',cd:2,tu:(c,e)=>npcHeilt(c,e,'lebenskraft')},
 goettlicher_schild:{name:'Göttlicher Schild',cd:4,tu:(c,e)=>e.hp<e.max*.8||!npcAn(e)?npcSchild(c,e,'arkanschild'):undefined},
 schutzsegen:{name:'Schutzsegen',cd:4,tu:(c,e)=>{const z=npcFreunde(e).filter(x=>!(x.shield>0)&&dHero(x)<=2)[0];if(!z)return;return npcWirkt(c,e,'arkanschild',()=>npcSchildAuf(e,z,dice(1,6)+Math.ceil(e.L/2),'Schutzsegen'))}},
 exorzismus:{name:'Exorzismus',cd:3,tu:(c,e)=>{const a=allyAll(c).filter(a=>a.hp>0&&(a.undead||a.spirit||a.kind==='summon'))[0];if(!a)return;return npcWirkt(c,e,'heiligeslicht',K=>{clog('Exorzismus!');allyHurt(c,a,dice(2,8),'licht',{name:'Exorzismus'})})}},
 reinigung:{name:'Reinigung',cd:3,tu:(c,e)=>{const B=['burning','poisoned','bleeding','cursed','blinded','slowed','feared'],z=[e,...npcFreunde(e)].find(x=>B.some(k=>x.cond?.[k]));if(!z)return;return npcWirkt(c,e,'heiligeslicht',()=>{const k=B.find(k=>z.cond[k]);spellcraftEnemyWrite(z,k,'clear');clog(`Reinigung: ${z.name} ist nicht mehr ${COND[k].toLowerCase()}.`)})}},
 // Schützen
 schnellladen:{name:'Schnellladen',cd:4,tu:(c,e)=>{const p=npcGearRangedPlan(c,e);if(p?.kind!=='reload'||!npcGearRangedCommit(c,e,p))return;clog(`${e.name} lädt blitzschnell nach.`);return'frei'}},
 /* Der Kryoschütze führt eine zweite Sorte Runenkugeln: Er wechselt, wenn der Held dem geladenen Element widersteht, sonst nur, um die Rüstung zu prüfen. */
 elementwechsel:{name:'Elementwechsel',cd:2,tu:(c,e,z)=>{const p=npcGearRangedPlan(c,e);if(!p||p.kind!=='shot')return;const s=e.npcGear,fest=M().resist,wider=el=>fest.includes(el),a=s.items.find(i=>i.def!==p.ammoDef&&NPC_GEAR_RUNES.includes(i.def)&&i.units>0);
  if(!a||wider(IT[a.def].el)&&!wider(p.element)||wider(IT[a.def].el)===wider(p.element)&&(z.r<2||!npcProz(35)))return;s.items=[a,...s.items.filter(i=>i!==a)];clog(`${e.name} wechselt auf ${IT[a.def].n}.`);return'frei'}},
 markierte_beute:{name:'Markierte Beute',cd:5,tu:(c,e)=>{if(H().hc?.marked||gCombat2Line(e,c.g.h)?.blocked||!npcRuhig(c))return;npcZustand(e,'marked',3);return'frei'}},
 falle_platzieren:{name:'Falle',cd:2,tu:(c,e)=>npcFalle(c,e,false)},schnellplatzierung:{name:'Schnellplatzierung',cd:4,tu:(c,e)=>npcFalle(c,e,true)},
 fernzuender:{name:'Fernzünder',cd:3,tu:(c,e)=>{const t=(c.npcTraps||[]).find(t=>t.owner===e.id&&t.state==='armed'&&['brandfalle','blendfalle','netzfalle'].includes(t.def)&&cheb(t.x,t.y,...c.g.h)<=1);return t&&npcGearTrapRemote(c,e,{uid:t.uid,targetId:'held'})?'zug':undefined}},
 ablenkung:npcS('Ablenkung',4,{hit:2}),
 alchemistischer_wurf:{name:'Alchemistischer Wurf',cd:2,tu:(c,e)=>{if(dHero(e)<1||dHero(e)>4||gCombat2Line(e,c.g.h)?.blocked||!npcRuhig(c))return;const it=e.npcGear.items.find(i=>IT[i.def].use?.throw&&['feuerbombe','giftphiole','weihwasser'].includes(i.def));if(!it||!npcVerbrauch(e,it))return;const w=IT[it.def].use.throw,p=npcProbe('GES',npcSG(e,'GES')),n=dice(...w.d);clog(`${e.name} wirft ${IT[it.def].n} (${p.t}).`);const g=hurtHero(p.ok?Math.ceil(n/2):n,w.el,e);npcSag(c,e,IT[it.def].n);clog(`Du erleidest ${g} ${EL[w.el][0]}-Schaden.`);if(!p.ok&&H().hp>0&&w.cond)npcZustand(e,w.cond,2);return'zug'}},
 // Magier
 elementarklinge:{name:'Elementarklinge',cd:4,tu:(c,e,z)=>npcKlinge(c,e,z,'segensklinge',npcV(e).el)},giftklinge:{name:'Giftklinge',cd:4,tu:(c,e,z)=>npcKlinge(c,e,z,'giftklinge','natur')},
 arkanschild:{name:'Arkaner Schild',cd:3,tu:(c,e)=>npcSchild(c,e,'arkanschild')},runenwall:{name:'Runenwall',cd:4,tu:(c,e)=>npcSchild(c,e,'runenwall')},steinhaut:{name:'Steinhaut',cd:4,tu:(c,e)=>npcSchild(c,e,'steinhaut')},
 lebensband:{name:'Lebensband',cd:2,tu:(c,e)=>e.hp<e.max*.4?npcWirkt(c,e,'lebensband',K=>npcHeile(e,e,dice(...K.dc),K.n)):undefined},
 ahnengeister:{name:'Ahnengeister',cd:4,tu:(c,e)=>{const r=npcHeilt(c,e,'ahnengeister');if(r&&H().hp>0&&dHero(e)<=4)npcZustand(e,'slowed',1);return r}},
 kraftstoss:{name:'Kraftstoß',cd:1,tu:(c,e)=>npcZauber(c,e,'kraftstoss',{nach:'stoss'})},
 untote_erheben:{name:'Untote erheben',cd:3,tu:(c,e)=>{if(c.en.some(x=>x.npcHerr===e.id&&x.hp>0)||!npcManaDa(e,3))return;const l=c.en.find(x=>x.hp<=0&&!x.fled&&!x.yielded&&!x.summon&&!x.undead&&!x.construct&&!x.npcErhoben&&x.x!=null);if(!l)return;e.npcProfile.mana-=3;l.npcErhoben=1;clog(`✦ ${e.name} wirkt Untote erheben.`);if(npcZauberStoert(c,e,'Untote erheben'))return'zug';const a=npcWahl([[0,80],[1,10],[2,10]])[0],s=npcRufe(c,e,{name:a===1?'Knochenmagier':a===2?'Leerenknochen':'Knochenwächter',el:a===1?'frost':a===2?'leere':'phys',untot:1,fern:a>0,hp:Math.ceil(l.max*.6),dmg:a?[1,6]:l.dmg,db:l.db,wo:[l.x,l.y]});if(s)clog(`${l.name} erhebt sich als ${s.name}!`);return'zug'}},
 leichenexplosion:{name:'Leichenexplosion',cd:2,tu:(c,e)=>{const l=c.en.find(x=>x.hp<=0&&!x.fled&&!x.yielded&&!x.summon&&!x.construct&&!x.npcErhoben&&x.x!=null&&gDistP(...c.g.h,x)<=1);if(!l||!npcManaDa(e,3))return;e.npcProfile.mana-=3;l.npcErhoben=1;if(npcZauberStoert(c,e,'Leichenexplosion'))return'zug';const p=npcProbe('GES',npcSG(e,'INT')),n=dice(2,8)+Math.floor(e.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'schatten',e);clog(`✦ ${e.name} sprengt den Leichnam von ${l.name}: ${g} Schatten-Schaden (${p.t}).`);return'zug'}},
 trugzwilling:{name:'Trugzwilling',cd:4,tu:(c,e)=>{if(e.veil||!npcManaDa(e,3))return;e.npcProfile.mana-=3;if(npcZauberStoert(c,e,'Trugzwilling'))return'zug';e.veil={type:Object.keys(VEILN).includes('trugbild')?'trugbild':Object.keys(VEILN)[0],level:1};npcZ(e).trug=c.round+3;clog(`✦ ${e.name} steht plötzlich doppelt da: Die Hälfte deiner Angriffe geht ins Trugbild.`);return'zug'}},
 kampfrune:{name:'Kampfrune',cd:2,tu:(c,e)=>{if((c.npcRunen||[]).filter(r=>r.von===e.id).length>=2||!npcManaDa(e,3)||dHero(e)>5)return;e.npcProfile.mana-=3;if(npcZauberStoert(c,e,'Kampfrune'))return'zug';const el=npcV(e).elrune?pick(['feuer','frost','blitz']):'arkan';(c.npcRunen??=[]).push({von:e.id,x:c.g.h[0],y:c.g.h[1],r:c.round,el,sg:npcSG(e,'INT')});clog(`✦ ${e.name} zeichnet eine ${EL[el][0]}-Rune unter deine Füße. Geh dort weg, bevor sie aufbricht!`);return'zug'}},
 bannsiegel:{name:'Siegelrune',cd:4,tu:(c,e)=>npcBann(c,e,4,'Siegelrune')},gezielter_bann:{name:'Gezielter Bann',cd:3,tu:(c,e)=>npcBann(c,e,10,'Gezielter Bann')},
 nullzone:{name:'Arkane Nullzone',cd:6,tu:(c,e)=>{if(!npcManaDa(e,8)||c.npcNull?.bis>=c.round||!npcHeldZaubert(c)||npcFreunde(e).some(x=>npcF(x)?.zauber&&cheb(x.x,x.y,...c.g.h)<=1))return;e.npcProfile.mana-=8;if(npcZauberStoert(c,e,'Arkane Nullzone'))return'zug';c.npcNull={m:[...c.g.h],bis:c.round+3,von:e.id};clog(`✦ ${e.name} spannt eine Nullzone um dich: Auf drei mal drei Feldern erstickt drei Runden lang jede Magie, auch seine. Verlass sie oder kämpfe mit der Waffe.`);return'zug'}},
 geisterbegleiter:{name:'Geisterbegleiter',cd:4,tu:(c,e)=>{if(c.en.some(x=>x.npcHerr===e.id&&x.hp>0)||!npcManaDa(e,4))return;e.npcProfile.mana-=4;if(npcZauberStoert(c,e,'Geisterbegleiter'))return'zug';const s=npcRufe(c,e,{name:'Geisterwolf',el:'natur',hp:6+2*e.L,dmg:[1,6],db:Math.floor(e.L/3)});if(s)clog(`✦ ${e.name} ruft einen Geisterwolf.`);return'zug'}},
 totem:{name:'Totem',cd:4,tu:(c,e)=>{if(c.en.some(x=>x.npcHerr===e.id&&x.hp>0)||!npcManaDa(e,4))return;e.npcProfile.mana-=4;if(npcZauberStoert(c,e,'Totem'))return'zug';const art=[e,...npcFreunde(e)].some(x=>x.hp<x.max*.6)?'leben':'sturm',s=npcRufe(c,e,{name:art==='leben'?'Lebenstotem':'Sturmtotem',el:art==='leben'?'natur':'blitz',hp:10,totem:art});if(s)clog(`✦ ${e.name} stellt ein ${s.name} auf (10 LP, drei Runden).`);return'zug'}},
 wolfsgestalt:{name:'Wolfsgestalt',cd:99,einmal:1,tu:(c,e,z)=>{if(dHero(e)>2&&e.hp>e.max*.6||!npcManaDa(e,3))return;e.npcProfile.mana-=3;if(npcZauberStoert(c,e,'Wolfsgestalt'))return'zug';z.wolf=1;clog(`✦ ${e.name} wird zum Wolf: schneller Biss, aber keine Zauber mehr.`);return'zug'}},
};
for(const k of ['funke','frostsplitter','funkenkugel','feuerball','feuersturm','seelenfrost','gewitter','hexblitz','erdstoss','dampfstoss','sturmruf','klingensturm','trugbild','verwirrung','loafluch','fluchnadel','leerenblitz','leerenblick','seuchenfluch','todesgriff','tiergeist','dornenranken','giftnebel','blutdornen','blutpakt','kochendes_blut'])NPC_K[k]={name:k,cd:k==='kochendes_blut'?4:npcKern(k)?.m>=3?2:0,zauber:1,tu:(c,e)=>npcZauber(c,e,k)};
function npcHaltungDef(name,cd,feld,n){return{name,cd,tu:(c,e,z)=>{if(e.hp>e.max*.75||npcGearRangedWeapon(e)||!e.npcGear.slots.main)return;z[feld]=n;clog(`${e.name}: ${name}, +${n} RK ${feld==='par'?'gegen deinen nächsten Angriff':'bis zu seinem nächsten Zug'}.`);return'frei'}}}
function npcBlende(c,e,name,stat){if(dHero(e)>1||H().hc?.blinded||!npcRuhig(c))return;const p=npcProbe(stat,npcSG(e,'GES')-2);npcSag(c,e,name);if(p.ok)clog(`${e.name}: ${name}. Du wendest den Kopf ab (${p.t}).`);else{clog(`${e.name}: ${name} (${p.t}).`);npcZustand(e,'blinded',1)}return'zug'}
function npcFurcht(c,e,name,r){if(dHero(e)>r||H().hc?.feared)return;const p=npcProbe('WEI',npcSG(e,'STR')-2);npcSag(c,e,name);if(p.ok)clog(`${e.name}: ${name}. Das beeindruckt dich nicht (${p.t}).`);else{clog(`${e.name}: ${name} (${p.t}).`);npcZustand(e,'feared',2)}return'zug'}
function npcAbsetzen(e,n,unter){if(dHero(e)>1||e.hp>e.max*unter||e.scRooted||e.heldBy)return;const k=npcWeg(e,n);if(!k)return;clog(`${e.name} setzt sich ${k===1?'einen Schritt':k+' Felder'} ab.`);return npcGearRangedWeapon(e)?'frei':'zug'}
function npcSturm(c,e,name,o){const R=npcReach(e),d=dHero(e);if(d<=R+1||d>R+npcSchritt(e)+1||e.scRooted||e.heldBy)return;const mv=gMoveEnemyToward(e,npcSchritt(e)+1,R);if(!mv)return;e.mvR=c.round;clog(`${e.name} stürmt heran.`);if(dHero(e)>R)return'zug';return{...o,k:name}}
function npcWurfAus(c,e,def){const x=e.npcGear.items.find(i=>i.def===def&&i.uid!==e.npcGear.slots.main),d=dHero(e);if(!x||d<2||d>NPC_THROW_REACH[def]||gCombat2Line(e,c.g.h)?.blocked||!npcRuhig(c))return;const n=npcGearClone(e.npcGear);n.items=n.items.filter(i=>i.uid!==x.uid);n.revision++;if(!npcGearValid(n))return;e.npcGear=n;(c.npcGround??=[]).push({from:e.id,item:x,x:c.g.h[0],y:c.g.h[1],round:c.round});npcSchlag(c,e,{name:IT[def].n,fern:1,dice:IT[def].dice,db:npcMod(e,IT[def].st)});return'zug'}
function npcKlinge(c,e,z,k,el){if(z.klinge>=c.round||npcAn(e)&&npcProz(50)||!e.npcGear.slots.main)return;return npcWirkt(c,e,k,()=>{z.klinge=c.round+3;z.klingeEl=el;clog(`${NPC_KLINGE[el]}: +1W6 ${EL[el][0]}-Schaden für drei Runden.`)})}
function npcFalle(c,e,schnell){if(typeof npcGearTrapPlanner==='function'&&!npcGearTrapPlanner())return;const it=e.npcGear.items.find(i=>Object.hasOwn(NPC_TRAP_PROFILES,i.def));if(!it||dHero(e)<1||(c.npcTraps||[]).filter(t=>t.owner===e.id&&t.state==='armed').length>=2)return;const f=gNb(e.x,e.y).filter(([x,y])=>gFree(x,y)).sort((a,b)=>cheb(...a,...c.g.h)-cheb(...b,...c.g.h))[0];if(!f)return;const q={kind:schnell?'quick':'place',uid:it.uid,x:f[0],y:f[1],revision:e.npcGear.revision};if(schnell&&e.familyId!=='NPC-017')return;return npcGearTrapPlace(c,e,q,schnell)?schnell?'frei':'zug':undefined}
const npcHeldZaubert=c=>c.wmSpellR>=c.round-1||(S.spells||[]).length>2&&H().mana>=2;
function npcBann(c,e,m,name){const ziel=c.shield>0?'schild':c.buff?.r>0?'staerkung':c.scVeil?'schleier':c.decoy>0?'trug':null;if(!ziel||!npcManaDa(e,m)||dHero(e)>4)return;e.npcProfile.mana-=m;clog(`✦ ${e.name} wirkt ${name}.`);if(npcZauberStoert(c,e,name))return'zug';
 const n=1+rnd(20)+combatProficiency(e.L)+npcMod(e,'INT'),sg=12+Math.floor(H().level/3);if(n<sg){clog(`Der Bann gleitet ab (${n} gegen ${sg}).`);return'zug'}
 if(ziel==='schild'){spellcraftShieldConsume(c,c.shield);clog('Dein Schild zerfällt.')}else if(ziel==='staerkung'){c.buff.r=0;clog('Deine Stärkung erlischt.')}else if(ziel==='schleier'){delete c.scVeil;clog('Dein Schleier zerreißt.')}else{c.decoy=0;clog('Deine Trugbilder vergehen.')}
 const v=npcV(e),z=npcZ(e);if(v.rueck&&z.rueckR!==c.round){z.rueckR=c.round;e.npcProfile.mana=Math.min(e.npcProfile.manaMax,e.npcProfile.mana+v.rueck);clog(`${e.name} gewinnt ${v.rueck} Mana zurück.`)}return'zug'}
/* ---- Der Zug ---- */
const npcSchritt=e=>{const f=npcF(e);if(!f)return e.cond.slowed||e.cond.chilled?1:e.npcMv||2;let n=f.mv+(e.marschBis>=C().round?1:0)+(npcZ(e).wild?1:0)+(f.n==='Berserker'&&e.hp<=e.max*.25?1:0)+(npcZ(e).wolf?1:0);if(e.cond.slowed||e.cond.chilled)n--;return Math.max(1,n)};
/* Wie viele Fähigkeiten jemand beherrscht: eine auf Stufe 1, je zwei Stufen eine mehr. Zauberkundige kennen ihr ganzes Fach. */
const npcKoennen=e=>{const f=npcF(e),v=npcV(e),frei=v.a.filter(k=>['zweiter_atem','letztes_gebet','rum','krafttrank','rauchbombe','blendpulver','wachruf','taschendiebstahl','untote_erheben'].includes(k)),rest=v.a.filter(k=>!frei.includes(k));return f.zauber||f.fallen||f.pfeile?v.a:[...frei,...rest.slice(0,1+Math.floor(e.L/2))]};
function npcEnde(c,e,f){const z=npcZ(e),p=e.hp/e.max*100;if(e.ez||!f.flucht||p>=f.flucht||z.mut===c.round)return false;z.mut=c.round;
 const allein=!npcFreunde(e).length,ch=allein?.5:.3;if(Math.random()>=ch)return false;
 const weg=['Dieb','Meuchler','Jäger','Fallensteller'].includes(f.n)||z.beute>0||npcProz(35);
 if(weg&&!e.scRooted&&!e.heldBy){e.fled=1;e.hp=0;gCombat2EnemyHighlight(c,e,'escape',null,e.el,'Flucht',e.name);clog(`💨 ${e.name} flieht${z.beute?' mit deinem Geld ('+fm(z.beute)+')':''}!`);return true}
 e.yielded=1;e.hp=0;if(z.beute){H().cu+=z.beute;clog(`${e.name} gibt dir ${fm(z.beute)} zurück.`);z.beute=0}gCombat2EnemyHighlight(c,e,'surrender',null,e.el,'Kapitulation',e.name);clog(`🏳 ${e.name} wirft die Waffe weg und ergibt sich.`);return true}
function npcTrank(c,e){const z=npcZ(e);if(e.hp<e.max*.4){const t=npcHat(e,'heiltrank');if(t&&npcVerbrauch(e,t)){const h=IT.heiltrank.use.heal;npcHeile(e,e,dice(h[0],h[1])+h[2],'Heiltrank');return true}}
 if(npcF(e).zauber&&e.npcProfile.mana<2){const t=npcHat(e,'manatrank');if(t&&npcVerbrauch(e,t)){e.npcProfile.mana=Math.min(e.npcProfile.manaMax,e.npcProfile.mana+IT.manatrank.use.mana);clog(`${e.name} trinkt einen Manatrank.`);return true}}return false}
/* true: Der Zug ist verbraucht. false: Es folgt der gewöhnliche Weg (vorrücken, angreifen), z.ton trägt die gewählte Fähigkeit. */
function npcZug(c,e,still){
 if(e.npcTotem)return npcTotemZug(c,e);const f=npcF(e);if(!f)return false;const z=npcZ(e),v=npcV(e);z.r++;delete z.ton;delete z.wehr;z.bewegt=z.pos&&(z.pos[0]!==e.x||z.pos[1]!==e.y);z.pos=[e.x,e.y];
 if(e.veil&&z.trug&&z.trug<=c.round){e.veil=null;delete z.trug}
 if(f.n==='Duellant'&&!e.cond.blinded)z.duell=(z.duell||0)+1;if(f.n==='Hextech-Schütze')z.hitze=Math.max(0,(z.hitze||0)-15);
 if(f.n==='Berserker'&&(c.npcGefallen||0)>(z.gesehen||0)){z.gesehen=c.npcGefallen;z.rausch=c.round+2;clog(`${e.name} gerät in Kampfrausch!`)}
 npcSpezialVorn(e);
 if(e.familyId==='NPC-031')return npcBardenZug(c,e,z,v,still);
 if(e.familyId==='NPC-030')return npcAlchemie(c,e,z,v);
 if(NPC_EIGEN[e.familyId]?.(c,e))return true;
 if(f.werfer)npcNachziehen(e);if(npcEnde(c,e,f))return true;if(!npcAktiv(e))return true;if(npcTrank(c,e))return true;
 if(e.familyId==='NPC-003'&&!still&&dHero(e)>1&&npcHandRufen(c,e))return true;
 if(f.n==='Hextech-Schütze'&&z.hitze>=80){z.hitze=Math.max(0,z.hitze-40);clog(`${e.name} kühlt die Pistole.`);return true}
 if(f.ueberladung&&e.hp<e.max*.25&&!z.einmal.ueber){z.einmal.ueber=1;z.ueber=c.round+2;clog(`${e.name} überlädt sich mit ${EL[v.el][0]}: zwei Runden lang stärkere, teurere Zauber.`)}
 if(z.wolf){e.dmg=[1,6];e.db=1+Math.max(npcMod(e,'STR'),2);e.ranged=false}
 const magier=!!f.zauber&&f.n!=='Paladin'&&!z.wolf&&v.k!=='INQUISITOR',nahkaempfer=['FELDKAPLAN','TEMPELHUETER'].includes(v.k)||['Kampfmagier'].includes(f.n)||v.k==='NULLWAECHTER'&&c.npcNull?.bis>=c.round;
 // Fernkämpfer und Magier halten Abstand
 if((npcGearRangedWeapon(e)||magier&&!nahkaempfer&&npcManaDa(e,2))&&dHero(e)<=1&&!e.scRooted&&!e.heldBy){const w=npcGearRangedWeapon(e);if(w&&e.hp>e.max*.5&&npcProz(35)&&npcNahwaffe(e)&&npcZiehe(e,npcNahwaffe(e)))clog(`${e.name} zieht ${IT[e.npcGear.items.find(i=>i.uid===e.npcGear.slots.main).def].n}.`);else if(npcProz(60)&&npcWeg(e,1))clog(`${e.name} weicht zurück.`)}
 if(npcGearRangedWeapon(e)&&e.L<3&&z.r===1&&dHero(e)>1){clog(`${e.name} legt auf dich an.`);return true}
 if(npcGearRangedWeapon(e)){const p=npcGearRangedPlan(c,e);if(!p){const w=npcGearRangedWeapon(e),mr=npcGearAmmoRule(w.def),leer=!e.npcGear.items.some(i=>mr.ids.includes(i.def)&&!i.npcArrow&&!i.npcBolt&&i.units>0);if(leer){if(npcNahwaffe(e)&&npcZiehe(e,npcNahwaffe(e))){clog(`${e.name} ist die Munition ausgegangen und zieht ${IT[e.npcGear.items.find(i=>i.uid===e.npcGear.slots.main).def].n}.`);return true}e.fled=1;e.hp=0;clog(`💨 ${e.name} hat nichts mehr zu schießen und sucht das Weite.`);return true}
   const al=e.ranged;e.ranged=true;const t=gCombat2EnemyTactic(e)||gStepAway(e);e.ranged=al;clog(t?`${e.name} sucht eine freie Schusslinie.`:`${e.name} hat keine freie Schusslinie.`);return true}}
 const eid=e.npcZiel&&allyAll(c).find(a=>a.id===e.npcZiel&&a.hp>0);if(eid&&allyAdj(eid,e)&&npcNahOk(e)){allyAttacked(c,e,eid,1+rnd(20));return true}
 for(const k of npcKoennen(e)){const K=NPC_K[k];if(!K||e.technikSperre>=c.round&&!K.zauber||z.cd[k]>c.round||K.einmal&&z.einmal[k]||still&&(K.zauber||f.zauber&&!K.schlag)||z.wolf&&!K.schlag)continue;if(K.wenn&&!K.wenn(c,e,z))continue;
  if(K.schlag){const o=K.schlag;if(!npcKannSchlagen(e)||!K.einmal&&npcProz(30)||o.nah&&dHero(e)>1||o.flanke&&!(gFlankHero(e)||blickOffen(e))||o.wurf&&!npcGearThrowPlan(c,e))continue;z.ton={k,name:K.name,cd:K.cd,einmal:K.einmal,...o};return false}
  const spur=techSpur(),r=K.tu(c,e,z);if(r===undefined)continue;techGesehen(k,techSpuerbar(spur)?2:1);z.cd[k]=c.round+K.cd;if(K.einmal)z.einmal[k]=1;if(r==='zug'||e.hp<=0||H().hp<=0)return true;if(r==='frei')continue;if(typeof r==='object'){z.ton={name:K.name,cd:K.cd,...r,k};return false}}
 if(v.k==='HOSPITALPRIESTER'&&npcManaDa(e,2)&&npcFreunde(e).length&&dHero(e)>1)return true;
 // Magier ohne passenden Zauber: Waffe, notfalls Nahkampf
 return false}
const npcNahOk=e=>!npcGearRangedWeapon(e)&&!npcGearThrowEquipped(e);
/* Besondere Pfeile zuerst, sobald die Jägerregeln geladen sind; bis dahin die gewöhnlichen. */
function npcSpezialVorn(e){const s=e.npcGear;if(!s)return;const da=i=>i.npcArrow?npcGearArrowAvailable(i.npcArrow):!!i.npcBolt;const v=s.items.filter(da);const rest=s.items.filter(i=>!da(i)),spaet=rest.filter(i=>i.npcArrow),l=[...v,...rest.filter(i=>!i.npcArrow),...spaet];if(l.some((x,i)=>x!==s.items[i]))s.items=l}
/* Ein Gegner fällt: Kampfrausch der Berserker, Vergeltungseid der Ritter, gestohlenes Geld. */
function npcGefallen(c,e,taeter){if(!c)return;const f=npcF(e);if(f?.n==='Ritter'&&taeter?.id)for(const x of c.en)if(x!==e&&npcAktiv(x)&&npcF(x)===f){x.npcZiel=taeter.id;clog(`${x.name} schwört Vergeltung an ${taeter.name}.`)}
 npcWareAb(c,e);npcRaubAb(c,e);npcKasseAb(c,e);const z=e.npcZ;if(z?.beute&&!e.fled){H().cu+=z.beute;clog(`Du nimmst dir dein Geld zurück: ${fm(z.beute)}.`);z.beute=0}}
/* Zu Beginn der Gegnerphase: Zustände des Helden, Runen, gerufene Helfer. */
function npcPhase(c){npcHeldTick(c);npcBardenTakt(c);npcRunenTakt(c);npcEigenTakt(c);npcDienerTakt(c);for(const e of c.en){if(e.npcProfile&&e.hp<=0&&!e.npcAbgerechnet){e.npcAbgerechnet=1;npcGefallen(c,e,e.npcTaeter)}if(e.npcProfile&&e.hp>0){const v=npcV(e),z=npcZ(e);if(v.blutwall&&!z.einmal.blutwall&&e.hp<e.max*.5){z.einmal.blutwall=1;npcSchildAuf(e,e,dice(1,6),'Blutwall')}}}}
/* Falke 27 von 100 wie abgenommen; Jagdhund und Luchs teilen sich den Rest mit dem Wolf. */
const NPC_TIERE=[{n:'Jagdfalke',wen:'einen Jagdfalken',g:27,hp:L=>4+L,dmg:[1,4],db:()=>0},{n:'Jagdwolf',wen:'einen Jagdwolf',g:28,hp:L=>5+2*L,dmg:[1,6],db:L=>Math.floor(L/3)},{n:'Jagdhund',wen:'einen Jagdhund',g:30,hp:L=>6+2*L,dmg:[1,4],db:L=>Math.floor(L/3)},{n:'Luchs',wen:'einen Luchs',g:15,hp:L=>4+2*L,dmg:[1,6],db:L=>1+Math.floor(L/4)}];
/* Tier des Jägers und vorbereitete Fallen stehen schon da, wenn der Kampf beginnt. */
function npcAufstellung(c){if(c.npcGewarnt)clog('Ein Spion hat sie gewarnt: Sie sind einer mehr.');for(const e of [...c.en]){const f=npcF(e),v=npcV(e);if(!f||e.x==null)continue;if(v.tierart)npcTierDazu(c,e,v);if(v.tier&&npcProz(v.tier)){const T=npcWahl(NPC_TIERE.map(t=>[t,t.g]))[0],s=npcRufe(c,e,{name:T.n,el:'phys',hp:T.hp(e.L),dmg:T.dmg,db:T.db(e.L)});if(s)clog(`${e.name} hat ${T.wen} dabei.`)}}}
/* Echo der Familie: drei Prozent, nur vorhandene Echos mit passender Art, höchstens eines. */
function npcEcho(c,e){const f=npcF(e);if(!f||e.tier==='elite'||!(f.echo||f.echoId)||U.echoOffer||!npcProz(3*M().echo))return;const frei=k=>ECHO[k]&&!ECHO_VERBORGEN.includes(k)&&!echoOwned(k);const L=f.echoId&&frei(f.echoId)?[f.echoId]:f.echo?Object.keys(ECHO).filter(k=>frei(k)&&ECHO[k][4]!=='L'&&f.echo.some(t=>JSON.stringify(ECHO[k][2]||{}).includes('"'+t+'"')||(ECHO[k][3]||[]).includes(t))):[];if(L.length)offerEcho(pick(L),e.name)}
/* Mehr als acht Bezeichnungen: jeden Tag ein anderer Ausschnitt, damit alle Familien einmal an die Reihe kommen. */
const npcAuswahlTag=l=>{if(l.length<=8)return l;const s=((Math.max(1,Math.floor(S.day||1))-1)*3)%l.length;return[...l.slice(s),...l.slice(0,s)].slice(0,8)};
/* Für den Spielleiter: welche Leute hier gewöhnlich Ärger machen. Nur die Bezeichnungen, keine Werte. */
function npcHinweisDM(){const L=H()?.level||1,l=Object.values(NPC_FAM).filter(f=>f.orte.includes(S.loc)&&f.min<=L+1).map(f=>f.n);if(l.includes('Alchemist')){l.splice(l.indexOf('Alchemist'),1);l.unshift('Alchemist')}
 if(S.loc==='tempel'&&L>=NPC_FAM['NPC-028'].min)l.push('Exorzist der Zwölf');return l.length?` Gewöhnliche Gegner hier heißen z. B. ${npcAuswahlTag(l).join(', ')}; nimm für Gegner ohne eigenen Namen genau solche Bezeichnungen (tier normal), dann bringen sie passende Ausrüstung und Kampfweise mit.${S.loc==='tempel'&&L>=NPC_FAM['NPC-028'].min?' Nur für einen ausdrücklich vorgesehenen Sondereinsatz als einzigen Gegner „Kirchliches Einsatzkommando“ angeben.':''}`:''}
/* Fester Stand der Speerkämpfer: von vorn nicht zu verschieben, Flanke und Rücken mit Widerstand; Zauber der Kraft wirken wie gewohnt. */
function npcStandfest(c,t,src){const f=npcF(t);if(!f||f.n!=='Speerkämpfer'||t.cond.stunned||t.cond.frozen||t.hp<=0||U.e2src?.kind==='spell')return false;const m=blickMitte(t),[hx,hy]=c.g.h,v=blickOk(t.f)?((hx-m[0])*t.f[0]+(hy-m[1])*t.f[1]):1;if(v>0||npcProz(10)){clog(`${t.name} steht fest und lässt sich nicht verschieben.`);return true}return false}
/* Für Analyse und Gegenzauber des Helden: welche Zauber dieser Gegner beherrscht. */
function npcZauberListe(e){const v=npcV(e);if(!v||!npcF(e).zauber)return[];return v.a.filter(k=>e.familyId==='NPC-029'?!!npcKern(k):npcKern(k)||!NPC_K[k]?.schlag&&!['riposte','waffenparade','schildstoss','rauchbombe','letztes_gebet','krafttrank'].includes(k)).map(k=>({id:'npc-'+k,name:npcKern(k)?.n||NPC_K[k]?.name||k,element:NPC_K[k]?.el||npcKern(k)?.el||v.el||'arkan'}))}
/* Was man einem Gegner ansieht: Art, Waffe, Schild, Rüstung und Haltung. Keine Zahlen. */
function npcChips(e){if(e.npcTrug){const o=C().en.find(x=>x.id===e.npcHerr);return(o?npcChips(o):'')+(e.npcEntlarvt?'<span class="chip">nur ein Trugbild</span>':'')}const f=npcF(e);if(!f)return e.npcGeist?'<span class="chip">besessen</span>':'';const v=npcV(e),s=e.npcGear,z=npcZ(e),r=C().round,g=k=>{const i=s.items.find(i=>i.uid===s.slots[k]);return i?IT[i.def].n:''};const h=[z.par?'in Parade':'',z.wehr?'in Deckung':'',z.wall>=r?'Schildwall':'',z.tarn>r?'im Schatten':'',z.klinge>=r?NPC_KLINGE[z.klingeEl]:'',z.wolf?'Wolfsgestalt':'',...npcEigenChips(C(),e,z),e.shield>0?'Schild '+e.shield:''].filter(Boolean);
 return`<span class="chip">${esc([v.n,z.wolf?'':g('main')||npcNatur(e)||'unbewaffnet',g('off'),g('armor')].filter(Boolean).join(' · '))}</span>${h.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}`}
/* Absicht: Zauberkundige und Schützen rücken nicht vor. */
function npcAbsicht(e){if(e.cond.stunned||e.cond.frozen)return'';if(e.npcBanner)return'<span class="chip">'+NPC_BANNER[e.npcBanner]+'</span>';if(e.npcGeraet)return`<span class="chip" title="Absicht">${NPC_GERAET_TEXT[e.npcGeraet]||(e.npcGeraet==='spule'?e.npcLaedt?'⚠ entlädt sich':'lädt sich auf':e.npcGeraet==='drohne'?'✦ schwirrt heran':'➶ schießt')}</span>`;const f=npcF(e);if(!f)return'';const q=npcEigenAbsicht(C(),e,npcZ(e));if(q)return`<span class="chip" title="Absicht">${q}</span>`;if(npcGearRangedWeapon(e))return'<span class="chip" title="Absicht">➶ schießt</span>';if(f.zauber&&!['Paladin','Kampfmagier'].includes(f.n)&&!npcZ(e).wolf&&npcManaDa(e,2))return'<span class="chip" title="Absicht">✦ zaubert</span>';return''}
/* Feldzeichen: Kampfrune (Ring im Farbton des Elements, drei mal drei Felder) und Nullzone. */
function npcFeld(c,x,y){let o=npcKreisZeichen(c,x,y);for(const q of c.npcRunen||[]){if(cheb(x,y,q.x,q.y)>1)continue;const f=EL[q.el][1];o+=q.x===x&&q.y===y?`<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:${f}"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="31" stroke-dasharray="3 6"/><path d="M50 16 79 67H21ZM50 84 21 33h58Z"/><circle cx="50" cy="50" r="6"/></svg>`:`<span class="npc-runenfeld" aria-hidden="true" style="color:${f}"></span>`}
 if(npcInNull(c,x,y))o+='<span class="npc-null" aria-hidden="true"></span>';return o}
/* Kurzbeschreibung für die Gegneranzeige. */
function npcZeile(e){const f=npcF(e);if(!f)return'';const v=npcV(e),s=e.npcGear,w=s.items.find(i=>i.uid===s.slots.main),o=s.items.find(i=>i.uid===s.slots.off),r=s.items.find(i=>i.uid===s.slots.armor),q=npcProfileDefense(e);return[v.n,...(e.familyId==='NPC-031'?[IT[v.extra[0][0]].n,v.passiv,e.npcZ.diebisch?'diebisch':'',e.npcZ.romantisch?'romantisch':'']:[]),e.familyId==='NPC-030'?s.items.filter(it=>IT[it.def]?.k==='trank').length+' Vorräte':'',w?IT[w.def].n:npcNatur(e)||'unbewaffnet',o?IT[o.def].n:'',r?IT[r.def].n:'',`RK ${e.ac+npcRk(e)}`,q?.percent?`Schutz ${q.percent} %`:'' ].filter(Boolean).join(' · ')}

// NPC-030 – Gefahrenanzeige und Schaden verwenden dieselben Felder.
function npcFanatisch(e){
 if(e.variantId!=='NPC-030-BOMBENMEISTER'||Object.hasOwn(e.npcZ,'fanatisch'))return;
 e.npcZ.fanatisch=npcProz(5);
 if(e.npcZ.fanatisch)e.name='Fanatisch · '+e.name;
}
function npcKreuz(c,e){
 const cells=new Set([gk(e.x,e.y)]),arena=c.g.combat2;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<=4;i++){
  const x=e.x+i*dx,y=e.y+i*dy;
  if(!inG(x,y)||gTer(x,y)==='wall'||arena?.tiles?.some(t=>t.x===x&&t.y===y&&t.blocksSight)||
    arena?.objects?.some(o=>o.x===x&&o.y===y&&o.objectId==='wall'&&o.hp!==0&&!['destroyed','removed','ash'].includes(o.state)))break;
  cells.add(gk(x,y));
 }
 return cells;
}
function npcExplosion(c,e){
 const z=e.npcZ;
 if(!z?.fanatisch||z.erledigt||e.fled||e.yielded)return;
 const vorzeitig=e.hp<=0;
 z.erledigt=true;delete z.zuendung;
 if(vorzeitig&&!npcProz(25)){clog(e.name+' fällt. Der Gürtel bleibt still.');return}
 e.hp=0;
 const cells=npcKreuz(c,e),n=dice(6,8)+10;
 clog(e.name+' – '+(vorzeitig?'Der Gürtel zündet im Fallen!':'Detonation!')+' '+n+' Feuerschaden vor Schutz.');
 if(cells.has(gk(...c.g.h))&&H().hp>0&&hurtHero(n,'feuer',e)>0&&npcProz(50))npcZustand(e,'burning',2);
 for(const a of [...allyAll(c)])if(a.hp>0&&eCells(a).some(([x,y])=>cells.has(gk(x,y)))&&allyHurt(c,a,n,'feuer',{name:e.name})&&npcProz(50))allyCond(c,a,'burning',2);
 for(const t of [...c.en])if(t!==e&&npcAktiv(t)&&eCells(t).some(([x,y])=>cells.has(gk(x,y)))){
  if(hitEnemy(t,n,'feuer',{src:e.name})>0&&t.hp>0&&npcProz(50))spellcraftEnemyWrite(t,'burning','set',Math.max(2,t.cond.burning||0));
 }
}
function npcTodesprobe(c){
 if(!c?.g)return;npcWiederkehr(c);blobProbe(c);bossProbe(c);
 for(const s of c.en)if(s.npcHand006&&s.hp>0&&!c.en.some(x=>x.id===s.npcHerr&&npcAktiv(x))){s.hp=0;s.fled=1}
 for(;;){
  const e=c.en.find(x=>x.hp<=0&&x.npcZ?.fanatisch&&!x.npcZ.erledigt&&!x.fled&&!x.yielded);
  if(!e)return;
  npcExplosion(c,e);
 }
}
function npcFanatikerZug(c,e){
 const z=e.npcZ;
 if(!z?.fanatisch||z.erledigt||!npcAktiv(e)||npcHat(e,'feuerbombe')||npcHat(e,'rauchbombe'))return false;
 if(z.zuendung!=null){
  if(c.round>=z.zuendung){npcExplosion(c,e);npcTodesprobe(c)}
  return true;
 }
 const ziel=()=>npcKreuz(c,e).has(gk(...c.g.h));
 if(!ziel()){
  const mp=e.cond.slowed?4:5;
  if(!e.heldBy&&!e.scRooted){
   const paths={},reach=gReach(e.x,e.y,mp,e,paths);
   const p=Object.keys(reach).map(k=>k.split(',').map(Number))
    .filter(([x,y])=>npcKreuz(c,{x,y}).has(gk(...c.g.h)))
    .sort(([x,y],[a,b])=>reach[gk(x,y)]-reach[gk(a,b)])[0];
   if(p){
    for(const step of paths[gk(...p)]){
     if(!npcAktiv(e)||e.scRooted||e.heldBy||!gFreeFor(e,...step)||spellcraftSceneAvoid(e,...step))break;
     const from=[e.x,e.y];[e.x,e.y]=step;spellcraftWardMove(c,'hostile',from,step,1,e);
     if(e.x!==step[0]||e.y!==step[1])break;
    }
   }else gMoveEnemyToward(e,mp);
  }
 }
 if(npcAktiv(e)&&ziel()){z.zuendung=c.round+1;clog(e.name+' entzündet den Gürtel. Verlasse die rot markierten Felder!')}
 return true;
}

// Der Präfixwurf gehört zur Erzeugung, nie zum Laden oder zum Zugbeginn.
function npcInfiziert(e){
 if(e.variantId!=='NPC-030-GIFTMISCHER'||Object.hasOwn(e.npcZ,'infiziert'))return;
 e.npcZ.infiziert=npcProz(10);
 if(e.npcZ.infiziert)e.name='Infizierter '+e.name;
}
function npcAnsteckung(c,e,fern,schaden,ziel=null){
 if(e.variantId!=='NPC-030-GIFTMISCHER'||!e.npcZ?.infiziert||fern||!(schaden>0))return false;
 if(ziel){
  if(!(ziel.hp>0)||(ziel.cond?.diseased||0)>=5||!npcProz(5))return false;
  return allyCond(c,ziel,'diseased',(ziel.cond?.diseased||0)+1);
 }
 const h=H();
 if(h.hp<=0||h.disease>=5||!npcProz(5))return false;
 spellcraftDiseaseAdd();
 clog(e.name+' steckt dich an. Krank (Stapel '+h.disease+').');
 return true;
}

// Jeder Einsatz verbraucht genau die gewählte Instanz beim Alchemisten.
function npcAlchemie(c,e,z,v){
 if(!npcAktiv(e))return true;
 if(npcFanatikerZug(c,e))return true;
 const med=v.k==='FELDMEDIKUS',freunde=npcFreunde(e).filter(x=>!x.undead&&!x.construct);
 const benachbart=x=>gDistP(e.x,e.y,x)<=1;
 const heiler=npcHat(e,'heiltrank');
 if(heiler){
  const patient=med?freunde.filter(x=>x.hp<x.max/2).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:null;
  if(patient&&!benachbart(patient)&&!e.heldBy&&!e.scRooted){
   const paths={},reach=gReach(e.x,e.y,e.cond.slowed?2:3,e,paths);
   const p=Object.keys(reach).map(k=>k.split(',').map(Number))
    .filter(([x,y])=>gDistP(x,y,patient)<gDistP(e.x,e.y,patient))
    .sort(([x,y],[a,b])=>gDistP(x,y,patient)-gDistP(a,b,patient)||reach[gk(x,y)]-reach[gk(a,b)])[0];
   if(p)for(const step of paths[gk(...p)]){
    if(!npcAktiv(e)||e.scRooted||e.heldBy||!gFreeFor(e,...step)||spellcraftSceneAvoid(e,...step))break;
    const from=[e.x,e.y];[e.x,e.y]=step;spellcraftWardMove(c,'hostile',from,step,1,e);
    if(e.x!==step[0]||e.y!==step[1])break;
   }
   if(!npcAktiv(e)||!benachbart(patient))return true;
  }
  const ziel=patient&&benachbart(patient)?patient:e.hp<e.max*.4?e:null;
  if(ziel&&npcVerbrauch(e,heiler)){
   const [a,b,k]=IT.heiltrank.use.heal;
   npcHeile(e,ziel,Math.round((dice(a,b)+k)*(med?1.5:1)),med?'Heilkundige Hände':'Heiltrank');return true;
  }
 }
 if(v.k==='MUTAGENIST'){
  const it=npcHat(e,'krafttrank');
  const ziel=[...freunde.filter(x=>x.npcProfile&&!x.ranged&&benachbart(x)).sort((a,b)=>dHero(a)-dHero(b)),e]
   .find(x=>!(x.npcZ?.kraft>=c.round));
  if(it&&ziel&&npcVerbrauch(e,it)){
   npcZ(ziel).kraft=c.round+5;clog(e.name+' verabreicht '+ziel.name+' einen verlängerten Krafttrank.');return true;
  }
 }
 if(v.k==='BOMBENMEISTER'&&!npcHat(e,'feuerbombe')&&npcHat(e,'rauchbombe')){
  if(NPC_K.rauchbombe.tu(c,e,z)==='zug')return true;
 }
 const gift=v.k==='GIFTMISCHER',it=npcHat(e,gift?'giftphiole':'feuerbombe');
 if(!it||z.cd.wurf>c.round||!npcRuhig(c))return false;
 const held={x:c.g.h[0],y:c.g.h[1],held:true,cond:H().hc};
 const gruppe=[held,...allyAll(c).filter(a=>a.hp>0&&a.kind!=='barrier')];
 const nah=(a,b)=>cheb(a.x,a.y,b.x,b.y)<=1;
 const wert=a=>gift?(!a.cond?.poisoned?1:0):gruppe.filter(b=>nah(a,b)).length;
 const ziel=gruppe.filter(a=>gDistP(a.x,a.y,e)<=4&&!gCombat2Line(e,[a.x,a.y])?.blocked)
  .sort((a,b)=>wert(b)-wert(a))[0];
 if(!ziel||!npcVerbrauch(e,it))return false;
 z.cd.wurf=c.round+2;
 const w=IT[it.def].use.throw,n=Math.round(dice(...w.d)*(gift?1:1.25));
 clog(e.name+' wirft '+IT[it.def].n+' auf '+(ziel.held?'dich':ziel.name)+'.');
 for(const a of gruppe){
  if(a!==ziel&&(!w.all||!nah(a,ziel)))continue;
  const rettung=a.held?npcProbe('GES',npcSG(e,'GES')).ok:1+rnd(20)+md(a.st?.GES??10)>=npcSG(e,'GES');
  const schaden=rettung?Math.ceil(n/2):n;
  if(a.held){
   const got=hurtHero(schaden,w.el,e);
   if(got>0&&w.cond&&!rettung)npcZustand(e,w.cond,3);
  }else if(allyHurt(c,a,schaden,w.el,{name:IT[it.def].n})&&w.cond&&!rettung)allyCond(c,a,w.cond,3);
 }
 return true;
}

function npcBardenPraefixe(e){
 if(e.familyId!=='NPC-031')return;
 const z=npcZ(e);
 z.diebisch??=npcProz(15);
 z.romantisch??=npcProz(15);
}
function npcMelodieTreffer(e){
 if(e.familyId!=='NPC-031'||!e.npcZ?.romantisch)return;
 const z=e.npcZ;
 if(z.melodie>=5)return;
 z.melodie=(z.melodie||0)+1;
 const c=C();if(c?.rc11Initiative)c.rc11Initiative.own--;
 clog('Betörende Melodie: −1 Initiative ('+z.melodie+'/5).');
}
function npcDiebesprobe(e){
 const z=e.npcZ;
 const abzug=e.familyId==='NPC-031'&&z?.diebisch&&z.romantisch&&Number.isInteger(z.melodie)
  ?Math.max(0,Math.min(5,z.melodie)):0;
 return npcProbe('WEI',npcSG(e,'GES'),abzug);
}

// Gruppe F. Quellen und Laufzeiten bleiben im serialisierbaren Kampfzustand.
const npcSeelenschmerz=e=>e.variantId==='NPC-031-KLAGENSAENGER'&&H().hc?.feared?1.2:1;
const npcMusikOffen=(c,e)=>npcAktiv(e)&&!e.cond.stunned&&!e.cond.frozen&&spellcraftSoundMedium(c)&&
 !spellcraftSilenced(e)&&!spellcraftInNullzone(e)&&!npcInNull(c,e.x,e.y);
const npcHoerer=(c,e)=>npcFreunde(e).filter(x=>!x.npcHand006&&gDistP(x.x,x.y,e)<=3&&spellcraftSoundPropagation(c,e,x).strength>0);
function npcLied(name,mana,cd){
 return {name,cd,zauber:1,el:'schall',tu(c,e,z){
  if(e.familyId!=='NPC-031'||!npcManaDa(e,mana)||!npcMusikOffen(c,e))return;
  const gruppe=npcHoerer(c,e),offensiv=name==='Totenklage'||name==='Spott';
  if(offensiv&&(dHero(e)>3||!spellcraftSoundPropagation(c,e,{x:c.g.h[0],y:c.g.h[1]}).strength))return;
  if(name==='Lied des Mutes'&&!gruppe.some(x=>x.cond.feared))return;
  if(name==='Lied der Erholung'&&(z.lied||!gruppe.some(x=>x.hp<x.max)))return;
  if(name==='Kriegsmarsch'&&!gruppe.length)return;
  e.npcProfile.mana-=mana;
  if(npcZauberStoert(c,e,name))return 'zug';
  clog(e.name+' spielt '+name+'.');
  if(name==='Lied des Mutes')for(const x of gruppe){if(x.cond.feared)spellcraftEnemyWrite(x,'feared','clear')}
  if(name==='Lied der Erholung'){z.lied=3;npcErholung(c,e)}
  if(name==='Kriegsmarsch')for(const x of gruppe)x.marschBis=c.round+1;
  if(name==='Totenklage'){
   if(npcProz(30)&&npcZustand(e,'feared',2))npcMelodieTreffer(e);
   for(const a of allyAll(c))if(a.hp>0&&gDistP(a.x,a.y,e)<=3&&spellcraftSoundPropagation(c,e,a).strength&&npcProz(30))allyCond(c,a,'feared',2);
  }
  if(name==='Spott'){c.npcSpottBis=c.round+1;npcMelodieTreffer(e);clog('Spott: −2 auf deinen nächsten Zug (Angriff).')}
  return 'zug';
 }};
}
function npcErholung(c,e){
 const z=e.npcZ;
 if(!npcMusikOffen(c,e)||!npcHat(e,'laute')){delete z.lied;clog('Das Lied der Erholung verstummt.');return}
 for(const x of npcHoerer(c,e))if(x.hp<x.max){npcHeile(e,x,dice(1,4),'Lied der Erholung');npcSchildAuf(e,x,2,'Harmonische Resonanz')}
 if(--z.lied<=0)delete z.lied;
}
function npcBardenTakt(c){
 for(const e of c.en){
  if(e.familyId!=='NPC-031'||!npcAktiv(e))continue;
  const z=e.npcZ;
  if(z.lied&&z.liedR!==c.round){z.liedR=c.round;npcErholung(c,e)}
  if(e.variantId!=='NPC-031-KRIEGSTROMMLER')continue;
  const tote=c.en.filter(x=>x!==e&&x.hp<=0&&!x.fled&&!x.yielded&&!x.summon).map(x=>x.id);
  if(tote.some(id=>!z.gefallen?.includes(id))){
   for(const x of npcFreunde(e))x.taktBis=c.round+1;
   clog('Blutiger Takt: Die übrigen Verbündeten verursachen zwei Runden lang +2 Schaden.');
  }
  z.gefallen=tote;
 }
}
function npcNarrenbild(c,e){
 e.veil={type:'illusion',level:1};npcZ(e).trug=c.round+3;
}
const npcDarfHand=e=>e.familyId==='NPC-003'&&npcV(e)?.a.includes('taschendiebstahl')||e.familyId==='NPC-031'&&e.npcZ?.diebisch;
const npcHandNah=(c,e)=>npcDarfHand(e)&&c.en.some(x=>x.npcHand006&&x.npcGreift&&x.npcHerr===e.id&&npcAktiv(x)&&dHero(x)<=1&&!spellcraftInNullzone(x));
/* The hand has to come to the hero before it can steal (author 30.12.2026): it appears beside its master and does nothing that round, then it moves,
   and only a hand that has come up by itself may reach for the purse. The master never steals through it in his own turn. */
function npcHandZug(c,s,still){
 const e=c.en.find(x=>x.id===s.npcHerr&&npcAktiv(x));
 if(!e||!npcDarfHand(e)){s.hp=0;s.fled=1;return}
 if(still||spellcraftInNullzone(s)||s.npcSeit===c.round)return;
 let kam=!!s.npcHeran;
 if(dHero(s)>1){const n=gMoveEnemyToward(s,npcHandRegel().movement,1);if(!n)return;kam=true;clog(dHero(s)<=1?'Die Ätherische Hand schwebt zu dir heran.':'Die Ätherische Hand schwebt auf dich zu.')}
 else if(!kam){s.npcHeran=1;clog('Die Ätherische Hand schwebt an deinen Beutel heran.');return}
 s.npcHeran=1;if(dHero(s)>1||!kam||e.npcZ.einmal.taschendiebstahl)return;
 s.npcGreift=1;const tat=NPC_K.taschendiebstahl.tu(c,e,e.npcZ);delete s.npcGreift;
 if(tat){e.npcZ.einmal.taschendiebstahl=1;s.hp=0;s.fled=1}
}
const npcHandRegel=()=>spellcraftCombatEngines().constructs.cores['006'].rules[0];
function npcHandRufen(c,e){
 const kosten=spellcraftCombatEngines().constructs.cores['006'].mana;
 const dieb=e.familyId==='NPC-003';
 if(!npcDarfHand(e)||!npcAktiv(e)||spellcraftSilenced(e)||npcInNull(c,e.x,e.y)||
    (dieb?!(e.npcZ.handReserve>=kosten):!npcManaDa(e,kosten))||e.npcZ.hand||e.npcZ.einmal.taschendiebstahl||H().cu<20||dHero(e)>npcHandRegel().range)return false;
 // Beside the master and, if there is room, not beside the hero.
 const frei=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&gDistP(x,y,e)<=2)frei.push([x,y,cheb(x,y,...c.g.h)<=1?9:gDistP(x,y,e)]);
 const wo=frei.sort((a,b)=>a[2]-b[2])[0]?.slice(0,2),s=npcRufe(c,e,{name:'Ätherische Hand',hp:npcHandRegel().hp,el:'arkan',wo});
 if(!s)return false;s.npcSeit=c.round;
 if(dieb)e.npcZ.handReserve-=kosten;else e.npcProfile.mana-=kosten;
 e.npcZ.hand=s.id;s.npcHand006=true;s.construct=true;s.bis=c.round+npcHandRegel().duration;
 clog(e.name+' beschwört die Ätherische Hand (006).');return true;
}
const NPC_KOMPLIMENTE=['Für dieses Lächeln vergesse ich sogar den Refrain.','Wie elegant du dich bewegst! Tanz doch mit mir.','Dein Blick trifft besser als jeder Pfeil.','Darf ich dir nach dem Kampf ein Lied widmen?','Du bringst mein Herz aus dem Takt.','Du hast wirklich Stil. Sogar mit gezogener Klinge.'];
function npcBardenZug(c,e,z,v,still){
 if(z.romantisch)clog(e.name+' sagt: „'+NPC_KOMPLIMENTE[(z.r-1)%NPC_KOMPLIMENTE.length]+'“');
 if(still||!npcAktiv(e)||spellcraftInNullzone(e)||npcInNull(c,e.x,e.y))return false;
 if(npcHandRufen(c,e))return true;
 if(z.diebisch&&!c.en.some(x=>x.npcHerr===e.id&&x.npcHand006&&npcAktiv(x))&&!z.einmal.taschendiebstahl&&dHero(e)<=1&&NPC_K.taschendiebstahl.tu(c,e,z)){z.einmal.taschendiebstahl=1;return true}
 if(!npcHat(e,v.extra[0][0]))return false;
 for(const k of v.a){
  const a=NPC_K[k];if(z.cd[k]>c.round)continue;
  const result=a.tu(c,e,z);if(result!=='zug')continue;
  if(z.lied)z.liedR=c.round;
  z.cd[k]=c.round+Math.max(1,a.cd);return true;
 }
 return false;
}
