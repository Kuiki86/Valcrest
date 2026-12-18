"""Real native app + generated local workshop service, original slot 2.
Only the initial host-approved plan and scene are test fixtures. No fake solver,
cost rules, time writer, ledger, storage or help persistence."""
import json, os, subprocess, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ports=Path(__file__).resolve().parent
host=Path(sys.argv[1]).resolve()
bundle=host/'data/spellcraft-workshop-runtime.mjs'
subprocess.check_call(['node',str(ports/'build-workshop-browser.cjs'),str(bundle)])
source=r"""
const g=require(process.argv[1]).load(['newGame','persistInit','lkey','SUBJ','tx','persistValid','save']);
const c=require(process.argv[2]),d=require(process.argv[3]),rs=require(process.argv[4]);
g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
g.persistInit();const s=g.S();s.combat=null;s.spellcraft={revision:0};s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;
const taskId='ELE-006',trial='nodeRead',schoolId='hex',runId=s.persist.run_id,stamp={ownerId:'hero',discoveryId:'trial',discoveryRevision:3,catalogRevision:c.revision};
const mentorId=c.snapshot().schools.find(x=>x.id===schoolId).mentorIds[0];
s.present=[g.SUBJ.elementar[1]];

const state={schemaVersion:1,ownerId:'hero',id:'trial',revision:3,catalogRevision:c.revision,stage:'classified',draft:{kind:'core',title:'Test',intent:'Testidee',primarySchoolId:schoolId,schoolKind:'magic'}};
s.discovery={schemaVersion:1,ownerId:'hero',runId,records:[state],receipts:[],proposals:[]};
g.U().slot=2;
const discovery={...require(process.argv[6]+'/research-bridge.mjs'),...require(process.argv[6]+'/research-launch.mjs'),...require(process.argv[6]+'/research-completion.mjs'),...require(process.argv[6]+'/registry.mjs'),...require(process.argv[6]+'/save-adapter.mjs')};
const research=process.env.ARCANE_RESEARCH_SHA?(()=>{const path=require('node:path'),arc=path.resolve(process.argv[2],'../../../arcane-research/core'),P=path.dirname(process.argv[2]);
 const models=[require(arc+'/arcana/model'),require(arc+'/mechanica/model'),require(arc+'/labs/core')];for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(arc+'/labs/'+n);
 const practical=['practical-arcana-applications','practical-arcana-masters','practical-thermal','practical-transmutation','practical-master-connection','practical-reconstruction','practical-rune-bench','practical-optics','practical-optics-chamber','practical-hextech'].map(n=>require(P+'/'+n)).flat();
 const L=require(process.argv[7]).loadLessonContent().lessons,lessons=id=>L[id];
 const structuredTrials=require(P+'/arcane-structured-research').createStructuredResearch({sourceCommit:process.env.ARCANE_RESEARCH_SHA,design:d.designSnapshot(),catalogRevision:c.revision,models,practical,teachingPractical:require(P+'/practical-research-policy').teachingIds,lessons});
 return {structuredTrials,structuredRules:require(P+'/research-rules').createStructuredSimulationRules(structuredTrials.virtualTaskIds()),lessons};})():{};
const api=require(process.argv[5]).createNativeReferenceWorkshop({enabled:true,game:g,discovery,openIsolated:()=>{throw Error('fixture must not launch');},randomSeed:()=>9,lessonContent:require(process.argv[7]).loadReferenceContent(),...research});
const installation=api.installation(),catalogue=api.catalog();
const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:catalogue.revision,complete:true,tasks:[{assignmentId:'A1',taskId,mentorId,learningGoal:taskId+'-goal',effectId:'hexblitz',required:true,purpose:'principle',researchRevision:8},...(process.env.ARCANE_RESEARCH_SHA?[{assignmentId:'A2',taskId:'ELE-001',mentorId,learningGoal:'ELE-001-goal',effectId:null,required:true,purpose:'principle',researchRevision:1}]:[])]};
const context={verified:true,ownerId:'hero',runId,epoch:0,saveRevision:s.persist.revision,catalogRevision:c.revision};
const access={...stamp,verified:true,researchCatalogRevision:catalogue.revision,visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],visibleTaskIds:[taskId,...(process.env.ARCANE_RESEARCH_SHA?['ELE-001']:[])],availableTaskIds:[taskId,...(process.env.ARCANE_RESEARCH_SHA?['ELE-001']:[])]};
const plan=discovery.bindResearchAssignment({state,registry:discovery.createRegistry(c.snapshot()),assignment,catalog:catalogue,access,context});
const tx=g.tx('initial-approved-plan',{kind:'test-approved-plan'},()=>{state.stage='researching';state.researchAssignment=plan;return true;},{rev:s.persist.revision});
if(tx.status!=='ok')throw Error('FIXTURE_PLAN_TX');
s.log.push({who:'dm',text:'Die Magistra erwartet dich in der Werkstatt.'});
console.log(JSON.stringify({save:s,key:g.lkey(2),installation,assignment,catalogueRevision:catalogue.revision}));
"""
fixture=json.loads(subprocess.check_output(['node','-e',source,str(host/'tests/helpers/host.cjs'),str(ports/'catalog.js'),str(ports/'research-index.js'),str(ports/'research-source.js'),str(ports/'native-workshop-host.js'),str(host/'integration/discovery'),str(ports/'arcane-reference-content.cjs')]))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(host)))
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
origin=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
      # WORKSHOP_ENGINES=chromium,webkit adds the iPad-class WebKit run (CI).
      for engine in os.environ.get('WORKSHOP_ENGINES','chromium').split(','):
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox']) if engine=='chromium' else pw.webkit.launch()
        context=browser.new_context(viewport={'width':390,'height':844},service_workers='block',has_touch=True,is_mobile=True)
        context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        page=context.new_page()
        page.add_init_script(script='''(()=>{const f='''+json.dumps(fixture)+''';if(!sessionStorage.getItem('workshop-fixture')){localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('workshop-fixture','1');}})()''')
        def continue_slot():
            page.wait_for_function("typeof U!=='undefined'&&!U.loading&&!!U.slots?.[2]?.t")
            page.evaluate("()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='2';document.body.appendChild(b);b.click();b.remove();}")
            page.wait_for_function("U.screen==='game'&&S?.discovery?.records?.length===1")
        def install():
            page.evaluate("""async f=>{
             const bundle=await import('/data/spellcraft-workshop-runtime.mjs');
             if(typeof bundle.createNativeResearchWorkshop!=='function'&&bundle.projectCatalog(f.installation).revision!==f.catalogueRevision)throw Error('CATALOGUE_PARITY');
             if((await spellcraftInstallWorkshopHost({})).enabled)throw Error('IMPLICIT_ACTIVATION');
             const api=await spellcraftInstallWorkshopHost({enabled:true,mode:typeof bundle.createNativeResearchWorkshop==='function'?'native-research':'native-reference'});
             if(api.catalog().revision!==f.catalogueRevision||JSON.stringify(api.installation())!==JSON.stringify(f.installation))throw Error('NATIVE_INSTALLATION_PARITY');
             window.workshop=Object.freeze({call:(method,extra)=>api[method]({expectedRunId:S.persist.run_id,expectedSaveRevision:S.persist.revision,...extra})});
            }""",fixture)
        page.goto(origin+'/index.html',wait_until='domcontentloaded');continue_slot();install()
        first=page.evaluate("""async()=>{const before=S.day*1440+S.min;
         const launch=await workshop.call('openResearch',{requestId:'launch1',discoveryId:'trial',planId:'P1',assignmentId:'A1'});
         const minutes=S.day*1440+S.min-before;
         const hint=await workshop.call('helpResearch',{requestId:'help1',attemptId:launch.attemptId,level:1});
         save();await flush();
         return {attemptId:launch.attemptId,minutes,help:hint.helpLevel,hint:hint.dialogue.text,ledger:S.persist.ledger.length};}""")
        assert first['minutes']==45 and first['help']==1 and first['ledger']==3,first
        expected_hint=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).loadReferenceContent().rows['ELE-006'].hints[0]))",str(ports/'arcane-reference-content.cjs')]))
        assert first['hint']==expected_hint,first
        page.reload(wait_until='domcontentloaded');continue_slot();install()
        page.evaluate("""async first=>{
         const launch=await workshop.call('openResearch',{requestId:'resume1',discoveryId:'trial',planId:'P1',assignmentId:'A1'});
         if(launch.attemptId!==first.attemptId||launch.helpLevel!==1||S.persist.ledger.length!==3)throw Error('RELOAD');
         window.nativeAnswer=launch.prompt.all-launch.prompt.lamp;
         U.view='spells';render();
        }""",first)
        page.locator('[data-a="spellcraftResearchOpen"]').click()
        from playwright.sync_api import expect
        expect(page.get_by_role('button',name='Versuch fortsetzen')).to_be_visible()
        page.get_by_role('button',name='Versuch fortsetzen').click()
        # The three scalar trials now use the same original hosted laboratory
        # as the structured lessons when the pinned Research runtime is enabled.
        if os.environ.get('ARCANE_RESEARCH_SHA'):
            frame=page.frame_locator('#vc-native-research-workshop iframe')
            expect(frame.locator('body')).to_have_attribute('data-hosted-scalar','nodeRead')
            expect(frame.locator('#mode')).to_contain_text('gebundener Versuch')
            frame.locator('.vc-workbench-help summary').click()
            frame.get_by_role('button',name='II · Erkenntnis').click()
            expect(frame.get_by_role('button',name='III · Lösungsweg')).to_be_enabled()
            frame.locator('#controls select').select_option(str(page.evaluate('window.nativeAnswer')))
            frame.locator('#submit').click()
            expect(frame.locator('#notice')).to_have_text('Forschungsprüfung bestätigt.')
        else:
            section=page.locator('[data-spellcraft-trial]')
            section.get_by_role('button',name='II · Erkenntnis').click()
            expect(section.get_by_role('button',name='III · Lösungsweg')).to_be_enabled()
            section.get_by_role('spinbutton').fill(str(page.evaluate('window.nativeAnswer')))
            section.get_by_role('button',name='Prüfen').click()
            expect(section.get_by_role('status')).to_have_text('Aufgabe abgeschlossen.')
        result=page.evaluate("""async()=>{save();await flush();const p=JSON.parse(await loadSave(2));return {success:p.spellcraft.workshop.research.awards['ELE-006']!==undefined,xp:p.spellcraft.workshop.research.awards['ELE-006'].xpHundredths,ledger:p.persist.ledger.length,slot:U.slot};}""")
        assert result=={'success':True,'xp':2100,'ledger':5,'slot':2},result
        if os.environ.get('ARCANE_RESEARCH_SHA'):
            frame.get_by_role('button',name='Versuch schließen').click()
        else:
            section.get_by_role('button',name='Schließen').click()
        if os.environ.get('ARCANE_RESEARCH_SHA'):
            # Original #163 laboratory bound to the saved attempt (virtual model ELE-001).
            # The Discovery assignment card, distinct from free-study cards (decision 57).
            name=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).loadLessonContent().lessons['ELE-001'].name))",str(ports/'arcane-reference-content.cjs')]))
            cards=page.locator('#vc-native-research-workshop section.card')
            expect(cards.filter(has_text='Freies Studium').first).to_be_visible()
            card=cards.filter(has=page.get_by_role('heading',name=name,exact=True))
            expect(card).to_have_count(1)
            expect(card).not_to_contain_text('Freies Studium')
            expect(card).to_contain_text('keine Materialien')
            card.get_by_role('button',name='Aufgabe öffnen').click()
            frame=page.frame_locator('#vc-native-research-workshop iframe')
            expect(frame.locator('#mode')).to_contain_text('gebundener Versuch')
            lab=page.frames[-1]
            lab.wait_for_function("typeof p!=='undefined'&&p.taskId==='ELE-001'")
            attempt=page.evaluate("()=>{const t=Object.values(S.spellcraft.workshop.attempts).find(x=>x.taskId==='ELE-001');return {seed:t.seed,status:t.status};}")
            assert lab.evaluate("()=>p.seed")==attempt['seed'],attempt
            solution=lab.evaluate("()=>{const a=ResearchLab.solve(p)[0];return ResearchLab.fields(p).map(([k])=>String(a[k]))}")
            for i,value in enumerate(solution):
                frame.locator('#controls select').nth(i).select_option(value.lower() if value in ('true','false') else value)
            frame.locator('.vc-workbench-help summary').click()
            frame.get_by_role('button',name='I · Denkanstoß').click()
            expect(frame.locator('#hints')).to_contain_text(json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).loadLessonContent().lessons['ELE-001'].hints[0]))",str(ports/'arcane-reference-content.cjs')])))
            frame.locator('#submit').click()
            expect(frame.locator('#notice')).to_have_text('Forschungsprüfung bestätigt.')
            done=page.evaluate("async()=>{save();await flush();const p=JSON.parse(await loadSave(2));return {xp:p.spellcraft.workshop.research.awards['ELE-001']?.xpHundredths,minutes:null};}")
            assert done['xp']==1100,done
            frame.get_by_role('button',name='Versuch schließen').click()
            print('PASS original #163 laboratory in game: bound seed, lesson help, native completion and research XP (ELE-001)')
        if os.environ.get('ARCANE_RESEARCH_SHA'):
            # Assignment done; only free-study lessons of the present mentor remain.
            expect(page.locator('#vc-native-research-workshop section.card').filter(has_not_text='Freies Studium')).to_have_count(0)
            expect(page.locator('#vc-native-research-workshop section.card').filter(has_text='Freies Studium').first).to_be_visible()
        else:
            expect(page.get_by_text('Hier ist aktuell keine offene Forschungsaufgabe verfügbar.')).to_be_visible()
        context.close();browser.close()
        print('PASS engine '+engine)
    print('PASS real mobile native workshop, canonical time/discipline XP/help, slot 2 reload')
finally:
    server.shutdown();server.server_close();thread.join()
    bundle.unlink(missing_ok=True)
