'use strict';
// Report 24.12.2026: parts of the black cloth had been cut out together with the black background.
// Every underwear set exists for both female figures, front and back, and the repaired cloth is opaque.
const assert=require('node:assert/strict');
const pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html';
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
// Points in 1024 x 1536 image coordinates: inside cloth that was torn, and beside the figure.
const STOFF={saphir_schwarz_silber_w:[[515,960],[515,1080]],saphir_schwarz_silber_w2:[[515,960],[590,1300]],schnallengewand_schwarz_w:[[450,1250],[650,1100]],schnallengewand_schwarz_w2:[[590,1250]],
 schnallengewand_schwarz_back_w:[[378,800],[460,1400]],standard_schwarz_gold_back_w:[[515,950],[560,1150]],standard_schwarz_gold_back_w2:[[515,1000],[515,1300]],
 schwarz_gold_w:[[515,1030],[515,1100]],elfenbein_gold_w:[[690,960],[690,1150]],crop_back_w2:[[395,735],[640,733]]};
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(url);
   await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   const r=await page.evaluate(async stoff=>{
    tutOpen=()=>{};dm=()=>{};
    newGame({name:'R',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();
    const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
    const sets=Object.keys(IT).filter(k=>IT[k].k==='unter'&&IT[k].uw&&(!IT[k].g||IT[k].g==='w')),missing=[],look=S.settings.look,used=new Set();
    for(const l of [1,2]){S.settings.look=l;H().look=l;if(lookOf()!==l){missing.push('look '+l);continue}
     for(const k of sets){const p=uwFigurePair(IT[k],'w');for(const side of ['front','back']){if(!p[side]){missing.push(k+' '+l+' '+side);continue}if(used.has(p[side]))missing.push('twice '+p[side]);used.add(p[side]);if(!await load(p[side]))missing.push('file '+p[side])}}}
    // The third heroine has fewer sets so far, front only: what exists loads, what is missing is never offered.
    S.settings.look=3;H().look=3;const dritte=[];
    for(const k of Object.keys(IT).filter(k=>k.startsWith('uw_')&&(!IT[k].g||IT[k].g==='w'))){const f=uwFigurePair(IT[k],'w').front;if(f&&!await load(f))missing.push('file '+f);if(uwShopable(k)!==(!!f&&k!=='uw_standard'))missing.push('offer '+k);if(f)dritte.push(k)}
    for(const k of ['char_basis_w','char_unterwaesche_w']){const f=imgExact(k);if(!f||!await load(f))missing.push('third '+k)}
    for(const k of Object.keys(IT).filter(k=>IT[k].k==='ruestung')){const a=armorImageKey({def:k},'w',2),b=armorImageKey({def:k},'w',3);if(a&&b!==a.replace(/_w2$/,'_w3'))missing.push('armour '+k+' '+b)}
    for(let i=1;i<17;i++){const k='char_gar_'+String(i).padStart(2,'0')+'_w3';if(!IMGS.has(k))missing.push(k)}
    S.settings.look=look;H().look=look;
    // The black silver gown is a mage's robe from the slums: own picture for all four figures, one or two of its own boons, old underwear pieces become robes.
    if(IT.uw_silberornat)missing.push('gown is still underwear');
    for(const[g,l,k]of[['m',1,'m'],['w',1,'w'],['w',2,'w2'],['w',3,'w3']]){const f=armorImageKey({def:'silberornat'},g,l);if(f!=='char_silberornat_'+k||!await load(imgPath(f)))missing.push('gown '+k+' '+f)}
    const own=new Set();for(let i=0;i<200;i++)for(const rar of[0,1,2,3,4]){const it=makeItem('silberornat',rar),o=it.aff.filter(a=>IT.silberornat.own.includes(a.k));if(o.length!==(rar>=2?2:1)||new Set(o.map(a=>a.k)).size!==o.length||affLines(it).some(z=>/%v|undefined/.test(z)))missing.push('boons '+rar);o.forEach(a=>own.add(a.k))}
    if(own.size!==4)missing.push('boon never comes');for(let i=0;i<300;i++)if(makeItem('robe_eldritch_m',4).aff.some(a=>a.k.startsWith('o_')))missing.push('boon on another robe');
    {S.inv.items.push({...makeItem('uw_lavendel',0),uid:'alt1',def:'uw_silberornat'});S.uwSel='alt1';migrate();const n=S.inv.items.find(i=>i.uid==='alt1');if(!n||n.def!=='silberornat'||S.uwSel==='alt1'||!n.aff.length)missing.push('conversion');S.inv.items=S.inv.items.filter(i=>i.uid!=='alt1')}
    let da=0;for(let i=0;i<80;i++){delete S.shops.gosse;if(shopStock('gosse').some(i=>i.def==='silberornat'))da++;delete S.shops.hafen;if(shopStock('hafen').some(i=>i.def==='silberornat'))missing.push('sold elsewhere')}if(da<8||da>45)missing.push('slum shop '+da);
    const alpha={};for(const [k,pts] of Object.entries(stoff)){const i=await load(imgPath('char_uw_'+k));const c=document.createElement('canvas');c.width=1024;c.height=1536;const x=c.getContext('2d');x.drawImage(i,0,0,1024,1536);alpha[k]=[...pts.map(p=>x.getImageData(p[0],p[1],1,1).data[3]),x.getImageData(20,20,1,1).data[3]]}
    return {n:sets.length,missing,alpha,dritte:dritte.length}},STOFF);
   assert.deepEqual(r.missing,[]);assert.equal(r.n,24);assert.equal(r.dritte,11);
   for(const [k,a] of Object.entries(r.alpha)){assert.equal(a.pop(),0,k+': outside stays transparent');assert(a.every(v=>v>240),name+': '+k+' cloth is closed '+a)}
   assert.deepEqual(errors,[]);
   console.log(name+': '+r.n+' Sets für beide Figuren vorn und hinten, Stoff geschlossen');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
