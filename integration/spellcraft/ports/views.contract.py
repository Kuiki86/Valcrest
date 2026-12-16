"""Render actual game views and Discovery's existing module in an isolated Chromium page."""
from pathlib import Path
import json,os,subprocess,sys
from playwright.sync_api import sync_playwright,expect
ports=Path(__file__).resolve().parent
modules=ports.parents[1]
host=Path(sys.argv[1]).resolve()
source="""
const g=require(process.argv[1]).load(['newGame','spellView','heroView']);
g.newGame({name:'Test',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
console.log(JSON.stringify({spellView:g.spellView(),heroView:g.heroView()}));
"""
views=json.loads(subprocess.check_output(['node','-e',source,str(host/'tests/helpers/host.cjs')]))
def serve(route):
    url=route.request.url
    if url=='https://game.test/':
        return route.fulfill(content_type='text/html',body='<meta charset=utf-8><main></main>')
    path=(modules/url.removeprefix('https://game.test/')).resolve()
    if path.suffix=='.mjs' and path.is_relative_to(modules) and path.is_file():
        return route.fulfill(content_type='text/javascript',body=path.read_text())
    route.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':820})
        page.route('**/*',serve)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        for view,markup in views.items():
            page.goto('https://game.test/')
            page.evaluate("""async ([view,markup])=>{
             const root=document.querySelector('main');root.innerHTML=markup;
             const {attachInventorum}=await import('/spellcraft/ports/views.mjs');
             const {mountDiscoveryPanel}=await import('/discovery/native-ui.mjs');
             const {buildDiscoveryScreen}=await import('/discovery/ui-bridge.mjs');
             const {createRegistry}=await import('/discovery/registry.mjs');
             const registry=createRegistry({version:'1',sourceRevision:'rev',complete:false,capabilities:[],schools:[]});
             const d={id:'trial',ownerId:'hero',stage:'integrated',catalogRevision:'rev',revision:4,
              draft:{kind:'core',title:'Prüfung <b>privat</b>',intent:'Forschung'},
              integrationReceipt:{effectId:'fx',catalogRevision:'rev'},integrationApproval:{profileId:'p',experimentalRevision:3}};
             const data={context:{verified:true,ownerId:'hero',runId:'save1',saveRevision:7,epoch:1,catalogRevision:'rev'},
              registry,visibleSchools:[],visibleMentors:[],discoveries:[d,{...d,ownerId:'other',title:'Fremd'}],
              masteryReserves:[{ownerId:'hero',discoveryId:'trial',discoveryRevision:3,profileId:'p',officialEffectId:'fx',
               sourceRank:4,creditedRank:3,remainingRanks:1,revision:0,sourceProgress:{scaleId:'private',xp:37}}]};
             const deps={mountDiscoveryPanel,readScreen:async()=>buildDiscoveryScreen(data),
              execute:async()=>{throw Error('READ_ONLY')},newId:()=>crypto.randomUUID()};
             attachInventorum(root,view,deps);attachInventorum(root,view,deps);
            }""",[view,markup])
            section=page.locator('[data-spellcraft-inventorum]')
            expect(section).to_have_count(1)
            button=section.get_by_role('button',name='Meine Entdeckungen',exact=True)
            button.click()
            section.get_by_role('button',name='Prüfung').click(timeout=4000)
            expect(section).to_contain_text('Meisterschaftsreserve: 1')
            expect(section.locator('b')).to_have_count(0)
            assert 'sourceProgress' not in section.inner_html()
            page.keyboard.press('Escape')
            expect(button).to_be_focused()
            assert not errors,errors
            print('PASS',width,view)
        page.close()
    browser.close()
