'use strict';
const journeys=[
 {title:'Der Hebel des Titanen',voice:'Jorin, Glockengießer',story:'„Der Riese schläft noch. Wir müssen den Riegel seiner Pforte ins Lot bringen, ohne ihn zu wecken.“',goal:'Versetze das rechte Gewicht. Je weiter außen ein Stein hängt, desto stärker dreht er den Balken. Beide Seiten sollen gleich ziehen.',hint:'„Zähle für jeden Stein die Kerben bis zum Drehpunkt. Zwei Steine an der zweiten Kerbe ziehen so stark wie einer an der vierten.“'},
 {title:'Der Spiegel des Lichts',voice:'Mira, Hüterin des Archivs',story:'„Die Sterne im Gewölbe sind erloschen. Leite den goldenen Lichtfaden in den hohlen Stern.“',goal:'Drehe den Spiegel. Der Lichtfaden kommt von links. Die gestrichelte Linie steht senkrecht zum türkisfarbenen Spiegel und teilt den Winkel zwischen beiden Lichtwegen genau in der Mitte.',hint:'„Dreh die gestrichelte Linie so, dass sie genau zwischen der Quelle und dem Stern liegt. Beobachte, wie weit der Lichtfaden bei einer Drehung wandert.“'},
 {title:'Der verborgene Ätherfluss',voice:'Mira, Hüterin des Archivs',story:'„Der Fuchs hat eine Messrune mit Tinte übermalt. Zwei andere Runen sind noch lesbar. Reicht das, um die verborgene zu ersetzen?“',goal:'Lies Zulauf und Laternenzweig ab. Jeder helle Punkt zählt als ein Funke. Alle Funken eines Taktes teilen sich am Knoten auf die beiden Wege auf. Wie viele erreichen das Archiv?',hint:'„Zieh die Funken der Laterne vom ganzen Strom ab. Jeder Funke nimmt genau einen Weg.“'}
];
let stage=0,setting=1,seen=0;
function startTrial(k){
 stage=k;setting=1;seen=0;won=false;$('#legend').hidden=true;html('#message','');
 const actions=index===5?[1,2,3,4].map(n=>['Kerbe '+n,n]):index===6?[['↶ Links',-1],['Rechts ↷',1]]:[['Zulauf lesen',1],['Laterne lesen',2]];
 html('#controls','<div class="row trial">'+actions.map(([name,v])=>'<button data-step="'+v+'" onclick="attempt('+v+')">'+name+'</button>').join('')+'</div>'+
 (index===7?'<div id="guess" hidden><p>Funken je Takt im Archiv</p><div class="row trial">'+[1,2,3,4,5,6].map(n=>'<button data-price="'+n+'" onclick="trialDraw('+n+')">'+n+'</button>').join('')+'</div></div>':'')+'<button id="restart" onclick="startTrial(stage)">Versuch zurücksetzen</button>');
 trialDraw();
}
function attempt(v){
 if(won)return;
 if(index===5)setting=v;
 if(index===6)setting=Math.min(5,Math.max(1,setting+v));
 if(index===7)seen|=v;
 trialDraw();
}
function trialDraw(guess){
 if(won)return;
 let svg='',guide='',prompt='',book='',link='',win=false;
 const line=(x,y,X,Y,color='#d5b370',w=3,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+(d||'none')+'"/>';
 const txt=(x,y,t)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="16" fill="#ffdfa1">'+t+'</text>';
 const group=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>';
 const jewel='<path d="M0 -9L8 0L0 9L-8 0Z" fill="#41cdd0" stroke="#dcffff"/>';
 const buttons=[...document.querySelectorAll('[data-step]')];
 if(index===5){
  const v=weigh(stage,setting);win=v.win;
  const y=k=>83+v.sign*k*7;
  svg='<path d="M180 83L161 172H199Z" fill="#aa7138" stroke="#ffeeae"/>'+line(24,83,336,83,'#8e928e',1,'4 4')+line(36,y(-4),324,y(4),'#f4cd83',6);
  for(const sign of [-1,1])for(let i=1;i<=4;i++){
   const k=i*sign,x=180+36*k;
   svg+=line(x,y(k)-5,x,y(k)+5,'#193d4a')+txt(x,y(k)-16,i);
  }
  for(const [k,n] of [[-v.arm,v.left],[setting,v.right]]){
   const x=180+36*k;svg+=line(x,y(k)+5,x,y(k)+22)+line(x-26,y(k)+44,x+26,y(k)+44,'#ffd978',4);
   for(let j=0;j<n;j++)svg+=group(x+(j-(n-1)/2)*17,y(k)+34,jewel);
  }
  guide='Links '+v.left+' Steine an Kerbe '+v.arm+' · rechts '+v.right+(v.right===1?' Stein':' Steine')+' an Kerbe '+setting;
  prompt=win?'Der Riegel gleitet lautlos zur Seite.':v.sign<0?'Links sinkt der Balken. Hänge das rechte Gewicht weiter nach außen.':'Rechts sinkt der Balken. Rücke das rechte Gewicht zur Mitte.';
  book='MEC-002 · Gleiche Steine, gleichmäßige Abstände und ein mittig gelagerter, ausbalancierter Balken. Vergleiche die Drehmomente bei waagerechtem Balken in gleichen Einheiten. Links '+v.left+' × '+v.arm+' = '+v.a+', rechts '+v.right+' × '+setting+' = '+v.b+'. Die Neigung zeigt nur die Richtung.';
  link='mechanik/einfache-maschinen/grundwissen/hebel';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===setting)));
 }else if(index===6){
  const {out,n,target,win:hit}=mirror(stage,setting);win=hit;
  const X=d=>180+91*d.x,Y=d=>111+91*d.y;
  svg=line(20,111,180,111,'#ffce68',4)+txt(56,138,'Quelle')+line(180-70*n.x,111-70*n.y,180+76*n.x,111+76*n.y,'#bbceff',2,'5 6')+
  line(180-61*n.y,111+61*n.x,180+61*n.y,111-61*n.x,'#6ce0eb',8)+line(180,111,X(out),Y(out),'#ffce68',4)+
  group(X(target),Y(target),'<path d="M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z" fill="'+(hit?'#fff5b0':'#112537')+'" stroke="#ffe0a2" stroke-width="2"/>');
  guide='Spiegelstellung '+setting+' von 5 · Stern '+['oben','rechts oben','links oben'][stage];
  prompt=hit?'Der Stern erwacht. Beide Winkel zum Lot sind gleich groß.':out.x<target.x?'Das Licht endet links vom Stern. Drehe nach rechts.':'Das Licht endet rechts vom Stern. Drehe nach links.';
  buttons[0].disabled=setting===1;buttons[1].disabled=setting===5;
  book='OPT-001 · Die gestrichelte Linie ist das Lot. Einfalls- und Reflexionswinkel betragen jeweils '+setting*15+'°. Bei festem Einfall dreht sich der ausgehende Strahl um den doppelten Drehwinkel des ebenen Spiegels.';
  link='optik/lichtreflexion/grundwissen/reflexionsgesetz';
 }else{
  const v=nodeRead(stage);win=seen===3&&guess===v.other;
  svg=line(25,92,155,92)+line(155,92,240,40)+line(155,92,240,144)+group(155,92,jewel)+txt(70,70,'Zulauf')+txt(70,116,seen&1?v.all:'?')+txt(279,31,'Laterne')+txt(280,57,seen&2?v.lamp:'?')+txt(279,135,'Archiv')+txt(279,162,win?v.other:'?');
  for(const [x,y,a,count] of [[35,92,0,seen&1?v.all:0],[164,86,-31,seen&2?v.lamp:0],[164,98,31,win?v.other:0]]){
   for(let j=0;j<count;j++)svg+=group(x+9*j*Math.cos(a*Math.PI/180),y+9*j*Math.sin(a*Math.PI/180),'<circle r="3.5" stroke="#1b2c39" fill="#abffff"/>');
  }
  guide='Zulauf '+(seen&1?v.all:'?')+' · Laterne '+(seen&2?v.lamp:'?')+' · Archiv '+(win?v.other:'?');
  prompt=win?v.all+' Funken teilen sich in '+v.lamp+' und '+v.other+'. Keine Spur fehlt.':seen!==3?'Lies beide unversehrten Runen.':guess?v.lamp+' + '+guess+' = '+(v.lamp+guess)+'. Das ist '+(guess<v.other?'weniger':'mehr')+' als der Zulauf.':'Was bleibt, wenn die Laterne ihren Anteil erhält?';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!(seen&(1<<i)))));
  $('#guess').hidden=seen!==3||win;
  book='ELE-004 · Stationärer Gleichstrom. Vier Funken je Takt stehen für 1 A. Am Knoten gilt I gesamt = I Laterne + I Archiv. '+(win?v.all/4+' A = '+v.lamp/4+' A + '+v.other/4+' A.':'');
  link='elektrizitaetslehre/komplexere-schaltkreise/grundwissen/kirchhoffsche-gesetze';
 }
 html('#sigil','<svg viewBox="0 0 360 188" role="img" aria-label="'+guide+'">'+svg+'</svg>');
 put('#caption','Prüfung '+(stage+1)+' von 3'+(win?' · Gelöst':''));
 put('#guide',guide);put('#prompt',prompt);
 html('#notes','<p>'+book+'</p><a href="https://www.leifiphysik.de/'+link+'">LEIFIphysik · Fachquelle</a>');
 if(win){
  won=true;tone(659);buttons.forEach(b=>b.disabled=true);
  if(stage===2){solved.add(index);navigation();}
  html('#message','<button class="action" id="advance" onclick="'+(stage<2?'startTrial(stage+1)':'openChapter('+(index+1)%8+')')+'">'+(stage<2?'Nächste Prüfung':'Weiter im Arkanum')+' ›</button>');
  $('#advance').focus({preventScroll:true});
 }
}
