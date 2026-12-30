// What all games of skill share: one set of colours, the crystal that marks a point, and the heart that beats when it gets tight.
// The fine dress names the colours in data/ui-fein-spiele.css; without it every game keeps its own.
export const FARBE=Object.freeze({gut:'#6fcdbb',acht:'#e4cc98',not:'#e07f5c',licht:'#8fe6ee',gold:'#d9bd85',grund:'#071a1e'});
export const SCHRIFT='Cinzel,Georgia,serif';
export const istFein=d=>d.documentElement?.dataset?.kleid==='fein';
/** 0 = good, 1 = watch out, 2 = now. */
export const licht=i=>['var(--sp-gut,#7bd88f)','var(--sp-acht,#e7c06a)','var(--sp-not,#ff6b4a)'][i];
export const faerbe=(e,f)=>{if(e.dataset.f!==f){e.dataset.f=f;e.style.stroke=e.style.color=f}};
/** One beat, then the next one sooner the tighter it gets. enge <= 0 is quiet, 1 is the last moment. */
export function herz(ton){let t=0;return(enge,dt)=>{if(!(enge>0)){t=0;return}t-=dt;if(t<=0){t=.95-.55*Math.min(1,enge);ton('herz')}}}
/** The crystal of the fine dress for a canvas; nothing is drawn until it has loaded. */
let stein=null;
export function kristall(c,win,x,y,h){if(!stein){stein=new win.Image();stein.src=new URL('../../assets/ui_v3/raute_a.webp',import.meta.url).href}if(!stein.complete||!stein.naturalWidth)return;c.save();c.shadowColor='#5fe0e6';c.shadowBlur=7;c.drawImage(stein,x-h*.4,y-h*.5,h*.8,h);c.restore()}
/** A dial as one fine line: dark bed, thin colours, a needle of gold and the crystal at its tip. a0..a1 is the arc, wert runs from 0 to 1. */
export function bogen(c,win,{x,y,r,a0,a1,zonen,wert}){const A=v=>a0+(a1-a0)*v,a=A(Math.max(0,Math.min(1,wert))),strich=(von,bis,f,b,rad=r)=>{c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.arc(x,y,rad,von,bis);c.stroke()};
 c.save();c.lineCap='round';strich(a0,a1,'rgba(4,16,20,.72)',15);strich(a0,a1,'rgba(217,189,133,.75)',1.1,r+8.5);strich(a0,a1,'rgba(217,189,133,.35)',1,r-8.5);c.lineCap='butt';
 for(const[p,q,f]of zonen){c.globalAlpha=wert>=p&&wert<=q?1:.6;strich(A(p)+.02,A(q)-.02,f,3)}c.globalAlpha=1;
 const v=c.createLinearGradient(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r);v.addColorStop(0,'rgba(228,204,152,0)');v.addColorStop(.55,'rgba(228,204,152,.95)');c.strokeStyle=v;c.lineWidth=1.6;c.shadowColor='#000';c.shadowBlur=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*(r-9),y+Math.sin(a)*(r-9));c.stroke();c.restore();kristall(c,win,x+Math.cos(a)*r,y+Math.sin(a)*r,23)}
/** A way or a store as a hairline with the crystal at its end; stands when h is given instead of w. */
export function linie(c,win,{x,y,w=0,h=0,wert,farbe=FARBE.gold}){const k=Math.max(0,Math.min(1,wert)),zieh=(f,b,u)=>{c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*u,y+h*u);c.stroke()};c.save();c.lineCap='round';zieh('rgba(4,16,20,.78)',7,1);zieh('rgba(217,189,133,.4)',1.2,1);zieh(farbe,2.4,k);c.restore();kristall(c,win,x+w*k,y+h*k,17)}
/** A short word above the scene on a soft dark cloud instead of a badge. */
export function wort(c,t,x,y,farbe='#f3e6c6',px=14){c.save();c.font=`600 ${px}px ${SCHRIFT}`;c.textAlign='center';c.textBaseline='middle';const b=c.measureText(t).width/2+26;c.translate(x,y);c.scale(b,17);const v=c.createRadialGradient(0,0,0,0,0,1);v.addColorStop(.35,'rgba(6,20,24,.86)');v.addColorStop(1,'rgba(6,20,24,0)');c.fillStyle=v;c.fillRect(-1,-1,2,2);c.restore();c.save();c.font=`600 ${px}px ${SCHRIFT}`;c.textAlign='center';c.textBaseline='middle';c.shadowColor='#000';c.shadowBlur=4;c.fillStyle=farbe;c.fillText(t,x,y+1);c.restore()}
