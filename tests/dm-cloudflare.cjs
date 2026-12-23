'use strict';
// Cloudflare Workers AI: der Worker-Code aus der Anleitung läuft hier wirklich, nur das Modell ist nachgestellt.
// Geprüft: beide Antwortformate, Stream, Fehlergründe, alter Worker, Modellwahl, Ausweichen bei zu langen Zügen.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const NEU=JSON.parse(/const CFW_CODE=("(?:[^"\\]|\\.)*")/.exec(src)[1]);
const LL='@cf/meta/llama-3.3-70b-instruct-fp8-fast',GE='@cf/google/gemma-4-26b-a4b-it',GO='@cf/openai/gpt-oss-120b';
const sse=l=>new Response(l.map(x=>'data: '+(typeof x==='string'?x:JSON.stringify(x))+'\n\n').join('')).body;
(async()=>{
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(NEU).toString('base64'))).default;
 let runs=[],ai=null;const env={VC_PASS:'geheim',AI:{run:async(m,i)=>{runs.push([m,i]);return ai(m,i)}}};let old=false;
 // Der alte Worker (Version 1) kannte nur {response} und meldete jeden Grund mit „limit“ als 429.
 const v1=async req=>{const b=await req.json();let out;try{out=await env.AI.run(b.model,b)}catch(e){const m=String(e.message);return Response.json({error:{message:m}},{status:/daily|neuron|limit|capacity|429/i.test(m)?429:502})}return Response.json({choices:[{message:{content:out.response||''},finish_reason:'stop'}]})};
 const store={};
 const ctx={U:{},console,AbortController,TextDecoder,setTimeout,clearTimeout,setInterval,clearInterval,Date,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},window:{},location:{origin:'x'},toast(){},dmGuardLog(){},dmSpeedRecord(){},esc:String,
  fetch:async(u,o)=>{const q=new Request(u,{method:o.method,headers:o.headers,body:o.body});return old?v1(q):worker.fetch(q,env)}};
 vm.createContext(ctx);
 const A=src.indexOf('const DMX_KEY='),cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)};
 vm.runInContext('const DMX_KEY="dmx";'+cut('const DMXP=','/*DMX4c*/const CFW_CODE')+cut('/*DMX3*/','async function getSample')+';globalThis.api={dmxModels,dmxPick,dmxOnce,dmxErrOf,dmxCallAlt,dmxCfg,dmxRing,DMXP};',ctx);
 const api=ctx.api,acct='https://valcrest-dm.x.workers.dev',one=(model,o={},fx={})=>api.dmxOnce({prov:'cloudflare',key:'geheim',acct},model,'Erzähle als json',{...o},fx);
 // Verbindungstest: neuer Worker, neues Modell, Nachdenken aus.
 ai=()=>({choices:[{message:{content:'ok'},finish_reason:'stop'}]});
 assert.deepEqual([...await api.dmxModels('cloudflare','geheim',acct)],['vc:2']);assert.equal(runs[0][0],GE);assert.equal(runs[0][1].chat_template_kwargs.enable_thinking,false);
 assert.deepEqual({...api.dmxPick('cloudflare',['vc:2'])},{quick:GE,default:GE,complex:GO});assert.deepEqual({...api.dmxPick('cloudflare',['vc:1'])},{quick:LL,default:LL,complex:LL});
 // Beide Formate, mit und ohne Stream; Gedankengang bleibt draußen, echtes Ende und Verbrauch kommen an.
 ai=()=>({response:'Alt.'});assert.equal((await one(LL,{},{noStream:1})).text,'Alt.');
 ai=()=>sse([{response:'Guten '},{response:'Abend'},{response:'',usage:{prompt_tokens:7,completion_tokens:2}},'[DONE]']);assert.equal((await one(LL)).text,'Guten Abend');
 ai=()=>sse([{choices:[{delta:{reasoning_content:'denke…'}}]},{choices:[{delta:{content:'Die Tür '}}]},{choices:[{delta:{content:'knarrt'},finish_reason:'length'}]},{choices:[],usage:{prompt_tokens:9,completion_tokens:3}},'[DONE]']);
 let r=await one(GO);assert.equal(r.text,'Die Tür knarrt');assert.equal(r.finishReason,'length','abgeschnitten bleibt erkennbar');assert.equal(runs.at(-1)[1].reasoning_effort,'low');assert.equal(runs.at(-1)[1].response_format,undefined,'JSON-Modus kann bei Cloudflare nicht streamen');
 // Kennt ein Modell den Zusatz nicht, folgt dieselbe Anfrage einmal ohne ihn.
 runs=[];ai=(m,i)=>{if(i.chat_template_kwargs)throw Error('unknown field chat_template_kwargs');return sse([{response:'Geht.'}])};assert.equal((await one(GE)).text,'Geht.');assert.equal(runs.length,2);
 // Jeder Fehler sagt, was los ist.
 const bad=async(msg,code,rx,day)=>{runs=[];ai=()=>{throw Error(msg)};await assert.rejects(one(GE),e=>e.code===code&&rx.test(e.message)&&!!e.day===!!day,msg)};
 await bad('AiError: The estimated number of input and maximum output tokens (31000) exceeded this model context window limit (24000).','context',/zu lang/);assert.equal(runs.length,1);
 await bad('4006: you have used up your daily free allocation of 10,000 neurons','rate_limited',/Gratis-Kontingent/,1);
 await bad('3040: Capacity temporarily exceeded, please try again.','overloaded',/Rechenleistung/);await bad('5007: No such model','model',/nicht mehr an/);
 ai=()=>sse([{response:'Es '},{errors:[{message:'4006: daily free allocation'}]}]);await assert.rejects(one(GE),e=>e.day===1,'Fehler mitten im Stream');
 await assert.rejects(api.dmxModels('cloudflare','falsch',acct),e=>e.code==='auth'&&/Worker-Passwort/.test(e.message));
 const AI=env.AI;env.AI=null;await assert.rejects(api.dmxModels('cloudflare','geheim',acct),e=>/Binding/.test(e.message));env.AI=AI;
 const g=await (await worker.fetch(new Request(acct),env)).json();assert.deepEqual([g.vc,g.bindingAI,g.passwortGesetzt],[2,true,true]);assert.doesNotMatch(JSON.stringify(g),/geheim/);
 // Zu lang für ein Modell: das nächste übernimmt.
 ctx.U={};ai=m=>{if(m===GE)throw Error('exceeded this model context window limit');return sse([{response:'Ersatz.'}])};
 assert.equal((await api.dmxCallAlt({prov:'cloudflare',key:'geheim',acct,vc:2,models:api.dmxPick('cloudflare',['vc:2'])},'json',{})).text,'Ersatz.');
 // Alter Worker: erkannt, bleibt mit Llama 3.3 spielbar, „zu lang“ heißt nicht mehr „Kontingent“.
 old=true;ai=m=>m===LL?{response:'ok'}:{choices:[{message:{content:'ok'}}]};assert.deepEqual([...await api.dmxModels('cloudflare','geheim',acct)],['vc:1']);
 store.dmx=JSON.stringify({prov:'cloudflare',key:'geheim',acct,models:{quick:'@cf/meta/llama-3.1-8b-instruct-fast',default:LL,complex:LL}});assert.equal(api.dmxCfg().models.quick,LL,'abgeschaltetes Modell wird ersetzt');assert.equal(api.dmxRing().cloudflare.models.quick,LL);
 runs=[];ctx.U={};await assert.rejects(api.dmxCallAlt({...api.dmxCfg()},'json',{}));assert.ok(runs.every(x=>x[0]===LL),'neue Modelle gehen nicht an den alten Worker');
 ai=()=>{throw Error('exceeded this model context window limit (24000)')};await assert.rejects(one(LL,{},{noStream:1}),e=>e.code==='context');
 console.log('Cloudflare: Worker 2 mit beiden Formaten, Stream, klaren Fehlergründen; alter Worker erkannt; Ersatzmodell bei langen Zügen');
})().catch(e=>{console.error(e);process.exit(1)});
