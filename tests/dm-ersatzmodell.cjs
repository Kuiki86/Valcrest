'use strict';
// Ersatzmodell beim selben Anbieter: nur bei vorübergehenden Fehlern, einmal, mit Hinweis; harte Fehler wechseln nicht.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const a=src.indexOf('/*ALT1*/'),b=src.indexOf('async function dmxAuto(');
assert.ok(a>0&&b>a);
const calls=[],logs=[],toasts=[],store={};let plan=[],saved=null;
const ctx={U:{},toast:m=>toasts.push(m),dmGuardLog:(k,m)=>logs.push(m),
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},
 dmxModels:async()=>['meta-llama/llama-3.3-70b-instruct:free','deepseek/deepseek-chat-v3:free','qwen/qwen3-32b:free','openai/gpt-4o'],
 dmxPick:(p,ids)=>{const bad=ctx.dmxBadModels();const f=ids.filter(i=>/:free$/.test(i)&&!bad.includes(i));return{quick:f[0],default:f[0],complex:f[0]}},
 dmxCfg:()=>({prov:'openrouter',key:'sk-or-k',models:{default:'meta-llama/llama-3.3-70b-instruct:free'}}),dmxSave:c=>{saved=c},dmxRing:()=>({}),dmxRingSave(){},
 DMXP:{gemini:{def:{quick:'gemini-2.5-flash-lite',default:'gemini-2.5-flash',complex:'gemini-2.5-flash'}},openrouter:{def:{quick:'meta-llama/llama-3.3-70b-instruct:free',default:'meta-llama/llama-3.3-70b-instruct:free',complex:'meta-llama/llama-3.3-70b-instruct:free'}}},
 dmxCall:async(c,prompt,o)=>{const m=c.models[(o&&o.modelTier)||'default']||c.models.default;calls.push(m);const step=plan.shift();if(step&&step.code)throw step;return{text:'ok:'+m}}};
vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.api={dmxAltModel,dmxCallAlt};globalThis.dmxBadModels=dmxBadModels;',ctx);
const {dmxAltModel,dmxCallAlt}=ctx.api;
const one={prov:'gemini',key:'k',models:{quick:'gemini-3.5-flash-lite',default:'gemini-3.5-flash-lite',complex:'gemini-3.5-flash-lite'}};
const mixed={prov:'gemini',key:'k',models:{quick:'gemini-3.5-flash-lite',default:'gemini-3.5-flash',complex:'gemini-3.5-pro'}};
// Auswahl: zuerst eigene Modelle anderer Stufen, sonst Anbieter-Standard.
assert.equal(dmxAltModel(mixed,{modelTier:'default'}),'gemini-3.5-flash-lite');
assert.equal(dmxAltModel(mixed,{modelTier:'quick'}),'gemini-3.5-flash');
assert.equal(dmxAltModel(one,{modelTier:'default'}),'gemini-2.5-flash-lite');
assert.equal(dmxAltModel({prov:'x',models:{}},{}),null);
(async()=>{
 // Erfolg: kein Ersatz.
 plan=[];calls.length=0;assert.equal((await dmxCallAlt(mixed,'p',{modelTier:'default'})).text,'ok:gemini-3.5-flash');assert.equal(calls.length,1);
 // Stocken -> Ersatzmodell, Hinweis und Protokoll.
 plan=[{code:'stall'}];calls.length=0;
 assert.equal((await dmxCallAlt(mixed,'p',{modelTier:'default'})).text,'ok:gemini-3.5-flash-lite');
 assert.deepEqual([...calls],['gemini-3.5-flash','gemini-3.5-flash-lite']);
 assert.match(toasts.at(-1),/Ersatzmodell gemini-3\.5-flash-lite springt ein/);assert.match(logs.at(-1),/Ersatzmodell .*\(stall\)/);
 // Gleicher Ersatz erneut: kein zweiter Hinweis.
 plan=[{code:'overloaded'}];const n=toasts.length;await dmxCallAlt(mixed,'p',{modelTier:'default'});assert.equal(toasts.length,n);
 // Harte Fehler (Schlüssel, Guthaben, Budget, Freigabe) -> kein Ersatz.
 for(const code of ['auth','billing','request_budget','not_granted','parse']){plan=[{code}];calls.length=0;await assert.rejects(dmxCallAlt(mixed,'p',{}),e=>e.code===code);assert.equal(calls.length,1)}
 // Ersatz scheitert auch -> dessen Fehler geht weiter (Anbieterwechsel übernimmt).
 plan=[{code:'stall'},{code:'rate_limited'}];calls.length=0;await assert.rejects(dmxCallAlt(mixed,'p',{}),e=>e.code==='rate_limited');assert.equal(calls.length,2);
 // Schon vollständig gezeigte Erzählung: kein Ersatz (sonst entstünde eine andere Szene).
 plan=[{code:'stall'}];calls.length=0;await assert.rejects(dmxCallAlt(mixed,'p',{streamed:()=>true}),e=>e.code==='stall');assert.equal(calls.length,1);
 // OpenRouter: Modell nicht mehr frei -> neues freies Modell holen, merken, speichern, einmal neu versuchen.
 const or={prov:'openrouter',key:'sk-or-k',models:{quick:'meta-llama/llama-3.3-70b-instruct:free',default:'meta-llama/llama-3.3-70b-instruct:free',complex:'meta-llama/llama-3.3-70b-instruct:free'}};
 plan=[{code:'model'}];calls.length=0;
 assert.equal((await dmxCallAlt(or,'p',{modelTier:'default'})).text,'ok:deepseek/deepseek-chat-v3:free');
 assert.deepEqual([...calls],['meta-llama/llama-3.3-70b-instruct:free','deepseek/deepseek-chat-v3:free']);
 assert.match(store['valcrest.dmxBadModels'],/llama-3\.3-70b-instruct:free/);assert.equal(saved.models.default,'deepseek/deepseek-chat-v3:free');
 assert.match(toasts.at(-1),/nicht mehr frei verfügbar/);
 // Keine Modellliste erreichbar (oder kein bevorzugtes freies Modell): OpenRouters Free-Router übernimmt.
 const keepModels=ctx.dmxModels;ctx.dmxModels=async()=>{throw{code:'network'}};plan=[{code:'model'}];calls.length=0;
 const or2={prov:'openrouter',key:'sk-or-k',models:{quick:'qwen/qwen3-32b:free',default:'qwen/qwen3-32b:free',complex:'qwen/qwen3-32b:free'}};
 assert.equal((await dmxCallAlt(or2,'p',{modelTier:'default'})).text,'ok:openrouter/free');ctx.dmxModels=keepModels;
 // Abschaltbar für Messungen.
 plan=[{code:'stall'}];calls.length=0;await assert.rejects(dmxCallAlt(mixed,'p',{noAlt:true}),e=>e.code==='stall');assert.equal(calls.length,1);
 // Einbindung: Anbieterkette nutzt den Ersatz; Benchmark ruft weiter direkt das gewählte Modell.
 assert.ok(src.includes('const r=await dmxCallAlt(c,prompt,o);'));
 assert.ok(src.includes("if(o&&o.streamed&&o.streamed())throw e;U.dmxCool"),'auch kein Anbieterwechsel nach gezeigter Erzählung');
 assert.ok(src.includes('send:(prompt,o)=>dmxOnce(c,model,prompt,o,fx)'));
 console.log('dm-ersatzmodell: Auswahl, Ersatz bei Stocken/Überlastung, keine Ersatzversuche bei harten Fehlern');
})().catch(e=>{console.error(e);process.exit(1)});
