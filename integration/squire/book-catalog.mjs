// K03 isolated read-only book projection. Not a production save or grant adapter.
export function createBookCatalog(input){
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(x);
 const str=x=>typeof x==="string"&&x.trim().length>0;
 const fail=()=>{throw new TypeError("Invalid book catalog");};
 const titles=new Map(),editions=new Map(),secrets=new Set();
 const readPages=pages=>{
  if(!Array.isArray(pages)||!pages.length||pages.some(p=>!id(p?.id)||!str(p.text))||new Set(pages.map(p=>p.id)).size!==pages.length)fail();
  return pages.map(p=>({id:p.id,text:p.text}));
 };
 const readSecrets=(list,scope,owner)=>{
  if(!Array.isArray(list))fail();
  return list.map(s=>{
   if(!id(s?.id)||secrets.has(s.id)||!str(s.text)||!id(s.pageId))fail();
   if(s.reward!==undefined&&(!["hint","echo","talent","skill","spell","recipe","research"].includes(s.reward?.kind)||!id(s.reward?.id)))fail();
   secrets.add(s.id);
   return {id:s.id,scope,owner,pageId:s.pageId,text:s.text,...(s.reward?{reward:{kind:s.reward.kind,id:s.reward.id}}:{})};
  });
 };
 if(!Array.isArray(input?.titles)||!Array.isArray(input?.editions))fail();
 for(const t of input.titles){
  if(!id(t?.id)||titles.has(t.id)||!str(t.name))fail();
  const pages=readPages(t.pages),hidden=readSecrets(t.secrets,"title",t.id);
  if(hidden.some(s=>!pages.some(p=>p.id===s.pageId)))fail();
  titles.set(t.id,{id:t.id,name:t.name,pages,hidden});
 }
 for(const e of input.editions){
  const title=titles.get(e?.titleId);
  if(!id(e?.id)||editions.has(e.id)||!title||!str(e.name))fail();
  const pages=e.pages?.length?readPages(e.pages):[];
  if(pages.some(p=>title.pages.some(q=>q.id===p.id)))fail();
  const hidden=readSecrets(e.secrets,"edition",e.id);
  if(hidden.some(s=>![...title.pages,...pages].some(p=>p.id===s.pageId)))fail();
  editions.set(e.id,{id:e.id,titleId:e.titleId,name:e.name,pages,hidden});
 }
 // Internal host port only. Resolve inventory ownership, item definition and edition binding
 // using the native save BEFORE invoking; never forward client-supplied item/known data.
 function resolve(item){
  if(!id(item?.uid)||!id(item?.def))return null;
  const title=titles.get(item.def);
  if(!title)return null;
  const edition=item.editionId==null?null:editions.get(item.editionId);
  if(item.editionId!=null&&(!edition||edition.titleId!==title.id))return null;
  return {title,edition,pages:[...title.pages,...(edition?.pages??[])],hidden:[...title.hidden,...(edition?.hidden??[])]};
 }
 function project(item,knownIds=[]){
  const b=resolve(item);
  if(!b||!Array.isArray(knownIds)||!knownIds.every(id))return null;
  const known=new Set(knownIds);
  return {uid:item.uid,title:b.title.name,edition:b.edition?.name??null,pages:b.pages.map(p=>({id:p.id,text:p.text,annotations:b.hidden.filter(s=>s.pageId===p.id&&known.has(s.id)).map(s=>({text:s.text}))}))};
 }
 // Private lookup for a future native transaction. Does not grant, save, or reveal
 // a reward to the player. A confirmed investigation must supply a valid ID.
 function lookupPrivate(item,secretId){
  const s=resolve(item)?.hidden.find(s=>s.id===secretId);
  return s?{...s,...(s.reward?{reward:{...s.reward}}:{})}:null;
 }
 return Object.freeze({project,lookupPrivate});
}
