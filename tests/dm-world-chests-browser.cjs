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
      await page.reload();
      await page.locator('[data-a="continue"][data-n="'+initial.slot+'"]').first().click({timeout:5000});
      const saved = await page.evaluate(() => {
        return {items:S.inv.items.length, contents:S.worldChests[0].contents,
          prompt:dmWorldChestContext({say:'Ich öffne die Truhe.'})};
      });
      assert.equal(saved.items, initial.before + 1);
      assert.deepEqual(saved.contents, ['1 × Heiltrank']);
      assert.match(saved.prompt,/1 × Heiltrank/);
      await take.click({timeout:5000});
      assert.equal(await take.count(),0);
      assert.equal(await page.evaluate(() => S.inv.items.length), initial.before + 2);
      assert.deepEqual(await page.evaluate(() => S.worldChests[0].contents),[]);
      assert.deepEqual(errors,[]);
      console.log('Truhenzug und Neuladen bestanden', viewport);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
