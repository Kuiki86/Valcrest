'use strict';
// FSK-18 scene model: one-tap OpenRouter sign-in (OAuth PKCE), automatic model choice and
// automatic switch when the free model disappears.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','05-orte-darstellung.js'),'utf8');
const a=src.indexOf('/*FSK18*/'),b=src.indexOf('/*FSKMIN*/');
assert.ok(a>0&&b>a);
const store={},toasts=[],fetches=[],form={};let modalHtml='',models=[],chatReplies=[];
const loc={origin:'https://kuiki86.github.io',pathname:'/Valcrest/',search:'',hash:'',href:''};
const ctx={setTimeout,clearTimeout,AbortController,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
 document:{getElementById:id=>form[id]||null},U:{},S:{mature:true},toast:m=>toasts.push(m),esc:s=>String(s),modal:h=>{modalHtml=h},save(){},flush:async()=>{},
 location:loc,history:{replaceState:(a,b,u)=>{const x=new URL(u);loc.search=x.search;loc.hash=x.hash}},
 window:{crypto:webcrypto},crypto:webcrypto,TextEncoder,URLSearchParams,btoa,Uint8Array,JSON,Date,String,Math,Number,Object,Array,
 dmxCfg:()=>null,
 dmxModels:async()=>models,
 dmxErrOf:async r=>r.err,
 dmxReq:async(c,p,body)=>{fetches.push({p,body});const r=chatReplies.shift();return r},
 fetch:async(u,o)=>{fetches.push({u,o});return{json:async()=>({key:'sk-or-v1-neu'})}}};
vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.api={fskTest,fskErrText,fskPickModel,fskAutoModel,fskConnect,fskOauthReturn,fskCall,fskModal,fskCfg,fskModel,FSK_DEF_MODEL,FSK_OAUTH};',ctx);
const api=ctx.api,DEF=api.FSK_DEF_MODEL;
(async()=>{
 // Model choice: standard model when offered, otherwise another free uncensored one, never a paid or ordinary one.
 assert.equal(api.fskPickModel(['x/y:free',DEF,'v/dolphin-2:free']),DEF);
 assert.equal(api.fskPickModel(['x/y:free','v/dolphin-2:free','v/dolphin-2']),'v/dolphin-2:free');
 assert.equal(api.fskPickModel([DEF,'a/venice-b:free'],DEF),'a/venice-b:free','failed model is avoided');
 assert.equal(api.fskPickModel(['meta/llama:free','x/uncensored-big']),null);

 // Connect: age must be confirmed; then the browser goes to OpenRouter with a S256 challenge of the stored verifier.
 form.fskOn={checked:true};form.fskAge={checked:false};form.fskKeyIn={value:''};form.fskModelIn={value:''};form.fskIntIn={value:'2'};
 ctx.fskInt=()=>2;ctx.FSK_INT={1:{n:'a'},2:{n:'b'},3:{n:'c'}};
 await api.fskConnect();assert.equal(loc.href,'');assert.match(modalHtml,/volljährig/);
 form.fskAge.checked=true;await api.fskConnect();
 const u=new URL(loc.href),p=JSON.parse(store[api.FSK_OAUTH]);
 assert.equal(u.origin+u.pathname,'https://openrouter.ai/auth');
 assert.equal(u.searchParams.get('callback_url'),'https://kuiki86.github.io/Valcrest/');
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 assert.equal(u.searchParams.get('code_challenge'),createHash('sha256').update(p.v).digest('base64url'));
 assert.equal(u.searchParams.get('state'),p.st);

 // Return with a wrong state: ignored, nothing exchanged, the URL is cleaned.
 loc.search='?code=abc&state=falsch';assert.equal(await api.fskOauthReturn(),false);assert.equal(loc.search,'');
 assert.equal(fetches.length,0);

 // Correct return: code exchanged with the verifier, key saved, scene model on, model chosen from the key's list.
 models=['x/y:free','v/dolphin-2:free'];loc.search='?code=abc&state='+p.st;
 assert.equal(await api.fskOauthReturn(),true);
 assert.equal(loc.search,'','code removed from the address bar');
 const ex=fetches.find(f=>f.u);assert.equal(ex.u,'https://openrouter.ai/api/v1/auth/keys');
 assert.deepEqual(JSON.parse(ex.o.body),{code:'abc',code_verifier:p.v,code_challenge_method:'S256'});
 const c=api.fskCfg();assert.equal(c.key,'sk-or-v1-neu');assert.equal(c.on,true);assert.equal(c.age,true);assert.equal(c.model,'v/dolphin-2:free');
 assert.match(modalHtml,/Verbunden\. Key gespeichert, Modell: v\/dolphin-2:free/);
 assert.equal(store[api.FSK_OAUTH],undefined,'one-time verifier deleted');
 // Coming back a second time with the same code does nothing.
 loc.search='?code=abc&state='+p.st;assert.equal(await api.fskOauthReturn(),false);

 // A model that disappeared: one automatic switch and retry, with a note to the player.
 models=['v/dolphin-2:free','a/venice-b:free'];
 chatReplies=[{ok:false,err:{code:'model',message:'weg'}},{ok:true,json:async()=>({choices:[{message:{content:'bereit'}}]})}];
 assert.equal(await api.fskCall([{role:'user',content:'x'}],10),'bereit');
 assert.equal(api.fskModel(),'a/venice-b:free');assert.match(toasts.pop(),/nicht mehr verfügbar\. Weiter mit a\/venice-b:free/);
 // If no suitable model exists, the error stays visible instead of looping.
 models=[];chatReplies=[{ok:false,err:{code:'model',message:'weg'}}];
 await assert.rejects(api.fskCall([{role:'user',content:'x'}],10),e=>e.code==='model'&&/nicht erreichbar/.test(e.message)&&/automatisch wählen/.test(e.message));
 // Blocked by the account's privacy settings: no model switch, a clear hint where to change it.
 const before=fetches.length;models=['a/venice-c:free'];
 chatReplies=[{ok:false,err:{code:'model',raw:'No endpoints found matching your data policy (Free model training)',message:'x'}}];
 await assert.rejects(api.fskCall([{role:'user',content:'x'}],10),e=>e.code==='policy'&&/openrouter\.ai\/settings\/privacy/.test(e.message));
 assert.equal(fetches.length,before+1,'only the one chat request, no repick');
 // The test button then shows the warning and a direct link to the setting; the game never changes it itself.
 form.fskKeyIn.value='sk-or-v1-neu';form.fskModelIn.value='a/venice-b:free';
 chatReplies=[{ok:false,err:{code:'model',raw:'No endpoints found matching your data policy',message:'x'}}];
 await api.fskTest();assert.match(modalHtml,/Bevor du das erlaubst/);assert.match(modalHtml,/href="https:\/\/openrouter\.ai\/settings\/privacy"/);
 chatReplies=[{ok:true,json:async()=>({choices:[{message:{content:'bereit'}}]})}];
 await api.fskTest();assert.doesNotMatch(modalHtml,/Bevor du das erlaubst/);assert.match(modalHtml,/Verbindung steht/);
 console.log('FSK OpenRouter: Anmeldung mit einem Tipp, Key und Modell automatisch, Modellwechsel bei Ausfall');
})().catch(e=>{console.error(e);process.exit(1)});
