/* QA4 ambient gold glimmer: one composited SVG spark, no WebGL or permanent animation. */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const selectors='nav.tabs,.v2-hero,.story,.vc-panel-ornaments,#modal.on .box,#modal.on button.pri,#modal.on button.ghost,.vc-action-group .tb,.compose button[data-a="free"]';
const motion=matchMedia('(prefers-reduced-motion: reduce)'),contrast=matchMedia('(forced-colors: active)');
let timer=null,raf=0,overlay=null;
const delay=()=>25000+Math.random()*10000;
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(overlay)overlay.remove();overlay=null;}
function schedule(){clearTimeout(timer);if(!document.hidden&&!motion.matches&&!contrast.matches)timer=setTimeout(tick,delay());}
function svg(tag,attrs){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function visible(el){const b=el.getBoundingClientRect();return b.width>=42&&b.height>=24&&b.top>=0&&b.left>=0&&b.bottom<=innerHeight&&b.right<=innerWidth&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).display!=='none'}
function tick(){
 stop();if(document.hidden||motion.matches||contrast.matches)return;
 const modal=document.querySelector('#modal.on');
 const frames=[...document.querySelectorAll(selectors)].filter(e=>visible(e)&&(!modal||modal.contains(e)));
 if(!frames.length){schedule();return}
 const el=frames[Math.floor(Math.random()*frames.length)];
 overlay=svg('svg',{class:'vc-frame-spark','aria-hidden':'true',focusable:'false'});
 const defs=svg('defs',{}),g=svg('radialGradient',{id:'vc-frame-spark-glow'});
 for(const [offset,color,opacity] of [['0%','#fff5d4',.98],['24%','#f4d18c',.75],['60%','#d4a450',.22],['100%','#d4a450',0]])g.append(svg('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
 defs.append(g);overlay.append(defs);
 const halo=svg('circle',{r:9,fill:'url(#vc-frame-spark-glow)'}),core=svg('circle',{r:1.6,fill:'#fff6dc'}),group=svg('g',{opacity:0});group.append(halo,core);overlay.append(group);document.body.append(overlay);
 const start=performance.now(),duration=1450;
 const side=Math.random()<.5?0:1,reverse=Math.random()<.5;
 function draw(now){
  if(!el.isConnected||!visible(el)||document.hidden||motion.matches||contrast.matches){stop();schedule();return}
  const p=Math.min(1,(now-start)/duration),b=el.getBoundingClientRect();
  const inset=Math.min(5,b.height/5),w=b.width-2*inset,h=b.height-2*inset;
  let d=(reverse?1-p:p)*(2*w+2*h);d=(d+(side?w+h:0))%(2*w+2*h);
  let x,y;if(d<w){x=d;y=0}else if((d-=w)<h){x=w;y=d}else if((d-=h)<w){x=w-d;y=h}else{x=0;y=h-(d-w)}
  group.setAttribute('transform','translate('+(b.left+inset+x)+' '+(b.top+inset+y)+')');
  group.setAttribute('opacity',String(Math.sin(Math.PI*p)*.78));
  if(p<1)raf=requestAnimationFrame(draw);else{stop();schedule()}
 }
 raf=requestAnimationFrame(draw);
}
function refresh(){clearTimeout(timer);stop();schedule()}
 document.addEventListener('visibilitychange',refresh);motion.addEventListener('change',refresh);contrast.addEventListener('change',refresh);schedule();
})();
