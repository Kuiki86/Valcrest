import json, pathlib, re
here=pathlib.Path(__file__).parent
p=here if (here/'FUSIONSREGISTER_AUDIT_1.6.json').exists() else here.parent
core=(p.parent/'Valcrest_Research_1.5/core.js').read_text()
a=json.loads((p/'FUSIONSREGISTER_AUDIT_1.6.json').read_text()); b=json.loads((p/'ALTPROFILE_ZUORDNUNG_1.6.1.json').read_text())
# Transcribed from fixed host snapshot CORES, 01-basis.js L323–369.
rows='''funke|Funke|2|dmg|feuer
frostsplitter|Frostsplitter|2|dmg|frost
arkanschild|Arkaner Schild|2|shield|arkan
fluchnadel|Fluchnadel|1|dmg|schatten
segensklinge|Segensklinge|1|coat|licht
giftklinge|Giftklinge|1|coat|natur
funkenkugel|Funkenkugel|2|dmg|blitz
trugbild|Trugbild|1|dmg|arkan
blutpakt|Blutpakt|2|dmg|blut
loafluch|Loa-Fluch|2|dmg|schatten
rattenschwarm|Rattenschwarm|2|dmg|natur
heiligeslicht|Heiliges Licht|2|heal|licht
natur_heilung|Lebenskraft|2|heal|natur
klingensturm|Klingensturm|2|dmg|wind
runenwall|Runenwall|2|shield|erde
tiergeist|Tiergeist|2|dmg|natur
jaegermal|Jägermal|1|dmg|erde
feuerball|Feuerball|4|dmg|feuer
verwirrung|Verwirrung|2|dmg|arkan
todesgriff|Todesgriff|3|dmg|schatten
dornen|Dornenranken|3|dmg|natur
hexblitz|Hextech-Blitz|3|dmg|blitz
leerenblick|Leerenblick|3|dmg|leere
lebensband|Lebensband|2|heal|blut
sturmruf|Sturmruf|3|dmg|wind
steinhaut|Steinhaut|2|shield|erde
zeitriss|Zeitriss|3|dmg|arkan
zeitschleife|Zeitschleife|4|heal|arkan
hast|Hast|4|haste|arkan
kraftstoss|Kraftstoß|2|dmg|arkan
kraftzug|Kraftzug|2|dmg|arkan
schwebefeld|Schwebefeld|4|levit|wind
schwerefeld|Schwerefeld|3|dmg|erde
umlenkfeld|Umlenkfeld|3|deflect|wind
implosion|Implosion|4|dmg|erde'''
legacy=[]
for l in rows.splitlines():
 i,n,m,k,e=l.split('|');legacy.append(dict(id=i,name=n,mana=int(m),kind=k,element=e,status='legacy'))
assert [x['id'] for x in legacy]==a['legacy_base']
new=[dict(id=i,name=n,mana=int(m),school=s,status='concept_approved') for i,n,s,m in re.findall(r"\['(\d{3})','([^']+)','([^']+)',(\d+)\]",core)]
for i,n,m in [('019','Segen der Vitalität',4),('ERK-01','Arkane Analyse',2),('ERK-02','Sphärensensorik',3),('ERK-03','Sphärenortung',4),('G-023','Gestaltwandlung',5),('G-026','Wesenbeschwörung',6),('G-034','Schallweben',3)]:new.append(dict(id=i,name=n,mana=m,status='concept_approved'))
assert [x['id'] for x in new]==a['new_base']
# Only requirements explicitly documented. A missing requirement is not a permission.
req={'001':[['trugbild',3]],'003':[['todesgriff',3]],'004':[['arkanschild',5]],'005':[['verwirrung',3]],'006':[['kraftstoss',3],['kraftzug',3]],'007':[['trugbild',4]],'008':[['jaegermal',2]],'009':[['runenwall',2]],'011':[['leerenblick',5]],'016':[['steinhaut',1]],'018':[['verwirrung',2]],'ERK-02':[['ERK-01',1]],'ERK-03':[['ERK-02',2]],'G-023':[['tiergeist',3],['steinhaut',2]],'G-026':[['rattenschwarm',3]],'G-034':[['kraftstoss',2]]}
for x in new:
 x['requirements']=req.get(x['id'],[]);x['minCharacterLevel']=10 if x['id'] in ['004','011'] else None
 x['execution']='not_implemented';x['modifierPolicy']='pending'
# Explicit fixed form only; not permission for additional variants or modifiers.
for x in new:
 x['fixedForm']={'015':'strahl','016':'beruehrung','003':'beruehrung','009':'beruehrung','G-023':'selbst','ERK-02':'selbst'}.get(x['id'])
oldfusion=[]
for l in '''feuersturm|Feuersturm|feuer|wind|3
seelenfrost|Seelenfrost|frost|schatten|3
dampfstoss|Dampfstoß|feuer|frost|3
gewitter|Gewitter|blitz|wind|3
lavastrom|Lavastrom|feuer|erde|3
giftnebel|Giftnebel|natur|wind|2
heiligfeuer|Heiliges Feuer|licht|feuer|3
leerenblitz|Leerenblitz|leere|blitz|3
blutdornen|Blutdornen|blut|natur|2
sternenfall|Sternenfall|licht|arkan|4'''.splitlines():
 i,n,e,f,m=l.split('|');oldfusion.append(dict(id=i,name=n,elements=[e,f],mana=int(m),kind='dmg',element={'dampfstoss':'wind','sternenfall':'arkan','heiligfeuer':'licht','blutdornen':'blut'}.get(i,e),status='legacy'))
# A pair key is unordered, cost roles are explicitly kept in source order.
for x in a['explicit_pairs']:
 x['id']='pair:'+':'.join(sorted(x['cores']));x['execution']='not_implemented';x['modifierPolicy']='pending'
 if x['name']=='Sphärenkonter': x['requiredFusions']=['pair:004:ERK-02','pair:011:schwebefeld']
 if x['name']=='Sonic Boom':x['fixedForm']='kegel'
data=dict(version='1.6.2',snapshot=a['legacy_snapshot'],cores=legacy+new,legacyElementFusions=oldfusion,pairs=a['explicit_pairs'],variants=a['variants'],rejected=a['rejected'],pendingProfiles=b['profiles'],forms='geschoss strahl kegel flaeche beruehrung falle waffe wirbel schlange drache selbst'.split(),runes='spaltung echo kette umkehr blutzoll siphon weite stille verzoegerung bindung resonanz ueberladung'.split(),masterRunes=['Sphärische Verbindung','Brillanz','Cataclym'],traits={'rauch':['feuer'],'rauchlos':['feuer'],'glut':['feuer'],'eisnebel':['frost'],'splitter':['frost','erde'],'lautlos':['blitz','wind','arkan','schatten'],'blendend':['licht'],'furcht':['schatten','leere'],'gift':['natur'],'durst':['blut'],'refl_phys':['shield'],'refl_mag':['shield'],'spiegel':['shield'],'dornen':['shield'],'sanft':['heal']},pendingDecisions=['legacyMasteryMapping','altProfileAssignments','manaRangeF033','manaRangeF036','newModifierMatrix','hostMigration'])
data['version']='1.7.11'
assert not any(c['id']=='leichenexplosion' or c['name']=='Leichenexplosion' for c in data['cores'])
data['cores'].append(dict(id='leichenexplosion',name='Leichenexplosion',mana=3,school='Voodoo / Nekromantie',
 status='concept_approved',requirements=[['todesgriff',3]],minCharacterLevel=None,execution='local_combat',modifierPolicy='pending',fixedForm='flaeche'))
assert not any(c['id']=='tiersprache' or c['name']=='Tiersprache' for c in data['cores'])
data['cores'].append(dict(id='tiersprache',name='Tiersprache',mana=2,school='Naturmagie',status='concept_approved',
 requirements=[['tiergeist',2]],minCharacterLevel=None,execution='local_world_combat',modifierPolicy='pending',fixedForm='selbst'))
for item in data['cores']:
 if item['id']=='003': item['school']='Voodoo / Nekromantie'
 if item['id']=='010': item['name']='Arkane Waffenschöpfung'
old=next(x for x in data['pendingProfiles'] if x['audit_id']=='ALT-001')
data['pendingProfiles'].remove(old)
for name,cores,extra in [('Brennauge',['008','heiligeslicht'],{}),(old['name'],old['suggested_cores'],dict(minimumCoreRank=3,origin='ALT-001')),('Totenweihe',['009','heiligeslicht'],{})]:
 key='pair:'+':'.join(sorted(cores))
 assert not any(set(x['cores'])==set(cores) for x in data['pairs'])
 data['pairs'].append(dict(id=key,name=name,cores=cores,group=cores[0],status='concept_approved',execution='local_combat',modifierPolicy='pending',**extra))
data['version']='1.7.15'
for origin,route,palette,motif,*details in json.loads((here/'wave15.json').read_text()):
 if origin.startswith('ALT'):
  candidate=next(x for x in data['pendingProfiles'] if x['audit_id']==origin)
  data['pendingProfiles'].remove(candidate)
  name=candidate['name']
  cores=candidate['suggested_cores']
  if origin in ['ALT-051','ALT-066','ALT-071']: cores=list(reversed(cores))
 else: _,name,cores=details
 key='pair:'+':'.join(sorted(cores))
 shared=origin in ['ALT-029','ALT-051','ALT-036','ALT-066','ALT-043','ALT-047','ALT-071']
 code=key+':'+origin if shared else key
 data['pairs'].append(dict(id=code,cores=cores,origin=origin,name=name,group='wave15',
  route=route,status='concept_approved',execution='local_combat',modifierPolicy='pending',
  **({'element':details[0]} if route=='weapon' else {})))
(here/'registry.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
