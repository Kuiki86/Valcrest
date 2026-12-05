'use strict';
// Research only. This is a minimal envelope, NOT the complete game contract.
// Preserve every existing detailed mechanical rule until a resolver audit exists.
const schema={type:'object',properties:{narration:{type:'string'},options:{type:'array',items:{type:'object',properties:{text:{type:'string'},check:{type:['object','null']},gesperrt:{type:'string'}},required:['text'],additionalProperties:true}}},required:['narration','options'],additionalProperties:true};
function validate(j){
 if(!j||typeof j!=='object'||Array.isArray(j))return false;
 if(typeof j.narration!=='string'||!j.narration.trim()||!Array.isArray(j.options))return false;
 return j.options.every(o=>o&&typeof o==='object'&&!Array.isArray(o)&&typeof o.text==='string'&&o.text.trim()&&(o.check===undefined||o.check===null||(typeof o.check==='object'&&!Array.isArray(o.check)))&&(o.gesperrt===undefined||typeof o.gesperrt==='string'));
}
function candidate(prompt){
 const heading='ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.';
 if(typeof prompt!=='string'||prompt.split(heading).length!==2)return {prompt,schema:null,applied:false};
 // Only move the requirement already represented in the envelope.
 return {prompt:prompt.replace(heading,'ANTWORTFORMAT (JSON): null/leere Felder, 0, false weglassen.'),schema,applied:true};
}
module.exports={schema,validate,candidate};
