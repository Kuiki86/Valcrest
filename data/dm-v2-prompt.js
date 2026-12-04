/* Prompt composition: conservative candidate, opt-in. No lore or state removal.
 * Preserve all semantic requirements of the replaced rule. */
(function(root){
'use strict';
const old='- KONTINUITÄT: Halte dich an AKTUELLE SZENE und KANON. Sende "szene" vollständig, sobald sich Ort, Anwesende, Positionen oder Lage ändern (sonst weglassen). Jede Figur behält ihre Bezeichnung: Eine namenlose Figur („der Lauscher“) ist immer dieselbe Person, bis sie enthüllt wird – dann "enthuellt":{"alt":"der Lauscher","neu":"Name"}. Erfinde keine zweite Figur für eine bestehende Rolle. Neue feste Tatsachen (Gegenstände, Verstecke, wer was weiß) meldest du als "kanon":["kurzer Fakt"]. Prüfe freie Aktionen des Spielers an der Szene: Ist etwas unmöglich, begründe es mit dem, was dort schon steht – erfinde keine neuen Hindernisse, die dem Bisherigen widersprechen.';
const compact='- KONTINUITÄT: AKTUELLE SZENE und KANON gelten. Bei Änderungen von Ort, Anwesenden, Positionen oder Lage sende vollständige "szene", sonst weglassen. Bewahre Figurenbezeichnungen, keine Doppelrollen; Enthüllung bekannter Figur: "enthuellt":{"alt":"der Lauscher","neu":"Name"}. Neue feste Fakten (Besitz, Verstecke, Wissen): "kanon":["kurzer Fakt"]. Prüfe freie Aktionen an der Szene; begründe Unmögliches mit bestehenden Fakten, keine widersprüchlichen Hindernisse. Atmosphäre und Dialog frei im Kanon. Mechanische Belohnungen sind Vorschläge.';
function compose(base,sbr,ncl,enabled){
 const full=base+(sbr?'\n'+sbr:'')+(ncl?'\n'+ncl:'');
 if(!enabled||!ncl||base.split(old).length!==2)return {prompt:full,optimized:false,fullLength:full.length};
 const candidate=base.replace(old,()=>compact)+(sbr?'\n'+sbr:'');
 // retain the extra NCL constraint only when echoSlot is present in the prompt.
 const echo=base.includes('"echoSlot": true nur')?'\nEchoplatz nur bei tatsächlich neu erfüllter großer Mission mit Seelenritual.':'';
 const prompt=candidate+echo;
 return prompt.length<full.length?{prompt,optimized:true,fullLength:full.length}:{prompt:full,optimized:false,fullLength:full.length};
}
const api={compose,old,compact};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValcrestPromptV2=api;
})(globalThis);
