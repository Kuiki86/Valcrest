'use strict';
// Fehlerkatalog und „Wichtigste Regeln“ vorn im Prompt. Beispiele aus dem V4.0-Benchmark (09.12.2026).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const a=src.indexOf('/*TOP1*/'),b=src.indexOf('function buildPrompt(a){');
assert.ok(a>0&&b>a,'Block fehlt');
const store={};
const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))};
vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.api={dmTop,DM_TOP,dmFaultsCheck,dmFaultsRecord,dmFaultsRead,dmFaultHtml};',ctx);
const {dmTop,DM_TOP,dmFaultsCheck,dmFaultsRecord,dmFaultsRead,dmFaultHtml}=ctx.api;
const kinds=f=>JSON.stringify(f.map(x=>x.join(':')).sort());

// Regeln stehen direkt nach dem ersten Absatz (Rollenbeschreibung), Rest unverändert.
const p='Du bist der Dungeonmaster.\n\nHELD\nx\n\nANTWORTFORMAT (JSON)\n{"narration":"…","options":[],"spannung":1,"memory":"…"}';
const t=dmTop(p);
assert.ok(t.startsWith('Du bist der Dungeonmaster.\n\nWICHTIGSTE REGELN'));
assert.equal(t.replace(DM_TOP,''),p);
assert.match(DM_TOP,/„He, komm her“, ruft sie/);
assert.ok(DM_TOP.split('\n').length<=8,'kurz halten');

// Benchmark-Antwort mit Fehlern: übersetzter Feldname und Rede ohne Anführungszeichen.
const bad={narration:'Fips winkt dir zu.\n\nHe, Benchmark, gut dass ich dich treffe, flüstert er leise, Rika sucht dich.',options:[{text:'Ich gehe zu Rika.',check:null}],tension:1,memory:'x'};
assert.equal(kinds(dmFaultsCheck(bad,p)),JSON.stringify(['field:tension','quote:']));
// Saubere Antwort: keine Einträge.
const good={narration:'„Na, suchst du schon nach Beute?“, ruft eine Stimme.',options:[],spannung:1,memory:'x'};
assert.equal(dmFaultsCheck(good,p).length,0);
// Indirekte Rede ist kein Fehler (Benchmark gosse-work).
assert.equal(dmFaultsCheck({narration:'Er flüstert etwas von seltsamen Lichtern in den Kanälen.',options:[]},p).length,0);
// Gerade Anführungszeichen und fehlende Erzählung.
assert.equal(kinds(dmFaultsCheck({narration:'Sie sagt "Hallo".',options:[]},p)),JSON.stringify(['straight:']));
assert.equal(kinds(dmFaultsCheck({options:[]},p)),JSON.stringify(['narr:']));
// Felder, die nur in Erläuterungen ohne Anführungszeichen stehen (z. B. haupt: true), sind bekannt.
assert.equal(dmFaultsCheck({narration:'„Ja“, sagt er.',haupt:true},p+'\nhaupt: true, wenn …').length,0);

// Ungefragter Szenensprung (Fall vom 10.12.: Probe in der Bibliothek misslingt, DM erzählt die Übungsarena).
assert.match(DM_TOP,/Nie ungefragt in eine andere Szene/);
assert.match(DM_TOP,/zuerst eine Folge in der Welt, dann greift eine Figur ein, dann mehr Information; nie hart verbieten/);
assert.match(DM_TOP,/Fassung T3/);
const lib='Am Tresen blickt die Bibliothekarin von ihrem Buch auf.';
const arena={narration:'Der feine, weiße Sand knirscht, während du den Rand der Übungsarena betrittst.',options:[]};
assert.equal(kinds(dmFaultsCheck(arena,p,{scene:'Übungsarena',act:'Ich frage die Bibliothekarin nach einem Buch über Runenmechanik.',prev:lib})),JSON.stringify(['sprung:Übungsarena']));
// Spieler geht selbst hin oder ist schon dort: kein Fehler.
assert.equal(dmFaultsCheck(arena,p,{scene:'Übungsarena',act:'Ich gehe zur Übungsarena.',prev:lib}).length,0);
assert.equal(dmFaultsCheck(arena,p,{scene:'Übungsarena',act:'Ich ziehe einen Schutzkreis.',prev:'Du stehst in der Übungsarena.'}).length,0);
assert.equal(dmFaultsCheck(arena,p,{}).length,0);

// Floskeln werden gezählt, nicht verändert; normale Sätze lösen nichts aus.
const fl={narration:'Ein Schauer läuft dir über den Rücken, und die Luft knistert. „Na gut“, sagt sie mit einer Mischung aus Spott und Neugier.',options:[]};
assert.equal(kinds(dmFaultsCheck(fl,p)),JSON.stringify(['floskel:Luft knistert','floskel:Mischung aus','floskel:Schauer über den Rücken'].sort()));
assert.equal(dmFaultsCheck({narration:'Die Bibliothekarin legt das Buch zurück. „Morgen wieder“, sagt sie und löscht die Lampe.',options:[]},p).length,0);

// Zählen, begrenzen, anzeigen – ohne Erzähltext zu speichern.
for(let i=0;i<45;i++)dmFaultsRecord(bad,p,{model:'gemini-3.5-flash-lite'});
const o=dmFaultsRead();
assert.equal(o.counts['field:tension'],45);assert.equal(o.counts['quote'],45);
assert.equal(o.recent.length,40);
assert.ok(!store['valcrest.dmFaults'].includes('Benchmark, gut dass'),'kein Erzähltext im Speicher');
const html=dmFaultHtml();
assert.match(html,/Unbekanntes Feld „tension“: 45×/);assert.match(html,/Rede ohne „…“: 45×/);
assert.match(html,/data-a="dmxFaultsClear"/);
delete store['valcrest.dmFaults'];
assert.match(dmFaultHtml(),/Noch keine Regelbrüche/);

// Einbindung: Aufzeichnung nach erfolgreichem Parsen, Regeln im Prompt-Aufbau.
assert.ok(src.includes('function buildPrompt0(a){return dmLangBlock(dmTop(buildPromptCore(a)))}'));
assert.ok(src.includes("if(j&&typeof j.narration==='string'){try{const ff=dmFaultsRecord(j,pr,"));
console.log('dm-fehlerkatalog: Regeln vorn, Erkennung, Zählung und Anzeige bestanden');
