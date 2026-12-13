'use strict';
const catalog=require('./fusion_catalog');
const profiles={...require('./visual_profiles.json')};
for(const p of [...catalog.list(),...catalog.forms()]){
 if(p.group!=='wave6')continue;
 const base=profiles[p.core??p.cores[0]],tag=p.family+'-'+p.effect;
 profiles[p.id]={...base,effectId:'spellfx:'+p.id,impact:tag+'-impact',cast:tag+'-cast',
  artStatus:'direction_only',renderStatus:'not_integrated'};
}
module.exports=profiles;
