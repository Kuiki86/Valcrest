/* Location-scoped Bibliotheca reader.
   Books are offered only while the scene is inside a registered, accessible
   place. Opening a title is read-only: it does not award XP or unlock content. */
const VC_BIBLIOTHECA_PLACEMENTS=Object.freeze({
 "ARK-104":["book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte"],
 "STE-004":["book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte"],
 "GIL-104":["book-chronica-magorum.02-die-magierin-die-niemals-siegte"],
 "GIL-105":["book-chronica-magorum.02-die-magierin-die-niemals-siegte"],
 "KRH-104":["book-chronica-magorum.03-der-k-nig-aus-asche","book-chronica-obscura.chronica-obscura-ii-der-krieg-der-sieben-magier"],
 "KRH-019":["book-chronica-magorum.03-der-k-nig-aus-asche","book-chronica-obscura.chronica-obscura-ii-der-krieg-der-sieben-magier"],
 "ARK-103":["book-chronica-magorum.04-jenseits-der-bekannten-welt"],
 "GIL-102":["book-chronica-magorum.05-der-dieb-des-donners"],
 "MES-005":["book-chronica-magorum.05-der-dieb-des-donners"],
 "STE-109":["book-chronica-magorum.06-der-garten-der-tausend-jahre"],
 "KRH-023":["book-chronica-magorum.06-der-garten-der-tausend-jahre"],
 "GIL-014":["book-chronica-magorum.07-das-gold-der-narren"],
 "GIL-016":["book-chronica-magorum.07-das-gold-der-narren"],
 "GIL-040":["book-chronica-magorum.07-das-gold-der-narren","book-chronica-obscura.chronica-obscura-vi-das-k-nigreich-hinter-dem-nebel","book-herbarium-valcrestis.02-flora-silvestris","book-bestiarium-valcrestis.01-bestiae-silvestres"],
 "ARK-037":["book-chronica-magorum.08-die-blinde-seherin","book-chronica-obscura.chronica-obscura-ix-der-stern-unter-der-erde"],
 "KIR-023":["book-chronica-magorum.08-die-blinde-seherin","book-chronica-obscura.chronica-obscura-vii-die-kathedrale-ohne-gott"],
 "STE-107":["book-chronica-magorum.09-der-baumeister-der-unendlichkeit"],
 "STE-032":["book-chronica-magorum.09-der-baumeister-der-unendlichkeit"],
 "ARK-017":["book-chronica-magorum.10-der-erste-magier"],
 "ARK-054":["book-liber-prohibitus.01-jenseits-des-letzten-atemzugs","book-liber-prohibitus.02-die-gestohlene-stunde","book-liber-prohibitus.03-der-magier-ohne-schatten","book-liber-prohibitus.04-das-schweigen-der-sph-ren","book-liber-prohibitus.05-die-dreizehnte-rune","book-liber-prohibitus.06-briefe-an-eine-tote","book-liber-prohibitus.07-der-name-den-niemand-sprach","book-liber-prohibitus.08-das-schweigen-der-zw-lf","book-liber-prohibitus.09-die-nacht-der-zerbrochenen-siegel","book-liber-prohibitus.10-die-anklage-des-severin-veyr"],
 "STE-110":["book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt"],
 "KIR-031":["book-chronica-obscura.chronica-obscura-iii-das-kloster-der-vergessenen-namen"],
 "KIR-036":["book-chronica-obscura.chronica-obscura-iii-das-kloster-der-vergessenen-namen"],
 "ARK-009":["book-chronica-obscura.chronica-obscura-iii-das-kloster-der-vergessenen-namen"],
 "MES-016":["book-chronica-obscura.chronica-obscura-iv-die-stunde-die-niemals-endete"],
 "GOS-024":["book-chronica-obscura.chronica-obscura-v-die-pfeife-im-nebel"],
 "STE-027":["book-chronica-obscura.chronica-obscura-v-die-pfeife-im-nebel"],
 "GIL-029":["book-chronica-obscura.chronica-obscura-v-die-pfeife-im-nebel"],
 "HAF-030":["book-chronica-obscura.chronica-obscura-vi-das-k-nigreich-hinter-dem-nebel"],
 "ARK-055":["book-chronica-obscura.chronica-obscura-vi-das-k-nigreich-hinter-dem-nebel"],
 "KIR-030":["book-chronica-obscura.chronica-obscura-vii-die-kathedrale-ohne-gott"],
 "MES-015":["book-chronica-obscura.chronica-obscura-vii-die-kathedrale-ohne-gott"],
 "ARK-045":["book-chronica-obscura.chronica-obscura-viii-der-spiegel-der-ungelebten-leben"],
 "ARK-049":["book-chronica-obscura.chronica-obscura-viii-der-spiegel-der-ungelebten-leben"],
 "ARK-008":["book-chronica-obscura.chronica-obscura-viii-der-spiegel-der-ungelebten-leben"],
 "ARK-033":["book-chronica-obscura.chronica-obscura-ix-der-stern-unter-der-erde"],
 "TIE-019":["book-chronica-obscura.chronica-obscura-ix-der-stern-unter-der-erde"],
 "ARK-020":["book-chronica-obscura.chronica-obscura-x-die-chronik-der-ungeschriebenen-dinge"],
 "ARK-014":["book-chronica-obscura.chronica-obscura-x-die-chronik-der-ungeschriebenen-dinge"],
 "GIL-019":["book-chronica-obscura.chronica-obscura-x-die-chronik-der-ungeschriebenen-dinge"],
 "GIL-004":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.02-flora-silvestris","book-herbarium-valcrestis.03-radices-et-fungi","book-herbarium-valcrestis.04-flora-aquatica","book-herbarium-valcrestis.05-flora-extremis","book-herbarium-valcrestis.06-herba-arcana","book-herbarium-valcrestis.07-catalysatores","book-herbarium-valcrestis.08-flora-venenata","book-herbarium-valcrestis.09-flora-obscura","book-herbarium-valcrestis.10-hortus-alchemicus"],
 "GIL-028":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.02-flora-silvestris","book-herbarium-valcrestis.03-radices-et-fungi","book-herbarium-valcrestis.04-flora-aquatica","book-herbarium-valcrestis.05-flora-extremis","book-herbarium-valcrestis.06-herba-arcana","book-herbarium-valcrestis.07-catalysatores","book-herbarium-valcrestis.08-flora-venenata","book-herbarium-valcrestis.09-flora-obscura","book-herbarium-valcrestis.10-hortus-alchemicus"],
 "ARK-022":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.02-flora-silvestris","book-herbarium-valcrestis.03-radices-et-fungi","book-herbarium-valcrestis.04-flora-aquatica","book-herbarium-valcrestis.05-flora-extremis","book-herbarium-valcrestis.06-herba-arcana","book-herbarium-valcrestis.07-catalysatores","book-herbarium-valcrestis.08-flora-venenata","book-herbarium-valcrestis.09-flora-obscura","book-herbarium-valcrestis.10-hortus-alchemicus"],
 "ARK-051":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.08-flora-venenata"],
 "KIR-010":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.08-flora-venenata"],
 "GOS-042":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.08-flora-venenata"],
 "STE-023":["book-herbarium-valcrestis.01-herba-medicinalis"],
 "KIR-014":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.10-hortus-alchemicus"],
 "HAI-011":["book-herbarium-valcrestis.01-herba-medicinalis","book-herbarium-valcrestis.02-flora-silvestris","book-herbarium-valcrestis.03-radices-et-fungi","book-herbarium-valcrestis.10-hortus-alchemicus"],
 "HAI-024":["book-herbarium-valcrestis.02-flora-silvestris","book-herbarium-valcrestis.03-radices-et-fungi","book-herbarium-valcrestis.08-flora-venenata"],
 "TIE-024":["book-herbarium-valcrestis.03-radices-et-fungi"],
 "HAF-037":["book-herbarium-valcrestis.04-flora-aquatica"],
 "ARK-058":["book-herbarium-valcrestis.04-flora-aquatica"],
 "KIR-035":["book-herbarium-valcrestis.04-flora-aquatica"],
 "HAI-013":["book-herbarium-valcrestis.04-flora-aquatica"],
 "KRH-035":["book-herbarium-valcrestis.05-flora-extremis"],
 "HAF-046":["book-herbarium-valcrestis.05-flora-extremis"],
 "HAI-022":["book-herbarium-valcrestis.06-herba-arcana","book-herbarium-valcrestis.09-flora-obscura"],
 "ARK-059":["book-herbarium-valcrestis.06-herba-arcana","book-herbarium-valcrestis.10-hortus-alchemicus"],
 "ARK-063":["book-herbarium-valcrestis.06-herba-arcana"],
 "ARK-031":["book-herbarium-valcrestis.07-catalysatores"],
 "ARK-003":["book-herbarium-valcrestis.07-catalysatores"],
 "GIL-041":["book-herbarium-valcrestis.07-catalysatores","book-gilden-handwerk-valcrestis.06-essenz-tinte-und-zahnrad"],
 "HAF-002":["book-herbarium-valcrestis.08-flora-venenata"],
 "ARK-060":["book-herbarium-valcrestis.09-flora-obscura"],
 "GOS-035":["book-herbarium-valcrestis.09-flora-obscura"],
 "STE-019":["book-herbarium-valcrestis.10-hortus-alchemicus"],
 "KRH-025":["book-herbarium-valcrestis.10-hortus-alchemicus"],
 "KRH-024":["book-herbarium-valcrestis.10-hortus-alchemicus"],
 "HAI-017":["book-herbarium-valcrestis.10-hortus-alchemicus"],
 "HAI-006":["book-herbarium-valcrestis.10-hortus-alchemicus"],
 "HAI-014":["book-bestiarium-valcrestis.01-bestiae-silvestres" ],
 "KRH-050":["book-wege-und-orte-valcrestis.02-kronhuegel"],
 "ARK-013":["book-wege-und-orte-valcrestis.03-arkanum"],
 "GIL-023":["book-wege-und-orte-valcrestis.04-gildenring","book-gilden-handwerk-valcrestis.01-die-gilden-valcrestis"],
 "GIL-021":["book-gilden-handwerk-valcrestis.03-die-waage-am-gildenring"],
 "MES-030":["book-wege-und-orte-valcrestis.05-messing","book-gilden-handwerk-valcrestis.02-zeichen-der-meister"],
 "GIL-025":["book-gilden-handwerk-valcrestis.04-auftrag-rezept-und-meisterstueck"],
 "STE-016":["book-wege-und-orte-valcrestis.06-steinbezirk"],
 "HAF-034":["book-wege-und-orte-valcrestis.07-hafen"],
 "HAI-102":["book-wege-und-orte-valcrestis.08-hain"],
 "GOS-013":["book-wege-und-orte-valcrestis.09-gosse"],
 "TIE-030":["book-wege-und-orte-valcrestis.10-tiefe"]
 "GIL-032":["book-gilden-handwerk-valcrestis.05-was-stadt-und-land-hergeben"]
});
const VC_BIBLIOTHECA_SERIES=Object.freeze({
 "chronica-magorum":{name:"Chronica Magorum",icon:"📘"},
 "chronica-obscura":{name:"Chronica Obscura",icon:"📜"},
 "liber-prohibitus":{name:"Liber Prohibitus",icon:"🔒"},
 "herbarium-valcrestis":{name:"Herbarium Valcrestis",icon:"🌿"},
 "bestiarium-valcrestis":{name:"Bestiarium Valcrestis",icon:"🐾"},
 "wege-und-orte-valcrestis":{name:"Wege und Orte Valcrestis",icon:"🗺️"},
 "gilden-handwerk-valcrestis":{name:"Gilden, Handwerk und Handel Valcrestis",icon:"🛠️"}
});
const VC_BIBLIOTHECA_TITLES=Object.freeze(Object.fromEntries([["book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte","Der Mann, der den Himmel vermessen wollte"],["book-chronica-magorum.02-die-magierin-die-niemals-siegte","Die Magierin, die niemals siegte"],["book-chronica-magorum.03-der-k-nig-aus-asche","Der König aus Asche"],["book-chronica-magorum.04-jenseits-der-bekannten-welt","Jenseits der bekannten Welt"],["book-chronica-magorum.05-der-dieb-des-donners","Der Dieb des Donners"],["book-chronica-magorum.06-der-garten-der-tausend-jahre","Der Garten der tausend Jahre"],["book-chronica-magorum.07-das-gold-der-narren","Das Gold der Narren"],["book-chronica-magorum.08-die-blinde-seherin","Die blinde Seherin"],["book-chronica-magorum.09-der-baumeister-der-unendlichkeit","Der Baumeister der Unendlichkeit"],["book-chronica-magorum.10-der-erste-magier","Der erste Magier"],["book-liber-prohibitus.01-jenseits-des-letzten-atemzugs","Jenseits des letzten Atemzugs"],["book-liber-prohibitus.02-die-gestohlene-stunde","Die gestohlene Stunde"],["book-liber-prohibitus.03-der-magier-ohne-schatten","Der Magier ohne Schatten"],["book-liber-prohibitus.04-das-schweigen-der-sph-ren","Das Schweigen der Sphären"],["book-liber-prohibitus.05-die-dreizehnte-rune","Die dreizehnte Rune"],["book-liber-prohibitus.06-briefe-an-eine-tote","Briefe an eine Tote"],["book-liber-prohibitus.07-der-name-den-niemand-sprach","Der Name, den niemand sprach"],["book-liber-prohibitus.08-das-schweigen-der-zw-lf","Das Schweigen der Zwölf"],["book-liber-prohibitus.09-die-nacht-der-zerbrochenen-siegel","Die Nacht der zerbrochenen Siegel"],["book-liber-prohibitus.10-die-anklage-des-severin-veyr","Die Anklage des Severin Veyr"],["book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt","Chronica Obscura I – Die Stadt unter der Stadt"],["book-chronica-obscura.chronica-obscura-ii-der-krieg-der-sieben-magier","Chronica Obscura II – Der Krieg der sieben Magier"],["book-chronica-obscura.chronica-obscura-iii-das-kloster-der-vergessenen-namen","Chronica Obscura III – Das Kloster der vergessenen Namen"],["book-chronica-obscura.chronica-obscura-iv-die-stunde-die-niemals-endete","Chronica Obscura IV – Die Stunde, die niemals endete"],["book-chronica-obscura.chronica-obscura-v-die-pfeife-im-nebel","Chronica Obscura V – Die Pfeife im Nebel"],["book-chronica-obscura.chronica-obscura-vi-das-k-nigreich-hinter-dem-nebel","Chronica Obscura VI – Das Königreich hinter dem Nebel"],["book-chronica-obscura.chronica-obscura-vii-die-kathedrale-ohne-gott","Chronica Obscura VII – Die Kathedrale ohne Gott"],["book-chronica-obscura.chronica-obscura-viii-der-spiegel-der-ungelebten-leben","Chronica Obscura VIII – Der Spiegel der ungelebten Leben"],["book-chronica-obscura.chronica-obscura-ix-der-stern-unter-der-erde","Chronica Obscura IX – Der Stern unter der Erde"],["book-chronica-obscura.chronica-obscura-x-die-chronik-der-ungeschriebenen-dinge","Chronica Obscura X – Die Chronik der ungeschriebenen Dinge"],["book-herbarium-valcrestis.01-herba-medicinalis","Herbarium Valcrestis I – Herba Medicinalis"],["book-herbarium-valcrestis.02-flora-silvestris","Herbarium Valcrestis II – Flora Silvestris"],["book-herbarium-valcrestis.03-radices-et-fungi","Herbarium Valcrestis III – Radices et Fungi"],["book-herbarium-valcrestis.04-flora-aquatica","Herbarium Valcrestis IV – Flora Aquatica"],["book-herbarium-valcrestis.05-flora-extremis","Herbarium Valcrestis V – Flora Extremis"],["book-herbarium-valcrestis.06-herba-arcana","Herbarium Valcrestis VI – Herba Arcana"],["book-herbarium-valcrestis.07-catalysatores","Herbarium Valcrestis VII – Catalysatores"],["book-herbarium-valcrestis.08-flora-venenata","Herbarium Valcrestis VIII – Flora Venenata"],["book-herbarium-valcrestis.09-flora-obscura","Herbarium Valcrestis IX – Flora Obscura"],["book-herbarium-valcrestis.10-hortus-alchemicus","Herbarium Valcrestis X – Hortus Alchemicus"],["book-bestiarium-valcrestis.01-bestiae-silvestres","Bestiarium Valcrestis I – Bestiae Silvestres",["book-gilden-handwerk-valcrestis.01-die-gilden-valcrestis","Die Gilden Valcrestis – Rang, Ruf und Zugehörigkeit"],["book-gilden-handwerk-valcrestis.02-zeichen-der-meister","Zeichen der Meister – Handwerk, Lehrjahre und Werkstätten"],["book-gilden-handwerk-valcrestis.03-die-waage-am-gildenring","Die Waage am Gildenring – Handel, Preise und die Kunst des Feilschens"],["book-gilden-handwerk-valcrestis.04-auftrag-rezept-und-meisterstueck","Auftrag, Rezept und Meisterstück – Von der Werkbank bis zur Übergabe"],["book-gilden-handwerk-valcrestis.05-was-stadt-und-land-hergeben","Was Stadt und Land hergeben – Rohstoffe, Sammelgebiete und Herkunft"],["book-gilden-handwerk-valcrestis.06-essenz-tinte-und-zahnrad","Essenz, Tinte und Zahnrad – Besondere Werkstoffe und ihre Wege durch die Handwerkskunst"]]]));
let vcBibliothecaCache=null;
function bibliothecaSeries(id){return Object.keys(VC_BIBLIOTHECA_SERIES).find(s=>id.startsWith("book-"+s+"."))||"chronica-magorum"}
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
 if(place.id==="ARK-054"&&!S.locationKnowledge?.discovered?.includes("ARK-054"))return [];
 return [...new Set(ids)].map(id=>({id,series:bibliothecaSeries(id)}));
}
function bibliothecaCanInspect(){const place=bibliothecaPlace();return !!place&&bibliothecaTitlesAt(place).length>0}
function bibliothecaPrompt(a){
 const place=bibliothecaPlace(),titles=bibliothecaTitlesAt(place);
 if(!place||!titles.length||!/(buch|bücher|band|lesen|lese|schrift|einband|seiten)/i.test(String(a&&(a.say||a.text)||"")))return "";
 return "\n\nBUCHFUND AM AKTUELLEN ORT (Host-Katalog): Der Held fragt nach Büchern in "+place.n+". Angebotene Titel: "+titles.map(x=>VC_BIBLIOTHECA_TITLES[x.id]||x.id).join("; ")+". Erzähle kurz, wie diese Bände am Ort liegen. Keine Inhalte, Folgen, Belohnungen oder Freischaltungen erfinden. Der Spieler kann anschließend über „Bücher ansehen“ ein Piktogramm wählen; nur dort gelistete Bände sind auswählbar.";
}
async function bibliothecaInspect(){
 const place=bibliothecaPlace(),available=bibliothecaTitlesAt(place);
 if(!place||!available.length){toast("Hier ist kein zugänglicher Buchfund verzeichnet.");return}
 try{await bibliothecaLoad()}catch(_){toast("Der Buchkatalog konnte nicht geladen werden.");return}
 if(bibliothecaPlace()?.id!==place.id){toast("Der Fundort hat sich geändert.");return}
 const cards=available.map(x=>{
  const series=VC_BIBLIOTHECA_SERIES[x.series],entry=vcBibliothecaCache?.index?.books?.find(b=>b.id===x.id);
  if(!entry)return "";
  const icon=entry.art?'<img src="'+esc(entry.art)+'" alt="" width="46" height="46" style="object-fit:cover;border-radius:4px;flex:none" loading="lazy">':'<span style="font-size:25px;flex:none" aria-hidden="true">'+series.icon+'</span>';
  return '<button class="opt" data-a="bookLibraryRead" data-v="'+esc(x.id)+'">'+icon+'<span style="flex:1"><b>'+esc(entry.title)+'</b><br><span class="small mute">'+esc(series.name)+' · '+esc(place.n)+'</span></span><span aria-hidden="true">›</span></button>';
 }).join("");
 if(!cards){toast("Für diesen Ort sind keine Buchtexte im Katalog vorhanden.");return}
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
   if(index.status!=="published"||data.status!=="published"||!Array.isArray(index.books)||!index.books.length||!Array.isArray(data.catalog?.titles)||data.catalog.titles.length!==index.books.length)throw Error("BOOK_CATALOG_SHAPE");
   const engine=mod.createBookCatalog(data.catalog),entries=new Map(index.books.map(b=>[b.id,b]));
   return {index,engine,entries};
  })();
 }
 try{vcBibliothecaCache=await globalThis.__vcBibliothecaLoad;return vcBibliothecaCache}catch(e){globalThis.__vcBibliothecaLoad=null;throw e}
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
  q.loading=false;q.title=meta.title;q.series=VC_BIBLIOTHECA_SERIES[meta.series]?.name||meta.series;q.art=meta.art;q.pages=projected.pages;render();
 }catch(e){if(S===owner&&U.book===q&&U.view==="book"){q.loading=false;q.error=true;render()}}
}
function bibliothecaBookView(q){
 const back='<div class="row noprint" style="justify-content:space-between;margin-bottom:10px"><button class="ghost sm" data-a="tab" data-v="story">← Zurück</button><button class="sm pri" data-a="bookPrint">Drucken oder als PDF sichern</button></div>';
 if(q!==U.book||q.owner!==S||q.slot!==U.slot||q.run!==S.persist?.run_id)return back+'<p class="mute">Diese Lektüre ist nicht mehr mit dem aktiven Spielstand verbunden.</p>';
 if(q.loading)return back+'<p role="status">Der Band wird aufgeschlagen …</p>';
 if(q.error||!Array.isArray(q.pages))return back+'<p role="alert">Der Band konnte nicht geladen werden.</p><button class="sm pri" data-a="bookLibraryRead" data-v="'+esc(q.id)+'">Erneut versuchen</button>';
 return back+'<article id="book" class="book"><section class="bcover"><div aria-hidden="true">'+(q.art?'<img src="'+esc(q.art)+'" alt="" width="160" height="160" style="object-fit:cover;border-radius:6px" loading="lazy">':VC_BIBLIOTHECA_SERIES[bibliothecaSeries(q.id)]?.icon)+'</div><h1>'+esc(q.title)+'</h1><p class="bsub">'+esc(q.series)+'</p><p class="small mute">Fundort: '+esc(q.placeName)+' · Lektüre ohne Spielstandbelohnung</p></section><section class="btoc"><h2>Inhalt</h2>'+q.pages.map((p,i)=>'<p>'+esc((p.text.split("\n")[0]||("Seite "+(i+1))).replace(/^#+\s*/,''))+'</p>').join("")+'</section>'+q.pages.map((p,i)=>'<section class="bchap"><h2>Seite '+(i+1)+'</h2>'+manuscriptChapterHtml({text:p.text})+'</section>').join("")+'<p class="bend">~ Ende des Bandes ~</p></article>';
}
