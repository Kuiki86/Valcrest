from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for width in [320,385,820,1280]:
  p=b.new_page(viewport={'width':width,'height':820},reduced_motion='reduce')
  p.set_default_timeout(3000)
  p.goto(Path('Valcrest_Arkanum.html').resolve().as_uri())
  def enter(sel):
   for k in range(90):
    if p.evaluate('s=>document.activeElement===document.querySelector(s)',sel):break
    p.keyboard.press('Tab')
   else:raise AssertionError(sel)
   assert p.evaluate('''() => {
    const a=document.activeElement, r=a.getBoundingClientRect(), c=getComputedStyle(a);
    return (c.outlineStyle!=='none' || c.boxShadow!=='none') &&
      r.width>0 && r.left>=-1 && r.right<=innerWidth+1 &&
      document.documentElement.scrollWidth<=innerWidth+1;
   }'''),sel
   p.keyboard.press('Enter')
  for key in [4,4,8]:
   enter('[aria-label="'+str(key)+' Ringe"]');enter('#next')
  enter('#view button:nth-of-type(5)');enter('#view button:nth-of-type(6)')
  lights=['Licht' in x for x in p.locator('#trace p').all_inner_texts()]
  k={(True,False):0,(True,True):1,(False,True):2,(False,False):3}[tuple(lights)]
  enter('#parts button:nth-of-type('+str(k+1)+')');enter('[data-why="gap"]')
  enter('nav button:nth-child(5)')
  for n,a in [(2,3),(1,2),(3,4)]:
   for _ in range(n):enter('#take0');enter('#take1')
   enter('#commit');enter('#answerScale button:nth-of-type('+str(a)+')')
   if a!=4:enter('#more')
  assert p.evaluate('[0,1,2,3,4].every(n=>solved.has(n))')
  enter('nav button:nth-child(6)')
  for n in (4,3,2):
   enter('[data-step="'+str(n)+'"]');enter('#advance')
  for n in (2,4,1):
   for _ in range(n):enter('[data-step="1"]')
   enter('#advance')
  for n in (3,2,6):
   enter('[data-step="1"]');enter('[data-step="2"]')
   enter('[data-price="'+str(n)+'"]');enter('#advance')
  assert p.evaluate('solved.size===8')
  print('PASS Tab and Enter, chapters 1–8',width)
  p.close()
 b.close()
