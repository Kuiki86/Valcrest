from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
base=Path(__file__).resolve().parent
html=re.sub(r'<script src="([^\"]+)"></script>',lambda m:'<script>\n'+(base/m[1]).read_text()+'\n</script>',(base/'index.html').read_text())
counts={'series':0,'otherVariableRejected':0,'palette':0,'wrongSocketRejected':0,'realTouch':0,'realDrag':0}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':900},has_touch=width==385);errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html)
        for id in page.evaluate('M.ids'):
            try:
                res=page.evaluate('''id=>{$('lesson').value=id;start(true);const selects=()=>Array.from($('controls').querySelectorAll('select')),toggle=i=>{const s=selects()[i];s.selectedIndex=(s.selectedIndex+1)%s.options.length;s.dispatchEvent(new Event('change'));};let other=0,palette=0,wrong=0;document.querySelector('.deep-investigation').open=true;$('deep-series-start').click();if(!document.querySelector('.deep-investigation').open||!$('deep-series-status').textContent.includes('1/6'))throw Error('baseline');$('deep-series-point').click();if(!$('deep-series-status').textContent.includes('bereits'))throw Error('duplicate');if(selects().length>1){let s=JSON.stringify(a);toggle(1);$('deep-series-point').click();if(!$('deep-series-status').textContent.includes('andere Stellrune'))throw Error('confound');$('deep-undo').click();if(JSON.stringify(a)!==s)throw Error('restore');other=1;}toggle(0);$('deep-series-point').click();if(!$('deep-series-status').textContent.includes('2/6'))throw Error('capture');$('deep-series-reset').click();if(!$('deep-series-point').disabled)throw Error('finish');let rack=document.querySelector('.deep-palette');if(rack){rack.open=true;let s=selects()[0];let index=(s.selectedIndex+1)%s.options.length;document.querySelector(`[data-place-value="${index}"]`).click();let prev=JSON.stringify(a);if(selects().length>1){document.querySelector('[data-deep-part="1"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));if(JSON.stringify(a)!==prev||!$('deep-place-status').textContent.includes('passt nur'))throw Error('wrong socket');wrong=1;}document.querySelector('[data-deep-part="0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));if(selects()[0].selectedIndex!==index)throw Error('placement');palette=1;}return {other,palette,wrong,scroll:document.documentElement.scrollWidth};}''',id)
                assert res['scroll']<=width,(id,res)
                assert not errors,errors
                counts['series']+=1;counts['otherVariableRejected']+=res['other'];counts['palette']+=res['palette'];counts['wrongSocketRejected']+=res['wrong']
            except Exception as e:raise RuntimeError(f'{id} {width} {errors}') from e
        for id in ['MEC-014','ELE-005','ARC-003','OPT-002','ALC-002','THE-004','MAT-002','VIT-007']:
            page.locator('#lesson').select_option(id);page.locator('.deep-palette summary').click();idx=page.evaluate("($('controls').querySelector('select').selectedIndex+1)%$('controls').querySelector('select').options.length")
            card=page.locator(f'[data-place-value="{idx}"]');target=page.locator('[data-deep-part="0"]')
            if width==385:
                card.tap();target.tap();counts['realTouch']+=1
            else:
                # Native desktop drag-and-drop (Playwright pointer events).
                card.drag_to(target);counts['realDrag']+=1
            assert page.evaluate("$('controls').querySelector('select').selectedIndex")==idx,(id,width,errors)
        assert not errors,errors
        page.close()
    browser.close()
print(json.dumps(counts,indent=2))
