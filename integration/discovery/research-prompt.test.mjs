import test from 'node:test';
import A from 'node:assert/strict';
import {describeResearchPrompt} from './research-prompt.mjs';
test('valid shared prompts only present given data and allowed controls',()=>{
 const rows=[{attemptId:'T1',trial:'weigh',prompt:{left:2,arm:2,right:1}},{attemptId:'T2',trial:'mirror',prompt:{target:{x:0,y:-1}}},{attemptId:'T3',trial:'nodeRead',prompt:{all:9,lamp:4}}];
 for(const p of rows){const x=describeResearchPrompt(p);A.equal(x.attemptId,p.attemptId);A.equal(x.answer,undefined);A.equal(x.seed,undefined);}
 A.equal(describeResearchPrompt(rows[0]).choices.length,4);A.equal(describeResearchPrompt(rows[1]).choices.length,5);A.equal(describeResearchPrompt(rows[2]).choices,null);
});
test('private solver data and invalid prompts are not rendered',()=>{
 for(const p of [{attemptId:'T1',trial:'weigh',prompt:{left:2,arm:2,right:1,answer:4}},{attemptId:'T2',trial:'mirror',prompt:{target:{x:3,y:0}}},{attemptId:'T3',trial:'nodeRead',prompt:{all:4,lamp:9}},{attemptId:'T4',trial:'unknown',prompt:{}},{attemptId:'T5',trial:'weigh',seed:9,prompt:{left:2,arm:2,right:1}}])A.throws(()=>describeResearchPrompt(p),/WORKSHOP_PROMPT/);
});
