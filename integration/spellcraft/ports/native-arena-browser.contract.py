"""Real Chromium, actual index/native app, existing slot-2 save and reload.
Only fixture creation uses the Node port; the browser receives no injected
observer or mocked save function. Synthetic data, no player files."""
import json, os, subprocess, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ports=Path(__file__).resolve().parent
host=Path(sys.argv[1]).resolve()
source=r"""
const h=require(process.argv[1]),port=require(process.argv[2]);
const g=h.load(['newGame','startCombat','C','H','persistInit','persistValid','lkey']);
const c=h.combat(g),s=g.S(),E=g.window.ValcrestEnvironment;
g.persistInit();const scope={ownerId:'hero',discoveryId:'trial',profileId:'experiment1',discoveryRevision:3};
s.spellcraft={revision:0,experimental:{trial:{...scope,rank:3}},progress:{fusionMastery:{test:2}}};
const a=c.g.combat2;
if(!a)throw Error('Expected actual native arena');
const y=0,x=0;
a.tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
a.objects=[E.instantiate('hay',2,2,'browserHay')];a.terrain=E.terrain(a.objects);
a.zones=[{x:2,y:0,type:'smoke',duration:1}];a.weather={exposed:false};a.round=0;
c.g.h=[x,y];c.g.t=structuredClone(a.terrain);for(const e of c.en){e.x=4;e.y=4;}
const before=structuredClone(s);a.zones.push({x:1,y:0,type:'smoke',duration:4});
port.observeArenaEffect(before,s,{kind:'zone',type:'smoke',x:1,y:0},{kind:'max',amount:4,scope,requestId:'browserSmoke'});
s.spellcraft.nativeArenaHostVersion=1;
if(!g.persistValid(s))throw Error('Invalid original native ledger');
console.log(JSON.stringify({save:s,scope,key:g.lkey(2)}));
"""
fixture=json.loads(subprocess.check_output(['node','-e',source,str(host/'tests/helpers/host.cjs'),str(ports/'native-persistent.js')]))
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
        # Seed the existing native slot exactly once, never a second storage path.
        page.add_init_script(script='''(()=>{const f='''+json.dumps(fixture)+''';
          if(!sessionStorage.getItem('spellcraft-browser-fixture')){
            localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('spellcraft-browser-fixture','1');
          }
        })()''')
        page.goto(origin+'/index.html',wait_until='domcontentloaded')
        def continue_slot():
            page.wait_for_function("typeof U!=='undefined'&&!U.loading&&!!U.slots?.[2]?.t")
            page.evaluate("""()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='2';document.body.appendChild(b);b.click();b.remove();}""")
            page.wait_for_function("U.screen==='game'&&S?.spellcraft?.nativeArenaHostVersion===1&&!!S.combat")
        continue_slot()
        result=page.evaluate("""async scope=>{
          const before=structuredClone(S.spellcraft.experimental);
          gCombat2Reaction('wind',[{x:1,y:0}]);gCombat2Tick();
          const group=C().spellcraftArena[0];
          const inv=ValcrestSpellcraftNativeEffects.inventory(S,scope);
          const unchanged=JSON.stringify(before)===JSON.stringify(S.spellcraft.experimental);
          save();await flush();
          const persisted=JSON.parse(await loadSave(2));
          return {location:group.location,duration:group.current.duration,inventory:inv.length,unchanged,
            persisted:persisted.combat.spellcraftArena[0].current.duration};
        }""",fixture['scope'])
        assert result=={'location':{'kind':'zone','type':'smoke','x':2,'y':0},'duration':3,'inventory':1,'unchanged':True,'persisted':3},result
        page.reload(wait_until='domcontentloaded');continue_slot()
        result=page.evaluate("""scope=>{gCombat2Tick();const group=C().spellcraftArena[0];
          return {duration:group.current.duration,inventory:ValcrestSpellcraftNativeEffects.inventory(S,scope).length,slot:U.slot};}""",fixture['scope'])
        assert result=={'duration':2,'inventory':1,'slot':2},result
        context.close();browser.close()
    print('T1b actual mobile Chromium native arena host, original save slot 2 and page reload: PASS')
finally:
    server.shutdown();server.server_close();thread.join()
