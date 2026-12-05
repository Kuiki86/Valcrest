'use strict';
// Research only. Select NPC identities before rendering; protect current scene,
// conversation, companions, rivals, romantic ties and explicitly named NPCs.
function selectNpcNames(records,context={},limit=9){
 if(!Array.isArray(records)||!Number.isInteger(limit)||limit<1||records.some(r=>!r||typeof r.name!=='string'||!r.name||typeof r.protected!=='boolean')||new Set(records.map(r=>r.name)).size!==records.length)return null;
 const names=new Set(records.map(r=>r.name));
 const mandatory=new Set([context.talk,context.companion,context.rival,...(context.present||[]),...records.filter(r=>r.protected).map(r=>r.name)].filter(n=>names.has(n)));
 const norm=s=>String(s||'').normalize('NFC').toLocaleLowerCase('de-DE');
 const query=norm(context.query);
 for(const r of records){
  const n=norm(r.name);
  if(!n)continue;
  const escaped=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(new RegExp('(?:^|[^\\p{L}\\p{N}])'+escaped+'(?:$|[^\\p{L}\\p{N}])','u').test(query))mandatory.add(r.name);
 }
 const picked=new Set(mandatory);
 for(const n of context.recent||[]){if(picked.size>=limit)break;if(names.has(n))picked.add(n)}
 for(const r of records.slice().reverse()){if(picked.size>=limit)break;picked.add(r.name)}
 return records.filter(r=>picked.has(r.name)).map(r=>r.name);
}
module.exports={selectNpcNames};
