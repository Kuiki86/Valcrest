(function(root){'use strict';
const M=root.ResearchVisualManifest,NS='http://www.w3.org/2000/svg';
const atlasUrl=name=>{try{return root.ResearchVisualInline?.[name]??new URL('visuals/'+name,document.baseURI).href;}catch{return null;}};
function icon(id,x,y,size){const el=document.createElementNS(NS,'svg');el.setAttribute('x',x);el.setAttribute('y',y);el.setAttribute('width',size);el.setAttribute('height',size);el.setAttribute('pointer-events','none');el.setAttribute('aria-hidden','true');el.setAttribute('overflow','hidden');el.setAttribute('viewBox','0 0 24 24');
 const fallback=document.createElementNS(NS,'use');fallback.setAttribute('href','#'+id);fallback.setAttribute('width','24');fallback.setAttribute('height','24');el.append(fallback);
 const a=M.assets[id];if(!a||a.kind==='reserve'||!atlasUrl(a.atlas))return el;
 const picture=document.createElementNS(NS,'svg');picture.setAttribute('viewBox',`${a.x} ${a.y} ${a.size} ${a.size}`);picture.setAttribute('width','24');picture.setAttribute('height','24');picture.setAttribute('overflow','hidden');picture.setAttribute('data-art-id',id);
 const img=document.createElementNS(NS,'image');img.setAttribute('width',M.atlas[a.atlas].width);img.setAttribute('height',M.atlas[a.atlas].height);img.setAttribute('href',atlasUrl(a.atlas));img.addEventListener('error',()=>picture.remove(),{once:true});picture.append(img);el.append(picture);return el;
}
root.ResearchVisuals={icon};
})(globalThis);
