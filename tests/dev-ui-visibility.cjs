'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const dm=fs.readFileSync(path.join(root,'data/app/02-speicher-dm.js'),'utf8');
const ui=fs.readFileSync(path.join(root,'data/app/08-oberflaeche.js'),'utf8');
// Syntax-check full production scripts without executing browser-only code.
for(const [name,source] of [['dm',dm],['ui',ui]]) assert.doesNotThrow(()=>new vm.Script(source,{filename:name+'.js'}));
assert.match(dm,/function dmxBenchModal\(\)\{if\(!devIsHero\(\)\)return /);
assert.match(dm,/\$\{devIsHero\(\)\?\x60<details class="small"[^\n]*Entwicklung: Testengine und Benchmark/);
for(const entry of ['dmxBenchLoad','dmxBenchBundled','dmxBenchRun','dmxBenchExport']) {
 assert.match(dm,new RegExp('(?:async )?function '+entry+'\\([^)]*\\)\\{if\\(!devIsHero\\(\\)\\)return;'));
}
for(const action of ['dmxBenchOpen','dmxBenchRun','dmxBenchStop','dmxBenchExport','dmxBenchReset','dmxBenchBack','dmxBenchBundled','dmxSpeedClear','dmxFaultsClear','dmxDevToggle','dmxNeu','dmxV22','dmxUsageReset']) {
 assert.ok(ui.includes("case '"+action+"':if(!devIsHero())return;"),action+' should be restricted to admin_dev');
}
assert.ok(ui.includes("case 'dmxTest':dmxTestRun();"),'Normal provider connection test remains available');
console.log('Developer-only benchmark visibility checks passed');
