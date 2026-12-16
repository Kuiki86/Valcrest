from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
base=Path(__file__).resolve().parent
html=re.sub(r'<script src="([^\"]+)"></script>',lambda m:'<script>\n'+(base/m[1]).read_text()+'\n</script>',(base/'index.html').read_text())
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html)
        assert page.locator('#lesson option').count()==123,errors
        for id in page.evaluate('M.ids'):
            try:
                res=page.evaluate('''id=>{ $('lesson').value=id;start(true);const before=JSON.stringify(a),hintBefore=help;let f=document.querySelector('[data-deep-part]');if(!f)throw Error('missing part');let i=+f.dataset.deepPart;let sel=$('controls').querySelectorAll('select')[i];if(sel.options.length<2)throw Error('single option');f.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));let changed=JSON.stringify(a);if(changed===before)throw Error('no change');if($('deep-undo').disabled)throw Error('undo disabled');$('deep-undo').click();if(JSON.stringify(a)!==before)throw Error('undo');$('deep-redo').click();if(JSON.stringify(a)!==changed)throw Error('redo');let s=document.querySelector('[data-deep-slider]');s.value=(+s.value+1)%(+s.max+1);s.dispatchEvent(new Event('input'));s.dispatchEvent(new Event('change'));let own=document.querySelector('[aria-label="Eigene Vorhersage"]');own.value='Prüftext';own.dispatchEvent(new Event('input'));$('deep-record').click();if(![...document.querySelectorAll('.deep-lab details')].some(x=>x.textContent.includes('Prüftext')))throw Error('record');$('hint').click();$('reset').click();if(help!==hintBefore+1)throw Error('hint reset');for(const mode of [true,false]){start(mode);if([...document.querySelectorAll('.deep-lab details')].some(x=>x.querySelector('summary')?.textContent.startsWith('Versuchsvergleich')))throw Error('old notes');let ans=M.solve(p)[0];a=ans;controls();draw();$('submit').click();if(!$('notice').textContent.includes(mode?'Übung gelöst':'Forschungsversuch gelöst'))throw Error($('notice').textContent);if(!document.querySelector('.deep-scene'))throw Error('no visual');}return {width:innerWidth,scroll:document.documentElement.scrollWidth,hotspots:document.querySelectorAll('[data-deep-part]').length,fields:$('controls').querySelectorAll('select').length};}''',id)
                assert res['scroll']<=width,(id,res)
                assert res['hotspots']==res['fields'],(id,res)
                assert not errors,errors
                rows.append({'task':id,'width':width,'status':'PASS'})
            except Exception as e: raise RuntimeError(f'{id} {width} {errors}') from e
        for id in ['VIT-009','VIT-014','VIT-016']:
            page.evaluate('''id=>{$('lesson').value=id;start(true);let s=$('deep-time').textContent;$('deep-step').click();if($('deep-time').textContent===s)throw Error('no observation step');}''',id)
        page.close()
    browser.close()
print(json.dumps(rows,indent=2))
