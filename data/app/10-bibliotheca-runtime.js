/* Location-scoped Bibliotheca reader.
   Books are offered only while the scene is inside a registered, accessible
   place. Opening a title is read-only: it does not award XP or unlock content. */
const VC_BIBLIOTHECA_PLACEMENTS=Object.freeze({
 "ARK-053":["book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte"],
 "KRH-010":["book-chronica-magorum.02-die-magierin-die-niemals-siegte"],
 "KRH-019":["book-chronica-magorum.03-der-k-nig-aus-asche","book-chronica-obscura.chronica-obscura-ii-der-krieg-der-sieben-magier"],
 "ARK-017":["book-chronica-magorum.04-jenseits-der-bekannten-welt","book-chronica-magorum.10-der-erste-magier"],
 "ARK-029":["book-chronica-magorum.05-der-dieb-des-donners"],
 "STE-019":["book-chronica-magorum.06-der-garten-der-tausend-jahre"],
 "GIL-014":["book-chronica-magorum.07-das-gold-der-narren"],
 "ARK-037":["book-chronica-magorum.08-die-blinde-seherin"],
 "STE-032":["book-chronica-magorum.09-der-baumeister-der-unendlichkeit"],
 "STE-033":["book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt"],
 "ARK-054":["book-liber-prohibitus.01-jenseits-des-letzten-atemzugs","book-liber-prohibitus.02-die-gestohlene-stunde","book-liber-prohibitus.03-der-magier-ohne-schatten","book-liber-prohibitus.04-das-schweigen-der-sph-ren","book-liber-prohibitus.05-die-dreizehnte-rune","book-liber-prohibitus.06-briefe-an-eine-tote","book-liber-prohibitus.07-der-name-den-niemand-sprach","book-liber-prohibitus.08-das-schweigen-der-zw-lf","book-liber-prohibitus.09-die-nacht-der-zerbrochenen-siegel","book-liber-prohibitus.10-die-anklage-des-severin-veyr"]
});
const VC_BIBLIOTHECA_SERIES=Object.freeze({
 "chronica-magorum":{name:"Chronica Magorum",icon:"📘"},
 "chronica-obscura":{name:"Chronica Obscura",icon:"📜"},
 "liber-prohibitus":{name:"Liber Prohibitus",icon:"🔒"}
});
let vcBibliothecaCache=null;
function bibliothecaPlace(){
 if(!S||!S.scene||S.scene.loc!==S.loc||typeof S.scene.ort!=="string"||!S.scene.ort.trim())return null;
 const api=globalThis.ValcrestLocationContext;if(!api)return null;
 try{
  const state=api.syncState(S.locationKnowledge,{war:!!(S.srt&&S.srt.war===1),bowlOpened:!!(S.exp&&S.exp.bowl&&S.exp.bowl.opened===1),casinoKnown:S.perm?.casino===1});
  const house=H().origin==="novize"&&S.acad?S.acad.house:null;
  return api.select({district:S.loc,state,mature:S.mature===true,text:S.scene.ort,house}).find(p=>!p.blocked&&p.n===S.scene.ort)||null;
 }catch(_){return null}
}
function bibliothecaTitlesAt(place){
 if(!place)return [];
 const ids=VC_BIBLIOTHECA_PLACEMENTS[place.id]||[];
 if(place.id!=="ARK-054")return ids.map(id=>({id,series:id.startsWith("book-chronica-obscura.")?"chronica-obscura":"chronica-magorum"}));
 // The prohibited list is never projected unless the map registry confirms
 // that the secret ARK-054 place is actually discovered and current.
 if(!S.locationKnowledge?.discovered?.includes("ARK-054"))return [];
 return ids.map(id=>({id,series:"liber-prohibitus"}));
}
function bibliothecaCanInspect(){const place=bibliothecaPlace();return !!place&&bibliothecaTitlesAt(place).length>0}
function bibliothecaPrompt(a){
 const place=bibliothecaPlace(),titles=bibliothecaTitlesAt(place);
 if(!place||!titles.length||!/(buch|bücher|band|lesen|lese|schrift|einband|seiten)/i.test(String(a&&(a.say||a.text)||"")))return "";
 return "\n\nBUCHFUND AM AKTUELLEN ORT (Host-Katalog): Der Held betrachtet Bücher in "+place.n+". Verfügbare Titel: "+titles.map(x=>VC_BIBLIOTHECA_SERIES[x.series].name+" · "+x.id).join("; ")+". Erzähle kurz, wie diese Bände am Ort liegen. Keine Inhalte, Folgen, Belohnungen oder Freischaltungen erfinden. Der Spieler kann anschließend über „Bücher ansehen“ ein Piktogramm wählen; nur dort gelistete Bände sind auswählbar.";
}
function bibliothecaInspect(){
 const place=bibliothecaPlace(),available=bibliothecaTitlesAt(place);
 if(!place||!available.length){toast("Hier ist kein zugänglicher Buchfund verzeichnet.");return}
 const cards=available.map(x=>{
  const series=VC_BIBLIOTHECA_SERIES[x.series],entry=vcBibliothecaCache?.index?.books?.find(b=>b.id===x.id);
  const title=entry?.title||({ "book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte":"Der Mann, der den Himmel vermessen wollte" })[x.id]||"Buch";
  return '<button class="opt" data-a="bookLibraryRead" data-v="'+esc(x.id)+'"><span style="font-size:25px;flex:none" aria-hidden="true">'+series.icon+'</span><span style="flex:1"><b>'+esc(title)+'</b><br><span class="small mute">'+esc(series.name)+' · '+esc(place.n)+'</span></span><span aria-hidden="true">›</span></button>';
 }).join("");
 modal('<h2>📚 Bücher am Fundort</h2><p class="small mute">'+esc(place.n)+' · Wähle einen Band zum Lesen.</p><div class="opts">'+cards+'</div><div class="row" style="margin-top:12px"><button class="ghost" data-a="close">Schließen</button></div>');
}
async function bibliothecaLoad(){
 if(vcBibliothecaCache)return vcBibliothecaCache;
 if(!globalThis.__vcBibliothecaLoad){
  globalThis.__vcBibliothecaLoad=(async()=>{
   const base=new URL("data/books/bibliotheca-valcrestis/",document.baseURI);
   const [ir,cr,mod]=await Promise.all([
    fetch(new URL("index.json",base)),fetch(new URL("catalog.json",base)),
    import(new URL("integration/squire/book-catalog.mjs",document.baseURI).href)
   ]);
   if(!ir.ok||!cr.ok)throw Error("BOOK_CATALOG_HTTP");
   const index=await ir.json(),data=await cr.json();
   if(index.status!=="published"||data.status!=="published"||!Array.isArray(index.books)||index.books.length!==22||!Array.isArray(data.catalog?.titles))throw Error("BOOK_CATALOG_SHAPE");
   const engine=mod.createBookCatalog(data.catalog),entries=new Map(index.books.map(b=>[b.id,b]));
   return {index,engine,entries};
  })();
 }
 vcBibliothecaCache=await globalThis.__vcBibliothecaLoad;return vcBibliothecaCache;
}
async function bibliothecaRead(id){
 const place=bibliothecaPlace(),allowed=new Set(bibliothecaTitlesAt(place).map(x=>x.id));
 if(!place||!allowed.has(id)){toast("Dieses Buch ist an diesem Fundort nicht verfügbar.");return}
 const owner=S,slot=U.slot,run=S.persist?.run_id;
 if(U.view==="story")nfiPush("tab");
 const q={kind:"location-library",loading:true,id,placeId:place.id,placeName:place.n,owner,slot,run};
 U.view="book";U.book=q;render();scrollTo(0,0);
 try{
  const lib=await bibliothecaLoad(),meta=lib.entries.get(id);
  if(!meta||!allowed.has(id)||bibliothecaPlace()?.id!==place.id)throw Error("BOOK_LOCATION_CHANGED");
  const projected=lib.engine.project({uid:"location-read-"+id,def:id},[]);
  if(!projected||projected.pages.length!==meta.pageCount)throw Error("BOOK_PROJECTION");
  if(S!==owner||U.slot!==slot||S.persist?.run_id!==run||U.book!==q||U.view!=="book")return;
  q.loading=false;q.title=meta.title;q.series=VC_BIBLIOTHECA_SERIES[meta.series]?.name||meta.series;q.pages=projected.pages;render();
 }catch(e){if(S===owner&&U.book===q&&U.view==="book"){q.loading=false;q.error=true;render()}}
}
function bibliothecaBookView(q){
 const back='<div class="row noprint" style="justify-content:space-between;margin-bottom:10px"><button class="ghost sm" data-a="tab" data-v="story">← Zurück</button><button class="sm pri" data-a="bookPrint">Drucken oder als PDF sichern</button></div>';
 if(q!==U.book||q.owner!==S||q.slot!==U.slot||q.run!==S.persist?.run_id)return back+'<p class="mute">Diese Lektüre ist nicht mehr mit dem aktiven Spielstand verbunden.</p>';
 if(q.loading)return back+'<p role="status">Der Band wird aufgeschlagen …</p>';
 if(q.error||!Array.isArray(q.pages))return back+'<p role="alert">Der Band konnte nicht geladen werden.</p><button class="sm pri" data-a="bookLibraryRead" data-v="'+esc(q.id)+'">Erneut versuchen</button>';
 return back+'<article id="book" class="book"><section class="bcover"><div aria-hidden="true" style="font-size:42px">'+(q.series==="Chronica Obscura"?"📜":q.series==="Liber Prohibitus"?"🔒":"📘")+'</div><h1>'+esc(q.title)+'</h1><p class="bsub">'+esc(q.series)+'</p><p class="small mute">Fundort: '+esc(q.placeName)+' · Lektüre ohne Spielstandbelohnung</p></section><section class="btoc"><h2>Inhalt</h2>'+q.pages.map((p,i)=>'<p>'+esc((p.text.split("\n")[0]||("Seite "+(i+1))).replace(/^#+\s*/,''))+'</p>').join("")+'</section>'+q.pages.map((p,i)=>'<section class="bchap"><h2>Seite '+(i+1)+'</h2>'+manuscriptChapterHtml({text:p.text})+'</section>').join("")+'<p class="bend">~ Ende des Bandes ~</p></article>';
}
