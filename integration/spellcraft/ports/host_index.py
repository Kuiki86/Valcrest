"""Rebuild at a checked-out host revision. Never execute host source."""
from pathlib import Path
import re, json, ast, subprocess, sys
base=Path(__file__).resolve().parents[3]
def git(*args):
 return subprocess.check_output(['git','-C',str(base),*args],text=True)
ref=sys.argv[1]
src=git('show',ref+':data/app/01-basis.js')
world=git('show',ref+':data/app/03-fortschritt-welt.js')
environment={}
for table in ['WX','SEAS']:
 line=re.search(r'^const '+table+r'=(.*);$',world,re.M)[1]
 environment[table]=sorted(set(re.findall(r'(\w+):-?\d+',line)))
 assert environment[table]
files=set(git('ls-tree','-r','--name-only',ref).splitlines())
schools=ast.literal_eval(re.search(r'^const SCHOOLS=(.*);$',src,re.M)[1])
cores=src.split('const CORES={')[1].split('};')[0]
host={}
for key,body in re.findall(r"(\w+):\{n:([^{}]+?)\}",cores):
 school=re.search(r"sc:'([^']+)'",body)[1]
 host[key]=dict(school=school,mana=int(re.search(r'\bm:(\d+)',body)[1]),element=re.search(r"el:'([^']+)'",body)[1])
 condition=re.search(r"\bcond:'([^']+)'",body)
 dice=re.search(r"\bdc:(\[[0-9, ]+\])",body)
 host[key]['native']=dict(kind=re.search(r"\bk:'([^']+)'",body)[1],element=host[key]['element'],
  dice=ast.literal_eval(dice[1]) if dice else None,condition=condition[1] if condition else None)
assert len(host)==45,len(host)
# Only subjects with an explicit core from this school are mapped.
mentors={}
for row in src.split('const SUBJ={')[1].split('};')[0].splitlines():
 m=re.search(r",\s*'([^']+)',\{cores:\[([^\]]+)\]",row)
 if not m: continue
 slug=m[1].lower().replace('die hüterin','hueterin').replace(' ','-')
 npc='npc_'+slug
 if 'img/'+npc+'.webp' not in files:continue
 for k in ast.literal_eval('['+m[2]+']'):
  mentors.setdefault(host[k]['school'],set()).add(npc)
if 'img/npc_mutter-wispel.webp' in files and 'Mutter Wispel' in src:mentors['Kraftwirken']={'npc_mutter-wispel'}
def graphic(element):
 key='fx_'+element
 assert 'img/'+key+'.webp' in files, (key,base, list(files)[:2])
 return key
rows=[dict(id=k,name=name,kind='magic',assetId=graphic(el),mentorIds=sorted(mentors.get(name,[]))) for k,name,el,_ in schools]
for k,disc in re.findall(r"(\w+):\['[^']+','[^']+','(\w+)'\]",src.split('const MENTORS={')[1].split('};')[0]):
 rows.append(dict(id=disc,kind='combat',assetId=graphic('phys'),mentorIds=[k]))
assert len(rows)==25
print(json.dumps(dict(revision=git('rev-parse',ref).strip(),schools=rows,cores=host,environment=environment),ensure_ascii=False,indent=2))
