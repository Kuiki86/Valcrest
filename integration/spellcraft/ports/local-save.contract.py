"""Decision 51: real same-origin Chromium localStorage/Web Locks qualification.
Native ledger candidates come from the existing game's tx; host adoption is
an isolated test harness, not a production UI binding.
"""
from pathlib import Path
import json, os, subprocess, sys
from playwright.sync_api import sync_playwright

ports = Path(__file__).resolve().parent
host = Path(sys.argv[1]).resolve()
source = """
const h=require(process.argv[1]), game=require(process.argv[2]);
const open=()=>{const g=h.load(['newGame','persistInit','persistValid','tx']);
g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();return g;};
const base=JSON.parse(JSON.stringify(open().S()));
const candidates=['trialA','trialB'].map(id=>{
 const g=open(),s=g.S();for(const k of Object.keys(s))delete s[k];Object.assign(s,structuredClone(base));
 const draft=structuredClone(base);
 draft.discovery={schemaVersion:1,ownerId:'hero',runId:base.persist.run_id,
 records:[{schemaVersion:1,id,ownerId:'hero',revision:0,catalogRevision:'test',stage:'candidate',draft:{kind:'core',title:'Test',intent:'Test',primarySchoolId:'hervor',schoolKind:'magic'}}],receipts:[],proposals:[]};
 const save=game.createSealer(()=>g)(draft,{expectedRevision:base.persist.revision,revision:base.persist.revision+1,runId:base.persist.run_id,event:{kind:'discovery',requestId:id,discoveryId:id}});
 return JSON.parse(JSON.stringify(save));
});
console.log(JSON.stringify({base,candidates}));
"""
fixture = json.loads(subprocess.check_output(
    ['node', '-e', source, str(host/'tests/helpers/host.cjs'), str(ports/'game.js')]))
url = 'https://game.test/'
key = 'valcrest-save-2'
def serve(route):
    if route.request.url == url:
        return route.fulfill(content_type='text/html', body='<meta charset=utf-8><main>Local test</main>')
    if route.request.url == url+'local-save.mjs':
        return route.fulfill(content_type='text/javascript', body=(ports/'local-save.mjs').read_text())
    if route.request.url == url+'data/spellcraft-native-primitives.js':
        return route.fulfill(content_type='text/javascript', body=(host/'data/spellcraft-native-primitives.js').read_text())
    route.abort()

setup = """async key=>{
 const {createLocalSavePorts}=await import('/local-save.mjs');
 window.live=JSON.parse(localStorage.getItem(key));window.adoptions=0;window.allow=true;
 window.port=createLocalSavePorts({storage:localStorage,locks:navigator.locks,
  active:()=>({ready:true,slot:2,ownerId:'hero',save:live}),
  adopt:({save})=>{live=save;adoptions++;},
  validateSave:s=>!!s?.hero&&s.persist?.schema_version===2&&Array.isArray(s.persist.ledger),
  authorizeMutation:()=>allow});
 window.base=await port.load('hero',live.persist.run_id);
 window.change=save=>({principalId:'hero',ownerId:'hero',runId:base.runId,expectedRevision:base.revision,
  revision:base.revision+1,epoch:base.epoch,nextEpoch:base.epoch,uniqueKey:null,save});
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
    ctx=browser.new_context()
    ctx.route('**/*',serve)
    a,b=ctx.new_page(),ctx.new_page()
    errors=[]
    for page in [a,b]:
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
    a.evaluate("([key,save])=>{localStorage.setItem(key,JSON.stringify(save));localStorage.setItem('valcrest-save','untouched');}",[key,fixture['base']])
    for page in [a,b]:
        page.evaluate(setup,key)
        assert page.evaluate("()=>!!navigator.locks")
        assert page.evaluate("async ()=>await port.authenticate({})===null")
    a.evaluate("()=>{allow=false}")
    assert a.evaluate("async save=>!(await port.authorizeWrite(change(save))).allowed",fixture['candidates'][0])
    a.evaluate("()=>{allow=true}")
    # Deliberately queue both writers under the exact existing native flush lock.
    a.evaluate("""key=>{
      window.held=false;
      window.hold=navigator.locks.request('valcrest-save:'+key,{mode:'exclusive'},async()=>{
        await new Promise(resolve=>{window.release=resolve;window.held=true;});
      });
      return true;
    }""",key)
    a.wait_for_function("()=>held")
    for page,save in zip([a,b],fixture['candidates']):
        page.evaluate("save=>{window.pending=port.compareAndSwap(change(save),base);return true;}",save)
    a.wait_for_function("async key=>(await navigator.locks.query()).pending.filter(x=>x.name==='valcrest-save:'+key).length===2",arg=key)
    a.evaluate("()=>release()")
    results=[page.evaluate("()=>pending") for page in [a,b]]
    assert sorted(results)==[False,True],results
    winner=results.index(True)
    expected=fixture['candidates'][winner]
    for i,page in enumerate([a,b]):
        assert page.evaluate("()=>adoptions")==int(i==winner)
        assert page.evaluate("key=>JSON.parse(localStorage.getItem(key))",key)==expected
    stale=[a,b][1-winner]
    assert stale.evaluate("async ()=>{try{await port.load('hero',base.runId);return false;}catch(e){return e.message==='LOCAL_CHECKPOINT_STALE';}}")
    stale.reload()
    stale.evaluate(setup,key)
    assert stale.evaluate("()=>base.revision")==expected['persist']['revision']
    assert stale.evaluate("()=>base.save")==expected
    assert stale.evaluate("()=>localStorage.length")==2
    assert stale.evaluate("()=>localStorage.getItem('valcrest-save')")=='untouched'
    assert not errors,errors
    print('PASS native ledger / actual Chromium Web Locks / two-tab conflict / reload / slot isolation')
    ctx.close()
    browser.close()
