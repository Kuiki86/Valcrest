import test from 'node:test';
import A from 'node:assert/strict';
import * as N from './nachtwache.mjs';
// A squire who looks at most every 0.25 s, points at the nearest danger and spares souls.
function watch(stage,seed,{eyes=true,trust=false,all=false,take=false}={}){
 const g=N.vigil(stage,seed);let aim=null,look=0,k=0;
 while(g.status==='active'&&k++<60*400){if(g.phase==='frage'){N.decide(g,g.fragen[g.wave-1].wahl[(seed+g.wave)%2].id);continue}if(take&&g.gift&&g.gift.left<5)N.takeGift(g);
  if((look-=N.STEP)<=0){look=.25;aim=null;const foes=g.list.filter(o=>all||o.kind!=='seele'&&(o.kind!=='maske'||o.seen||!trust)).map(o=>({o,d:Math.hypot(o.x-N.ALTAR[0],o.y-N.ALTAR[1])})).sort((a,b)=>a.d-b.d);
   if(eyes&&!g.dim&&foes[0]&&foes[0].d<.72){const {o}=foes[0];const soul=g.list.some(q=>q.kind==='seele'&&q.lit>.2&&Math.abs(Math.atan2(q.y-N.ALTAR[1],q.x-N.ALTAR[0])-Math.atan2(o.y-N.ALTAR[1],o.x-N.ALTAR[0]))<.4);if(!soul||all||foes[0].d<.2)aim=[o.x,o.y]}}
  N.vigilStep(g,aim)}
 A.ok(k<60*400,'the night ends');return g;
}
test('an attentive squire passes nearly always; sleeping, burning everything and trusting masks do not',()=>{
 for(let st=1;st<=3;st++){let ok=0,burn=0;for(let seed=0;seed<200;seed++){const g=watch(st,seed);ok+=g.status==='passed';A.equal(watch(st,seed,{eyes:false}).status,'failed');burn+=watch(st,seed,{all:true}).status==='failed'}A.ok(ok>=150,st+' passed '+ok);if(st>1)A.ok(burn>=120,st+' burn '+burn)}
 let trusting=0;for(let seed=0;seed<200;seed++)trusting+=watch(3,seed,{trust:true}).status==='failed';A.ok(trusting>=100,'trusting '+trusting);
});
test('light: it drains, runs dry, rests; souls strengthen it',()=>{
 const g=N.vigil(1,3);g.next=999;for(let i=0;i<60*7;i++)N.vigilStep(g,[.5,.1]);A.equal(g.dim,true);A.equal(N.inLight(g,.5,.4),false);for(let i=0;i<60*2;i++)N.vigilStep(g,null);A.equal(g.dim,false);A.ok(g.light>50);
 g.light=40;g.list=[{id:9,kind:'seele',x:.5,y:.77,hp:1,lit:0,v:.1,way:0}];while(g.list.length)N.vigilStep(g,null);A.equal(g.saved,1);A.ok(g.light>64);A.equal(g.candles,N.CANDLES);
});
test('choices: each question has two, both can be taken, and the stated price is what happens',()=>{
 for(const q of N.FRAGEN)for(const w of q.wahl){const g=N.vigil(2,1);g.phase='frage';g.wave=1;g.fragen[0]=q;A.equal(N.decide(g,'unbekannt'),null);A.equal(N.decide(g,w.id),w);A.equal(g.candles,N.CANDLES+(w.candle??0));A.equal(g.max,100+(w.light??0));A.equal(g.phase,'wache');A.deepEqual(g.choices,[q.id+':'+w.id]);A.equal(N.decide(g,w.id),null)}
 A.equal(new Set(N.vigil(3,5).fragen.map(q=>q.id)).size,2);
});
test('the temptation: it can be refused, taken gifts cost the oath, and the last word is the player\'s',()=>{
 let pure=0,taken=0;for(let seed=0;seed<200;seed++){const g=watch(4,seed);A.equal(g.oath,100);A.equal(g.taken,0);if(g.status==='passed'){pure++;A.equal(g.choices.length,2)}const h=watch(4,seed,{take:true});A.equal(h.oath,Math.max(0,100-34*h.taken));if(h.status==='passed'){taken++;A.ok(h.taken>0);A.match(h.choices.at(-1),/^morgen:(ablegen|behalten)$/)}}
 A.ok(pure>=120,'pure '+pure);A.ok(taken>=120,'taken '+taken);for(let st=1;st<=3;st++){const g=N.vigil(st,2);while(g.phase==='wache'&&g.status==='active'){N.vigilStep(g,null);A.equal(g.gift,null)}A.equal(N.takeGift(g),false)}
 const g=N.vigil(4,1);while(!g.gift)N.vigilStep(g,null);g.light=3;A.ok(N.takeGift(g));A.equal(g.light,g.max);A.equal(N.takeGift(g),false);const w=N.halfWidth(g);A.ok(w>N.SPREAD);
});
