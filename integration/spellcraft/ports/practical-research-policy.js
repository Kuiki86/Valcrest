'use strict';
// Decision 55. Teaching specimens consume the approved recipe, but the
// original model is the entire assessment. No extra physics engine, live
// object, native spell proof, crafting product, plant, or entitlement.
// Existing separately verified benches stay in place.
const teachingIds=Object.freeze(["ALC-004","ALC-006","ALC-007","ALC-008","ALC-013","ALC-015","ALC-016","ALC-018","MAT-005","MAT-006","MAT-007","MAT-011","MAT-012","MAT-013","MAT-014","MEC-014","MEC-015","ELE-011","ELE-014","THE-012","VIT-013","VIT-015"]);
const engineStamps=Object.freeze({"OPT-007":"opt007-rack-v1","OPT-014":"opt014-chamber-v1","ARC-011":"arc011-ward-bench-v1","ELE-007":"ele007-dc-bench-v1","ELE-009":"ele009-diagnostic-bench-v1","ELE-016":"ele016-core-bench-v1","MAT-009":"mat009-reconstruction-bench-v1","ARC-016":"arc016-fusion-cost-bench-v1","ARC-009":"arc009-scene-bench-v1","ARC-014":"arc014-counter-bench-v1","ARC-015":"arc015-nullzone-chamber-v1","ARC-017":"arc017-brilliance-bench-v1","ARC-018":"arc018-cataclym-bench-v1","ALC-017":"alc017-balance-bench-v1","THE-010":"the010-thermal-vessel-v1"});
const pendingApplications=Object.freeze([]);
const teachingRevision='teaching-practical-v1';
function practicalStamp(taskId){
 return teachingIds.includes(taskId)?teachingRevision:Object.hasOwn(engineStamps,taskId)?engineStamps[taskId]:null;
}
function category(taskId){
 return teachingIds.includes(taskId)?'teaching':Object.hasOwn(engineStamps,taskId)||pendingApplications.includes(taskId)?'application':null;
}
module.exports=Object.freeze({teachingIds,engineStamps,pendingApplications,teachingRevision,practicalStamp,category});
