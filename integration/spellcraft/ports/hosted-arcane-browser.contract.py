"""Original pinned hosted laboratory UI, independent answer verification.
FULL_LAB_MATRIX=1 checks every 120 structured lesson view in both engines.
This is presentation/model evidence only, not a native grant or save test.
The three scalar reference trials use the separate native workshop UI.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, re, subprocess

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
def drag(page,a,b):
    a.scroll_into_view_if_needed();p=a.bounding_box();q=b.bounding_box()
    page.mouse.move(p['x']+p['width']/2,p['y']+p['height']/2);page.mouse.down()
    page.mouse.move(q['x']+q['width']/2,q['y']+q['height']/2,steps=5);page.mouse.up()
def fill(page,values):
    # Answer the way players do: chips and wheels by tap, pieces by dragging.
    fields=page.locator('#controls select')
    if page.locator('.vcw canvas').count():
        k,speed=page.evaluate('[p.cycles/p.seconds,p.speed]')
        if values[0]!=k or values[1]!=speed/k: # no arrangement of rings states this pair: keyboard path
            for i,x in enumerate(values): fields.nth(i).select_option(value(x))
            return
        cv=page.locator('.vcw canvas');cv.click();page.wait_for_function("document.querySelector('.vcw-say').textContent.startsWith('Ziehe die Ringe')",timeout=30000);page.wait_for_timeout(1500)
        want=page.evaluate('k=>VcWave.places(k)',k);b=cv.bounding_box();w,h=b['width'],b['height']
        for i,q in enumerate(want):
            page.mouse.move(b['x']+w*(i+1)/(len(want)+1),b['y']+h*.87);page.mouse.down()
            page.mouse.move(b['x']+w*(.06+.88*q['x'])+4,b['y']+h*(.4-q['y']*.235)-4,steps=4);page.mouse.up()
        assert 'Alle Ringe liegen' in page.locator('.vcw-say').inner_text()
        return
    slots=page.evaluate("[...document.querySelectorAll('#controls select')].map(s=>{const shell=s.closest('.vct-shell');return shell?[...shell.querySelectorAll('select')].indexOf(s):null})")
    for i,x in enumerate(values):
        v=value(x)
        if slots[i] is None:
            dial=page.locator(f'.vct-dial[data-vct-field="{i}"]') # a rotary switch turns to its other side by tap
            if dial.count():
                if fields.nth(i).input_value()!=v: dial.click()
                assert dial.get_attribute('data-vct-value')==v,(i,v)
            else: page.locator(f'[data-vct-field="{i}"][data-vct-value="{v}"]').click()
        else:
            shell=page.locator('.vct-shell').nth(page.evaluate("i=>[...document.querySelectorAll('.vct-shell')].indexOf(document.querySelectorAll('#controls select')[i].closest('.vct-shell'))",i))
            piece=shell.locator(f'[data-vct-piece="{v}"]');slot=shell.locator(f'[data-vct-slot="{slots[i]}"]')
            if fields.nth(i).input_value()==v: continue
            if 'used' in piece.get_attribute('class').split():
                n=page.evaluate("v=>[...document.querySelectorAll('.vct-shell select')].findIndex(s=>s.value===v)",v)
                piece=shell.locator(f'[data-vct-slot="{n}"]')
            drag(page,piece,slot)
        assert fields.nth(i).input_value()==v,(i,v,fields.nth(i).input_value())
def replay(page):
    # Practice table: while the wave is shown again, the laid rings stay visible but translucent.
    page.evaluate('''()=>{const d=document.createElement('div');d.id='wave-replay';d.style.cssText='position:fixed;inset:0;z-index:99;background:#000';d.innerHTML='<style>'+VcWave.css+'</style><i></i><button>x</button>';document.body.append(d);
      window.waveReplay=VcWave.mount({p:{cycles:2,seconds:1,speed:12,frequencies:[1,2,3]},selects:[document.createElement('select'),document.createElement('select')],before:d.querySelector('i'),submit:d.querySelector('button'),say(){}})}''')
    say="document.querySelector('#wave-replay .vcw-say').textContent.startsWith('Ziehe die Ringe')"
    want=page.evaluate('VcWave.places(2)');cv=page.locator('#wave-replay canvas')
    # brightness of the spot where the last ring lies, away from the start of the wave
    seen=lambda: page.evaluate('''q=>{const v=document.querySelector('#wave-replay canvas'),s=v.width/v.clientWidth,x=v.clientWidth*(.06+.88*q.x),y=v.clientHeight*(.4-q.y*.235),d=v.getContext('2d').getImageData((x-24)*s,(y-24)*s,48*s,48*s).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]+d[i+1]+d[i+2];return n/d.length}''',want[-1])
    cv.click();page.wait_for_function(say,timeout=30000);page.wait_for_timeout(1500);empty=seen()
    b=cv.bounding_box();w,h=b['width'],b['height']
    for i,q in enumerate(want):
        page.mouse.move(b['x']+w*(i+1)/(len(want)+1),b['y']+h*.87);page.mouse.down()
        page.mouse.move(b['x']+w*(.06+.88*q['x']),b['y']+h*(.4-q['y']*.235),steps=4);page.mouse.up()
    page.wait_for_timeout(700);laid=seen()-empty
    page.locator('#wave-replay').get_by_role('button',name='Welle noch einmal zeigen',exact=True).click()
    page.wait_for_timeout(1100);faint=seen()-empty
    if os.environ.get('WAVE_SHOT'): page.wait_for_timeout(1100);cv.screenshot(path=os.environ['WAVE_SHOT'])
    assert laid>1 and .08*laid<faint<.6*laid,('laid rings must turn translucent, not vanish',laid,faint)
    page.wait_for_function(say,timeout=30000);page.wait_for_timeout(1200)
    assert seen()-empty>.85*laid,'the rings return to full strength'
    page.evaluate("window.waveReplay.dispose();document.getElementById('wave-replay').remove()")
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
            page.set_content(html);page.add_script_tag(path=str(ports/'hosted-light-chamber.js'));[page.add_script_tag(path=str(ports/f)) for f in ('hosted-spark-chamber.js','hosted-mana-maze.js','hosted-heat-chamber.js','hosted-brew-chamber.js','hosted-forge-chamber.js','hosted-garden-chamber.js','hosted-force-chamber.js','hosted-sphere-chamber.js')];page.add_script_tag(path=str(ports/'hosted-arcane-presenter.js'))
            replay(page)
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
                    layout=page.evaluate('''()=>({wide:document.documentElement.scrollWidth-innerWidth,
                      small:[...document.querySelectorAll('.vct-chip,.vct-dial,.vct-step,.vct-nudge,.vct-tile,.vct-slot')].filter(n=>{const r=n.getBoundingClientRect();return r.width&&(r.height<44||r.width<40)}).length,
                      bare:[...document.querySelectorAll('#controls select')].filter(s=>!s.closest('.vct-field,.vct-beneath')).length,
                      drawers:document.querySelectorAll('.vc-advanced-experiment').length})''')
                    assert layout=={'wide':0,'small':0,'bare':0,'drawers':1},(launch,layout)
                    if full and case['wrongValues'] is not None:
                        fill(page,case['wrongValues'])
                        page.locator('#submit').click()
                        page.wait_for_function("document.getElementById('notice').textContent.startsWith('Noch nicht richtig.')")
                        assert not page.locator('#submit').is_disabled()
                        wrong_count+=1
                    if launch['taskId'].startswith(('OPT-','ELE-','THE-','ALC-','MAT-','VIT-','MEC-','ARC-')) and launch['taskId'] not in ('OPT-001','ARC-001'):
                        page.locator('.vcl canvas').wait_for()
                    if launch['taskId']=='ARC-005': # the tip of the second wave carries strength and angle at once
                        page.wait_for_timeout(200);box=page.locator('.vcl canvas').bounding_box();k=box['width']/640
                        tip=lambda s,q:page.evaluate('([s,q])=>[170+(p.reference+s*Math.cos(q*Math.PI/180))*11.5,206+s*Math.sin(q*Math.PI/180)*11.5]',[s,q]);now=[float(page.locator('#controls select').nth(i).input_value()) for i in (0,1)];aim=[4,135] if now!=[4,135] else [5,45]
                        u,v=tip(*now);x,y=tip(*aim);page.mouse.move(box['x']+u*k,box['y']+v*k);page.mouse.down();page.mouse.move(box['x']+x*k,box['y']+y*k,steps=6);page.mouse.up()
                        assert [float(page.locator('#controls select').nth(i).input_value()) for i in (0,1)]==aim
                    if launch['taskId']=='MEC-008': # aiming: one drag of the handle sets both speeds
                        page.wait_for_timeout(200);box=page.locator('.vcl canvas').bounding_box();k=box['width']/640
                        now=[float(page.locator('#controls select').nth(i).input_value()) for i in (0,1)];aim=(6,15) if now!=[6,15] else (4,10)
                        page.mouse.move(box['x']+(60+now[0]*15)*k,box['y']+(300-now[1]*7)*k);page.mouse.down();page.mouse.move(box['x']+(60+aim[0]*15)*k,box['y']+(300-aim[1]*7)*k,steps=5);page.mouse.up()
                        assert [float(page.locator('#controls select').nth(i).input_value()) for i in (0,1)]==list(aim)
                    if launch['taskId']=='ELE-002': # the mana maze beside the lesson: the empty maze stays shut, the right crystals wake the heart
                        held=page.evaluate("[...document.querySelectorAll('#controls select')].map(s=>s.value)");page.locator('.vcl-wild').click()
                        for level in range(1,4):
                            assert page.locator('.vcm').inner_text().startswith(f'Mana-Labyrinth {level}')
                            page.wait_for_function("document.querySelector('.vcm canvas').clientWidth>100");page.wait_for_timeout(250)
                            start=page.get_by_role('button',name='Start');start.click();assert 'versperrt' in page.locator('.vcm p').inner_text()
                            todo=page.evaluate("()=>{const m=document.querySelector('.vcm canvas').maze;return m.board.answer.map((i,n)=>[m.home(i),m.at(n)])}");board=page.locator('.vcm canvas').bounding_box()
                            for a,z in todo:
                                page.mouse.move(board['x']+a[0]*board['width'],board['y']+a[1]*board['height']);page.mouse.down();page.mouse.move(board['x']+z[0]*board['width'],board['y']+z[1]*board['height'],steps=4);page.mouse.up()
                            start.click();page.get_by_role('button',name='Nächstes Labyrinth').click(timeout=15000)
                        page.get_by_role('button',name='Zurück zur Lehre').click();assert page.locator('.vcm').count()==0
                        assert page.evaluate("[...document.querySelectorAll('#controls select')].map(s=>s.value)")==held
                    if launch['taskId']=='ELE-001': # a tap on a section lays the bridge there, a tap on the seal closes it
                        box=page.locator('.vcl canvas').bounding_box();k=box['width']/640
                        page.mouse.click(box['x']+450*k,box['y']+110*k);assert page.locator('#controls select').first.input_value()=='3'
                        was=page.locator('#controls select').nth(1).input_value();page.mouse.click(box['x']+320*k,box['y']+320*k);assert page.locator('#controls select').nth(1).input_value()!=was
                    if launch['taskId']=='OPT-002': # a mirror turns when it is tapped in the chamber
                        first=page.locator('#controls select').first;was=first.input_value();box=page.locator('.vcl canvas').bounding_box();x=page.evaluate('p.x')
                        page.wait_for_timeout(200);page.mouse.click(box['x']+box['width']*(60+74*x)/640,box['y']+box['height']*231/400);assert first.input_value()!=was
                        # endless chambers beside the lesson: solve three by tap, the lesson stays untouched
                        held=page.evaluate("[...document.querySelectorAll('#controls select')].map(s=>s.value)");page.locator('.vcl-wild').click()
                        for level in range(1,4):
                            assert page.locator('.vcm').inner_text().startswith(f'Zufallskammer {level}')
                            page.wait_for_function("document.querySelector('.vcm canvas').clientWidth>100")
                            taps=page.evaluate("()=>{const {board:b,at}=document.querySelector('.vcm canvas').chamber,c=structuredClone(b),o=[];c.mirrors.forEach((m,k)=>{if(m.s!==b.answer[k]){VcMirrors.tap(c,k);o.push(at(m.x,m.y))}});return o}")
                            page.wait_for_timeout(120);board=page.locator('.vcm canvas').bounding_box()
                            for x,y in taps: page.mouse.click(board['x']+x*board['width'],board['y']+y*board['height'])
                            page.get_by_role('button',name='Nächste Kammer').click(timeout=5000)
                        page.get_by_role('button',name='Zurück zur Lehre').click();assert page.locator('.vcm').count()==0
                        assert page.evaluate("[...document.querySelectorAll('#controls select')].map(s=>s.value)")==held
                    fill(page,values)
                    page.locator('#submit').click()
                    page.wait_for_function("document.getElementById('notice').textContent==='Forschungsprüfung bestätigt.'",timeout=30000)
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
