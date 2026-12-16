#!/usr/bin/env python3
"""Rebuild an evidence-based catalogue from the instrumented regression, not concept flags."""
import collections, csv, json, pathlib
P=pathlib.Path(__file__).resolve().parent
load=lambda name:json.loads((P/name).read_text())
r=load('registry.json'); v=load('visual_profiles.json'); old=load('EXECUTION_STATUS_1.6.36.json')
trace=[json.loads(x) for x in (P/'AUDIT_TRACE_1.7.15.jsonl').read_text().splitlines()]
by=collections.defaultdict(list)
for t in trace: by[t['variant'] or t['spellId']].append(t)
# Explicit work queue, preserving only registered, approved entries; no proposed recipe activated.
waves=[('1.7.11','Brennauge',['pair:008:heiligeslicht']),('1.7.10','Leichenexplosion',['leichenexplosion']),('1.7.9','Tiersprache',['tiersprache']),('1.7.8b','Totenweihe',['pair:009:heiligeslicht']),('1.7.8b','Verschleiertes Auge',['pair:008:trugbild']),('1.7.3','Rune, Permission & Sensor',['002','009','008','pair:002:ERK-02','pair:009:ERK-03','pair:002:ERK-03']),('1.7.4','Infection & Behavior',['003','005','018']),('1.7.5','Manipulation & Attributes',['006','010']),('1.7.6','Transformation',['G-023','pair:G-023:trugbild','pair:G-023:steinhaut','pair:G-023:sturmruf','pair:G-023:natur_heilung']),('1.7.7','Perception Fusions',['pair:ERK-02:jaegermal','pair:ERK-02:ERK-03','pair:ERK-03:jaegermal','pair:008:ERK-03','pair:011:ERK-03','pair:ERK-01:ERK-03']),('1.7.8','Arcane Strengthening',['012'])]
queue={k:(n,m) for n,m,ids in waves for k in ids}; assert sum(len(ids) for _,_,ids in waves)==len(queue)
oldmap={x['id']:x for x in old['entries']}
names={'V-024':'Unsichtbarkeit / Schleier','V-027':'Totenhebung'}
entries=[]
for group in ('cores','legacyElementFusions','pairs','variants'):
 for x in r[group]:
  k=x['id']; ev=by[k]; legacy=x.get('status')=='legacy'; profile=v.get(k,{})
  status='legacy_host_unverified' if legacy else ('local_positive_test' if ev else 'approved_no_local_cast')
  route=('central_cast' if any(t['module']=='cast_engine' for t in ev) else 'prepared_reaction' if any(t['method']=='prepare' for t in ev) else 'world_ritual_begin' if any(t['method']=='begin' for t in ev) else 'module_only' if ev else None)
  entries.append(dict(id=k,name=x.get('name',names.get(k,k)),group=group,approval='legacy' if legacy else 'concept_approved',status=status,route=route,observedRanks=sorted({t['rank'] for t in ev if t['rank'] is not None}),testSuites=sorted({t['suite'] for t in ev}),observedCalls=len(ev),modules=sorted({t['module'] for t in ev}),priorDetail='new_in_1.7.15' if x.get('group')=='wave15' else oldmap.get(k,{'status':'new_in_1.7.12' if k=='pair:008:heiligeslicht' else 'new_in_1.7.10' if k=='leichenexplosion' else 'new_in_1.7.9' if k=='tiersprache' else 'new_in_1.7.8b'})['status'],manaBase=x.get('mana'),costRule='canonical_pair_formula' if group=='pairs' or k=='V-027' else 'parent_cost_5' if k=='V-024' else 'registered_base_cost',costObservationsMatch=all(t['charged']==t['expected'] for t in ev) if ev else None,vfxProfile=profile.get('effectId'),vfxRenderStatus=profile.get('renderStatus'),wave='1.7.15' if x.get('group')=='wave15' else queue.get(k,(None,None))[0],engine=x.get('route') if x.get('group')=='wave15' else queue.get(k,(None,None))[1],live=False))
ids={e['id'] for e in entries}; assert len(entries)==len(ids)==153
assert ids==set(v)==set(oldmap)|{p['id'] for p in r['pairs'] if p.get('group')=='wave15'}|{'pair:008:heiligeslicht','leichenexplosion','tiersprache','pair:008:trugbild','pair:009:heiligeslicht'}; assert set(by)<=ids
assert all(t['expected']==t['charged'] for t in trace)
remaining=set()
assert {e['id'] for e in entries if e['status']=='approved_no_local_cast'}==remaining
assert all(x['status']=='proposal_pending_approval' for x in r['pendingProfiles'])
assert not ids.intersection(r['rejected']); assert len(r['pendingProfiles'])==54
assert sum(e['status']=='local_positive_test' for e in entries)==108
assert all(e['route']!='module_only' for e in entries)
assert len({x['effectId'] for x in v.values()})==153
assert all(x['renderStatus']=='not_integrated' for x in v.values())
counts=collections.Counter(e['status'] for e in entries); routes=collections.Counter(e['route'] for e in entries if e['route'])
report={'version':'1.7.15','source':'1.6.36 registry and instrumented regression with 1.7.0 magnetism router fix and 1.7.1 illusion and 1.7.2 spatial cast; signal fusions and transformations through 1.7.7, central 012 cast in 1.7.8 and eight local adapters in 1.7.8a plus consecration and veiled eye in 1.7.8b, animal speech in 1.7.9 and corpse burst in 1.7.10 and burning eye in 1.7.12 plus wave 3 in 1.7.15 (cast coverage only)','scope':'local synthetic tests only; observed calls may include nested wrappers, not unique cast transactions; reaction preparation and ritual start are not instant casts','counts':dict(counts),'routes':dict(routes),'traceCalls':len(trace),'costMismatches':0,'pendingProfiles':54,'entries':entries,'waves':[{'version':n,'engine':m,'ids':ks} for n,m,ks in waves]}
(P/'EXECUTION_AUDIT_1.7.15.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
with (P/'ZAUBERKATALOG_AUDIT_1.7.15.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=entries[0].keys(),delimiter=';',lineterminator='\n');w.writeheader();w.writerows({k:', '.join(map(str,val)) if isinstance(val,list) else val for k,val in e.items()} for e in entries)
lines=['# Ausführungsmatrix 1.7.15','Lokaler Prototyp. Positive Beobachtungen sind keine vollständige Umsetzung aller Varianten und keine Live-Freigabe. Alte Registerfelder bleiben unverändert; hier ist die aktuellere Ausführungsevidenz.','', '| ID | Name | Status | Route | beobachtete Ränge | Testdateien | Welle |','|---|---|---|---|---|---|---|']
for e in entries: lines.append('| '+' | '.join(str(x or '—') for x in [e['id'],e['name'],e['status'],e['route'],', '.join(map(str,e['observedRanks'])),', '.join(e['testSuites']),e['wave']])+' |')
lines+=['','## Offene Wirkprofile','54 Altprofile aus ALTPROFILE_ZUORDNUNG_1.6.1.json bleiben außerhalb der 153 Einträge. ALT-001 ist als pair:008:trugbild übernommen.','Vier separat erfasste Alt-UTIL-Enthüllungszauber sind nicht Teil dieses Registers; Hostprüfung erforderlich.','', '## Arbeitsreihenfolge (Plan, keine neue Abnahme)']
for n,m,ks in waves:lines+=['',f'### {n} – {m} ({len(ks)})',', '.join(f'{k} {next(e["name"] for e in entries if e["id"]==k)}' for k in ks)]
(P/'ZAUBERKATALOG_AUDIT_1.7.15.md').write_text('\n'.join(lines)+'\n')
print('AUDIT PASS: 153 IDs; 108 observed / 0 approved without cast / 45 legacy; 54 pending; 153 semantic VFX profiles; '+str(len(trace))+' observed mana deductions, zero deviations; '+str(dict(routes)))
