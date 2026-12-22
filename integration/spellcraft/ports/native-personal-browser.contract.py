"""Decision 60, family 1 in the real game: a save with a personal
experimental Flammenschild (granted through the real Discovery runtime in
Node: fusion discovery Arkanschild + Funke, solved lessons, research
completion, rediscovery). Spellbook card -> combat -> spell menu -> cast ->
element shield absorbs fire damage -> save and reload during combat ->
shield persists. Requires ARCANE_RESEARCH_SHA."""
import json, os, subprocess, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ports=Path(__file__).resolve().parent
host=Path(sys.argv[1]).resolve()
assert os.environ.get('ARCANE_RESEARCH_SHA'),'ARCANE_RESEARCH_SHA required'
bundle=host/'data/spellcraft-workshop-runtime.mjs'
subprocess.check_call(['node',str(ports/'build-workshop-browser.cjs'),str(bundle)])
source=r"""
import {createRequire} from 'node:module';
const require=createRequire(process.argv[1]+'/x.js'),root=process.argv[1];
globalThis.ValcrestSpellcraftNativePrimitives=require(root+'/data/spellcraft-native-primitives.js');
const b=await import(root+'/data/spellcraft-workshop-runtime.mjs');
const arc=root+'/integration/arcane-research/core',models=[require(arc+'/arcana/model'),require(arc+'/mechanica/model'),require(arc+'/labs/core')];
for(const n of ['mechanica','electrica','optica','alchemica','thermica','materia','vitalis'])require(arc+'/labs/'+n);
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const g=require(root+'/tests/helpers/host.cjs').load(['newGame','persistInit','persistValid','tx','spellcraftNativeWorkshopPorts','spellcraftOpenLedgerSandbox','SUBJ','MATS','saveOriginal:save','flush','loadSave','lkey','EL'],{storage});
g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=1;
const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=480;s.present=[g.SUBJ.elementar[1]];
s.hero.mana=400;s.hero.cores=['funke','arkanschild'];s.spells=s.spells.filter(sp=>sp.core==='funke');for(const k of Object.keys(g.MATS))s.hero.mats[k]=40;s.spellcraft={revision:0};
s.log.push({who:'dm',text:'Magistra Sorrel erwartet dich in der Werkstatt.'});g.saveOriginal();
const p=g.spellcraftNativeWorkshopPorts(),game={...p.game,save:g.saveOriginal};
const host=b.createNativeDiscoveryHost({enabled:true,game,openIsolated:p.openIsolated,openLedgerSandbox:g.spellcraftOpenLedgerSandbox});
const shop=b.createNativeResearchWorkshop({enabled:true,game,openIsolated:p.openIsolated});
let n=0;const cmd=(type,extra={})=>({type,requestId:'r'+(++n),discoveryId:'D1',expectedSaveRevision:s.persist.revision,expectedRunId:s.persist.run_id,...extra});
await host.execute(cmd('create',{draft:{kind:'fusion',title:'Glutwall',intent:'Ein Schild aus Funken.',primarySchoolId:'hervor',schoolKind:'magic'}}));
for(let i=0;i<10;i++){const r=(await host.readScreen()).records[0],q=r.questions.find(q=>q.choices.length);if(!q)break;await host.execute(cmd('answer',{answer:{field:q.field,choiceId:(q.choices.find(c=>c.id==='cores:arkanschild.funke')??q.choices[0]).id}}));}
await host.execute(cmd('classify'));await host.execute(cmd('startResearch'));
for(let row;(row=shop.listResearch().rows.find(x=>x.discoveryId==='D1'));){s.min=480;s.hero.mana=400;
 const o=await shop.openResearch({requestId:'o'+(++n),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,discoveryId:'D1',planId:row.planId,assignmentId:row.assignmentId});
 const t=s.spellcraft.workshop.attempts[o.attemptId],m=models.find(m=>m.ids.includes(t.taskId));
 await shop.completeResearch({requestId:'c'+(++n),attemptId:o.attemptId,expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,answer:m.solve(m.generate(t.taskId,t.seed,false))[0]});}
await host.execute(cmd('researchComplete'));
let r=(await host.readScreen()).records[0];if(r.rediscovery?.status!=='available')throw Error('FIXTURE_NOT_READY');
await host.execute(cmd('rediscover'));r=(await host.readScreen()).records[0];if(r.rediscovery?.status!=='granted'||!s.spellcraft.personal?.D1)throw Error('FIXTURE_NOT_GRANTED');
// Fixture materials only: keep essences the spellbook can display.
for(const k of Object.keys(s.hero.mats))if(k.startsWith('ess_')&&!g.EL[k.slice(4)])s.hero.mats[k]=0;
g.saveOriginal();await g.flush();
console.log(JSON.stringify({save:JSON.parse(await g.loadSave(1)),key:g.lkey(1),name:r.rediscovery.name,core:r.rediscovery.core??null}));
"""
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',source,str(host)],cwd=host).decode().strip().splitlines()[-1])
shield=json.loads(subprocess.check_output(['node','-e',"const s=require(process.argv[1]),f=require(process.argv[2]);const x=s.make('pair:arkanschild:funke',1,'x');console.log(JSON.stringify({points:x.points,remaining:x.remaining,cost:f.quote('pair:arkanschild:funke',50,1,{master:false}),absorb:s.absorb(x,6,'feuer')}))",str(ports.parent/'valcrest_spellcraft_work/shield_engine.js'),str(ports.parent/'valcrest_spellcraft_work/fusion_engine.js')]))
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(host)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
seed='(()=>{const f='+json.dumps({'key':fixture['key'],'save':fixture['save']})+";if(!sessionStorage.getItem('pc-fixture')){localStorage.setItem(f.key,JSON.stringify(f.save));sessionStorage.setItem('pc-fixture','1');}})()"
try:
    with sync_playwright() as pw:
      for engine in os.environ.get('WORKSHOP_ENGINES','chromium').split(','):
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox']) if engine=='chromium' else pw.webkit.launch()
        context=browser.new_context(viewport={'width':390,'height':844},service_workers='block',has_touch=True,is_mobile=True)
        context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        page=context.new_page();errors=[]
        # WebKit reports the PWA update probe (index.html?vc_update=…) that a reload
        # cancels as a page error; it is unrelated to the game under test.
        page.on('pageerror',lambda e:None if 'vc_update=' in str(e) and 'access control checks' in str(e) else errors.append(str(e)))
        page.add_init_script(script=seed)
        def continue_slot():
            page.wait_for_function("typeof render==='function'&&typeof S!=='undefined'")
            page.evaluate("()=>{const b=document.createElement('button');b.dataset.a='continue';b.dataset.n='1';document.body.appendChild(b);b.click();b.remove();}")
            page.wait_for_function("U.screen==='game'&&!U.busy")
        page.goto(origin+'/index.html',wait_until='domcontentloaded');continue_slot()
        page.evaluate("()=>{U.view='spells';render();}")
        card=page.locator('.sb-native').filter(has_text='Spellcraft-Zauber')
        expect(card).to_contain_text(fixture['name']);expect(card).to_contain_text(str(shield['cost'])+' Mana')
        page.evaluate("()=>{closeModal();startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C();for(const e of c.en){e.hp=e.max=999;e.atk=-99;e.dmg=[0,1];e.db=0;e.ranged=false;}H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        btn=page.locator('[data-a="personalCast"]')
        expect(btn).to_have_count(1)
        mana=page.evaluate("()=>H().mana")
        btn.click()
        page.wait_for_function("!!C()&&!!C().spellcraftShield")
        got=page.evaluate("()=>({mana:H().mana,points:C().spellcraftShield.points,element:C().spellcraftShield.element})")
        assert got['mana']==mana-shield['cost'] and got['element']=='feuer' and got['points']==shield['points'],got
        hp=page.evaluate("()=>{C().shield=0;return H().hp}")
        page.evaluate("()=>hurtHero(6,'feuer',null)")
        after=page.evaluate("()=>({hp:H().hp,points:C().spellcraftShield?.points})")
        assert after['hp']==hp-shield['absorb']['remaining'] and after['points']==shield['absorb']['points'],after
        page.evaluate("async()=>{save();await flush();}")
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>!!S.combat&&S.combat.spellcraftShield?.points")==shield['absorb']['points']
        # Family 2 (decision 61): Arkane Stärkung from the lessons, attribute chosen in combat.
        page.evaluate("()=>{S.spellcraft.personal['lesson-012']={schemaVersion:1,source:'lesson',experimental:false,effectId:'012',name:'Arkane Stärkung',family:'strengthening',rank:1};H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        base=page.evaluate("()=>rc11EffectiveStat(H(),'INT')")
        page.locator('[data-a="personalPick"]').click()
        page.locator('#mbox [data-a="personalCast"][data-x="INT"]').click()
        page.wait_for_function("!!C().spellcraftBoost")
        boost=page.evaluate("()=>({int:rc11EffectiveStat(H(),'INT'),b:C().spellcraftBoost})")
        assert boost['int']==base+boost['b']['bonus'] and boost['b']['attribute']=='INT' and boost['b']['bonus']==2,boost
        # Family 3 (decision 63): Segen der Vitalität, ended with the combat.
        page.evaluate("()=>{S.spellcraft.personal['lesson-019']={schemaVersion:1,source:'lesson',experimental:false,effectId:'019',name:'Segen der Vitalität',family:'vitality',rank:1};H().mana=40;closeModal();U.busy=false;U.play=false;U.cmenu='zau';render();}")
        before=page.evaluate("()=>({max:maxHp(),hp:H().hp})")
        page.locator('[data-a="personalCast"][data-v="lesson-019"]').click()
        page.wait_for_function("!!H().spellcraftVitality")
        during=page.evaluate("()=>({max:maxHp(),hp:H().hp,bonus:H().spellcraftVitality.bonus})")
        assert during['bonus']==5 and during['max']==before['max']+5 and during['hp']==before['hp']+5,during
        # Let the enemy turn animation finish before the fixture ends the combat.
        page.wait_for_function("!U.busy&&!U.play")
        after=page.evaluate("()=>{S.combat=null;render();return {max:maxHp(),hp:H().hp,v:!!H().spellcraftVitality}}")
        assert after['max']==before['max'] and after['hp']==min(before['max'],max(1,during['hp']-5)) and not after['v'],after
        # Family 4 (decision 65): Gestaltwandlung at core rank II (30 core XP), wolf via
        # the real menu; weapons blocked, natural attack hits.
        page.evaluate("()=>{S.spellcraft.personal['lesson-G-023']={schemaVersion:1,source:'lesson',experimental:false,effectId:'G-023',name:'Gestaltwandlung',family:'transformation',rank:1};H().coreXp={...(H().coreXp||{}),'G-023':30};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C();for(const e of c.en){e.hp=e.max=999;e.atk=-99;e.dmg=[0,1];e.db=0;e.ranged=false;e.ac=-99;}H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="formPick"]').click()
        expect(page.locator('#mbox [data-a="personalCast"]')).to_have_count(2)
        page.locator('#mbox [data-a="personalCast"][data-x="wolf"]').click()
        page.wait_for_function("!!C().spellcraftForm&&!U.busy&&!U.play")
        form=page.evaluate("()=>({form:C().spellcraftForm.form,mana:H().mana,xp:H().coreXp['G-023']})")
        assert form=={'form':'wolf','mana':35,'xp':31},form
        page.evaluate("()=>{U.cmenu='item';render();}")
        expect(page.locator('.bt-sub .bt-hint')).to_contain_text('nicht auf deinen Rucksack')
        page.evaluate("()=>{const c=C(),[hx,hy]=c.g.h,e=c.en[0];const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;U.cmenu='atk';render();}")
        expect(page.locator('[data-a="atk"]')).to_have_count(0)
        blocked=page.evaluate("()=>{const w=weaponsInBag()[0],hp=C().en[0].hp;if(w){const b=document.createElement('button');b.dataset.a='atk';b.dataset.u=w.uid;document.body.appendChild(b);b.click();b.remove();}return {w:!!w,hp:C().en[0].hp===hp,form:!!C().spellcraftForm}}")
        assert blocked['hp'] and blocked['form'],blocked
        hp0=page.evaluate("()=>{window.__rnd=Math.random;Math.random=()=>.5;return C().en[0].hp}")
        page.locator('[data-a="formAttack"]').click()
        page.wait_for_function("C().en[0].hp<"+str(hp0))
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Family 5 (decision 67): Sphärensensorik via the menu; the veil chip shows type and level.
        page.evaluate("()=>{Math.random=window.__rnd||Math.random;S.spellcraft.personal['lesson-ERK-02']={schemaVersion:1,source:'lesson',experimental:false,effectId:'ERK-02',name:'Sphärensensorik',family:'sensor',rank:1};startCombat([{name:'Schemen',level:1,tier:'normal'}]);const c=C();for(const e of c.en){e.hp=e.max=999;e.atk=-99;e.dmg=[0,1];e.db=0;e.ranged=false;e.veil={type:'geist',level:3};}H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="lesson-ERK-02"]').click()
        page.wait_for_function("!!C().spellcraftSensor&&!U.busy&&!U.play")
        expect(page.locator('.chip',has_text='Schleier: Geisterhaftes Stufe 3').first).to_be_visible()
        page.evaluate("()=>{U.view='spells';render();}")
        expect(page.locator('.sb-native').filter(has_text='Spellcraft-Zauber')).to_contain_text('Sensorradius: Gegner und Schleier')
        # Decision 70: Imperativer Impuls via the combat menu; the commanded enemy keeps its turn quiet.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['lesson-018']={schemaVersion:1,source:'lesson',experimental:false,effectId:'018',name:'Imperativer Impuls',family:'command',rank:1};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0],[hx,hy]=c.g.h;e.hp=e.max=999;e.atk=99;e.dmg=[1,1];e.db=0;e.ranged=false;const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;H().mana=40;window.__rnd=window.__rnd||Math.random;Math.random=()=>0;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="cmdPick"]').click()
        hp_before=page.evaluate("()=>H().hp")
        page.locator('#mbox [data-a="personalCast"][data-x="halt"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().log.some(l=>String(l.t??l).includes('bleibt auf Befehl stehen'))")
        assert page.evaluate("()=>H().hp")==hp_before
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Decision 71: Trugzwilling as Schleier via the combat menu (rank II from core XP).
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{Math.random=window.__rnd||Math.random;S.spellcraft.personal['lesson-001']={schemaVersion:1,source:'lesson',experimental:false,effectId:'001',name:'Trugzwilling',family:'double',rank:1};H().coreXp={...(H().coreXp||{}),'001':30};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C();for(const e of c.en){e.hp=e.max=999;e.atk=-99;}H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="illuPick"]').click()
        page.locator('#mbox [data-a="personalCast"][data-x="veil"]').click()
        page.wait_for_function("!!C().scVeil&&!U.busy&&!U.play")
        assert page.evaluate("()=>C().scVeil.rank")==2
        # Decision 72: Zeitstasis via the combat menu.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['D-z']={schemaVersion:1,experimental:true,effectId:'pair:zeitriss:zeitschleife',name:'Zeitstasis',family:'stasis',rank:1,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g'};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0],[hx,hy]=c.g.h;e.hp=e.max=999;e.atk=-99;const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;H().mana=40;window.__rnd=window.__rnd||Math.random;Math.random=()=>0;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="D-z"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().log.some(l=>String(l.t??l).includes('erstarrt in der Zeit'))")
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Decision 73: Gezielter Bann on an enemy shield via the combat menu, then a Nullzone blocks casting.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['D-b']={schemaVersion:1,experimental:true,effectId:'pair:004:ERK-01',name:'Gezielter Bann',family:'bann',rank:1,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g'};S.spellcraft.personal['lesson-004']={schemaVersion:1,source:'lesson',experimental:false,effectId:'004',name:'Arkane Nullzone',family:'nullzone',rank:1};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0],[hx,hy]=c.g.h;e.hp=e.max=999;e.atk=-99;e.shield=6;const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;H().mana=40;window.__rnd=window.__rnd||Math.random;Math.random=()=>0;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="bannPick"]').click()
        page.locator('#mbox [data-a="personalCast"][data-x="shield"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().en[0].shield===0")
        page.evaluate("()=>{U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="lesson-004"]').click()
        page.wait_for_function("!U.busy&&!U.play&&!!C().scNull")
        page.evaluate("()=>{U.cmenu='zau';render();}")
        mana=page.evaluate("()=>H().mana")
        page.locator('[data-a="bannPick"]').click()
        assert page.evaluate("()=>H().mana")==mana and page.locator('#mbox [data-a="personalCast"]:visible').count()==0
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Decision 74: Gegenzauber prepared via the combat menu stops a fire attack in the enemy turn.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['D-g']={schemaVersion:1,experimental:true,effectId:'pair:004:ERK-02',name:'Gegenzauber',family:'reaction',rank:1,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g'};startCombat([{name:'Glut',level:1,tier:'normal',element:'feuer'}]);const c=C(),e=c.en[0],[hx,hy]=c.g.h;e.hp=e.max=999;e.atk=99;e.dmg=[3,1];e.db=0;e.ranged=false;const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;H().mana=40;window.__rnd=window.__rnd||Math.random;Math.random=()=>.999;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        hp=page.evaluate("()=>H().hp")
        page.locator('[data-a="personalCast"][data-v="D-g"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().log.some(l=>String(l.t??l).includes('du unterbrichst'))")
        assert page.evaluate("()=>H().hp")==hp
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Decision 75: Seuchenfluch via the combat menu on a touching enemy.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['lesson-003']={schemaVersion:1,source:'lesson',experimental:false,effectId:'003',name:'Seuchenfluch',family:'infection',rank:1};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0],[hx,hy]=c.g.h;e.hp=e.max=999;e.atk=-99;const cell=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;H().mana=40;window.__rnd=window.__rnd||Math.random;Math.random=()=>0;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="lesson-003"]').click()
        page.wait_for_function("!U.busy&&!U.play&&!!C().en[0].scPlague")
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Decision 76: Ätherische Hand via the combat menu; it grips at the end of the hero turn and shows on the grid.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['lesson-006']={schemaVersion:1,source:'lesson',experimental:false,effectId:'006',name:'Ätherische Hand',family:'construct',rank:1};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0],[hx,hy]=c.g.h;e.hp=e.max=999;e.atk=-99;const cell=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[hx+dx,hy+dy]).find(([x,y])=>inG(x,y)&&gFree(x,y));e.x=cell[0];e.y=cell[1];c.target=e.id;H().mana=40;window.__rnd=window.__rnd||Math.random;Math.random=()=>0;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="lesson-006"]').click()
        page.wait_for_function("!U.busy&&!U.play&&!!C().scConstruct")
        assert page.locator('.t-construct').count()>=1
        page.evaluate("()=>{spellcraftConstructAct(C());render();}")
        assert page.evaluate("()=>!!C().en[0].heldBy")==True
        page.evaluate("()=>{Math.random=window.__rnd}")
        # Decision 77: Wesenbeschwörung via the animal choice; the command button changes the order.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['lesson-G-026']={schemaVersion:1,source:'lesson',experimental:false,effectId:'G-026',name:'Wesenbeschwörung',family:'summon',rank:2};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0];e.hp=e.max=999;e.atk=-99;c.target=e.id;H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="summonPick"][data-v="lesson-G-026"]').click()
        page.locator('#mbox [data-a="personalCast"][data-x="wolf"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().scSummon?.profile==='wolf'")
        page.evaluate("()=>{U.cmenu='zau';render();}")
        page.locator('[data-a="summonCmdPick"]').click()
        page.locator('#mbox [data-a="summonCmd"][data-x="hold"]').click()
        page.wait_for_function("!U.busy&&!U.play&&(!S.combat||C().scSummon?.cmd==='hold')")
        # Decision 78: Feuerelementar cast from the combat menu; shown on the grid with its chip.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.spellcraft.personal['D-fire']={schemaVersion:1,source:'rediscovery',experimental:false,effectId:'pair:G-026:funke',name:'Feuerelementar',family:'summonFusion',rank:2};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0];e.hp=e.max=999;e.atk=-99;c.target=e.id;H().mana=60;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="D-fire"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().scSummon?.label==='Feuerelementar'")
        assert page.locator('.t-construct').count()>=1
        # Decision 80: learned core via native combat menu, real battlefield movement and visible field.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("""()=>{S.combat=null;if(!H().cores.includes('verwirrung'))H().cores.push('verwirrung');H().coreXp={...H().coreXp,verwirrung:75,'005':1000};profLessonReward('verz');if(S.spellcraft.personal['lesson-005']?.family!=='impulse')throw Error('005 not taught');startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0];e.hp=e.max=999;e.atk=-99;e.L=1;e.cprot=0;c.target=e.id;H().mana=60;const [hx,hy]=c.g.h;const cells=[];for(let y=0;y<gH();y++)for(let x=0;x<gW();x++)if(Math.max(Math.abs(x-hx),Math.abs(y-hy))>1&&gFree(x,y,e))cells.push([x,y]);const center=cells.find(([x,y])=>spellcraftImpulseAnchor(c,x,y,4)&&cells.some(([a,b])=>Math.max(Math.abs(x-a),Math.abs(y-b))===1&&gFree(a,b,e)));const from=cells.find(([x,y])=>Math.max(Math.abs(x-center[0]),Math.abs(y-center[1]))===1&&gFree(x,y,e));e.x=from[0];e.y=from[1];window.__impulseCenter=center;window.__rnd=window.__rnd||Math.random;Math.random=()=>0;U.busy=false;U.play=false;U.cmenu='zau';render();}""")
        page.locator('[data-a="impulsePick"][data-v="lesson-005"]').click()
        page.locator('#mbox [data-a="impulseCenter"][data-x="pull"]').click()
        cx,cy=page.evaluate("window.__impulseCenter")
        page.locator(f'#mbox [data-a="personalCast"][data-x="pull:{cx}:{cy}"]').click()
        page.wait_for_function("!U.busy&&!U.play&&!!C().scImpulse")
        assert page.evaluate("()=>C().log.some(l=>String(l).includes('wird angezogen'))")
        assert page.locator('.t-impulse').count()>0
        page.evaluate("()=>{Math.random=window.__rnd;U.cmenu='zau';render();}")
        page.locator('[data-a="impulseAdjustPick"]').click()
        old_round=page.evaluate("()=>C().round")
        page.locator('#mbox [data-a="impulseAdjust"]:not([disabled])').first.click()
        page.wait_for_function("!U.busy&&!U.play&&C().scImpulse.lastShift===C().round")
        assert page.evaluate("()=>C().round")==old_round
        field=page.evaluate("()=>C().scImpulse")
        page.evaluate("async()=>{save();await flush();}")
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>C().scImpulse")==field
        assert page.locator('.t-impulse').count()>0
        # Family 15: the actual official lesson, real target choice, alarm, and saved ward.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.combat=null;S.scene={...S.scene,ort:'Übungsarena'};if(!H().cores.includes('runenwall'))H().cores.push('runenwall');profLessonReward('runen');startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0];e.hp=e.max=999;e.atk=-99;e.x=4;e.y=0;e.ranged=true;c.g.h=[1,3];c.g.cp=null;delete c.g.z;const E=ValcrestEnvironment,o=E.instantiate('mirror',2,3,'ward-browser');c.g.combat2={seed:77,tiles:Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)})),objects:[o],terrain:E.terrain([o]),zones:[]};c.g.t=c.g.combat2.terrain;H().mana=40;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="wardPick"][data-v="lesson-002"]').click()
        page.locator('#mbox [data-a="wardConfigure"][data-x="ward-browser"]').click()
        page.locator('#mbox [data-a="wardInscribe"]').click()
        page.wait_for_function("!U.busy&&!U.play&&spellcraftWardRows().length===1")
        assert page.evaluate("()=>H().mana")==38
        assert page.evaluate("()=>{C().g.h=[1,3];return gCombat2Action({type:'rotate',targetId:'ward-browser'})}")
        assert page.evaluate("()=>S.spellcraft.wardAlarms?.some(a=>a.text.includes('Auslöser unbekannt'))")
        page.evaluate("async()=>{save();await flush();}")
        page.reload(wait_until='domcontentloaded');continue_slot()
        assert page.evaluate("()=>spellcraftWardRows()[0]?.objectId")=='ward-browser'
        page.evaluate("()=>{U.cmenu='zau';render();}")
        page.locator('[data-a="wardManage"]').click()
        expect(page.locator('#mbox')).to_contain_text('Auslöser unbekannt')
        page.locator('#mbox [data-a="wardRelease"]').click()
        assert page.evaluate("()=>spellcraftWardRows().length")==0
        # Signal fusions: existing spell menu, actual sensor learning, actual native healer spell, two stations.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.combat=null;closeModal();S.scene={...S.scene,ort:'Übungsarena'};S.spellcraft.personal['lesson-ERK-02'].rank=4;for(const [id,effectId,name] of [['sig-warn','pair:002:ERK-02','Ätherisches Frühwarnsystem'],['sig-net','pair:002:ERK-03','Sphärenpeilnetz']])S.spellcraft.personal[id]={schemaVersion:1,source:'rediscovery',experimental:false,effectId,name,family:'signalFusion',rank:4};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0];c.g.h=[1,3];c.g.cp=null;delete c.g.z;e.x=3;e.y=1;e.ranged=true;e.hp=e.max=999;e.atk=-99;e.shield=5;c.g.combat2={seed:78,tiles:Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)})),objects:[],terrain:{},zones:[]};c.g.t={};H().mana=80;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="personalCast"][data-v="lesson-ERK-02"]').click()
        page.wait_for_function("!U.busy&&!U.play&&spellcraftSignalKnown(C()).some(s=>s.id.startsWith('enemy:'))")
        anchor=page.evaluate("()=>spellcraftSignalKnown(C()).find(s=>s.id.startsWith('enemy:')).id")
        page.evaluate("()=>{U.cmenu='zau';render();}")
        page.locator('[data-a="signalPick"][data-v="sig-warn"]').click()
        page.locator('#signalS1').select_option('1,3')
        page.locator('#mbox [data-a="signalCast"]').click()
        page.wait_for_function("!U.busy&&!U.play&&spellcraftSignalEffects(C()).some(x=>x.kind==='warning')")
        assert page.evaluate("()=>{const e=C().en[0];e.role='heiler';e.rc=0;e.hp=400;e.max=999;return roleAct(e)}")
        page.evaluate("()=>spellcraftSignalTick(C())")
        assert page.evaluate("()=>C().log.some(l=>String(l.t??l).includes('Frühwarnsystem: magisches Signal'))")
        page.evaluate("()=>{U.cmenu='zau';render();}")
        page.locator('[data-a="signalPick"][data-v="sig-net"]').click()
        page.locator('#signalS1').select_option('0,3')
        page.locator('#signalS2').select_option('4,3')
        page.locator('#signalAnchor').select_option(anchor)
        # Keep the actual hostile healer below its heal threshold but above the surrender threshold.
        assert page.evaluate("()=>C().en[0].hp/C().en[0].max>=.3")
        assert page.evaluate("()=>H().mana>=spellcraftPersonalCost(S.spellcraft.personal['sig-net'])")
        assert page.evaluate("()=>!C().scSummon&&!C().scConstruct&&!C().scImpulse&&!spellcraftSignalConcentration(C())")
        page.locator('#mbox [data-a="signalCast"]').click()
        page.wait_for_function("!U.busy&&!U.play")
        state=page.evaluate("()=>({combat:!!C(),mana:H().mana,signals:C()?.scSignals,known:spellcraftSignalKnown(C()),log:C()?.log?.slice(-12),heroHP:H().hp,enemies:C()?.en?.map(e=>({hp:e.hp,x:e.x,y:e.y,shield:e.shield}))})")
        assert page.evaluate("()=>!!C()&&spellcraftSignalConcentration(C())"),state
        region=page.evaluate("()=>spellcraftSignalEffects(C()).find(x=>x.kind==='network').rows[0]?.region")
        assert region and region[0]!=region[1],region
        assert page.evaluate("()=>spellcraftSignalEffects(C()).find(x=>x.kind==='network').rows.every(x=>Object.keys(x).join() === 'region')")
        # Both structure cores use the actual combat menu, real HP and native terrain.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.combat=null;closeModal();S.scene={...S.scene,ort:'Übungsarena'};for(const [id,name] of [['015','Arkane Desintegration'],['016','Arkane Rekonstruktion']])S.spellcraft.personal['lesson-'+id]={schemaVersion:1,source:'lesson',experimental:false,effectId:id,name,family:'structure',rank:1};startCombat([{name:'Wache',level:1,tier:'normal'}]);const c=C(),e=c.en[0],E=ValcrestEnvironment;c.g.h=[1,3];c.g.cp=null;delete c.g.z;e.x=4;e.y=0;e.ranged=true;e.hp=e.max=999;e.atk=-99;const a=E.instantiate('crate',1,2,'structure-browser-crate'),b=E.instantiate('mirror',2,3,'structure-browser-mirror');b.hp=1;b.state='damaged';c.g.combat2={seed:79,tiles:Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)})),objects:[a,b],terrain:E.terrain([a,b]),zones:[]};c.g.t=c.g.combat2.terrain;H().mana=80;U.busy=false;U.play=false;U.cmenu='zau';render();}")
        page.locator('[data-a="structurePick"][data-v="lesson-015"]').click()
        page.locator('#mbox [data-a="personalCast"][data-x="structure-browser-crate"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().g.combat2.objects.find(o=>o.instanceId==='structure-browser-crate').hp===0")
        assert page.evaluate("()=>!C().g.t['1,2']")
        page.evaluate("()=>{U.cmenu='zau';render();}")
        page.locator('[data-a="structurePick"][data-v="lesson-016"]').click()
        page.locator('#mbox [data-a="personalCast"][data-x="structure-browser-mirror"]').click()
        page.wait_for_function("!U.busy&&!U.play&&C().g.combat2.objects.find(o=>o.instanceId==='structure-browser-mirror').hp===3")
        # Schallweben learned from the separate native Wispel lesson, then cast through the real arena picker.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("""()=>{S.combat=null;closeModal();S.loc='gosse';S.rep.Schattenhand=40;S.min=1300;S.flags.kraftL=0;H().cu=10000;if(!H().cores.includes('kraftstoss'))H().cores.push('kraftstoss');H().coreXp={...H().coreXp,kraftstoss:30};S.study={...S.study,kraftSchall:3};window.dm=()=>{};if(!kraftSchallLesson())throw Error('Wispel sound lesson failed');startCombat([{name:'Wache',tier:'normal',level:1,hearing:true}]);const c=C(),e=c.en[0];c.g.h=[1,3];c.g.cp=null;delete c.g.z;e.x=3;e.y=1;e.hp=e.max=999;e.atk=-99;c.g.combat2={seed:79,tiles:Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)})),objects:[],terrain:{},zones:[]};c.g.t={};H().mana=80;window.__soundXP=coreXP('G-034');U.busy=false;U.play=false;U.cmenu='zau';render();}""")
        page.locator('[data-a="soundPick"][data-v="lesson-G-034"]').click()
        assert page.locator('#mbox').get_by_text('Schallpunkt wählen').count()
        page.locator('#mbox [data-a="personalCast"][data-v="lesson-G-034"][data-x="2:3"]').click()
        page.wait_for_function("!U.busy&&!U.play")
        assert page.evaluate("()=>coreXP('G-034')===window.__soundXP+1&&C()?.log.some(l=>String(l).includes('Schallsignal ertönt'))")
        assert page.evaluate("()=>C()?.en[0]?.hp===999")
        # Decision 68: outside combat through the real cast menu; the DM call is captured.
        page.wait_for_function("!U.busy&&!U.play")
        page.evaluate("()=>{S.combat=null;closeModal();S.spellcraft.personal['lesson-ERK-03']={schemaVersion:1,source:'lesson',experimental:false,effectId:'ERK-03',name:'Sphärenortung',family:'tracking',rank:1};H().mana=40;window.__dm=[];window.dm=a=>{window.__dm.push(a)};U.busy=false;render();modal(castModal());}")
        page.locator('#castHow').fill('zum Hafen')
        page.locator('#mbox [data-a="scOut"][data-v="lesson-ERK-03"]').click()
        sent=page.evaluate("()=>window.__dm[0]")
        assert sent['kind']=='spellcraftStory' and sent['say']=='Ich wirke Sphärenortung: zum Hafen' and 'SPOILER-GRENZE' in sent['text'],sent
        page.evaluate("()=>{modal(castModal());}")
        page.locator('#mbox [data-a="scOutPick"][data-v="lesson-G-023"]').click()
        page.locator('#mbox [data-a="scOut"][data-x="wolf"]').click()
        assert page.evaluate("()=>S.spellcraftStoryForm?.form")=='wolf'
        assert page.evaluate("()=>window.__dm[1].kind")=='spellcraftStory'
        assert not errors,errors
        context.close();browser.close()
        print('PASS personal Spellcraft spells in game combat: spellbook card, element shield absorption, reload, Arkane Stärkung attribute choice, Segen der Vitalität until combat end, Gestaltwandlung wolf with natural attack, Sphärensensorik veil chip, story cast menu with Sphärenortung and Gestaltwandlung, Imperativer Impuls halt, Trugzwilling veil, Zeitstasis, Gezielter Bann and Nullzone, Gegenzauber, Seuchenfluch, Ätherische Hand, Wesenbeschwörung, Feuerelementar, Ätherischer Impuls, Wächterrune, Frühwarnsystem, Sphärenpeilnetz ('+engine+')')
finally:
    server.shutdown()
    bundle.unlink(missing_ok=True)
