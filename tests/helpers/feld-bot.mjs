// Plays the short examinations and the plan of the great field trial by the real rules (node test and browser test).
import * as J from '../../integration/squire/jagdspiele.mjs';
import * as X from '../../integration/squire/feldpruefung.mjs';
export function mini(g){
 for(let k=0;k<60*90&&g.status==='active';k++){
  if(g.game==='feuer')J.fireStep(g,3*J.STEP,g.phase==='pusten'&&g.flame<62);
  else if(g.game==='korb')J.sortFind(g,g.finds[g.card].take);
  else if(g.game==='schuss'){J.shootingStep(g);for(const f of J.visible(g))if(!f.friend&&g.t-f.at>.3)J.shootAt(g,f.place)}
  else if(g.game==='faehrte'){const T=g.trails[g.at];if(g.phase==='raten')J.nameTrack(g,T.kind);else J.trackStep(g,k%2&&g.held?null:T.path[Math.min(J.TRAIL-1,g.p+2)])}
  else{const w=g.rows.find(w=>!w.done);if(w){const d=(w.z-g.z)/g.v,an=l=>w.row.find(b=>b.lane===l),geht=l=>an(l)?.kind!=='dicht',z=[-1,0,1].filter(geht).sort((a,b)=>(an(a)?1:0)-(an(b)?1:0)||Math.abs(a-g.lane)-Math.abs(b-g.lane))[0];
    if(z!==g.lane&&d<1.1)J.steer(g,z<g.lane?'left':'right');const b=an(g.lane);if(b&&d<.3&&d>.1){if(b.kind==='tief'&&g.jump<=0)J.steer(g,'up');if(b.kind==='hoch'&&g.slide<=0)J.steer(g,'down')}}J.runStep(g)}}
 return g}
const geht=(g,id)=>Object.keys(X.ORTE).find(o=>X.taten(g,o).some(t=>t.id===id&&t.ok));
/** Next sensible action as [place, action], or null when the day is done. */
export function plan(g){const l=g.tag===1?['lager:stein','bachauf','schoepfen','dach']:g.tag===2?['himmel',...(g.wasser.rein<2?['schoepfen']:[]),'sammeln',...(g.gift?['pruefen']:[]),'faehrte','feuer']:[...(g.gift?['pruefen']:[]),'faehrte'];for(const id of l){const o=geht(g,id);if(o)return [o,id]}return null}
export const vorSchlaf=g=>{const m=g.tier==='wolf'&&g.kennt?'hueten':'haengen';return X.kannst(g,m)?m:'schlafen'};
