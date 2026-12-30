/* ============ Über die Dächer (Entscheidung 182) ============
 * Das Geschicklichkeitsspiel zur Lektion „Dachläufer“ bei Krähe Lin. Regeln in data/daecher/daecher.mjs, Ansicht in data/daecher/daecher-ansicht.mjs.
 * Eine geschaffte Lektion zählt genau wie die gewürfelte: Zeit, Grenze (eine Lektion am Tag), Fortschritt und EP bleiben gleich. */
const DACH_LIN=['„Holz redet mit dir, bevor es bricht. Du musst nur hinsehen.“','„Wer groß steht, fällt groß. Kommt der Wind, dann mach dich klein.“','„Von hier bis zum Hafen, und kein Fuß auf die Straße. Ich warte drüben.“'];
const DACH_TON={herz:()=>TASCHE_TON.herz(),schritt:()=>{noise(.05,.07,480);tone(170,.07,'triangle',.025,0,.8)},leine:()=>tone(150,.12,'triangle',.03,0,1.3),tippen:()=>tone(520,.05,'triangle',.05),sprung:()=>noise(.18,.09,900),rolle:()=>{noise(.1,.1,500);tone(440,.12,'triangle',.06,.05,1.4)},daneben:()=>tone(240,.1,'triangle',.05),landen:()=>noise(.08,.12,380),sturz:()=>{tone(400,.45,'triangle',.08,0,.4);noise(.12,.16,500)},bruch:()=>{noise(.09,.32,1500);noise(.16,.2,520);tone(130,.3,'square',.05,0,.5)},wind:()=>noise(1,.1,700),fertig:()=>[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.09,i*.07)),verloren:()=>tone(220,.4,'triangle',.08,0,.6)};
const dachOffen=()=>gosseL()&&S.loc==='gosse'&&!S.combat&&!S.flags.gaSchule&&!GA().tricks.dachlauf;
const dachStufe=()=>Math.max(1,Math.min(3,(GA().prog.dachlauf||0)+1)),dachId=n=>'dach:'+(S.persist?.run_id||'')+':'+n+':'+S.day;
function dachSchule(){if(!gosseL()||S.loc!=='gosse')return'';const roem=['I','II','III'];
 if(GA().tricks.dachlauf)return`<h3>Krähe Lins Dächer</h3><p class="small mute">Zum Üben, ohne Belohnung.</p><div class="row">${roem.map((r,i)=>`<button class="ghost" data-a="dachUeben" data-v="${i+1}">Strecke ${r}</button>`).join('')}</div>`;
 return dachOffen()?`<h3>Krähe Lins Dächer</h3><div class="opts"><button class="opt" data-a="dachLektion"><span><b>Strecke ${roem[dachStufe()-1]} laufen</b><br><span class="small mute">Lektion „Dachläufer“ mit Geschick statt Würfeln · kommst du drüben an, zählt sie als Lektion</span></span></button></div>`:''}
let dachSpiel=null;
async function dachOeffne(stufe,id,mache){
 if(U.busy||S.combat)return;const owner=S,slot=U.slot||1;dachSpiel?.dispose();dachSpiel=null;
 modal('<h2>Über die Dächer</h2><div data-daecher><p>Wird geladen …</p></div><button data-a="close">Schließen</button>');
 const root=$('#mbox').querySelector('[data-daecher]'),da=()=>owner===S&&slot===(U.slot||1)&&root.isConnected&&$('#modal').classList.contains('on');
 try{const [rules,view]=await Promise.all(['daecher.mjs','daecher-ansicht.mjs'].map(n=>import(new URL('data/daecher/'+n,document.baseURI).href)));if(!da())return;
  dachSpiel=view.mountDaecher(root,{id,stufe,held:rolleFigur(),spruch:'Krähe Lin: '+DACH_LIN[stufe-1],base:new URL('assets/',document.baseURI).href,ton:n=>{try{DACH_TON[n]?.()}catch(e){}},aktiv:da,...mache(rules,{owner,slot,da})});
 }catch(e){if(root.isConnected)root.innerHTML='<p>Die Strecke ist derzeit nicht verfügbar.</p><button data-a="close">Schließen</button>'}
}
/* Echtes Wissen, je Strecke eines. */
const DACH_WISSEN=[{t:'Holz lesen',x:'Trockenes Holz reißt oft längs der Faser, das schwächt einen Balken meist nur wenig. Gefährlich sind Risse quer zur Faser, weiche Stellen durch Fäulnis und Balken, die sich durchbiegen.'},{t:'Tiefer Schwerpunkt',x:'Man kippt, sobald der Schwerpunkt nicht mehr über der Standfläche liegt. Wer in die Knie geht, senkt ihn und verliert das Gleichgewicht nicht so leicht.'},{t:'Abrollen',x:'Wer sich nach einem Sprung abrollt, bremst über einen längeren Weg und eine längere Zeit. Dadurch wird die Kraft auf den Körper kleiner.'}];
function dachLektion(){if(!dachOffen())return;const n=dachStufe(),id=dachId(n);let fertig=null;
 dachOeffne(n,id,(rules,q)=>({zweiterWeg:{name:'Lieber würfeln',los:()=>{if(dachOffen())gaAct('lekt:dachlauf')}},
  onFertig:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(!dachOffen()||dachStufe()!==n||!rules.echt(g,id,n))return'Diese Lektion zählt nicht mehr.';
   const ch=[],W=DACH_WISSEN[n-1],r=tx('dach-lektion:'+S.day+':'+n,{n},()=>{const G=GA();S.flags.gaSchule=1;G.prog.dachlauf=(G.prog.dachlauf||0)+1;if(!(S.wissen||[]).some(w=>w.t===W.t)){S.wissen=[...(S.wissen||[]),{t:W.t,x:W.x,d:S.day}].slice(-60);ch.push(['Wissen: '+W.t,1])}if(G.prog.dachlauf>=3){G.tricks.dachlauf=1;gainXP(40,ch);ch.push(['Neuer Trick: '+TRICKS.dachlauf[0],1])}return{n}},{rev:S.persist.revision});
   if(r.status!=='ok')return'Die Lektion konnte nicht gespeichert werden.';
   advMin(90);U.mc=null;save();fertig={trick:!!GA().tricks.dachlauf,lektion:GA().prog.dachlauf,sauber:!g.stuerze};return(g.stuerze?'Drüben, mit klopfendem Herzen. ':'Ohne einen Fehltritt. ')+'Lektion '+fertig.lektion+' von 3. '+ch.map(c=>c[0]).join(' · ')},
  /* Die Lektion selbst hat den Stand verändert; dafür braucht es keinen Hinweis auf eine veränderte Szene. */
  onBack:()=>{const f=U.ret.at(-1);if(fertig&&f&&q.owner===S)f.rev=S.persist.revision;closeModal();render();if(!fertig||q.owner!==S)return;const t=TRICKS.dachlauf;
   dm({kind:'visit',say:`Lektion bei ${t[1]}: ${t[0]}.`,text:`Gassenschule in der Gosse: ${t[1]} bringt dem Helden „${t[0]}“ bei (Lektion ${fertig.lektion} von 3). Vom Spiel bestätigt: Der Held ist mit eigener Hand über die Dächer gelaufen${fertig.sauber?', ohne einmal zu stürzen':'; eine Wäscheleine hat ihn unterwegs aufgefangen'}; keine Probe nötig. Niemand wurde verletzt.${n===3?' Die letzte Strecke führte bis zum Hafen, ohne einen Fuß auf die Straße zu setzen.':''} Erzähle kurz, wie Krähe Lin darauf reagiert.${fertig.trick?` Der Held MEISTERT heute den Trick „${t[0]}“ – ein stolzer Moment.`:''}`})}}))}
function dachUeben(v){const n=Number(v);if(![1,2,3].includes(n)||!gosseL()||S.loc!=='gosse'||!GA().tricks.dachlauf)return;dachOeffne(n,'uebung:'+Math.floor(Math.random()*1e9),()=>({onFertig:g=>(g.stuerze?'Drüben, einmal knapp.':'Ohne einen Fehltritt.')+' Du warst '+Math.round(g.t)+' Sekunden unterwegs.',onBack:()=>modal(gaSchoolModal())}))}
/* Testfeld, nur für admin_dev: nichts wird gespeichert. */
function dachTest(v){if(!devIsHero()||S.combat)return;const n=Number(v);if(![1,2,3].includes(n)){modal(`<h2>Über die Dächer · admin_dev</h2><p class="small mute">Nichts wird gespeichert.</p><div class="row">${[1,2,3].map(i=>`<button class="ghost" data-a="dachTest" data-v="${i}">Strecke ${['I','II','III'][i-1]}</button>`).join('')}</div><button class="ghost" data-a="close">Schließen</button>`);return}
 dachOeffne(n,'test:'+Math.floor(Math.random()*1e9),()=>({onFertig:g=>'Drüben nach '+Math.round(g.t)+' Sekunden, '+g.stuerze+' Fehltritte. Nichts wurde gespeichert.',onBack:()=>dachTest('')}))}
