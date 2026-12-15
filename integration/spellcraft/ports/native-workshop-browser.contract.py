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
const api=require(process.argv[5]).createNativeReferenceWorkshop({enabled:true,game:g,discovery,openIsolated:()=>{throw Error('fixture must not launch');},randomSeed:()=>9,lessonContent:require(process.argv[7]).loadReferenceContent()});
const installation=api.installation(),catalogue=rs.projectCatalog(installation);
const assignment={...stamp,verified:true,planId:'P1',researchCatalogRevision:catalogue.revision,complete:true,tasks:[{assignmentId:'A1',taskId,mentorId,learningGoal:taskId+'-goal',effectId:'hexblitz',required:true,purpose:'principle',researchRevision:8}]};
const context={verified:true,ownerId:'hero',runId,epoch:0,saveRevision:s.persist.revision,catalogRevision:c.revision};
const access={...stamp,verified:true,researchCatalogRevision:catalogue.revision,visibleMentorIds:[mentorId],reachableMentorIds:[mentorId],visibleTaskIds:[taskId],availableTaskIds:[taskId]};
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
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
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
             if(bundle.projectCatalog(f.installation).revision!==f.catalogueRevision)throw Error('CATALOGUE_PARITY');
             if((await spellcraftInstallWorkshopHost({})).enabled)throw Error('IMPLICIT_ACTIVATION');
             const api=await spellcraftInstallWorkshopHost({enabled:true,mode:'native-reference'});
             if(bundle.projectCatalog(api.installation()).revision!==f.catalogueRevision)throw Error('NATIVE_INSTALLATION_PARITY');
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
         const {mountWorkshopTrial}=await import('/integration/spellcraft/ports/views.mjs');
         modal('<div id="workshop-real-test"></div>');
         let sequence=0;
         mountWorkshopTrial(document.getElementById('workshop-real-test'),launch,{
          newId:()=> 'browser'+(++sequence),
          requestHelp:q=>workshop.call('helpResearch',q),
          submitAnswer:async q=>{const r=await workshop.call('completeResearch',q);return {attemptId:r.attemptId,status:r.success?'completed':'incorrect',retryAllowed:!r.success};},
          onClose:closeModal});
        }""",first)
        from playwright.sync_api import expect
        section=page.locator('[data-spellcraft-trial]')
        section.get_by_role('button',name='II · Erkenntnis').click()
        expect(section.get_by_role('button',name='III · Lösungsweg')).to_be_enabled()
        section.get_by_role('spinbutton').fill(str(page.evaluate('window.nativeAnswer')))
        section.get_by_role('button',name='Prüfen').click()
        expect(section.get_by_role('status')).to_have_text('Aufgabe abgeschlossen.')
        result=page.evaluate("""async()=>{save();await flush();const p=JSON.parse(await loadSave(2));return {success:p.spellcraft.workshop.research.awards['ELE-006']!==undefined,xp:p.spellcraft.workshop.research.awards['ELE-006'].xpHundredths,ledger:p.persist.ledger.length,slot:U.slot};}""")
        assert result=={'success':True,'xp':2100,'ledger':5,'slot':2},result
        context.close();browser.close()
    print('PASS real mobile native workshop, canonical time/discipline XP/help, slot 2 reload')
finally:
    server.shutdown();server.server_close();thread.join()
    bundle.unlink(missing_ok=True)
