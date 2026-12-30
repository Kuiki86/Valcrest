/* ============ Schattengang (Entscheidung 181) ============
 * Das Schleichspiel zur Lektion bei Krähe Lin. Regeln in data/schatten/schatten.mjs, Ansicht in data/schatten/schatten-ansicht.mjs.
 * Eine geschaffte Lektion zählt genau wie die gewürfelte: Zeit, Grenze (eine Lektion am Tag), Fortschritt und EP bleiben gleich. */
const SCHATTEN_LIN=['„Licht ist lauter als jeder Schritt. Bleib dort, wo keiner hinsieht.“','„Mach die Augen zu und hör hin. Der Schmied da drüben hilft dir, wenn du ihn lässt.“','„Oben liegt eine Frau mit Fieber. Das hier ist keine Übung mehr.“'];
const SCHATTEN_TON={herz:()=>TASCHE_TON.herz(),schritt_stroh:l=>noise(.05,.03+.02*l,900),schritt_stein:l=>noise(.045,.03+.03*l,1500),schritt_holz:l=>{noise(.05,.03+.025*l,420);if(l>2)tone(190,.09,'triangle',.03,0,.7)},schritt_schutt:l=>noise(.09,.04+.025*l,2300),hammer:()=>{noise(.06,.13,2600);tone(660,.16,'triangle',.05,0,.8)},stein:()=>{noise(.05,.25,1900);noise(.04,.16,2400)},stutzt:()=>tone(330,.16,'triangle',.07,0,1.25),entdeckt:()=>{tone(220,.3,'square',.07,0,1.5);noise(.12,.2,500)},fertig:()=>[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.09,i*.07)),verloren:()=>tone(220,.4,'triangle',.08,0,.6)};
const schattenOffen=()=>gosseL()&&S.loc==='gosse'&&!S.combat&&!S.flags.gaSchule&&!GA().tricks.schatten;
const schattenStufe=()=>Math.max(1,Math.min(3,(GA().prog.schatten||0)+1)),schattenId=n=>'schatten:'+(S.persist?.run_id||'')+':'+n;
function schattenSchule(){if(!gosseL()||S.loc!=='gosse')return'';const roem=['I','II','III'];
 if(GA().tricks.schatten)return`<h3>Krähe Lins Räume</h3><p class="small mute">Zum Üben, ohne Belohnung.</p><div class="row">${roem.map((r,i)=>`<button class="ghost" data-a="schattenUeben" data-v="${i+1}">Raum ${r}</button>`).join('')}</div>`;
 return schattenOffen()?`<h3>Krähe Lins Räume</h3><div class="opts"><button class="opt" data-a="schattenLektion"><span><b>Raum ${roem[schattenStufe()-1]} durchschleichen</b><br><span class="small mute">Lektion „Schattengang“ mit Geschick statt Würfeln · kommst du durch, zählt sie als Lektion</span></span></button></div>`:''}
let schattenSpiel=null;
async function schattenOeffne(stufe,id,mache){
 if(U.busy||S.combat)return;const owner=S,slot=U.slot||1;schattenSpiel?.dispose();schattenSpiel=null;
 modal('<h2>Schattengang</h2><div data-schatten><p>Wird geladen …</p></div><button data-a="close">Schließen</button>');
 const root=$('#mbox').querySelector('[data-schatten]'),da=()=>owner===S&&slot===(U.slot||1)&&root.isConnected&&$('#modal').classList.contains('on');
 try{const [rules,view]=await Promise.all(['schatten.mjs','schatten-ansicht.mjs'].map(n=>import(new URL('data/schatten/'+n,document.baseURI).href)));if(!da())return;
  schattenSpiel=view.mountSchatten(root,{id,stufe,held:rolleFigur().bild,waechter:['arch_wache_m','arch_wache_w','arch_wache_m_2'].map(imgUrl).filter(Boolean),spruch:'Krähe Lin: '+SCHATTEN_LIN[stufe-1],base:new URL('assets/',document.baseURI).href,ton:(n,l)=>{try{SCHATTEN_TON[n]?.(l)}catch(e){}},aktiv:da,...mache(rules,{owner,slot,da})});
 }catch(e){if(root.isConnected)root.innerHTML='<p>Der Raum ist derzeit nicht verfügbar.</p><button data-a="close">Schließen</button>'}
}
/* Echtes Wissen, je Raum eines. */
const SCHATTEN_WISSEN=[{t:'Nachtsehen',x:'Das Auge braucht etwa eine halbe Stunde, bis es sich ganz an die Dunkelheit gewöhnt hat. Ein kurzer Blick in helles Licht macht das wieder zunichte.'},{t:'Lärm überdeckt Lärm',x:'Ein lautes Geräusch verdeckt gleichzeitig ein leiseres. Fachleute nennen das Verdeckung oder Maskierung.'},{t:'Schall und Abstand',x:'Im Freien wird Schall mit jeder Verdopplung des Abstands um etwa 6 Dezibel leiser.'}];
function schattenLektion(){if(!schattenOffen())return;const n=schattenStufe(),id=schattenId(n);let fertig=null;
 schattenOeffne(n,id,(rules,q)=>({zweiterWeg:{name:'Lieber würfeln',los:()=>{if(schattenOffen())gaAct('lekt:schatten')}},
  onFertig:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(!schattenOffen()||schattenStufe()!==n||!rules.echt(g,id,n))return'Diese Lektion zählt nicht mehr.';
   const ch=[],W=SCHATTEN_WISSEN[n-1],r=tx('schatten-lektion:'+S.day+':'+n,{n},()=>{const G=GA();S.flags.gaSchule=1;G.prog.schatten=(G.prog.schatten||0)+1;if(!(S.wissen||[]).some(w=>w.t===W.t)){S.wissen=[...(S.wissen||[]),{t:W.t,x:W.x,d:S.day}].slice(-60);ch.push(['Wissen: '+W.t,1])}if(G.prog.schatten>=3){G.tricks.schatten=1;gainXP(40,ch);ch.push(['Neuer Trick: '+TRICKS.schatten[0],1])}return{n}},{rev:S.persist.revision});
   if(r.status!=='ok')return'Die Lektion konnte nicht gespeichert werden.';
   advMin(90);U.mc=null;save();fertig={trick:!!GA().tricks.schatten,lektion:GA().prog.schatten,sauber:!g.entdeckt};return(g.entdeckt?'Geschafft, wenn auch nicht ungesehen. ':'Niemand hat dich bemerkt. ')+'Lektion '+fertig.lektion+' von 3. '+ch.map(c=>c[0]).join(' · ')},
  /* Die Lektion selbst hat den Stand verändert; dafür braucht es keinen Hinweis auf eine veränderte Szene. */
  onBack:()=>{const f=U.ret.at(-1);if(fertig&&f&&q.owner===S)f.rev=S.persist.revision;closeModal();render();if(!fertig||q.owner!==S)return;const t=TRICKS.schatten;
   dm({kind:'visit',say:`Lektion bei ${t[1]}: ${t[0]}.`,text:`Gassenschule in der Gosse: ${t[1]} bringt dem Helden „${t[0]}“ bei (Lektion ${fertig.lektion} von 3). Vom Spiel bestätigt: Der Held ist mit eigener Hand an den Wachen vorbeigeschlichen${fertig.sauber?', ohne dass ihn jemand bemerkt hat':', wurde dabei aber kurz entdeckt'}; keine Probe nötig. Niemand wurde verletzt.${n===3?' Im letzten Raum hat er einer Frau mit Fieber ihre Medizin gebracht.':''} Erzähle kurz, wie Krähe Lin darauf reagiert.${fertig.trick?` Der Held MEISTERT heute den Trick „${t[0]}“ – ein stolzer Moment.`:''}`})}}))}
function schattenUeben(v){const n=Number(v);if(![1,2,3].includes(n)||!gosseL()||S.loc!=='gosse'||!GA().tricks.schatten)return;schattenOeffne(n,'uebung:'+Math.floor(Math.random()*1e9),()=>({onFertig:g=>(g.entdeckt?'Geschafft, einmal knapp.':'Ungesehen und ungehört.')+' Nach '+Math.round(g.t)+' Sekunden warst du durch.',onBack:()=>modal(gaSchoolModal())}))}
/* Testfeld, nur für admin_dev: nichts wird gespeichert. */
function schattenTest(v){if(!devIsHero()||S.combat)return;const n=Number(v);if(![1,2,3].includes(n)){modal(`<h2>Schattengang · admin_dev</h2><p class="small mute">Nichts wird gespeichert.</p><div class="row">${[1,2,3].map(i=>`<button class="ghost" data-a="schattenTest" data-v="${i}">Raum ${['I','II','III'][i-1]}</button>`).join('')}</div><button class="ghost" data-a="close">Schließen</button>`);return}
 schattenOeffne(n,'test:'+Math.floor(Math.random()*1e9),()=>({onFertig:g=>'Durch nach '+Math.round(g.t)+' Sekunden, '+g.entdeckt+'-mal entdeckt. Nichts wurde gespeichert.',onBack:()=>schattenTest('')}))}
