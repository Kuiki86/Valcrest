'use strict';
const assert=require('node:assert/strict');
require('./helpers/rc39-browser.cjs')('H06',async(page,click)=>{
 assert.deepEqual(await page.evaluate(()=>{
  give('H06');S.day=3;
  S.loc=Object.keys(MERCH).find(k=>DIST[k]?.shop);
  S.haggle={[S.loc]:{day:S.day,pct:-10}};
  const st=S.shops[S.loc]=[makeItem('heiltrank'),makeItem('heiltrank'),makeItem('heiltrank')];
  H().cu=100000;
  const success=rc39OfferPanel();
  S.haggle[S.loc].pct=10;
  H().cu=0;const poor=rc39OfferPanel();
  H().cu=100000;
  rc39Offer('stale');
  modal(shopModal());
  return [success,poor,!!S.rc11Narrative?.offers,st.length];
 }),['','',false,3]);
 await click('rc39Offer');
 assert.deepEqual(await page.evaluate(()=>{
  const st=S.shops[S.loc],list=S.rc11Narrative.offers,e=list[0];
  const before=H().cu;
  rc39Offer(st[1].uid);
  const same=e.uid===st[0].uid;
  rc39OfferBought(st.shift(),()=>.099);
  const extra=e.uid===st[0].uid;
  rc39OfferBought(st.shift(),()=>0);
  return [list.length,same,extra,e.uid,H().cu===before,rc39OfferPanel()];
 }),[1,true,true,null,true,'']);
 // Echte Kaufaktion mit normaler Bestands- und Preisprüfung.
 await page.evaluate(()=>{
  S.day++;S.haggle[S.loc]={day:S.day,pct:10};
  const it=S.shops[S.loc][0];
  window.expected=[it.uid,H().cu-priceOf(it)];
  modal(shopModal());
 });
 await click('rc39Offer');
 await page.locator('#mbox [data-a="vcShopPreview"]').filter({hasText:'Zweites Angebot'}).click({timeout:4000});
 await click('buy');
 assert.equal(await page.evaluate(()=>S.inv.items.some(i=>i.uid===expected[0])&&
   H().cu===expected[1]&&!S.shops[S.loc].length&&S.rc11Narrative.offers[0].uid===null),true);
}).catch(e=>{console.error(e);process.exitCode=1});
