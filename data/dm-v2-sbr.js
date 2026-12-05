/* SBR first stage: trusted host receipts for already settled actions.
 * No inferred authorization from natural-language player or model text. */
(function(root){
'use strict';
function rules(a){
 const r=a&&a._sbr;
 if(!r||typeof r!=='object')return '';
 if(r.kind==='work'&&a.kind==='work')return 'SPIELSEITIG BESTÄTIGT: Lohn und Arbeitszeit sind bereits verbucht. Erzähle die Arbeit, ohne weiteres Geld gutzuschreiben. Zusätzliche Aufträge sind Angebote.';
 if(r.kind==='cast'&&a.kind==='free'&&['hp','mana'].includes(r.resource))return 'SPIELSEITIG BESTÄTIGT: Der gelernte Zauber wurde bezahlt. Ziehe die Zauberkosten nicht erneut ab. Erzähle die Wirkung im Rahmen der tatsächlichen Fähigkeit; eine separate Probe ist nur für ein verbleibendes Risiko zulässig.';
 return '';
}
function filter(j,a){
 if(!j||typeof j!=='object'||!rules(a))return {response:j,flags:[]};
 const r=a._sbr,flags=[],out={...j};
 if(r.kind==='work'){
  // Match host currency precedence and rounding; retain genuine net spending.
  const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
  const amount=out.geld&&typeof out.geld==='object'?Math.round(num(out.geld.krone)*62500+num(out.geld.gold)*500+num(out.geld.silber)*50+num(out.geld.kupfer)):Math.round(num(out.gold)*500);
  if(amount>0){delete out.geld;delete out.gold;flags.push('work_credit_already_settled')}
 }
 if(r.kind==='cast'&&Number.isFinite(r.cost)&&r.cost>0&&Number(out[r.resource])<0){delete out[r.resource];flags.push('spell_cost_already_settled')}
 return {response:out,flags};
}
const api={rules,filter};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestSBR=api;
})(globalThis);
