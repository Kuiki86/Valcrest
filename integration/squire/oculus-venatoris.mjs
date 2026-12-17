// Oculus Venatoris: local, non-entitling visual practice. No world time,
// inventory, XP, bestiary or save mutations. The host owns session binding.
export {assets,sprite,woodland,sceneAssets,sceneLayers,sceneArt} from './oculus-art.mjs';
export const TIME_MS=45000; // provisional practice parameter, not progression balance
export const motifs=Object.freeze({
 wolf:Object.freeze({name:'Wolf',kind:'animal',clue:'Spitze Ohren, langer Fang und buschiger Schwanz.'}),
 raven:Object.freeze({name:'Rabe',kind:'animal',clue:'Dunkles Gefieder und kräftiger Schnabel.'}),
 bear:Object.freeze({name:'Bär',kind:'animal',clue:'Runder Rücken, kurze Ohren und breite Tatzen.'}),
 fern:Object.freeze({name:'Farn',kind:'plant',clue:'Gefiederte Wedel, die aus einem gemeinsamen Ansatz wachsen.'}),
 grass:Object.freeze({name:'Grasbüschel',kind:'plant',clue:'Schmale, lange Halme, die sich vom Boden auffächern.'}),
 bush:Object.freeze({name:'Strauch',kind:'plant',clue:'Dichtes, bodennahes Gehölz mit verzweigten Trieben.'}),
 mushroom:Object.freeze({name:'Pilz',kind:'distractor'}),
 rock:Object.freeze({name:'Stein',kind:'distractor'}),
 stump:Object.freeze({name:'Baumstumpf',kind:'distractor'}),
 twig:Object.freeze({name:'Ast',kind:'distractor'})
});
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function createRound(seed,mode,now){
 if(!Number.isInteger(seed)||!['free','timed'].includes(mode)||!Number.isFinite(now))throw TypeError('Oculus round');
 const r=rng(seed),animals=['wolf','raven','bear'],plants=['fern','grass','bush'];
 const types=shuffle([...animals,...plants,'mushroom','rock','stump','twig','mushroom','rock','stump','twig','rock','twig'],r);
 const targets=shuffle([...shuffle(animals,r).slice(0,2),...shuffle(plants,r).slice(0,2)],r);
 // A bounded jitter within distinct cells prevents overlapping hit areas, even
 // when the artwork or zoom changes. All targets have exactly one instance.
 const objects=Object.freeze(types.map((type,i)=>Object.freeze({id:'o'+i,type,x:90+(i%4)*180+Math.round((r()-.5)*68),y:60+Math.floor(i/4)*120+Math.round((r()-.5)*24)})));
 return {seed:seed>>>0,mode,deadline:mode==='timed'?now+TIME_MS:null,objects,targets:Object.freeze(targets),found:[],misses:0,status:'active',message:'Beobachte den Wald aufmerksam.'};
}
export function tick(round,now){
 if(round.status==='active'&&round.deadline!==null&&now>=round.deadline){round.status='expired';round.message='Die Zeit ist abgelaufen. Versuche es erneut oder übe ohne Zeitlimit.';}
 return round.status;
}
export function remaining(round,now){return round.deadline===null?null:Math.max(0,Math.ceil((round.deadline-now)/1000));}
export function select(round,id,now){
 if(tick(round,now)!=='active')return false;
 const obj=round.objects.find(o=>o.id===id);
 if(!obj||round.found.includes(obj.type))return false;
 if(!round.targets.includes(obj.type)){round.misses++;round.message='Das ist nicht einer der gesuchten Funde.';return false;}
 round.found.push(obj.type);
 round.message=motifs[obj.type].name+' erkannt.';
 if(round.found.length===round.targets.length){round.status='passed';round.message='Alle gesuchten Tiere und Pflanzen erkannt.';}
 return true;
}
