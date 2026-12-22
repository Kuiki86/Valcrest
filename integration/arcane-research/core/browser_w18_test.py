from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
base=Path(__file__).resolve().parent
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(base/m[1]).read_text()+'\n</script>',(base/'index.html').read_text())
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':900},has_touch=width==385);errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html)
        assert page.locator('#lesson option').count()==123,errors
        for i in range(10):
            page.locator('#n2-type').select_option(str(i));page.locator('#n2-tier').select_option('5');page.locator('#n2-seed').fill('17');page.locator('#n2-load').click()
            sol=page.evaluate('i=>Nexus2.solve(Nexus2.generate(i,5,17)).solutions[0]',i)
            for k,v in sol.items():
                field=page.locator(f'#n2-board g[data-key="{k}"]');field.focus();field.press('Enter');page.locator(f'#n2-rack [data-aspect="{v}"]').click()
            # Diagnostic cases include a prefilled fault; remove any not part of the solution.
            for k in page.evaluate('i=>Object.keys(Nexus2.generate(i,5,17).initial)',i):
                if k not in sol:
                    page.locator(f'#n2-board g[data-key="{k}"]').click();page.locator('#n2-remove').click()
            page.locator('#n2-check').click();assert 'Erkenntnis in dieser Sitzung bestätigt' in page.locator('#n2-status').inner_text(),(i,errors)
            page.locator('#n2-hint').click();page.locator('#n2-reset').click();assert 'Denkanstoß' in page.locator('#n2-hints').inner_text();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),i
            rows.append({'type':i,'width':width,'status':'PASS'})
        # Undo and touch and zoom: place, undo, verify empty, then place again.
        page.locator('#n2-type').select_option('0');page.locator('#n2-tier').select_option('1');page.locator('#n2-load').click()
        first=page.locator('#n2-board .nexus-editable').first
        if width==385: first.tap()
        else: first.click()
        aspect=page.evaluate('()=>{const p=Nexus2.generate(0,1,17);return Object.values(p.slots)[0].allowed[0]}');page.locator(f'#n2-rack [data-aspect="{aspect}"]').click();assert 'Tafeln 1/' in page.locator('#n2-meter').inner_text();page.locator('#n2-undo').click();assert 'Tafeln 0/' in page.locator('#n2-meter').inner_text();board=page.locator('#n2-board');board.scroll_into_view_if_needed();old=board.get_attribute('viewBox');board.hover();page.mouse.wheel(0,-500);page.wait_for_timeout(100);assert board.get_attribute('viewBox')!=old;page.locator('#n2-fit').click();assert board.get_attribute('viewBox')==old;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        rows.append({'type':'undo/touch/zoom','width':width,'status':'PASS'})
        for task in ['OPT-002','OPT-014','MEC-014','MEC-015','ELE-005','ELE-008','ELE-016']:
            page.locator('#lesson').select_option(task)
            elem=page.locator('#visual .lab-part').first;key=elem.get_attribute('data-lab-key');before=page.evaluate(f'a[{json.dumps(key)}]');elem.focus();elem.press('Enter');after=page.evaluate(f'a[{json.dumps(key)}]');assert before!=after,(task,before,after)
            assert page.evaluate('''key=>{let i=ResearchLab.fields(p).findIndex(f=>f[0]===key);return $('controls').querySelectorAll('select')[i].value===String(a[key]);}''',key)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            rows.append({'task':task,'width':width,'status':'PASS'})
        for kind in ['optics','circuit']:
            page.locator('#build-kind').select_option(kind);page.locator('#build-mode').select_option('challenge');page.locator('#build-seed').fill('17');page.locator('#build-load').click()
            sol=page.evaluate('kind=>ResearchConstruction.solve(ResearchConstruction.generate(kind,17)).solutions[0]',kind)
            for k,v in sol.items():
                field=page.locator(f'#build-board [data-build-key="{k}"]')
                if kind=='optics':
                    for _ in range(v+1):
                        field.focus();field.press('Enter')
                else:
                    page.locator('#build-part').select_option(v);field.focus();field.press('Enter')
            page.locator('#build-check').click();assert 'Lehrbauplan erfüllt' in page.locator('#build-status').inner_text(),(kind,errors)
            page.locator('#build-mode').select_option('free');assert page.locator('#build-solve').is_disabled();assert page.locator('#build-board [data-build-key]').count()==(46 if kind=='optics' else 31)
            page.locator('#build-board [data-build-key]').first.focus();page.locator('#build-board [data-build-key]').first.press('Enter');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            rows.append({'construction':kind,'width':width,'status':'PASS'})
        assert page.locator('#n2-sprites symbol').count()==96
        assert not errors,errors
        page.close()
    browser.close()
print(json.dumps(rows,indent=2))
