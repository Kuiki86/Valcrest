// V1.5A compact protocol: compare full field names with compact typed proposal envelope.
// Independent synthetic wire-format research, not a production schema.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const encodings=['cl100k_base','o200k_base'].map(n=>[n,getEncoding(n)]);
const ops={buy:['item','amount'],cast:['spell','target'],pay:[],fight:[],narrate:[]};
const tags={buy:'b',cast:'c',pay:'p',fight:'f',narrate:'n'};
const reverse=Object.fromEntries(Object.entries(tags).map(([k,v])=>[v,k]));
function pack(p){if(!Object.hasOwn(ops,p.op))throw Error('op');return [p.id,p.rev,tags[p.op],...ops[p.op].map(k=>p[k])]}
function unpack(a){
 if(!Array.isArray(a)||!Object.hasOwn(reverse,a[2]))throw Error('tag');
 const op=reverse[a[2]],keys=ops[op];
 if(a.length!==3+keys.length||typeof a[0]!=='string'||!/^txn[0-9]{1,8}$/.test(a[0])||!Number.isSafeInteger(a[1])||a[1]<1)throw Error('shape');
 const p={id:a[0],rev:a[1],op};
 keys.forEach((k,i)=>p[k]=a[i+3]);
 if(op==='buy'&&(typeof p.item!=='string'||!/^ite[0-9]+$/.test(p.item)||!Number.isSafeInteger(p.amount)||p.amount<=0))throw Error('buy');
 if(op==='cast'&&(typeof p.spell!=='string'||!/^spe[0-9]+$/.test(p.spell)||typeof p.target!=='string'||!/^npc[0-9]+$/.test(p.target)))throw Error('cast');
 return p;
}
const longSchema='proposal: object with id transaction ID txnN, rev positive integer revision, op buy|cast|pay|fight|narrate. buy includes item iteN and amount positive integer; cast includes spell speN and target npcN. No extra fields.';
const compactSchema='proposal: [txnN,rev,tag,...args]. b=buy(iteN,amount positive integer); c=cast(speN,npcN); p=pay(); f=fight(); n=narrate(). rev positive integer. No extra elements.';
const records=[];
for(let i=1;i<=500;i++){const op=Object.keys(ops)[i%5];const p={id:'txn'+i,rev:i,op,...(op==='buy'?{item:'ite'+(i%37+1),amount:i%20+1}:op==='cast'?{spell:'spe'+(i%13+1),target:'npc'+(i%23+1)}:{})};assert.deepEqual(unpack(pack(p)),p);records.push(p)}
const negatives=[null,{},[],['txn1',1,'x'],['txn1',1,'constructor'],['txn1',0,'p'],['txn1',1,'p',1],['txn1',1,'b','npc1',2],['txn1',1,'b','ite1',-1],['txn1',1,'b','ite1',1.5],['txn1',1,'c','spe1','ite1'],['__proto__',1,'p'],['txn1',1,'c','spe1'],['txn1','1','p']];
for(const a of negatives)assert.throws(()=>unpack(a));
const summary=[];
for(const [encoding,enc] of encodings)for(const mode of ['named','tuple']){
 const schema=mode==='named'?longSchema:compactSchema;
 let schemaTokens=enc.encode(schema).length,output=records.reduce((s,p)=>s+enc.encode(JSON.stringify(mode==='named'?p:pack(p))).length,0);
 summary.push({encoding,mode,records:records.length,schemaTokens,outputTokens:output,meanOutput:output/records.length,totalIfSchemaRepeated:output+schemaTokens*records.length});
}
await fs.writeFile('dm-wire-report.json',JSON.stringify({method:'synthetic proposal-only tokenization; no narration, provider framing, model compliance, or semantic authorization; decoder checks format, not game rules',summary,roundtrips:records.length,rejected:negatives.length},null,2));console.table(summary);
