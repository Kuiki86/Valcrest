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
      await page.evaluate(() => {
        tutOpen = () => {};
        dm = () => {};
        newGame({name:'Test', gender:'w', origin:'gosse', mature:false, look:1,
          st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10}, skills:[]});
        closeModal();
        S.loc = 'gosse';
        S.present = ['Gast'];
        S.talk = {n:'Gast'};
        S.comp = {n:'Begleitung'};
        S.npcs = {
          Gast:{role:'Gast',rel:0,notes:['TestnotizAlt'],knows:['TestwissenAlt']},
          Begleitung:{role:'Begleitung',rel:0,notes:['TestnotizReise'],knows:['gehört: Testbericht','erlebt: Testsichtung','erschlossen: Testschluss']},
        };
        dm = action => { window.travelPrompt = buildPrompt(action); };
        U.view='map';render();ValcrestCityMap.district('hafen');
      });
      await page.locator('.vk-area [data-a="go"][data-d="hafen"]').click({timeout:5000});
      const result = await page.evaluate(() => ({
        loc:S.loc, present:S.present, talk:S.talk, prompt:window.travelPrompt,
        witnesses:Array.from(npcKnowledgeWitnesses()),
      }));
      assert.equal(result.loc,'hafen');
      assert.deepEqual(result.present,[]);
      assert.equal(result.talk,null);
      assert.deepEqual(result.witnesses,['Begleitung']);
      assert.doesNotMatch(result.prompt,/TestnotizAlt|TestwissenAlt/);
      assert.match(result.prompt,/TestnotizReise/);
      assert.match(result.prompt,/gehört: Testbericht \/ erlebt: Testsichtung \/ erschlossen: Testschluss/);
      assert.deepEqual(errors,[]);
      console.log('Bezirkswechsel und Figurenwissen bestanden', viewport);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
