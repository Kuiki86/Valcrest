// Dodge roll (decision 163). Pure rules: the lesson with the practice engines (two crossbows, one hextech lens), and the numbers of the talent in a fight.
// rolle-ansicht.mjs draws the lesson, data/app/08k-ausweichrolle.js connects both to the game.
const F=Object.freeze;
export const STEP=1/60,BAHNEN=5,ROLLZEIT=.36,PAUSE=.1,HERZEN=3,ROEM=F(['I','II','III']);
/* ---- the talent: 15, 25, 40 percent, less twice the armour class of the worn armour */
export const CHANCE=F([0,15,25,40]);
export const chance=(rang,rk=0)=>CHANCE[rang]?Math.max(0,CHANCE[rang]-2*Math.max(0,rk)):0;
// The two fields beside the hero, seen from where the shot comes. Returns the snapped sides: left first.
export function seiten(held,feind){
 const a=Math.atan2(feind[1]-held[1],feind[0]-held[0]);if(held[0]===feind[0]&&held[1]===feind[1])return[];
 return[-1,1].map(s=>{const w=Math.round(a/(Math.PI/4))*Math.PI/4+s*Math.PI/2;return[held[0]+Math.round(Math.cos(w)*1.2+0),held[1]+Math.round(Math.sin(w)*1.2+0)]});
}
export const LEKTIONEN=F([0,1,2,3]); // lessons for the first, second and third rank, one a day
/* ---- the lesson */
export const STUFEN=F([null,
 F({name:'Bolzen',schuesse:12,ziel:1.25,flug:1.05,rast:.85,magie:0,finte:0,doppel:0,zange:0,text:'Zwölf Bolzen, einer nach dem anderen.'}),
 F({name:'Bolzen und Magie',schuesse:16,ziel:.95,flug:.84,rast:.65,magie:.32,finte:.1,doppel:0,zange:.34,text:'Magie trifft zwei Bahnen. Beim Zangenangriff schießen beide Armbrüste zugleich, dann ist nur eine Seite richtig.'}),
 F({name:'Kreuzfeuer',schuesse:22,ziel:.78,flug:.68,rast:.5,magie:.3,finte:.12,doppel:.36,zange:.42,text:'Schneller, mit Finten und Zangenangriffen, und oft folgt gleich der nächste Bolzen.'})]);
function zufall(text){let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// A double shot is a plain bolt that starts to aim when the first one is in the air; so the way back is free again in time.
// From the second lesson on the lens stands in the middle, so the source tells the kind of shot.
// Crates beside the hero. Every free lane keeps a free neighbour, so there is always one way out.
export const ANORDNUNG=F(Array.from({length:1<<BAHNEN},(_,b)=>Array.from({length:BAHNEN},(_,i)=>b>>i&1)).filter(k=>{const voll=k.filter(Boolean).length;return voll>=1&&voll<=2&&k.every((x,i)=>x||k[i-1]===0||k[i+1]===0)}).map(k=>F(k.flatMap((x,i)=>x?[i]:[]))));
export function runde(id,stufe){
 const s=STUFEN[stufe],r=zufall(id+'|'+stufe),plan=[];
 for(let i=0;i<s.schuesse;i++){const finte=i>1&&!plan[i-1].finte&&r()<s.finte,doppel=i>2&&!finte&&!plan[i-1].finte&&!plan[i-1].doppel&&i%4!==0&&r()<s.doppel,magie=i>0&&!doppel&&r()<s.magie,zange=i>0&&!doppel&&!magie&&r()<s.zange;plan.push(F({magie,puppe:magie?1:s.magie?r()<.5?0:2:Math.floor(r()*3),seite:r()<.5?-1:1,finte,doppel,zange,neu:i>0&&i%4===0}))}
 return{id,stufe,s,plan:F(plan),r,t:0,i:0,bahn:2,x:2,von:2,rollt:0,ruhe:0,richtung:1,kisten:[],art:{},ganz:{},kistenNeu:0,zerbrochen:0,ziele:[],naechster:1.1,treffer:0,vorbei:0,knapp:0,status:'active',neu:[]};
}
const frei=(g,b)=>b>=0&&b<BAHNEN&&!g.kisten.includes(b);
export const wege=g=>[-1,1].filter(d=>frei(g,g.bahn+d));
export function rolle(g,d){
 if(g.status!=='active'||g.rollt>0||g.ruhe>0)return false;
 if(!frei(g,g.bahn+d)){g.ruhe=.22;g.neu.push({art:'versperrt',richtung:d});return false}
 const bald=g.ziele.find(z=>z.flug!=null&&z.bahnen.includes(g.bahn));if(bald&&bald.flug<.42){g.knapp++;g.neu.push({art:'knapp'})}
 g.von=g.bahn;g.bahn+=d;g.richtung=d;g.rollt=ROLLZEIT;g.neu.push({art:'rolle',richtung:d});return true;
}
// A crate breaks at the first hit, a barrel at the second; then the lane is free.
export const HALT=F({kiste:1,fass:2});
function bricht(g,b){if(!g.kisten.includes(b))return;if(--g.ganz[b]>0){g.neu.push({art:'riss',bahn:b,was:g.art[b]});return}g.neu.push({art:'splitter',bahn:b,was:g.art[b]});g.kisten=g.kisten.filter(x=>x!==b);g.zerbrochen++}
function stelleUm(g){const w=ANORDNUNG.filter(k=>!k.includes(g.bahn)&&k.join()!==g.kisten.join());g.kisten=[...w[Math.floor(g.r()*w.length)]];g.art={};g.ganz={};for(const b of g.kisten){g.art[b]=g.r()<.45?'fass':'kiste';g.ganz[b]=HALT[g.art[b]]}g.neu.push({art:'kisten'})}
/* Magic and the pincer cover a second lane beside the hero: a free one when both sides are free, otherwise the blocked one,
   so the crate there takes the hit. There is always one side left to roll to. */
export function nebenbahn(g,z){if(!z.magie&&!z.zange)return null;const w=wege(g),b=g.bahn+(w.length>1?z.seite:w.length?-w[0]:z.seite);return b>=0&&b<BAHNEN?b:null}
// The shot leaves the engine: from now on its lanes are fixed.
function loese(g,z){const n=nebenbahn(g,z);z.bahnen=n==null?[g.bahn]:[g.bahn,n];z.flug=g.s.flug;z.gesamt=g.s.flug;g.neu.push({art:'schuss',magie:z.magie,zange:z.zange&&n!=null})}
export function schritt(g){
 if(g.status!=='active')return g.status;const h=STEP;g.t+=h;
 if(g.rollt>0){g.rollt=Math.max(0,g.rollt-h);const u=1-g.rollt/ROLLZEIT;g.x=g.von+(g.bahn-g.von)*(1-(1-u)*(1-u));if(!g.rollt){g.x=g.bahn;g.ruhe=PAUSE}}else if(g.ruhe>0)g.ruhe=Math.max(0,g.ruhe-h);
 if(!g.ziele.length||g.plan[g.i]?.doppel&&g.ziele.every(z=>z.flug!=null)){
  if(g.i<g.plan.length&&(g.naechster-=h)<=0){const p=g.plan[g.i++];g.ziele.push({...p,nr:g.i,ziel:p.doppel?Math.max(.3,g.s.ziel*.5):g.s.ziel,zielGesamt:p.doppel?Math.max(.3,g.s.ziel*.5):g.s.ziel,flug:null,bahnen:[]});g.neu.push({art:'ziel',magie:p.magie,zange:p.zange});g.naechster=g.plan[g.i]?.doppel?0:g.s.rast}
 }
 for(const z of g.ziele){
  if(z.flug==null){z.ziel-=h;if(z.finte&&z.ziel<z.zielGesamt*.25){z.weg=true;g.vorbei++;g.neu.push({art:'finte'})}else if(z.ziel<=0)loese(g,z);continue}
  z.flug-=h;if(z.flug>0)continue;z.weg=true;for(const b of z.bahnen)bricht(g,b);
  if(z.bahnen.some(b=>Math.abs(b-g.x)<.55)){g.treffer++;g.neu.push({art:'treffer',magie:z.magie});if(g.treffer>=HERZEN){g.status='failed';g.neu.push({art:'ende'})}}
  else{g.vorbei++;g.neu.push({art:'vorbei',magie:z.magie,bahnen:z.bahnen})}
 }
 const vorher=g.ziele.length;g.ziele=g.ziele.filter(z=>!z.weg);
 if(vorher&&!g.ziele.length&&g.plan[g.i]?.neu&&g.status==='active'){stelleUm(g);g.naechster=Math.max(g.naechster,.8)}
 if(g.status==='active'&&g.i>=g.plan.length&&!g.ziele.length&&!g.rollt){g.status='passed';g.neu.push({art:'ende'})}
 return g.status;
}
// Only a round played to its end with this id counts for the lesson.
export const echt=(g,id,stufe)=>g?.status==='passed'&&g.id===id&&g.stufe===stufe&&g.i===STUFEN[stufe].schuesse&&g.treffer<HERZEN;
