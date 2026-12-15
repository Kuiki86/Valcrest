from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,base64
base=Path(__file__).resolve().parents[1]
results=[]
inline={p.name:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (base/'visuals').glob('*.webp')}
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(base/m[1]).read_text()+'\n</script>',(base/'index.html').read_text())
html=html.replace('<head>','<head><script>window.ResearchVisualInline='+json.dumps(inline)+';for(const [k,v] of Object.entries(window.ResearchVisualInline)){const raw=atob(v.split(",")[1]);window.ResearchVisualInline[k]=URL.createObjectURL(new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:"image/webp"}));}</script>',1)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.set_content(html);page.locator('#n2-registry').evaluate('(e)=>e.open=true')
        count=0
        for key in ['ARC','MEC','ELE','OPT','ALC','THE','MAT','VIT']:
            page.locator('#n2-discipline').select_option(key);page.wait_for_timeout(40)
            n=page.locator('#n2-book [data-art-id]').count();expected=9;assert n==expected,(key,n,expected);count+=n
        # All six actual atlas files decode in the local preview.
        loaded=page.evaluate('''async()=>Promise.all(Object.keys(ResearchVisualManifest.atlas).map(async name=>{const im=new Image();im.src=ResearchVisualInline[name];await im.decode();return [name,im.naturalWidth,im.naturalHeight]}))''')
        assert len(loaded)==7
        decoded=page.evaluate('''async()=>Promise.all(Object.values(ResearchVisualManifest.effects).map(async e=>{const im=new Image();im.src=ResearchVisualInline[e.file];await im.decode();return [im.naturalWidth,im.naturalHeight]}))''')
        assert decoded==[[2048,384]]*6
        assert page.locator('#n2-board [data-art-id^="n2-field-"]').count()>0
        assert page.locator('#n2-board [data-effect-id] animate').count()>0
        for i in [0,4,7,9]:
            page.locator('#n2-type').select_option(str(i));page.locator('#n2-tier').select_option('5');page.locator('#n2-load').click();solution=page.evaluate('i=>Nexus2.solve(Nexus2.generate(i,5,Number(document.getElementById("n2-seed").value))).solutions[0]',i)
            for k,v in solution.items():
                field=page.locator(f'#n2-board g[data-key="{k}"]');field.focus();field.press('Enter');page.locator('#n2-palette').select_option(v);page.locator('#n2-apply').click()
            page.locator('#n2-check').click();assert 'Erkenntnis in dieser Sitzung bestätigt' in page.locator('#n2-status').inner_text(),(i,errors)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors
        results.append({'width':width,'registry_images':count,'atlas_decoded':len(loaded),'effects_decoded':len(decoded),'solved':4,'errors':errors});page.close()
    browser.close()
print(json.dumps(results,indent=2))
