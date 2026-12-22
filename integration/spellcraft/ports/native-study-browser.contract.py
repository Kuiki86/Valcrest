"""Decision 57 (variant B), player path in the real game: an ordinary save with
no Discovery data, a lesson mentor present at a workshop, spellbook ->
Forschungswerkstatt -> free-study card -> original #163 laboratory -> native
completion -> next lesson offered -> reload. Only the save scene is a fixture.
Requires ARCANE_RESEARCH_SHA (research runtime). WORKSHOP_ENGINES as in the
other workshop browser contract."""
import json, os, subprocess, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ports=Path(__file__).resolve().parent
host=Path(sys.argv[1]).resolve()
assert os.environ.get('ARCANE_RESEARCH_SHA'),'ARCANE_RESEARCH_SHA required'
bundle=host/'data/spellcraft-workshop-runtime.mjs'
subprocess.check_call(['node',str(ports/'build-workshop-browser.cjs'),str(bundle)])
source=r"""
const g=require(process.argv[1]).load(['newGame','persistInit','lkey','SUBJ']);
g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
g.persistInit();const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;
s.present=[g.SUBJ.bann[1]];g.U().slot=1;
if(s.discovery!==undefined)throw Error('FIXTURE_HAS_DISCOVERY');
s.log.push({who:'dm',text:'Magister Hale erwartet dich in der Werkstatt.'});
const L=require(process.argv[2]).loadLessonContent().lessons;
console.log(JSON.stringify({save:s,key:g.lkey(1),name:L['ARC-001'].name,next:L['ARC-002'].name}));
"""
fixture=json.loads(subprocess.check_output(['node','-e',source,str(host/'tests/helpers/host.cjs'),str(ports/'arcane-reference-content.cjs')]))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(host)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
      for engine in os.environ.get('WORKSHOP_ENGINES','chromium').split(','):
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox']) if engine=='chromium' else pw.webkit.launch()
        context=browser.new_context(viewport={'width':390,'height':844},service_workers='block',has_touch=True,is_mobile=True)
        context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        page=context.new_page()
        page.add_init_script(script='''(()=>{const f='''+json.dumps(fixture)+''';if(!sessionStorage.getItem('study-fixture')){localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('study-fixture','1');}})()''')
        def continue_slot():
            page.wait_for_function("typeof render==='function'&&typeof S!=='undefined'")
            page.evaluate("()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='1';document.body.appendChild(b);b.click();b.remove();}")
            page.wait_for_function("U.screen==='game'&&!U.busy")
        page.goto(origin+'/index.html',wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>S.discovery===undefined"),'save must not contain Discovery'
        page.evaluate("()=>{U.view='spells';render();}")
        page.locator('[data-a="spellcraftResearchOpen"]').click()
        if page.evaluate("()=>typeof spellcraftNexusHere==='function'&&spellcraftNexusHere()"):
            nexus=page.locator('#vc-native-nexus');expect(nexus).to_be_visible()
            page.evaluate("()=>{const original=crypto.getRandomValues.bind(crypto);window.__restoreStudyRng=()=>{crypto.getRandomValues=original;delete window.__restoreStudyRng};crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=95;return a}return original(a)}}")
            try:
                nexus.get_by_role('button',name='Nexus befragen',exact=True).click()
                nexus.get_by_role('button',name='Heute nichts',exact=True).click()
            finally: page.evaluate("()=>window.__restoreStudyRng?.()")
            nexus.get_by_role('button',name='Schließen',exact=True).click()
            page.locator('[data-a="spellcraftResearchOpen"]').click()
        cards=page.locator('#vc-native-research-workshop section.card')
        card=cards.filter(has=page.get_by_role('heading',name=fixture['name'],exact=True))
        expect(card).to_have_count(1);expect(card).to_contain_text('Freies Studium')
        # Order: the next Arcana lesson is not offered before the first one is solved.
        expect(cards.filter(has=page.get_by_role('heading',name=fixture['next'],exact=True))).to_have_count(0)
        card.get_by_role('button',name='Aufgabe öffnen').click()
        frame=page.frame_locator('#vc-native-research-workshop iframe')
        expect(frame.locator('#mode')).to_contain_text('gebundener Versuch')
        lab=page.frames[-1];lab.wait_for_function("typeof p!=='undefined'&&p.taskId==='ARC-001'")
        seed=page.evaluate("()=>Object.values(S.spellcraft.workshop.attempts).find(x=>x.taskId==='ARC-001').seed")
        assert lab.evaluate("()=>p.seed")==seed
        keys=page.evaluate("()=>Object.values(S.spellcraft.workshop.attempts).find(x=>x.taskId==='ARC-001').structured.controls.map(c=>c.key)")
        solution=lab.evaluate("keys=>{const a=ArcanaModel.solve(p)[0];return keys.map(k=>String(a[k]))}",keys)
        for i,value in enumerate(solution):
            frame.locator('#controls select').nth(i).select_option(value)
        frame.locator('#submit').click()
        expect(frame.locator('#notice')).to_have_text('Forschungsprüfung bestätigt.')
        frame.get_by_role('button',name='Versuch schließen').click()
        expect(cards.filter(has=page.get_by_role('heading',name=fixture['name'],exact=True))).to_have_count(0)
        done=page.evaluate("async()=>{save();await flush();const p=JSON.parse(await loadSave(1));return {xp:p.spellcraft.workshop.research.awards['ARC-001']?.xpHundredths,discovery:p.discovery===undefined,hero:p.hero.xp===S.hero.xp}}")
        assert done['xp'] and done['xp']>0 and done['discovery'] and done['hero'],done
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>S.spellcraft.workshop.research.awards['ARC-001'].xpHundredths>0&&S.discovery===undefined")
        context.close();browser.close()
        print('PASS free study in game without Discovery: spellbook entry, study card, order, original lab, native completion, reload ('+engine+')')
finally:
    server.shutdown()
    bundle.unlink(missing_ok=True)
