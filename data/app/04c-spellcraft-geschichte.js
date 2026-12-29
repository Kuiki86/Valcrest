/* ============ Spellcraft außerhalb des Kampfes (Geschichte, Zaubermenü) ============
   Spellcraft im nativen Kampf: Modul der Kampfengine (data/app/04-kampf.js).
   Verschoben aus 04-kampf.js ohne Änderung (Entscheidung 82). */
/* ============ Decision 68: Spellcraft outside combat (castModal) ============
   Story insights (decision 66): the DM narrates within a fixed spoiler limit.
   Arkane Analyse is resolved by the game itself (no DM, curses never shown).
   Gestaltwandlung in the story: engine world minutes, stealth and perception of
   the form as check bonuses, STR/GES as in combat; no speech, items or spells.
   A story form that is still active when a combat starts continues there with
   the combat duration of its rank (one effect, engine durations). */
const SPELLCRAFT_STORY_FAMILIES=['insight','analysis','tracking','transformation','transformationFusion','command','commandFusion','double','scene','bann'];
const SPELLCRAFT_STORY_GUARD='Enthülle nur, was in der aktuellen Szene bereits angelegt ist (anwesende Personen, Wesen, Gegenstände, Spuren, Schriften). Nie künftige Ereignisse, Pläne, Absichten, Geheimnisse der Handlung oder Wendungen, nie verdeckte Flüche. Ist das Ziel dem Helden unbekannt, gibt die Szene nichts Passendes her oder würde das Ergebnis eine noch nicht enthüllte Wendung verraten, bleibt der Zauber ohne klares Ergebnis; sag das in einem Satz. Erfinde keine Spielwerte, Beute oder Folgen.';
const SPELLCRAFT_STORY_EFFECTS={spectrum:'zeigt magische Elemente und Auren an einem Ziel direkt vor dem Helden',fatigue:'zeigt Struktur, Abnutzung und Schwachstellen eines Gegenstands, Bauwerks oder Wesens direkt vor dem Helden',vitals:'zeigt Gesundheit und Zustand eines Wesens direkt vor dem Helden',illusion:'zeigt, ob etwas direkt vor dem Helden eine Illusion oder verschleiert ist, und welcher Art',script:'entschlüsselt eine Schrift, Chiffre oder Rune, die der Held vor sich hat',microstructure:'zeigt die Feinstruktur eines Gegenstands vor dem Helden (Material, Bearbeitung, Spuren der Herstellung)',veilTrace:'zeigt Spuren von Verschleierung im Umkreis',life:'zeigt Lebewesen im Umkreis (wie viele, lebend oder untot), nicht wer sie sind',outline:'zeigt Umrisse von Wesen und Dingen im Umkreis, auch hinter Wänden',hextech:'zeigt Hextech-Geräte und Hextech-Energie im Umkreis',rift:'zeigt Sphärenrisse und Übergänge zu anderen Ebenen im Umkreis',knownLife:'ruft das Lebenszeichen einer dem Helden bekannten Person aus der Ferne: ob sie lebt und wie es ihr ungefähr geht, kein Ort',tracking:'zeigt die grobe Richtung zu einem dem Helden bekannten Ort oder einer bekannten Person, keine Entfernung und kein Weg'};
// The narrative engine already implements all registered insight effects. Keep
// its eligibility separate from combat selection; Nexus may learn either route.
function spellcraftStoryInsightEligible(e,E){const op=E?.insight?.fusions?.[e?.effectId];return e?.family==='insight'&&Number.isSafeInteger(e.rank)&&e.rank>=1&&e.rank<=4&&!!op?.limits?.[e.rank-1]&&Object.hasOwn(SPELLCRAFT_STORY_EFFECTS,op.effect)}
// Command fusions told in the adventure (Imperative Wächterrune: the command waits in a rune for the next person).
function spellcraftStoryCommandEligible(e,E){return e?.family==='commandFusion'&&Number.isSafeInteger(e.rank)&&e.rank>=1&&e.rank<=4&&Object.hasOwn(E?.imperative?.fusions??{},e.effectId)}
const spellcraftNow=()=>(S?.day??0)*1440+(S?.min??0);
function spellcraftStoryForm(){const f=S?.spellcraftStoryForm;return f&&spellcraftNow()<f.until?f:null}
// Decision 69 (author 19:58): combat families are castable narratively outside
// combat like a native spell (castOutside): cost paid, the DM narrates, no game values.
const SPELLCRAFT_NARRATIVE_FAMILIES=['elementShield','boost','strengthening','vitality','vitalityFusion','sensor','stasis','nullzone','reaction','infection','construct','constructFusion','summon','summonFusion','acoustic','corpse','corpseFusion','fieldFusion','single','aura'];
function spellcraftStorySpells(){const x=S?.spellcraft?.personal,E=spellcraftCombatEngines();if(!x||!E)return[];const combat=new Set(spellcraftPersonalSpells().filter(([,e])=>SPELLCRAFT_NARRATIVE_FAMILIES.includes(e.family)).map(([k])=>k));
 return Object.entries(x).filter(([k])=>combat.has(k)).concat(Object.entries(x).filter(([,e])=>(e?.family==='structure'&&e.effectId==='016'||['seal','sealFusion'].includes(e?.family)||e?.family==='structureFusion'&&SPELLCRAFT_STORY_STRUCTURE.includes(SPELLCRAFT_STRUCTURE_FUSIONS[e.effectId]?.effect)||['spatial','spatialFusion','ritual','speech','locate','curseSight'].includes(e?.family))&&spellcraftPersonalFamilyOk(e,E)),Object.entries(x).filter(([,e])=>SPELLCRAFT_STORY_FAMILIES.includes(e?.family)&&(e.family!=='insight'||spellcraftStoryInsightEligible(e,E))&&(e.family!=='transformation'||e.effectId===E.transformation?.core)&&(e.family!=='transformationFusion'||Object.hasOwn(E.transformation?.fusions??{},e.effectId))&&(!['analysis','tracking'].includes(e.family)||Object.hasOwn(E.insight?.cores??{},e.effectId))&&(e.family!=='command'||e.effectId===E.imperative?.core)&&(e.family!=='commandFusion'||Object.hasOwn(E.imperative?.fusions??{},e.effectId))&&(!['double','scene'].includes(e.family)||Object.hasOwn(E.illusion?.cores??{},e.effectId))&&(e.family!=='bann'||e.effectId===E.control?.bann)))}
function spellcraftStoryLimit(e){const op=spellcraftCombatEngines().insight.fusions[e.effectId],l=op.limits[e.rank-1];return l.remote?'aus der Ferne, genau eine dem Helden bekannte Person':l.range===1?'genau ein Ziel direkt vor dem Helden':`im näheren Umkreis, höchstens ${l.subjects} Wesen oder Dinge`}
function spellcraftStoryText(e,how){const E=spellcraftCombatEngines(),effect=e.family==='tracking'?'tracking':E.insight.fusions[e.effectId].effect;
 return `${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt den Spellcraft-Zauber „${e.name}“ (Rang ${['I','II','III','IV','V'][e.rank-1]}). Er ${SPELLCRAFT_STORY_EFFECTS[effect]}${e.family==='tracking'?'':'; Reichweite: '+spellcraftStoryLimit(e)}. Kosten bereits bezahlt: ${spellcraftPersonalCost(e)} Mana. SPOILER-GRENZE (verbindlich): ${SPELLCRAFT_STORY_GUARD}]`}
function spellcraftAnalysisLines(it,rank){const d=IT[it.def],out=[];
 out.push(`Material und Grundwirkung: ${d.n} (${d.k}${d.tags?.length?', '+d.tags.join(', '):''}), Qualität ${it.q??'–'}${d.desc?' – '+d.desc:''}`);
 if(rank>=2){const el=it.el||d.el;out.push(`Elemente und Affinitäten: ${el&&EL[el]?EL[el][0]:'keine Elementbindung'}${(it.aff||[]).length?' · '+it.aff.map(a=>a.k+(a.v!=null?' '+a.v:'')).join(', '):''}`)}
 if(rank>=3)out.push(`Struktur: ${d.sockN?(it.gems||[]).length+' von '+d.sockN+' Fassungen besetzt':'keine Fassungen'}${it.bonus&&(it.bonus.dmg||it.bonus.ac)?` · Verstärkung ${it.bonus.dmg?'Schaden +'+it.bonus.dmg:''}${it.bonus.dmg&&it.bonus.ac?', ':''}${it.bonus.ac?(d.k==='ruestung'?'Schutz +':'RK +')+it.bonus.ac:''}`:''}`);
 if(rank>=4)out.push(`Verzauberungen: ${it.ench!=null&&ENCH[it.ench]?ENCH[it.ench][0]+' – '+ENCH[it.ench][2]:it.prop&&PROPS[it.prop]?PROPS[it.prop][0]:'keine'}`);
 if(rank>=5){if(it.curse)it.curse.known=1;const c=it.curse||d.curse&&!it.pure;out.push(`Flüche: ${c?'Auf dem Gegenstand liegt ein Fluch.':'keine'}`)}// decision 93, engine layer „curse“: rank V also finds a hidden curse
 return out}
// Decision 92: a spell without any use in combat gains its mastery from successful casts in the adventure.
function spellcraftStoryOnly(e){return ['ritual','locate','curseSight'].includes(e?.family)||e?.family==='spatialFusion'&&e.effectId!==SPELLCRAFT_SPATIAL.jump.id||e?.family==='single'&&spellcraftSingleType(e)==='light'||e?.effectId==='pair:015:ERK-01:ALT-036'||e?.family==='insight'&&!SPELLCRAFT_INSIGHT_COMBAT.includes(spellcraftCombatEngines()?.insight?.fusions?.[e.effectId]?.effect)}
function spellcraftStoryCast(k,how='',choice=null){const r=spellcraftStoryCastRun(k,how,choice),e=r&&S?.spellcraft?.personal?.[k];if(e&&spellcraftStoryOnly(e))spellcraftCoreUse(e);return r}
function spellcraftStoryCastRun(k,how,choice){if(S?.combat||U.busy||!spellcraftWorldActionAllowed())return null;if(S.spellcraftStoryVeil&&!(S.spellcraft?.personal?.[k]?.family==='double'&&choice==='veil'))delete S.spellcraftStoryVeil;const x=S?.spellcraft?.personal?.[k];if(!x||!spellcraftStorySpells().some(([id])=>id===k))return null;
 if(spellcraftStoryForm()){toast('In Tiergestalt kannst du nicht zaubern.');return null}
 const e={...x,rank:spellcraftPersonalRank(x)},cost=spellcraftPersonalCost(e),h=H();
 if(e.family==='construct'&&e.effectId==='006'&&gosseL()){
  if(h.mana<cost){toast('Nicht genug Mana für die Ätherische Hand.');return null}
  const q=spellcraftCombatEngines().constructs.cores['006'].rules[e.rank-1];
  h.mana-=cost;spellcraftCoreUse(x);S.tascheHandBis=spellcraftNow()+q.minutes;
  return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||'Ich beschwöre die Ätherische Hand.',text:'Die Ätherische Hand unterstützt für '+q.minutes+' Minuten den nächsten Taschendiebstahl des Gossenkinds. Das Minispiel entscheidet über die Beute. Die Manakosten sind bezahlt.'}
 }
 if(e.family==='analysis'&&!S.inv.items.some(i=>i.uid===choice))return null;
 // Decision 76 (author: eye in combat and story): the Späherauge scouts the
 // scene for the engine's minutes and range; the DM keeps the spoiler limit.
 if((e.family==='construct'||e.family==='constructFusion')&&spellcraftConstructSpec(e).base==='008'){if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}h.mana-=cost;spellcraftCoreUse(x);
  const q=spellcraftCombatEngines().constructs.cores['008'].rules[e.rank-1],sp=spellcraftConstructSpec(e);
  return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${['I','II','III','IV','V'][e.rank-1]}). Ein unsichtbares ätherisches Auge löst sich von ihm, schwebt bis zu ${q.rangeMeters} Meter weit und überträgt etwa ${q.minutes} Minuten lang, was es sieht und hört; es durchdringt keine Wände und keine magischen Schleier${sp.effect==='veiledEye'?', ist selbst durch Magie verborgen':''}. Kosten bereits bezahlt: ${cost} Mana. SPOILER-GRENZE (verbindlich): Beschreibe nur, was an den erreichbaren Orten tatsächlich zu sehen ist. ${SPELLCRAFT_STORY_GUARD}]`}}
 if(e.family==='acoustic'){if(h.mana<cost)return null;h.mana-=cost;spellcraftCoreUse(x);return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||'Ich wirke '+e.name+'.',text:(how||'Ich wirke '+e.name+'.')+' [Vom Spiel bestätigt: Schallweben erzeugt ein Geräusch an einem erreichbaren Punkt, soweit Medium und Hindernisse die Ausbreitung erlauben. Nur tatsächlich hörfähige Wesen nehmen es wahr; ihre Reaktion entscheidet der DM anhand der Szene. Kein Schaden, keine Kontrolle, keine automatische Ablenkung, keine Enthüllung verborgener Personen. Mana bereits bezahlt: '+cost+'.]'}}
 // Decision 91: tracking via the DM, curse sight and material repair by the game.
 if(e.family==='locate')return spellcraftLocateStory(e,cost,how,choice);
 if(e.family==='curseSight')return spellcraftCurseSight(e,cost,choice);
 if(e.family==='structureFusion'&&e.effectId!=='pair:004:015')return spellcraftMendStory(e,cost,how,choice);
 // Decision 90: the game resolves the rituals; Tiersprache and Lichtlenkung are told with fixed limits.
 if(e.family==='ritual')return spellcraftRitualCast(e,cost,how,choice);
 if(e.family==='speech'||e.family==='single'&&spellcraftSingleType(e)==='light')return spellcraftSingleStory(e,cost,how,x);
 // Decision 87: Sphärenwanderung scouts via the DM with the spoiler limit; the jump and the other wanderings are told.
 if(e.family==='spatial'||e.family==='spatialFusion')return spellcraftSpatialStory(e,cost,how,x);
 // Decision 86: seals in the adventure are kept by the game; the owner may lift them for free.
 if(e.family==='seal'||e.family==='sealFusion'){const r=spellcraftSealStoryCast(e,cost,choice);if(r&&r._sbr&&e.family==='seal')spellcraftCoreUse(x);return r}
 // Decision 86: Siegelbrecher breaks an own seal (game) or an ordinary foreign spell seal (DM, main plot immune).
 if(e.family==='structureFusion'&&e.effectId==='pair:004:015'){if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
  const own=typeof choice==='string'&&choice.startsWith('seal:')?spellcraftSeals()[choice.slice(5)]:null;if(typeof choice==='string'&&choice.startsWith('seal:')&&!own)return null;h.mana-=cost;
  if(own){delete S.spellcraft.seals[own.id];return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||`Ich breche das Siegel auf ${own.target.name}.`,text:`${how||'Ich breche das Siegel auf '+own.target.name+'.'} [Vom Spiel bestätigt: Der Siegelbrecher zerstört das Siegel des Helden auf „${own.target.name}“; das Siegel ist fort. Kosten bereits bezahlt: ${cost} Mana. Ziehe kein weiteres Mana ab.]`}}
  // The game knows how strong the seal is: within the rank it breaks at once, above it the missing circles are played.
  const fremd=typeof schlossFremdWirken==='function'?schlossFremdWirken(e,how,cost):null;if(fremd)return fremd;
  return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${['I','II','III','IV'][e.rank-1]}) gegen ein Zaubersiegel in der Szene. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Nur gewöhnliche Zaubersiegel bis zur Stärke Rang+1 (${e.rank+1} von 5) zerbrechen; mechanische Schlösser, alte mächtige Siegel und Siegel, Bannkreise und Prüfungen der Haupthandlung bleiben unberührt. Ist kein Zaubersiegel da, verpufft der Zauber. Ziehe kein weiteres Mana ab.]`}}
 // Decision 85 (author: Rekonstruktion also in the story): own equipment is repaired by the game; anything else is narrated.
 if(e.family==='structure'&&e.effectId==='016'){if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
  if(typeof choice==='string'&&choice.startsWith('item:')){const it=spellcraftRepairItems().find(i=>'item:'+i.uid===choice);if(!it)return null;h.mana-=cost;spellcraftCoreUse(x);const q=spellcraftCombatEngines().structure.cores['016'].rules[e.rank-1],b=it.dur,n=dice(q.dice,q.sides);it.dur=Math.min(100,b+n);if(it.dur>=100)delete it.dur;return {kind:'repair',item:it.uid,text:`${IT[it.def].n}: ${(it.dur??100)-b} Haltbarkeit zurück (${it.dur??100}/100).`}}
  h.mana-=cost;return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${['I','II','III','IV','V'][e.rank-1]}) und setzt einen beschädigten, unbelebten Gegenstand der Szene wieder zusammen; fehlende Teile entstehen nicht neu, Lebendiges und Magie werden nicht geheilt. Kosten bereits bezahlt: ${cost} Mana. Erfinde keine Spielwerte. Ziehe kein weiteres Mana ab.]`}}
 if(SPELLCRAFT_NARRATIVE_FAMILIES.includes(e.family)){if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}h.mana-=cost;
  return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt den Spellcraft-Zauber „${e.name}“ (${spellcraftFamilyLabel(e)}, Rang ${['I','II','III','IV','V'][e.rank-1]}). Kosten bereits bezahlt: ${cost} Mana. Außerhalb des Kampfes wirkt er nur erzählerisch; erfinde keine Spielwerte oder dauerhaften Folgen. Ziehe kein weiteres Mana ab.]`}}
 if((e.family==='command'||e.family==='commandFusion')&&!spellcraftCommandList(e,true).includes(choice))return null;
 if(e.family==='double'&&!(choice==='double'||choice==='veil'&&e.rank>=spellcraftCombatEngines().illusion.veilFrom))return null;
 if((e.family==='transformation'||e.family==='transformationFusion')&&!spellcraftFormOptions(e).includes(choice)){toast('Diese Gestalt steht dir noch nicht offen.');return null}
 if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
 h.mana-=cost;spellcraftCoreUse(x);
 if(e.family==='command'||e.family==='commandFusion')return spellcraftStoryCommand(e,how,choice,cost);
 if(e.family==='double'||e.family==='scene')return spellcraftStoryIllusion(e,how,choice,cost);
 if(e.family==='bann'){const roll=1+rnd(20),tot=roll+H().level,dc=10+e.rank+md(rc11EffectiveStat(H(),'INT')),ok=tot<dc;
  return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt den Gezielten Bann (Rang ${['I','II','III','IV'][e.rank-1]}) gegen ein Siegel, eine Rune oder eine magische Falle in der Szene. Widerstandsprobe des Zaubers: ${tot} gegen SG ${dc} – ${ok?'der Bann gelingt':'der Zauber hält stand'}. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Nur gewöhnliche Schutz-, Schließ- und Fallenzauber bis zur Stärke Rang+1 (${e.rank+1} von 5) lassen sich bannen; alte, mächtige Siegel sind zu stark. Siegel, Bannkreise und Prüfungen der Haupthandlung sind immun, der Bann scheitert dort unabhängig vom Wurf. Ist nichts Passendes in der Szene, verpufft der Zauber. ${SPELLCRAFT_STORY_GUARD}]`}}
 if(e.family==='analysis'){const it=S.inv.items.find(i=>i.uid===choice);advMin(10);if(typeof spellcraftSignalLearnItem==='function')spellcraftSignalLearnItem(it,e.rank);return {kind:'analysis',item:it.uid,lines:spellcraftAnalysisLines(it,e.rank)}}
 if(e.family==='transformation'||e.family==='transformationFusion'){const T=spellcraftCombatEngines().transformation,q=T.rules[e.rank-1],effect=e.family==='transformationFusion'?T.fusions[e.effectId]:'core',p=T.profiles[choice];
  S.spellcraftStoryForm={discoveryId:k,effectId:e.effectId,effect,rank:e.rank,coreLevel:spellcraftFormLevel(e),form:choice,until:spellcraftNow()+q.worldMinutes};
  return {kind:'spellcraftStory',say:how||`Ich verwandle mich in ${SPELLCRAFT_FORM_NAMES[choice]==='Bär'?'einen Bären':SPELLCRAFT_FORM_NAMES[choice]==='Katze'?'eine Katze':'einen '+SPELLCRAFT_FORM_NAMES[choice]}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ und wird für etwa ${q.worldMinutes} Minuten zum ${SPELLCRAFT_FORM_NAMES[choice]}${p.flight?' (kann fliegen)':''}. Kosten bereits bezahlt: ${cost} Mana. Erzähle die Verwandlung. Erfinde keine Spielwerte oder Folgen.]`}}
 return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:spellcraftStoryText(e,how)}}
// Decision 70, story: the game rolls the resistance like in combat (target level
// = hero level, as for enemies without a level); the DM narrates within limits.
function spellcraftStoryCommand(e,how,cmd,cost){const effect=spellcraftCommandEffect(e),roll=1+rnd(20),tot=roll+H().level,dc=spellcraftCommandDC(e),ok=tot<dc,nm=SPELLCRAFT_COMMAND_NAMES[cmd];
 const kind={alarm:` Als Wächterrune: Der Befehl liegt auf einer Rune an diesem Ort und trifft die nächste Person, die sie auslöst.`,astral:` Als Sphärenflüstern: Der Befehl erreicht eine dem Helden bekannte Person aus der Ferne.`,signal:' Als Flüsterbefehl: Umstehende bemerken das Zaubern nicht.',voice:' Mit der Stimme der Autorität gesprochen.',fear:' Als Schreckensbefehl.',instinct:' Als Instinktbefehl, auch an Tiere.',timed:''}[effect]??'';
 return {kind:'spellcraftStory',say:how||`Ich befehle: „${nm}!“`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ mit dem Befehl „${nm}“.${kind} Widerstandsprobe des Ziels: ${tot} gegen SG ${dc} – ${ok?'das Ziel gehorcht':'das Ziel widersteht'}. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Hauptfiguren der Handlung, Untote und willenlose Wesen sind immun; dann scheitert der Befehl unabhängig vom Wurf. Der Befehl bestimmt nur die nächste Handlung des Ziels (einen kurzen Moment), nie etwas Selbstgefährdendes oder Verbotenes. Ist kein passendes Ziel in der Szene, verpufft der Befehl. ${SPELLCRAFT_STORY_GUARD}]`}}
// Decision 71, story: the veil is a stealth check bonus of +rank for the
// engine's world minutes and ends with the hero's next spell or a combat;
// Trugzwilling and Sphärentrug are narrated with the engine's sense channels.
const SPELLCRAFT_CHANNELS={visual:'Bild',sound:'Klang',smell:'Geruch',temperature:'Temperatur',touch:'Berührung',speech:'Sprache'};
function spellcraftStoryVeil(){const v=S?.spellcraftStoryVeil;return v&&!S.combat&&spellcraftNow()<v.until?v:null}
function spellcraftStoryIllusion(e,how,choice,cost){const I=spellcraftCombatEngines().illusion,id=e.family==='double'&&choice==='veil'?'V-024':e.effectId,q=I.rules[id][e.rank-1];
 if(id==='V-024'){S.spellcraftStoryVeil={rank:e.rank,until:spellcraftNow()+q.worldMinutes};
  return {kind:'spellcraftStory',say:how||'Ich verhülle mich mit einem Schleier.',text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held ist für etwa ${q.worldMinutes} Minuten optisch verschleiert (Heimlichkeit +${e.rank}, in Proben bereits eingerechnet); Geräusche, Geruch und Berührung verraten ihn weiterhin. Sein nächster Zauber oder Angriff beendet den Schleier. Kosten bereits bezahlt: ${cost} Mana. Erfinde keine Spielwerte.]`}}
 const ch=q.channels.map(x=>SPELLCRAFT_CHANNELS[x]??x).join(', ');
 return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: ${id==='001'?`Ein Doppelgänger des Helden${q.decoys>1?' (zwei)':''} erscheint für etwa ${q.worldMinutes} Minuten`:`Eine Trugszene von etwa ${q.side*1.5} Metern Seitenlänge erscheint bis zu ${q.range*1.5} Meter entfernt für etwa ${q.worldMinutes>=1440?'einen Tag':q.worldMinutes+' Minuten'}`}. Sinne der Illusion: ${ch}; andere Sinne entlarven sie. Ohne materielle Wirkung: Sie kann nichts bewegen, tragen oder verletzen. Kosten bereits bezahlt: ${cost} Mana. Wer genau prüft oder sie berührt, kann sie durchschauen. ${SPELLCRAFT_STORY_GUARD}]`}}
// DM context while the hero is in animal form outside combat.
function spellcraftStoryFormDM(){const f=spellcraftStoryForm();if(!f)return'';const p=spellcraftCombatEngines()?.transformation?.profiles[f.form];if(!p)return'';const end=f.until-(S.day*1440);
 return `\n\nTIERGESTALT (vom Spiel bestätigt, verbindlich): Der Held ist als ${SPELLCRAFT_FORM_NAMES[f.form]} verwandelt, bis etwa ${String(Math.floor(end/60)%24).padStart(2,'0')}:${String(end%60).padStart(2,'0')} Uhr. Er kann nicht sprechen, keine Gegenstände benutzen und nicht zaubern${p.flight?'; er kann fliegen':''}. Heimlichkeit ${p.stealth>=0?'+':''}${p.stealth} und Wahrnehmung ${p.perception>=0?'+':''}${p.perception} sind in den Proben bereits eingerechnet; fordere passende Proben wie sonst an. Erzähle aus der Sicht des Tieres.`}
function spellcraftStoryFormBonus(skill){if(skill==='Heimlichkeit'&&spellcraftStoryVeil()&&!spellcraftStoryForm())return {k:'Schleier',v:S.spellcraftStoryVeil.rank};const p=S?.combat?null:spellcraftStoryForm()&&spellcraftFormProfile();if(!p)return null;if(skill==='Heimlichkeit')return {k:'Tiergestalt',v:p.stealth};if(skill==='Wahrnehmung')return {k:'Tiergestalt',v:p.perception};return null}
function spellcraftStorySettle(){const f=S?.spellcraftStoryForm;if(f&&spellcraftNow()>=f.until){delete S.spellcraftStoryForm;if(!S.combat)toast('Du nimmst wieder deine eigene Gestalt an.')}}
function spellcraftStoryFormToCombat(c){const f=spellcraftStoryForm();if(!f||!c)return;delete S.spellcraftStoryForm;const T=spellcraftCombatEngines().transformation;
 c.spellcraftForm={id:'sf-'+f.discoveryId+'-story',discoveryId:f.discoveryId,effectId:f.effectId,effect:f.effect,rank:f.rank,coreLevel:f.coreLevel,form:f.form,remaining:T.rules[f.rank-1].duration,armorPoints:f.effect==='armor'?T.armorBudget[f.rank-1]:0};
 clog(`Du gehst als ${SPELLCRAFT_FORM_NAMES[f.form]} in den Kampf (${c.spellcraftForm.remaining} Runden).`)}
const SPELLCRAFT_STORY_FORM_BLOCKED=new Set(['castOut','scOut','scOutPick','use','useC']);
const SPELLCRAFT_NULL_BLOCKED=new Set(['castPick','castNow','castCharge','charge','unleash','rc11PrismCast','chainCast','soundPick','personalCast','personalPick','formPick','cmdPick','illuPick','bannPick','nullPick','revealPick','reveal']);
const spellcraftFormBlocks=a=>(typeof spellcraftAstralBlocks==='function'&&spellcraftAstralBlocks(a))||(!!S?.combat?.scNull&&SPELLCRAFT_NULL_BLOCKED.has(a))||(!S?.combat&&!!spellcraftStoryForm()&&SPELLCRAFT_STORY_FORM_BLOCKED.has(a))||!!spellcraftForm()&&SPELLCRAFT_FORM_BLOCKED.has(a)&&!(a==='ability'&&spellcraftFormStance());
// fusion_rules.absorb: Titanengestalt (STR) absorbs up to its rank, then the
// Lebensbastion pool; applied before the element shield (damage_engine order).
function spellcraftFusionAbsorb(c,n,el){if(!Number.isSafeInteger(n)||n<=0)return n;if(typeof spellcraftSharingAbsorb==='function')n=spellcraftSharingAbsorb(c,n);let rest=n;const b=c?.spellcraftBoost,v=S.hero?.spellcraftVitality;
 if(b?.effect==='STR'&&b.remaining>0){const k=Math.min(rest,b.rank);rest-=k;if(k)clog(`Titanengestalt fängt ${k} ab.`)}
 if(el!=='schall'&&v?.effect==='bastion'&&v.combatRun===c?.spellcraftRun&&v.pool>0&&rest>0){const k=Math.min(rest,v.pool);v.pool-=k;rest-=k;clog(`Lebensbastion fängt ${k} ab.`)}
 return rest}
// Bonus of an active combat strengthening on an effective attribute.
function spellcraftBoostBonus(h,k){const b=S?.combat?.spellcraftBoost;return b&&h===S.hero&&b.attribute===k&&b.remaining>0&&Number.isSafeInteger(b.bonus)?b.bonus:0}
function spellcraftBoostTick(c){const b=c?.spellcraftBoost;if(!b)return;const h=H();
 if(b.regen&&h.hp>0&&h.hp<maxHp()){const n=Math.min(b.rank,maxHp()-h.hp);h.hp+=n;clog(`Lebenskraft: +${n} LP.`)}
 if(--b.remaining<=0){delete c.spellcraftBoost;clog('Die Verstärkung klingt ab.')}}
function spellcraftShieldAbsorb(c,n,el,delivery){const s=c?.spellcraftShield,E=spellcraftCombatEngines();if(!s||!E||!Number.isSafeInteger(n)||n<=0)return n;const {discoveryId,...core}=s;
 if(!E.shield.valid(core)){delete c.spellcraftShield;return n}
 const r=E.shield.absorb(core,n,el||'phys',delivery);if(r.absorbed>0)clog(`Elementschild fängt ${r.absorbed} Schaden ab.`);
 if(r.points>0)s.points=r.points;else{delete c.spellcraftShield;clog('Der Elementschild bricht.')}return r.remaining}
function spellcraftShieldAdd(c,amount,traits){
 const traitsWritten=traits!==undefined;
 if(!amount&&!traitsWritten)return;
 spellcraftSharedCommit(c,{store:'shield'},{kind:'add',amount,traitsWritten},target=>{
  target.shield=(target.shield||0)+amount;if(traitsWritten)target.shieldTr=traits;
 });
}
function spellcraftShieldConsume(c,amount){
 if(!amount)return;
 spellcraftSharedCommit(c,{store:'shield'},{kind:'consume',amount},target=>{target.shield=Math.max(0,target.shield-amount);});
}
function spellcraftHeroStatusWrite(k,kind,value){
 const h=H(),rows=spellcraftArenaInstalled()?S.spellcraft.heroConditions:undefined;
 let meta;
 const apply=target=>{if(kind==='clear'||kind!=='set'&&value<=0)delete target.hc[k];else target.hc[k]=value;};
 if(rows!==undefined){
  if(!Array.isArray(rows))throw Error("NATIVE_HERO_CONDITION_SHAPE");
  if(rows.some(r=>r.tag?.field===k)){
   const before=structuredClone(S),next=structuredClone(before);apply(next.hero);
   spellcraftEffectPort().observeHeroCondition(before,next,k,{kind,amount:kind==='set'?value:kind==='clear'?undefined:(h.hc[k]||0)-value});
   meta=next.spellcraft.heroConditions;
  }
 }
 apply(h);if(meta!==undefined)S.spellcraft.heroConditions=meta;
}
function spellcraftHeroClearStage(){
 const rows=spellcraftArenaInstalled()?S.spellcraft.heroConditions:undefined;
 if(rows===undefined)return undefined;
 if(!Array.isArray(rows))throw Error("NATIVE_HERO_CONDITION_SHAPE");
 let next=structuredClone(S);
 for(const r of rows){
  const before=structuredClone(next);delete next.hero.hc[r.tag.field];
  spellcraftEffectPort().observeHeroCondition(before,next,r.tag.field,{kind:'clear'});
 }
 return next.spellcraft.heroConditions;
}
function spellcraftHeroClearCommit(meta){H().hc={};if(meta!==undefined)S.spellcraft.heroConditions=meta;}
function spellcraftWorldHealthStage(kind,fields,options={}){
 if(!spellcraftArenaInstalled()||S.spellcraft.worldHealth===undefined)return undefined;
 const before=structuredClone(S),next=structuredClone(before);Object.assign(next.hero,structuredClone(fields));
 spellcraftEffectPort().observeWorldHealth(before,next,{kind,...options});
 return next.spellcraft.worldHealth;
}
function spellcraftWorldHealthCommit(meta){if(meta!==undefined)S.spellcraft.worldHealth=meta;}
function spellcraftDiseaseAdd(){
 const h=H(),fields={...(!h.disease?{disCase:(h.disCase||0)+1}:{}),disease:Math.min(5,(h.disease||0)+1)};
 const meta=spellcraftWorldHealthStage('disease-add',fields);Object.assign(h,fields);spellcraftWorldHealthCommit(meta);
}
function spellcraftInjuryAdd(entry){
 const h=H(),meta=spellcraftWorldHealthStage('injury-add',{inj:[...h.inj,entry]});
 h.inj.push(entry);spellcraftWorldHealthCommit(meta);
}
// Refuse a denied delayed action while its native source is still present,
// before any cost, damage, queue shift or round counter is changed.
function spellcraftDeferredPreflight(row){
 if(!spellcraftArenaInstalled()||!row?.spellcraftOrigin)return;
 const port=globalThis.ValcrestSpellcraftNativeEffects;
 if(!port)throw Error("NATIVE_EFFECT_HOST_REQUIRED");
 port.assertDeferredContinuationAllowed(S,row.spellcraftOrigin.instanceId);
}
// Match the existing host assertCanAdvance rule: an unresolved D04 review
// must not advance native effects or time. Normal bounded revocation may tick.
function spellcraftReviewPaused(){
 return spellcraftArenaInstalled()&&Object.values(S.spellcraft.experimental??{}).some(e=>e.revocation?.paused===true);
}
function spellcraftAdvancePreflight(){
 if(spellcraftReviewPaused())throw Error('REVOCATION_PENDING');
}
// UI paths must stop before their first mutation, not at a later advMin().
function spellcraftWorldActionAllowed(){
 if(!spellcraftReviewPaused())return true;
 toast('Eine magische Wirkung wird noch geprüft. Bitte zuerst den Widerruf klären.');
 return false;
}
function spellcraftTurnPreflight(c){
 if(c&&typeof spellcraftWardRows==='function'&&spellcraftWardRows().length)spellcraftWardReconcile(c);
 if(c&&typeof spellcraftSignalReconcile==='function')spellcraftSignalReconcile(c);
 if(!spellcraftArenaInstalled()||!c)return;
 for(const store of ['persist','queue','traps'])for(const row of c[store]||[])
  if(store!=='persist'||row.left>0)spellcraftDeferredPreflight(row);
 spellcraftAdvancePreflight();
}
function spellcraftArenaCommit(c,r,action){
 if(spellcraftArenaInstalled()&&(c.spellcraftArena!==undefined||c.spellcraftArenaGuards!==undefined)){
  const port=globalThis.ValcrestSpellcraftNativeEffects;
  if(!port||c!==S.combat)throw Error("NATIVE_ARENA_HOST_REQUIRED");
  const before=structuredClone(S),candidate=structuredClone(before);
  candidate.combat.g.combat2=structuredClone(r.arena);candidate.combat.g.t=structuredClone(r.arena.terrain);
  if(action)port.observeArenaReaction(before,candidate,action);else port.observeArenaRound(before,candidate);
  // The actual native result is committed only after complete validation.
  c.spellcraftArena=candidate.combat.spellcraftArena;c.spellcraftArenaGuards=candidate.combat.spellcraftArenaGuards;
 }
 c.g.combat2=r.arena;c.g.t=r.arena.terrain;
}
/* ============ Andockliste: Spellcraft an den Punkten der Kampfengine ============
   Reihenfolge = Aufrufreihenfolge (Entscheidung 83). */
combatOn('combatStart',spellcraftStoryFormToCombat);
combatOn('heroTurnBegin',spellcraftSignalTick);
combatOn('roundStart',c=>{if(c.spellcraftShield&&--c.spellcraftShield.remaining<=0){delete c.spellcraftShield;clog('Der Elementschild erlischt.')}});
for(const f of [spellcraftBoostTick,spellcraftFormTick,spellcraftSensorTick,spellcraftIllusionTick,spellcraftNullTick,spellcraftReactionExpire,spellcraftConstructTick,spellcraftSummonTick,spellcraftImpulseTick])combatOn('roundStart',f);
combatOn('roundStart',c=>{const v=H().spellcraftVitality;if(v&&v.combatRun===c.spellcraftRun&&--v.remaining<=0)spellcraftVitalityEnd('duration')});
combatOn('enemyPhaseStart',c=>{c.spellcraftCamoUsed=false});
combatOn('enemyPhaseStart',alliesAct);
combatOn('enemyTurnStart',(c,e)=>{spellcraftImpulseResolve(c,e)});
combatOn('enemyTurnStart',(c,e)=>{if(e.scPlague)spellcraftPlagueTurn(e)});
combatOn('enemyTurnStart',(c,e)=>{if(e.heldBy)allyHeldTurn(c,e)});
combatOn('enemyTurnStart',(c,e)=>!!e.scStasis&&spellcraftStasisTurn(e));
combatOn('roundStart',spellcraftCorrosionTick);
combatOn('roundStart',weihTick);
combatOn('roundStart',spellcraftHeroCorrosionTick);
combatOn('roundStart',c=>{for(const o of c?.g?.combat2?.objects??[])if(o.preservation&&--o.preservation.remaining<=0)delete o.preservation});
combatOn('combatStart',spellcraftSealCombatStart);
combatOn('roundStart',spellcraftDecayTick);
combatOn('roundStart',spellcraftAstralTick);
