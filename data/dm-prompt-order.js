/* Neue Prompt-Reihenfolge (Test, standardmäßig aus): Gleichbleibendes zuerst, Veränderliches zuletzt, damit der Cache
 * der Anbieter greift. Jede Zeile bleibt wortgleich erhalten; nur Reihenfolge und eine Überschrift kommen hinzu.
 * Fehlt ein Anker oder steht er doppelt da (z. B. im Spielertext), bleibt der Prompt unverändert. */
(function(root){
'use strict';
const STATE='ZUSTAND FÜR DIE REGELN OBEN',END='FORMAT: Antworte nur mit dem JSON-Objekt nach ANTWORTFORMAT oben.';
// Regelzeilen, die Spielstandwerte enthalten.
const DYN_RULE=/^- (?:Neues Kapitel \(|Aktuelles Kapitel:|REIFER MODUS \(18\+\):)/,DYN_FORMAT=/^xp 0–40 /;
// Feste Absätze nach dem Antwortformat.
const FIXED=/^(?:KRANKHEIT:|NPC-VERTRAG |HANDWERKSAUFTRÄGE:)/;
const MONEY=/ Der Held hat [^.]*\./;
function paragraphs(lines){const out=[];let cur=[];for(const l of lines){cur.push(l);if(l===''){out.push(cur);cur=[]}}if(cur.length)out.push(cur);return out}
function compose(prompt){
 const same={prompt,applied:false};
 if(typeof prompt!=='string'||!prompt.startsWith('Du bist der Dungeonmaster von '))return same;
 const L=prompt.split('\n'),one=f=>{let at=-1;for(let i=0;i<L.length;i++)if(f(L[i])){if(at>=0)return -1;at=i}return at},is=t=>one(l=>l===t),starts=t=>one(l=>l.startsWith(t));
 const at=[is('HERKUNFT DES HELDEN'),is('WÄHRUNG'),is('REGELN FÜR DICH'),is('HELD'),is('ORT UND ZEIT'),is('MISSIONEN'),is('FIGUREN'),is('BISHERIGE EREIGNISSE'),is('AKTUELL'),starts('ANTWORTFORMAT (JSON)')];
 if(at.some((x,i)=>x<0||(i&&x<=at[i-1])))return same;
 const [iO,iW,iR,iH,iP,iM,iF,iB,iA,iJ]=at,cut=(a,b)=>L.slice(a,b),blank=(from,to)=>{const i=L.indexOf('',from);return i<0||i>=to?to:i+1};
 const money=cut(iW,iR).map(l=>l),state=[];
 for(let i=0;i<money.length;i++){const m=MONEY.exec(money[i]);if(m){state.push(m[0].slice(1));money[i]=money[i].replace(m[0],'')}}
 const part=(lines,re)=>[lines.filter(l=>!re.test(l)),lines.filter(l=>re.test(l))];
 const [rules,dynRules]=part(cut(iR,iH),DYN_RULE),eJ=blank(iJ,L.length),[format,dynFormat]=part(cut(iJ,eJ),DYN_FORMAT);
 state.push(...dynRules,...dynFormat);
 const eP=blank(iP,iM),place=cut(iP,eP),story=cut(eP,iM);
 // Nach dem Format: Zusatzregeln, Story-Szene, verbindliche Schlussregeln.
 const s0=starts('STORY-RÜCKGRAT '),s1=is('--- ENDE SZENE ---'),p0=is('STORY-PUNKTE (vom Spiel ermittelt):'),p1=is('--- SZENE ---');
 let pre,scene=[],points=[],post;
 if(s0>eJ&&s1>s0){pre=cut(eJ,s0);post=cut(s1+1);if(p0>s0&&p1>p0&&p1<s1){scene=[...cut(s0,p0),...cut(p1,s1+1)];points=cut(p0,p1)}else scene=cut(s0,s1+1)}
 else{const ends=['ORTSREGEL (verbindlich','REGIEREGELN (verbindlich)','SPIELEREINGABE ZUERST (verbindlich'].map(starts).filter(i=>i>=eJ);const e=ends.length?Math.min(...ends):eJ;pre=cut(eJ,e);post=cut(e)}
 const ps=paragraphs(pre),fixed=ps.filter(p=>FIXED.test(p[0])).flat(),extra=ps.filter(p=>!FIXED.test(p[0])).flat();
 const out=[...cut(0,iO),...money,...rules,...format,...fixed,...cut(iO,iW),STATE,...state,'',...scene,'',...extra,...cut(iM,iF),...cut(iF,iB),...cut(iH,iP),...story,...place,...cut(iB,iA),...points,...(points.length?['']:[]),...cut(iA,iJ),...post,END];
 return{prompt:out.join('\n'),applied:true};
}
/* Festes Antwortschema für Gemini. Häufige Felder sind typisiert, seltene bleiben erlaubt (additionalProperties), damit nichts verloren geht. */
const obj=(properties,more)=>({type:'object',properties,additionalProperties:true,...more}),opt=o=>({...o,type:['object','null']}),str={type:'string'},int={type:'integer'};
const check=opt(obj({skill:str,stat:{type:'string',enum:['STR','GES','KON','INT','WEI','CHA']},dc:int,reason:str,rot:{type:'boolean'}}));
const schema=obj({
 absicht:str,narration:str,
 options:{type:'array',items:obj({text:str,check,gesperrt:str},{required:['text']})},
 check,xp:int,geld:obj({krone:int,gold:int,silber:int,kupfer:int}),hp:int,mana:int,minuten:int,loc:{type:['string','null']},safe:{type:'boolean'},
 rep:{type:'object',additionalProperties:{type:'integer'}},
 npcs:{type:'array',items:obj({name:str,role:str,g:str,rel:int,note:str,erinnerung:{type:['string','null']}},{required:['name']})},
 combat:opt(obj({enemies:{type:'array',items:obj({name:str,tier:str,element:str,level:int,desc:str},{required:['name']})}})),
 quest:opt(obj({})),loot:{type:'array',items:obj({type:str,tier:str})},spannung:int,memory:str,
 szene:opt(obj({ort:str,anwesend:{type:'array',items:obj({wer:str,wo:str,zustand:str},{required:['wer']})},lage:str}))
},{required:['absicht','narration','options']});
const api={compose,schema,STATE,END};if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestPromptOrder=api;
})(typeof globalThis!=='undefined'?globalThis:this);
