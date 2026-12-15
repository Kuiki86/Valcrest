from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [385,320,820,1280]:
  p=b.new_page(viewport={'width':width,'height':820},has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(2200)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(Path('Valcrest_Nexus.html').resolve().as_uri())
  assert not errors,errors
  def click(q):
   if width in (320,820):p.press(q,'Enter')
   else:p.tap(q)
  for i,solutions in enumerate([[4,3,2],[3,5,2],[3,2,6]]):
   for j,ans in enumerate(solutions):
    assert not errors,errors
    if width==385 and not j:p.screenshot(path='/tmp/nexus'+str(i)+'.png',full_page=True)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    click('#restart')
    if i==0:click('[data-step="%s"]'%ans)
    if i==1:
     for k in range(ans-1):click('[data-step="1"]')
    if i==2:
     click('[data-step="1"]');assert not p.is_visible('#guess')
     click('[data-step="2"]');click('[data-price="1"]');assert not p.is_visible('#advance')
     click('[data-price="%s"]'%ans)
    assert 'Gelöst' in p.inner_text('#caption')
    click('#advance')
  p.reload()
  assert p.evaluate('[5,6,7].every(k=>solved.has(k))')
  assert not errors,errors
  print('PASS 9 stages, persistence',width)
  p.close()
 b.close()
