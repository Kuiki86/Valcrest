'use strict';
// Ortsdatenbank (orte.js): vollständig, zweisprachig, ohne überlagerte Punkte und gleichlautend mit Register, Aufdeckung und DM-Kontext.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const db=require('../data/locations/orte.js'),reveal=require('../data/locations/map-reveal.js'),levels=require('../data/locations/ebenen.js'),map=require('../data/locations/stadtkarte.js'),dm=require('../data/locations/dm-context.js');
const registry=require('../data/locations/registry.json');
const file=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const ids=db.rows.map(r=>r.id);assert.equal(new Set(ids).size,ids.length,'Kennungen eindeutig');
for(const r of db.rows){
 for(const l of db.LANGS)assert(r.n[l]&&r.n[l].trim()===r.n[l],r.id+': Name fehlt in '+l);
 assert(db.DISTRICTS[r.d]&&db.KINDS[r.a]&&r.e>=1&&r.e<=6,r.id+': Bezirk, Art oder Anzeige ungültig');
 if(r.in)assert(db.get(r.in)&&db.get(r.in).x!==undefined,r.id+': Gebäude fehlt');
 else if(!['GIL-019','HAF-027'].includes(r.id))assert(r.x>=0&&r.x<=1000&&r.y>=0&&r.y<=1280,r.id+': Lage fehlt');
}
for(const o of [db.TEXT,...[db.DISTRICTS,db.KINDS].map(g=>Object.fromEntries(Object.entries(g).map(([k,v])=>[k,v.n])))])for(const [k,v] of Object.entries(o))for(const l of db.LANGS)assert(v[l],k+': Text fehlt in '+l);
// Punkte der Oberfläche liegen nie aufeinander.
const top=db.rows.filter(r=>r.x!==undefined&&!r.u);
for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++)assert(Math.hypot(top[i].x-top[j].x,top[i].y-top[j].y)>=8,top[i].id+' liegt auf '+top[j].id);
// Ein Name, überall: Register und die beiden Laufzeitlisten folgen der Datenbank.
const reg=new Map(registry.locations.map(x=>[x.id,x]));
for(const r of db.rows){assert.equal(reg.get(r.id)?.name,r.n.de,r.id+': Register weicht ab');assert.equal(reg.get(r.id).district,r.d)}
for(const f of ['data/locations/map-reveal.js','data/locations/dm-context.js']){const s=file(f);for(const r of db.rows)assert(s.includes('"id":"'+r.id+'","n":'+JSON.stringify(r.n.de)+',"d":"'+r.d+'"'),f+': '+r.id)}
// Entscheidungen des Autors vom 23.12.2026.
const de=db.rows.map(r=>r.n.de);
for(const n of ['Diebesgilde','Flickermarkt','Hospital der Kirche','Geheimes Bordell des Adels'])assert(!de.includes(n)&&!registry.locations.some(x=>x.name===n),n);
assert(!registry.locations.some(x=>/Kaiserlich/.test(x.name)));
for(const n of ['Lumpenmarkt','Hospital der Zwölf','Der Samtene Schleier','Königliche Stallungen'])assert(de.includes(n),n);
for(const id of Object.keys(require('../data/combat-environment.js').overrides))assert(registry.locations.some(x=>x.id===id),id+': Kampfumgebung verweist auf gestrichenen Ort');
// Sprache: Einstellung, Rückfall auf Deutsch, Szenenorte in jeder Sprache.
assert.equal(db.lang(),'de');globalThis.localStorage={getItem:()=>'en'};assert.equal(db.lang(),'en');assert.equal(db.name('GOS-103'),'Rag Market');
globalThis.localStorage={getItem:()=>'fr'};assert.equal(db.lang(),'de');delete globalThis.localStorage;
for(const scene of ['Lumpenmarkt','Rag Market','Flickermarkt'])assert.equal(reveal.sync({}, {district:'gosse',scene})['GOS-103'],'visited',scene);
assert.equal(reveal.sync({}, {district:'hafen',scene:'Lumpenmarkt'})['GOS-103'],undefined);
// Aufdecken: Hauptorte bekannt, Kleinorte erst nach Entdeckung, Geheimes und Erwachsenes geschützt.
const s=(id,raw={},facts={},all,ev)=>map.status(id,raw,facts,all,ev);
assert.equal(s('KRH-002'),'discovered');assert.equal(s('STE-102'),'open');assert.equal(s('GOS-047'),'');assert.equal(s('GOS-047',{'GOS-047':'visited'}),'visited');
assert.equal(s('KIR-038'),'');assert.equal(s('KIR-038',{'KIR-038':'visited'}),'','Geheimort nicht durch alten Kartenstand');assert.equal(s('TIE-010'),'');
assert.equal(s('HAF-001'),'');assert.equal(s('HAF-001',{},{mature:true}),'open');assert.equal(s('KIR-002',{},{},true),'');
assert.equal(s('GIL-042'),'');assert.equal(s('GIL-042',{},{},false,['GIL-042']),'open');
assert.equal(dm.select({district:'steinbezirk',text:'Krämerei Holm'})[0].n,'Krämerei Holm');
// Ebenen: jeder Raum der großen Gebäude und jeder Ort unter der Stadt liegt auf einer Karte, jedes Bild ist da.
for(const [m,b] of Object.entries(levels.BAU)){
 assert(db.get(m),m);assert.deepEqual(b.f.map(f=>f.n),[...b.f.map(f=>f.n)].sort((x,y)=>x-y));assert(b.f.some(f=>f.n===0)||m==='GOS-028'&&b.f.every(f=>f.n<0&&f.x),m+': Ebene 0');   // halls that lie wholly underground stay closed until found
 for(const f of b.f){assert(fs.existsSync(path.join(__dirname,'..',f.img)),f.img);for(const l of db.LANGS)assert(f.t[l],m+': Name der Ebene fehlt in '+l)}
 for(const r of db.rows)if(r.in===m)assert(b.r[r.id],r.id+' fehlt im Grundriss');
 for(const [id,ps] of Object.entries(b.r)){assert(db.get(id),id);for(const p of ps)assert(b.f.some(f=>f.n===p.f)&&p.p.length>2,id)}
}
// The planetarium stands exactly above the Nexus; the sealed level names its door and its key (author 24.12.2026).
{const A=levels.BAU['ARK-010'],[p]=A.r['ARK-107'],[n]=A.r['ARK-105'];assert.equal(p.f,3);assert.equal(n.f,2);assert(Math.hypot(p.x-n.x,p.y-n.y)<=2);const s=A.f.find(f=>f.n===-2);assert.deepEqual([s.x,s.d],['ARK-108','ARK-036']);assert(A.r['ARK-108'].every(r=>r.f===-2))}
// Barracks and courthouse have plans; the old passage below the barracks stays off them (author 25.12.2026).
for(const m of ['KRH-004','KIR-006'])assert(levels.BAU[m],m+' ohne Grundriss');assert.equal(levels.home('KRH-008'),'','der Geheimgang verrät sich nicht im Kellerplan');
// The altars carry the Twelve of the Liber Duodecim (author 24.12.2026).
{const book=JSON.parse(file('data/books/liber-duodecim/manifest.json')).chapters.map(c=>file('data/books/liber-duodecim/'+c.path).match(/^# [IVX]+ – ([^:]+):/m)[1]);assert.deepEqual(levels.BAU['KIR-004'].w.map(w=>w.t),book);assert(levels.BAU['KIR-004'].w.every(w=>levels.BAU['KIR-004'].r[w.r]))}
for(const u of [1,2,3]){const net=levels.UNTER[-u];assert(fs.existsSync(path.join(__dirname,'..',net.img)));assert(Math.max(...net.e)<net.n.length/2);for(const r of db.rows)if(r.u===u)assert(net.o[r.id]!==undefined,r.id+' ohne Gang')}
// The canal gate and the hidden shafts open into a drain below them (audit 25.12.2026).
{const net=levels.UNTER[-1];for(const id of ['GOS-028','KRH-008','STE-110','GOS-031']){const r=db.get(id);assert(net.n.some((x,i)=>i%2===0&&Math.hypot(x-r.x,net.n[i+1]-r.y)<4),id+' führt in keinen Kanal')}}
// The academy's cellar: lock, sealed hall, inner gate, seal chamber; scenes hint at places only after they were played, and nothing but the chamber hints at the sealed level (author 25.12.2026).
{const A=levels.BAU['ARK-010'].r,[v]=A['ARK-109'],[k]=A['ARK-036'];assert.equal(v.f,-1);assert.equal(k.f,-1);for(const [id,f] of [['ARK-110',-1],['ARK-111',-1],['ARK-112',1],['ARK-113',1]])assert.deepEqual(A[id].map(r=>r.f),[f],id);const box=r=>[Math.min(...r.p.map(p=>p[0])),Math.min(...r.p.map(p=>p[1])),Math.max(...r.p.map(p=>p[0]))],V=box(v),K=box(k);assert(V[0]<K[0]&&V[1]<K[1]&&V[2]>K[2],'the hall runs round the chamber');
 const after=(...completedScenes)=>reveal.sync({},{district:'arkanum',completedScenes}),none=after();
 for(const [scene,id] of Object.entries({'HN06-S04':'ARK-109','HN02-S02':'ARK-110','HN07-S04':'ARK-111','HN02-S03':'ARK-112','HN05-S05':'ARK-113','HN02-S04':'ARK-020','HN04-S01':'ARK-026','HN05-S04':'ARK-039','HN08-S04':'ARK-039','HN06-S05':'ARK-017','HN07-S02':'ARK-017','HN08-S01':'ARK-038','HN09-S01':'ARK-011','HN09-S02':'ARK-021','HN07-S03':'ARK-036','HK04-S02':'KRH-019'})){assert.equal(none[id],undefined,id+' early');assert.equal(after(scene)[id],'rumored',scene);assert.deepEqual(Object.keys(after(scene)).filter(x=>!none[x]),[id],scene+' hints at one place only')}
 const every=registry.locations.flatMap(x=>x.sceneCandidates||[]).filter(x=>x!=='HN07-S03');assert.equal(after(...every)['ARK-036'],undefined,'only its own scene hints at the seal chamber');assert.equal(after(...every,'HN07-S03')['ARK-108'],undefined,'the sealed vault stays secret');
 assert.deepEqual(Object.keys(after('HN18-S01','HN18-S02','HN18-S03','HN18-S04')).filter(x=>!none[x]),[],'the journey abroad hints at nothing in Valcrest');}
// Quests and scenes lead to their places (order of 26.12.2026): register and runtime list agree, every scene and quest exists, nothing shows before its time.
{const rows=new Map(JSON.parse(file('data/locations/map-reveal.js').match(/const rows=(\[.*?\])\n?,byId/s)[1]).map(r=>[r.id,r])),scenes=require('../data/story/scenes.json');global.window=globalThis;require('../data/sq.js');const quests=new Map(globalThis.VSQ.q.map(q=>[q.id,q])),steps=new Set(globalThis.VSQ.q.flatMap(q=>q.st.map(t=>t.id)));
 for(const x of registry.locations){const r=rows.get(x.id);for(const [k,f] of [['sc','sceneCandidates'],['q','questCandidates'],['qs','questStepCandidates']])assert.deepEqual(r[k]||[],x[f]||[],x.id+': '+f);
  for(const i of r.sc||[])assert(scenes[i],x.id+': '+i);for(const i of r.q||[])assert(quests.has(i),x.id+': '+i);for(const i of r.qs||[])assert(steps.has(i),x.id+': '+i)}
 const learn=f=>{const knowledge=dm.syncState({},f);return reveal.sync({},{district:'hain',knowledge,...f})};
 for(const [scene,id] of Object.entries({'HG06-S02':'GOS-012','HG07-S03':'TIE-007','HG15-S04':'GOS-023','HG16-S03':'TIE-004'})){assert.equal(learn({completedScenes:Object.keys(scenes).filter(x=>x!==scene)})[id],undefined,id+' zu früh');assert.equal(learn({completedScenes:[scene]})[id],'discovered',id)}
 for(const [step,id] of Object.entries({'M06.11':'MES-010','A01.3':'TIE-012','A01.8':'TIE-014','M07.5':'ARK-044','M01.4':'ARK-042','K01.2':'KRH-008','M04.5':'MES-012','G10.4':'STE-010','K04.4':'KRH-031'})){assert.equal(learn({activeQuests:[...quests.keys()],questSteps:[...steps].filter(x=>x!==step)})[id],undefined,id+' beim Queststart');assert(learn({questSteps:[step]})[id],id)}
 // What the map itself draws: three places stay hidden until their part of the story, however far the other parts and quests have come.
 for(const [step,id] of Object.entries({'M04.5':'MES-012','G10.4':'STE-010','K04.4':'KRH-031'})){const shown=questSteps=>{const f={district:'hain',activeQuests:[...quests.keys()],questSteps};return map.status(id,learn(f),f)};
  assert.equal(shown([...steps].filter(x=>x!==step)),'',id+' vor '+step);assert.equal(shown([step]),'rumored',id+' ab '+step);assert(require('../data/combat-environment-persistence.js').protectedSite({id}),id+' bleibt geschützt')}
 // Rooms approved by the author on 26.12.2026: each shows after its own scene, the halls under the canal entrances one by one, and nothing on the map betrays them before.
 const at=x=>[...rows.values()].filter(r=>r.sc?.includes(x)).map(r=>r.id).sort();
 for(const [scene,ids] of Object.entries({'HK07-S02':['KRH-106'],'HK20-S02':['KRH-107'],'HK13-S03':['KRH-108'],'HK15-S01':['KRH-108'],'HK01-S04':['KRH-109'],'HK09-S05':['KRH-109'],'HK09-S04':['KRH-110'],'HK26-S02':['KRH-111'],'HK18-S02':['KRH-019','KRH-111'],'HK10-S01':['ARK-114'],'HN11-S01':['ARK-115','TIE-015']})){assert.deepEqual(at(scene),ids,scene);for(const id of ids){assert.equal(learn({})[id],undefined,id+' zu früh');assert.equal(learn({completedScenes:[scene]})[id],'rumored',id)}}
 const halls={'HG24-S02':'GOS-110','HG24-S03':'GOS-111','HG24-S04':'GOS-112','HG24-S05':'GOS-113'},look=done=>{const f={district:'gosse',completedScenes:done};f.knowledge=dm.syncState({},f);const raw=reveal.sync({},f);return{raw,f,html:map.render(raw,f)}};
 for(const [scene,id] of Object.entries(halls)){const others=look(Object.keys(scenes).filter(x=>x!==scene));assert.equal(others.raw[id],undefined,id+' zu früh');assert.equal(look([scene]).raw[id],'discovered',id)}
 assert(!look(Object.keys(scenes).filter(x=>!halls[x])).html.includes('value="GOS-028"'),'the plan under the canal entrances stays off the list');assert(look(['HG24-S02']).html.includes('value="GOS-028"'));assert(look([]).html.includes('value="KRH-002"'));
 assert(rows.get('GOS-028').sc.includes('HG24-S01'));
 for(const [q,id] of [['K03','STE-008'],['M06','MES-007'],['A04','STE-011'],['R02','HAF-009']]){assert.equal(learn({})[id],undefined);assert.equal(learn({activeQuests:[q]})[id],'rumored',id)}
 // The freight runs from the Gildenring over the bridge way to the harbour; the Rats' Nest lies under the Copper Bridge.
 const [a,b,c]=['HAF-011','HAF-012','HAF-014'].map(i=>db.get(i));assert.equal(a.d,'gildenring');assert(a.x<b.x&&b.x<c.x);assert(Math.hypot(db.get('GOS-001').x-db.get('GOS-002').x,db.get('GOS-001').y-db.get('GOS-002').y)<30);
 for(const [n,d,id] of [['Steinbrücke','gosse','GOS-050'],['Speisesaal','arkanum','ARK-057'],['Hextech-Zentrale','messing','MES-029'],['Bestiarium','arkanum','ARK-050']])assert(db.names(id).includes(n.toLowerCase()),n)}
// Nebel: ohne Entdeckung zu, ein Besuch öffnet mehr als eine Entdeckung, zwei besuchte Nachbarn öffnen den Weg dazwischen.
{const net=levels.UNTER[-1],n=L=>map.clear(net,L).filter(v=>v>0).length,o=(id,s)=>({r:db.get(id),s});
 assert.equal(n([]),0);assert.equal(n([o('TIE-019','unknown')]),0);assert(n([o('TIE-019','visited')])>n([o('TIE-019','discovered')]));
 const [a,b]=net.k.slice().sort((x,y)=>y[2].length-x[2].length)[0];assert(n([o(a,'visited'),o(b,'visited')])>n([o(a,'visited')])+n([o(b,'visited')])-n([]));}
assert.equal(s('TIE-001'),'open');assert.equal(s('TIE-019'),'');assert.equal(s('KRH-040',{},{},true),'unknown');
for(const id of ['STE-011','STE-012','STE-013','MES-012','HAI-004','HAI-005','HAI-006','HAI-007','GOS-108','GOS-109'])assert(db.get(id)?.x!==undefined,id+' fehlt auf der Karte');
// Auslieferung.
const html=require('./helpers/game-source.cjs').html(),sw=file('sw.js');
// Wirksame Liste des Service Workers: jede Datei muss es geben, sonst lässt er sich nicht einrichten.
const core=new Function('self','caches',sw+';return CORE')({addEventListener(){},registration:{scope:'http://x/'}},{});
for(const p of core)assert(p==='./'||fs.existsSync(path.join(__dirname,'..',p)),p+' fehlt');
for(const f of ['orte.js','ebenen.js','stadtkarte.js'])assert(core.includes('data/locations/'+f),f+' fehlt im Service Worker');
for(const f of ['orte.js','ebenen.js','map-reveal.js','stadtkarte.js']){assert(html.includes('src="data/locations/'+f+'"'),f);assert(sw.includes('data/locations/'+f),f)}
assert(html.indexOf('locations/orte.js')<html.indexOf('locations/map-reveal.js'));
for(const n of ['uebersicht',1,2,3,4])assert(fs.existsSync(path.join(__dirname,'../img/stadtplan_'+n+'.webp')));assert(/^<svg/.test(file('data/locations/hoehenlinien.svg')));
// State of war: four transparent layers; players see the one the game reports, only admin_dev can choose (author 26.12.2026).
{const f={district:'hafen'},show=o=>map.render({},f,o),kinds=['krieg','brand','spuren','asche'];
 for(const w of kinds){for(const n of ['uebersicht',1,2,3,4])assert(fs.existsSync(path.join(__dirname,'../img/krieg_'+w+'_'+n+'.webp')),w+' '+n);for(const l of db.LANGS)assert(db.TEXT['war_'+w][l]);
  const h=show({war:w});assert(h.includes('img/krieg_'+w+'_uebersicht.webp')&&h.includes('data-vk-war'),w);assert.equal(kinds.filter(k=>h.includes('img/krieg_'+k+'_')).join(),w);assert(!h.includes('data-vk-look'),'players cannot choose')}
 for(const w of ['','anders',undefined])assert(!show({war:w}).includes('krieg_'),'peace leaves the map alone');
 map.state.look='brand';assert(show({war:'krieg'}).includes('krieg_krieg_')&&!show({war:'krieg'}).includes('krieg_brand_'),'the choice counts for admin_dev only');assert(show({war:'',admin:true}).includes('krieg_brand_'));map.state.look='aus';assert(!show({war:'krieg',admin:true}).includes('img/krieg_'));map.state.look=''}
for(const f of ['map-ui.js','map-projection.js','campus-map.js','depth-sea-map.js','master-map.js'])assert(!html.includes(f)&&!core.some(p=>p.endsWith('/'+f)),f+' ist abgelöst');
console.log('Stadtkarte: '+db.rows.length+' Orte in '+db.LANGS.length+' Sprachen, Register und Anzeige stimmen überein');
