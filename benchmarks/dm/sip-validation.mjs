// SIP V1.4B3: experimental reference validator, not production host integration.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const catalog=new Map([['ite001',{kind:'ite'}],['ite002',{kind:'ite'}],['spe001',{kind:'spe'}],['spe002',{kind:'spe'}],['npc001',{kind:'npc'}],['npc002',{kind:'npc'}],['qst001',{kind:'qst'}],['qst002',{kind:'qst'}]]);
const init=()=>({scene:'s2',aliases:{a:'npc001',b:'ite001'},inventory:{ins001:{def:'ite001',aff:'fire'},ins002:{def:'ite001',aff:'ice'}},learned:['spe001'],present:['npc001'],done:['qst001'],reward:0});
function validate(s,c){
 if(c.scene!==s.scene)return false;
 const id=c.alias?s.aliases[c.id]:c.id;
 if(c.op==='use')return catalog.get(id)?.kind==='ite'&&Object.hasOwn(s.inventory,c.instance)&&s.inventory[c.instance].def===id;
 if(c.op==='cast')return catalog.get(id)?.kind==='spe'&&s.learned.includes(id);
 if(c.op==='talk')return catalog.get(id)?.kind==='npc'&&s.present.includes(id);
 if(c.op==='complete')return catalog.get(id)?.kind==='qst'&&!s.done.includes(id);
 return false;
}
const tests=[
 ['unknown',{op:'use',id:'ite999',instance:'ins001'},false],
 ['wrong category',{op:'use',id:'spe001',instance:'ins001'},false],
 ['not owned',{op:'use',id:'ite002',instance:'ins003'},false],
 ['wrong instance',{op:'use',id:'ite002',instance:'ins001'},false],
 ['closed quest',{op:'complete',id:'qst001'},false],
 ['unlearned',{op:'cast',id:'spe002'},false],
 ['stale alias',{op:'talk',id:'a',alias:true,scene:'s1'},false],
 ['absent npc',{op:'talk',id:'npc002'},false],
 ['unknown alias',{op:'talk',id:'z',alias:true},false],
 ['valid alias',{op:'talk',id:'a',alias:true},true],
 ['fire instance',{op:'use',id:'ite001',instance:'ins001'},true],
 ['ice instance',{op:'use',id:'ite001',instance:'ins002'},true],
 ['learned spell',{op:'cast',id:'spe001'},true],
 ['open quest',{op:'complete',id:'qst002'},true],
 ['prototype alias',{op:'talk',id:'constructor',alias:true},false]
];
const rows=tests.map(([name,cmd,expected])=>{const s=init(),before=JSON.stringify(s),actual=Boolean(validate(s,{scene:'s2',...cmd}));assert.equal(actual,expected,name);assert.equal(JSON.stringify(s),before);return{name,expected,actual,pass:true}});
await fs.writeFile('dm-sip-validation-report.json',JSON.stringify({method:'standalone prototype checks reference/category/scene/ownership; no game effects, quest prerequisites, authorization or actual host validation tested',rows},null,2));console.table(rows);
