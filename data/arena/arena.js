/* Die Arena am Hafen (Entscheidung 209): drei Ränge mit je drei Kämpfen, danach der Titelkampf um das Echo Kriegstitan. Hier stehen Gegner, Einsatz und Worte;
   den Kampf führt data/app/08y-arena.js. Jede Runde ist schwerer als die vorige, und zwischen zwei Runden darf beliebig viel Zeit liegen. */
(function(root){'use strict';
const F=Object.freeze,ECHO='kriegstitan';
const RAENGE=F([F({n:'Sand',stufe:1,einsatz:100}),F({n:'Eisen',stufe:5,einsatz:250}),F({n:'Löwe',stufe:10,einsatz:500}),F({n:'Titel',stufe:15,einsatz:1000})]);
/* f: Anteil der LP. s: Schaden mehr oder weniger je Stufe des Helden. bestie: Tier ohne Waffen. elite, boss: Art des Gegners. */
const g=(n,f=1,o={})=>F({n,f,...o}),k=(n,l,t)=>F({n,l:F(l),t});
const KAEMPFE=F([
 k('Der Raufbold vom Kai',[g('Schläger',.8)],'Ein Hafenarbeiter mit Fäusten wie Poller. Er winkt schon ins Publikum.'),
 k('Zwei Wölfe',[g('Arenawolf',.45,{bestie:1,s:-.1}),g('Arenawolf',.45,{bestie:1,s:-.1})],'Ein Gitter geht hoch. Zuerst siehst du nur Augen, dann zwei Wölfe.'),
 k('Der Speer',[g('Speerkämpfer',1.6)],'Sie nennen ihn nur den Speer. Er hält Abstand, und er hat Geduld.'),
 k('Die flinke Klinge',[g('Duellant',2.2)],'Ein Fechter verbeugt sich vor den Rängen und dann, sehr viel knapper, vor dir.'),
 k('Der Bär',[g('Arenabär',1.1,{elite:1,bestie:1,s:-.15})],'Die Ketten rasseln. Was aus dem Tor kommt, füllt das Tor.'),
 k('Schwert und Bolzen',[g('Söldner',1.3),g('Armbrustschütze',1)],'Einer kommt auf dich zu. Der andere bleibt stehen und spannt in aller Ruhe.'),
 k('Der Rote',[g('Berserker',2.1)],'Er hat sich das Gesicht rot gemalt. Die Leute hoffen, dass es Farbe ist.'),
 k('Das Netz',[g('Riesenspinne',.9,{elite:1,bestie:1,s:-.15}),g('Arenaspinne',.5,{bestie:1,s:-.25}),g('Arenaspinne',.5,{bestie:1,s:-.25})],'Über dem Sand hängen Fäden. Einer davon bewegt sich.'),
 k('Drei gegen einen',[g('Ritter',1),g('Speerkämpfer',.6),g('Bogenschütze',.5)],'Schild, Speer und Bogen. Die drei haben schon oft zusammen gestanden.'),
 k('Der Titan der Arena',[g('Titan der Arena',1.3,{boss:1,s:.15})],'Er trägt einen Zweihänder, wie andere ein Messer tragen: in einer Hand. In der anderen hält er den Schild.')]);
const N=KAEMPFE.length,TITEL=N-1;
const rangVon=i=>Math.min(RAENGE.length-1,Math.floor(i/3));
/** What a save may hold: how many fights are won, and the day of the last defeat. */
const stand=s=>({n:Number.isInteger(s?.n)&&s.n>=0&&s.n<=N?s.n:0,tag:Number.isInteger(s?.tag)?s.tag:null});
const fertig=s=>stand(s).n>=N;
/** Why the next fight is closed: 'fertig', 'stufe', 'heute' or 'geld'; null means the gate is open. */
function sperre(s,{stufe,tag,geld}){const x=stand(s);if(x.n>=N)return'fertig';const r=RAENGE[rangVon(x.n)];return stufe<r.stufe?'stufe':x.tag===tag?'heute':geld<r.einsatz?'geld':null}
/** After the fight. The stake is paid beforehand: a win returns it twice, a defeat keeps it. */
function ausgang(s,sieg,tag){const x=stand(s);if(x.n>=N)return null;const r=RAENGE[rangVon(x.n)];return sieg?{s:{n:x.n+1,tag:x.tag},geld:r.einsatz*2,ep:15+15*x.n,rang:(x.n+1)%3===0||x.n===TITEL?r.n:null,titel:x.n===TITEL}:{s:{n:x.n,tag},geld:0,ep:5,rang:null,titel:false}}
const T=F({n:'Arena am Hafen',
 regel:'Drei Ränge mit je drei Kämpfen, danach der Titelkampf. Du trittst allein an. Die Kämpfe müssen nicht nacheinander stattfinden. Gewinnst du, bekommst du deinen Einsatz doppelt zurück. Verlierst du, ist er weg, und du kannst es am nächsten Tag wieder versuchen. Getötet wird hier niemand.',
 preis:'Wer den Titelkampf gewinnt, bekommt das Echo „Kriegstitan“. Ab Stärke 18 führt er Zweihand-Nahkampfwaffen in einer Hand und kann dazu einen Schild tragen.',
 sperre:F({stufe:n=>`Der Arenameister mustert dich. „Komm wieder, wenn du Stufe ${n} erreicht hast.“`,heute:()=>'Für heute hast du genug Sand gefressen. Morgen wieder.',geld:p=>`Für den Einsatz brauchst du ${p}.`}),
 los:'Das Tor geht hoch. Der Sand ist warm, und die Ränge toben.',
 sieg:n=>`Der Arenameister hebt deinen Arm. „${n}“ ist gewonnen.`,
 niederlage:n=>`Du liegst im Sand, und jemand zieht dich an den Stiefeln hinaus. „${n}“ ging verloren.`,
 rang:n=>`Der Rang ${n} liegt hinter dir.`,
 champion:'Der Titan sieht auf den Sand und dann auf dich. Er lacht, dreht seinen Zweihänder um und reicht ihn dir mit dem Griff voran, nur für einen Augenblick. Dann rufen die Ränge einen Namen, und es ist deiner.'});
const api={ECHO,RAENGE,KAEMPFE,N,TITEL,T,rangVon,stand,fertig,sperre,ausgang};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestArenaKampf=api;
})(typeof globalThis!=='undefined'?globalThis:this);
