'use strict';
// Wie dm-abort-browser.cjs gegen den lokalen Host auf Port 8765 ausführen.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    for (const viewport of [{width:390,height:844}, {width:820,height:1180}]) {
      const page = await browser.newPage({viewport, serviceWorkers:'block'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route(url => url.hostname !== '127.0.0.1', route => route.abort());
      await page.goto('http://127.0.0.1:8765/index.html');
      const initial = await page.evaluate(async () => {
        tutOpen = () => {};
        const runTurn = dm;
        dm = () => {};
        newGame({name:'Test', gender:'w', origin:'gosse', mature:false, look:1,
          st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10}, skills:[]});
        dm = runTurn;
        closeModal();
        S.scene = {loc:S.loc, ort:'Lager', anw:[], lage:''};
        const inspect = async (text,data) => {
          dmSample = async () => ({j:{narration:'Die Untersuchung ist abgeschlossen.',options:[],...data}});
          await dm({kind:'free', text, say:text});
        };
        await inspect('Ich untersuche die rote Tür.',{tuerzustand:'verschlossen'});
        await inspect('Ich öffne den alten Schrank.',{truheninhalt:['Brief']});
        await inspect('Ich untersuche das alte Versteck.',{truheninhalt:[]});
        const before = S.inv.items.length;
        dmSample = async () => ({j:{narration:'In der roten Truhe liegen zwei Heiltränke.',
          options:[], truheninhalt:['2 × Heiltrank'], loot:[{type:'trank'}]}});
        const text = 'Ich öffne die rote Truhe.';
        await dm({kind:'free', text, say:text});
        return {before, after:S.inv.items.length, slot:U.slot || 1};
      });
      assert.equal(initial.after, initial.before, 'Keine zusätzliche Zufallsbeute beim Öffnen');
      const take = page.locator('[data-a="worldChestTake"]');
      await take.click({timeout:5000});
      await page.evaluate(() => flush());
      // flush kehrt sofort zurück, wenn ein anderer Speichervorgang läuft.
      await page.waitForFunction(() => !saving && !dirty);
      const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem(lkey(U.slot || 1))).inv.items.length);
      assert.equal(persisted, initial.before + 1, 'Entnahme vor dem Neuladen gespeichert');
      await page.reload();
      await page.locator('[data-a="continue"][data-n="'+initial.slot+'"]').first().click({timeout:5000});
      await page.waitForFunction(() => U.screen === 'game' && S.log.filter(e => e.who === 'dm').length > 2);
      await page.getByRole('button',{name:'Weiterlesen',exact:true}).click({timeout:12000});
      const saved = await page.evaluate(() => {
        return {items:S.inv.items.length, contents:dmWorldChestStock(dmWorldChestTarget({say:'Ich öffne die Truhe.'})).contents,
          door:dmWorldChestContext({say:'Ich untersuche die Tür.'}),
          cupboard:dmWorldChestContext({say:'Ich öffne den Schrank.'}),
          hiding:dmWorldChestContext({say:'Ich untersuche das Versteck.'}),
          prompt:dmWorldChestContext({say:'Ich öffne die Truhe.'})};
      });
      assert.match(saved.door,/bisher: verschlossen/);
      assert.match(saved.cupboard,/Brief/);
      assert.match(saved.hiding,/Bestand: \[\]/);
      assert.equal(saved.items, initial.before + 1);
      assert.deepEqual(saved.contents, ['1 × Heiltrank']);
      assert.match(saved.prompt,/1 × Heiltrank/);
      await take.click({timeout:5000});
      assert.equal(await take.count(),0);
      assert.equal(await page.evaluate(() => S.inv.items.length), initial.before + 2);
      assert.deepEqual(await page.evaluate(() => dmWorldChestStock(dmWorldChestTarget({say:"Ich öffne die Truhe."})).contents),[]);
      assert.deepEqual(errors,[]);
      console.log('Truhenzug und Neuladen bestanden', viewport);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
