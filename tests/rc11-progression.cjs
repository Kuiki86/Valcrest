'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const host=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const root={};new Function('window',fs.readFileSync(path.join(__dirname,'../data/rc11-rules.js'),'utf8'))(root);
const prices=['IX-A12','IX-B14','IX-B19','IX-A04','IX-B23'].map(id=>[id,root.VC_RC11.get(id).priceCopper]);
const fight=host.match(/gold\+=\((dice\(1,6\)\*e\.L\*\(\{normal:1,elite:3,boss:8\}\[e\.tier\]\))\)\*50\+rnd\(50\)/);
assert.ok(fight,'victory reward contract changed');
const earn=new Function('dice','e','rnd','return ('+fight[1]+')*50+rnd(50)');
let seed=12345678;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
for(const level of [1,5,10,20])for(const tier of ['normal','elite','boss']){
 let sum=0;for(let i=0;i<10000;i++)sum+=earn(()=>1+rnd(6),{L:level,tier},rnd);
 const mean=sum/10000,expected=3.5*level*({normal:1,elite:3,boss:8}[tier])*50+24.5;
 assert.ok(Math.abs(mean-expected)/expected<.03);
 console.log('INCOME',JSON.stringify({level,tier,meanCopper:mean}));
}
for(const level of [1,5,10,20])for(const spend of [0,.25,.5,.75]){
 const samples={};for(const [id,p] of prices)samples[id]=[];
 for(let i=0;i<300;i++){let money=0;const done=new Set();for(let day=1;day<=2000;day++){const tier=rnd(100)<20?'elite':'normal';money+=Math.floor(earn(()=>1+rnd(6),{L:level,tier},rnd)*(1-spend));for(const [id,p] of prices)if(money>=p&&!done.has(id)){done.add(id);samples[id].push(day)}if(done.size===prices.length)break}}
 const output={};for(const [id,p] of prices){const a=samples[id].sort((a,b)=>a-b);output[id]={median:a.length?a[Math.floor(a.length/2)]:null,completed:a.length}}
 console.log('PROGRESSION',JSON.stringify({level,spend,output}));
}
console.log('PASS income formula and scenario simulation; one enemy/day, fixed level, hypothetical expense fractions, no claim of actual player behavior');
