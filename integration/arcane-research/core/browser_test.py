from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
base=Path(__file__).resolve().parent
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(base/m[1]).read_text()+'\n</script>',(base/'index.html').read_text())
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html)
        assert page.locator('#lesson option').count()==123,errors
        ids=page.evaluate('M.ids')
        for id in ids:
            try:
                res=page.evaluate('''id=>{ $('lesson').value=id;start(true); if($('lecture').children.length!==3)throw Error('lecture');$('choices').children[Lectures[id].correct].click();if(!$('prediction-feedback').textContent.startsWith('Richtig.'))throw Error('question'); $('hint').click();$('reset').click();if(!$('hints').textContent.startsWith('I ·'))throw Error('hint');for(const mode of [true,false]){start(mode);let ans=M.solve(p)[0];if(ResearchLab.ids.includes(id)){let selects=$('controls').querySelectorAll('select');ResearchLab.fields(p).forEach(([k],i)=>{selects[i].value=String(ans[k]);selects[i].dispatchEvent(new Event('change'));});}else{a=ans;controls();draw();}$('submit').click();if(!$('notice').textContent.includes(mode?'Übung gelöst':'Forschungsversuch gelöst'))throw Error($('notice').textContent);if(!$('visual').children.length)throw Error('visual');}return {width:innerWidth,scroll:document.documentElement.scrollWidth};}''',id)
                assert res['scroll']<=width,(id,res)
                assert not errors,errors
                rows.append({'task':id,'width':width,'status':'PASS'})
            except Exception as e: raise RuntimeError(f'{id} {width} {errors}') from e
        assert page.locator('#nexus-board path').count()>0
        rows.append({'task':'Nexus render smoke','width':width,'status':'PASS'})
        page.close()
    browser.close()
print(json.dumps(rows,indent=2))
