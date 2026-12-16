import assert from 'node:assert/strict';
import {createPracticalExamEngine} from './practical-exams.mjs';
class Element{
 constructor(){this.value='';this.textContent='';this.children=[];this.events={};this.disabled=false;}
 append(x){this.children.push(x);if(this.children.length===1&&!this.value)this.value=x.value;}
 replaceChildren(){this.children=[];}
 addEventListener(name,fn){this.events[name]=fn;}
 click(){if(!this.disabled)this.events.click?.();}
}
const ids=['lesson','seed','feedback','title','scenario','budget','goals','progress','answer','actions','undo','reset','check','load','next'];
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
elements.seed.value='0';
globalThis.document={getElementById:id=>elements[id],createElement:()=>new Element()};
await import('./practical-exams-preview.mjs');
const engine=createPracticalExamEngine();
assert.equal(elements.lesson.children.length,12);
assert.equal(elements.title.textContent,engine.project('WML-01',0).title);
assert.equal(elements.undo.disabled,true);
const first=engine.project('WML-01',0);
const clickAction=id=>elements.actions.children.find(b=>b.textContent===first.actions.find(a=>a.id===id).label+' · '+first.actions.find(a=>a.id===id).cost+' P').click();
clickAction('follow');
assert.match(elements.feedback.textContent,/nicht zulässig/);
assert.equal(elements.answer.children.length,0);
const solution=engine.solve('WML-01',0)[0];
for(const id of solution)clickAction(id);
elements.check.click();
assert.match(elements.feedback.textContent,/Prüfung bestanden/);
elements.undo.click();
elements.check.click();
assert.match(elements.feedback.textContent,/Noch nicht bestanden/);
elements.reset.click();
assert.equal(elements.answer.children.length,0);
elements.next.click();
assert.equal(elements.seed.value,'1');
elements.lesson.value='WML-12';elements.seed.value='17';elements.load.click();
assert.equal(elements.title.textContent,engine.project('WML-12',17).title);
assert.equal(elements.answer.children.length,0);
elements.seed.value='';elements.load.click();
assert.match(elements.feedback.textContent,/ganzzahligen Startwert/);
assert.equal(elements.title.textContent,engine.project('WML-12',17).title);
delete globalThis.document;
console.log('Interactive preview DOM-contract tests passed (mock DOM, not browser E2E)');
