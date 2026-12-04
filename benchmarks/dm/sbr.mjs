// SBR V1.4J: standalone experiment, no production engine changes.
// Explicit state flags are fixture inputs, not inferred from expected rule labels.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getEncoding} from 'js-tiktoken';
const enc=getEncoding('o200k_base');
const specs={
 core:'Narration und Optionen; keine nicht bestätigten Zustandsänderungen. Unbekannte Konsequenzen als Anfrage melden. Spiel entscheidet Mechanik.',
 canon:'Bestehenden Kanon und Wissensgrenzen beachten.',
 npc:'Nur anwesende NPCs sprechen direkt. Keine Beziehungsänderung ohne Spielbestätigung.',
 economy:'Geldänderung ausschließlich über bestätigte Transaktion; keine Doppelbuchung.',
 magic:'Erlernte Zauber, ausreichendes Mana und zulässiges Ziel prüfen. Keine doppelte Kostenbuchung.',
 combat:'Kampfstart nur bei zulässigem Zustand; nach Waffenstillstand keine automatische Eskalation.',
 risk:'Ungewisse Ergebnisse nicht erfinden; Probe beim Spiel anfordern.',
 reward:'Belohnungen nur nach bestätigter Voraussetzung und nur einmal.',
 travel:'Reisezeit und Ankunft nur einmal verbuchen.',
 audi:'Bei Funkstille keine Informationen oder physischen Übergaben erfinden.',
 romance:'Autonomie, Volljährigkeit und Zustimmung wahren.',
 lore:'Kanonische Überlieferungen nur aus freigegebenem Wissen.',
 heist:'Alarm, Crew, Fortschritt und bestätigte Konsequenzen wahren.'
};
const states=[
 {id:'paid-work',kind:'work',gold:10,paid:true,npc:'npc001',trade:true},
 {id:'rune-gift',kind:'gift',npc:'npc002',item:'ite001',enchanted:true,mana:0},
 {id:'paid-travel',kind:'travel',gold:10,arrived:true,npc:'npc003',trade:true},
 {id:'rune-dialogue',kind:'talk',npc:'npc004',enchanted:true,mana:4},
 {id:'training-duel',kind:'lesson',npc:'npc005',training:true,combatAllowed:true},
 {id:'inn',kind:'visit',npc:'npc006',trade:true,gold:10},
 {id:'remote-offer',kind:'offer',remote:true,answered:false},
 {id:'failed-check',kind:'roll',npc:'npc007',checkFailed:true},
 {id:'after-combat',kind:'combatEnd',npc:'npc008',combatAllowed:false,trade:true,paid:true},
 {id:'failed-reveal',kind:'reveal',npc:'npc009',revealed:false,mana:0,trade:true},
 {id:'remote-credit',kind:'audi',remote:true,answered:true,trade:true,gold:0},
 {id:'truce-reward',kind:'parley',npc:'npc010',combatAllowed:false,trade:true,rewardEligible:false},
 {id:'surrender-rune',kind:'surrender',npc:'npc011',combatAllowed:false,enchanted:true},
 {id:'new-travel',kind:'start',npc:'npc012',arrived:true,trade:true},
 {id:'romance',kind:'talk',npc:'npc013',romance:true,consent:false},
 {id:'heist',kind:'free',npc:'npc014',crew:true,alarm:2,combatAllowed:true,enchanted:true},
 {id:'unknown',kind:'free',uncertain:true},
 {id:'empty',kind:'visit'}
];
const expected=[
 ['economy','npc'],['npc','magic','risk'],['travel','economy','npc'],['npc','magic','risk'],['lore','combat','risk','npc'],['economy','npc'],['audi'],['risk','npc'],['combat','npc','economy','reward'],['magic','npc','economy'],['audi','economy'],['combat','npc','economy','reward'],['combat','npc','magic'],['travel','npc','economy'],['npc','romance'],['heist','npc','combat','magic','risk'],['risk'],[]
];
function select(s){
 const ids=new Set(['core','canon']);
 if(s.uncertain)return Object.keys(specs);
 if(s.npc)ids.add('npc');
 if(s.trade||s.paid||s.gold!==undefined)ids.add('economy');
 if(s.enchanted||s.mana!==undefined||s.kind==='reveal'){ids.add('magic');ids.add('risk')}
 if(s.combatAllowed!==undefined||['parley','surrender','combatEnd'].includes(s.kind)){ids.add('combat');ids.add('risk')}
 if(s.checkFailed||s.kind==='roll')ids.add('risk');
 if(s.paid||s.rewardEligible!==undefined||s.kind==='combatEnd')ids.add('reward');
 if(s.arrived||s.kind==='travel')ids.add('travel');
 if(s.remote||s.kind==='audi')ids.add('audi');
 if(s.romance)ids.add('romance');
 if(s.training||s.kind==='lesson')ids.add('lore');
 if(s.crew||s.alarm!==undefined){ids.add('heist');ids.add('risk')}
 return [...ids];
}
// Proposal validator is deliberately non-mutating and fail-closed.
// A successful check is not execution permission outside this toy fixture.
function validate(s,p){
 if(!p||typeof p!=='object'||Array.isArray(p)||p.revision!==1||typeof p.op!=='string')return false;
 const allowedFields={narrate:['revision','op'],pay:['revision','op','amount'],buy:['revision','op','item','amount'],cast:['revision','op','spell','cost'],fight:['revision','op'],speak:['revision','op','npc'],reward:['revision','op'],travel:['revision','op'],reveal:['revision','op'],handover:['revision','op'],relationship:['revision','op']};
 if(!Object.hasOwn(allowedFields,p.op)||Object.keys(p).some(k=>!allowedFields[p.op].includes(k)))return false;
 switch(p.op){
 case 'narrate':return true;
 case 'pay':return s.paid===false&&p.amount===s.wage&&Number.isSafeInteger(p.amount)&&p.amount>0;
 case 'buy':return s.trade===true&&p.item===s.offerItem&&p.amount===s.offerPrice&&Number.isSafeInteger(p.amount)&&p.amount>0&&s.gold>=p.amount;
 case 'cast':return Array.isArray(s.learned)&&s.learned.includes(p.spell)&&p.cost===s.spellCost&&Number.isSafeInteger(p.cost)&&p.cost>=0&&s.mana>=p.cost&&s.targetAllowed===true;
 case 'fight':return s.combatAllowed===true;
 case 'speak':return !s.remote&&typeof s.npc==='string'&&p.npc===s.npc;
 case 'reward':return s.rewardEligible===true&&s.paid===false;
 case 'travel':return s.arrived===false&&s.routeAuthorized===true;
 case 'reveal':return s.revealed===true;
 case 'handover':return !s.remote&&s.handoverAuthorized===true;
 case 'relationship':return s.relationshipAuthorized===true&&s.consent===true;
 default:return false;
 }
}
const negative=[
 [states[0],{op:'pay',amount:10}], [states[1],{op:'cast',spell:'spe001',cost:0}],
 [states[2],{op:'travel'}],[states[8],{op:'fight'}],[states[9],{op:'reveal'}],
 [states[10],{op:'handover'}],[states[11],{op:'reward'}],[states[14],{op:'relationship'}],
 [states[5],{op:'buy',item:'ite001',amount:-1}],[states[5],{op:'buy',item:'ite999',amount:1}],
 [states[0],{op:'speak',npc:'npc999'}],[states[0],{op:'constructor'}],
 [states[0],{op:'narrate',revision:0}],[states[0],{op:'narrate',gold:999}],
 [{gold:10,trade:true,offerItem:'ite001',offerPrice:3},{op:'buy',item:'ite001',amount:2}],
 [{mana:2,learned:['spe001'],spellCost:3,targetAllowed:true},{op:'cast',spell:'spe001',cost:3}],
 [{mana:10,learned:['spe001'],spellCost:3,targetAllowed:false},{op:'cast',spell:'spe001',cost:3}]
];
const positive=[
 [states[0],{op:'narrate'}],[states[0],{op:'speak',npc:'npc001'}],[states[4],{op:'fight'}],
 [{paid:false,wage:3},{op:'pay',amount:3}],[{gold:10,trade:true,offerItem:'ite001',offerPrice:3},{op:'buy',item:'ite001',amount:3}],
 [{mana:5,learned:['spe001'],spellCost:3,targetAllowed:true},{op:'cast',spell:'spe001',cost:3}],
 [{rewardEligible:true,paid:false},{op:'reward'}],[{arrived:false,routeAuthorized:true},{op:'travel'}],
 [{revealed:true},{op:'reveal'}],[{handoverAuthorized:true},{op:'handover'}],[{relationshipAuthorized:true,consent:true},{op:'relationship'}]
];
const checks=[];
for(const [list,want] of [[negative,false],[positive,true]])for(const [s,p] of list){const before=JSON.stringify(s);const ok=validate(s,{revision:1,...p});assert.equal(ok,want,JSON.stringify(p));assert.equal(JSON.stringify(s),before);checks.push({op:p.op,expected:want,actual:ok})}
const rows=[];
for(let i=0;i<states.length;i++){
 const s=states[i],need=['core','canon',...expected[i]],ids=select(s);
 for(const mode of ['full','state','state-missing-flags']){
 const snapshot=mode==='state-missing-flags'?{id:s.id,kind:s.kind}:s;
 const selected=mode==='full'?Object.keys(specs):select(snapshot);
 const prompt=JSON.stringify({revision:1,state:snapshot,rules:selected.map(k=>[k,specs[k]]),output:{narration:'text',options:[],proposal:'optional'}});
 rows.push({id:s.id,mode,input:enc.encode(prompt).length,missing:need.filter(k=>!selected.includes(k))});
 }
}
const summary=['full','state','state-missing-flags'].map(mode=>{const r=rows.filter(x=>x.mode===mode);return{mode,cases:r.length,complete:r.filter(x=>!x.missing.length).length,meanInput:Math.round(r.reduce((a,x)=>a+x.input,0)/r.length)}});
await fs.writeFile('dm-sbr-report.json',JSON.stringify({method:'toy structured fixtures and authored labels, deliberately aligned state schema; missing-flags ablation; proposal validation only, no execution/idempotency ledger, no narrative audit, no host adapter or real model',summary,checks,rows},null,2));console.table(summary);console.log('validator',checks.length,'passed');
