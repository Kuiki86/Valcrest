import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [360,820,1280]:
  p=b.new_page(viewport={'width':width,'height':800})
  p.set_default_timeout(2000)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto(Path('Valcrest_Electrica_009.html').resolve().as_uri())
  for i in range(4):
   p.evaluate('i=>{fault=i;reset()}',i)
   def click(key): p.locator('#probes').get_by_role('button',name=key,exact=True).click()
   click('AB');click('CD')
   assert 'Mehrdeutig' in p.locator('#readout').inner_text()
   p.locator('#reset').click()
   click('AB');click('BC')
   first,second=p.locator('#readout').inner_text().split('·')
   key={ (True,False):'A',(True,True):'B',(False,True):'C',(False,False):'D'}['12' in first,'12' in second]
   assert key=='ABCD'[i]
   p.locator('#parts').get_by_role('button',name=key,exact=True).click()
   for value in ['equal','gap']:
    p.select_option('#reason',value);p.locator('#repair').click()
    assert p.locator('#again').is_visible()==(value=='gap')
   assert '1,5 A' in p.locator('#feedback').inner_text()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('#again').click()
   assert p.evaluate('fault')!=i
  assert not errors,errors
  print('PASS alle vier Fehlerorte, Chromium',width)
 b.close()
