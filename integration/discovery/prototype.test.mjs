import {test} from 'node:test';
import A from 'node:assert/strict';
// Lightweight DOM contract. This is not a browser-layout or accessibility test.
export async function prototypeSmoke(load,A){
 class N{
  constructor(tag){this.tagName=tag;this.children=[];this.events={};this.attributes={};this._text='';this.value='';this.hidden=false;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
  append(...ns){this.children.push(...ns);}
  replaceChildren(...ns){this.children=ns;this._text='';}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,f){this.events[k]=f;}
  focus(){}
  fire(k){this.events[k]?.({preventDefault(){}});}
 }
 const ids=['entries','new','detail-title','detail','name','kind','school','idea','draft-form','actions','questions','quality','player','admin','player-tab','admin-tab','review-list','status','core-a','core-b','source-ability','trigger','target','operation','context','counter','fusion-fields'];
 const elements=Object.fromEntries(ids.map(i=>[i,new N('div')]));
 const doc={getElementById:i=>elements[i],createElement:t=>new N(t)};
 const find=(root,txt)=>root.children.find(n=>n.tagName==='button'&&n.textContent===txt)||root.children.map(n=>find(n,txt)).find(Boolean);
 const click=(root,label)=>{const b=find(root,label);A.ok(b,label);b.fire('click');};
 await load(doc);
 A.ok(elements['detail-title'].textContent.includes('Hydroklinge'));
 for(const label of ['Einordnen','Forschung beginnen','Forschungsnachweis (Demo)','Balance und Simulation (Demo)','Qualitätsprüfung (Demo)'])click(elements.actions,label);
 A.ok(elements.quality.textContent.includes('100/100'));
 click(elements.actions,'Beispielvorschlag zur Demo-Warteschlange');
 elements['admin-tab'].fire('click');
 A.equal(elements.admin.hidden,false);A.equal(elements.player.hidden,true);
 click(elements['review-list'],'Beispiel genehmigen');A.ok(elements['review-list'].textContent.includes('approved'));
 elements['player-tab'].fire('click');
 const innovation=elements.entries.children.find(n=>n.textContent.includes('Resonanzfeld'));A.ok(innovation);innovation.fire('click');
 click(elements.actions,'Beispielvorschlag zur Demo-Warteschlange');elements['admin-tab'].fire('click');
 click(elements['review-list'],'Konzept zur Entwicklung annehmen');A.ok(elements['review-list'].textContent.includes('weiterhin nicht spielbar'));
 elements['player-tab'].fire('click');elements.new.fire('click');
 elements.name.value='<img src=x>';elements.kind.value='core';elements.school.value='water';elements.idea.value='Testidee';elements.trigger.value='cast';elements.target.value='enemy';elements.operation.value='force:push';elements.context.value='combat';elements.counter.value='block';
 elements['draft-form'].fire('submit');
 A.equal(elements['detail-title'].textContent,'<img src=x>');
 A.ok(elements.quality.textContent.includes('Noch keine belastbare'));
 A.ok(!elements.questions.textContent.includes('Welche konkrete Wirkung'));
 A.ok(elements.questions.textContent.includes('Kosten aus Vergleichsfähigkeiten'));
 click(elements.actions,'Einordnen');click(elements.actions,'Forschung beginnen');
 A.equal(elements.actions.children.length,0);
}
test('player and admin prototype DOM contract',async()=>{
 const old=globalThis.document;
 try{await prototypeSmoke(async document=>{globalThis.document=document;await import('./prototype.mjs');},A);}finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
