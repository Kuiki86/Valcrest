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
  // Preserve spending-only responses; do not allow mixed positive denominations.
  const positive=v=>Number.isFinite(Number(v))&&Number(v)>0;
  if(out.geld&&typeof out.geld==='object'&&['krone','gold','silber','kupfer'].some(k=>positive(out.geld[k]))){delete out.geld;delete out.gold;flags.push('work_credit_already_settled')}
  else if(positive(out.gold)){delete out.gold;flags.push('work_credit_already_settled')}
 }
 if(r.kind==='cast'&&Number(out[r.resource])<0){delete out[r.resource];flags.push('spell_cost_already_settled')}
 return {response:out,flags};
}
const api={rules,filter};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestSBR=api;
})(globalThis);
