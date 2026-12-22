'use strict';
// Unit test for the story text links (22.12.2026): linkNpcs and spkNames keep their
// output but rebuild their lookup tables only when the figure names or the scene cast
// change. The real game functions are loaded from data/app into a small sandbox and
// compared with the previous implementation on generated stories.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const slice=(src,from,to)=>{const a=src.indexOf(from),b=src.indexOf(to,a);assert(a>=0&&b>a,'section '+from);return src.slice(a,b)};

const basis=read('data/app/01-basis.js'),orte=read('data/app/05-orte-darstellung.js'),ui=read('data/app/08-oberflaeche.js');
const code=[
 basis.match(/^const esc=.*$/m)[0],
 slice(orte,'const SPK_TITLE=','function spkOf('),
 slice(ui,'/*A5*/','function npcInfoModal('),
 // Previous implementations (main before 22.12.2026), kept as the reference.
 read('tests/fixtures/story-links-reference.js'),
].join('\n');
const box={S:{npcs:{},scene:null}};vm.createContext(box);vm.runInContext(code+'\nthis.api={linkNpcs,spkNames,oldLinkNpcs,oldSpkNames,esc};',box);
const {linkNpcs,spkNames,oldLinkNpcs,oldSpkNames,esc}=box.api;
const setNpcs=list=>{box.S.npcs=Object.fromEntries(list.map(n=>[n,{rel:0}]))};

// 1. Behaviour: first mention only, longest name wins, regex characters, item buttons untouched.
setNpcs(['Mara','Mara Stein','Bram (der Alte)','Bo']);
const html='<p>Mara Stein grüßt Mara. Bram (der Alte) nickt; Mara Stein lacht.</p><p><button class="ilink">Mara</button> und Bo.</p>';
const out=linkNpcs(html);
assert.equal((out.match(/data-n="Mara Stein"/g)||[]).length,1,'first mention only');
assert.equal((out.match(/data-n="Mara"/g)||[]).length,1,'"Mara" linked separately from "Mara Stein"');
assert.match(out,/data-n="Bram \(der Alte\)"/,'regex characters in names are matched literally');
assert.match(out,/<button class="ilink">Mara<\/button>/,'text inside an existing button stays unlinked');
assert.doesNotMatch(out,/data-n="Bo"/,'names shorter than 3 letters are ignored');
setNpcs(["O'Brien & Sohn"]);
assert.match(linkNpcs('<p>'+esc("O'Brien & Sohn")+' kommt.</p>'),/data-n="O&#39;Brien &amp; Sohn"/,'escaped names are found in escaped HTML');

// 2. Same output as the previous implementation on generated stories.
const first=['Mara','Joren','Elin','Brann','Sella','Nima','Oren','Rika','Harl','Liora','Severin','Ahl'],last=['Stein','Vale','Marrow','Vey','Falk','Dorn','Tann'];
let seed=7;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n};
for(let round=0;round<200;round++){
 const names=[...new Set(Array.from({length:1+rnd(25)},()=>first[rnd(first.length)]+(rnd(3)?' '+last[rnd(last.length)]:'')))];
 setNpcs(names);
 box.S.scene=rnd(2)?{anwesend:Array.from({length:rnd(4)},()=>({wer:first[rnd(first.length)]+' der Alte'}))}:null;
 const text='<p>'+Array.from({length:8},()=>names[rnd(names.length)]+' '+['sagt','lacht','„Komm“,','geht'][rnd(4)]).join(' ')+'</p>';
 assert.equal(linkNpcs(text),oldLinkNpcs(text),'linkNpcs round '+round);
 const skip=rnd(2)?names[0]:undefined;
 assert.deepEqual(spkNames(skip),oldSpkNames(skip),'spkNames round '+round);
}

// 3. Caches follow the data: a new figure, a changed cast or another skipped name rebuild the table.
setNpcs(['Mara Stein']);box.S.scene=null;
const before=spkNames();assert.equal(spkNames(),before,'unchanged input reuses the table');
box.S.npcs['Joren Vale']={rel:0};
assert.deepEqual(Array.from(spkNames(),x=>x[0]),['Mara Stein','Joren Vale'],'a new figure is picked up');
assert.match(linkNpcs('<p>Joren Vale winkt.</p>'),/data-n="Joren Vale"/);
box.S.scene={anwesend:[{wer:'Liora Vane'}]};
assert(spkNames().some(x=>x[0]==='Liora Vane'),'a changed scene cast is picked up');
assert(!spkNames('Mara Stein').some(x=>x[0]==='Mara Stein'),'the skipped name is excluded');
assert(spkNames().some(x=>x[0]==='Mara Stein'),'and returns when no longer skipped');
delete box.S.npcs['Joren Vale'];
assert.doesNotMatch(linkNpcs('<p>Joren Vale winkt.</p>'),/npcl/,'a removed figure is no longer linked');

console.log('Story-Verlinkung: gleiches Ergebnis wie bisher (200 Zufallsfälle), Zwischenspeicher folgt Figuren und Szene');
