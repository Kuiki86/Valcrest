'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('./helpers/game-source.cjs').html();
const fn=(a,b)=>{
 const start=source.indexOf('function '+a+'('),end=source.indexOf('function '+b+'(',start);
 assert(start>=0&&end>start);
 return source.slice(start,end);
};
const ctx=vm.createContext({});
vm.runInContext(fn('rc11SafeObservation','rc39VisionAction')+fn('rc39PausePrompt','rc39PauseOpen'),ctx);
const names=['Gast','Wache'];
const a={name:'Gast',agreed:true,note:'Halt!'},b={name:'Wache',agreed:true,note:'Gut.'};
const check=replies=>ctx.rc39PauseReplies(names,{replies});
for(const rows of [null,[],[a],[a,a],[b,b],[a,b,b],[a,null],[a,{...b,name:'Fremd'}],
 [a,{...b,agreed:'true'}],[a,{...b,note:' '}],[a,{...b,note:'IX-C12'}],[a,{...b,note:'x'.repeat(401)}]]){
 assert.equal(check(rows),null);
}
assert.equal(check([a,{...b,agreed:false}]).length,0);
assert.deepEqual(JSON.parse(JSON.stringify(check([{...b,loot:123},a]))),
 [{name:'Gast',text:'Halt!'},{name:'Wache',text:'Gut.'}]);
console.log('H08: vollständige freiwillige Zustimmung und begrenzte Antworten geprüft');
