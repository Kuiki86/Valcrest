"""Actual spellbook -> Liber Inventorum -> native research workshop -> #163 lab.
The saved research plan comes from the same real local Discovery startResearch
transaction as the node host contract. Only initial host assignment authority
and the read-only presentation adapter are fixtures; no fake solver or save.
"""
import json, os, subprocess, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[2]
bundle=root/'data/spellcraft-workshop-runtime.mjs'
source="""
import {fixture} from './integration/discovery/native-local-assignment.fixture.mjs';
const f=await fixture();
await f.local.execute('local-test',f.command);
await f.g.flush();
const stored=JSON.parse(await f.g.loadSave(2));
console.log(JSON.stringify({save:stored,key:f.g.lkey(2)}));
"""
# Build the original shared browser runtime, not a second implementation.
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=None
thread=None
try:
    seed=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=root))
    subprocess.check_call(['node',str(root/'integration/spellcraft/ports/build-workshop-browser.cjs'),str(bundle)],cwd=root)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    origin=f'http://127.0.0.1:{server.server_port}'
    with sync_playwright() as pw:
        for engine in os.environ.get('WORKSHOP_ENGINES','chromium').split(','):
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox']) if engine=='chromium' else pw.webkit.launch()
            context=browser.new_context(viewport={'width':390,'height':844},service_workers='block',has_touch=True,is_mobile=True)
            context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.add_init_script(script='''(()=>{const f='''+json.dumps(seed)+''';if(!sessionStorage.getItem('discovery-handoff-fixture')){localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('discovery-handoff-fixture','1');}})()''')
            page.goto(origin+'/index.html',wait_until='domcontentloaded')
            page.wait_for_function("typeof U!=='undefined'&&!U.loading&&!!U.slots?.[2]?.t")
            page.evaluate("()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='2';document.body.appendChild(b);b.click();b.remove();}")
            page.wait_for_function("U.screen==='game'&&S?.discovery?.records?.length===1&&!U.busy&&!U.play")
            # UI fixture only: project the actual saved assignment. The real
            # native entry gate and workshop own all navigation and mutations.
            before=page.evaluate("""()=>{
             window.discoveryLegacyCalls=0;
             window.ValcrestDiscoveryHost={enabled:true,researchMode:'native',
              readScreen:async()=>{const r=S.discovery.records[0],a=r.researchAssignment.assignment;return {runId:S.persist.run_id,saveRevision:S.persist.revision,hostReady:true,canCreate:false,schools:[],records:[{id:r.id,title:r.draft.title,intent:r.draft.intent,revision:r.revision,stage:r.stage,stageLabel:'Forschung',mentorNames:[],questions:[],actions:[],research:{planId:a.planId,tasks:a.tasks.map(t=>({...t,status:'available'}))}}]};},
              execute:async()=>{throw Error('NAVIGATION_MUST_NOT_EXECUTE');},
              newId:()=>{throw Error('NAVIGATION_MUST_NOT_ALLOCATE');},
              openResearch:async()=>{window.discoveryLegacyCalls++;throw Error('LEGACY_RESEARCH_FORBIDDEN');},
              completeResearch:async()=>{window.discoveryLegacyCalls++;throw Error('LEGACY_RESEARCH_FORBIDDEN');}};
             U.view='spells';render();
             if(!spellcraftResearchEntryAvailable())throw Error('NATIVE_GATE_FIXTURE:'+JSON.stringify({screen:U.screen,view:U.view,slot:U.slot,run:S.persist?.run_id,combat:!!S.combat,suspended:!!S.suspendedCombat,pending:!!S.persistPending,busy:!!U.busy,play:!!U.play,conflict:!!U.saveConflict,house:!!U.hausWahl,vision:!!S.rc11Narrative?.vision,workshop:vcWorkshopHere(),loc:S.loc,scene:S.scene,discoveryRun:S.discovery?.runId,stage:S.discovery?.records?.[0]?.stage,assignment:S.discovery?.records?.[0]?.researchAssignment?.schemaVersion}));
             return {revision:S.persist.revision,ledger:S.persist.ledger.length,minutes:S.day*1440+S.min,xp:S.hero.xp};
            }""")
            entry=page.get_by_role('button',name='Liber Inventorum',exact=True)
            entry.click()
            panel=page.locator('#vc-discovery-panel')
            panel.get_by_role('button',name='Studie · Forschung').click()
            expect(panel.get_by_role('button',name='Aufgabe öffnen',exact=True)).to_have_count(0)
            panel.get_by_role('button',name='Forschungswerkstatt öffnen',exact=True).click()
            workshop=page.locator('#vc-native-research-workshop')
            expect(workshop).to_be_visible()
            expect(panel).to_have_count(0)
            # Decision 57: free-study cards of the present mentor appear beside the
            # Discovery assignment; this test follows the assignment card only.
            assigned=workshop.locator('section.card').filter(has_not_text='Freies Studium')
            expect(assigned).to_have_count(1)
            expect(assigned.get_by_text('keine Materialien',exact=False)).to_be_visible()
            # Navigation did not charge, create a second modal, or launch a trial.
            nav=page.evaluate("()=>({revision:S.persist.revision,ledger:S.persist.ledger.length,minutes:S.day*1440+S.min,xp:S.hero.xp,legacy:window.discoveryLegacyCalls})")
            assert nav==dict(before,legacy=0),nav
            assigned.get_by_role('button',name='Aufgabe öffnen',exact=True).click()
            frame=page.frame_locator('#vc-native-research-workshop iframe')
            expect(frame.locator('#mode')).to_contain_text('gebundener Versuch')
            lab=page.frames[-1]
            lab.wait_for_function("typeof p!=='undefined'&&p.taskId==='ELE-001'")
            solution=lab.evaluate("()=>{const a=ResearchLab.solve(p)[0];return ResearchLab.fields(p).map(([k])=>String(a[k]))}")
            for i,value in enumerate(solution):
                frame.locator('#controls select').nth(i).select_option(value.lower() if value in ('true','false') else value)
            # The compact native workbench moved hints into a disclosure.
            # Exercise the user-visible route, preserving actual hint and XP assertions.
            help_panel=frame.locator('.vc-workbench-help')
            expect(help_panel.locator('summary')).to_be_visible()
            if help_panel.get_attribute('open') is None:
                help_panel.locator('summary').click()
            frame.get_by_role('button',name='I · Denkanstoß',exact=True).click()
            expected_hint=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).loadLessonContent().lessons['ELE-001'].hints[0]))",str(root/'integration/spellcraft/ports/arcane-reference-content.cjs')]))
            expect(frame.locator('#hints')).to_contain_text(expected_hint)
            frame.locator('#submit').click()
            expect(frame.locator('#notice')).to_have_text('Forschungsprüfung bestätigt.')
            result=page.evaluate("""async()=>{save();await flush();const p=JSON.parse(await loadSave(2));return {xp:p.spellcraft.workshop.research.awards['ELE-001'].xpHundredths,heroXp:p.hero.xp,minutes:p.day*1440+p.min,ledger:p.persist.ledger.length,slot:U.slot,legacy:window.discoveryLegacyCalls,personal:!!p.spellcraft.experimental,proposals:p.discovery.proposals.length};}""")
            assert result=={'xp':1100,'heroXp':before['xp'],'minutes':before['minutes']+30,'ledger':before['ledger']+3,'slot':2,'legacy':0,'personal':False,'proposals':0},result
            frame.get_by_role('button',name='Versuch schließen').click()
            # The completed assignment is no longer offered (free study may remain).
            expect(workshop.locator('section.card').filter(has_not_text='Freies Studium')).to_have_count(0)
            expect(workshop.locator('section.card').filter(has=page.get_by_role('heading',name=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).loadLessonContent().lessons['ELE-001'].name))",str(root/'integration/spellcraft/ports/arcane-reference-content.cjs')])),exact=True))).to_have_count(0)
            # Leave the workshop and test the explicit native-mode closed gate.
            page.evaluate("()=>{closeModal();S.scene={loc:S.loc,ort:'Straße'};U.view='spells';render();}")
            entry.click()
            panel.get_by_role('button',name='Studie · Forschung').click()
            expect(panel.get_by_role('button',name='Forschungswerkstatt öffnen',exact=True)).to_have_count(0)
            expect(panel.get_by_role('button',name='Aufgabe öffnen',exact=True)).to_have_count(0)
            expect(panel.get_by_text('Die originale Forschungswerkstatt ist am aktuellen Ort oder im Spielzustand nicht verfügbar.')).to_be_visible()
            assert page.evaluate('window.discoveryLegacyCalls')==0
            assert not errors,errors
            context.close();browser.close()
            print('PASS native Liber Inventorum handoff, original lab, help, XP, save and closed gate '+engine)
finally:
    if server: server.shutdown();server.server_close()
    if thread: thread.join()
    bundle.unlink(missing_ok=True)
