"""Decision 57 part 2, player path in the real game: an ordinary save without
Discovery data, Magister Hale present at a workshop, one known executable
spell (Waechterrune, 002). Spellbook -> Liber Inventorum (installed by the
deployed research runtime) -> new discovery -> answers from known building
blocks -> classify -> start research -> original workshop shows the assigned
lesson -> reload keeps the record. Only the save scene is a fixture.
Requires ARCANE_RESEARCH_SHA. WORKSHOP_ENGINES as in the other contracts."""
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
const g=require(process.argv[1]).load(['newGame','persistInit','lkey','SUBJ','CORES']);
g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
g.persistInit();const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;
s.present=[g.SUBJ.bann[1]];g.U().slot=1;s.spellcraft={revision:0,progress:{coreMastery:{'002':1}}};
s.hero.mats.tinte=4;
if(s.discovery!==undefined)throw Error('FIXTURE_HAS_DISCOVERY');
s.log.push({who:'dm',text:'Magister Hale erwartet dich in der Werkstatt.'});
const L=require(process.argv[2]).loadLessonContent().lessons;
console.log(JSON.stringify({save:s,key:g.lkey(1),lesson:L['ARC-011'].name,known:['Wächterrune',...s.hero.cores.map(c=>g.CORES[c].n)]}));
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
        page=context.new_page();errors=[]
        # WebKit reports the PWA update probe (index.html?vc_update=…) that a reload
        # cancels as a page error; it is unrelated to the game under test.
        page.on('pageerror',lambda e:None if 'vc_update=' in str(e) and 'access control checks' in str(e) else errors.append(str(e)))
        page.add_init_script(script='''(()=>{const f='''+json.dumps(fixture)+''';if(!sessionStorage.getItem('disc-fixture')){localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('disc-fixture','1');}})()''')
        def continue_slot():
            page.wait_for_function("typeof render==='function'&&typeof S!=='undefined'")
            page.evaluate("()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='1';document.body.appendChild(b);b.click();b.remove();}")
            page.wait_for_function("U.screen==='game'&&!U.busy")
        page.goto(origin+'/index.html',wait_until='domcontentloaded');continue_slot()
        page.evaluate("()=>{U.view='spells';render();}")
        entry=page.get_by_role('button',name='Liber Inventorum',exact=True)
        expect(entry).to_have_count(1)
        entry.click()
        panel=page.locator('#vc-discovery-panel')
        panel.get_by_text('Neue Entdeckung',exact=True).click()
        panel.get_by_label('Name').fill('Runensiegel')
        panel.get_by_label('Wirkungsidee').fill('Eine Rune, die einen Durchgang versiegelt.')
        panel.get_by_label('Hauptschule').select_option(label='Runenmagie')
        # Only schools of met or present mentors are offered (no spoiler).
        assert sorted(panel.get_by_label('Hauptschule').locator('option').all_inner_texts())==sorted(['Noch offen','Runenmagie','Verwandlung'])
        panel.get_by_role('button',name='Entwurf anlegen').click()
        expect(panel.get_by_role('heading',name='Runensiegel',exact=True)).to_be_visible()
        assert page.evaluate("()=>S.discovery.records[0].stage")=='candidate'
        pairs=0
        for _ in range(8):
            confirm=panel.get_by_role('button',name='Antwort bestätigen')
            if confirm.count()==0: break
            before=page.evaluate("()=>S.persist.revision")
            # Core pairs are chosen core by core (decision 92); every offered core is known.
            first=panel.get_by_label('Erster Kern')
            if first.count():
                cores=first.locator('option').all_inner_texts()
                assert len(cores)>1 and all(n in fixture['known'] for n in cores),cores
                for n in cores:
                    first.select_option(label=n)
                    assert sorted(panel.get_by_label('Zweiter Kern').locator('option').all_inner_texts())==sorted(x for x in cores if x!=n)
                pairs+=1
            answer=panel.get_by_label('Antwort')
            labels=answer.first.locator('option').all_inner_texts() if answer.count() else []
            import re
            assert all(n in fixture['known'] for x in labels for n in re.findall('„([^“]+)“',x)),labels
            confirm.first.click()
            page.wait_for_function(f"S.persist.revision>{before}")
            expect(panel.get_by_role('status')).to_have_text('Aktueller Spielstand geladen.')
        draft=page.evaluate("()=>S.discovery.records[0].draft")
        assert pairs==1,'the core pair was asked'
        assert draft['primarySchoolId']=='runen' and draft['profile']['operations'],draft
        panel.get_by_role('button',name='Einordnen').click()
        page.wait_for_function("S.discovery.records[0].stage==='classified'")
        panel.get_by_role('button',name='Forschung beginnen').click()
        page.wait_for_function("S.discovery.records[0].stage==='researching'")
        expect(panel.get_by_text('ARC-011',exact=False)).to_be_visible()
        panel.get_by_role('button',name='Forschungswerkstatt öffnen').click()
        cards=page.locator('#vc-native-research-workshop section.card')
        card=cards.filter(has=page.get_by_role('heading',name=fixture['lesson'],exact=True))
        expect(card).to_have_count(1)
        expect(card).not_to_contain_text('Freies Studium')
        saved=page.evaluate("async()=>{save();await flush();const p=JSON.parse(await loadSave(1));return {stage:p.discovery.records[0].stage,task:p.discovery.records[0].researchAssignment.assignment.tasks[0].taskId,experimental:p.spellcraft.experimental===undefined}}")
        assert saved=={'stage':'researching','task':'ARC-011','experimental':True},saved
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>S.discovery.records[0].stage==='researching'")
        assert not errors,errors
        context.close();browser.close()
        print('PASS Discovery in game: Liber Inventorum, create, known building blocks, classify, research assignment, original workshop, reload ('+engine+')')
finally:
    server.shutdown()
    bundle.unlink(missing_ok=True)
