'use strict';
const science=typeof module==='object'?require('../core'):globalThis.Valcrest;
const cases=[{stones:2,coins:2,total:8},{stones:3,coins:1,total:7},{stones:2,coins:3,total:11}];
function balance(i,left,right){
 const c=cases[i];
 if(!Number.isInteger(i)||!c||![left,right].every(Number.isSafeInteger)||left<0||left>c.coins||right<0||right>c.total)throw Error('Ungültige Last');
 const weight=(c.total-c.coins)/c.stones;
 const l=c.coins-left,r=c.total-right;
 const delta=science.models.lever({force:r,arm:1})-science.models.lever({force:l+c.stones*weight,arm:1});
 return {stones:c.stones,left:l,right:r,delta,angle:Math.sign(delta)*Math.min(14,Math.abs(delta)*4),balanced:delta===0,ready:l===0&&delta===0};
}
function proves(s,n){return s.ready&&Number.isInteger(n)&&n>0&&n*s.stones===s.right;}
if(typeof module==='object')module.exports={balance,proves,cases};
