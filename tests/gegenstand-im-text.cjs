'use strict';
// Things the narrator describes and that exist as items are linked and underlined, also when he bends their names. Ordinary words are not.
// Usage: node --test tests/gegenstand-im-text.cjs   (repository root as cwd)
const t=require('node:test'),A=require('node:assert/strict'),{load}=require('./helpers/host.cjs');
const g=load(['newGame','linkItems','ilIndex','IT']);g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
const u=s=>[...g.linkItems('<p>'+s+'</p>').matchAll(/data-v="([^"]+)"[^>]*>([^<]+)</g)].map(m=>[m[2],m[1]]);
t('every name still finds its own item',()=>{const {map}=g.ilIndex();for(const [n,k] of Object.entries(map))A.deepEqual(u(g.IT[k].n)[0]?.[1],k,n)});
t('bent names: adjective, umlaut and ending',()=>{for(const [s,w,k] of [['Du findest einen rostigen Dolch.','rostigen Dolch','dolch'],['Zwei Heiltränke stehen da.','Heiltränke','heiltrank'],['mit großen Heiltränken','großen Heiltränken','grheiltrank'],['Drei Runensteine glimmen.','Runensteine','runenstein'],['Schattenumhänge hängen am Haken.','Schattenumhänge','umhang'],['Er trägt den Mantel der lautlosen Gassen.','Mantel der lautlosen Gassen','ua09']])A.deepEqual(u(s),[[w,k]],s)});
t('ordinary words stay plain, markup survives',()=>{A.deepEqual(u('Der Speerträger dankt, die Gassen sind dunkel, ein Dolch blitzt, Runen glühen, die Lampe brennt, der Juwelier nickt, ein Spiegel, eine Klinge.'),[]);const h='<p class="Dietrich">Ein <b>Wetzstein</b>, noch ein Wetzstein.</p>',r=g.linkItems(h);A.ok(r.startsWith('<p class="Dietrich">'));A.equal(r.match(/<button/g).length,1);A.equal(r.replace(/<\/?button[^>]*>/g,''),h)});
