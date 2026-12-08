"use strict";
const A=require("node:assert/strict"),E=require("../data/combat-environment.js"),V=require("../data/combat-visual.js");
const crate=E.instantiate("crate",1,2,"crate"),wall=E.instantiate("wall",2,2,"wall");const arena={objects:[{...crate,hp:1,state:"burning"},{...wall,hp:0,state:"destroyed"},{...E.instantiate("table",1,2,"secret"),hidden:true}],zones:[{x:1,y:2,type:"fire",duration:2},{x:1,y:2,type:"smoke",duration:1},{x:1,y:2,type:"ice",duration:0},{x:1,y:2,type:"electric",duration:2,hidden:true}]};const before=JSON.stringify(arena);const c=V.cell(arena,1,2);A.equal(c.objects.length,1);A.equal(c.objects[0].asset,"kiste");A.equal(c.objects[0].damaged,true);A.equal(c.objects[0].state,"Brennend");A.equal(c.effects.length,2);A.equal(V.cell(arena,2,2).objects[0].dead,true);A.equal(V.cell(arena,2,2).objects[0].cover,0);A.equal(V.cell(arena,2,2).objects[0].asset,null);A.deepEqual(V.cell(arena,0,0),{objects:[],effects:[]});A.equal(JSON.stringify(arena),before);console.log("Combat visual projection passed");

const types=Object.keys(E.objects);
for(const type of types){
 const g=V.geometry(type);
 A.ok(Object.isFrozen(g));
 A.ok(Number.isInteger(g.width)&&g.width>=1);
 A.ok(Number.isInteger(g.height)&&g.height>=1);
 A.ok(g.anchorX>=0&&g.anchorX<=1&&g.anchorY>=0&&g.anchorY<=1);
 A.ok(Number.isFinite(g.scale)&&g.scale>0);
 A.ok(["ground","object","overhead"].includes(g.layer));
 const o=E.instantiate(type,0,0,"probe");
 const a={objects:[o]};const snapshot=JSON.stringify(a);
 A.deepEqual(V.cell(a,0,0).objects[0].geometry,g);
 A.equal(V.cell(a,1,0).objects.length,0);
 A.equal(JSON.stringify(a),snapshot);
}
A.equal(V.geometry("oil").layer,"ground");
A.equal(V.geometry("chandelier").layer,"overhead");
A.equal(V.geometry("stall").width,2);
A.equal(V.geometry("stall").height,2);
A.equal(V.geometry("hay").scale,.85);
A.deepEqual(V.geometry("constructor"),V.geometry("unknown"));
A.equal(E.objects.stall.blocksMove,true);
console.log("Presentation geometry verified for "+types.length+" object types; occupancy unchanged");
