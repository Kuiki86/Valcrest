'use strict';
// Existing-aspect investigations for the first, tier III position of
// high-tier profiles. No new combat mechanics or runtime approvals. The
// canonical native effect/element and linked curriculum select the record.
const C=require('../nexus2/catalog');
const thermalLimit='Das Elementmodell erklärt Wärme und Zustandsänderung, nicht die Erschaffung oder Steuerung einer magischen Entität.';
const motionLimit='Idealisierte Bewegung und Impulsübertragung, kein zusätzlicher Kampfwert, keine Änderung der Reichweite oder Bewegung.';
const opticalLimit='Optisches Grundlagenmodell, keine neue Unsichtbarkeit, Blendung oder Erkennungsregel.';
const materialLimit='Materielle Lehrprobe, kein Nachweis einer stofflichen magischen Entität, keine neue Härte oder Rüstung.';
const damageLimit='Nur die bereits vorhandene native Schadens- und Zustandsauflösung als Modell; kein zusätzlicher Elementarzustand oder neue Kampfregel.';
const records=Object.freeze({
 fire:{lessons:['THE-008','THE-010'],path:['THE1','THE2','THE5','THE6','THE7'],completion:['THE1','THE2','THE3'],goal:'Wärmeübertragung, Temperatur und mögliche Zustandsänderung unterscheiden.',limit:thermalLimit},
 frost:{lessons:['THE-002','THE-010'],path:['THE3','THE4','THE5','THE6','THE7'],completion:['THE3','THE4','THE5'],goal:'Temperatur, Frost und Phasenwechsel unterscheiden; keine künstliche kausale Abkühlungskette.',limit:thermalLimit},
 field:{lessons:['ELE-010','ELE-011'],path:['ELE4','ELE11','ELE3','ELE2','ELE1'],completion:['ELE10','ELE11','ELE3'],goal:'Ladungsspeicherung, RC-Abklingen und Feldwirkung als verschiedene elektrische Grundlagen untersuchen.',limit:'Idealisierte Electrica-Lehrprobe, keine physikalische Kondensator- oder Leiterpflicht im Kampf.'},
 material:{lessons:['MAT-003','MAT-005','MAT-006'],path:['MAT3','MAT4','MAT5','MAT6','MAT7'],completion:['MAT5','MAT6','MAT7'],goal:'Materialbindung, Härte und Rissbefund unterscheiden.',limit:materialLimit},
 motion:{lessons:['MEC-002','MEC-004','MEC-008','MEC-009','MEC-013'],path:['MEC1','MEC11','MEC10','MEC9','MEC12'],completion:['MEC3','MEC10','MEC9'],goal:'Kraft, Trägheit, Driftänderung und Schwungsiegel als getrennte Größen untersuchen.',limit:motionLimit},
 plant:{lessons:['VIT-003','VIT-013'],path:['VIT2','VIT3','VIT4','VIT5','VIT6'],completion:['VIT2','VIT3','VIT4'],goal:'Wasseraufnahme, Osmose und Stofftransport in pflanzlicher Lehrmaterie unterscheiden.',limit:'Pflanzenphysiologie des Naturelements; keine neue Giftwirkung oder Aussage über Erschaffung von Leben.'},
 light:{lessons:['OPT-002'],path:['OPT1','OPT2','OPT3','OPT4','OPT5'],completion:['OPT1','OPT2','OPT3'],goal:'Reflexion, Brechung und Dispersion am Lichtweg unterscheiden.',limit:opticalLimit},
 shadow:{lessons:['OPT-003','OPT-013'],path:['OPT4','OPT5','OPT6','OPT7','OPT8'],completion:['OPT6','OPT7','OPT8'],goal:'Bild, Lichtweg und Abschattung als getrennte optische Größen untersuchen.',limit:opticalLimit},
 blood:{lessons:['VIT-006','VIT-009','ARC-013'],path:['ARC16','ARC17','ARC18','ARC19','ARC20'],completion:['ARC12','ARC16','ARC20'],goal:'Native Blut-Elementprägung, Widerstand und mögliche Zustandsspur unterscheiden; Blutmagie ist keine medizinische Lehre.',limit:damageLimit},
 void:{lessons:['ARC-010','ARC-015','ARC-013'],path:['ARC16','ARC17','ARC18','ARC19','ARC20'],completion:['ARC12','ARC16','ARC20'],goal:'Native Leere-Elementprägung und tatsächliche Trefferauflösung unterscheiden.',limit:damageLimit},
 ward:{lessons:['ARC-011','ARC-013'],completion:['ARC10','ARC9','ARC12'],goal:'Empfangssignal und Signaturvergleich vor einer bedingten Auslösung unterscheiden.',limit:'Übung zu registrierten Signalen, keine zusätzliche Wächteraktion oder neue Rune.'},
 time:{lessons:['MEC-011','ARC-013'],path:['ARC1','ARC2','ARC3','ARC4','ARC5'],goal:'Zeitliche Folge, periodischer Takt und Versatz zweier Wellen unterscheiden.',limit:'Wellenmodell, keine physikalische Zeitreise oder Änderung der nativen Verlangsamung.'},
 dispel:{lessons:['ARC-014'],completion:['ARC4','ARC5','ARC6'],goal:'Phasenversatz, Überlagerung und resultierende Potenz unterscheiden.',limit:'Das Wellenmodell beweist keine Aufhebung jeder Magie; die native Bannklinge behält ihre vorhandenen Bedingungen.'},
 life:{lessons:['VIT-009','VIT-016'],completion:['VIT5','VIT6','VIT7'],goal:'Substrattransport und Zellatmung als Grundlagen nutzbarer Energie unterscheiden.',limit:'Lebensvorgänge als Grundlagenmodell, keine neue Heilung, Zellenergie ist kein Lebenspunktwert.'}
});
const elements=Object.freeze({feuer:'fire',frost:'frost',blitz:'field',erde:'material',wind:'motion',natur:'plant',licht:'light',schatten:'shadow',blut:'blood',leere:'void',arkan:'motion'});
function select(row){
 if(!row.tieredTasks.some(t=>t.tier===5))return null;
 const native=row.mechanics??[];
 for(const m of native){
  const d=m.definition;
  if(m.family==='illusion'&&row.kind==='core')return 'shadow';
  if(m.family==='constructs'){
   if(row.kind==='core')return d?.rules?.[0]?.hp?'motion':d?.rules?.[0]?.dice===2?'material':null;
   if(d?.effect==='elementalBlade')return elements[d.element]??null;
   return ({invisible:'shadow',watch:'ward',slow:'time',dispel:'dispel'})[d?.effect]??null;
  }
  if(m.family==='summon'&&row.kind==='fusion'){
   if(d?.element)return elements[d.element]??null;
   // The non-elemental profiles are not inferred from a label: compare
   // their canonical participant roles and the native summon family.
   if(row.roles.includes('todesgriff'))return 'material';
   if(row.roles.includes('natur_heilung'))return 'life';
  }
  if(m.family==='transformation'&&row.kind==='fusion')return ({armor:'material',wind:'motion'})[d]??null;
 }
 return null;
}
// Existing Vitalis cellular and muscle/lever lessons provide two separate
// scientific comparison models for native animal form and its registered
// wild regeneration variant. They do not purport to explain magical
// transmutation, restore HP or generate animal statistics.
const formCell={short:['VIT2','VIT6','VIT7','VIT8'],medium:['VIT1','VIT2','VIT3','VIT4','VIT5'],long:['VIT1','VIT2','VIT3','VIT4','VIT5','VIT6'],life:['VIT3','VIT4','VIT5','VIT6','VIT7']};
const formForce={short:['MEC3','MEC4','MEC5','MEC6'],medium:['MEC3','MEC4','MEC5','MEC6','MEC7'],long:['MEC3','MEC4','MEC5','MEC6','MEC7','MEC8']};
function formFoundation(row,task,position){
 const form=row.mechanics.find(m=>m.family==='transformation'),available=new Set([...row.directLessons,...row.proposedLessons].map(l=>l.id));
 if(!form||!available.has('VIT-007')||!available.has('VIT-011')||!row.tieredTasks.some(t=>t.tier===5)||!(row.kind==='core'||row.kind==='fusion'&&form.definition==='wild'))return null;
 const wild=row.kind==='fusion',original=C.types.indexOf(task.type),goal='Tier-, Pflanzen- und andere Zellmodelle gemäß Vitalis vergleichen; die getrennte Muskel-Hebelarm-Lehrprobe untersucht Kraft, Drehwucht, Weg und Arbeit am mechanischen Modell.'+(wild?' Die native Regeneration ist eine registrierte magische Wirkung; das Zellmodell liefert keinen Heilwert.':'');
 const limitation='Die Gestalt und ihre Eigenschaften sind ausschließlich die registrierten Valcrest-Tierprofile. Pflanzliche Wasseraufnahme und Zellatmung sind Vergleichsgrundlagen, keine Ursache einer magischen Verwandlung. Kein zusätzlicher Kampf- oder Heilwert.';
 let spec;
 if(task.tier===3&&position===1)spec=original===2?{type:2,tier:3,chain:['MEC3','MEC4','MEC5']}:original===0?{type:0,tier:3,chain:formCell.life}:null;
 if(task.tier===4){
  if(original===3)spec={type:5,tier:4,networks:[{chain:formCell.medium},{chain:formForce.short}],dualRequired:true};
  if(original===1)spec={type:1,tier:4,networks:[{chain:formForce.medium},{chain:formCell.short}]};
 }
 if(task.tier===5&&[0,4,9].includes(original))spec={type:original,tier:5,networks:(original===9?[formForce.long,formCell.medium]:[formCell.long,formForce.medium]).map(chain=>({chain:[...chain]}))};
 if(!spec)return null;
 return {position,spec,lessonIds:[...available],learningGoal:goal+(original!==spec.type?' Die nicht belegte Stabilisierung wird durch gleich schwere Fehlerdiagnose mit zwei Pflichtknoten ersetzt.':''),limitation,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:native-animal-form-foundations'};
}
// Classic light/arcane damage study: actual registered lesson pair, not
// a name-derived projectile or new moving-object/elemental damage mechanic.
const fall=['MEC2','MEC14','MEC16','MEC10','MEC9'],optics=['OPT1','OPT2','OPT3','OPT4','OPT5','OPT6'];
function lightArcaneFoundation(row,task,position){
 const native=row.mechanics.find(m=>m.definition?.k==='dmg'&&m.definition?.el==='arkan'),available=new Set([...row.directLessons,...row.proposedLessons].map(l=>l.id));
 if(row.kind!=='classic'||!native||!row.roles.includes('licht')||!row.roles.includes('arkan')||!['ARC-012','MEC-007','OPT-002'].every(id=>available.has(id)))return null;
 const original=C.types.indexOf(task.type);
 const goal='Freien Fall unter Gewichtskraft ohne Stützkraft untersuchen: Gewichtskraft, Kraftbilanz und Driftänderung unterscheiden; die getrennte Optica-Lehrprobe verfolgt Licht an Grenzflächen.';
 const limitation='Sternenfall bleibt der registrierte arkane Schadenszauber. Der Lichtweg und freie Fall sind ausdrücklich unabhängige Grundlagen zu den zugeordneten Lehren, keine Behauptung eines physischen Meteors, zusätzlicher Gravitation, Lichtschaden oder neuer Trefferformel.';
 let spec;
 if(task.tier===3&&original===0)spec={type:0,tier:3,chain:fall};
 if(task.tier===4&&original===2)spec={type:4,tier:4,networks:[{chain:fall},{chain:optics.slice(0,4)}]};
 if(task.tier===4&&original===1)spec={type:1,tier:4,networks:[{chain:optics.slice(0,5)},{chain:fall.slice(1)}]};
 if(task.tier===5&&original===9)spec={type:9,tier:5,networks:[{chain:optics},{chain:fall}]};
 if(task.tier===5&&original===5)spec={type:5,tier:5,chain:optics};
 if(!spec)return null;
 return {position,spec,lessonIds:[...available],learningGoal:goal+(original!==spec.type?' Aspektbudget ersetzt die zu kurze Einzelvervollständigung auf Stufe IV.':''),limitation,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:classic-light-arcane-foundations'};
}
const controlPaths={zone:['ARC12','ARC32','ARC34','ARC35','ARC39'],bann:['ARC12','ARC32','ARC34','ARC35','ARC37','ARC39'],reaction:['ARC12','ARC32','ARC38','ARC36','ARC37','ARC39'],wave:['ARC1','ARC2','ARC3','ARC4','ARC5','ARC6'],turn:['ARC12','ARC37','ARC42','ARC40','ARC43','ARC41']};
function nativeControlFoundation(row,task,position){
 const native=row.mechanics.find(m=>['control','reaction','stasis','imperative'].includes(m.family)),lessons=[...row.directLessons,...row.proposedLessons].map(l=>l.id);
 if(!native||!row.tieredTasks.some(t=>t.tier===5))return null;
 const zoned=native.family==='control'&&row.kind==='core',bann=native.family==='control'&&row.kind==='fusion',reaction=native.family==='reaction'&&native.definition==='counter',stasis=native.family==='stasis',timed=native.family==='imperative'&&native.definition==='timed';
 if(!(zoned||bann||reaction||stasis||timed))return null;
 const orig=C.types.indexOf(task.type),time=stasis||timed;
 const primary=time?controlPaths.turn:reaction?controlPaths.reaction:controlPaths.bann,secondary=timed?controlPaths.reaction:controlPaths.wave;
 const root=time?(orig===2?['ARC12','ARC37','ARC42']:['ARC12','ARC42','ARC40','ARC43','ARC41']):reaction?(orig===2?['ARC12','ARC38','ARC37']:primary.slice(1)):controlPaths.zone;
 let spec;
 if(task.tier===3&&position===1)spec={type:orig,tier:3,chain:root};
 if(task.tier===4){
  const type=orig===6?(zoned?4:5):orig;
  if([1,4,5].includes(type))spec={type,tier:4,networks:[{chain:primary.slice(1)},{chain:secondary.slice(timed?2:0,timed?6:4)}]};
 }
 if(task.tier===5&&[0,4,5,9].includes(orig))spec={type:orig,tier:5,networks:[{chain:primary},{chain:secondary.slice(timed?1:0,timed?6:5)}]};
 if(!spec)return null;
 const goal=time?'Zulässigen Zielzug, tatsächlich gebundene Wirkung und ihre Auflösung auseinanderhalten. Zeitstasis zählt nur ausgesetzte Zielzüge; ein vorgemerkter Befehl löst sich nach seiner eigenen Regel auf.'+(timed?' Getrennte Vergleichsprüfung: eine vorbereitete Heldenreaktion besitzt einen anderen Auslöser und reserviertes Mana.':' Die getrennte ARC-004-Wellenprobe untersucht Phasenversatz, nicht eine echte Zeitreise.'):'Räumliche Unterdrückung, gezielte Beendigung und vorbereitete Reaktion anhand tatsächlicher Bannräume, Stärke, Prüfgrenzen und Manareserve unterscheiden. Die zweite Lehrprobe untersucht Wellenüberlagerung und Störung unabhängig von der magischen Regel.';
 const limit=time?'Native Stasis- und Befehlsauflösung bleiben unverändert. Kein Eingriff in Spielzeit, Zugreihenfolge, Immunität, Kosten, Befehlswerte oder Widerstand; Zeitgebot erhält keine neue Stasiswirkung.':'Registrierte Nullzonen-, Bann- und Reaktionsauflösung bleibt unverändert. Die Nullzone ist kein vollständiger Bann; der gezielte Bann prüft genau den bestehenden Effekt, und eine ungenutzte Reaktion erstattet Mana. Keine neue Kampf- oder Widerstandsformel.';
 return {position,spec,lessonIds:lessons,learningGoal:goal+(orig!==spec.type?' Die nicht belegte durchgehende Kausalkette wird durch eine gleich schwere Zwei-Netz-Prüfung ersetzt.':''),limitation:limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:'+ (time?'native-turn-foundations':'native-control-foundations')};
}
function firstFoundation(row,task,position){
 const control=nativeControlFoundation(row,task,position);if(control)return control;
 const lightArcane=lightArcaneFoundation(row,task,position);if(lightArcane)return lightArcane;
 const form=formFoundation(row,task,position);if(form)return form;
 if(position!==1||task.tier!==3)return null;
 const theme=select(row),r=records[theme];if(!r)return null;
 const available=new Set([...row.directLessons,...row.proposedLessons].map(l=>l.id)),lessonIds=r.lessons.filter(id=>available.has(id));if(!lessonIds.length)return null;
 const type=C.types.indexOf(task.type),chain=type===0?r.path:type===2?r.completion:null;if(!chain)return null;
 return {position,spec:{type,tier:3,chain:[...chain]},lessonIds,learningGoal:r.goal,limitation:r.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:high-tier-'+theme};
}
// Use the already approved independent-network geometry for both genuinely
// relevant investigations. They remain separate and do not invent a
// relationship from one discipline into the other.
const channels=Object.freeze({
 material:{long:['MAT3','MAT4','MAT5','MAT6','MAT7'],short:['MAT4','MAT5','MAT6','MAT7']},
 wave:{long:['ARC1','ARC2','ARC3','ARC4','ARC5'],short:['ARC2','ARC3','ARC4','ARC5']},
 optic:{long:['OPT4','OPT5','OPT6','OPT7','OPT8'],short:['OPT5','OPT6','OPT7','OPT8']},
 damage:{long:['ARC16','ARC17','ARC18','ARC19','ARC20'],short:['ARC16','ARC17','ARC18','ARC19']},
 motion:{long:['MEC1','MEC11','MEC10','MEC9','MEC12'],short:['MEC3','MEC10','MEC9','MEC12']},
 heat:{long:['THE1','THE2','THE3','THE5','THE6'],short:['THE1','THE2','THE5','THE6']}
});
const dualRecords=Object.freeze({
 'illusion-optics':{a:'wave',b:'optic',lessons:['ARC-009','OPT-003','OPT-013'],require:['ARC-009','OPT-013'],goal:'Wellenüberlagerung und optischen Bild-/Schattenweg unabhängig untersuchen, bevor eine Trugerscheinung gedeutet wird.',limit:'Keine neue Sichtregel, Gegneraktion oder universelle physikalische Erklärung der Illusion.'},
 'blade-native-element':{a:'material',b:'damage',lessons:['MAT-005','VIT-006','ARC-015','ARC-013'],require:['MAT-005','ARC-013'],goal:'Bindung, Härte und Rissbefund der Lehrprobe getrennt von der tatsächlich vorhandenen Element-Trefferauflösung untersuchen.',limit:materialLimit+' '+damageLimit},
 'blade-time':{a:'material',b:'wave',lessons:['MAT-005','MEC-011','ARC-013'],require:['MAT-005','MEC-011'],goal:'Struktur der Lehrprobe getrennt von der zeitlichen Ordnung und dem Phasenversatz der Wellen betrachten.',limit:materialLimit+' Keine Ableitung der nativen Verlangsamungsdauer aus dem Wellenmodell.'},
 'armor-form':{a:'material',b:'motion',lessons:['MAT-003','MAT-005','VIT-011'],require:['MAT-005','VIT-011'],goal:'Struktur und Belastbarkeit eines Materialmodells unabhängig von Kraft und gerichteten Bewegungsänderungen an einem idealisierten Muskel-/Lastmodell untersuchen.',limit:materialLimit+' '+motionLimit+' Keine neue Charakterrüstung oder Gestaltwerte.'},
 'wind-motion':{a:'motion',b:'heat',lessons:['MEC-008','MEC-009','THE-007','VIT-011'],require:['THE-007'],goal:'Gerichtete Drift und Impulsänderung von thermisch bedingter Zirkulation und Wärmeübertragung unterscheiden.',limit:motionLimit+' Keine Behauptung, dass das magische Windwesen oder die Tierform durch Konvektion entsteht.'}
});
function tierIVFoundation(row,task,position){
 if(task.tier!==4||!row.tieredTasks.some(t=>t.tier===5))return null;
 const type=C.types.indexOf(task.type);if(![0,1,4,5,9].includes(type))return null;
 let key=null;
 for(const m of row.mechanics){
  const d=m.definition;
  if(m.family==='illusion'&&row.kind==='core')key='illusion-optics';
  if(m.family==='constructs'&&row.kind==='fusion'){
   if(d?.effect==='elementalBlade'&&['blut','leere'].includes(d.element))key='blade-native-element';
   if(d?.effect==='slow')key='blade-time';
  }
  if(m.family==='transformation'&&row.kind==='fusion'){
   if(d==='armor')key='armor-form';
   if(d==='wind')key='wind-motion';
  }
  if(m.family==='summon'&&row.kind==='fusion'&&d?.element==='wind')key='wind-motion';
 }
 const r=dualRecords[key];if(!r||type===5&&key!=='illusion-optics')return null;
 const available=new Set([...row.directLessons,...row.proposedLessons].map(l=>l.id));
 if(!r.require.every(id=>available.has(id))||(key==='wind-motion'&&!['MEC-008','MEC-009'].some(id=>available.has(id))))return null;
 const a=channels[r.a],b=channels[r.b],chains=(type===1||type===9)?[a.long,b.short]:[b.long,a.short];
 return {position,spec:{type,tier:4,networks:chains.map(chain=>({chain:[...chain]}))},lessonIds:r.lessons.filter(id=>available.has(id)),learningGoal:r.goal,limitation:r.limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:high-tier-'+key};
}
// Review-only tier V investigations. Use larger proven paths on the same
// two-network adapter; no new relation and no change to maxPlayableTier.
const vLong=Object.freeze({
 material:['MAT2','MAT3','MAT4','MAT5','MAT6','MAT7'],
 material2:['MAT1','MAT2','MAT3','MAT4','MAT5','MAT6'],
 fire:['THE1','THE2','THE3','THE5','THE6','THE7'],
 frost:['THE2','THE3','THE4','THE5','THE6','THE7'],
 shadow:['OPT3','OPT4','OPT5','OPT6','OPT7','OPT8'],
 light:['OPT1','OPT2','OPT3','OPT4','OPT5','OPT6'],
 damage:['ARC12','ARC16','ARC17','ARC18','ARC19','ARC20'],
 wave:['ARC1','ARC2','ARC3','ARC4','ARC5','ARC6']
});
const vShort=Object.freeze({
 ...Object.fromEntries(Object.entries(records).filter(([,r])=>r.path).map(([id,r])=>[id,r.path])),
 damage:vLong.damage.slice(1),wave:vLong.wave.slice(0,5),
 ward:['ARC4','ARC5','ARC6','ARC10','ARC9'],dispel:vLong.wave.slice(1)
});
function tierVFoundation(row,task,position){
 if(task.tier!==5)return null;
 const theme=select(row),r=records[theme],available=new Set([...row.directLessons,...row.proposedLessons].map(l=>l.id));
 if(!r)return null;
 const type=C.types.indexOf(task.type),lessonIds=r.lessons.filter(id=>available.has(id));if(!lessonIds.length)return null;
 const native=row.mechanics;
 const construct=native.find(m=>m.family==='constructs'),illusion=native.some(m=>m.family==='illusion'&&row.kind==='core');
 const armor=native.some(m=>m.family==='transformation'&&m.definition==='armor'),wind=native.some(m=>m.family==='transformation'&&m.definition==='wind'||m.family==='summon'&&m.definition?.element==='wind');
 const blade=construct&&(row.kind==='fusion'||row.kind==='core'&&construct.definition?.rules?.[0]?.dice===2);
 let goal=r.goal,limit=r.limit,spec=null,extra=[];
 if([0,1,4,9].includes(type)){
  let long=null,short=null;
  if(illusion&&available.has('ARC-009')&&available.has('OPT-013')){
   long=type===9?vLong.wave:vLong.shadow;short=type===9?vShort.shadow:vShort.wave;extra=['ARC-009','OPT-013'];goal=dualRecords['illusion-optics'].goal;limit=dualRecords['illusion-optics'].limit;
  }else if(blade&&(available.has('MAT-005')||available.has('MAT-006'))){
   const second=row.kind==='core'?'motion':theme;
   if(vShort[second]&&second!=='material'){
    long=type===9?vLong.material:vLong.material2;short=vShort[second];extra=['MAT-005','MAT-006','MEC-009'];goal='Materialstruktur und Belastungsbefund unabhängig von der zweiten tatsächlich passenden Fachgrundlage untersuchen. '+r.goal;limit=materialLimit+' '+r.limit;
   }
  }else if(armor&&available.has('MAT-005')&&available.has('VIT-011')){
   long=vLong.material;short=vShort.motion;extra=['MAT-005','VIT-011'];goal=dualRecords['armor-form'].goal;limit=dualRecords['armor-form'].limit;
  }else if(wind&&available.has('THE-007')&&['MEC-008','MEC-009'].some(id=>available.has(id))){
   long=vLong.fire;short=vShort.motion;extra=['THE-007','MEC-008','MEC-009'];goal=dualRecords['wind-motion'].goal;limit=dualRecords['wind-motion'].limit;
  }
  if(long&&short)spec={type,tier:5,networks:[{chain:[...long]},{chain:[...short]}]};
 }else if(type===2&&r.path){
  spec={type,tier:5,chain:r.path.slice(1,5)};
 }else if(type===5){
  const chain=blade&&available.has('MAT-005')?vLong.material:illusion?vLong.shadow:vLong[theme];
  if(chain){spec={type,tier:5,chain:[...chain]};if(blade){extra=['MAT-005'];goal='Falsche materielle Verknüpfungen in der Lehrstruktur finden.';limit=materialLimit;}}
 }
 if(!spec)return null;
 return {position,spec,lessonIds:[...new Set([...lessonIds,...extra.filter(id=>available.has(id))])],learningGoal:goal,limitation:limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:high-tier-V-review-'+theme};
}
module.exports=Object.freeze({firstFoundation,tierIVFoundation,tierVFoundation,select});
