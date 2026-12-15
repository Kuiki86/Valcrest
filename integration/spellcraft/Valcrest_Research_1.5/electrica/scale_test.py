from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [385,320,820,1280]:
  p=b.new_page(viewport={'width':width,'height':820},has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(2500)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(Path('Valcrest_Runenwaage.html').resolve().as_uri())
  assert not errors,errors
  if width==385:p.screenshot(path='/tmp/scale.png',full_page=True)
  for i,(pairs,answer) in enumerate([(2,3),(1,2),(3,4)]):
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.tap('#take0')
   assert 'Rechts schwerer' in p.inner_text('#caption') and p.is_disabled('#commit')
   p.tap('#give0');p.tap('#take1')
   assert 'Links schwerer' in p.inner_text('#caption')
   p.tap('#undo')
   for k in range(pairs):
    p.tap('#take0');p.tap('#take1');p.press('#commit','Enter')
   assert p.is_visible('#answerScale')
   p.tap('#undo');p.tap('#take0');p.tap('#take1');p.tap('#commit')
   buttons=p.locator('#answerScale button')
   buttons.first.tap()
   assert 'Versuche' in p.inner_text('#message')
   buttons.nth(answer-1).tap()
   assert 'Genau' in p.inner_text('#message')
   p.tap('#book summary')
   assert 'x = '+str(answer) in p.inner_text('#notes')
   p.tap('#book summary')
   if i<2:p.tap('#more')
  assert p.evaluate('solved.has(4)') and not errors,errors
  print('OK 3 Aufgaben',width)
  p.close()
 b.close()
