'use strict';
// Execute actual host adapter functions against deterministic fake HTTP responses.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=require('./helpers/game-source.cjs').html();
function slice(start,end){const a=html.indexOf(start),b=html.indexOf(end,a);assert(a>=0&&b>a);return html.slice(a,b)}
const usage=require('../data/dm-v2-usage.js');
const queue=[],requests=[],saves=[];
const configs=['openai','claude','gemini'].map(prov=>({prov,key:'test-'+prov,models:{default:'test-model'}}));
const sandbox={ValcrestUsage:usage,AbortController,TextDecoder,TextEncoder,Date,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},U:{},DMXP:{openai:{api:'oai',def:{default:'test'},n:'OpenAI'},claude:{api:'claude',def:{default:'test'},n:'Claude'},gemini:{api:'gem',def:{default:'test'},n:'Gemini'}},DMX_OAI_OK:()=>true,dmxCfg:()=>configs[0],dmxSave:c=>saves.push({...c}),dmxChain:()=>configs,dmxCoolFor:()=>60000,toast(){},dmGuardLog(){},dmxErrOf:async r=>r.error,dmxErr:(st,raw)=>({code:'api',st,raw}),async dmxReq(c,path,body){requests.push({prov:c.prov,path,body});assert(queue.length,'Unexpected request');const r=queue.shift();if(r instanceof Error)throw r;return r}};
vm.createContext(sandbox);
const store=new Map();sandbox.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};sandbox.esc=x=>String(x);
vm.runInContext(slice('async function dmxCall(','/*DMX4c*/')+'\n'+slice('/*ALT1*/','async function getSample()'),sandbox);
vm.runInContext(slice('/* Modelltempo (11.12.2026)','function dmFaultHtml('),sandbox);
const stream=events=>({ok:true,body:{getReader(){const chunks=events.map(x=>new TextEncoder().encode('data: '+JSON.stringify(x)+'\n\n'));return {async read(){return chunks.length?{value:chunks.shift(),done:false}:{done:true}}}}}});
const error=(code,st,raw)=>({ok:false,error:{code,st,raw}});
const reply={choices:[{message:{content:'{"narration":"OK"}'}}],usage:{prompt_tokens:100,completion_tokens:10,total_tokens:110}};
(async()=>{
 const options={usageTurn:1};
 queue.push(error('api',400,'stream unsupported'),{ok:true,json:async()=>reply});
 assert.equal((await sandbox.dmxCall(configs[0],'JSON',options)).text,'{"narration":"OK"}');
 assert.equal(requests[0].body.stream,true);assert.equal(requests[1].body.stream,false);
 assert.equal(configs[0].fx.noStream,1);
 queue.push(error('rate_limited',429,'limit'),stream([{type:'message_start',message:{usage:{input_tokens:100,cache_read_input_tokens:20,cache_creation_input_tokens:0,output_tokens:1}}},{type:'content_block_delta',delta:{type:'text_delta',text:'OK'}},{type:'message_delta',usage:{output_tokens:12}}]));
 assert.equal((await sandbox.dmxAuto('JSON',{usageTurn:2,noAlt:true})).text,'OK');
 assert.equal(sandbox.U.dmxUsed,'claude');
 queue.push(new Error('offline'),error('billing',402,'credit'),stream([{candidates:[{content:{parts:[{thought:true,text:'hidden'},{text:'Gemini OK'}]}}],usageMetadata:{promptTokenCount:200,candidatesTokenCount:8,thoughtsTokenCount:4,totalTokenCount:212}}]));
 assert.equal((await sandbox.dmxAuto('JSON',{usageTurn:3,noAlt:true})).text,'Gemini OK');
 assert.equal(sandbox.U.dmxUsed,'gemini');
 sandbox.U.dmxRest={}; // Nach dem Ratenlimit oben ruht das Modell; hier wieder frei.
 queue.push(error('not_granted',403,'permission'));
 await assert.rejects(sandbox.dmxAuto('JSON',{usageTurn:4}),e=>e.code==='not_granted');
 assert.equal(queue.length,0);
 // Modelltempo: erfolgreiche Antworten mit Zeit bis zum ersten Wort, Fehlschläge gezählt, nur Zahlen gespeichert.
 const sp=JSON.parse(store.get('valcrest.dmSpeed'));
 assert.deepEqual(Object.keys(sp).sort(),['claude|test-model','gemini|test-model','openai|test-model']);
 assert.equal(sp['openai|test-model'].f.length,1);assert.equal(sp['claude|test-model'].f.length,1);
 assert.equal(Object.values(sp).reduce((n,e)=>n+e.fail,0),5,'jeder der fünf Fehlschläge gezählt (Stream, Ratenlimit, offline, Guthaben, Berechtigung)');
 assert.equal(sp['gemini|test-model'].f.length,1);
 assert(!JSON.stringify(sp).includes('OK'),'keine Inhalte gespeichert');
 for(let i=0;i<30;i++)sandbox.dmSpeedRecord('gemini','m',i<10?9999:2500,3000,true);
 const g=JSON.parse(store.get('valcrest.dmSpeed'))['gemini|m'];assert.equal(g.f.length,20,'nur die letzten 20');
 assert.equal(sandbox.dmMedian([5,1,3]),3);assert.equal(sandbox.dmMedian([4,1,3,2]),3);assert.equal(sandbox.dmMedian([]),null);
 const rows=sandbox.dmSpeedRows();assert.equal(rows[rows.length-1].model,'m','langsamstes zuletzt');
 assert.match(sandbox.dmSpeedHtml(),/Modelltempo \(dieses Gerät\)[\s\S]*Gemini · m[\s\S]*2,5 s[\s\S]*3,0 s/);
 for(let i=0;i<30;i++)sandbox.dmSpeedRecord('p'+i,'m',1,1,true);assert(Object.keys(JSON.parse(store.get('valcrest.dmSpeed'))).length<=24,'begrenzt');
 store.delete('valcrest.dmSpeed');assert.match(sandbox.dmSpeedHtml(),/Noch keine Messwerte/);
 const s=sandbox.valcrestDMUsage();
 assert.equal(s.attempts,8);assert.equal(s.measured,3);assert.equal(s.unknown,5);
 assert.equal(s.input,420);assert.equal(s.output,34);assert.equal(s.total,454);
 assert.equal(s.rows.filter(r=>r.status==='ok').length,3);
 assert.deepEqual(Array.from(s.rows,r=>r.turn),[1,1,2,2,3,3,3,4]);
 const budget={remaining:2};
 queue.push(error('rate_limited',429,'limit'),error('billing',402,'credit'));
 const before=requests.length;
 await assert.rejects(sandbox.dmxAuto('JSON',{usageTurn:5,requestBudget:budget}),e=>e.code==='request_budget');
 assert.equal(requests.length-before,2);assert.equal(budget.remaining,0);assert.equal(queue.length,0);
 assert.equal(sandbox.valcrestDMUsage().attempts,10);
 await assert.rejects(sandbox.dmxAuto('JSON',{usageTurn:5,requestBudget:budget}),e=>e.code==='request_budget');
 assert.equal(requests.length-before,2);
 // Alle Anbieter scheitern: Ein vorübergehender Grund bleibt erhalten (neuer Versuch möglich), auch wenn der letzte Anbieter endgültig ablehnt. Meldung nennt jeden Anbieter mit Grund, nicht nur den letzten Ersatz.
 queue.push({ok:false,error:{code:'empty',message:'Der Anbieter hat die Antwort aus Sicherheitsgründen zurückgehalten.'}},{ok:false,error:{code:'overloaded',message:'überlastet'}},{ok:false,error:{code:'model',message:'Modell nicht verfügbar'}});
 await assert.rejects(sandbox.dmxAuto('JSON',{usageTurn:6,noAlt:true}),e=>e.code==='empty'&&/OpenAI: Der Anbieter hat die Antwort aus Sicherheitsgründen zurückgehalten/.test(e.message)&&/Claude: überlastet/.test(e.message)&&/Gemini: Modell nicht verfügbar/.test(e.message));
 console.log('Host adapter: stream fallback, rate-limit failover, network/billing failover, permission stop and usage accounting passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
