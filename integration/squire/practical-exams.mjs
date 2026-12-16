// Squire teaching simulator. No native combat, inventory, entitlement or save mutations.
export function createPracticalExamEngine(){
 const A=(id,label,cost,requires,provides,blocks=[])=>({id,label,cost,requires,provides,blocks});
 const specs={
 "WML-01":{title:"Die Fährte und die Entscheidung",scenario:"Zwei Wege führen durch den Übungswald. Eine alte Spur und eine frische Beobachtung sind im Feldbuch verzeichnet. Der Auftrag verlangt eine begründete Route, nicht den Fang eines Tieres.",goal:["evidence","route"],budget:5,actions:[A("inspect","Frische Spur untersuchen",1,[],["evidence"]),A("compare","Beide Befunde im Feldbuch vergleichen",2,[],["evidence"]),A("follow","Bestätigten Weg wählen",2,["evidence"],["route"]),A("withdraw","Begründet den sicheren Rückweg wählen",1,["evidence"],["route"]),A("guess","Unbestätigte Kreatur behaupten",1,[],["guess"])]},
 "WML-02":{title:"Die Beute des Waldes",scenario:"Ein abgeschlossener Übungsfall enthält ein bestätigtes Beuteprofil. Ein zweiter Fund ist bereits geborgen. Nur der neue Fund darf verbucht werden.",goal:["verified","profile","harvest"],budget:5,actions:[A("check","Begegnungsprotokoll prüfen",1,[],["verified"]),A("mentor","Bestätigung des Ausbilders einholen",2,[],["verified"]),A("profile","Zulässiges Beuteprofil abgleichen",1,["verified"],["profile"]),A("harvest","Neuen Fund einmalig verbuchen",1,["profile"],["harvest"]),A("duplicate","Bereits geborgenen Fund nochmals verbuchen",1,[],["duplicate"])]},
 "WML-03":{title:"Das Vertrauen eines Gefährten",scenario:"Ein ungebundenes Übungstier zeigt bestätigte Bereitschaft. Ein zweites Tier gehört bereits einem anderen Ausbilder. Die Aufgabe verlangt eine freiwillige, zulässige Bindung.",goal:["identity","willing","capacity","bond"],budget:6,actions:[A("identity","Herkunft und Besitzerstatus prüfen",1,[],["identity"]),A("observe","Bestätigte Bereitschaft beobachten",1,["identity"],["willing"]),A("dialogue","Vorhandene Tierkommunikation nutzen",2,["identity"],["willing"]),A("capacity","Gefährtenkapazität prüfen",1,[],["capacity"]),A("bond","Freiwillige Bindung bestätigen",1,["identity","willing","capacity"],["bond"]),A("take","Fremdes Tier übernehmen",1,[],["forced"])]},
 "WML-04":{title:"Ein Zeichen, vier Befehle",scenario:"Ein gebundener Gefährte soll eine Übungsmarke bewachen oder einen zugelassenen Gefährten unterstützen. Der Besitzer muss ihn erreichen können.",goal:["owner","range","subject","command"],budget:6,actions:[A("owner","Eigene Bindung überprüfen",1,[],["owner"]),A("range","Kommunikationsreichweite bestätigen",1,[],["range"]),A("guard","Zulässige Wachmarke bestimmen",1,[],["subject"]),A("assist","Zulässigen Hilfsauftrag bestimmen",1,[],["subject"]),A("command","Geprüften Befehl erteilen",1,["owner","range","subject"],["command"]),A("remote","Außer Reichweite befehlen",1,[],["invalid"])]},
 "WML-05":{title:"Das Gewand des Geschosses",scenario:"Die Übungsfigur trägt eine Rüstung. Ziel ist eine bestätigte korrosive Wirkung. Die magische Eigenschaft darf nicht als zweiter Elementarschaden verrechnet werden.",goal:["compatible","defense","profile","resolved"],budget:6,actions:[A("ammo","Passende Übungsmunition auswählen",1,[],["compatible"]),A("armor","Rüstung im Profil bestätigen",1,[],["defense"]),A("profile","Korrosionsprofil abgleichen",1,["defense"],["profile"]),A("mentor","Vorhandenen Korrosionseffekt bestätigen lassen",2,["defense"],["profile"]),A("resolve","Bestätigten Übungstreffer einmal auswerten",1,["compatible","profile"],["resolved"]),A("double","Säureschaden zusätzlich erfinden",1,[],["duplicate"])]},
 "WML-06":{title:"Bann, Gift und Fesselung",scenario:"Die Übungsfigur ist von einem bestätigten magischen Effekt umgeben. Ziel ist es, diesen Effekt zu stören; bloßer Schaden erfüllt den Auftrag nicht.",goal:["diagnosed","ban","hit","resolved"],budget:6,actions:[A("diagnose","Aktiven magischen Effekt untersuchen",1,[],["diagnosed"]),A("mentor","Effekt durch den Ausbilder bestätigen",2,[],["diagnosed"]),A("ban","Kompatibles Bannprofil auswählen",1,["diagnosed"],["ban"]),A("hit","Bestätigten Übungstreffer erfassen",1,["ban"],["hit"]),A("resolve","Zulässige Bannwirkung auswerten",1,["hit","diagnosed"],["resolved"]),A("poison","Gift als magischen Bann ausgeben",1,[],["invalid"])]},
 "WML-07":{title:"Zwei Geschosse, ein Entschluss",scenario:"Ein Übungsschütze hat eine zulässige gemeinsame Aktion mit zwei Geschossen. Beide müssen legal sein; die Meisterschaft darf nur einmal berücksichtigt werden.",goal:["budget","lines","shot1","shot2","mastery"],budget:7,actions:[A("quiver","Ausgerüsteten Übungsköcher bestätigen",1,[],["budget"]),A("stack","Zählbaren Übungsvorrat bestätigen",2,[],["budget"]),A("lines","Beide Schusslinien prüfen",1,[],["lines"]),A("first","Erstes Geschoss auswerten",1,["budget","lines"],["shot1"]),A("second","Zweites Geschoss auswerten",1,["shot1"],["shot2"]),A("mastery","Gemeinsame Grundhandlung einmal verbuchen",1,["shot2"],["mastery"]),A("extra","Folgeschuss als zusätzliche Erfahrung buchen",1,[],["duplicate"])]},
 "WML-08":{title:"Der Regen über dem Schlachtfeld",scenario:"Zwei Übungsflächen stehen zur Wahl. Beide besitzen zwei bestätigte unterschiedliche Zielmarken; außerhalb der gewählten Fläche darf kein Ziel erfasst werden.",goal:["area","targets","budget","rain"],budget:6,actions:[A("area-a","Zulässige Fläche A wählen",1,[],["area"],["area"]),A("area-b","Zulässige Fläche B wählen",2,[],["area"],["area"]),A("targets","Zwei unterschiedliche Flächenziele prüfen",1,["area"],["targets"]),A("budget","Geschossbudget bestätigen",1,[],["budget"]),A("rain","Pfeilregen einmal auswerten",1,["targets","budget"],["rain"]),A("global","Alle Ziele der Arena auswählen",1,[],["invalid"])]},
 "WML-09":{title:"Die acht Schulen der Waffe",scenario:"Die Übungswaffe ist eine Stangenwaffe. Die Aufgabe verlangt die richtige Klassenbestimmung und eine gültige Übung, nicht eine neue Meisterschaft.",goal:["class","rank","practice"],budget:5,actions:[A("tags","Bestätigte Waffenmerkmale prüfen",1,[],["class"]),A("mentor","Waffenklasse beim Lehrmeister bestätigen",2,[],["class"]),A("rank","Vorhandenen Klassenrang nachschlagen",1,["class"],["rank"]),A("practice","Zulässige Klassenübung wählen",1,["rank"],["practice"]),A("wrong","Klingenrang auf Stangenwaffe übertragen",1,[],["invalid"])]},
 "WML-10":{title:"Erfahrung ist keine Wiederholung",scenario:"Das Protokoll enthält eine Grundhandlung und zwei Folgeeffekte. Die Grundhandlung wurde noch nicht verbucht.",goal:["root","check","award"],budget:5,actions:[A("root","Grundhandlung im Protokoll markieren",1,[],["root"]),A("mentor","Grundhandlung durch Ausbilder bestätigen",2,[],["root"]),A("check","Bestehende Meisterschaftsquittung prüfen",1,["root"],["check"]),A("award","Grundhandlung einmal verbuchen",1,["check"],["award"]),A("proc","Folgeeffekte gesondert verbuchen",1,[],["duplicate"])]},
 "WML-11":{title:"Die Antwort der Klinge",scenario:"Eine Übungsklinge ist ausgerüstet. Ein gültiges Ziel und eine freie Aktion stehen bereit. Fintenstoß oder regulärer Angriff sind zulässige Antworten; die Haltung zählt nicht als kostenlose Zusatzaktion.",goal:["weapon","legal","action"],budget:5,actions:[A("weapon","Ausgerüstete Klinge prüfen",1,[],["weapon"]),A("legal","Rang, Ziel und Aktionsfenster bestätigen",1,["weapon"],["legal"]),A("feint","Verfügbaren Fintenstoß wählen",1,["legal"],["action"],["action"]),A("regular","Regulären Angriff wählen",1,["legal"],["action"],["action"]),A("free","Kostenlose zusätzliche Haltung beanspruchen",1,[],["invalid"])]},
 "WML-12":{title:"Der Meister im richtigen Augenblick",scenario:"Nach einem Zielwechsel muss eine neue Übungsaktion bewertet werden. Eine alte Technikfreigabe gilt nicht für das neue Ziel.",goal:["round","target","legal","action"],budget:6,actions:[A("round","Aktuelle Runde und Ausrüstung prüfen",1,[],["round"]),A("target","Neues Ziel bestätigen",1,[],["target"]),A("tech","Aktuelle Technik erneut prüfen",1,["round","target"],["legal"]),A("regular","Reguläre Aktion erneut prüfen",1,["round","target"],["legal"]),A("action","Geprüfte Aktion einmal bestätigen",1,["legal"],["action"]),A("stale","Alte Zielfreigabe wiederverwenden",1,[],["invalid"])]}
 };
 const bad=new Set(["guess","duplicate","forced","invalid"]);
 const ids=Object.keys(specs);
 function generate(id,seed){
  if(!Object.hasOwn(specs,id)||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)return null;
  let x=seed>>>0;
  const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x;};
  const s=specs[id],actions=s.actions.map(a=>({...a,requires:[...a.requires],provides:[...a.provides],blocks:[...a.blocks]}));
  // Vary the available time budget and choice order; never vary canonical rules.
  const budget=s.budget+(rand()%2);
  for(let i=actions.length-1;i>0;i--){const j=rand()%(i+1);[actions[i],actions[j]]=[actions[j],actions[i]];}
  return {id,seed,title:s.title,scenario:s.scenario,budget,goal:[...s.goal],actions};
 }
 function start(p){return {spent:0,flags:[],used:[]};}
 function move(p,s,actionId){
  const a=p.actions.find(a=>a.id===actionId);
  if(!a||s.used.includes(a.id)||s.spent+a.cost>p.budget||!a.requires.every(f=>s.flags.includes(f))||a.blocks.some(f=>s.flags.includes(f)))return null;
  return {spent:s.spent+a.cost,flags:[...new Set([...s.flags,...a.provides])],used:[...s.used,a.id]};
 }
 function passed(p,s){return p.goal.every(f=>s.flags.includes(f))&&!s.flags.some(f=>bad.has(f));}
 function evaluate(id,seed,answer){
  const p=generate(id,seed);
  if(!p||!Array.isArray(answer)||answer.length>p.actions.length||answer.some(a=>typeof a!=="string"))return {ok:false,reason:"input"};
  let s=start(p);
  for(const a of answer){const n=move(p,s,a);if(!n)return {ok:false,reason:"illegal-action",actionId:a,spent:s.spent};s=n;}
  return {ok:true,passed:passed(p,s),spent:s.spent,remaining:p.budget-s.spent,completed:p.goal.filter(f=>s.flags.includes(f)).length,total:p.goal.length,invalid:s.flags.some(f=>bad.has(f)),authorizing:false};
 }
 function solve(id,seed,limit=2){
  const p=generate(id,seed);if(!p||!Number.isSafeInteger(limit)||limit<1||limit>64)return [];
  const out=[],distinct=new Set();
  function dfs(s){
   if(out.length>=limit||s.flags.some(f=>bad.has(f)))return;
   if(passed(p,s)){
    // Reject paths containing dispensable actions. Different solutions must
    // use genuinely different minimal action sets, not just extra steps.
    const redundant=s.used.some((_,i)=>{
     let q=start(p);
     for(const a of s.used.filter((_,j)=>j!==i)){q=move(p,q,a);if(!q)return false;}
     return passed(p,q);
    });
    const key=[...s.used].sort().join("|");
    if(!redundant&&!distinct.has(key)){distinct.add(key);out.push([...s.used]);}
    return;
   }
   for(const a of p.actions){const n=move(p,s,a.id);if(n)dfs(n);if(out.length>=limit)return;}
  }
  dfs(start(p));return out;
 }
 function project(id,seed){
  const p=generate(id,seed);if(!p)return null;
  return {id,seed,title:p.title,scenario:p.scenario,budget:p.budget,objectives:p.goal.length,actions:p.actions.map(a=>({id:a.id,label:a.label,cost:a.cost,requires:[...a.requires],blocks:[...a.blocks]})),authorizing:false};
 }
 return Object.freeze({ids:Object.freeze(ids),project,evaluate,solve});
}
