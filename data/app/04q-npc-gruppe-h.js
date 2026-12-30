/* ============ NPC Encounter 2.0, Gruppe H: Stadt, Hafen und Unterwelt (ab NPC-042) ============
 * Aufbau wie 04p. Werte wie in integration/npc-encounter/group-h/variants.json; tests/npc-gruppe-h.cjs vergleicht beide. */
Object.assign(NPC_FAM,{
'NPC-042':{n:'Schmuggler',rx:/schmuggler/i,st:[10,14,12,12,12,12],hp:14,mana:0,mv:3,min:1,r:[['lederwams',60],[null,40]],waffen:[['dolch',50],['kurzschwert',50]],kram:[],flucht:0,echo:['wind'],orte:['hafen','gosse'],v:[
 {k:'KANAL',n:'Kanalschleuser',g:35,extra:[['rauchbombe',100]],a:['rauchbombe','hinterhaeltiger_stich']},
 {k:'KAI',n:'Kaihändler',g:25,ware:2,a:['sandwurf','finte']},
 {k:'VERSTECK',n:'Versteckläufer',g:20,a:['tarnung','hinterhaeltiger_stich']},
 {k:'GRENZ',n:'Grenzgänger',g:20,waffen:[['kurzbogen',100]],extra:[['dolch',100]],a:['beinschuss','gezielter_schuss']}]},
'NPC-043':{n:'Matrose',rx:/matrose|matrosin|seemann|seefrau|harpunier/i,st:[14,14,14,8,10,10],hp:13,mana:0,mv:3,min:1,r:[[null,60],['lederwams',40]],kram:[['rumflasche',30]],flucht:20,orte:['hafen'],v:[
 {k:'TAKLER',n:'Takler',g:35,waffen:[['dolch',100]],a:['seilwurf','dreckiger_tritt']},
 {k:'DECK',n:'Decksmann',g:30,waffen:[['holzknueppel',100]],a:['niederringen','schubser']},
 {k:'HARPUNE',n:'Harpunier',g:20,waffen:[['speer',100]],a:['harpune','gezielter_stoss']},
 {k:'LOTSE',n:'Lotse',g:15,waffen:[['entersaebel',60],['kurzschwert',40]],a:['kurs','saebelhieb']}]}
});
/* ============ NPC-042 Schmuggler: Flucht mit der Ware ============
 * Ab der dritten Runde oder unter 60 % LP schultert er die Kiste und läuft zum Rand des Feldes. Steht er dort und du nicht neben ihm, ist er in seinem nächsten Zug weg. Besiegst du ihn oder gibt er auf, gehört dir die Ware. */
const NPC_WARE=[['rumflasche',30],['heiltrank',20],['manatrank',15],['giftphiole',15],['krafttrank',10],['runenstein',10]];
function npcEigenStart(e,v){if(e.familyId!=='NPC-042')return;e.npcZ.ware=Array.from({length:v.ware||1},()=>npcWahl(NPC_WARE)[0])}
function npcWareAb(c,e){const w=e.npcZ?.ware;if(!w?.length)return;delete e.npcZ.ware;if(e.fled||U.sim)return;for(const k of w){const it=makeItem(k);S.inv.items.push(it);autoPlace(it)}U.mc=null;const t=w.map(k=>IT[k].n).join(' und ');clog(`In der Kiste: ${t}. Sie gehört dir.`);toast('Schmuggelware: '+t)}
const npcAmRand=e=>e.x===0||e.y===0||e.x===gW()-1||e.y===gH()-1;
function npcSchmugglerZug(c,e){const z=npcZ(e);if(!z.ware?.length)return false;if(!z.lauf){if(c.round<3&&e.hp>=e.max*.6)return false;z.lauf=c.round;clog(`${e.name} schultert die Kiste und will sich davonmachen. Stell dich ihm in den Weg!`)}
 if(e.scRooted||e.heldBy)return false;const nah=dHero(e)<=1;
 if(npcAmRand(e)&&!nah&&z.rand){e.fled=1;e.hp=0;gCombat2EnemyHighlight(c,e,'escape',null,e.el,'Flucht',e.name);clog(`💨 ${e.name} ist mit der Ware entkommen.`);return true}
 if(nah&&npcProz(50))return false;
 const wert=(x,y)=>Math.min(x,y,gW()-1-x,gH()-1-y)*2-cheb(x,y,...c.g.h);let ging=0;for(let i=Math.max(1,npcSchritt(e)-1);i>0;i--){const p=gNb(e.x,e.y).filter(q=>gFree(...q)&&wert(...q)<wert(e.x,e.y)).sort((a,b)=>wert(...a)-wert(...b))[0];if(!p)break;[e.x,e.y]=p;ging++}
 z.rand=npcAmRand(e)&&dHero(e)>1?1:0;if(!ging&&!z.rand)return false;clog(z.rand?`${e.name} hat den Rand erreicht. Gleich ist er weg!`:`${e.name} läuft mit der Kiste davon.`);return true}
/* ============ NPC-043 Matrose: Seil, Harpune, Kurs ============ */
NPC_NACH.harpune=(c,e)=>{for(let i=0;i<2&&dHero(e)>1;i++)if(!npcStossHeld(e,true))break};
Object.assign(NPC_K,{
 seilwurf:{name:'Seilwurf',cd:4,tu:(c,e)=>{const d=dHero(e);if(d<2||d>3||c.scRooted>0||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;const p=npcProbe('GES',npcSG(e,'GES'));npcSag(c,e,'Seilwurf');if(p.ok)clog(`Du duckst dich unter ${e.name}s Schlinge weg (${p.t}).`);else{clog(`${e.name} wirft dir eine Schlinge um die Beine (${p.t}).`);npcGearTrapRoot(c)}return'zug'}},
 harpune:{name:'Harpune',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Harpune',fern:1,dice:[1,8],nach:'harpune'});return'zug'}},
 kurs:{name:'Kurs ansagen',cd:4,tu:(c,e)=>{const l=npcFreunde(e).filter(x=>!x.summon&&gDistP(x.x,x.y,e)<=4&&!(x.marschBis>=c.round));if(!l.length)return;for(const x of l)x.marschBis=c.round+1;npcSag(c,e,'Kurs','blocked');clog(`${e.name} brüllt den Kurs: +2 auf Angriffe für ${l.map(x=>x.name).join(', ')}, zwei Runden lang.`);return'zug'}}
});
NPC_EIGEN['NPC-042']=npcSchmugglerZug;
