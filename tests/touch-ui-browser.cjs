'use strict';
// Decision 103: every main view on phone and tablet fits its screen, offers
// touch targets of at least 40 px and needs no slider. Starts its own server.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),game=require('./helpers/game-source.cjs');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const bridge="window.__touch={ready:()=>!U.loading,init:()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Touch',gender:'m',origin:'gosse',st:{STR:10,GES:14,KON:12,INT:10,WEI:12,CHA:13},skills:[]});},view:v=>{U.view=v;render();},hero:t=>{U.view='hero';U.htab=t;render();}};";
const html=game.html().replace(game.END,'\n'+bridge+'\n'+game.END);A.ok(html.includes('__touch'));
// Text links in the credits are not controls; the district label sits on the map, whose whole area is the target.
const ignore=n=>n.tagName==='A'||n.dataset?.a==='distInfo';
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':types[path.extname(f)]??'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,'127.0.0.1');
 await new Promise(r=>server.once('listening',r));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[375,740],[820,1180],[1180,820]]){
   const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await c.route('**/index.html',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
   await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__touch?.ready());await p.evaluate(()=>window.__touch.init());
   for(const name of ['story','map','inv','spells','craft','book','hero:werte','hero:figur','hero:talente','hero:welt','hero:opt']){
    const [view,tab]=name.split(':');await p.evaluate(([v,t])=>t?window.__touch.hero(t):window.__touch.view(v),[view,tab]);await p.waitForTimeout(150);
    const seen=await p.evaluate(skip=>{const ignored=eval(skip),shown=n=>{const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(n).visibility!=='hidden';};
     return {wide:document.documentElement.scrollWidth-innerWidth,sliders:document.querySelectorAll('#app input[type=range]').length,
      small:[...document.querySelectorAll('#app button,#app [data-a],#app select,#app summary')].filter(n=>shown(n)&&!ignored(n)).map(n=>{const r=n.getBoundingClientRect(),a=getComputedStyle(n,'::after'),grow=n.classList.contains('fxtog')&&a.position==='absolute'?-2*parseFloat(a.top):0;return [n.textContent.trim().slice(0,30),Math.round(r.width),Math.round(r.height+grow)];}).filter(([,w,h])=>h<40||w<36)};},'('+ignore.toString()+')');
    A.deepEqual(seen,{wide:0,sliders:0,small:[]},width+' '+name);
   }
   A.deepEqual(errors,[]);console.log('PASS touch layout',width+'x'+height);await c.close();
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
