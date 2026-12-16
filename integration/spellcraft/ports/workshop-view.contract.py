"""Isolated Chromium verification of the existing-workshop callback UI."""
from pathlib import Path
import base64, json, os, subprocess
from playwright.sync_api import sync_playwright, expect
ports=Path(__file__).resolve().parent
module_url="data:text/javascript;base64,"+base64.b64encode((ports/"views.mjs").read_bytes()).decode()
prompts=json.loads(subprocess.check_output(['node','-e',"const t=require('./Valcrest_Research_1.5/electrica/trials');const {left,arm,right}=t.weigh(0,1),{target}=t.mirror(0,1),{all,lamp}=t.nodeRead(0);console.log(JSON.stringify([{trial:'weigh',prompt:{left,arm,right},answer:4},{trial:'mirror',prompt:{target},answer:3},{trial:'nodeRead',prompt:{all,lamp},answer:3}]))"],cwd=ports.parent))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
    for width in [385,1280]:
        page=browser.new_page(viewport={'width':width,'height':820})
        errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        for trial in prompts:
            page.set_content('<meta charset=utf-8><button id="open">Werkstatt</button><main></main>')
            page.locator('#open').focus()
            page.evaluate("""async ({trial,prompt,module_url})=>{const {mountWorkshopTrial}=await import(module_url);window.requests=[];let resolve;window.release=x=>resolve(x);mountWorkshopTrial(document.querySelector('main'),{attemptId:'a1',trial,prompt:{...prompt,secret:'SECRET'}},{newId:()=>`q${requests.length+1}`,submitAnswer:q=>{requests.push(q);return new Promise(r=>resolve=r);}})}""",{**trial,"module_url":module_url})
            section=page.locator('[data-spellcraft-trial]');expect(section.locator('h2')).to_be_focused()
            assert 'SECRET' not in section.inner_html()
            inp=section.get_by_role('spinbutton');btn=section.get_by_role('button',name='Prüfen')
            inp.fill('1');btn.click();expect(btn).to_be_disabled();expect(inp).to_be_disabled()
            page.evaluate("document.querySelector('form').dispatchEvent(new Event('submit',{cancelable:true}))")
            assert page.evaluate('requests.length')==1
            page.evaluate("release({attemptId:'a1',status:'incorrect',retryAllowed:true})");expect(inp).to_be_enabled();expect(inp).to_be_focused()
            inp.fill(str(trial['answer']));inp.press('Enter');expect(btn).to_be_disabled()
            assert page.evaluate('requests[1]')=={'requestId':'q2','attemptId':'a1','answer':trial['answer']}
            page.evaluate("release({attemptId:'a1',status:'completed',retryAllowed:false})");expect(section.get_by_role('status')).to_have_text('Aufgabe abgeschlossen.');expect(btn).to_be_disabled()
            page.keyboard.press('Escape');expect(section).to_have_count(0);expect(page.locator('#open')).to_be_focused();assert not errors,errors
            print('PASS',width,trial['trial'])
        page.close()
    browser.close()

# Actual view's optional host-backed hints, with no automatic reveal or fourth level.
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':385,'height':820})
    page.set_content('<main></main>')
    page.evaluate("""async module_url=>{const {mountWorkshopTrial}=await import(module_url);
     window.helpRequests=[];let release;window.releaseHelp=x=>release(x);
     mountWorkshopTrial(document.querySelector('main'),{attemptId:'a1',trial:'weigh',prompt:{left:2,arm:2,right:1},helpLevel:0},{
      newId:()=>`hint${helpRequests.length+1}`,submitAnswer:async()=>{throw Error('unexpected');},
      requestHelp:q=>{helpRequests.push(q);return new Promise(r=>release=r);}
     });}""",module_url)
    one=page.get_by_role('button',name='I · Denkanstoß',exact=True)
    two=page.get_by_role('button',name='II · Erkenntnis',exact=True)
    three=page.get_by_role('button',name='III · Lösungsweg',exact=True)
    expect(two).to_be_disabled();expect(three).to_be_disabled()
    one.click();expect(page.get_by_role('button',name='Prüfen')).to_be_disabled()
    page.evaluate("releaseHelp({attemptId:'a1',helpLevel:1,dialogue:{level:1,mentorName:'Mutter Wispel',title:'Denkanstoß',text:'Beobachte den Hebelarm.'}})")
    expect(two).to_be_enabled();expect(three).to_be_disabled()
    expect(page.get_by_text('Mutter Wispel – Denkanstoß: Beobachte den Hebelarm.')).to_be_visible()
    two.click();page.evaluate("releaseHelp({attemptId:'a1',helpLevel:2,dialogue:{level:2,mentorName:'Mutter Wispel',title:'Erkenntnis',text:'Vergleiche Drehmomente.'}})")
    expect(three).to_be_enabled();three.click()
    page.evaluate("releaseHelp({attemptId:'a1',helpLevel:3,dialogue:{level:3,mentorName:'Mutter Wispel',title:'Lösungsweg',text:'Teile das Drehmoment durch die Gewichtskraft.'}})")
    expect(page.get_by_role('button',name='Prüfen')).to_be_enabled()
    assert page.evaluate('helpRequests.map(q=>q.level)')==[1,2,3]
    assert page.locator('fieldset button').count()==3
    browser.close()
    print('PASS native workshop view three explicit mentor help levels')
