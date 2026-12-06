/* Stable production manifest; pending images must not be requested by the renderer. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestCombatAssets=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const packs=[
["Natur",["hay","fence","bush","rock"]],
["Hafen",["oil","net","cart","sluice"]],
["Hextech",["generator","pipe","valve","furnace"]],
["Mobiliar",["bench","table","bookshelf","workbench"]],
["Tempel",["altar","candle","holyWater","pillar"]],
["Adel",["curtain","statue","mirror","throne"]],
["Stadt",["stall","scaffold","lantern","fountain"]],
["Untergrund",["grate","rubble","mushroom","tombstone"]],
["Besonderheiten",["rune","chandelier","gallows","firework"]]
];
const entries=Object.freeze(packs.flatMap(([group,ids],i)=>ids.map((type,j)=>Object.freeze({id:"CE-"+String(i*4+j+1).padStart(3,"0"),type,group,atlas:i+1,row:Math.floor(j/2)+1,column:j%2+1,path:"assets/combat2/objects/"+type+".webp",ready:false}))));
const byType=Object.freeze(Object.fromEntries(entries.map(e=>[e.type,e])));
function path(type){const e=Object.hasOwn(byType,type)?byType[type]:null;return e?.ready===true?e.path:null;}
return Object.freeze({version:1,entries,byType,path});
});
