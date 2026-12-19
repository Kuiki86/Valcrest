"""Exercise the shipped presenter via real mouse, wheel and Chromium touch input."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import sys
base = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(base)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/index.html'
def center(locator):
    rect=locator.bounding_box(); assert rect
    return {'x':rect['x']+rect['width']/2,'y':rect['y']+rect['height']/2}
def prepare(page, tier=1):
    page.goto(url);page.locator('#n2-type').select_option('0');page.locator('#n2-tier').select_option(str(tier));page.locator('#n2-load').click()
    page.locator('#n2-rack').evaluate('(el)=>el.scrollIntoView({block:"start"})')
    page.wait_for_timeout(100)
    sol=page.evaluate('(tier)=>Nexus2.solve(Nexus2.generate(0,tier,17)).solutions[0]',tier)
    k,v=next(iter(sol.items()));return k,v
with sync_playwright() as pw:
    for engine in [pw.chromium,pw.webkit]:
        browser=engine.launch();page=browser.new_page(viewport={'width':1100,'height':1000});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        k,v=prepare(page);board=page.locator('#n2-board');tile=page.locator(f'#n2-rack [data-aspect="{v}"]');target=board.locator(f'g[data-key="{k}"] > path').first
        start,end=center(tile),center(target);page.mouse.move(**start);page.mouse.down();page.mouse.move(**end,steps=12);assert page.locator('.n2-ghost').count()==1;page.mouse.up();assert page.locator('.n2-ghost').count()==0
        assert v in page.evaluate('(k)=>{const label=document.querySelector(`#n2-board g[data-key="${k}"]`).getAttribute("aria-label");return NexusCatalog.aspects.filter(a=>label.includes(a.name)).map(a=>a.id)}',k)
        assert 'Tafeln 1/' in page.locator('#n2-meter').inner_text();page.locator('#n2-check').click();assert 'geschlossen' in page.locator('#n2-status').inner_text()
        assert page.evaluate('''()=>{const effects=[...document.querySelectorAll('#n2-board [data-effect-id]')];return effects.length>0&&effects.every(e=>e.parentElement.getAttribute('transform').includes('scale(1.5)'))}''')
        page.locator('#n2-undo').click();assert 'Tafeln 0/' in page.locator('#n2-meter').inner_text()
        page.locator('#n2-rack').evaluate('(el)=>el.scrollIntoView({block:"start"})');start=center(tile);fixed=board.locator('g:not(.nexus-editable)[data-key] > path').first;end=center(fixed);page.mouse.move(**start);page.mouse.down();page.mouse.move(**end,steps=8);page.mouse.up();assert 'Tafeln 0/' in page.locator('#n2-meter').inner_text()
        old=board.get_attribute('viewBox');board.hover();page.mouse.wheel(0,-500);page.wait_for_timeout(120);assert board.get_attribute('viewBox')!=old
        page.locator('#n2-fit').click();assert board.get_attribute('viewBox')==old;assert page.locator('#n2-zoom').count()==0
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors
        browser.close();print(f'PASS {engine.name}: drag/drop, invalid drop, undo, wheel, fit, VFX')
    browser=pw.chromium.launch();page=browser.new_page(viewport={'width':393,'height':873},has_touch=True,is_mobile=True,device_scale_factor=1);k,v=prepare(page);board=page.locator('#n2-board');tile=page.locator(f'#n2-rack [data-aspect="{v}"]');target=board.locator(f'g[data-key="{k}"] > path').first
    client=page.context.new_cdp_session(page)
    def touch(kind,points): client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points});page.wait_for_timeout(45)
    a,b=center(tile),center(target);touch('touchStart',[dict(a,id=1)]);touch('touchMove',[dict(b,id=1)]);touch('touchEnd',[]);assert 'Tafeln 1/' in page.locator('#n2-meter').inner_text();page.locator('#n2-undo').tap();assert 'Tafeln 0/' in page.locator('#n2-meter').inner_text()
    board.scroll_into_view_if_needed();old=board.get_attribute('viewBox');c=center(board);x,y=c['x'],c['y'];touch('touchStart',[{'x':x-25,'y':y,'id':1},{'x':x+25,'y':y,'id':2}]);touch('touchMove',[{'x':x-75,'y':y,'id':1},{'x':x+75,'y':y,'id':2}]);touch('touchEnd',[]);assert board.get_attribute('viewBox')!=old;assert 'Tafeln 0/' in page.locator('#n2-meter').inner_text();page.locator('#n2-fit').tap();assert board.get_attribute('viewBox')==old;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');browser.close();print('PASS Chromium touch: drag/drop, pinch, fit, no accidental placement')
server.shutdown()
