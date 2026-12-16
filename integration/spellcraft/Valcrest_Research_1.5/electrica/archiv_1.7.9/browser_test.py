import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [360,820,1280]:
  p=b.new_page(viewport={'width':width,'height':800})
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto(Path('Valcrest_Electrica.html').resolve().as_uri())
  for i,key in enumerate([4,4,8]):
   assert p.locator('#check').is_disabled()
   for value in [2,12,key]:
    p.get_by_role('button',name=f'{value} Ω',exact=True).click(timeout=1500)
    p.locator('#check').click()
    assert p.locator('#next').count()==int(value==key)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('#next').click()
  assert not errors,errors
  print('PASS Chromium',width)
 b.close()
