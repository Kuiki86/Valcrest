// Painted movement of the four heroes (decision 186): three sheets for each figure in practice clothes, six cells of 512 each.
// Every cell has its lowest point on row 470, its middle at 256, and one scale: standing, a figure is 380 high.
// figur.mjs, which bends the standing picture, stays for the figures without sheets and as the way out when a sheet fails to load.
const ZELLE=512,BODEN=470,STEHT=380;
export const BLAETTER=['rolle','sprung','balken'],FIGUREN=['m','w','w2','w3'];
/* loads the sheets of a figure; null when one is missing, then the caller keeps the old way */
export async function lade(base,figur,blaetter,d=document){
 if(!FIGUREN.includes(figur))return null;const Bild=d.defaultView.Image,b=await Promise.all(blaetter.map(n=>new Promise(ok=>{const i=new Bild();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=new URL(base+'bewegung/'+figur+'_'+n+'.webp',d.baseURI).href})));
 return b.every(Boolean)?Object.fromEntries(blaetter.map((n,k)=>[n,b[k]])):null}
/* one painted pose, nr from 1 to 6. x and fuss: where it stands; gross: height of the standing figure. dreh turns it about its own middle (mitte: height of that middle in cells). */
export function haltung(c,M,blatt,nr,x,fuss,gross,{richtung=1,alpha=1,dreh=0,mitte=.2,atem=0}={}){
 const b=M?.[blatt];if(!b)return;const i=Math.max(0,Math.min(5,nr-1)),k=b.width/3/ZELLE,s=gross/STEHT,m=mitte*ZELLE;
 c.save();c.globalAlpha*=alpha;c.translate(x,fuss);if(richtung<0)c.scale(-1,1);if(dreh){c.translate(0,-m*s);c.rotate(dreh);c.translate(0,m*s)}c.scale(s,s*(1+atem));
 c.drawImage(b,i%3*ZELLE*k,(i/3|0)*ZELLE*k,ZELLE*k,ZELLE*k,-ZELLE/2,-BODEN,ZELLE,ZELLE);c.restore()}
/* a movement: [end of the pose, sheet, number, turn at its start, turn at its end]. The small turns carry one painted pose over into the next. */
export const ABLAUF={
 ausweichen:[[.15,'rolle',2,0,.10],[.36,'rolle',3,-.06,.30],[.56,'rolle',4,-.45,.40],[.74,'rolle',5,-.34,.06],[1,'rolle',6,0,0]],
 abrollen:[[.12,'sprung',3,0,.10],[.36,'sprung',4,-.10,.42],[.68,'sprung',5,-.45,.08],[1,'sprung',6,0,0]],
 gehen:[[.25,'balken',1,0,0],[.5,'balken',2,0,0],[.75,'balken',3,0,0],[1,'balken',4,0,0]]};
export function phase(was,t){const l=ABLAUF[was];t=Math.max(0,Math.min(1,t));let von=0;for(const[bis,blatt,nr,a,e]of l){if(t<bis||bis===1){const u=(t-von)/(bis-von);return{blatt,nr,dreh:a+(e-a)*Math.min(1,u)}}von=bis}}
export function ablauf(c,M,was,t,x,fuss,gross,o={}){const p=phase(was,t);haltung(c,M,p.blatt,p.nr,x,fuss,gross,{...o,dreh:o.ruhig?0:p.dreh})}
