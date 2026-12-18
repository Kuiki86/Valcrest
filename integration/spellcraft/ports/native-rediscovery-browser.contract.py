"""Decision 59, player path in the real game: a save whose Discovery research
is complete (produced by the real runtime in Node: create, answers, classify,
assignment, solved lessons, research completion). Spellbook -> Liber
Inventorum -> "Zauber wiederentdecken" -> the core appears as experimental in
the spellbook -> reload keeps it. Requires ARCANE_RESEARCH_SHA."""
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
import {createRequire} from 'node:module';
const require=createRequire(process.argv[1]+'/x.js'),root=process.argv[1];
globalThis.ValcrestSpellcraftNativePrimitives=require(root+'/data/spellcraft-native-primitives.js');
const b=await import(root+'/data/spellcraft-workshop-runtime.mjs');
const arc=root+'/integration/arcane-research/core',models=[require(arc+'/arcana/model'),require(arc+'/mechanica/model'),require(arc+'/labs/core')];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(arc+'/labs/'+n);
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const g=require(root+'/tests/helpers/host.cjs').load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftOpenLedgerSandbox','SUBJ','MATS','saveOriginal:save','flush','loadSave','lkey','EL'],{storage});
g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=480;s.present=[g.SUBJ.elementar[1]];
s.hero.mana=400;s.hero.cores=['funke'];s.spells=s.spells.filter(sp=>sp.core==='funke');for(const k of Object.keys(g.MATS))s.hero.mats[k]=40;s.spellcraft={revision:0};
s.log.push({who:'dm',text:'Magistra Sorrel erwartet dich in der Werkstatt.'});g.saveOriginal();
const p=g.spellcraftNativeWorkshopPorts(),game={...p.game,save:g.saveOriginal};
const host=b.createNativeDiscoveryHost({enabled:true,game,openIsolated:p.openIsolated,openLedgerSandbox:g.spellcraftOpenLedgerSandbox});
const shop=b.createNativeResearchWorkshop({enabled:true,game,openIsolated:p.openIsolated});
let n=0;const cmd=(type,extra={})=>({type,requestId:'r'+(++n),discoveryId:'D1',expectedSaveRevision:s.persist.revision,expectedRunId:s.persist.run_id,...extra});
await host.execute(cmd('create',{draft:{kind:'core',title:'Glutfunke',intent:'Ein Funke, der mehr will.',primarySchoolId:'hervor',schoolKind:'magic'}}));
for(let i=0;i<10;i++){const r=(await host.readScreen()).records[0],q=r.questions.find(q=>q.choices.length);if(!q)break;await host.execute(cmd('answer',{answer:{field:q.field,choiceId:q.choices[0].id}}));}
await host.execute(cmd('classify'));await host.execute(cmd('startResearch'));
for(let row;(row=shop.listResearch().rows.find(x=>x.discoveryId==='D1'));){s.min=480;s.hero.mana=400;
 const o=await shop.openResearch({requestId:'o'+(++n),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,discoveryId:'D1',planId:row.planId,assignmentId:row.assignmentId});
 const t=s.spellcraft.workshop.attempts[o.attemptId],m=models.find(m=>m.ids.includes(t.taskId));
 await shop.completeResearch({requestId:'c'+(++n),attemptId:o.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:m.solve(m.generate(t.taskId,t.seed,false))[0]});}
await host.execute(cmd('researchComplete'));
const r=(await host.readScreen()).records[0];if(r.rediscovery?.status!=='available')throw Error('FIXTURE_NOT_READY');
// Fixture materials only: keep essences the spellbook can display.
for(const k of Object.keys(s.hero.mats))if(k.startsWith('ess_')&&!g.EL[k.slice(4)])s.hero.mats[k]=0;
g.saveOriginal();await g.flush();
console.log(JSON.stringify({save:JSON.parse(await g.loadSave(1)),key:g.lkey(1),name:r.rediscovery.name,core:r.rediscovery.core??null}));
"""
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',source,str(host)],cwd=host).decode().strip().splitlines()[-1])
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
        page.add_init_script(script='''(()=>{const f='''+json.dumps({'key':fixture['key'],'save':fixture['save']})+''';if(!sessionStorage.getItem('rd-fixture')){localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('rd-fixture','1');}})()''')
        def continue_slot():
            page.wait_for_function("typeof render==='function'&&typeof S!=='undefined'")
            page.evaluate("()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='1';document.body.appendChild(b);b.click();b.remove();}")
            page.wait_for_function("U.screen==='game'&&!U.busy")
        page.goto(origin+'/index.html',wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>S.discovery.records[0].stage")=='balancing'
        page.evaluate("()=>{U.view='spells';render();}")
        page.get_by_role('button',name='Liber Inventorum',exact=True).click()
        panel=page.locator('#vc-discovery-panel')
        panel.get_by_role('button',name='Glutfunke · ',exact=False).first.click()
        expect(panel.get_by_text(fixture['name'],exact=False)).to_be_visible()
        panel.get_by_role('button',name='Zauber wiederentdecken').click()
        expect(panel.get_by_text('Wiederentdeckt: '+fixture['name'],exact=False)).to_be_visible()
        assert page.evaluate("n=>S.spells.some(sp=>sp.name===n)",fixture['name'])
        panel.get_by_role('button',name='Schließen',exact=True).click()
        page.evaluate("()=>{U.view='spells';render();}")
        card=page.locator('.card.spc').filter(has_text=fixture['name'])
        expect(card.locator('.chip',has_text='experimentell')).to_be_visible()
        expect(page.locator('.card.spc').filter(has_text='Funke').filter(has_not_text=fixture['name']).locator('.chip',has_text='experimentell')).to_have_count(0)
        page.evaluate("async()=>{save();await flush();}")
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("n=>S.spells.some(sp=>sp.name===n)&&Object.keys(S.spellcraft.rediscoveries).length===1",fixture['name'])
        # Actual player can revise via Liber Inventorum, not a private host
        # invocation. Revoke precisely the experimental spell and persist.
        page.evaluate("()=>{U.view='spells';render();}")
        page.get_by_role('button',name='Liber Inventorum',exact=True).click()
        panel=page.locator('#vc-discovery-panel')
        panel.get_by_role('button',name='Glutfunke · ',exact=False).first.click()
        panel.get_by_text('Entdeckung überarbeiten',exact=True).click()
        panel.get_by_label('Neue Wirkungsidee').fill('Eine überarbeitete Sphärenidee.')
        panel.get_by_role('button',name='Überarbeitung verbindlich speichern').click()
        page.wait_for_function("S.discovery.records[0].stage==='candidate'&&Object.keys(S.spellcraft.rediscoveries??{}).length===0")
        assert page.evaluate("()=>S.discovery.records[0].draft.intent")== 'Eine überarbeitete Sphärenidee.'
        assert not page.evaluate("n=>S.spells.some(sp=>sp.name===n)",fixture['name'])
        assert page.evaluate("()=>S.hero.cores.includes('funke')")
        page.evaluate("async()=>{save();await flush();}")
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>S.discovery.records[0].stage==='candidate'&&Object.keys(S.spellcraft.rediscoveries??{}).length===0")
        assert not errors,errors
        context.close();browser.close()
        print('PASS rediscovery in game: Liber Inventorum, experimental spell in the spellbook, reload ('+engine+')')
finally:
    server.shutdown()
    bundle.unlink(missing_ok=True)

