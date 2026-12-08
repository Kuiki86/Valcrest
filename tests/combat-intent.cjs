"use strict";
const A=require("node:assert/strict"), E=require("../data/combat-environment.js"), F=require("../data/combat-intent.js");
const tiles=Array.from({length:25},(_,i)=>({x:i%5,y:Math.floor(i/5)}));
const actor={x:2,y:2,actions:2,waterCharges:1};
const obj=(id,x=3,y=2,extra={})=>({...E.instantiate(id,x,y,id+x+y),...extra});
const state=(...objects)=>({tiles,objects,zones:[]});
const parse=(text,s,a=actor)=>F.interpret(text,s,a);
for(const [text,id,type,extra] of [
["Ich werfe den Tisch um.","table","overturn",{}],["Ich verschiebe die Kiste.","crate","push",{}],["Ich drehe den Spiegel.","mirror","rotate",{}],["Ich öffne das Ventil.","valve","operate",{}],["Ich öffne die Schleuse.","sluice","operate",{}],["Ich lasse den Kronleuchter fallen.","chandelier","drop",{}],["Ich gieße Öl aus.","barrel","spill",{contents:"oil"}],["Ich zerschlage die Laterne.","lantern","breakLantern",{lit:true}],["Ich aktiviere den Runenkreis.","rune","activateRune",{resonanceReady:true}],["Ich sabotiere den Generator.","generator","sabotage",{}],["Ich lösche das Feuer.","hay","extinguish",{state:"burning"}]]){
const s=state(obj(id,3,2,extra)),before=JSON.stringify(s),r=parse(text,s);A.equal(r.kind,"local",text);A.equal(r.action.type,type);A.equal(JSON.stringify(s),before);
}
A.equal(parse("Ich werfe den Tisch um",state(obj("table",4,4))).kind,"blocked");
A.equal(parse("Ich werfe den Tisch um",state(obj("table",3,2,{hidden:true}))).reason,"missingTarget");
A.equal(parse("Ich werfe den Tisch um",state(obj("table"),obj("table",2,3))).kind,"clarify");
A.equal(parse("Ich werfe den Tisch um",state(obj("table")),{...actor,actions:0}).reason,"insufficientActions");
A.equal(parse("Ich werfe den Tisch nicht um",state(obj("table"))).kind,"dm");
A.equal(parse("Ich werfe den Tisch um und greife an",state(obj("table"))).kind,"dm");
A.equal(parse("Ich gieße Öl aus",state(obj("barrel"))).kind,"blocked");
console.log("Local German intent and ambiguity tests passed");
