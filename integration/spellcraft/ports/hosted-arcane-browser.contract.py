"""Original pinned hosted laboratory UI, independent answer verification.
FULL_LAB_MATRIX=1 checks every 120 structured lesson view in both engines.
This is presentation/model evidence only, not a native grant or save test.
The three scalar reference trials use the separate native workshop UI.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, re, subprocess, math

ports=Path(__file__).resolve().parent
arc=ports.parents[2]/'integration'/'arcane-research'/'core'
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(arc/m[1]).read_text()+'\n</script>',(arc/'index.html').read_text())
full=os.environ.get('FULL_LAB_MATRIX')=='1'
proc=subprocess.Popen(['node',str(ports/'hosted-arcane-vectors.cjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1)
cases=json.loads(proc.stdout.readline())
def call(kind,request):
    proc.stdin.write(json.dumps({'kind':kind,'request':request})+'\n');proc.stdin.flush()
    result=json.loads(proc.stdout.readline())
    assert 'error' not in result,result
    return result
def value(x):
    return str(x).lower() if isinstance(x,bool) else str(x)
def draw_potency(page, cycles):
    canvas=page.locator('[data-potency-draw]')
    canvas.scroll_into_view_if_needed()
    box=canvas.bounding_box()
    def point(i):
        t=i/96
        return (box['x']+1+(box['width']-2)*t,box['y']+box['height']*(.5-.3*math.sin(2*math.pi*cycles*t)))
    page.mouse.move(*point(0));page.mouse.down()
    for i in range(1,97): page.mouse.move(*point(i))
    page.mouse.up()
def set_potency(page, target):
    slider=page.locator('[data-potency-amplitude]')
    current=int(slider.input_value())
    for i in range(abs(target-current)):
        page.locator('[data-potency-plus]' if target>current else '[data-potency-minus]').click()
    assert int(slider.input_value())==target
count=0
wrong_count=0
try:
    with sync_playwright() as pw:
        profiles=[('chromium',385,900),('chromium',1280,900)]
        if full: profiles += [('webkit',834,1194),('webkit',1194,834)]
        for engine,width,height in profiles:
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox']) if engine=='chromium' else pw.webkit.launch()
            page=browser.new_page(viewport={'width':width,'height':height})
            errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
            page.expose_function('vcReviewSubmit',lambda q:call('submit',q))
            page.expose_function('vcReviewHelp',lambda q:call('help',q))
            page.set_content(html);page.add_script_tag(path=str(ports/'hosted-arcane-presenter.js'))
            for case in cases:
                launch=case['launch']
                try:
                    page.evaluate("""cfg=>{
                        if(window.vcReviewMounted)window.vcReviewMounted.dispose();
                        let n=0;
                        window.vcReviewMounted=ValcrestHostedArcanePresenter.mount({launch:cfg,
                         submitAnswer:vcReviewSubmit,requestHelp:vcReviewHelp,newId:()=>cfg.attemptId+'-'+(++n)});
                    }""",launch)
                    assert page.locator('#visual').locator(':scope > *').count()>0,launch
                    assert not page.locator('#seed').is_visible()
                    assert not page.locator('#practice').is_visible()
                    assert 'gebundener Versuch' in page.locator('#mode').inner_text()
                    page.locator('.vc-workbench-help summary').click()
                    page.get_by_role('button',name='I · Denkanstoß',exact=True).click()
                    page.wait_for_function("document.getElementById('hints').textContent.includes('Lehrmeister')")
                    values=case['values']
                    assert page.locator('#controls select').count()==len(values),(launch,'control count')
                    if launch['taskId']=='ARC-002':
                        target=2+launch['seed']%4
                        draw_potency(page,2 if target!=2 else 3)
                        assert page.locator('[data-potency-amplitude]').is_disabled()
                        page.locator('#submit').click()
                        assert 'Stimme zuerst' in page.locator('#notice').inner_text()
                        draw_potency(page,target)
                        assert 'Resonanz stimmt' in page.locator('[data-potency-result]').inner_text()
                    if full and case['wrongValues'] is not None:
                        if launch['taskId']=='ARC-002': set_potency(page,int(case['wrongValues'][0]))
                        else:
                            for i,x in enumerate(case['wrongValues']):
                                page.locator('#controls select').nth(i).select_option(value(x))
                        page.locator('#submit').click()
                        page.wait_for_function("document.getElementById('notice').textContent.startsWith('Noch nicht richtig.')")
                        assert not page.locator('#submit').is_disabled()
                        wrong_count+=1
                    if launch['taskId']=='ARC-002': set_potency(page,int(values[0]))
                    else:
                        for i,x in enumerate(values):
                            page.locator('#controls select').nth(i).select_option(value(x))
                    page.locator('#submit').click()
                    page.wait_for_function("document.getElementById('notice').textContent==='Forschungsprüfung bestätigt.'")
                    assert page.locator('#submit').is_disabled()
                    assert not errors,(launch,errors)
                    count+=1
                    if full: print(f'PASS hosted {engine} {width}x{height} {launch["taskId"]}',flush=True)
                except Exception as e:
                    raise RuntimeError(f'{engine} {width}x{height} {launch["taskId"]}: {errors}') from e
            page.close();browser.close()
    expected=480 if full else 74
    assert count==expected,count
    print(f'{count}/{expected} original hosted laboratory views and bound model checks passed; {wrong_count} rejected legal incorrect answers; no physical/native grant')
finally:
    proc.stdin.close();proc.wait(timeout=10)
