'use strict';
// Prüfstände, die einzelne Kampffunktionen herausschneiden, brauchen die echte gemeinsame Trefferprüfung aus data/app/04j-npc-profile.js.
const fs=require('node:fs'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../../data/app/04j-npc-profile.js'),'utf8'),cut=n=>{const i=s.indexOf('function '+n+'(');if(i<0)throw Error('fehlt: '+n);return s.slice(i,s.indexOf('\n}',i)+2)};
globalThis.attackTargetCheck=new Function(cut('npcProfileDefense')+cut('attackTargetCheck')+';return attackTargetCheck')();
