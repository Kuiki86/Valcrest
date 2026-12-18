'use strict';
// Research order policy only: no RNG, save mutation, XP, grants or transport.
// The native host must obtain day from S.day and persist its result atomically
// with the existing save boundary before exposing any choice to the player.
const categories=Object.freeze(['core','fusion','core-xp','no-result']);
function classifyDailyRoll(roll){
 if(!Number.isInteger(roll)||roll<0||roll>99)throw Error('NEXUS_ROLL');
 return categories[roll<25?0:roll<65?1:roll<90?2:3];
}
const validDay=x=>Number.isSafeInteger(x)&&x>=0;
function dailyDrawStatus({day,lastDrawDay,orderOpen}){
 if(!validDay(day)||(lastDrawDay!==null&&!validDay(lastDrawDay))||typeof orderOpen!=='boolean')throw Error('NEXUS_DAY_CONTEXT');
 if(orderOpen)return 'previous-order-open';
 if(lastDrawDay!==null&&day<=lastDrawDay)return 'not-a-later-day';
 return 'available';
}
// A voluntary choice is offered only for the already committed 10% result.
// This function returns an intent, not an authorization. The future host must
// atomically consume the opportunity and bind the actual Discovery record
// before permitting another draw; do not call create from a client-supplied flag.
function noResultChoice({category,opportunityOpen,choice,existingDiscoveryOpen}){
 if(!categories.includes(category)||typeof opportunityOpen!=='boolean'||typeof existingDiscoveryOpen!=='boolean'||!['decline','research'].includes(choice))throw Error('NEXUS_CHOICE_CONTEXT');
 if(category!=='no-result'||!opportunityOpen)throw Error('NEXUS_CHOICE_UNAVAILABLE');
 if(existingDiscoveryOpen)return 'resume-existing-discovery';
 return choice==='decline'?'close-without-reward':'open-liber-inventorum';
}
module.exports=Object.freeze({categories,classifyDailyRoll,dailyDrawStatus,noResultChoice});
