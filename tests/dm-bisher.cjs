'use strict';
// Langzeitgedächtnis „Bisher geschah“: Verdichtung im selben DM-Zug, keine erfundenen Fakten, keine Zusatzaufrufe.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const start=src.indexOf('/*BISHER*/'),end=src.indexOf('const sleepMs=');
assert.ok(start>0&&end>start,'Bisher-Block fehlt');
const ctx={S:null};vm.createContext(ctx);
vm.runInContext(src.slice(start,end)+';globalThis.api={bisherPending,bisherBlock,bisherApply,BISHER};',ctx);
const {bisherBlock,bisherApply,BISHER}=ctx.api;
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const mem=n=>Array.from({length:n},(_,i)=>'Tag '+(i+1)+': '+(i%2?'Der Hehler Nix bekam Hilfe vom Helden.':'Brisa verlangt eine Rückzahlung, der Held versprach sie.')+' ('+(i+1)+')');
const summary='Der Held half dem Hehler Nix und versprach Brisa eine Rückzahlung.';

// Kurzer Verlauf: Prompt bleibt unverändert.
ctx.S={memory:mem(17)};
assert.equal(bisherBlock(),'');
assert.equal(bisherApply({bisher:summary}),false);
same(ctx.S.memory,mem(17));

// Ab 18 Einträgen: die älteren (alle außer den letzten 10) werden zum Verdichten angeboten.
ctx.S={memory:mem(20)};
let b=bisherBlock();
assert.match(b,/^ZUM VERDICHTEN \(ältere Ereignisse\)\n/);
assert.ok(b.includes('- Tag 10: ')&&!b.includes('Tag 11:'),'nur ältere Einträge');
assert.match(b,/NUR diese älteren Ereignisse/);
assert.match(b,/Nichts hinzufügen/);
assert.ok(b.endsWith('\n\n'),'eigener Block vor BISHERIGE EREIGNISSE');

// Zu kurze oder fehlende Zusammenfassung ändert nichts.
assert.equal(bisherApply({bisher:'kurz'}),false);
assert.equal(ctx.S.memory.length,20);
bisherBlock();assert.equal(bisherApply({}),false);
assert.equal(ctx.S.memory.length,20);

// Gültige Zusammenfassung ersetzt genau die angebotenen Einträge.
bisherBlock();
assert.equal(bisherApply({bisher:'  '+summary+'\n'}),true);
same(ctx.S.bisher,[summary]);
same(ctx.S.memory,mem(20).slice(10));
b=bisherBlock();
assert.match(b,/^BISHER GESCHAH \(verdichtete frühere Ereignisse, feststehend\)\n- Der Held half/);
assert.ok(!b.includes('ZUM VERDICHTEN'));

// Eine Antwort ohne vorherige Anfrage wird nicht übernommen.
assert.equal(bisherApply({bisher:summary}),false);
assert.equal(ctx.S.bisher.length,1);

// Hat sich der Anfang des Verlaufs inzwischen verändert, wird nichts gelöscht.
ctx.S={memory:mem(20)};bisherBlock();ctx.S.memory.shift();
assert.equal(bisherApply({bisher:summary}),false);
assert.equal(ctx.S.memory.length,19);
assert.equal(ctx.S.bisher,undefined);

// Länge und Anzahl sind begrenzt.
ctx.S={memory:mem(20),bisher:Array.from({length:BISHER.max},(_,i)=>'Alt '+i+' – frühere Zusammenfassung.')};
bisherBlock();
assert.equal(bisherApply({bisher:(summary+' ').repeat(15)}),true);
assert.equal(ctx.S.bisher.length,BISHER.max);
assert.equal(ctx.S.bisher.at(-1).length,BISHER.len);
assert.equal(ctx.S.bisher[0],'Alt 1 – frühere Zusammenfassung.');


// Erfundene Zusammenfassungen (echter Benchmark-Fall) werden abgelehnt, treue übernommen.
const bote=Array.from({length:20},(_,i)=>'Erinnerung '+i+': Der Bote kennt einen Zugang zur alten Zisterne.');
ctx.S={memory:bote.slice()};bisherBlock();
assert.equal(bisherApply({bisher:'Der Held Benchmark lebt als Gossenkind in der Gosse von Valcrest und gehört zu den Kupferratten. Er bereitet sich auf das harte Leben und kommende Mutproben vor.'}),false);
assert.equal(ctx.S.memory.length,20);
bisherBlock();
assert.equal(bisherApply({bisher:'Der Bote kennt einen Zugang zur alten Zisterne.'}),true);
assert.equal(ctx.S.memory.length,10);

// Freie, aber treue Umformulierung bleibt erlaubt (Beugung, ge-Präfix).
const fips=Array.from({length:18},(_,i)=>'Tag '+i+': Du wurdest von Fips vor neugierigen Eisenzähnen gewarnt.');
ctx.S={memory:fips.slice()};bisherBlock();
assert.equal(bisherApply({bisher:'Fips warnte den Helden mehrfach vor den neugierigen Eisenzähnen.'}),true);

// Einbindung: Block steht direkt vor BISHERIGE EREIGNISSE, Übernahme vor dem neuen Erinnerungssatz.
assert.ok(src.includes('\n${bisherBlock()}BISHERIGE EREIGNISSE\n'));
const apply=src.indexOf('try{bisherApply(j)}catch(_){}'),push=src.indexOf('if(j.memory)S.memory.push(');
assert.ok(apply>0&&push>apply);

// V2.2 lässt den neuen Block unangetastet und packt den Ereignisblock weiterhin.
const {compose}=require(path.join(__dirname,'..','data','dm-v22-prompt.js'));
ctx.S={memory:mem(20),bisher:[summary]};
const block=bisherBlock();
const dup=Array.from({length:10},()=>'- Tag 3: Es regnet den ganzen Tag über dem Hafenviertel.').join('\n');
const raw='HELD\nX\n\n'+block+'BISHERIGE EREIGNISSE\n'+dup+'\n\nAKTUELL\nY';
const out=compose(raw,{},true);
assert.equal(out.optimized,true);
assert.ok(out.prompt.includes(block),'Bisher-Block bleibt wörtlich erhalten');
assert.ok(out.prompt.length<raw.length,'Ereignisblock wird weiter verdichtet');
console.log('dm-bisher: Verdichtung, Schutz vor Datenverlust, Grenzen und Einbindung bestanden');
