'use strict';
const assert=require('node:assert/strict');
require('../data/locations/map-reveal.js');
const {project}=require('../data/locations/map-projection.js');
const registry=require('../data/locations/registry.json');
const initial=project({},{});
assert.equal(initial.markers.length,6);
assert.equal(initial.hints.length,0);
assert.deepEqual(initial.markers.map(x=>x.id).sort(),registry.locations.filter(x=>x.revealMode==='initial').map(x=>x.id).sort());
assert(project({'ARK-013':'rumored'},{},{scope:'ARK-010'}).hints.some(x=>x.id==='ARK-013'&&!('x' in x)));
assert(!project({'ARK-013':'rumored'},{},{scope:'ARK-010'}).markers.some(x=>x.id==='ARK-013'));
assert(project({'ARK-013':'visited'},{},{scope:'ARK-010'}).markers.some(x=>x.id==='ARK-013'));
assert(!project({'ARK-013':'visited'},{},{}).markers.some(x=>x.id==='ARK-013'));
assert(!project({'TIE-027':'visited'},{},{scope:'depth',floor:-2}).markers.length);
assert(project({'TIE-027':'discovered'},{knowledge:{discovered:['TIE-027'],blocked:['TIE-027']}},{scope:'depth',floor:-2}).markers.some(x=>x.id==='TIE-027'&&x.blocked));
assert(!project({'HAF-027':'visited'},{},{scope:'sea'}).markers.length);
assert(project({'HAF-027':'visited'},{},{scope:'sea'}).hints.some(x=>x.id==='HAF-027'));
assert(!project({'GIL-053':'visited'},{knowledge:{discovered:['GIL-053']}},{scope:'city',floor:-1}).markers.some(x=>x.id==='GIL-053'));
assert(project({'GIL-053':'visited'},{mature:true,knowledge:{discovered:['GIL-053']}},{scope:'city',floor:-1}).markers.some(x=>x.id==='GIL-053'));
assert(!project({}, {}, {scope:'invalid'}).markers.length);
console.log('Map projection regression passed');

const ui=require('../data/locations/map-ui.js');
const fs=require('node:fs'),path=require('node:path');
for(const scope of ['city','KRH-002','ARK-010','depth','sea'])for(const floor of [-3,-2,-1,0,1,2,3])for(const zoom of [1,1.5,2,2.5]){
 const raw=Object.freeze({'ARK-013':'visited','TIE-027':'visited'});
 const html=ui.render(raw,Object.freeze({}),ui.normalize({scope,floor,zoom}));
 assert(html.includes('data-geo-panel')&&!html.includes('NaN')&&!html.includes('TIE-027'));
 assert.equal(raw['ARK-013'],'visited');
}
assert.equal((ui.render({}, {},{}).match(/<g data-geo-pick=/g)||[]).length,6);
assert(!ui.render({'GIL-053':'visited'},{mature:true},{scope:'city',floor:-1}).includes('GIL-053'));
assert(!ui.render({'ARK-013':'rumored'},{},{scope:'ARK-010'}).includes('<g data-geo-pick="ARK-013"'));
assert(ui.render({'ARK-013':'rumored'},{},{scope:'ARK-010'}).includes('data-geo-pick="ARK-013"'));
assert(ui.render({'ARK-013':'visited'},{},{scope:'ARK-010',selected:'ARK-013',zoom:2}).includes('<strong>Turmbibliothek</strong>'));
const host=require('./helpers/game-source.cjs').html(),sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
for(const name of ['map-ui.js','map-projection.js']){assert(host.includes(name));assert(sw.includes(name));}
assert(host.includes('${geoExplorationPanel()}'));
for(const m of host.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Function(m[1]);
console.log('Exploration map UI regression passed');

const master=require('../data/locations/master-map.js');
const masterSvg=fs.readFileSync(path.join(__dirname,'../data/locations/master-map.svg'),'utf8');
assert.equal(masterSvg,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">'+master.render()+'</svg>\n');
assert(!masterSvg.includes('class="vc-map-gate"'));
assert(!/NaN|undefined/.test(masterSvg));
assert(sw.includes('data/locations/master-map.svg'));
for(const scope of ['city','KRH-002','ARK-010','depth','sea'])for(const floor of [-3,-2,-1,0,1,2,3])for(const zoom of [1,1.5,2,2.5]){
 const v=ui.normalize({scope,floor,zoom}),html=ui.render({}, {},v);
 assert.equal(html.includes('master-map.svg'),v.scope==='city'&&v.floor===0);
}
const masterHtml=ui.render({}, {},{});
for(const p of initial.markers){assert(masterHtml.includes('data-geo-pick="'+p.id+'"'));assert(masterHtml.includes('cx="'+p.x+'" cy="'+p.y+'"'));}
assert(masterHtml.indexOf('master-map.svg')<masterHtml.indexOf('data-geo-pick='));
console.log('Master map alignment regression passed');

// District framing uses the canonical city coordinates without rescaling pins.
const geography=require('../data/locations/geography-draft.json');
for(const b of geography.districtBounds){const v=ui.viewport({district:b.district});assert(v.size<1000);assert(v.x<=b.rect[0]&&v.y<=b.rect[1]&&v.x+v.size>=b.rect[2]&&v.y+v.size>=b.rect[3]);for(const zoom of [1,1.5,2,2.5]){const q=ui.viewport({district:b.district,zoom});assert(q.x>=0&&q.y>=0&&q.x+q.size<=1000.000001&&q.y+q.size<=1000.000001);const x=b.rect[2],y=b.rect[3],s=ui.viewport({district:b.district,zoom},{x,y});assert(s.x<=x&&s.y<=y&&s.x+s.size>=x&&s.y+s.size>=y);}}
assert.equal(ui.viewport({}).size,1000);
assert.equal(ui.viewport({scope:'depth',district:'hain'}).size,1000);
console.log('District viewport regression passed');

const campus=require('../data/locations/campus-map.js');
for(const c of geography.campusLayouts){for(let floor=-2;floor<=3;floor++){const v={scope:c.campus,floor};assert.equal(campus.project({}, {},v).length,0);for(const g of [...c.internalPlanning.rooms,...c.internalPlanning.openAreas].filter(g=>g.floor===floor&&g.visibility!=='secret'&&g.visibility!=='review')){const raw={[g.site]:'visited'},facts={mature:true};assert.equal(campus.project(raw,facts,v).some(q=>q.id===g.site),project(raw,facts,v).markers.some(q=>q.id===g.site));assert(!campus.project(raw,facts,{scope:c.campus,floor:floor+1}).some(q=>q.id===g.site));assert(!campus.project({[g.site]:'rumored'},facts,v).some(q=>q.id===g.site));}}}
const campusHtml=ui.render({'ARK-013':'visited'},{},{scope:'ARK-010'});
assert(campusHtml.includes('data-campus-site="ARK-013"'));assert(campusHtml.indexOf('data-campus-site="ARK-013"')<campusHtml.indexOf('data-geo-pick="ARK-013"'));assert(!campusHtml.includes('data-campus-site="ARK-014"'));assert(host.includes('campus-map.js')&&sw.includes('campus-map.js'));
console.log('Campus floor privacy regression passed');

const special=require('../data/locations/depth-sea-map.js');
for(const scope of ['depth','sea'])for(const floor of scope==='depth'?[-3,-2,-1]:[-1,0]){const v={scope,floor};assert.equal(special.project({}, {},v).length,0);const sites=scope==='depth'?geography.underground.layouts.flatMap(l=>l.positions):geography.maritimePlanning.sites;for(const p of sites.filter(p=>p.floor===floor)){const raw={[p.id]:'visited'},facts={mature:true};assert.equal(special.project(raw,facts,v).some(m=>m.id===p.id),project(raw,facts,v).markers.some(m=>m.id===p.id));assert(!special.project({[p.id]:'rumored'},facts,v).some(m=>m.id===p.id));assert(!special.project(raw,facts,{scope,floor:floor+1}).some(m=>m.id===p.id));}}
assert(!special.project({'HAF-027':'visited'},{},{scope:'sea',floor:0}).length);
assert(!special.project({'TIE-027':'visited'},{},{scope:'depth',floor:-2}).length);
assert(host.includes('depth-sea-map.js')&&sw.includes('depth-sea-map.js'));
console.log('Depth and sea map regression passed');

for(const file of ['campus-map.js','depth-sea-map.js']){
 const src='data/locations/'+file;
 assert(host.indexOf(src)>host.indexOf('data/locations/map-projection.js'));
 assert(host.indexOf(src)<host.indexOf('data/locations/map-ui.js'));
 assert.equal(host.split(src).length,2);
 assert.equal(sw.split(src).length,2);
}
