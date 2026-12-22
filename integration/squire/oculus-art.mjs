// Original, small vector training illustrations. No new creature/item definitions.
// Existing Valcrest environment cutouts are reused where available.
export const assets=Object.freeze({
 bush:'assets/combat2/objects/bush.webp',
 mushroom:'assets/combat2/objects/mushroom.webp',
 rock:'assets/combat2/objects/rock.webp'
});
const wrap=s=>'<svg aria-hidden="true" focusable="false" viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>';
const shadow='<ellipse cx="60" cy="79" rx="43" ry="7" fill="#162319" opacity=".32"/>';
const ink='stroke="#302b24" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const shapes={
 wolf:shadow+`<g ${ink}><path fill="#73736a" d="M16 45 4 33 8 53 24 62 32 68 29 82 37 82 43 63 71 64 79 82 87 82 83 61 92 44 108 39 115 30 101 29 92 16 84 30 77 17 75 37 58 32 39 35Z"/><path fill="#a5a08c" d="M77 37 87 54 100 40 112 37 115 30 101 29 92 16 87 33Z"/><path fill="#5b594f" d="M22 49 37 39 55 38 72 44 57 53 34 55Z"/><path fill="none" d="M47 61 48 78 54 78 M72 61 68 76 74 76 M85 36 96 40"/><circle cx="97" cy="32" r="2" fill="#c6a45e"/><path fill="#332e28" d="m108 29 7 1-3 5-5-3Z"/></g>`,
 raven:shadow+`<g ${ink}><path fill="#29373a" d="M15 66 44 46 39 28 51 18 67 19 75 29 95 35 76 41 79 51 68 68 47 76 13 83 28 69Z"/><path fill="#415050" d="M44 38 59 42 65 54 52 65 24 73 42 57 33 50Z"/><path fill="none" stroke="#71817b" d="m43 49 12 4-9 7-13 6 M54 23l10 3"/><path fill="#77766b" d="m75 29 20 6-19 6Z"/><circle cx="65" cy="29" r="2" fill="#d5bb83"/><path fill="none" d="m53 72-1 9-9 2m18-13 1 11 8 2"/></g>`,
 bear:shadow+`<g ${ink}><path fill="#624b37" d="M16 55 22 33 40 24 65 24 83 35 95 33 104 41 113 46 110 57 93 62 86 82 75 82 74 65 44 67 40 82 28 82 25 65 18 67Z"/><circle cx="87" cy="32" r="7" fill="#70573f"/><circle cx="98" cy="35" r="5" fill="#70573f"/><path fill="#8b7251" d="M94 42 105 42 113 46 110 57 96 57Z"/><circle cx="99" cy="44" r="2" fill="#231e1a"/><path fill="none" stroke="#998363" d="M29 36 42 31 60 31M37 39l12-4m-25 16 4 7m55-12 5 10"/><path fill="#302b24" d="m108 45 5 1-3 4-4-1Z"/></g>`,
 fern:shadow+`<g ${ink} fill="#66814c"><path fill="none" stroke="#425c36" stroke-width="3" d="M60 81Q58 48 30 16M60 81Q64 37 82 9M60 81Q35 55 10 54M60 81Q83 52 111 42"/><path d="M30 16 26 29 39 28 22 39 44 37 28 51 51 49 43 62 57 60 60 80 46 57 32 49 24 33Z"/><path d="M82 9 72 22 86 24 66 35 83 36 62 48 78 50 61 61 69 63 60 81 59 51 65 34 72 19Z"/><path d="m10 54 13-7 4 9 14-7 4 13 12 3 3 16-18-15-17-2Z"/><path d="m111 42-16-2 2 9-18-2 3 10-16 0-6 24 18-17 18-8Z"/><path stroke="#b1b97a" fill="none" d="M60 77 31 20M60 77 81 13"/></g>`,
 grass:shadow+`<g ${ink} fill="#82915c"><path d="M59 80Q30 49 16 26 46 40 54 64L43 13Q61 35 61 65L70 9Q80 39 68 66Q92 39 108 30 91 61 72 77L87 77 59 84 30 79Z"/><path fill="#b3af70" d="M59 80 48 27 61 64 70 17 66 68 96 44 72 76Z"/></g>`,
 stump:shadow+`<g ${ink}><path fill="#775638" d="M31 33 85 34 86 64 105 77 73 75 59 86 45 75 15 79 30 65Z"/><ellipse cx="58" cy="33" rx="28" ry="12" fill="#b99b62"/><ellipse cx="58" cy="33" rx="18" ry="7" fill="none" stroke="#7d623f"/><ellipse cx="58" cy="33" rx="7" ry="3" fill="none" stroke="#7d623f"/><path d="M40 43 37 70m19-26-2 32m17-35 5 28" fill="none" stroke="#493b2c"/></g>`,
 twig:shadow+`<g ${ink} fill="none"><path stroke="#735d3f" stroke-width="9" d="m14 72 82-35m-47 20-7-28m25 21 24 11"/><path stroke="#b29a6d" stroke-width="2" d="m14 70 82-35m-47 20-7-28"/></g>`
};
export function sprite(id){
 if(Object.hasOwn(assets,id))return '<img aria-hidden="true" alt="" draggable="false" src="'+assets[id]+'">';
 if(!Object.hasOwn(shapes,id))throw Error('unknown Oculus art');
 return wrap(shapes[id]);
}

// I04b, first visual slice: use the existing transparent 624x624 Valcrest
// tree artwork as scenery. These are never targets, hit areas or save data.
// The fixed 720x480 scene and separate target plane remain authoritative.
export const sceneAssets=Object.freeze({
 oak:'assets/kampfgelaende-wege/baum_eiche.webp',
 spruce:'assets/kampfgelaende-wege/baum_fichte.webp',
 birch:'assets/kampfgelaende-wege/baum_birke.webp',
 deadwood:'assets/kampfgelaende-wege/baum_totholz.webp'
});
export const sceneLayers=Object.freeze([
 {id:'oak',x:0,y:-9,w:23,h:35},
 {id:'birch',x:27,y:-15,w:23,h:35},
 {id:'spruce',x:63,y:-14,w:25,h:38},
 {id:'deadwood',x:84,y:-5,w:19,h:30}
].map(Object.freeze));
export function sceneArt(){
 return '<div class="squire-oculus-art" aria-hidden="true">'+sceneLayers.map(l=>
  '<img data-oculus-scenery="'+l.id+'" alt="" draggable="false" src="'+sceneAssets[l.id]+'" style="left:'+l.x+'%;top:'+l.y+'%;width:'+l.w+'%;height:'+l.h+'%">'
 ).join('')+'</div>';
}

export const woodland=`<svg aria-hidden="true" focusable="false" viewBox="0 0 720 480" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
 <defs><linearGradient id="ovEarth" x2="0" y2="1"><stop stop-color="#65745a"/><stop offset="1" stop-color="#9b9870"/></linearGradient><pattern id="ovLitter" width="47" height="38" patternUnits="userSpaceOnUse"><path d="m4 10 8-3m20 17 6 4m-25 6 9-2" stroke="#524b33" opacity=".25" stroke-width="1.4"/><path d="m20 4 3 7m18 4-7 4" stroke="#d3c28c" opacity=".4" stroke-width="1.4"/></pattern></defs>
 <rect width="720" height="480" fill="url(#ovEarth)"/><path d="M-20 305Q170 232 326 296T740 250L740 410Q530 374 356 407T-20 460Z" fill="#b7a982" opacity=".52"/><path d="M0 85Q150 135 260 65T485 91 720 37L720 0H0Z" fill="#475a43" opacity=".8"/>

 <g fill="#4a6041" opacity=".65"><path d="M0 136Q45 101 89 143T171 128L168 170Q78 153 0 193Z"/><path d="M535 145Q620 103 720 158L720 213Q625 175 541 194Z"/><path d="M0 459Q88 422 165 467L175 480H0Z"/><path d="M524 480Q630 432 720 459V480Z"/></g><rect width="720" height="480" fill="url(#ovLitter)"/>
 <g stroke="#64704b" stroke-width="2" fill="none" opacity=".7"><path d="m110 182 3-10 5 9m40 109 4-12 3 11m188-190 4-11 5 9m96 69 3-13 5 11m153 165 4-12 4 10m-290 63 5-14 3 11m-206 39 4-12 5 10m388-19 3-12 6 10"/></g>
 </svg>`;
