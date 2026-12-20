'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),world=fs.readFileSync(path.join(root,'data/app/03-fortschritt-welt.js'),'utf8');
const read=(src,prefix)=>{const s=src.split(/\r?\n/).find(l=>l.startsWith(prefix));A.ok(s,prefix);return s;};
const state={hero:{coreXp:{}},spells:[]};
const ctx=vm.createContext({S:state,H:()=>state.hero},{codeGeneration:{strings:false,wasm:false}});
vm.runInContext([read(basis,'const MGCURVE='),read(basis,'function coreXP('),read(basis,'function coreLv('),read(basis,'const coreRank='),read(world,'const SPM='),read(world,'const spellRank='),read(world,'const spellMastTxt='),'globalThis.native={coreXP,coreLv,coreRank,spellMastTxt};'].join('\n'),ctx,{timeout:100});
const old=[[0,1],[10,5],[30,10],[75,15],[150,20]];
function historical(x){for(let i=old.length-1;i>=0;i--)if(x>=old[i][0]){if(i===old.length-1)return 20;const[a,la]=old[i],[b,lb]=old[i+1];return Math.min(lb,la+Math.floor((x-a)*(lb-la)/(b-a)));}return 1;}
const {coreXP,coreLv,coreRank,spellMastTxt}=ctx.native;
for(let xp=0;xp<=150;xp++){state.hero.coreXp.funke=xp;A.equal(coreLv('funke'),historical(xp),xp);}
for(const [xp,level] of [[150,20],[170,20],[171,21],[192,22],[213,23],[234,24],[254,24],[255,25],[9999,25]]){
 state.hero.coreXp.funke=xp;A.equal(coreLv('funke'),level);A.equal(coreRank('funke'),4);
}
state.hero.coreXp.funke=150;state.spells=[{core:'funke',uses:105},{core:'frostsplitter',uses:200}];
A.equal(coreXP('funke'),255);A.equal(coreLv('funke'),25);A.equal(coreRank('funke'),4);A.match(spellMastTxt({core:'funke'}),/Kernlevel 25\/25.*Meisterprüfung noch gesperrt/);
state.hero.coreXp.funke=160;state.spells=[];A.match(spellMastTxt({core:'funke'}),/160\/255 Kern-XP bis Stufe 25/);A.equal(coreRank('funke'),4);
console.log('Native core XP: 151 historical values unchanged; 9 extension boundaries passed; use XP and UI verified; rank V locked.');
