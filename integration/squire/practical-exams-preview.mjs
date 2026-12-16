import {createPracticalExamEngine} from './practical-exams.mjs';
const engine=createPracticalExamEngine();
const $=id=>document.getElementById(id);
let puzzle=null,answer=[];
const say=text=>{$('feedback').textContent=text;};
for(const id of engine.ids){const option=document.createElement('option');option.value=id;option.textContent=id+' · '+engine.project(id,0).title;$('lesson').append(option);}
function render(){
 const state=engine.evaluate(puzzle.id,puzzle.seed,answer);
 $('title').textContent=puzzle.title;
 $('scenario').textContent=puzzle.scenario;
 $('budget').textContent=state.remaining+' / '+puzzle.budget;
 $('goals').textContent=state.completed+' / '+state.total;
 $('progress').max=state.total;$('progress').value=state.completed;
 const list=$('answer');list.replaceChildren();
 for(const id of answer){const li=document.createElement('li');li.textContent=puzzle.actions.find(a=>a.id===id).label;list.append(li);}
 const area=$('actions');area.replaceChildren();
 for(const action of puzzle.actions){
  const btn=document.createElement('button');btn.type='button';btn.textContent=action.label+' · '+action.cost+' P';
  btn.disabled=answer.includes(action.id);
  btn.addEventListener('click',()=>{
   const candidate=[...answer,action.id],r=engine.evaluate(puzzle.id,puzzle.seed,candidate);
   if(!r.ok){say('Diese Handlung ist in der aktuellen Folge nicht zulässig. Prüfe Reihenfolge und Budget.');return;}
   answer=candidate;render();say('Handlung hinzugefügt.');
  });area.append(btn);
 }
 $('undo').disabled=answer.length===0;$('reset').disabled=answer.length===0;
}
function load(){
 const raw=$('seed').value.trim(),seed=Number(raw),p=raw?engine.project($('lesson').value,seed):null;
 if(!p){say('Wähle einen ganzzahligen Startwert von 0 bis 4294967295.');return;}
 puzzle=p;answer=[];render();say('Prüfung bereit.');
}
$('load').addEventListener('click',load);
$('next').addEventListener('click',()=>{$('seed').value=String((puzzle.seed+1)>>>0);$('lesson').value=puzzle.id;load();});
$('undo').addEventListener('click',()=>{answer.pop();render();say('Letzter Schritt entfernt.');});
$('reset').addEventListener('click',()=>{answer=[];render();say('Handlungsfolge zurückgesetzt.');});
$('check').addEventListener('click',()=>{
 const r=engine.evaluate(puzzle.id,puzzle.seed,answer);
 say(r.passed?'Prüfung bestanden. Alle Ziele sind erfüllt.':r.invalid?'Nicht bestanden: Die Folge enthält eine unzulässige Annahme oder Wirkung.':('Noch nicht bestanden: '+r.completed+' von '+r.total+' Zielen erfüllt.'));
});
load();
