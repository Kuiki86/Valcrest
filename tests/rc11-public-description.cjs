'use strict';
// Spoilerschutz: geheime Synergien aus RC11-Effekttexten erscheinen nicht in Spieler-Beschreibungen.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const ctx={console};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8');
const m=basis.match(/function rc11PublicDescription\(d\)\{[\s\S]*?return p;\}/);
assert.ok(m,'rc11PublicDescription fehlt in 01-basis.js');
vm.runInContext(m[0]+';globalThis.PD=rc11PublicDescription;',ctx);
assert.ok(basis.includes('desc:rc11PublicDescription(d),pd:rc11PublicDescription(d)'),'Registrierung nutzt den Filter nicht');
assert.ok(!basis.includes('desc:d.effects'),'rohe Effekttexte noch registriert');
const R=ctx.VC_RC11;let n=0,changed=0;
for(const id of R.ids){const d=R.get(id),p=ctx.PD(d);n++;
 assert.ok(p&&p.length>10,id+': leere öffentliche Beschreibung');
 assert.ok(!/geheim/i.test(p),id+': Geheimnis sichtbar: '+p);
 if(p!==d.effects)changed++;}
assert.ok(!/C13|B03 Startschild|B02 angrenzend/.test(ctx.PD(R.get('IX-C18'))+ctx.PD(R.get('IX-D01'))+ctx.PD(R.get('IX-F01'))),'Synergie-Ziel sichtbar');
assert.match(ctx.PD(R.get('IX-F01')),/weiterer Treffer bei3 5% Angst/,'F01: öffentlicher Rest fehlt');
assert.match(ctx.PD(R.get('IX-F08')),/alternativer Axtwirbel/,'F08: öffentlicher Rest fehlt');
assert.equal(ctx.PD(R.get('IX-C28')),'+2 Untersuchung rätselhafter magischer Türen; vibriert an geeigneten Orten.');
// D07 bleibt zurückgestellt: kein Katalogeintrag, kein Bildpfad, keine Bilddatei.
assert.equal(R.get('IX-D07'),undefined,'D07 im Katalog');
assert.ok(!fs.readFileSync(path.join(root,'data/rc11-item-assets.js'),'utf8').includes('IX-D07'),'D07-Bildpfad noch vorhanden');
assert.ok(!fs.existsSync(path.join(root,'assets/items/rc11/item-ix-d07.webp')),'D07-Bild noch vorhanden');
console.log('rc11-public-description: '+n+' Beschreibungen geprüft, '+changed+' gefiltert, D07 entfernt');
