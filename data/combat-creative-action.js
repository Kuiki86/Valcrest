/* Strict DM object-action response: only offered actions, revalidated at execution. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestCreativeAction=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
function validate(response,offered){
if(!response||typeof response!=="object"||!Object.hasOwn(response,"objectAction"))return {kind:"legacy"};
const a=response.objectAction;
if(!a||typeof a!=="object"||Array.isArray(a)||Object.keys(a).length!==2||typeof a.type!=="string"||typeof a.targetId!=="string"||a.targetId.length>128)return {kind:"blocked"};
if(Object.keys(response).some(k=>k!=="objectAction"))return {kind:"blocked"};
if(!Array.isArray(offered)||!offered.some(o=>o.action?.type===a.type&&o.action?.targetId===a.targetId))return {kind:"blocked"};
return {kind:"local",action:{type:a.type,targetId:a.targetId}};
}
return Object.freeze({validate});
});
