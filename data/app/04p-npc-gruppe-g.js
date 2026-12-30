/* ============ NPC Encounter 2.0, Gruppe G: Magie und Kulte (ab NPC-032) ============
 * Werte und Gewichte wie in integration/npc-encounter/group-g/variants.json; tests/npc-gruppe-g.cjs vergleicht beide. Feldnamen wie in 04k.
 * Alle Zustände stehen in e.npcZ oder am gerufenen Dämon und sind reines JSON. */
Object.assign(NPC_FAM,{
'NPC-032':{n:'Dämonenbeschwörer',rx:/d(?:ä|ae)monenbeschwör|dämonologe|dämonologin/i,st:[8,10,12,16,10,16],hp:16,mana:22,mv:3,min:4,zauber:'INT',r:[['*robe',100]],robe:'robe_blut_n',waffen:[['dolch',45],['zauberstab',35],['stab',20]],kram:[['manatrank',20]],flucht:20,fest:{feuer:15,schatten:15,licht:-25},echo:['schatten','feuer'],orte:['tiefe','gosse'],v:[
 {k:'IMPMEISTER',n:'Impmeister',g:35,daemon:'glutimp',ruf:3,a:['daemonenruf','funke','fluchnadel']},
 {k:'HOELLENBINDER',n:'Höllenbinder',g:30,daemon:'kettenknecht',ruf:6,a:['daemonenruf','fluchnadel','funke']},
 {k:'PAKTOPFERER',n:'Paktopferer',g:20,daemon:'aschefresser',ruf:6,blutruf:20,a:['daemonenopfer','daemonenruf','fluchnadel']},
 {k:'PORTALKNECHT',n:'Portalknecht',g:15,daemon:'glutimp',ruf:6,tor:3,a:['daemonenruf','funke','fluchnadel']}]}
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
  clog(`✦ ${e.name} wirkt Dämon beschwören.`);if(npcZauberStoert(c,e,'Dämon beschwören'))return'zug';z.bund={wo,r:c.round};z.lpAlt=e.hp;npcSag(c,e,'Beschwörung','power');clog(`${e.name} zieht einen Bannkreis. Noch kannst du das Ritual brechen.`);return'zug'}},
 /* Der Paktopferer gibt seinen Dämon her und heilt sich um die Hälfte von dessen LP. */
 daemonenopfer:{name:'Dämon opfern',cd:2,zauber:1,el:'schatten',tu:(c,e)=>{const s=e.hp<=e.max/2&&npcDaemonVon(c,e);if(!s)return;const n=Math.ceil(s.hp/2);s.hp=0;s.fled=1;clog(`${e.name} opfert den ${s.name}.`);npcHeile(e,e,n,'Opfer');return'zug'}}
});
/* Zu Beginn der Gegnerphase: War der Beschwörer betäubt oder hat er seit seinem letzten Zug ein Viertel seiner LP verloren, bricht das Ritual, oder sein Dämon zögert einen Zug. */
function npcDaemonenTakt(c){if(!c?.g)return;for(const e of c.en){if(e.familyId!=='NPC-032'||!e.npcZ)continue;const z=e.npcZ;if(!npcAktiv(e)){delete z.bund;delete z.tor;continue}
 const starr=!!(e.cond.stunned||e.cond.frozen),hart=starr||z.lpAlt!=null&&z.lpAlt-e.hp>=npcViertel(e),s=npcDaemonVon(c,e);z.lpAlt=e.hp;
 if(z.bund&&(hart||npcInNull(c,e.x,e.y)||spellcraftSilenced(e))){delete z.bund;npcSag(c,e,'Ritual gebrochen','blocked');clog(`Der Bannkreis erlischt: ${e.name}s Ritual ist gebrochen.`)}
 else if(s&&hart&&s.npcFrei==null){s.npcZoegert=c.round;clog(`${e.name} wankt, die Bindung an den ${s.name} lockert sich.`)}
 npcTorTritt(c)}}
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
const npcNeuesBild=id=>/^NPC-0(?:3[2-9]|[4-7]\d|80)$/.test(id||'');
function npcBild(e){if(e.npcDaemon&&NPC_DAEMONEN[e.npcDaemon])return`img/npc/070/${e.npcDaemon}_${e.npcPortrait==='w1'?'w1':'m1'}.webp`;const id=e.npcProfile?.familyId;if(e.tier!=='normal'||e.boss||!npcNeuesBild(id)||!NPC_FAM[id])return null;const v=npcV(e),p=e.npcZ?.portrait;return v&&v.k===e.npcProfile.variante&&['m1','w1'].includes(p)?`img/npc/${id.slice(4)}/${NPC_BILDNAME(v.n)}_${p}.webp`:null}
/* Feldzeichen: Bannkreis und Tor. */
function npcKreisZeichen(c,x,y){for(const e of c.en){const z=e.npcZ;if(e.familyId!=='NPC-032'||!z||!npcAktiv(e))continue;const b=z.bund?.wo;
 if(b&&b[0]===x&&b[1]===y)return'<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#ff6a3c"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="33" stroke-dasharray="7 5"/><path d="M50 17 78 66H22Z"/><path d="M50 30v26M38 48h24"/></svg>';
 if(z.tor&&z.tor.x===x&&z.tor.y===y)return'<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#e2365f"><ellipse cx="50" cy="50" rx="30" ry="44"/><ellipse cx="50" cy="50" rx="20" ry="34" stroke-dasharray="4 7"/><path d="M50 22c14 12-14 20 0 32s-10 14 0 24"/></svg>'}return''}
