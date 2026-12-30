/* ============ NPC Encounter 2.0, Gruppe J: Humanoide und übernatürliche Gegner (ab NPC-062) ============
 * Aufbau wie 04p. Werte wie in integration/npc-encounter/group-j/variants.json; tests/npc-gruppe-j.cjs vergleicht beide. */
Object.assign(NPC_FAM,{
'NPC-062':{n:'Vampir',rx:/\bvampir(?!f|g)/i,st:[14,16,14,12,12,16],hp:17,mana:0,mv:3,min:4,gew:2,r:[[null,60],['lederwams',40]],waffen:[[null,100]],kram:[],flucht:0,fest:{schatten:25},echo:['blut','schatten'],orte:['tiefe'],v:[
 {k:'HOF',n:'Hofvampir',g:30,a:['nebel','bezirzen','biss']},
 {k:'KANAL',n:'Kanalbrut',g:30,a:['nebel','biss','blutender_schnitt']},
 {k:'NEBEL',n:'Nebelwandler',g:25,nebel:2,a:['nebel','biss']},
 {k:'DUELL',n:'Blutduellant',g:15,waffen:[['rapier',100]],a:['nebel','biss','riposte','finte']}]},
'NPC-063':{n:'Werwolf',rx:/werw(?:o|ö)lf/i,st:[16,14,16,8,12,8],hp:18,mana:0,mv:3,min:4,r:[[null,100]],waffen:[[null,100]],kram:[],flucht:0,echo:['natur'],orte:['hain'],v:[
 {k:'RUDEL',n:'Rudelhetzer',g:35,wild:50,rudel:1,a:['zerreissender_hieb']},
 {k:'MOND',n:'Mondraser',g:25,wild:70,wut:4,a:['zerreissender_hieb']},
 {k:'FAEHRTE',n:'Fährtenwolf',g:25,wild:50,a:['anspringen','zerreissender_hieb']},
 {k:'GRAU',n:'Graupelz',g:15,wild:50,heilt:2,a:['zerreissender_hieb']}]},
'NPC-064':{n:'Ork',rx:/\bork(?:in|s)?\b|\bork-/i,st:[16,10,16,8,10,10],hp:16,mana:0,mv:2,min:2,r:[['lederwams',60],['kettenhemd',40]],waffen:[['streitaxt',60],['schwerer_knueppel',40]],kram:[],flucht:5,orte:['hain','tiefe'],v:[
 {k:'BRECHER',n:'Orkbrecher',g:35,waffen:[['hammer',100]],a:['ruestungsbrecher','wuchtschlag']},
 {k:'SPALTER',n:'Orkspalter',g:25,waffen:[['zweihandaxt',100]],a:['kraftvoller_hieb']},
 {k:'TROMPETE',n:'Kriegstrompeter',g:20,a:['aufruf','kriegsschrei']},
 {k:'SCHILD',n:'Schildork',g:20,schild:100,waffen:[['streitaxt',60],['streitkolben',40]],a:['schildwall','schildstoss']}]},
'NPC-065':{n:'Goblin',rx:/goblin/i,st:[8,14,10,12,8,8],hp:7,mana:0,mv:4,min:1,r:[[null,50],['flickenwams',50]],waffen:[['dolch',100]],kram:[],flucht:0,orte:['tiefe'],v:[
 {k:'SCHROTT',n:'Schrottsammler',g:35,a:['schrottwurf']},
 {k:'PILZ',n:'Pilzwerfer',g:25,a:['pilzwurf']},
 {k:'ZUENDLER',n:'Zündler',g:25,extra:[['feuerbombe',100]],a:['alchemistischer_wurf','sandwurf']},
 {k:'TUNNEL',n:'Tunnelhuscher',g:15,a:['tunnel','hinterhaeltiger_stich']}]},
'NPC-066':{n:'Oger',rx:/\boger/i,st:[19,8,18,6,8,8],hp:26,mana:0,mv:2,min:4,gew:2,r:[[null,60],['lederwams',40]],waffen:[['schwerer_knueppel',100]],kram:[],flucht:5,orte:['hain','tiefe'],v:[
 {k:'KEULE',n:'Keulenschwinger',g:35,weit:1,reich:1,a:[]},
 {k:'FELS',n:'Felswerfer',g:25,weit:1,reich:5,a:[]},
 {k:'LAST',n:'Lastenträger',g:20,ware:1,weit:0,reich:1,a:['schubser']},
 {k:'KETTE',n:'Kettenoger',g:20,weit:0,reich:1,a:['kettenzug']}]},
'NPC-067':{n:'Kobold',rx:/kobold/i,st:[8,13,10,14,12,10],hp:8,mana:0,mv:3,min:1,r:[['lederwams',60],[null,40]],waffen:[['dolch',60],['speer',40]],kram:[],flucht:25,orte:['tiefe','messing'],v:[
 {k:'SCHACHT',n:'Schachtläufer',g:30,a:['huschhieb','licht_loeschen']},
 {k:'KRISTALL',n:'Kristallpicker',g:25,a:['kristallwurf','licht_loeschen']},
 {k:'DRAHT',n:'Drahtzieher',g:25,a:['stolperdraht','licht_loeschen']},
 {k:'LICHT',n:'Lichtlöscher',g:20,dunkel:4,a:['licht_loeschen','hinterhaeltiger_stich']}]},
'NPC-068':{n:'Meervolk',rx:/meervolk|meermann|meerfrau|wassermann\b|\bnixe/i,st:[13,14,14,12,14,14],hp:16,mana:0,mv:3,min:3,r:[['lederwams',60],[null,40]],waffen:[['speer',70],['dolch',30]],kram:[],flucht:15,echo:['frost'],orte:['hafen'],v:[
 {k:'RIFF',n:'Riffwächter',g:35,schild:70,waffen:[['speer',100]],a:['flut','abwehrstoss','gezielter_stoss']},
 {k:'GEZEITEN',n:'Gezeitensänger',g:25,flut:1,a:['flut','lockruf']},
 {k:'PERLE',n:'Perltaucher',g:20,a:['flut','netzwurf']},
 {k:'TANG',n:'Tangflechter',g:20,a:['flut','tang']}]}
});
/* ============ NPC-062 Vampir: Blut und Nebel ============ Er gilt als untot: Weihwasser und Licht wirken. */
Object.assign(NPC_NACH,{saugen:(c,e,got)=>{const a=e.hp;e.hp=Math.min(e.max,e.hp+got);if(e.hp>a)clog(`${e.name} trinkt und heilt sich um ${e.hp-a}.`)},
 gegenlicht:(c,e)=>npcZustand(e,'blinded',1),niederreissen:(c,e)=>NPC_NACH.liegt(c,e)});
Object.assign(NPC_K,{
 biss:{name:'Biss',cd:3,tu:(c,e)=>{if(dHero(e)>1||!npcRuhig(c)||npcProz(25))return;npcSchlag(c,e,{name:'Biss',dice:[1,8],nach:'saugen'});return'zug'}},
 nebel:{name:'Nebelgestalt',cd:4,tu:(c,e,z)=>{if((z.nebelN||0)>=(npcV(e).nebel||1)||e.hp>e.max*(npcV(e).nebel?.7:.45)||e.scRooted||e.heldBy)return;z.nebelN=(z.nebelN||0)+1;z.nebel=c.round+1;npcWeg(e,3);npcSag(c,e,'Nebel','blocked');clog(`${e.name} zerfließt zu Nebel und treibt davon. Nur Licht trifft ihn jetzt voll.`);return'zug'}},
 bezirzen:{name:'Bezirzen',cd:4,tu:(c,e)=>{if(dHero(e)>4||c.npcSpottBis>=c.round||!npcRuhig(c))return;const p=npcProbe('WEI',npcSG(e,'CHA')-2);npcSag(c,e,'Bezirzen');if(p.ok)clog(`Du reißt den Blick los (${p.t}).`);else{c.npcSpottBis=c.round+2;clog(`${e.name}s Blick lähmt deinen Willen (${p.t}): −2 auf Angriffe für zwei Runden.`)}return'zug'}},
/* NPC-063 */
 anspringen:{name:'Anspringen',cd:4,tu:(c,e)=>npcSturm(c,e,'Anspringen',{plus:[1,4],nach:'niederreissen'})},
/* NPC-065 */
 schrottwurf:{name:'Schrottwurf',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Schrottwurf',fern:1,dice:[1,4],nach:npcProz(25)?'rost1':undefined});return'zug'}},
 pilzwurf:{name:'Pilzwurf',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<1||d>3||H().hc?.poisoned||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;const p=npcProbe('KON',npcSG(e,'INT')-1);npcSag(c,e,'Pilzwurf');if(p.ok)clog(`Du hältst in der Sporenwolke den Atem an (${p.t}).`);else npcZustand(e,'poisoned',2);return'zug'}},
/* NPC-067 */
 licht_loeschen:{name:'Licht löschen',cd:99,einmal:1,tu:(c,e)=>{if(c.lighting?.dark||c.npcDunkel||!npcV(e).dunkel&&e.hp>e.max*.7&&c.round<3)return;c.npcDunkel=1;c.lighting=rc11CombatLighting('dark');npcSag(c,e,'Licht aus','blocked');clog(`${e.name} löscht jedes Licht. Im Dunkeln treffen Kobolde härter, Licht-Schaden macht es wieder hell.`);return'zug'}},
 huschhieb:npcS('Huschhieb',2,{nach:'schritt'}),
 kristallwurf:{name:'Kristallwurf',cd:2,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Kristallwurf',fern:1,dice:[1,4],el:'blitz',nach:npcProz(20)?'gegenlicht':undefined});return'zug'}},
 stolperdraht:{name:'Stolperdraht',cd:2,tu:(c,e)=>{if(npcFelder(c,'draht').filter(q=>q.von===e.id).length>=3||dHero(e)<2)return;const l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const d=cheb(x,y,...c.g.h);if(gFree(x,y)&&!gTer(x,y)&&d>=1&&d<=2&&!(c.npcBoden||[]).some(q=>q.x===x&&q.y===y))l.push([x,y,gDistP(x,y,e)+d/10])}const p=l.sort((a,b)=>a[2]-b[2])[0];if(!p)return;npcFeldLege(c,e,'draht',[[p[0],p[1]]],99);npcSag(c,e,'Draht','blocked');clog(`${e.name} spannt einen Draht. Die Stelle glitzert, tritt nicht hinein.`);return'zug'}},
/* NPC-068 */
 flut:{name:'Flut',cd:5,tu:(c,e)=>{if(npcFelder(c,'flut').length||dHero(e)>4)return;const gross=npcV(e).flut,l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++)if((gross?Math.abs(x-e.x)+Math.abs(y-e.y)<=2:cheb(x,y,e.x,e.y)<=1)&&!['deckung','fass','wasser'].includes(gTer(x,y)))l.push([x,y]);npcFeldLege(c,e,'flut',l,4);npcSag(c,e,'Flut','blocked');clog(`Wasser quillt um ${e.name} auf. Darin ist das Meervolk stärker, lock es heraus.`);return'zug'}},
 lockruf:{name:'Lockruf',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<2||d>5||!npcRuhig(c))return;const p=npcProbe('WEI',npcSG(e,'CHA'));npcSag(c,e,'Lockruf');if(p.ok)clog(`Du hältst dir die Ohren zu (${p.t}).`);else{clog(`Das Lied zieht dich ins Wasser (${p.t}).`);for(let i=0;i<2&&dHero(e)>1;i++)if(!npcStossHeld(e,true))break}return'zug'}},
 tang:{name:'Tangfessel',cd:4,tu:(c,e)=>{if(dHero(e)>4||c.scRooted>0||!npcRuhig(c))return;const nass=npcImWasser(c,...c.g.h),p=nass?null:npcProbe('GES',npcSG(e,'GES'));npcSag(c,e,'Tang');if(p?.ok)clog(`Du springst aus dem Tang (${p.t}).`);else{clog(nass?'Im Wasser gibt es kein Entkommen: Tang schlingt sich um deine Beine.':`Tang schlingt sich um deine Beine (${p.t}).`);npcGearTrapRoot(c)}return'zug'}}
});
/* ============ NPC-063 Werwolf: die Raserei ============
 * Unter seiner Schwelle bleibt er einen Zug lang stehen und verwandelt sich ganz. In diesem Augenblick trifft ihn alles anderthalbfach, danach ist er stärker und schneller. */
function npcWolfZug(c,e){const z=npcZ(e),v=npcV(e);if(v.heilt&&e.hp<e.max&&!e.cond.burning){const n=Math.min(e.max-e.hp,v.heilt+Math.floor(e.L/4));e.hp+=n;clog(`${e.name}s Wunden schließen sich: +${n} LP. Feuer hält das auf.`)}
 if(z.wandel){delete z.wandel;z.wild=1;npcHeile(e,e,dice(1,8)+Math.floor(e.L/2),'Raserei');clog(`${e.name} ist jetzt ganz Bestie: mehr Schaden, mehr Tempo.`);if(v.rudel&&!c.en.some(x=>x.npcHerr===e.id&&x.hp>0)){const s=npcRufe(c,e,{name:'Grauwolf',el:'phys',hp:5+2*e.L,dmg:[1,6],db:Math.floor(e.L/3)});if(s){s.npcAbgang='läuft davon';clog('Aus dem Dunkel springt ein Grauwolf an seine Seite.')}}return true}
 if(!z.wild&&e.hp<=e.max*v.wild/100){z.wandel=c.round;npcSag(c,e,'Verwandlung','blocked');clog(`${e.name} krümmt sich und verwandelt sich. Jetzt ist er verwundbar!`);return true}return false}
/* ============ NPC-064 Ork: Schulter an Schulter ============ */
const npcIstArt=(x,id)=>x.familyId===id||!x.npcProfile&&!x.mon&&!x.boss&&npcFamilieZu(x.name)?.id===id;
const npcSchulter=(c,e)=>c.en.some(x=>x!==e&&npcAktiv(x)&&npcIstArt(x,'NPC-064')&&gDistP(x.x,x.y,e)<=1);
/* ============ NPC-065 Goblin: mutig nur zu mehreren ============ */
function npcGoblinZug(c,e){const z=npcZ(e);if(npcFreunde(e).length){z.mut=1;return false}if(!z.lauf&&!z.mut&&e.hp>e.max*.6)return false;return npcLaufZug(c,e,true,{los:`${e.name} steht plötzlich allein da und sucht das Weite.`,lauf:`${e.name} rennt davon.`,weg:`${e.name} ist verschwunden.`})}
const npcRudel=(c,e,id)=>c.en.filter(x=>x!==e&&npcAktiv(x)&&npcIstArt(x,id)&&dHero(x)<=1).length;
/* ============ NPC-066 Oger: ausholen, dann zuschlagen ============
 * Jeden zweiten Zug holt er sichtbar aus. Der Schlag geht auf die leuchtenden Felder, egal wer dort noch steht. */
function npcOgerZug(c,e){const z=npcZ(e),v=npcV(e);
 if(z.schlag){const q=z.schlag;delete z.schlag;npcSag(c,e,'Wucht','hit');if(cheb(q.x,q.y,...c.g.h)<=q.weit){const p=npcProbe('KON',npcSG(e,'STR')-2),g=hurtHero(dice(3,6)+npcMod(e,'STR'),'phys',e);clog(`${q.fern?'Der Felsblock':'Die Keule'} trifft dich: ${g} Schaden.`);if(H().hp>0&&!p.ok)npcZustand(e,'stunned',1)}else clog(`${q.fern?'Der Felsblock':'Die Keule'} kracht auf leeren Boden.`);for(const a of [...allyAll(c)])if(a.hp>0&&cheb(q.x,q.y,a.x,a.y)<=q.weit)allyHurt(c,a,dice(3,6),'phys',{name:'Wucht'});z.cd.schlag=c.round+2;return true}
 const d=dHero(e);if(z.cd.schlag>c.round||d>v.reich||v.reich>1&&d<2||!npcRuhig(c)||v.reich>1&&gCombat2Line(e,c.g.h)?.blocked)return false;z.schlag={x:c.g.h[0],y:c.g.h[1],weit:v.weit,...(v.reich>1?{fern:1}:{})};npcSag(c,e,'Ausholen','blocked');clog(`${e.name} ${v.reich>1?'stemmt einen Felsblock':'holt weit aus'}. Weg von den leuchtenden Feldern!`);return true}
/* ============ NPC-067 Kobold: Licht ============ */
function npcLichtAn(c){if(!c.npcDunkel)return;delete c.npcDunkel;c.lighting=rc11CombatLighting(null);clog('Dein Licht vertreibt die Dunkelheit.')}
/* ============ NPC-068 Meervolk: Wasser ============ */
const npcImWasser=(c,x,y)=>gTer(x,y)==='wasser'||npcFelder(c,'flut').some(q=>q.x===x&&q.y===y);
function npcWasserTakt(c){for(const e of c.en)if(e.familyId==='NPC-068'&&npcAktiv(e)&&e.hp<e.max&&npcImWasser(c,e.x,e.y)){const n=Math.min(e.max-e.hp,dice(1,4));e.hp+=n;clog(`Das Wasser stärkt ${e.name}: +${n} LP.`)}if(npcFelder(c,'flut').some(q=>q.x===c.g.h[0]&&q.y===c.g.h[1])&&!H().hc?.slowed)npcLangsam(c.en.find(e=>npcAktiv(e))||c.en[0],1)}
/* Vorteile der Gruppe J im Angriff und beim Einstecken. */
function npcTonJ(c,e,f,z,v,o){if(z.wild)o.flat+=v.wut||2;if(f.n==='Werwolf'||f.n==='Vampir'&&v.k!=='DUELL')o.plus2=[1,4];if(f.n==='Ork'&&npcSchulter(c,e)){o.flat+=2;o.hit++}if(f.n==='Goblin'&&npcRudel(c,e,'NPC-065'))o.flat++,o.hit++;if(f.n==='Kobold'&&c.lighting?.dark)o.plus2=[1,v.dunkel||3];if(f.n==='Meervolk'&&npcImWasser(c,e.x,e.y)){o.flat+=2;o.hit++}}
function npcSchadenJ(c,e,z,n,el){if(z.wandel){n=Math.ceil(n*1.5);clog(`Mitten in der Verwandlung: ${e.name} ist verwundbar.`)}if(z.nebel>=c.round&&el==='licht'){delete z.nebel;clog(`Das Licht zerreißt den Nebel, ${e.name} steht wieder fest vor dir.`)}else if(z.nebel>=c.round){n=Math.max(1,Math.ceil(n/4));clog('Der Schlag geht fast ganz durch den Nebel.')}return n}
Object.assign(NPC_EIGEN,{'NPC-063':npcWolfZug,'NPC-065':npcGoblinZug,'NPC-066':npcOgerZug});
const npcFeldJ=(c,x,y)=>c.en.some(e=>{const z=e.npcZ;if(!z||!npcAktiv(e))return false;return z.bahn?.some(p=>p[0]===x&&p[1]===y)||z.schlag&&cheb(x,y,z.schlag.x,z.schlag.y)<=z.schlag.weit});
