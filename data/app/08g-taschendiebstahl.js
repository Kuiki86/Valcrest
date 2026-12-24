/* ============ Taschendiebstahl (Entscheidung 154) ============
 * Regeln in data/tasche/tasche.mjs, Ansicht in data/tasche/tasche-ansicht.mjs. Wie beim Schlösserknacken zählt die Hand des
 * Spielers, und die Fähigkeiten des Helden machen es leichter. Der Spielleiter entscheidet nie über das Ergebnis. */
const TASCHE_OPFER=Object.freeze([null,{n:'Eine Marktfrau im Gedränge',kurz:'Die Marktfrau',f:5},{n:'Ein wohlhabender Händler',kurz:'Der Händler',f:8},{n:'Ein Edelmann mit Leibdiener',kurz:'Der Edelmann',f:12}]);
const TASCHE_ORTE=Object.freeze({gosse:'am Lumpenmarkt',hafen:'zwischen den Hafenständen',messing:'vor den Werkstätten'});
const TASCHE_RATTE=['„Fühl erst. Wer zu schnell greift, hört Glöckchen.“','„Atme mit ihr. Wenn sie zuckt, bist du schon weg.“','„Und jetzt so, als hätte sie Augen im Rücken.“'];
const tascheHilfe=sk=>Math.max(0,Math.min(1,permSk(sk)/12));
/* Verzahnung: Fingerfertigkeit greift schneller, Heimlichkeit hält das Opfer länger arglos, Wahrnehmung zeigt die Nachbarplätze.
   Die Tricks der Gassenschule kommen dazu: Federgriff (schneller, sieht weiter), Schattengang (ruhiger), Falsches Spiel (eine Ausrede). */
function tascheKoennen(){const T=gosseL()?GA().tricks:{},g=v=>Math.min(1,v);return{finger:tascheHilfe('Fingerfertigkeit'),still:g(tascheHilfe('Heimlichkeit')+(T.schatten?.2:0)),blick:tascheHilfe('Wahrnehmung'),kniff:!!T.federgriff,ausrede:!!T.falsch}}
function tascheKoennenText(){const k=tascheKoennen(),p=v=>Math.round(v*100)+' %';return`Fingerfertigkeit: greift ${p(.3*k.finger)} schneller · Heimlichkeit: bleibt ${p(.35*k.still)} länger unbemerkt${k.blick>=.5||k.kniff?' · du ertastest auch die Nachbarplätze':''}${k.ausrede?' · eine Ausrede frei':''}`}
const TASCHE_TON={auf:()=>noise(.06,.14,900),tasten:()=>noise(.025,.07,1700),geholt:()=>{tone(880,.1,'triangle',.09);tone(1320,.14,'triangle',.07,.06)},ausrede:()=>tone(300,.2,'triangle',.08,0,.8),fertig:()=>[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.09,i*.07)),erwischt:()=>{noise(.12,.3,500);tone(180,.35,'square',.06,0,.6)}};
let tascheSpiel=null;
async function tascheOeffne(titel,mache){
 if(U.busy||S.combat)return;const owner=S,slot=U.slot||1;tascheSpiel?.dispose();tascheSpiel=null;
 modal('<h2>'+esc(titel)+'</h2><div data-tasche><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-tasche]'),da=()=>owner===S&&slot===(U.slot||1)&&root.isConnected&&$('#modal').classList.contains('on');
 try{const [rules,view]=await Promise.all(['tasche.mjs','tasche-ansicht.mjs'].map(n=>import(new URL('data/tasche/'+n,document.baseURI).href)));if(!da())return;
  $('#mbox').querySelector('.row [data-a="close"]')?.closest('.row').remove();
  tascheSpiel=view.mountTasche(root,{titel,koennen:tascheKoennen(),bildUrl:n=>imgUrl(n)||'img/'+n+'.webp',ton:n=>{try{TASCHE_TON[n]?.()}catch(e){}},aktiv:da,onBack:()=>closeModal(),...mache(rules,{owner,slot,da})});
 }catch(e){if(root.isConnected)root.textContent='Der Taschendiebstahl ist derzeit nicht verfügbar.'}
}

/* Mutter Ratte: Eine Lektion „Federgriff“ zählt auch, wenn der Held die Glöckchenpuppe leert. Zeit, Grenze (ein Trick am Tag),
 * Fortschritt und EP sind genau die der gewürfelten Lektion. */
const taschePuppeOffen=()=>gosseL()&&S.loc==='gosse'&&!S.combat&&!S.flags.gaSchule&&!GA().tricks.federgriff;
const tascheStufe=()=>Math.max(1,Math.min(3,(GA().prog.federgriff||0)+1)),taschePuppeId=n=>'ratte:'+(S.persist?.run_id||'')+':'+n;
function tascheSchule(){if(!gosseL()||S.loc!=='gosse')return'';const roem=['I','II','III'];
 if(GA().tricks.federgriff)return`<h3>Mutter Rattes Glöckchenpuppe</h3><p class="small mute">Zum Üben, ohne Belohnung.</p><div class="row">${roem.map((r,i)=>`<button class="ghost" data-a="tascheUeben" data-v="${i+1}">Puppe ${r}</button>`).join('')}</div>`;
 return taschePuppeOffen()?`<h3>Mutter Rattes Glöckchenpuppe</h3><div class="opts"><button class="opt" data-a="tascheLektion"><span><b>Puppe ${roem[tascheStufe()-1]} leeren</b><br><span class="small mute">Lektion „Federgriff“ mit Geschick statt Würfeln · hole mindestens zwei Glöckchen und komm rechtzeitig heraus</span></span></button></div>`:''}
function tascheLektion(){if(!taschePuppeOffen())return;const n=tascheStufe(),id=taschePuppeId(n);let fertig=null;
 tascheOeffne('Die Glöckchenpuppe',(rules,q)=>({p:rules.profil(id,n,{puppe:true}),opfer:'Die Puppe',spruch:'Mutter Ratte: '+TASCHE_RATTE[n-1],onNochmal:tascheLektion,zweiterWeg:{name:'Lieber würfeln',los:()=>{if(taschePuppeOffen())gaAct('lekt:federgriff')}},onErwischt:()=>'Die Glöckchen bimmeln durch die ganze Gasse. Mutter Ratte lacht: „Noch mal.“',
  onFertig:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(g.geholt.length<2)return'Heil heraus, aber zu wenig geholt. Mutter Ratte will mindestens zwei Glöckchen sehen.';if(!taschePuppeOffen()||tascheStufe()!==n||!rules.echt(g,id,n,true))return'Diese Lektion zählt nicht mehr.';
   const ch=[],r=tx('tasche-lektion:'+S.day+':'+n,{n},()=>{const G=GA();S.flags.gaSchule=1;G.prog.federgriff=(G.prog.federgriff||0)+1;if(G.prog.federgriff>=3){G.tricks.federgriff=1;gainXP(40,ch);ch.push(['Neuer Trick: '+TRICKS.federgriff[0],1])}return{n}},{rev:S.persist.revision});if(r.status!=='ok')return'Die Lektion konnte nicht gespeichert werden.';
   advMin(90);U.mc=null;save();fertig={trick:!!GA().tricks.federgriff,lektion:GA().prog.federgriff};return'Kein Klingeln. Mutter Ratte nickt: Lektion '+fertig.lektion+' von 3 geschafft.'+(ch.length?' '+ch.map(c=>c[0]).join(' · '):'')},
  onBack:()=>{closeModal();render();if(!fertig||q.owner!==S)return;const t=TRICKS.federgriff;dm({kind:'visit',say:`Lektion bei ${t[1]}: ${t[0]}.`,text:`Gassenschule in der Gosse: ${t[1]} bringt dem Helden „${t[0]}“ bei (Lektion ${fertig.lektion} von 3). Vom Spiel bestätigt: Der Held hat die Glöckchenpuppe mit eigener Hand geleert, ohne dass sie klingelte; keine Probe nötig. Erzähle kurz Mutter Rattes Reaktion.${fertig.trick?` Der Held MEISTERT heute den Trick „${t[0]}“ – ein stolzer Moment.`:''}`})}}))}
function tascheUeben(v){const n=Number(v);if(![1,2,3].includes(n)||!gosseL()||S.loc!=='gosse'||!GA().tricks.federgriff)return;tascheOeffne('Die Glöckchenpuppe',rules=>({p:rules.profil(taschePuppeId(n),n,{puppe:true}),opfer:'Die Puppe',spruch:'Mutter Ratte: '+TASCHE_RATTE[n-1],onNochmal:()=>tascheUeben(v),onErwischt:()=>'Es bimmelt. Mutter Ratte schnalzt mit der Zunge.',onFertig:g=>g.geholt.length+' Glöckchen, kein Ton. Mutter Ratte hängt sie wieder auf.',onBack:()=>modal(gaSchoolModal())}))}

/* Echter Griff: einmal am Tag, tagsüber im Gedränge. Was der Held herausholt, macht er bei Hehler Nix zu Kupfer. */
const tascheOffen=()=>{const m=S.min??420;return gosseL()&&Object.hasOwn(TASCHE_ORTE,S.loc)&&!S.combat&&!S.flags.gaTasche&&m>=480&&m<1200};
const tascheKnopf=()=>tascheOffen()?`<button class="opt" data-a="tascheWahl"><span><b>Taschendiebstahl ${TASCHE_ORTE[S.loc]}</b><br><span class="small mute">30 Minuten · deine Hand entscheidet · erwischt: Fahndung steigt</span></span></button>`:'';
function tascheWahlModal(){return`<h2>Wem greifst du in die Tasche?</h2><p class="small mute">Ein Versuch am Tag. ${esc(tascheKoennenText())}.</p><div class="opts">${[1,2,3].map(n=>`<button class="opt" data-a="tascheGriff" data-v="${n}"><span><b>${TASCHE_OPFER[n].n}</b><br><span class="small mute">${['leicht','wachsam','misstrauisch'][n-1]} · erwischt: Fahndung +${TASCHE_OPFER[n].f}</span></span></button>`).join('')}</div><button class="ghost" data-a="close">Lieber nicht</button>`}
function tascheGriff(v){const n=Number(v),O=TASCHE_OPFER[n];if(!O||!tascheOffen())return;const id='opfer:'+(S.persist?.run_id||'')+':'+S.day+':'+S.loc+':'+n;let schluss=null;
 // der Versuch ist mit dem ersten Griff verbraucht, damit Neuladen keinen zweiten schenkt
 const r0=tx('tasche-griff:'+S.day,{n,loc:S.loc},()=>{S.flags.gaTasche=1;return{n}},{rev:S.persist.revision});if(r0.status!=='ok'){toast('Heute nicht mehr.');return}save();
 tascheOeffne(O.n,(rules,q)=>({p:rules.profil(id,n),opfer:O.kurz,spruch:'Von hinten, im Gedränge. Niemand achtet auf dich.',
  onErwischt:()=>{const nein=schlossGesperrt(q);if(nein)return nein;const ch=[['Fahndung +'+O.f,0]],r=tx('tasche-ende:'+S.day,{aus:'erwischt'},()=>{S.wanted=clamp((S.wanted||0)+O.f,0,100);return{f:O.f}},{rev:S.persist.revision});if(r.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden.';advMin(30);S.log.push({who:'sys',text:O.kurz+' spürt deine Hand und schreit. Du lässt alles fallen und tauchst unter.',chips:ch});save();schluss='erwischt';return O.kurz+' schreit: „Dieb!“ Du lässt alles fallen und tauchst in der Menge unter. Fahndung +'+O.f+'.'},
  onFertig:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(!rules.echt(g,id,n,false))return'Dieser Griff zählt nicht.';const cu=rules.beute(g),was=g.geholt.map(i=>rules.DINGE[g.p.plaetze[i].ding][0]).join(', '),ch=[],r=tx('tasche-ende:'+S.day,{aus:'fertig',cu},()=>{H().cu+=cu;if(cu)gaRuf(1,ch);return{cu}},{rev:S.persist.revision});if(cu&&r.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden.';advMin(30);S.log.push({who:'sys',text:cu?`Taschendiebstahl gelungen: ${was}. Hehler Nix gibt dir dafür ${fm(cu)}.`:'Du ziehst die Hand leer zurück. Niemand hat etwas gemerkt.',chips:ch});save();schluss='fertig';return cu?`Unbemerkt. ${was} – bei Hehler Nix macht das ${fm(cu)}.`:'Leere Hände, aber niemand hat etwas gemerkt.'},
  onBack:()=>{closeModal();render()}}))}
/* Testfeld, nur für admin_dev: nichts wird gespeichert. */
function tascheTest(v){if(!devIsHero()||S.combat)return;const n=Number(v);if(![1,2,3].includes(n)){modal(`<h2>Taschendiebstahl · admin_dev</h2><p class="small mute">${esc(tascheKoennenText())}. Nichts wird gespeichert.</p><div class="row">${[1,2,3].map(i=>`<button class="ghost" data-a="tascheTest" data-v="${i}">${['leicht','wachsam','misstrauisch'][i-1]}</button>`).join('')}</div><button class="ghost" data-a="close">Schließen</button>`);return}
 const id='test:'+Math.floor(Math.random()*1e9);tascheOeffne(TASCHE_OPFER[n].n,rules=>({p:rules.profil(id,n),opfer:TASCHE_OPFER[n].kurz,onNochmal:()=>tascheTest(v),onErwischt:()=>'Erwischt. Nichts wurde gespeichert.',onFertig:g=>'Entkommen mit '+rules.beute(g)+' Kupfer. Nichts wurde gespeichert.',onBack:()=>tascheTest('')}))}
