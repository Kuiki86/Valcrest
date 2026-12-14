'use strict';
// Shared game host for behaviour tests: loads every data module in the order index.html loads it, then runs the
// app scripts (data/app/*.js) in one scope with a deterministic Math.random and a minimal DOM, and returns the
// requested functions. Use this instead of checking whether a string occurs in the source.
const fs=require('node:fs'),path=require('node:path');
const {root,html,appFiles}=require('./game-source.cjs');
function scripts(){return [...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"[^>]*><\/script>/g)].map(m=>m[1]);}
function load(names,{seed=7,sim=true,storage:providedStorage}={}){
 const noop=()=>{};
 const node={addEventListener:noop,removeEventListener:noop,style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},setAttribute:noop,getAttribute:()=>null,appendChild:noop,append:noop,querySelector:()=>null,querySelectorAll:()=>[],innerHTML:'',textContent:''};
 const window={addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),innerWidth:1280,innerHeight:800};
 const document={addEventListener:noop,querySelector:()=>node,getElementById:()=>node,querySelectorAll:()=>[],createElement:()=>({...node}),body:node,documentElement:{style:{setProperty:noop},classList:node.classList},head:node};
 const storage=providedStorage??{getItem:()=>null,setItem:noop,removeItem:noop};
 let s=seed>>>0;const math=Object.create(Math);math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const apps=new Set(appFiles());
 for(const f of scripts()){if(apps.has(f))continue;new Function('window','globalThis','Math','module','exports','require',fs.readFileSync(path.join(root,f),'utf8'))(window,window,math,undefined,undefined,undefined);}
 let core=[...apps].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 const stop=core.indexOf('/* ============ Start ============ */');if(stop<0)throw Error('Start marker missing in app scripts');
 core=core.slice(0,stop)+'\nreturn {'+['S:()=>S','U:()=>U','prepare:()=>{save=()=>{};render=()=>{};dm=()=>{};sfx=()=>{};toast=()=>{};'+(sim?'U.sim=true;':'')+'}',...names].join(',')+'};';
 const env={module:undefined,exports:undefined,require:undefined,window,globalThis:window,VC_RC11:window.VC_RC11,document,localStorage:storage,sessionStorage:storage,Math:math,addEventListener:noop,setTimeout:noop,clearTimeout:noop,setInterval:noop,requestAnimationFrame:noop,MutationObserver:class{observe(){}},ResizeObserver:class{observe(){}},navigator:{},location:{href:'http://127.0.0.1/',search:''},console:{warn:noop,log:noop,error:noop},innerWidth:1280};
 const api=new Function(...Object.keys(env),core)(...Object.values(env));api.prepare();api.window=window;api.math=math;return api;
}
/* A ready combat with a hero and the given enemies (default: one guard). */
function combat(api,enemies=[{name:'Wache',level:1,tier:'normal'}]){
 api.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 api.startCombat(enemies);return api.C();
}
module.exports={load,combat,scripts};
