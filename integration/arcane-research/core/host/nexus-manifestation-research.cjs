'use strict';
const C=require('../nexus2/catalog'),{select}=require('./nexus-high-tier-foundations.cjs');
// All paths are approved catalogue edges. The magical investigation and
// the native effect's linked discipline are two independent study networks.
const manifestation={long:['ARC12','ARC30','ARC32','ARC31','ARC33'],short:['ARC12','ARC30','ARC32','ARC33']};
const tracks=Object.freeze({
 material:{short:['MAT4','MAT5','MAT6','MAT7'],long:['MAT2','MAT3','MAT4','MAT5','MAT6','MAT7'],lessons:['MAT-003','MAT-005','MAT-006'],goal:'Materialbindung, Härte und Rissbefund der Lehrprobe'},
 motion:{short:['MEC3','MEC10','MEC9','MEC12'],long:['MEC1','MEC11','MEC10','MEC9','MEC12','MEC7'],lessons:['MEC-002','MEC-004','MEC-008','MEC-009','MEC-013'],goal:'gerichtete Bewegung und Impulsübertragung'},
 fire:{short:['THE1','THE2','THE5','THE6'],long:['THE1','THE2','THE3','THE5','THE6','THE7'],lessons:['THE-008','THE-010'],goal:'Wärmeübertragung und Phasenwechsel'},
 frost:{short:['THE3','THE4','THE5','THE6'],long:['THE2','THE3','THE4','THE5','THE6','THE7'],lessons:['THE-002','THE-010'],goal:'Temperatur, Frost und Phasenwechsel'},
 field:{short:['ELE2','ELE1','ELE9','MEC3'],long:['ELE4','ELE11','ELE3','ELE2','ELE1','ELE9'],lessons:['ELE-010','ELE-011'],goal:'Ladung, Feld und elektrische Kraft'},
 plant:{short:['VIT2','VIT3','VIT4','VIT5'],long:['VIT1','VIT2','VIT3','VIT4','VIT5','VIT6'],lessons:['VIT-003','VIT-013'],goal:'Stofftransport und Wasseraufnahme im Pflanzenmodell'},
 light:{short:['OPT1','OPT2','OPT3','OPT4'],long:['OPT1','OPT2','OPT3','OPT4','OPT5','OPT6'],lessons:['OPT-002'],goal:'Lichtwege und optische Unterscheidbarkeit'},
 shadow:{short:['OPT5','OPT6','OPT7','OPT8'],long:['OPT3','OPT4','OPT5','OPT6','OPT7','OPT8'],lessons:['OPT-003','OPT-013'],goal:'Bild und Schatten als optisches Modell'},
 void:{short:['ARC16','ARC17','ARC18','ARC19'],long:['ARC12','ARC16','ARC17','ARC18','ARC19','ARC20'],lessons:['ARC-013','ARC-015'],goal:'registrierte Leere-Elementprägung, tatsächliche Trefferauflösung und mögliche Zustandsspur (keine neue Leere- oder Seelenwirkung)'},
 life:{short:['VIT2','VIT6','VIT7','VIT8'],long:['VIT2','VIT3','VIT4','VIT5','VIT6','VIT7'],lessons:['VIT-005','VIT-006','VIT-007','VIT-008','VIT-009','VIT-016'],goal:'Zellatmung und nutzbare Energie in lebenden Systemen'},
 ecology:{short:['VIT2','VIT6','VIT7','VIT8'],long:['VIT1','VIT2','VIT3','VIT4','VIT5','VIT6'],lessons:['VIT-005','VIT-008'],goal:'Stofftransport und Energiegewinnung pflanzlicher Lehrmaterie als ökologisches Vergleichsmodell'},
 heatWind:{short:['THE1','THE2','THE5','THE6'],long:['THE1','THE2','THE3','THE5','THE6','THE7'],lessons:['THE-007'],goal:'thermische Zustandsänderung und Wärmeübertragung getrennt von magischer Windbewegung'}
});
const limit='Native Konstrukte handeln automatisch; Beschwörungen verwenden ausschließlich ihre registrierten Befehle. Gemeinsamer Konzentrationsplatz, Restwirkzeit, Kosten und Nullzonenunterdrückung bleiben unverändert. Das Fachmodell behauptet keine physikalische Erschaffung einer magischen Entität und keine neue Wirkung.';
function nativeFamily(row){
 if(!row.tieredTasks.some(t=>t.tier===5)||!['core','fusion'].includes(row.kind))return null;
 const m=row.mechanics.find(x=>['constructs','summon'].includes(x.family));return m?.family??null;
}
function rootManifestation(row,task,position){
 const family=nativeFamily(row);
 if(!family||position!==1||task.tier!==3)return null;
 const type=C.types.indexOf(task.type);
 // The actual non-elemental Geistergefährte has the Tiergeist role and
 // existing VIT-005 ecology lesson. This independent foundation is not a
 // proposed spirit-control or damage mechanic.
 if(family==='summon'&&row.kind==='fusion'&&row.roles.includes('tiergeist')&&type===0){
  const lessons=[...row.directLessons,...row.proposedLessons].map(l=>l.id);
  if(!lessons.includes('VIT-005'))return null;
  return {position,spec:{type,tier:3,chain:['VIT4','VIT5','VIT6','VIT7','VIT8']},lessonIds:['VIT-005'],learningGoal:'Stofftransport, Zellatmung und nutzbare Energie als Grundlagen lebender Organismen in einem Ökosystem untersuchen. Dies ist ein getrenntes Fachmodell, keine materielle Erklärung des Geistergefährten.',limitation:limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:native-manifestation-ecology-root'};
 }
 if(row.kind!=='core')return null;
 const chain=type===2?['ARC12','ARC30','ARC32']:type===0?manifestation.long:null;if(!chain)return null;
 return {position,spec:{type,tier:3,chain:[...chain]},lessonIds:[...row.directLessons,...row.proposedLessons].map(l=>l.id),learningGoal:'Die tatsächliche Manifestation, ihre registrierte Wirkzeit, den gemeinsamen Konzentrationsplatz und die vorhandenen Aktionsbedingungen unterscheiden.',limitation:limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:native-manifestation-root'};
}
function chooseTrack(row,available,tier){
 const family=nativeFamily(row),theme=select(row);
 if(family==='constructs'){
  if(available.has('MAT-005')||available.has('MAT-006'))return tracks.material;
  return tracks.motion;
 }
 if(row.kind==='core'||row.roles.includes('tiergeist'))return tracks.ecology;
 if(row.roles.includes('todesgriff'))return tracks.material;
 if(row.roles.includes('natur_heilung')||theme==='blood')return tracks.life;
 if(theme==='motion'&&tier===5&&available.has('THE-007'))return tracks.heatWind;
 return tracks[theme]??null;
}
function manifestationTask(row,task,position){
 const family=nativeFamily(row);if(!family||![4,5].includes(task.tier))return null;
 const available=new Set([...row.directLessons,...row.proposedLessons].map(l=>l.id)),track=chooseTrack(row,available,task.tier);
 const original=C.types.indexOf(task.type);
 let type=original;
 if(![0,1,4,5,9].includes(type)){
  if(task.tier===5&&type===2){
   return {position,spec:{type,tier:5,chain:[...manifestation.short]},lessonIds:[...available],learningGoal:'Manifestation und verbleibende Wirkzeit als Bedingungen der vorhandenen Aktionen untersuchen.',limitation:limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:native-manifestation-completion'};
  }
  // An unsupported causal/cyclic or simple IV topology cannot retain the
  // required five paid fields. Replace it by an unused, equally difficult
  // diagnostic or network type. The original task position/tier is fixed.
  const used=new Set(row.tieredTasks.map(t=>C.types.indexOf(t.type)));
  type=[5,4,0,9,1].find(t=>!used.has(t));if(type===undefined)return null;
 }
 if(!track||!track.lessons.some(id=>available.has(id)))return null;
 const chains=task.tier===4?[manifestation.long,track.short]:track.long?[track.long,manifestation.long]:null;
 if(!chains)return null;
 const lessonIds=[...available];
 return {position,spec:{type,tier:task.tier,networks:chains.map(chain=>({chain:[...chain]})),...(task.tier===4&&[3,7,8].includes(original)?{dualRequired:true}:{})},lessonIds,learningGoal:'Die tatsächlich erzeugte Manifestation und ihre bestehenden Wirkbedingungen getrennt von '+track.goal+' untersuchen.'+(task.tier===5&&track===tracks.motion?' Bei gegebener Masse E = |p|²/(2m) als translatorische kinetische Energie unterscheiden.':'')+(task.tier===5&&track===tracks.life?' Wasseraufnahme am Wurzelmodell, Osmose und Stofftransport dienen als getrennte Vergleichsgrundlage, nicht als Heilmechanismus.':'')+(type!==original?' Fachlich ungeeignete Ausgangstopologie durch eine gleich schwere Zwei-Netz-Prüfung mit ursprünglicher Stufe ersetzen; vorhandene Pflichtknoten bleiben erhalten.':''),limitation:limit,scope:'FOUNDATION_OR_ANALOGY',source:'FAMILY:native-manifestation-networks'};
}
module.exports=Object.freeze({nativeFamily,rootManifestation,manifestationTask});
