// Regression: truncated or slightly broken DM answers must still yield a narration (no restart loop).
const fs=require('fs'),path=require('path'),assert=require('assert');
const s=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const i=s.indexOf('function repairJSON'),j=s.indexOf('function heroSheet');assert(i>0&&j>i,'repairJSON/parseJSON not found');
const {parseJSON}=new Function(s.slice(i,j)+';return{parseJSON}')();
const full=JSON.stringify({narration:'Du gehst. „Hallo“, sagt er.\n\nDann Stille.',options:[{text:'Antworten',check:null},{text:'Schleichen',check:{skill:'Heimlichkeit',dc:12}}],effects:{xp:5,flag:true,items:[]},mood:'ruhig',neben:null},null,1);
let bad=[];for(let k=30;k<=full.length;k++){const r=parseJSON(full.slice(0,k));if(!r||typeof r.narration!=='string')bad.push(k)}
assert.deepStrictEqual(bad,[],'truncation positions without narration: '+bad.join(','));
const cases=[['{"narration":"A\nB","options":[]}','A\nB'],['{"narration":"Er sagt: "Hi" und geht.","options":[]}','Er sagt: "Hi" und geht.'],['{"narration":"x","options":[{"text":"A",}],}','x'],['Antwort:\n```json\n{"narration":"abc"}\n```','abc'],['{"narration":"ä\\u00','ä']];
for(const [t,n] of cases)assert.strictEqual((parseJSON(t)||{}).narration,n,t);
// Gemini request limits thinking and keeps a fallback flag
assert(/thinkingConfig=\{thinkingBudget:0\}/.test(s)&&/fx\.noThink=1/.test(s),'Gemini thinking limit missing');
console.log('dm-json-repair ok',full.length,'Positionen');
