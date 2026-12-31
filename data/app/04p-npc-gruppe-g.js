/* ============ NPC Encounter 2.0, Gruppe G: Magie und Kulte (ab NPC-032) ============
 * Werte und Gewichte wie in integration/npc-encounter/group-g/variants.json; tests/npc-gruppe-g.cjs vergleicht beide. Feldnamen wie in 04k.
 * Alle Zustände stehen in e.npcZ oder am gerufenen Dämon und sind reines JSON. */
Object.assign(NPC_FAM,{
'NPC-032':{n:'Dämonenbeschwörer',rx:/d(?:ä|ae)monenbeschwör|dämonologe|dämonologin/i,st:[8,10,12,16,10,16],hp:16,mana:22,mv:3,min:4,zauber:'INT',r:[['*robe',100]],robe:'robe_blut_n',waffen:[['dolch',45],['zauberstab',35],['stab',20]],kram:[['manatrank',20]],flucht:20,fest:{feuer:15,schatten:15,licht:-25},echo:['schatten','feuer'],orte:['tiefe','gosse'],v:[
 {k:'IMPMEISTER',n:'Impmeister',g:35,daemon:'glutimp',ruf:3,a:['daemonenruf','funke','fluchnadel']},
 {k:'HOELLENBINDER',n:'Höllenbinder',g:30,daemon:'kettenknecht',ruf:6,a:['daemonenruf','fluchnadel','funke']},
 {k:'PAKTOPFERER',n:'Paktopferer',g:20,daemon:'aschefresser',ruf:6,blutruf:20,a:['daemonenopfer','daemonenruf','fluchnadel']},
 {k:'PORTALKNECHT',n:'Portalknecht',g:15,daemon:'glutimp',ruf:6,tor:3,a:['daemonenruf','funke','fluchnadel']}]},
'NPC-033':{n:'Kultist',rx:/kultist|kultistin|sektier/i,st:[10,10,12,12,14,14],hp:14,mana:0,mv:2,min:1,r:[[null,40],['flickenwams',40],['lederwams',20]],kram:[],flucht:10,fest:{schatten:10},echo:['schatten'],orte:['gosse','tiefe'],v:[
 {k:'AKOLYTH',n:'Messingseelen-Akolyth',g:30,fest:{phys:15},waffen:[['streitkolben',60],['dolch',40]],a:['gezielter_angriff','waffenparade']},
 {k:'OPFERTRAEGER',n:'Opferträger',g:30,waffen:[['dolch',100]],a:['opfergabe','blutender_schnitt']},
 {k:'MASKENPREDIGER',n:'Maskenprediger',g:20,prediger:1,waffen:[['stab',60],['dolch',40]],a:['einschuechtern','gezielter_angriff']},
 {k:'SEKTENWAECHTER',n:'Sektenwächter',g:20,waechter:1,schild:60,waffen:[['speer',50],['streitkolben',50]],a:['schildstoss','defensive_haltung']}]},
'NPC-034':{n:'Hextech-Psycho',rx:/psycho|kristallwahn/i,st:[16,12,16,12,8,8],hp:20,mana:0,mv:3,min:3,r:[[null,50],['lederwams',50]],kram:[],flucht:0,fest:{blitz:30},echo:['blitz'],orte:['messing','gosse','tiefe'],v:[
 {k:'KRISTALLRASER',n:'Kristallraser',g:35,waffen:[['streitaxt',50],['schwerer_knueppel',50]],a:['wuchtschlag','kraftvoller_hieb']},
 {k:'FUNKENWERFER',n:'Funkenwerfer',g:30,waffen:[['holzknueppel',100]],a:['funkenwurf','schubser']},
 {k:'SPLITTERFRESSER',n:'Splitterfresser',g:20,waffen:[['schlagring',50],['dolch',50]],a:['splitterfressen','brutaler_hieb']},
 {k:'UEBERLADENER',n:'Überladener',g:15,ladung:2,radius:2,wucht:4,waffen:[['schlagring',100]],a:['wuchtschlag']}]},
'NPC-035':{n:'Mönch',rx:/\bmönch/i,st:[14,16,14,10,16,10],hp:16,mana:0,mv:3,min:2,r:[[null,100]],kram:[],flucht:10,echo:['licht'],orte:['tempel','steinbezirk','hain'],v:[
 {k:'FAUST',n:'Faustmönch',g:35,waffen:[[null,100]],a:['doppelstich','schubser']},
 {k:'STAB',n:'Stabmönch',g:30,waffen:[['stab',100]],a:['stolperangriff','distanzstoss']},
 {k:'ATEM',n:'Atemmeister',g:20,waffen:[[null,100]],a:['atemschoepfen','schubser']},
 {k:'SCHWEIGE',n:'Schweigebruder',g:15,waffen:[['stab',50],[null,50]],a:['schweigegriff','gezielter_angriff']}]},
'NPC-036':{n:'Nonne',rx:/\bnonne|ordensschwester|\bschwester der zwölf/i,st:[8,10,12,12,18,14],hp:14,mana:12,mv:3,min:1,gew:1,zauber:'WEI',r:[[null,100]],waffen:[[null,60],['stab',40]],kram:[['symbol',40]],flucht:35,fest:{licht:15},echoId:'heilhand',orte:['tempel'],v:[
 {k:'HOSPIZ',n:'Hospizschwester',g:35,mild:2,a:[]},
 {k:'BUSS',n:'Bußschwester',g:25,busse:2,a:[]},
 {k:'GLOCKEN',n:'Glockenschwester',g:20,alle:1,a:[]},
 {k:'ORDEN',n:'Ordensschwester',g:20,reinigt:1,a:[]}]},
'NPC-037':{n:'Feldscher',rx:/feldscher|wundarzt|wundärztin|seuchenarzt|seuchenärztin/i,st:[12,12,12,14,14,10],hp:14,mana:0,mv:3,min:2,r:[[null,30],['flickenwams',40],['lederwams',30]],waffen:[['dolch',100]],kram:[['heiltrank',40]],flucht:25,orte:['steinbezirk','hafen','tempel'],v:[
 {k:'WUNDARZT',n:'Wundarzt',g:35,heilt:[2,8],a:['blutender_schnitt']},
 {k:'SCHIENEN',n:'Schienenleger',g:25,heilt:[1,8],schient:1,a:['schubser']},
 {k:'AMPUTATION',n:'Amputationschirurg',g:20,heilt:[1,8],sofort:1,a:['zerreissender_hieb']},
 {k:'SEUCHEN',n:'Seuchenarzt',g:20,heilt:[2,6],a:['seuchendunst','blutender_schnitt']}]},
'NPC-038':{n:'Geistermedium',rx:/geistermedium|spiritist/i,st:[8,12,10,12,16,14],hp:14,mana:16,mv:3,min:3,zauber:'WEI',r:[[null,60],['flickenwams',40]],waffen:[['stab',60],['dolch',40]],kram:[['manatrank',15]],flucht:25,fest:{schatten:15,licht:-15},echo:['schatten'],orte:['tiefe','gosse','hain'],v:[
 {k:'AHNEN',n:'Ahnenmund',g:35,naehrt:4,a:['fluchnadel']},
 {k:'SPUK',n:'Spukleiter',g:30,schreckt:1,a:['fluchnadel']},
 {k:'TOTEN',n:'Totenlauscher',g:20,tote:3,a:['fluchnadel']},
 {k:'ANKER',n:'Seelenanker',g:15,anker:1,a:['fluchnadel']}]},
'NPC-040':{n:'Zeitwirker',rx:/zeitwirker|chronomant|zeitmagier/i,st:[8,14,10,18,14,10],hp:14,mana:24,mv:3,min:4,zauber:'INT',r:[['*robe',100]],robe:'robe_chrono_n',waffen:[['zauberstab',60],['dolch',40]],kram:[['manatrank',20]],flucht:20,fest:{arkan:15},echo:['arkan'],orte:['arkanum','messing'],v:[
 {k:'TAKT',n:'Taktbrecher',g:35,bremst:1,a:['zeitschlag','arkanschild']},
 {k:'NACHHALL',n:'Nachhallrufer',g:30,hallt:1,a:['zeitschlag','arkanschild']},
 {k:'SANDUHR',n:'Sanduhrträger',g:20,a:['sanduhr','zeitschlag','arkanschild']},
 {k:'AUGENBLICK',n:'Augenblickdieb',g:15,stiehlt:1,a:['zeitschlag','arkanschild']}]},
'NPC-041':{n:'Gravitationswirker',rx:/gravitationswirker|schwerkraftmagier/i,st:[10,10,14,18,14,10],hp:16,mana:24,mv:2,min:5,zauber:'INT',r:[['*robe',100]],robe:'robe_runen_n',waffen:[['stab',60],['zauberstab',40]],kram:[['manatrank',20]],flucht:15,fest:{arkan:15},echo:['arkan','erde'],orte:['arkanum','messing'],v:[
 {k:'SCHWER',n:'Schweremacher',g:35,bremst:1,a:['abstoss','sog','arkanschild']},
 {k:'SCHWEBER',n:'Schweber',g:30,weich:20,a:['abstoss','sog','arkanschild']},
 {k:'IMPULS',n:'Impulslenker',g:20,schub:3,a:['abstoss','sog','arkanschild']},
 {k:'FALL',n:'Fallmeister',g:15,wirft:1,a:['abstoss','sog','arkanschild']}]}
});
/* Gerufene Dämonen: unheilig (Weihwasser und Licht wirken stärker), keine Beute, keine Erfahrung, höchstens einer je Beschwörer. */
const NPC_DAEMONEN={
 glutimp:{n:'Glutimp',wen:'einen Glutimp',el:'feuer',hp:L=>4+2*L,dmg:[1,6],mv:4,res:{feuer:50,licht:-25}},
 kettenknecht:{n:'Kettenknecht',wen:'einen Kettenknecht',el:'phys',hp:L=>8+3*L,dmg:[1,6],mv:2,haelt:3,res:{schatten:25,licht:-25}},
 aschefresser:{n:'Aschefresser',wen:'einen Aschefresser',el:'schatten',hp:L=>6+2*L,dmg:[1,8],mv:3,res:{feuer:25,schatten:25,licht:-25}}};
const npcDaemonVon=(c,e)=>c.en.find(x=>x.npcDaemon&&x.npcHerr===e.id&&x.hp>0);
const npcViertel=e=>Math.ceil(e.max/4);
function npcDaemonKommt(c,e,wo){const D=NPC_DAEMONEN[npcV(e).daemon],s=npcRufe(c,e,{name:D.n,el:D.el,hp:D.hp(e.L),dmg:D.dmg,db:Math.floor(e.L/3),wo});if(!s)return null;
 s.npcDaemon=npcV(e).daemon;s.npcMv=D.mv;s.res={...(s.res||{}),...D.res};s.npcPortrait=['m1','w1'][rnd(2)];clog(`${e.name} reißt ${D.wen} aus der Glut herauf!`);return s}
/* Freies Feld für Kreis oder Tor: höchstens zwei Felder vom Beschwörer, auf der Seite des Helden und auf blankem Boden, damit man es sieht und erreicht, wenn möglich nicht direkt neben dem Helden. */
function npcKreisFeld(c,e){const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if(gFree(x,y)&&gDistP(x,y,e)<=2){const d=cheb(x,y,...c.g.h);l.push([x,y,(d<=1?20:0)+(gTer(x,y)?10:0)+d+Math.hypot(x-c.g.h[0],y-c.g.h[1])/10])};return l.sort((a,b)=>a[2]-b[2])[0]?.slice(0,2)||null}
Object.assign(NPC_K,{
 /* Der Kreis kostet den ganzen Zug und ist sichtbar. Der Dämon kommt frühestens im nächsten Zug des Beschwörers. */
 daemonenruf:{name:'Dämon beschwören',cd:3,zauber:1,el:'schatten',tu:(c,e,z)=>{const v=npcV(e);if(z.bund||z.tor||npcDaemonVon(c,e)||c.en.filter(npcAktiv).length>=6)return;const lp=v.blutruf?Math.ceil(e.max*v.blutruf/100):0,blut=lp&&e.hp>lp+npcViertel(e);if(!blut&&!npcManaDa(e,v.ruf))return;const wo=npcKreisFeld(c,e);if(!wo)return;
  if(blut){e.hp-=lp;clog(`${e.name} schneidet sich in die Hand und zahlt mit ${lp} eigenen LP.`)}else e.npcProfile.mana-=v.ruf;
  clog(`✦ ${e.name} wirkt Dämon beschwören.`);if(npcZauberStoert(c,e,'Dämon beschwören'))return'zug';z.bund={wo,r:c.round};z.lpAlt=e.hp;npcSag(c,e,'Beschwörung','blocked');clog(`${e.name} zieht einen Bannkreis. Noch kannst du das Ritual brechen.`);return'zug'}},
 /* Der Paktopferer gibt seinen Dämon her und heilt sich um die Hälfte von dessen LP. */
 daemonenopfer:{name:'Dämon opfern',cd:2,zauber:1,el:'schatten',tu:(c,e)=>{const s=e.hp<=e.max/2&&npcDaemonVon(c,e);if(!s)return;const n=Math.ceil(s.hp/2);s.hp=0;s.fled=1;clog(`${e.name} opfert den ${s.name}.`);npcHeile(e,e,n,'Opfer');return'zug'}}
});
/* Zu Beginn der Gegnerphase: War der Beschwörer betäubt oder hat er seit seinem letzten Zug ein Viertel seiner LP verloren, bricht das Ritual, oder sein Dämon zögert einen Zug. */
function npcDaemonenTakt(c){if(!c?.g)return;for(const e of c.en){if(e.familyId!=='NPC-032'||!e.npcZ)continue;const z=e.npcZ;if(!npcAktiv(e)){delete z.bund;delete z.tor;continue}
 const starr=!!(e.cond.stunned||e.cond.frozen),hart=starr||z.lpAlt!=null&&z.lpAlt-e.hp>=npcViertel(e),s=npcDaemonVon(c,e);z.lpAlt=e.hp;
 if(z.bund&&(hart||npcInNull(c,e.x,e.y)||spellcraftSilenced(e))){delete z.bund;npcSag(c,e,'Ritual gebrochen','blocked');clog(`Der Bannkreis erlischt: ${e.name}s Ritual ist gebrochen.`)}
 else if(s&&hart&&s.npcFrei==null){s.npcZoegert=c.round;clog(`${e.name} wankt, die Bindung an den ${s.name} lockert sich.`)}
 }npcTorTritt(c)}
/* Wer auf das Tor tritt, schließt es. Der letzte Dämon daraus zögert einen Zug. */
function npcTorTritt(c){if(!c?.g)return;for(const e of c.en){const t=e.npcZ?.tor;if(!t||t.x!==c.g.h[0]||t.y!==c.g.h[1])continue;delete e.npcZ.tor;clog('Du trittst in das Tor und reißt es zu. Es schließt sich.');const s=npcDaemonVon(c,e);if(s)s.npcZoegert=Math.max(s.npcZoegert||0,c.round)}}
/* Im eigenen Zug: Das fertige Ritual bringt den Dämon oder öffnet das Tor, ein offenes Tor bringt den nächsten. */
function npcBundZug(c,e){const z=npcZ(e),v=npcV(e);if(z.bund&&z.bund.r<c.round){const wo=z.bund.wo;delete z.bund;if(v.tor&&gFree(...wo)){z.tor={x:wo[0],y:wo[1],bis:c.round+v.tor};clog(`Ein Tor klafft auf. Tritt hinein, um es zu schließen.`)}else npcDaemonKommt(c,e,wo)}
 if(z.tor){if(z.tor.bis<=c.round){delete z.tor;clog('Das Tor fällt in sich zusammen.')}else if(!npcDaemonVon(c,e)&&!spellcraftSilenced(e)){const f=gNb(z.tor.x,z.tor.y).filter(p=>gFree(...p)).sort((a,b)=>cheb(...b,...c.g.h)-cheb(...a,...c.g.h))[0];if(f)npcDaemonKommt(c,e,f)}}}
/* Zug eines Dämons. true: verbraucht. false: Es folgt der gewöhnliche Weg (vorrücken, angreifen). */
function npcDaemonZug(c,s,still){
 if(s.npcFrei!=null){const n=c.en.filter(x=>x!==s&&npcAktiv(x)&&!x.npcTotem).map(x=>[x,gDistP(s.x,s.y,x)]).sort((a,b)=>a[1]-b[1])[0];if(!n||n[1]>dHero(s))return false;
  let [t,d]=n;for(let i=s.npcMv;i>0&&d>1&&!s.scRooted&&!s.heldBy;i--){const p=gNb(s.x,s.y).filter(q=>gFree(...q)&&gDistP(...q,t)<d).sort((a,b)=>gDistP(...a,t)-gDistP(...b,t))[0];if(!p)break;[s.x,s.y]=p;d=gDistP(s.x,s.y,t)}
  if(d>1){clog(`Der ${s.name} stürmt auf ${t.name} zu.`);return true}
  const g=Math.min(t.hp,dice(...s.dmg)+s.db);t.hp-=g;gCombat2EnemyHighlight(c,t,'hit',null,s.el);clog(`Der freie ${s.name} fällt über ${t.name} her: ${g} ${EL[s.el][0]}-Schaden.${t.hp<=0?' '+t.name+' fällt!':''}`);return true}
 if(s.npcZoegert===c.round){clog(`Der ${s.name} zerrt an seiner Bindung und zögert.`);return true}
 const D=NPC_DAEMONEN[s.npcDaemon];if(D?.haelt&&!still&&dHero(s)<=1&&!(c.scRooted>0)&&!(s.npcHaltR>c.round)&&npcRuhig(c)){s.npcHaltR=c.round+D.haelt;const p=npcProbe('STR',11+combatProficiency(s.L));npcSag(c,s,'Ketten');if(p.ok)clog(`Du reißt dich aus den Ketten los (${p.t}).`);else{clog(`Der ${s.name} schlingt seine Ketten um dich (${p.t}).`);npcGearTrapRoot(c)}return true}
 return false}
/* Der Beschwörer fällt: Ein gebundener Dämon ist eine Gegnerphase lang frei. Bei Flucht oder Aufgabe vergeht er sofort. Rückgabe true: noch nicht vergehen lassen. */
function npcDaemonFrei(c,s,h){if(!s.npcDaemon||!h||h.hp>0||h.fled||h.yielded)return false;if(s.npcFrei==null){s.npcFrei=c.round;clog(`Niemand hält den ${s.name} mehr. Er ist frei und greift den Nächsten an!`)}return s.npcFrei===c.round}
/* Porträts der Familien ab NPC-032: img/npc/<Nummer>/<variante>_m1|w1.webp */
const NPC_BILDNAME=n=>n.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'_');
/* Die Barrikadenläuferin wirkt auf ihrem Bild zu jung: Bis zum neuen Bild zeigt das Spiel nur den Mann. */
const NPC_NUR_MANN=new Set(['Barrikadenläufer']);
const npcNeuesBild=id=>/^NPC-0(?:3[2-9]|[4-7]\d|80)$/.test(id||'');
/* Mitläufer ohne eigene Ausrüstung zeigen ein festes Bild ihrer Familie. */
function npcMitlaeuferBild(e){if(e.summon||!e.name)return null;const q=npcFamilieZu(e.name);if(!q||!npcNeuesBild(q.id))return null;const h=[...String(e.id)].reduce((a,x)=>(a*31+x.charCodeAt(0))>>>0,7),v=q.v||q.f.v[h%q.f.v.length];return`img/npc/${q.id.slice(4)}/${NPC_BILDNAME(v.n)}_${!NPC_NUR_MANN.has(v.n)&&(FOEFRAU.test(e.name)||h%7<3)?'w1':'m1'}.webp`}
function npcBild(e){{const b=bossBild(e);if(b)return b}if(e.npcBildPfad)return'img/npc/'+e.npcBildPfad;if(e.npcDaemon&&NPC_DAEMONEN[e.npcDaemon])return`img/npc/070/${e.npcDaemon}_${e.npcPortrait==='w1'?'w1':'m1'}.webp`;if(!npcRang(e)||e.boss||e.mon||e.sh||e.krampus)return null;if(!e.npcProfile)return npcMitlaeuferBild(e);const id=e.npcProfile.familyId;if(!npcNeuesBild(id)||!NPC_FAM[id])return null;const v=npcV(e),p=e.npcZ?.portrait;return v&&v.k===e.npcProfile.variante&&['m1','w1'].includes(p)?`img/npc/${id.slice(4)}/${NPC_BILDNAME(v.n)}_${NPC_NUR_MANN.has(v.n)?'m1':p}.webp`:null}
/* Feldzeichen: Zeitschlag, Bannkreis, Tor und die Felder einer angekündigten Entladung. */
function npcKreisZeichen(c,x,y){return npcBodenZeichen(c,x,y)+bossBodenZeichen(c,x,y)+npcKreisMarke(c,x,y)+(npcBannerFeld(c,x,y)?'<span class="npc-runenfeld npc-bannerfeld" aria-hidden="true" style="color:#e6c26a;opacity:.22"></span>':'')}
function npcKreisMarke(c,x,y){if(npcFeldJ(c,x,y)||blobFeld(c,x,y)||bossFeld(c,x,y)||eliteFeld(c,x,y))return'<span class="npc-runenfeld npc-wucht" aria-hidden="true" style="color:#e0533a;opacity:.45"></span>';if(npcSpuleLaedt(c,x,y))return`<span class="npc-runenfeld npc-entladung" aria-hidden="true" style="color:${EL.blitz[1]};opacity:.5"></span>`;if(c.npcZeit?.some(q=>npcZeitFeld(q,x,y)))return`<span class="npc-runenfeld npc-zeitfeld" aria-hidden="true" style="color:${EL.arkan[1]};opacity:.5"></span>`;for(const e of c.en){const z=e.npcZ;if(!z||!npcAktiv(e))continue;if(z.entl&&gDistP(x,y,e)<=npcEntRadius(e))return`<span class="npc-runenfeld npc-entladung" aria-hidden="true" style="color:${EL.blitz[1]};opacity:.5"></span>`;if(e.familyId!=='NPC-032')continue;const b=z.bund?.wo;
 if(b&&b[0]===x&&b[1]===y)return'<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#ff6a3c"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="33" stroke-dasharray="7 5"/><path d="M50 17 78 66H22Z"/><path d="M50 30v26M38 48h24"/></svg>';
 if(z.tor&&z.tor.x===x&&z.tor.y===y)return'<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#e2365f"><ellipse cx="50" cy="50" rx="30" ry="44"/><ellipse cx="50" cy="50" rx="20" ry="34" stroke-dasharray="4 7"/><path d="M50 22c14 12-14 20 0 32s-10 14 0 24"/></svg>'}return''}

/* ============ NPC-033 Kultist: der Gesang ============
 * Stehen mindestens zwei Kultisten im Kampf (dem Maskenprediger reicht jeder Gefährte), stimmt einer den Gesang an. Sänger tun sonst nichts.
 * Nach zwei Runden stärkt er alle Kultisten bis zum Ende. Ein Treffer auf einen Sänger bricht ihn, neben einem Sektenwächter erst ein Viertel der LP. */
const npcIstKult=x=>x.familyId==='NPC-033'||!x.npcProfile&&!x.summon&&!x.mon&&!x.boss&&npcFamilieZu(x.name)?.id==='NPC-033';
const npcVerlust=e=>{const z=npcZ(e),n=z.lpAlt==null?0:z.lpAlt-e.hp;z.lpAlt=e.hp;return n};
const npcStarr=e=>!!(e.cond.stunned||e.cond.frozen);
function npcKultZug(c,e){const v=npcV(e);if(v.waechter||c.npcGesangAus||spellcraftSilenced(e))return false;const g=c.npcGesang;
 if(g){if(!g.von.includes(e.id)){g.von.push(e.id);clog(`${e.name} stimmt in den Gesang ein.`)}else clog(`${e.name} singt weiter.`);return true}
 if(c.npcGesangSperre>c.round)return false;const n=c.en.filter(x=>x!==e&&npcAktiv(x)&&(v.prediger?!x.npcTotem:npcIstKult(x))).length;if(!n)return false;
 c.npcGesang={r:c.round,von:[e.id]};npcSag(c,e,'Gesang','blocked');clog(`${e.name} beginnt einen Gesang. Triff einen Sänger, bevor er vollendet ist.`);return true}
function npcKultTakt(c){const g=c.npcGesang;for(const e of c.en)if(e.familyId==='NPC-033'){const n=npcVerlust(e);if(!g||!g.von.includes(e.id)||g.bruch)continue;
  const schutz=c.en.some(w=>w!==e&&npcAktiv(w)&&npcV(w)?.waechter&&w.familyId==='NPC-033'&&gDistP(w.x,w.y,e)<=1);if(!npcAktiv(e)||npcStarr(e)||spellcraftSilenced(e)||n>=(schutz?npcViertel(e):1))g.bruch=e.name}
 if(!g)return;if(g.bruch){delete c.npcGesang;c.npcGesangSperre=c.round+3;clog(`${g.bruch} verstummt. Der Gesang ist gebrochen.`);return}
 if(c.round>=g.r+2){delete c.npcGesang;c.npcGesangAus=1;for(const x of c.en)if(npcAktiv(x)&&npcIstKult(x)){if(x.npcProfile)npcZ(x).segen=1;else x.db=(x.db||0)+2}clog('Der Gesang ist vollendet. Die Kultisten sind wie im Rausch: +2 Schaden bis zum Ende.')}}
Object.assign(NPC_K,{
 opfergabe:{name:'Opfergabe',cd:3,tu:(c,e,z)=>{const t=npcFreunde(e).filter(x=>npcIstKult(x)&&x.hp<x.max*.6&&gDistP(x.x,x.y,e)<=4).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!t||e.hp<=e.max*.5)return;e.hp-=3;z.lpAlt=e.hp;clog(`${e.name} gibt 3 LP für ${t.name}.`);npcHeile(e,t,dice(1,8)+e.L,'Opfergabe');return'zug'}},
/* NPC-034 Hextech-Psycho */
 funkenwurf:{name:'Funkenwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Funkenwurf',fern:1,dice:[1,6],el:'blitz'});return'zug'}},
 splitterfressen:{name:'Splitter fressen',cd:4,tu:(c,e,z)=>{if(e.hp>e.max*.6||z.ladung>=NPC_LADUNG)return;z.ladung++;clog(`${e.name} zerbeißt einen Kristallsplitter.`);npcHeile(e,e,dice(1,8)+e.L,'Splitter');return'zug'}},
/* NPC-035 Mönch */
 atemschoepfen:{name:'Atem schöpfen',cd:3,tu:(c,e,z)=>{if(z.haltung!=='stein'||e.hp>e.max*.7)return;npcHeile(e,e,dice(1,6)+Math.ceil(e.L/2),'Atem');return'zug'}},
 schweigegriff:{...npcS('Schweigegriff',3,{nach:'stoerung',nah:1}),wenn:()=>H().mana>0},
/* NPC-037 Feldscher */
 seuchendunst:{name:'Seuchendunst',cd:4,tu:(c,e)=>{if(dHero(e)>2||H().hc?.poisoned||!npcRuhig(c))return;const p=npcProbe('KON',npcSG(e,'INT')-1);npcSag(c,e,'Seuchendunst');if(p.ok)clog(`Du hältst im Dunst den Atem an (${p.t}).`);else{npcZustand(e,'poisoned',2);clog(`Der Dunst aus ${e.name}s Räucherfass brennt in deiner Lunge (${p.t}).`)}return'zug'}}
});
/* ============ NPC-034 Hextech-Psycho: Ladung ============
 * Jeder eigene Zug bringt eine Ladung, jede Ladung +1 Schaden. Bei vier kündigt er die Entladung an und bleibt stehen; in seinem nächsten Zug trifft sie alle Felder ringsum. Danach ist er einen Zug lang erschöpft. */
const NPC_LADUNG=4,npcEntRadius=e=>npcV(e)?.radius||1;
function npcPsychoZug(c,e){const z=npcZ(e),v=npcV(e);if(z.ladung==null)z.ladung=v.ladung||0;
 if(z.matt){delete z.matt;clog(`${e.name} ringt nach Luft und setzt aus.`);return true}
 if(z.entl){delete z.entl;z.ladung=0;z.matt=1;npcEntladung(c,e);return true}
 z.ladung=Math.min(NPC_LADUNG,z.ladung+1);if(z.ladung<NPC_LADUNG)return false;z.entl=c.round+1;npcSag(c,e,'Überladung','blocked');clog(`⚠ ${e.name} überlädt sich! Im nächsten Zug entlädt er sich auf alle leuchtenden Felder.`);return true}
function npcEntladung(c,e){const R=npcEntRadius(e),n=dice(npcV(e).wucht||3,6)+Math.floor(e.L/2);clog(`${e.name} entlädt sich!`);
 if(dHero(e)<=R){const p=npcProbe('GES',npcSG(e,'KON')),g=hurtHero(p.ok?Math.ceil(n/2):n,'blitz',e);gCombat2EnemyHighlight(c,e,g>0?'hit':'blocked','power','blitz','Entladung');clog(`Die Entladung trifft dich: ${g} ${EL.blitz[0]}-Schaden (${p.t}).`)}else clog('Du stehst weit genug weg.');
 for(const a of [...allyAll(c)])if(a.hp>0&&gDistP(a.x,a.y,e)<=R)allyHurt(c,a,Math.ceil(n/2),'blitz',{name:'Entladung'});
 for(const t of [...c.en])if(t!==e&&npcAktiv(t)&&gDistP(t.x,t.y,e)<=R)hitEnemy(t,Math.ceil(n/2),'blitz',{src:e.name});
 e.hp=Math.max(1,e.hp-npcViertel(e))}
/* ============ NPC-035 Mönch: zwei Haltungen ============
 * Alle zwei eigenen Züge wechselt er sichtbar. Stein: 40 % weniger Schaden. Welle: Wer ihn im Nahkampf trifft, bekommt einmal je Runde einen halben Gegenschlag. */
const NPC_HALTUNG={stein:'Steinhaltung',welle:'Wellenhaltung'};
function npcMoenchZug(c,e){const z=npcZ(e);z.hz=(z.hz||0)+1;if(!z.haltung)z.haltung=rnd(2)?'stein':'welle';else if(z.hz%2)z.haltung=z.haltung==='stein'?'welle':'stein';else return false;
 clog(`${e.name} geht in die ${NPC_HALTUNG[z.haltung]}: ${z.haltung==='stein'?'Schläge prallen an ihm ab.':'Er lauert auf deinen Schlag.'}`);return false}
function npcMoenchKonter(c,e){const z=npcZ(e);if(e.familyId!=='NPC-035'||z.haltung!=='welle'||z.wellR===c.round)return;z.wellR=c.round;npcSchlag(c,e,{name:'Wellenschlag',mul:.5})}
/* ============ NPC-036 Nonne: Schutz oder Heilung ============
 * Je Zug ein Gebet für 3 Mana, abwechselnd Schutz und Heilung, nie beides. Was als Nächstes kommt, steht an ihr. */
const NPC_GEBET=3;
function npcNonneZug(c,e){const z=npcZ(e),v=npcV(e);z.gebet??='schutz';if(spellcraftSilenced(e)||!npcManaDa(e,NPC_GEBET))return false;const nah=npcFreunde(e).filter(x=>!x.undead&&!x.npcDaemon&&gDistP(x.x,x.y,e)<=4);
 if(!nah.length&&(e.hp>=e.max||z.r%2))return false;const kreis=nah.length?nah:[e],wund=kreis.filter(x=>x.hp<x.max).sort((a,b)=>a.hp/a.max-b.hp/b.max),bloss=kreis.filter(x=>!(x.shield>0)).sort((a,b)=>dHero(a)-dHero(b));
 let art=z.gebet;if(art==='heilung'&&!wund.length)art='schutz';if(art==='schutz'&&!bloss.length)art='heilung';let ziele=art==='heilung'?wund:bloss;if(!ziele.length)return false;ziele=v.alle?ziele.slice(0,3):ziele.slice(0,1);
 if(dHero(e)<=1&&!e.scRooted&&!e.heldBy&&npcProz(60)&&npcWeg(e,1))clog(`${e.name} weicht zurück.`);
 e.npcProfile.mana-=NPC_GEBET;z.gebet=art==='heilung'?'schutz':'heilung';clog(`✦ ${e.name} betet: ${art==='heilung'?'Heilgebet':'Schutzgebet'}.`);if(npcZauberStoert(c,e,'Gebet'))return true;
 const mal=v.alle?.5:v.busse?1.5:1;if(v.busse&&e.hp>v.busse){e.hp-=v.busse;clog(`${e.name} nimmt den Schmerz auf sich (${v.busse} LP).`)}
 for(const x of ziele){if(v.reinigt)for(const k of ['burning','poisoned','bleeding','feared','slowed','chilled'])if(x.cond[k])spellcraftEnemyWrite(x,k,'clear');
  if(art==='heilung')npcHeile(e,x,Math.max(1,Math.round((dice(1,8)+(v.mild||0)+Math.floor(e.L/3))*mal)),'Heilgebet');else npcSchildAuf(e,x,Math.max(1,Math.round((dice(1,6)+Math.floor(e.L/3))*mal)),'Schutzgebet')}
 return true}
/* ============ NPC-037 Feldscher: Versorgung über zwei Runden ============
 * Er geht zum Verwundeten, der Verwundete hält still. Bekommt der Feldscher vorher Schaden, ist die Versorgung abgebrochen. Der Amputationschirurg braucht keine Zeit, heilt aber weniger. */
function npcZuFreund(s,t,mv){let d=gDistP(s.x,s.y,t);const d0=d;for(let i=mv;i>0&&d>1&&!s.scRooted&&!s.heldBy;i--){const p=gNb(s.x,s.y).filter(q=>gFree(...q)&&gDistP(...q,t)<d).sort((a,b)=>gDistP(...a,t)-gDistP(...b,t))[0];if(!p)break;[s.x,s.y]=p;d=gDistP(s.x,s.y,t)}return d<d0}
const npcPatient=(c,e)=>c.en.find(x=>x.id===npcZ(e).pflege?.id&&npcAktiv(x));
function npcFeldscherZug(c,e){const z=npcZ(e),v=npcV(e);
 if(z.pflege){const t=npcPatient(c,e);delete z.pflege;if(t){delete t.npcPflege;npcVersorgt(e,t,v)}else return false;return true}
 if(z.cd.pflege>c.round)return false;const t=npcFreunde(e).filter(x=>!x.summon&&!x.undead&&!x.construct&&!x.npcPflege&&x.hp<=x.max*.6).sort((a,b)=>gDistP(a.x,a.y,e)-gDistP(b.x,b.y,e))[0];if(!t)return false;
 if(gDistP(t.x,t.y,e)>1){const ging=npcZuFreund(e,t,npcSchritt(e));if(gDistP(t.x,t.y,e)>1){if(!ging)return false;clog(`${e.name} eilt zu ${t.name}.`);return true}}
 z.cd.pflege=c.round+3;if(v.sofort){clog(`${e.name} macht kurzen Prozess mit der Wunde.`);npcVersorgt(e,t,v);return true}
 z.pflege={id:t.id,r:c.round};t.npcPflege=e.id;clog(`${e.name} versorgt ${t.name}. Triff ihn, bevor er fertig ist.`);return true}
function npcVersorgt(e,t,v){npcHeile(e,t,dice(...v.heilt)+e.L,'Versorgung');if(v.schient){npcSchildAuf(e,t,dice(1,6)+Math.ceil(e.L/2),'Schiene');for(const k of ['slowed','chilled'])if(t.cond[k])spellcraftEnemyWrite(t,k,'clear')}if(v.k==='SEUCHEN'&&t.cond.poisoned)spellcraftEnemyWrite(t,'poisoned','clear')}
function npcFeldscherTakt(c){for(const e of c.en)if(e.familyId==='NPC-037'){const n=npcVerlust(e),z=npcZ(e);if(!z.pflege)continue;if(npcAktiv(e)&&!npcStarr(e)&&n<=0&&npcPatient(c,e))continue;const t=c.en.find(x=>x.id===z.pflege.id);if(t)delete t.npcPflege;delete z.pflege;if(npcAktiv(e))clog(`${e.name} lässt die Binden fallen, die Versorgung ist abgebrochen.`)}}
/* Wer versorgt wird, hält still. */
function npcRuht(c,s){const e=c.en.find(x=>x.id===s.npcPflege&&npcAktiv(x));if(!e||npcZ(e).pflege?.id!==s.id){delete s.npcPflege;return false}clog(`${s.name} hält still und lässt sich versorgen.`);return true}
/* ============ Anschlüsse der Gruppe ============ */
/* ============ NPC-038 Geistermedium: ein Geist sucht Wirte ============
 * Der Geist fährt in einen Verbündeten: +2 Schaden. Fällt der Wirt, wechselt er in den nächsten in der Nähe. Licht treibt ihn aus, der Tod des Mediums ebenso, außer beim Seelenanker. Ohne Gefährten nimmt das Medium ihn selbst auf. */
const npcGeistWirt=(c,e)=>c.en.find(x=>x.npcGeist===e.id&&npcAktiv(x));
function npcGeistRein(c,e,x){const v=npcV(e),p=2+(v.tote?Math.min(v.tote,c.en.filter(q=>q.hp<=0&&!q.fled&&!q.summon).length):0);x.npcGeist=e.id;x.npcGeistP=p;if(!x.npcProfile)x.db=(x.db||0)+p;npcZ(e).geist=x.id;npcSag(c,x,'Besessen','blocked');
 clog(x===e?`${e.name} nimmt den Geist in sich selbst auf.`:`Ein Geist fährt in ${x.name}: +${p} Schaden.`);
 if(v.anker)npcSchildAuf(e,x,dice(1,6)+Math.floor(e.L/3),'Seelenanker');
 if(v.schreckt&&dHero(x)<=3&&!H().hc?.feared){const q=npcProbe('WEI',npcSG(e,'WEI')-2);if(q.ok)clog(`Du hältst dem Spuk stand (${q.t}).`);else npcZustand(e,'feared',2)}}
function npcGeistRaus(x){if(!x.npcProfile&&x.npcGeistP)x.db-=x.npcGeistP;delete x.npcGeist;delete x.npcGeistP}
const npcGeistTauglich=(c,e,x)=>npcAktiv(x)&&!x.npcGeist&&!x.summon&&!x.undead&&!x.construct&&!x.npcTotem;
function npcMediumZug(c,e){const z=npcZ(e);if(z.geist||z.cd.geist>c.round||spellcraftSilenced(e)||!npcManaDa(e,4))return false;const x=npcFreunde(e).filter(q=>npcGeistTauglich(c,e,q)&&gDistP(q.x,q.y,e)<=5).sort((a,b)=>b.hp-a.hp)[0]||(!npcFreunde(e).length&&!e.npcGeist?e:null);if(!x)return false;
 e.npcProfile.mana-=4;clog(`✦ ${e.name} ruft einen Geist.`);if(!npcZauberStoert(c,e,'Geisterruf'))npcGeistRein(c,e,x);else z.cd.geist=c.round+2;return true}
function npcMediumTakt(c){for(const e of c.en){if(e.familyId!=='NPC-038'||!e.npcZ)continue;const z=e.npcZ,v=npcV(e),x=npcGeistWirt(c,e);
 if(!npcAktiv(e)){if(x&&!(v.anker&&!e.fled&&!e.yielded)){npcGeistRaus(x);clog(`Der Geist verlässt ${x.name} und verweht.`)}continue}
 if(x){if(v.naehrt&&x.hp<x.max){const a=x.hp;x.hp=Math.min(x.max,x.hp+dice(1,v.naehrt));clog(`Der Ahne nährt ${x.name}: +${x.hp-a} LP.`)}continue}
 if(!z.geist)continue;const alt=c.en.find(q=>q.id===z.geist);if(alt)npcGeistRaus(alt);z.geist=null;const n=alt&&npcFreunde(e).filter(q=>npcGeistTauglich(c,e,q)&&gDistP(q.x,q.y,alt)<=4).sort((a,b)=>gDistP(a.x,a.y,alt)-gDistP(b.x,b.y,alt))[0];
 if(n){clog(`Der Geist verlässt ${alt.name}.`);npcGeistRein(c,e,n)}else{z.cd.geist=c.round+2;clog('Der Geist findet keinen neuen Wirt und verweht.')}}}
/* Licht treibt den Geist aus dem Wirt, den es trifft. */
function npcGeistLicht(x,el){if(el!=='licht')return;npcLichtAn(C());if(!x.npcGeist)return;const e=C()?.en.find(q=>q.id===x.npcGeist);npcGeistRaus(x);if(e?.npcZ){e.npcZ.geist=null;e.npcZ.cd.geist=C().round+3}clog(`Das Licht treibt den Geist aus ${x.name}.`)}
/* ============ NPC-040 Zeitwirker: verzögerte Schläge ============
 * Der Zeitschlag markiert das Feld des Helden und die vier Felder daneben. Er trifft erst zu Beginn der nächsten Gegnerphase, ohne Wurf und ohne Probe: Weggehen genügt. */
const npcZeitFeld=(q,x,y)=>Math.abs(x-q.x)+Math.abs(y-q.y)<=1;
function npcZeitTakt(c){if(!c.npcZeit?.length)return;const alle=c.npcZeit;c.npcZeit=[];for(const q of alle){if(q.r>=c.round){c.npcZeit.push(q);continue}const e=c.en.find(x=>x.id===q.von);if(!e||e.hp<=0)continue;const v=npcV(e);
  if(npcZeitFeld(q,...c.g.h)){const g=hurtHero(q.n,'arkan',e);gCombat2EnemyHighlight(c,e,g>0?'hit':'blocked','power','arkan','Zeitschlag');clog(`Der Zeitschlag holt dich ein: ${g} Arkan-Schaden.`);if(H().hp<=0)return;if(g>0&&v.bremst)npcZustand(e,'slowed',1);if(g>0&&v.stiehlt){c.npcTechnikSperre=c.round+1;clog('Dir fehlt ein Augenblick: Waffentechniken sind bis zum Ende deines nächsten Zuges gesperrt.')}}else clog('Der Zeitschlag trifft den leeren Boden.');
  for(const a of [...allyAll(c)])if(a.hp>0&&npcZeitFeld(q,a.x,a.y))allyHurt(c,a,q.n,'arkan',{name:'Zeitschlag'});
  if(v.hallt&&!q.hall){c.npcZeit.push({...q,r:c.round,n:Math.max(1,Math.ceil(q.n/2)),hall:1});clog('Der Schlag hallt nach. Dieselben Felder werden noch einmal getroffen.')}}}
/* ============ NPC-041 Gravitationswirker: Zug und Schub ============ */
function npcSchwerkraft(c,e,name,zug){const v=npcV(e),d=dHero(e),weit=zug?2:v.schub||2;if(gCombat2Line(e,c.g.h)?.blocked||!npcRuhig(c)||!npcManaDa(e,3))return;e.npcProfile.mana-=3;clog(`✦ ${e.name} wirkt ${name}.`);if(npcZauberStoert(c,e,name))return'zug';
 const p=npcProbe('STR',npcSG(e,'INT')),n=dice(1,8)+Math.floor(e.L/3),g=hurtHero(p.ok?Math.ceil(n/2):n,'arkan',e);gCombat2EnemyHighlight(c,e,g>0?'hit':'blocked','power','arkan',name);clog(`${name}: ${g} Arkan-Schaden (${p.t}).`);if(H().hp<=0)return'zug';
 let rest=p.ok?1:weit;while(rest>0&&!(zug&&dHero(e)<=1)&&npcStossHeld(e,zug))rest--;
 if(!zug&&rest>0&&H().hp>0){const a=hurtHero(dice(2,6),'phys',e);clog(`Du prallst gegen ein Hindernis: ${a} Schaden.`);if(H().hp>0&&v.wirft)NPC_NACH.liegt(c,e)}
 if(H().hp>0&&v.bremst&&!p.ok)npcZustand(e,'slowed',1);return'zug'}
Object.assign(NPC_K,{
 zeitschlag:{name:'Zeitschlag',cd:1,zauber:1,el:'arkan',tu:(c,e)=>{if(dHero(e)>5||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked||!npcManaDa(e,4))return;e.npcProfile.mana-=4;clog(`✦ ${e.name} wirkt Zeitschlag.`);if(npcZauberStoert(c,e,'Zeitschlag'))return'zug';(c.npcZeit??=[]).push({x:c.g.h[0],y:c.g.h[1],r:c.round,von:e.id,n:dice(3,6)+Math.floor(e.L/2)});npcSag(c,e,'Zeitschlag','blocked');clog('Unter dir beginnt der Boden zu ticken. Geh von den leuchtenden Feldern.');return'zug'}},
 sanduhr:{name:'Sanduhr',cd:99,einmal:1,zauber:1,el:'arkan',tu:(c,e,z)=>{const alt=Math.max(0,...(z.sand||[]));if(e.hp>e.max*.4||alt<=e.hp)return;clog(`✦ ${e.name} dreht die Sanduhr um.`);if(npcZauberStoert(c,e,'Sanduhr'))return'zug';npcHeile(e,e,alt-e.hp,'Zurückgedrehte Zeit');return'zug'}},
 sog:{name:'Sog',cd:2,zauber:1,el:'arkan',tu:(c,e)=>dHero(e)>=3&&dHero(e)<=5?npcSchwerkraft(c,e,'Sog',true):undefined},
 abstoss:{name:'Abstoß',cd:2,zauber:1,el:'arkan',tu:(c,e)=>dHero(e)<=2?npcSchwerkraft(c,e,'Abstoß',false):undefined}
});
/* Der Sanduhrträger merkt sich seine LP der letzten beiden Züge. */
function npcZeitZug(c,e){const z=npcZ(e);if(npcV(e).k==='SANDUHR')z.sand=[...(z.sand||[]),e.hp].slice(-3);return false}
const NPC_EIGEN={'NPC-032':npcBundZug,'NPC-033':npcKultZug,'NPC-034':npcPsychoZug,'NPC-035':npcMoenchZug,'NPC-036':npcNonneZug,'NPC-037':npcFeldscherZug,'NPC-038':npcMediumZug,'NPC-040':npcZeitZug};
function npcEigenTakt(c){if(!c?.g)return;npcDaemonenTakt(c);npcKultTakt(c);npcFeldscherTakt(c);npcMediumTakt(c);npcZeitTakt(c);if(H().hp<=0)return;npcMinenTritt(c);npcBodenTakt(c);if(H().hp<=0)return;npcWachtTakt(c);npcSteckbriefTakt(c);npcEintreibTakt(c);npcTruppenTakt(c);npcWasserTakt(c);npcWolkenTakt(c);npcDoppelTakt(c);npcSchlafTakt(c);npcRissTakt(c);blobTakt(c)}
function npcEigenTon(f,v,z,o,schuss,e){npcTonJ(C(),e,f,z,v,o);if(z.segen)o.flat+=2;if(e.npcGeist)o.flat+=e.npcGeistP||2;if(v.jubel)o.flat+=z.jubel||0;if(v.kettenplus&&C().scRooted>0)o.plus2=[1,6];if(z.zorn>=C().round)o.flat+=v.zorn||0;if(v.zins&&z.wut)o.flat+=Math.min(v.zins,C().round-z.wut);if(C().npcSteckbrief===e.id&&H().hc?.marked)o.plus2=[1,6];if(f.n==='Hextech-Psycho')o.flat+=z.ladung||0;if(['Mönch','Grubenkämpfer'].includes(f.n)&&!schuss&&v.waffen[0][0]===null)o.plus2=[1,4]}
const npcEigenChips=(c,e,z)=>[...npcChipsK(c,e,z),c.npcVerbot?.von===e.id?'verbietet: '+NPC_VERBOT[c.npcVerbot.art]:'',z.wild?'in Raserei':'',e.familyId==='NPC-067'&&c.lighting?.dark?'im Dunkeln stärker':'',z.nebel>=c.round?'Nebelgestalt':'',e.familyId==='NPC-064'&&npcSchulter(c,e)?'Schulter an Schulter':'',e.familyId==='NPC-068'&&npcImWasser(c,e.x,e.y)?'im Wasser':'',e.npcGeist?'besessen':'',z.schuetzling&&npcSchuetzling(c,e)?'schützt '+npcSchuetzling(c,e).name:'',z.raub?'mit geplünderter Waffe':'',c.npcSteckbrief===e.id?'hat dich markiert':'',z.tor?'hält ein Tor offen':'',z.segen?'vom Gesang berauscht':'',z.ladung?`Ladung ${z.ladung} von ${NPC_LADUNG}`:'',z.haltung?NPC_HALTUNG[z.haltung]:'',z.gebet?(z.gebet==='heilung'?'als Nächstes: Heilgebet':'als Nächstes: Schutzgebet'):'',e.familyId==='NPC-032'&&npcDaemonVon(c,e)?'hält einen Dämon':''];
const npcEigenAbsicht=(c,e,z)=>npcAbsichtK(z)||(z.bund?'✦ beschwört':z.entl?'⚠ entlädt sich':z.matt?'erschöpft':c.npcGesang?.von.includes(e.id)?'♪ singt':z.pflege?'✚ versorgt':z.lauf&&z.ware?'⚠ flieht mit der Ware':z.lauf?'⚠ schlägt Alarm':z.order?'⚠ gibt einen Befehl':z.signal?'⚠ gibt ein Signal':z.bahn?'⚠ nimmt Anlauf':z.schlag?'⚠ holt aus':z.wandel?'verwandelt sich':z.topf?'rührt im Kessel':npcFelder(c,'oel').some(q=>q.von===e.id)?'⚠ zündet das Öl an':z.fordert?`fordert ${fm(z.fordert)}`:'');
