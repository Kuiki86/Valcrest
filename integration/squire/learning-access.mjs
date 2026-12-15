// LEARN-01a: isolated curriculum gate using native path indices. No grants or save writes.
export function createLearningAccess(){
 const paths=Object.freeze([
  Object.freeze(["Paladin","Bannerträger"]),
  Object.freeze(["Klingenmeister","Kampfschmied"]),
  Object.freeze(["Bollwerk","Runenschild"]),
  Object.freeze(["Berserker","Totemkrieger"]),
  Object.freeze(["Waldläufer","Monsterjäger"])
 ]);
 const specializations=new Set(paths.flat());
 const idx=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 function identity(hero){
  if(hero?.origin!=="knappe")return null;
  if(hero.path==null&&hero.sub==null)return {path:null,specialization:null};
  if(!idx(hero.path,paths.length))return null;
  if(hero.sub==null)return {path:hero.path,specialization:null};
  if(!idx(hero.sub,paths[hero.path].length))return null;
  return {path:hero.path,specialization:paths[hero.path][hero.sub]};
 }
 function validateLesson(lesson){
  if(lesson?.tier==="foundation")return lesson.specializations===undefined;
  return lesson?.tier==="mastery"&&Array.isArray(lesson.specializations)&&lesson.specializations.length>0&&new Set(lesson.specializations).size===lesson.specializations.length&&lesson.specializations.every(s=>specializations.has(s));
 }
 // This is a curriculum gate, not a reward or combat execution authorization.
 // Hero and prerequisite verdict must come from the trusted host.
 function evaluate(hero,lesson,{prerequisitesMet=false}={}){
  if(!validateLesson(lesson))return {ok:false,reason:"lesson"};
  const who=identity(hero);
  if(!who)return {ok:false,reason:"origin-or-path"};
  if(lesson.tier==="mastery"&&!lesson.specializations.includes(who.specialization))return {ok:false,reason:"specialization"};
  if(prerequisitesMet!==true)return {ok:false,reason:"prerequisites"};
  return {ok:true,reason:null};
 }
 return Object.freeze({identity,validateLesson,evaluate});
}
