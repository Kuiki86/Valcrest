/* V2.31: Discovery-gated underground and maritime visual layer. No routing. */
(function(root){'use strict';
const depth=[{"id":"TIE-001","floor":-1,"x":180,"y":850,"kind":"network"},{"id":"TIE-002","floor":-1,"x":240,"y":875,"kind":"passage"},{"id":"TIE-003","floor":-1,"x":440,"y":600,"kind":"room"},{"id":"TIE-005","floor":-1,"x":490,"y":580,"kind":"hall"},{"id":"TIE-006","floor":-1,"x":490,"y":580,"kind":"interior"},{"id":"TIE-008","floor":-1,"x":460,"y":590,"kind":"passage"},{"id":"TIE-014","floor":-1,"x":850,"y":860,"kind":"sluice"},{"id":"TIE-018","floor":-1,"x":850,"y":560,"kind":"building"},{"id":"TIE-019","floor":-1,"x":180,"y":810,"kind":"reservoir"},{"id":"TIE-020","floor":-1,"x":720,"y":680,"kind":"station"},{"id":"TIE-010","floor":-2,"x":500,"y":340,"kind":"network"},{"id":"TIE-012","floor":-2,"x":500,"y":480,"kind":"network"},{"id":"TIE-015","floor":-2,"x":810,"y":220,"kind":"entrance"},{"id":"TIE-016","floor":-2,"x":810,"y":250,"kind":"passage"},{"id":"TIE-017","floor":-2,"x":810,"y":280,"kind":"room"},{"id":"TIE-021","floor":-2,"x":500,"y":380,"kind":"cemetery"},{"id":"TIE-022","floor":-2,"x":540,"y":410,"kind":"hall"},{"id":"TIE-024","floor":-2,"x":180,"y":260,"kind":"area"},{"id":"TIE-025","floor":-2,"x":690,"y":500,"kind":"water"},{"id":"TIE-026","floor":-2,"x":690,"y":530,"kind":"tower"},{"id":"TIE-011","floor":-3,"x":500,"y":500,"kind":"area"},{"id":"TIE-029","floor":-3,"x":810,"y":460,"kind":"mine"},{"id":"TIE-030","floor":-3,"x":540,"y":440,"kind":"archive"},{"id":"TIE-031","floor":-3,"x":700,"y":460,"kind":"hall"},{"id":"TIE-033","floor":-3,"x":500,"y":580,"kind":"area"},{"id":"TIE-034","floor":-3,"x":500,"y":650,"kind":"chamber"},{"id":"TIE-036","floor":-3,"x":500,"y":600,"kind":"bridge"}];
function project(raw,facts,view={}){
 const api=root.ValcrestMapProjection;
 if(!api||!['depth','sea'].includes(view.scope))return [];
 const floor=Number.isInteger(view.floor)?view.floor:(view.scope==='depth'?-1:0);
 const known=api.project(raw,facts,{scope:view.scope,floor}).markers;
 const allowed=new Set(depth.filter(g=>g.floor===floor).map(g=>g.id));
 return known.filter(m=>view.scope==='sea'||allowed.has(m.id)).map(m=>({id:m.id,x:m.x,y:m.y,kind:m.kind,blocked:!!m.blocked,state:m.state}));
}
function render(raw,facts,view={}){
 if(!['depth','sea'].includes(view.scope))return '';
 const v=view.scope==='sea',f=view.floor,known=project(raw,facts,view);
 let s=v?'<rect width="1000" height="1000" fill="'+(f===-1?'#102b3b':'#254a5c')+'"/>'+(f===0?'<path d="M0 0H1000V25H0Z" fill="#938a71"/>':''):'<rect width="1000" height="1000" fill="'+(f===-3?'#1e1b28':f===-2?'#29272a':'#303334')+'"/>';
 s+='<rect x="30" y="30" width="940" height="940" fill="none" stroke="#718273" stroke-dasharray="10 10" opacity=".55"/>';
 for(const m of known){const c=m.blocked?'#c16b68':v?'#78a9bc':'#b0a18a';s+='<g class="vc-explored-zone" data-zone-site="'+m.id+'" pointer-events="none" aria-hidden="true"><circle cx="'+m.x+'" cy="'+m.y+'" r="27" fill="'+c+'" opacity=".22" stroke="'+c+'" stroke-width="2" stroke-dasharray="'+(m.blocked?'5 4':'2 4')+'"/></g>';}
 return s;
}
const api={project,render};if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestDepthSeaMap=api;
})(typeof globalThis!=='undefined'?globalThis:this);
