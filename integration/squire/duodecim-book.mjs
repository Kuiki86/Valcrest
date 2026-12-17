// Editorial-only adapter for the existing K03 book catalog.
// Content is deliberately not registered in the production item registry.
// The native pantheon conflicts with the manuscript. Do not mount this
// projection in a native reader until the canon reconciliation is approved.
import {createBookCatalog} from './book-catalog.mjs';
export const DUODECIM_DRAFT_ID='draft-liber-duodecim';
export function createDuodecimBook(registry,chapterTexts){
 if(registry?.title!=='Liber Duodecim'||registry?.chapters?.length!==12||
    registry.chapters.some((c,i)=>c.number!==i+2||c.status!=='draft_full_chapter'||
      typeof c.path!=='string'||!Object.hasOwn(chapterTexts??{},c.path)))throw Error('DUODECIM_MANUSCRIPT');
 const seen=new Set(),pages=[];
 for(const c of registry.chapters){
  if(seen.has(c.godId))throw Error('DUODECIM_DUPLICATE');
  seen.add(c.godId);
  const original=chapterTexts[c.path];
  if(typeof original!=='string'||original.trim().split(/\s+/).length!==c.wordCount)throw Error('DUODECIM_TEXT');
  // One stable page per complete chapter; the UI may paginate visually.
  // Never summarize, truncate, rewrite or strip editorial notes here.
  pages.push({id:'chapter-'+String(c.number).padStart(2,'0'),text:original});
 }
 const catalog=createBookCatalog({titles:[{id:DUODECIM_DRAFT_ID,name:registry.title,pages,secrets:[]}],editions:[]});
 return Object.freeze({catalog,toc:Object.freeze(registry.chapters.map((c,i)=>Object.freeze({pageId:pages[i].id,title:c.title,godId:c.godId})))});
}
