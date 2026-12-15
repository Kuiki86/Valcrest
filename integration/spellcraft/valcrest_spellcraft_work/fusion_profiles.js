'use strict';
// Each row selects a reusable family and its individual effect.
const families={
 seal:{2:'alarm',3:'veil',4:'timer',5:'banWard',6:'signature'},
 blade:{15:'invisible',16:'watch',17:'slow',18:'dispel',19:'decoy'},
 astral:{20:'conceal',21:'spirit',22:'anchor',23:'sentinel',24:'pastTrace'},
 boost:{25:'STR',26:'GES',27:'KON',28:'INT',30:'grip'},
 structure:{31:'heat',32:'brittle',33:'electrolysis',34:'corrosion',35:'decouple',37:'erosion',
  38:'sealBreak',39:'delayed',40:'decay',48:'shield',49:'repair',50:'preserve'},
 command:{52:'signal',53:'fear',54:'timed',55:'instinct',56:'alarm',57:'astral'},
 vitality:{58:'steadfast',59:'light',60:'bastion',63:'sharing'},
 insight:{64:'spectrum',65:'fatigue',67:'script',68:'microstructure',69:'vitals',70:'illusion',
  72:'outline',73:'veilTrace',74:'life',75:'hextech',76:'rift',77:'knownLife'}
};
function install(data){
 data.areaForms=[];
 for(const x of data.pendingProfiles){
  const n=Number(x.audit_id.slice(4)),family=Object.keys(families).find(k=>families[k][n]);
  const effect=families[family][n],base={name:x.name,origin:x.audit_id,group:'wave6',family,effect,
   status:'concept_approved',execution:'local_combat',modifierPolicy:'pending'};
  if(n===37||n===49){
   data.areaForms.push({...base,core:x.group,form:'flaeche',id:'form:'+x.group+':flaeche'});
  }else{
   const cores=x.suggested_cores??(n===34?['015','giftklinge']:null);
   data.pairs.push({...base,cores,id:'pair:'+cores.slice().sort().join(':')});
  }
 }
 data.pendingProfiles=[];
}
module.exports={install};
