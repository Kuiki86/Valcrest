(function(root){'use strict';
const M=root.ResearchVisualManifest,NS='http://www.w3.org/2000/svg';
const atlasUrl=name=>{try{return root.ResearchVisualInline?.[name]??new URL('visuals/'+name,document.baseURI).href;}catch{return null;}};
function icon(id,x,y,size){const el=document.createElementNS(NS,'svg');el.setAttribute('x',x);el.setAttribute('y',y);el.setAttribute('width',size);el.setAttribute('height',size);el.setAttribute('pointer-events','none');el.setAttribute('aria-hidden','true');el.setAttribute('overflow','hidden');el.setAttribute('viewBox','0 0 24 24');
 const fallback=document.createElementNS(NS,'use');fallback.setAttribute('href','#'+id);fallback.setAttribute('width','24');fallback.setAttribute('height','24');el.append(fallback);
 const a=M.assets[id];if(!a||a.kind==='reserve'||!atlasUrl(a.atlas))return el;
 const picture=document.createElementNS(NS,'svg');picture.setAttribute('viewBox',`${a.x} ${a.y} ${a.size} ${a.size}`);picture.setAttribute('width','24');picture.setAttribute('height','24');picture.setAttribute('overflow','hidden');picture.setAttribute('data-art-id',id);
 const img=document.createElementNS(NS,'image');img.setAttribute('width',M.atlas[a.atlas].width);img.setAttribute('height',M.atlas[a.atlas].height);img.setAttribute('href',atlasUrl(a.atlas));img.addEventListener('load',()=>fallback.setAttribute('visibility','hidden'),{once:true});img.addEventListener('error',()=>{fallback.removeAttribute('visibility');picture.remove();},{once:true});picture.append(img);el.append(picture);return el;
}
// A single declarative SVG clock per effect, no timers or per-frame network calls.
function effect(id,x1,y1,x2,y2,{opacity=1}={}){const a=M.effects?.[id];if(!a)return null;
 const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);if(length<=0)return null;
 const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${(x1+x2)/2} ${(y1+y2)/2}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`);g.setAttribute('pointer-events','none');g.setAttribute('aria-hidden','true');g.setAttribute('opacity',opacity);
 const el=document.createElementNS(NS,'svg');const w=length*256/224,h=w/4;for(const [k,val] of Object.entries({x:-w/2,y:-h/2,width:w,height:h,viewBox:'0 0 256 64',overflow:'hidden','data-effect-id':id}))el.setAttribute(k,val);
 const img=document.createElementNS(NS,'image');img.setAttribute('width',a.width);img.setAttribute('height',a.height);img.setAttribute('href',atlasUrl(a.file));img.addEventListener('error',()=>g.remove(),{once:true});el.append(img);
 if(!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){const anim=document.createElementNS(NS,'animate');const values=Array.from({length:a.frames},(_,i)=>`${i%a.columns*a.frameWidth} ${Math.floor(i/a.columns)*a.frameHeight} ${a.frameWidth} ${a.frameHeight}`);for(const [k,val] of Object.entries({attributeName:'viewBox',values:values.join(';'),dur:(a.frames/a.fps)+'s',calcMode:'discrete',repeatCount:'indefinite'}))anim.setAttribute(k,val);el.append(anim);}g.append(el);return g;
}
root.ResearchVisuals={icon,effect};
})(globalThis);
