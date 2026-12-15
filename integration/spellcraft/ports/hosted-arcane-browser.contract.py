"""Original #163 visual presenter + independent bound model verifier.
No native save, resource charge, or practical execution qualification is inferred."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, re, subprocess

ports=Path(__file__).resolve().parent
arc=ports.parents[2]/'integration'/'arcane-research'/'core'
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(arc/m[1]).read_text()+'\n</script>',(arc/'index.html').read_text())
proc=subprocess.Popen(['node',str(ports/'hosted-arcane-vectors.cjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
cases=json.loads(proc.stdout.readline())
def call(kind,request):
    proc.stdin.write(json.dumps({'kind':kind,'request':request})+'\n');proc.stdin.flush()
    result=json.loads(proc.stdout.readline())
    assert 'error' not in result,result
    return result

count=0
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
        for width in [385,1280]:
            page=browser.new_page(viewport={'width':width,'height':900})
            errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
            page.expose_function('vcReviewSubmit',lambda q:call('submit',q))
            page.expose_function('vcReviewHelp',lambda q:call('help',q))
            # Each page is the original source, not a redrawn approximation.
            page.set_content(html);page.add_script_tag(path=str(ports/'hosted-arcane-presenter.js'))
            for case in cases:
                launch=case['launch']
                page.evaluate("""cfg=>{
                    if(window.vcReviewMounted)window.vcReviewMounted.dispose();
                    let n=0;
                    window.vcReviewMounted=ValcrestHostedArcanePresenter.mount({launch:cfg,
                     submitAnswer:vcReviewSubmit,requestHelp:vcReviewHelp,newId:()=>cfg.attemptId+'-'+(++n)});
                }""",launch)
                assert page.locator('#visual').locator('svg,table,.deep-lab').count()>0,launch
                assert not page.locator('#seed').is_visible()
                assert not page.locator('#practice').is_visible()
                assert 'gebundener Versuch' in page.locator('#mode').inner_text()
                page.get_by_role('button',name='I · Denkanstoß',exact=True).click()
                page.wait_for_function("document.getElementById('hints').textContent.includes('Lehrmeister')")
                # Exercise the actual original select controls, not injected a/M.solve.
                for i,key in enumerate(case['keys']):
                    value=case['answer'][key]
                    page.locator('#controls select').nth(i).select_option(str(value).lower() if isinstance(value,bool) else str(value))
                page.locator('#submit').click()
                page.wait_for_function("document.getElementById('notice').textContent==='Forschungsprüfung bestätigt.'")
                assert page.locator('#submit').is_disabled()
                assert not errors,(launch,errors)
                count+=1
            page.close()
        browser.close()
    assert count==74,count
    print(f'{count}/74 original hosted laboratory views and bound model checks passed; no physical/native grant')
finally:
    proc.stdin.close();proc.wait(timeout=10)
