from pathlib import Path
import os,re
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [320,385,820,1280]:
  p=b.new_page(viewport={'width':width,'height':820},has_touch=True)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.set_default_timeout(2200)
  def load(name):p.goto(Path(name).resolve().as_uri())
  def check():
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   body=p.locator('body').inner_text()
   assert not re.search(r'Ω|\d\s*[AV]\b|Spannung|Stromstärke|Ampere|Widerstand|Schaltung',body),body
  load('Valcrest_Arkanum.html')
  p.tap('#sound');assert p.locator('#sound').inner_text()=='Klang an'
  for i,key in enumerate([4,4,8]):
   p.tap('#hint summary'); check()
   for value in [2,4,8,12]:
    p.get_by_role('button',name=f'{value} Ringe',exact=True).tap()
    check()
    p.evaluate("Promise.all(document.getAnimations().map(a=>a.finished))")
    offsets=p.evaluate('''() => {
      const centre=el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]};
      const targets=[...document.querySelectorAll('.target-notch')].map(centre);
      return [...document.querySelectorAll('.needle circle')].map((e,i)=>centre(e).map((v,j)=>v-targets[i][j]));
    }''')
    assert len(offsets)==2 and abs(offsets[0][1]-offsets[1][1])<.2,offsets
    for x,y in offsets:
     if value==key:assert abs(x)<.2 and abs(y)<.2,offsets
     else:assert y<-2 if value<key else y>2,offsets
    assert p.locator('#choices button[aria-pressed=true]').get_attribute('aria-label')==f'{value} Ringe'
    assert p.locator('#next').count()==int(value==key)
    p.tap('#book summary')
    assert str(value)+' Ω' in p.locator('#notes').inner_text()
    p.tap('#book summary')
   p.get_by_role('button',name=f'{key} Ringe',exact=True).tap();p.tap('#next')
  assert p.locator('#explore').is_visible() and not p.locator('#solve').is_visible()
  load('Valcrest_Electrica_009.html')
  for i in range(4):
   p.evaluate('i=>{fault=i;startGate()}',i)
   assert p.evaluate("fault")==i
   def probe(n):p.locator('#view button').nth(n).tap()
   probe(4);probe(6);check()
   assert 'Zwei Wächter' in p.locator('#message').inner_text()
   p.tap('#reset');assert p.evaluate("fault")==i,(i,p.evaluate("fault"));probe(4);probe(5)
   lights=['Licht' in x for x in p.locator('#trace p').all_inner_texts()]
   k={(True,False):0,(True,True):1,(False,True):2,(False,False):3}[tuple(lights)]
   assert not p.locator('#explore').is_visible() and p.locator('#solve').is_visible()
   assert i==k,(i,k,p.locator("#trace").inner_text(),errors)
   p.locator('#parts button').nth(k).tap()
   for value in ['all','equal','gap']:
    p.tap(f'[data-why="{value}"]');check()
    assert p.locator('#again').is_visible()==(value=='gap')
   p.tap('#book summary')
   assert '1,5 A' in p.locator('#notes').inner_text()
   p.tap('#book summary');p.tap('#again');assert p.evaluate('fault')!=i
   p.evaluate('i=>{fault=i;startGate()}',i);probe(i)
   assert p.locator('#solve').is_visible()
   p.locator('#parts button').nth((i+1)%4).tap();p.tap('[data-why="gap"]')
   assert not p.locator('#explain').is_visible() and not p.locator('#again').is_visible()
  assert not errors,errors
  print('PASS Chromium Touch',width,'12 Steineinsätze mit Punktpositionen, 4 Wächter, Klang, Hilfen und Buch')
  p.close()
 b.close()
