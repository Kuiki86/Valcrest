import {test} from 'node:test';
import A from 'node:assert/strict';
import {mountDiscoveryPanel} from './native-ui.mjs';

export async function nativeUiCases(mount,A){
 class N{
  constructor(tag,doc){this.tagName=tag;this.ownerDocument=doc;this.children=[];this.events={};this.attributes={};this._text='';this.value='';this.disabled=false;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
  append(...ns){this.children.push(...ns);if(this.tagName==='select'&&this.children.length===1)this.value=ns[0].value;}
  replaceChildren(...ns){this.children=ns;this._text='';}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,f){this.events[k]=f;}
  async click(){if(!this.disabled)await this.events.click?.();}
 }
 const doc={createElement:t=>new N(t,doc)};
 const find=(r,p)=>p(r)?r:r.children.map(n=>find(n,p)).find(Boolean);
 const byButton=(r,text)=>find(r,n=>n.tagName==='button'&&n.textContent===text);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const row={id:'D1',title:'<img src=x>',intent:'Forschung',kind:'core',stage:'candidate',stageLabel:'Entdeckung',schoolName:'Arkana',mentorNames:['Lehrmeister I'],questions:[{field:'trigger',reason:'Wann?',choices:[{id:'cast',label:'Aktivierung'}]}],actions:['answer','classify'],research:{planId:'plan1',tasks:[{assignmentId:'A1',taskId:'ARC-001',disciplineId:'Arcana',mentorName:'Lehrmeister I',status:'available'}]}};
 const data={runId:'R1',saveRevision:7,catalogRevision:'r1',hostReady:true,canCreate:false,schools:[{id:'arc',kind:'magic',name:'Arkana'}],records:[row]};
 const root=new N('root',doc),commands=[],opened=[];let reads=0,fail=false,closed=false;
 const panel=mount(root,{readScreen:async()=>{reads++;return copy(data)},execute:async q=>{commands.push(q);if(fail)throw Error('conflict');},newId:()=> 'req-'+(commands.length+1),openResearch:async x=>opened.push(x),onClose:()=>closed=true});
 await panel.ready;
 A.ok(byButton(root,'<img src=x> · Entdeckung'));
 await byButton(root,'<img src=x> · Entdeckung').click();
 A.ok(root.textContent.includes('<img src=x>'));A.equal(find(root,n=>n.tagName==='img'),undefined);
 const choice=find(root,n=>n.tagName==='select');A.equal(choice.attributes['aria-label'],'Antwort');choice.value='cast';
 await byButton(root,'Antwort bestätigen').click();
 A.equal(commands[0].type,'answer');A.equal(commands[0].answer.choiceId,'cast');A.equal(commands[0].expectedRunId,'R1');A.equal(commands[0].expectedSaveRevision,7);
 A.equal(byButton(root,'Aufgabe öffnen'),undefined);
 data.records[0].stage='researching';await panel.refresh();
 await byButton(root,'Aufgabe öffnen').click();A.equal(opened[0].assignmentId,'A1');A.equal(opened[0].expectedRunId,'R1');A.equal(opened[0].requestId,'req-2');
 fail=true;await byButton(root,'Einordnen').click();
 A.equal(commands.length,2);A.ok(root.textContent.includes('Kein automatischer Wiederholungsversuch'));
 fail=false;data.records[0].actions=['revise'];data.records[0].schoolId='arc';await panel.refresh();
 const edit=find(root,n=>n.tagName==='details'&&n.textContent.includes('Entdeckung überarbeiten'));A.ok(edit);
 const title=find(edit,n=>n.tagName==='input'),intent=find(edit,n=>n.tagName==='textarea');
 A.equal(title.value,row.title);A.equal(intent.value,row.intent);
 A.equal(title.attributes['aria-label'],'Neuer Name');A.equal(intent.attributes['aria-label'],'Neue Wirkungsidee');
 A.ok(find(edit,n=>n.tagName==='select'&&n.attributes['aria-label']==='Neue Hauptschule'));
 title.value='Neue Rune';intent.value='Eine veränderte Wirkung.';
 await byButton(edit,'Überarbeitung verbindlich speichern').click();
 A.deepEqual(commands.at(-1),{type:'revise',requestId:'req-3',discoveryId:'D1',expectedSaveRevision:7,expectedRunId:'R1',draft:{kind:'core',title:'Neue Rune',intent:'Eine veränderte Wirkung.',primarySchoolId:'arc',schoolKind:'magic'}});
 data.hostReady=false;data.canCreate=true;data.records[0].actions=['answer','classify'];data.records[0].experimental={allowed:true};
 await panel.refresh();A.ok(root.textContent.includes('Nur Leseansicht'));A.equal(byButton(root,'Einordnen'),undefined);A.equal(byButton(root,'Aufgabe öffnen'),undefined);A.equal(byButton(root,'Überarbeitung verbindlich speichern'),undefined);
 await byButton(root,'Schließen').click();A.equal(closed,true);A.equal(root.children.length,0);
 A.ok(reads>=4);
 // With the canonical native workshop installed the older scalar presenter
 // cannot open or consume an attempt. Navigation itself creates no order.
 data.hostReady=true;data.records[0].stage='researching';let nativeOpened=0;
 const nativeRoot=new N('root',doc),nativePanel=mount(nativeRoot,{readScreen:async()=>copy(data),execute:async()=>{throw Error('must not execute');},newId:()=>{throw Error('must not allocate');},nativeResearch:true,openNativeWorkshop:()=>{nativeOpened++;},openResearch:()=>{throw Error('legacy launch forbidden');},completeResearch:()=>{throw Error('legacy completion forbidden');}});
 await nativePanel.ready;await byButton(nativeRoot,'<img src=x> · Entdeckung').click();
 A.equal(byButton(nativeRoot,'Aufgabe öffnen'),undefined);await byButton(nativeRoot,'Forschungswerkstatt öffnen').click();A.equal(nativeOpened,1);nativePanel.close();
 // Create with exact independently named controls. The label must not
 // contain the selected option or the list of all available school names.
 const createRoot=new N('root',doc),created=[];
 const createPanel=mount(createRoot,{readScreen:async()=>({...copy(data),canCreate:true,records:[]}),execute:async q=>created.push(q),newId:()=> 'fresh-id'});
 await createPanel.ready;
 const byLabel=label=>find(createRoot,n=>n.attributes['aria-label']===label);
 byLabel('Name').value='Neue Rune';byLabel('Wirkungsidee').value='Eine neue Wirkung.';byLabel('Art').value='core';byLabel('Hauptschule').value='arc';
 A.equal(byLabel('Hauptschule').tagName,'select');A.equal(byLabel('Hauptschule').children.length,2);
 await byButton(createRoot,'Entwurf anlegen').click();
 A.equal(created.length,1);A.equal(created[0].type,'create');A.equal(created[0].draft.primarySchoolId,'arc');A.equal(created[0].draft.kind,'core');createPanel.close();
 const blockedRoot=new N('root',doc),blocked=mount(blockedRoot,{readScreen:async()=>copy(data),execute:async()=>{},newId:()=> 'req-x',nativeResearch:true,openResearch:()=>{throw Error('legacy launch forbidden');}});
 await blocked.ready;await byButton(blockedRoot,'<img src=x> · Entdeckung').click();A.equal(byButton(blockedRoot,'Aufgabe öffnen'),undefined);A.equal(byButton(blockedRoot,'Forschungswerkstatt öffnen'),undefined);A.match(blockedRoot.textContent,/originale Forschungswerkstatt ist/);blocked.close();
}
test('native player panel DOM, commands, workshop launch and fail-closed read-only mode',()=>nativeUiCases(mountDiscoveryPanel,A));

