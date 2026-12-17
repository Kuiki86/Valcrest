/* A spell name is a reference, never by itself an authorization to cast. */
(function(root){
'use strict';
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().trim();
const inquiry=t=>/\?|^(?:warum|weshalb|wieso|wie\b|was\b|welch\p{L}*\b|wann|wo\b|wer\b|wodurch|wozu|erklär\p{L}*|beschreib\p{L}*|kann ich|könnte ich|darf ich|soll ich|explain|why|how|what|can i|could i|should i)\b/iu.test(t)||/\b(?:erklär\p{L}*|wissen,?\s+(?:wie|was|ob)|frage,?\s+(?:wie|was|ob)|tell me|explain)\b/iu.test(t);
function classify(value){
 const t=normalize(value);
 if(/^(?:lehrfrage|unterrichtsfrage|teaching question)\s*:/u.test(t))return 'teaching';
 if(inquiry(t))return 'question';
 if(!/^(?:ich\s+)?(?:wirke|zaubere|(?:benutze|nutze|aktiviere)\s+(?:den\s+)?zauber|cast|i\s+cast)\s+/u.test(t))return 'story';
 if(/\b(?:nicht|kein\p{L}*|ohne|statt|wenn|falls|würde|könnte|möchte|will|soll|ob|vielleicht|oder|not|never|if|unless|would|could|might|or)\b/iu.test(t)||/[;\n]/u.test(t))return 'story';
 return 'cast';
}
function hasAlias(t,value){
 const n=normalize(value);if(!n)return false;
 const esc=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 return new RegExp('(?:^|[^\\p{L}\\p{N}])'+esc+'(?=$|[^\\p{L}\\p{N}])','u').test(t);
}
function matchKnown(value,entries){
 if(classify(value)!=='cast')return {kind:'none'};
 const t=normalize(value),matches=(entries||[]).filter(e=>e&&Array.isArray(e.names)&&e.names.some(n=>hasAlias(t,n)));
 if(matches.length>1)return {kind:'ambiguous'};
 return matches.length===1?{kind:'match',entry:matches[0]}:{kind:'none'};
}
const api=Object.freeze({classify,matchKnown});if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestFreeTextIntent=api;
})(typeof globalThis!=='undefined'?globalThis:this);
