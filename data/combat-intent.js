/* Conservative German intent recognition. No execution, no model call. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./combat-environment.js"),require("./combat-interactions.js"));else root.ValcrestCombatIntent=factory(root.ValcrestEnvironment,root.ValcrestInteractions);})(typeof globalThis!=="undefined"?globalThis:this,function(E,I){
"use strict";
const rules=[
[/^(?:ich )?(?:werfe|kippe|stosse) (?:den |einen )?tisch um$/,"overturn",["table"]],
[/^(?:ich )?(?:schiebe|verschiebe) (?:die |den |das |eine |einen |ein )?(kiste|fass|wagen|bank)(?: weg| weiter)?$/,"push",["crate","barrel","cart","bench"]],
[/^(?:ich )?drehe (?:den |einen )?spiegel(?: um)?$/,"rotate",["mirror"]],
[/^(?:ich )?(?:oeffne|betaetige) (?:das |die |den )?(ventil|schleuse)$/,"operate",["valve","sluice"]],
[/^(?:ich )?lasse (?:den )?kronleuchter (?:herabfallen|herabstuerzen|fallen)$/,"drop",["chandelier"]],
[/^(?:ich )?(?:giesse|schuette) (?:das )?oel aus$/,"spill",["barrel"]],
[/^(?:ich )?(?:zerschlage|zerstoere) (?:die |eine )?laterne$/,"breakLantern",["lantern"]],
[/^(?:ich )?aktiviere (?:den )?runenkreis$/,"activateRune",["rune"]],
[/^(?:ich )?sabotiere (?:den )?generator$/,"sabotage",["generator"]],
[/^(?:ich )?loesche (?:das )?feuer$/,"extinguish",null]
];
const names={kiste:"crate",fass:"barrel",wagen:"cart",bank:"bench",ventil:"valve",schleuse:"sluice"};
function normalize(text){return text.toLowerCase().normalize("NFC").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").trim().replace(/[.!]+$/,"").replace(/\s+/g," ");}
function interpret(text,state,actor){
if(typeof text!=="string"||!state||!Array.isArray(state.objects)||!actor)return {kind:"dm"};
const t=normalize(text);if(!t||t.length>160)return {kind:"dm"};
for(const [re,type,ids] of rules){const match=re.exec(t);if(!match)continue;
const allowed=match[1]?[names[match[1]]]:ids;
const objects=state.objects.filter(o=>o.hidden!==true&&o.discovered!==false&&o.hp!==0&&!["ash","destroyed"].includes(o.state)&&(!allowed||allowed.includes(o.objectId))&&(type!=="extinguish"||o.state==="burning")&&(type!=="spill"||o.contents==="oil"));
const candidates=objects.map(o=>({id:o.instanceId,name:E.objects[o.objectId]?.name||o.objectId,x:o.x,y:o.y,action:{type,targetId:o.instanceId}})).map(c=>({...c,preview:I.preview(state,actor,c.action)}));
const valid=candidates.filter(c=>c.preview.ok);
if(valid.length===1)return {kind:"local",action:valid[0].action};
if(valid.length>1)return {kind:"clarify",options:valid.map(({preview,...c})=>c)};
return {kind:"blocked",reason:candidates.length===1?candidates[0].preview.reason:candidates.length?"noReachableTarget":"missingTarget"};
}
return {kind:"dm"};
}
return Object.freeze({interpret});
});
