(function(root){'use strict';const m=typeof module==='object'?require('./core'):root.ResearchLab;const {register,range,near,choose,result}=m.helpers;
// Exact, independent algebraic solver for each of the three Mechanica models.
register('MEC-013',{
 spec:r=>{let L=choose(r,[4,5,6,7]),x=1+r(L-1),k=1+r(3);return {L,x,K:[...new Set(range(1,36).concat([k*x*x,k*(L-x)**2]))].sort((a,b)=>a-b),target:0}},
 fields:p=>[['left','Linkes Quellensiegel K_L (m³/s²)',p.K],['right','Rechtes Quellensiegel K_R (m³/s²)',p.K]],
 goal:p=>`Quellen bei 0 und ${p.L} m. Stelle beide Quellensiegel so ein, dass am Prüfpunkt x=${p.x} m die gerichtete Summenbeschleunigung null ist.`,
 measure:(p,a)=>{let l=-a.left/p.x**2,r=a.right/(p.L-p.x)**2;return result(near(l+r,0),{'Zug links (m/s²)':l,'Zug rechts (m/s²)':r,'Summenzug (m/s²)':l+r},'Das Nullresultat ist entlang der Achse kein stabiler Ruheort.',undefined,{type:'field',L:p.L,x:p.x,l,r})},
 solve:p=>p.K.flatMap(left=>p.K.filter(right=>left*(p.L-p.x)**2===right*p.x**2).map(right=>({left,right})))
});
register('MEC-014',{
 spec:r=>{const A1=10,F=choose(r,[60,80,100]),s=choose(r,[6,8,10]),area=choose(r,[20,30,40]),vf=choose(r,[0.75,1]);return {A1,F,s,load:Math.floor(.8*F*area/A1),height:Math.floor(vf*s*A1/area*10)/10,areas:[10,20,30,40],seal:[0.5,0.75,1]}},
 fields:p=>[['area','Hubkolbenfläche A₂ (cm²)',p.areas],['valve','Ventil (0=geschlossen, 1=Hubweg, 2=Rücklauf)',[0,1,2]],['seal','Dichtung · Volumengüte η_V',p.seal]],
 goal:p=>`Pumpenkolben ${p.A1} cm², Kraft ${p.F} N, Weg ${p.s} m, Kraftgüte 80 %. Hebe ${p.load} N mindestens ${p.height} m.`,
 measure:(p,a)=>{const force=a.valve===1?.8*p.F*a.area/p.A1:0,hub=a.valve===1?a.seal*p.s*p.A1/a.area:0;return result(force+1e-8>=p.load&&hub+1e-8>=p.height,{'Druck am Eingang (kPa)':p.F*10/p.A1,'Hubkraft (N)':force,'Hub (m)':hub,'Werkobergrenze (J)':force*hub,'Verlustanteil (%)':a.valve===1?100*(1-.8*a.seal):100},a.valve===1?'Arbeitsweg offen.':'Kein nutzbarer Hubweg.',undefined,{type:'hydraulic',area:a.area,A1:p.A1,hub,force,load:p.load,required:p.height,valve:a.valve,seal:a.seal})},
 solve:p=>p.areas.flatMap(area=>p.seal.filter(seal=>.8*p.F*area>=p.load*p.A1-1e-8&&seal*p.s*p.A1>=p.height*area-1e-8).map(seal=>({area,valve:1,seal})))
});
register('MEC-015',{
 spec:r=>{let F=choose(r,[60,80,100]),s=choose(r,[16,20,24]),w=2+r(5);return {F,s,load:Math.floor(.8*w*F),height:Math.floor(s/w*10)/10,minEff:.7,limits:[300,600,900],gears:[1,2,3],ropes:[1,2,3,4],areas:[1,2,3],quality:[0,1]}},
 fields:p=>[['gear','Zahnrad-Kraftübersetzung',p.gears],['rope','Tragschnurzahl',p.ropes],['fluid','Kolben-Flächenverhältnis',p.areas],['quality','Übertragungswerk (0=einfach, 1=präzise)',p.quality]],
 goal:p=>`Zugrune ${p.F} N, Eingangsweg ${p.s} m. Last ≥ ${p.load} N, Hub ≥ ${p.height} m, Güte ≥ ${p.minEff*100} %. Traggrenzen Zahnrad/Seil/Kolben ${p.limits.join("/")} N (ideale Zwischenkräfte). Minimiere Baumarken: Zahnrad 2·i_G, Seil n, Kolben 3·i_H, Bauweise 2 oder 5.`,
 measure:(p,a)=>{let i=a.gear*a.rope*a.fluid,eta=a.quality===0?.8:.9,cost=2*a.gear+a.rope+3*a.fluid+(a.quality===0?2:5),F=eta*i*p.F,s=p.s/i;return result(F+1e-8>=p.load&&s+1e-8>=p.height&&eta>=p.minEff&&p.F*a.gear<=p.limits[0]&&p.F*a.gear*a.rope<=p.limits[1]&&p.F*i<=p.limits[2],{'Kraft (N)':F,'Hub (m)':s,'Gesamtübersetzung':i,'Güte (%)':eta*100,'Baumarken':cost,'Zwischenkräfte (N)':[p.F*a.gear,p.F*a.gear*a.rope,p.F*i].join('/'),'Eingangswerk (J)':p.F*p.s,'nutzbares Werk (J)':F*s},'',cost,{type:'machine',gear:a.gear,rope:a.rope,fluid:a.fluid,force:F,hub:s,load:p.load,required:p.height})},
 solve:p=>{let opt=[],min=Infinity;for(let gear of p.gears)for(let rope of p.ropes)for(let fluid of p.areas)for(let quality of p.quality){let i=gear*rope*fluid,e=quality?.9:.8;if(e*i*p.F+1e-8<p.load||p.s+1e-8<p.height*i||e<p.minEff||p.F*gear>p.limits[0]||p.F*gear*rope>p.limits[1]||p.F*i>p.limits[2])continue;let c=2*gear+rope+3*fluid+(quality?5:2);if(c<min){min=c;opt=[];}if(c===min)opt.push({gear,rope,fluid,quality});}return opt;}
});
})(globalThis);
