/* QA4 ambient gold glimmer: one composited SVG spark, no WebGL or permanent animation. */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const saveSelector='.vc-title .vc-slots article.vc-card',storySelector='#app .story';
const motion=matchMedia('(prefers-reduced-motion: reduce)'),contrast=matchMedia('(forced-colors: active)');
let timer=null,raf=0,overlay=null;
const mode=()=>document.querySelector('.vc-title')?'save':document.querySelector(storySelector)?'story':null;
let activeMode=null;
const delay=()=> (activeMode==='save'?20000:35000)+Math.random()*20000;
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(overlay)overlay.remove();overlay=null;}
function schedule(){clearTimeout(timer);activeMode=mode();if(activeMode&&!document.hidden&&!motion.matches&&!contrast.matches)timer=setTimeout(tick,delay());}
function svg(tag,attrs){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function visible(el,m=activeMode){const b=el.getBoundingClientRect();return b.width>=42&&b.height>=24&&(m==='story'?Math.min(b.bottom,innerHeight)-Math.max(b.top,0)>=24:b.top>=0&&b.bottom<=innerHeight)&&b.left>=0&&b.right<=innerWidth&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).display!=='none'}
function tick(){
 stop();if(document.hidden||motion.matches||contrast.matches)return;
 const modal=document.querySelector('#modal.on');
 const current=mode();if(current!==activeMode){schedule();return}
 const frames=modal?[]:[...document.querySelectorAll(current==='save'?saveSelector:storySelector)].filter(e=>visible(e,current));
 if(!frames.length){schedule();return}
 const el=frames[Math.floor(Math.random()*frames.length)];
 overlay=svg('svg',{class:'vc-frame-spark','aria-hidden':'true',focusable:'false'});
 const defs=svg('defs',{}),g=svg('radialGradient',{id:'vc-frame-spark-glow'});
 for(const [offset,color,opacity] of [['0%','#f6e5bb',.72],['24%','#e2c48a',.40],['60%','#c4a16a',.10],['100%','#d4a450',0]])g.append(svg('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
 defs.append(g);overlay.append(defs);
 const halo=svg('circle',{r:6,fill:'url(#vc-frame-spark-glow)'}),core=svg('circle',{r:0.9,fill:'#f6e5bb'}),group=svg('g',{opacity:0});group.append(halo,core);overlay.append(group);document.body.append(overlay);
 const start=performance.now(),duration=1450;
 const side=Math.random()<.5?0:1,reverse=Math.random()<.5;
 function draw(now){
  if(!el.isConnected||!visible(el)||document.hidden||motion.matches||contrast.matches){stop();schedule();return}
  const p=Math.min(1,(now-start)/duration),b=el.getBoundingClientRect();
  const inset=1,w=b.width-2*inset,h=b.height-2*inset;
  let d=(reverse?1-p:p)*(2*w+2*h);d=(d+(side?w+h:0))%(2*w+2*h);
  let x,y;if(d<w){x=d;y=0}else if((d-=w)<h){x=w;y=d}else if((d-=h)<w){x=w-d;y=h}else{x=0;y=h-(d-w)}
  if(current==='story'){x=side?w:0;const top=Math.max(2,b.top+inset),bottom=Math.min(innerHeight-2,b.bottom-inset);y=top-b.top-inset+(reverse?1-p:p)*(bottom-top)}
  group.setAttribute('transform','translate('+(b.left+inset+x)+' '+(b.top+inset+y)+')');
  group.setAttribute('opacity',String(Math.sin(Math.PI*p)*.50));
  if(p<1)raf=requestAnimationFrame(draw);else{stop();schedule()}
 }
 raf=requestAnimationFrame(draw);
}
function refresh(){clearTimeout(timer);stop();schedule()}
 const observer=new MutationObserver(()=>{if(mode()!==activeMode)refresh()});observer.observe(document.getElementById('app'),{childList:true,subtree:true});
 document.addEventListener('visibilitychange',refresh);motion.addEventListener('change',refresh);contrast.addEventListener('change',refresh);schedule();
})();
