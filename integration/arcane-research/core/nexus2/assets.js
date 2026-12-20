(function(root){'use strict';
// 96 lightweight SVG schematic placeholders. Art direction / painted assets are not final.
const C=typeof module==='object'?require('./catalog'):root.NexusCatalog;
const painted=typeof module==='object'?require('../visuals/manifest'):root.ResearchVisualManifest;
const palette={ARC:'#c7a6fa',MEC:'#d9b677',ELE:'#80e0f0',OPT:'#fff2a1',ALC:'#99d7ab',THE:'#f39b87',MAT:'#b3bdcc',VIT:'#8ed19a'};
const shapes={
 ARC:['M3 16Q7 3 12 16T21 16','M3 16H7V7H12V16H17V7H21','M3 17Q7 5 12 17T21 17M3 22H21','M3 10Q7 2 11 10T19 10M5 18Q9 10 13 18T21 18','M3 6L21 18M3 18L21 6M3 12H21','M3 20V4M3 12Q8 2 13 12T21 12','M3 15L7 12L10 4L13 12L21 15','M3 8Q5 1 8 8T13 8T18 8L21 8M3 18H21',
 'M4 20V5H20V20M7 16Q12 4 17 16M8 11H16M4 20H20',
 'M2 12H8M5 8L9 12L5 16M12 5Q21 12 12 19M12 9Q16 12 12 15',
 'M3 15H21M6 19V5M12 19V9M18 19V3',
 'M3 7H9V12H15V7H21M12 12V21M9 18L12 21L15 18',
 'M12 2L20 6V16L12 22L4 16V6ZM8 8L16 16M16 8L8 16M12 6V18',
 'M3 19H21M6 16L10 8L14 12L18 3M15 3H18V6',
 'M19 6H8Q3 6 3 12T8 18H17M14 15L17 18L14 21M16 3L19 6L16 9'],
 MEC:['M5 8H19L21 20H3ZM9 8V5H15V8','M12 3V21M6 15L12 21L18 15','M3 12H21M15 6L21 12L15 18','M18 5A8 8 0 1 0 20 15M18 5L18 11L23 7','M3 16L21 7M10 17L13 11L16 17Z','M3 19H21M5 7H19M15 3L19 7L15 11','M12 2L5 13H12L10 22L20 9H13Z','M4 20A8 8 0 1 1 20 20M12 12L17 7',
 'M3 12H21M15 7L21 12L15 17M3 6H9M3 18H9',
 'M3 18L9 18L15 12L21 4M15 4H21V10',
 'M8 5H16L20 19H4ZM3 12H6M18 12H21',
 'M3 7H11V17H3ZM11 12H22M17 7L22 12L17 17',
 'M2 5H10V19H2ZM14 5H22V19H14ZM10 12H2M14 12H22M5 9L2 12L5 15M19 9L22 12L19 15',
 'M7 3H17L20 11H4ZM12 13V22M8 18L12 22L16 18',
 'M5 8H19V15H5ZM3 20H21M12 19V9M8 13L12 9L16 13',
 'M3 5H21M8 2L3 5L8 8M3 18H21M16 15L21 18L16 21M10 10H14M10 13H14'],
 ELE:['M12 2V22M2 12H22M5 5L19 19','M3 6H21M3 12H21M3 18H21M16 2L21 6L16 10','M3 4H21M3 20H21M12 7V17M8 13L12 17L16 13','M2 12H5L8 4L12 20L16 4L19 12H22','M13 2L5 13H12L10 22L20 9H13Z','M4 4V15Q12 24 20 15V4M4 8H9M15 8H20','M3 5Q12 0 21 5M3 10Q12 5 21 10M3 15Q12 10 21 15M12 2V22','M12 3L21 7V13Q19 20 12 22Q5 20 3 13V7Z','M3 5H21M17 2L21 5L17 8M3 12H21M17 9L21 12L17 15M3 19H21M17 16L21 19L17 22','M2 12H9M9 4V20M15 4V20M15 12H22','M3 3V21H22M4 5Q8 16 21 20'],
 OPT:['M12 2V22M2 12H22M5 5L19 19M19 5L5 19','M5 3V21M21 5L5 12L21 19','M2 12H22M5 3L12 12L16 21','M3 20L12 3L21 20ZM2 8L10 12M14 13L22 7M14 15L22 17','M3 5H21M3 10H21M3 15H21M3 20H21','M12 2Q5 12 12 22Q19 12 12 2ZM2 5L12 5L21 12M2 19L12 19L21 12','M3 4H21V20H3ZM8 17L12 8L16 17','M3 5L21 19M3 19L21 5M8 3H16V21H8Z'],
 ALC:['M4 4L9 9L18 4L20 17L11 21L4 14ZM9 9L11 21','M4 4H20L18 20H6ZM6 10H18M8 14L10 16M14 13L16 15','M8 2H16M10 2V9L4 20H20L14 9V2M7 16H17','M4 4H20V20H4ZM8 8H10M14 8H16M8 12H10M14 12H16M8 16H10M14 16H16','M3 8H10M6 5V11M14 16H21M3 20L21 4','M3 6H21M16 2L21 6L16 10M21 18H3M8 14L3 18L8 22','M2 18L8 4L14 18L20 10M2 21H22','M3 12H21M6 12V5H18V12M6 12V19H18V12'],
 THE:['M12 2Q21 12 18 18Q12 25 6 18Q3 12 12 2ZM12 10Q16 15 12 20','M3 20Q7 15 3 10T3 2M12 20Q16 15 12 10T12 2M21 20Q25 15 21 10T21 2','M10 3H14V15Q19 20 12 22Q5 20 10 15ZM12 7V18','M12 2V22M3 7L21 17M3 17L21 7M8 4L12 8L16 4','M3 4H9V10H3ZM15 4H21V10H15ZM9 15H15V21H9Z','M12 2Q3 14 5 18Q12 25 19 18Q21 14 12 2','M3 20Q10 17 5 13T8 5M12 20Q19 17 14 13T17 5','M3 4H21M6 7L8 12M12 7L14 12M18 7L20 12M3 19H21'],
 MAT:['M12 2L22 8V17L12 23L2 17V8ZM2 8L12 14L22 8M12 14V23','M4 4H20V20H4ZM4 4L20 20','M4 20H20L18 5H6ZM7 15H17M8 10H16','M12 2L21 12L12 22L3 12ZM12 2V22M3 12H21','M3 5L10 12L3 19M21 5L14 12L21 19M10 12H14','M3 20H21M12 3L18 12L12 18L6 12Z','M4 2L14 8L9 12L18 16L14 22','M3 4H10V10H3ZM14 14H21V20H14ZM10 7L17 10L14 14'],
 VIT:['M12 3Q4 6 4 17Q14 20 20 5ZM6 17L17 8M3 3L7 7','M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2ZM12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7','M12 2V13M12 9L5 15M12 9L19 15M5 15L3 21M19 15L21 21','M12 2V22M3 6H9M3 12H9M3 18H9M15 12H21','M3 6H21M16 2L21 6L16 10M21 18H3M8 14L3 18L8 22','M12 3V12M12 8L5 5Q0 15 5 20Q9 20 12 12M12 8L19 5Q24 15 19 20Q15 20 12 12','M3 13H8L10 6L14 18L16 13H21','M12 2L19 8L22 16L12 22L2 16L5 8ZM12 2V22M2 16L19 8M22 16L5 8']
};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');const hex='M12 2L21 7V17L12 22L3 17V7Z';
const entries=[];function add(id,kind,label,body){entries.push({id,kind,label,status:(painted?.assets[id]||painted?.effects?.[id])?'audited-raster-preview':'schematic-placeholder',svg:`<symbol id="${id}" viewBox="0 0 24 24"><title>${esc(label)}</title>${body}</symbol>`});}const path=(d,c,w=1.5)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
for(const a of C.aspects)add('n2-aspect-'+a.id,'aspect',a.name,path(shapes[a.discipline][+a.id.slice(3)-1],palette[a.discipline]));
Object.entries(C.fieldTypes).forEach(([id,label],i)=>add('n2-field-'+id,'field',label,path(hex,'#c9b184')+path(['M12 5V19M5 12H19','M12 5L19 12L12 19L5 12Z','M7 12H17','M5 5L19 19M19 5L5 19','M7 7H17V17H7Z','M5 12H19M12 5V19','M3 12H21M9 8L15 12L9 16','M12 4V20M6 8H18M6 16H18','M4 4L20 20','M12 3V21M3 12H21'][i],'#82e4de')));
Object.entries(C.disciplines).forEach(([id,label])=>add('n2-discipline-'+id,'discipline',label,path(hex,palette[id])+`<g transform="translate(4 4) scale(.67)">${path(shapes[id][0],palette[id],2)}</g>`));
['Beziehung','Kausalpfeil','Aktiver Pfad','Unbekannte Kante','Konflikt','Hervorhebung'].forEach((label,i)=>add('n2-effect-'+i,'effect',label,path('M2 12H22M16 7L22 12L16 17',['#82e4de','#f0b879','#ecdf93','#617786','#ef8f86','#ffffff'][i],i===2?3:1.5)));
Object.entries(C.disciplines).forEach(([id,label],i)=>add('n2-background-'+id,'background',label+' · Labor',`<rect width="24" height="24" fill="#101820"/><circle cx="12" cy="12" r="10" stroke="${palette[id]}" opacity=".45" fill="none"/>${path(shapes[id][i],palette[id])}`));
function install(doc){if(doc.getElementById('n2-sprites'))return;let container=doc.createElementNS('http://www.w3.org/2000/svg','svg');container.id='n2-sprites';container.setAttribute('aria-hidden','true');container.style.cssText='position:absolute;width:0;height:0;overflow:hidden';container.innerHTML='<defs>'+entries.map(x=>x.svg).join('')+'</defs>';doc.body.prepend(container);}
const api={manifest:entries.map(({svg,...x})=>x),install};if(typeof module==='object')module.exports=api;else{root.NexusAssets=api;install(document);}
})(globalThis);
