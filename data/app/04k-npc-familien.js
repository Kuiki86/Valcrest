/* ============ NPC Encounter 2.0: die 30 Familien der Normalgegner (Gruppen A bis E) ============
 * Werte, Gewichte und Chancen stammen wörtlich aus integration/npc-encounter/group-a|b|c; tests/npc-familien.cjs vergleicht beide.
 * st: STR GES KON INT WEI CHA · hp/mana auf Stufe 1 · mv Felder · min Mindeststufe · r Rüstung [Gegenstand, Gewicht] · sch Schild in %
 * kram [Gegenstand, Chance in %, Menge] · res Zweitwaffe [Gegenstand, Gewicht] · flucht/weich/krit in % bzw. W20 · orte, an denen sie gern auftauchen
 * v Varianten: k Kennung, n Name, w Waffen [Gegenstand, Gewicht, Nebenhand], a Fähigkeiten in der Reihenfolge, in der sie versucht werden */
const NPC_FAM={
'NPC-001':{n:'Schläger',rx:/schläger|raufbold|schlägerin/i,st:[14,10,12,8,8,8],hp:12,mana:0,mv:2,min:1,r:[[null,100]],sch:0,kram:[['flasche',5]],flucht:25,streu:1,orte:['gosse','hafen'],v:[
 {k:'FAUST',n:'Faustschläger',w:[[null,35]],a:['wuchtschlag','schubser','sandwurf','einschuechtern']},
 {k:'KNUEPPEL',n:'Knüppelschläger',w:[['holzknueppel',30]],a:['wuchtschlag','schubser','sandwurf']},
 {k:'DOLCH',n:'Gassenstecher',w:[['dolch',20]],a:['sandwurf','schubser','wuchtschlag']},
 {k:'IMPRO',n:'Improvisationskämpfer',w:[['improvisierte_waffe',15]],a:['umgebung','schubser','einschuechtern']}]},
'NPC-002':{n:'Bandit',rx:/bandit|wegelager|räuber|halsabschneider|strauchdieb/i,st:[12,14,12,10,10,10],hp:14,mana:0,mv:2,min:1,r:[['lederwams',100]],sch:20,kram:[],flucht:30,orte:['gosse','hafen','hain'],v:[
 {k:'KLINGE',n:'Wegelagerer',w:[['kurzschwert',35],['dolch',25]],a:['finte','beinschnitt','gezielter_hieb','rueckzug']},
 {k:'WUCHT',n:'Straßenräuber',w:[['streitaxt',20],['streitkolben',10]],a:['gezielter_hieb','schmutziger_trick','beinschnitt']},
 {k:'SPEER',n:'Banditenspeer',w:[['speer',5]],a:['gezielter_hieb','beinschnitt','rueckzug']},
 {k:'BOGEN',n:'Banditenschütze',w:[['kurzbogen',5]],a:['rueckzug']}]},
'NPC-003':{n:'Dieb',rx:/\bdieb|diebin\b|taschendieb|beutelschneider|langfinger|einbrecher/i,st:[8,16,10,12,12,12],hp:10,mana:0,mv:3,min:1,r:[[null,70],['lederwams',30]],sch:0,kram:[['rauchbombe',10],['dietrich',25]],flucht:40,weich:10,orte:['gosse','gildenring','hafen'],v:[
 {k:'DOLCH',n:'Taschendieb',w:[['dolch',60]],a:['taschendiebstahl','rauchbombe','sandwurf','hinterhaeltiger_stich','gewandter_rueckzug']},
 {k:'KURZ',n:'Gassenläufer',w:[['dolch',20]],a:['rauchbombe','hinterhaeltiger_stich','sandwurf','gewandter_rueckzug']},
 {k:'WURF',n:'Messerwerfer',w:[['wurfmesser',10]],a:['rauchbombe','gewandter_rueckzug','taschendiebstahl']},
 {k:'UNBEWAFFNET',n:'Straßendieb',w:[[null,10]],a:['taschendiebstahl','rauchbombe','sandwurf','gewandter_rueckzug']}]},
'NPC-004':{n:'Stadtwache',rx:/stadtwach|torwach|wachmann|wachsoldat|stadtgard|gardist|büttel|patrouille/i,st:[14,12,14,10,12,12],hp:16,mana:0,mv:2,min:1,r:[['lederwams',50],['kettenhemd',40],['plattenpanzer',10]],sch:60,kram:[],flucht:15,orte:['steinbezirk','gildenring','kronhuegel'],v:[
 {k:'STREIFE',n:'Stadtstreife',w:[['kurzschwert',30],['streitkolben',10]],a:['wachruf','festhaltegriff','entwaffnen','schildstoss']},
 {k:'TOR',n:'Torwache',w:[['speer',40],['hellebarde',15]],a:['abwehrstoss','wachruf','festhaltegriff','waffenparade']},
 {k:'SCHUETZE',n:'Wachschütze',w:[['armbrust',5]],a:['wachruf']}]},
'NPC-005':{n:'Söldner',rx:/söldner|waffenknecht|kriegsknecht|schwertknecht/i,st:[14,14,14,10,12,10],hp:18,mana:0,mv:2,min:1,r:[['lederwams',30],['kettenhemd',50],['plattenpanzer',20]],sch:40,kram:[['heiltrank',15]],spezial:[100,1,3],flucht:20,orte:['gildenring','hafen','kronhuegel'],v:[
 {k:'KLINGE',n:'Vertragsklinge',w:[['langschwert',25],['kurzschwert',15]],a:['finte','riposte','gezielter_angriff','defensive_haltung']},
 {k:'WUCHT',n:'Schwerer Söldner',w:[['streitaxt',20],['hammer',15],['zweihaender',10]],a:['ruestungsbrecher','wuchtangriff','defensive_haltung']},
 {k:'SPEER',n:'Söldnerspeer',w:[['speer',10]],a:['gezielter_angriff','defensive_haltung']},
 {k:'SCHUETZE',n:'Söldnerschütze',w:[['armbrust',5]],a:['gezielter_angriff']}]},
'NPC-006':{n:'Ritter',rx:/\britter/i,st:[16,12,16,10,12,14],hp:22,mana:0,mv:2,min:5,r:[['plattenpanzer',70],['kettenhemd',30]],sch:80,kram:[['heiltrank',25],['wetzstein',10]],flucht:0,orte:['kronhuegel'],v:[
 {k:'SCHILD',n:'Schildritter',w:[['langschwert',35]],a:['zweiter_atem','schildwall','meisterparade','riposte']},
 {k:'SCHWER',n:'Schwerer Ritter',w:[['zweihaender',20],['hammer',15]],a:['zweiter_atem','ruestungsbrecher_ritter','kraftvoller_hieb']},
 {k:'LANZE',n:'Lanzenritter',w:[['hellebarde',10],['lanze',10]],a:['zweiter_atem','sturmangriff','kraftvoller_hieb','meisterparade']},
 {k:'DUELL',n:'Duellritter',w:[['streitkolben',10]],a:['zweiter_atem','meisterparade','riposte','entwaffnen']}]},
'NPC-007':{n:'Meuchler',rx:/meuchl|assassin|attentäter/i,st:[10,18,10,14,14,10],hp:14,mana:0,mv:3,min:4,r:[['lederwams',70],['schattenleder',30]],sch:0,kram:[['giftphiole',50],['rauchbombe',35],['blendpulver',20],['heiltrank',10]],spezial:[40,1,3],flucht:25,weich:15,krit:19,orte:['gosse','gildenring'],v:[
 {k:'KLINGE',n:'Klingenmeuchler',w:[['dolch',35,'dolch'],['dolch',25]],a:['meuchelstich','blendpulver','doppelstich','blutender_schnitt','schattenrueckzug']},
 {k:'GIFT',n:'Giftmeuchler',w:[['kurzschwert',15]],a:['gift_auftragen','meuchelstich','sehnenschnitt','blutender_schnitt','tarnung']},
 {k:'FERN',n:'Fernkampfmeuchler',w:[['handarmbrust',10]],a:['meuchelstich','schattenrueckzug']},
 {k:'SCHLEICH',n:'Schleicher',w:[['wurfmesser',15]],a:['tarnung','rauchbombe','meuchelstich','schattenrueckzug']}]},
'NPC-008':{n:'Berserker',rx:/berserker/i,st:[18,10,16,8,8,10],hp:24,mana:0,mv:3,min:4,r:[[null,45],['lederwams',45],['kettenhemd',10]],sch:0,kram:[['krafttrank',10]],flucht:0,orte:['gosse','hafen','hain'],v:[
 {k:'AXT',n:'Axtberserker',w:[['zweihandaxt',35]],a:['krafttrank','zerreissender_hieb','wirbelangriff','sturmangriff']},
 {k:'HAMMER',n:'Hammerberserker',w:[['hammer',25],['schwerer_knueppel',10]],a:['krafttrank','erschuetterung','brutaler_hieb','kriegsschrei']},
 {k:'BLUT',n:'Blutberserker',w:[['zweihaender',15],['streitaxt',15,'streitaxt']],a:['krafttrank','zerreissender_hieb','brutaler_hieb','wirbelangriff']}]},
'NPC-009':{n:'Pirat',rx:/pirat|freibeuter|seeräuber|deckschläger/i,st:[12,14,12,10,12,12],hp:15,mana:0,mv:3,min:2,r:[[null,50],['lederwams',50]],sch:0,kram:[['wurfmesser',20],['rumflasche',25],['enterhaken',15],['blendpulver',15]],zweitpistole:15,spezial:[25,1,3],flucht:30,orte:['hafen'],v:[
 {k:'ENTER',n:'Enterpirat',w:[['entersaebel',30],['kurzschwert',20]],a:['rum','saebelhieb','dreckiger_tritt','enterhaken','wurfgriff']},
 {k:'SCHUETZE',n:'Piratenschütze',w:[['pistole',10],['armbrust',10]],a:['rum']},
 {k:'DECK',n:'Deckschläger',w:[['streitaxt',15]],a:['rum','dreckiger_tritt','saebelhieb','enterhaken']},
 {k:'SCHURKE',n:'Seeschurke',w:[['dolch',15]],a:['blendpulver','wurfgriff','dreckiger_tritt','rum']}]},
'NPC-010':{n:'Paladin',rx:/paladin|tempelritter|tempelwächter/i,st:[14,10,14,10,16,14],hp:20,mana:12,mv:2,min:5,zauber:'WEI',r:[['plattenpanzer',60],['kettenhemd',40]],sch:85,kram:[['weihwasser',50],['symbol',100],['heiltrank',20],['manatrank',15]],flucht:0,fest:{schatten:20},echo:['licht','heilig'],orte:['tempel'],v:[
 {k:'LICHT',n:'Lichtstreiter',w:[['langschwert',30],['zweihaender',15]],a:['letztes_gebet','handauflegung','segensklinge','heiligfeuer','waffenparade']},
 {k:'TEMPEL',n:'Tempelwächter',w:[['speer',10]],a:['letztes_gebet','goettlicher_schild','schutzsegen','schildstoss','waffenparade']},
 {k:'EXORZIST',n:'Exorzist',w:[['hammer',20]],a:['letztes_gebet','exorzismus','reinigung','heiligfeuer']},
 {k:'HUETER',n:'Heiliger Hüter',w:[['streitkolben',25]],a:['letztes_gebet','handauflegung','reinigung','schutzsegen']}]},
'NPC-011':{n:'Speerkämpfer',rx:/speerkämpf|speerträg|pikenträg|pikenier|hellebardier|lanzenträg/i,st:[14,14,12,10,12,10],hp:16,mana:0,mv:2,min:2,r:[['lederwams',50],['kettenhemd',40],['plattenpanzer',10]],sch:40,kram:[['dolch',20]],flucht:20,orte:['steinbezirk','hain'],v:[
 {k:'SCHILD',n:'Schildspeerkämpfer',w:[['speer',20]],a:['speerbarriere','abwehrstoss','distanzstoss']},
 {k:'PIKE',n:'Pikenträger',w:[['langspeer',25],['pike',10]],a:['speerbarriere','abwehrstoss','gezielter_stoss']},
 {k:'HELLEBARDE',n:'Hellebardier',w:[['hellebarde',20],['kriegsgabel',5]],a:['rundschlag','niederringen','durchbohren']},
 {k:'WURF',n:'Speerwerfer',w:[['speer',20]],extra:[['wurfspeer',100]],a:['speerwurf','distanzstoss','gezielter_stoss']}]},
'NPC-012':{n:'Duellant',rx:/duellant|fechtmeister|fechter|klingentänzer|schwertmeister/i,st:[10,18,12,12,14,14],hp:16,mana:0,mv:3,min:4,r:[['gambeson',40],['lederwams',50],['kettenhemd',10]],sch:20,parier:25,kram:[['heiltrank',15]],flucht:15,weich:15,krit:19,orte:['kronhuegel','gildenring'],v:[
 {k:'FECHT',n:'Fechtmeister',w:[['rapier',35]],a:['finte','praezisionsstich','riposte','meisterparade']},
 {k:'SCHWERT',n:'Schwertmeister',w:[['langschwert',25]],a:['meisterparade','riposte','entwaffnen']},
 {k:'TANZ',n:'Klingentänzer',w:[['saebel',20],['kurzschwert',15]],a:['ausfallschritt','doppelfinte','praezisionsstich']},
 {k:'DOPPEL',n:'Doppelklingenfechter',w:[['dolch',5,'dolch']],a:['doppelfinte','riposte','finte']}]},
/* Gruppe B */
'NPC-013':{n:'Bogenschütze',rx:/bogenschütz|heckenschütz|bogner/i,st:[10,16,12,10,14,10],hp:14,mana:0,mv:3,min:1,r:[[null,35],['flickenwams',20],['lederwams',45]],res:[['dolch',40],['kurzschwert',15],[null,45]],kram:[['heiltrank',10]],spezial:[15,1,3],flucht:25,orte:['steinbezirk','hain'],v:[
 {k:'MILIZ',n:'Milizbogenschütze',w:[['kurzbogen',35]],a:['deckungsschuss','gezielter_schuss']},
 {k:'SPAEHER',n:'Späher',w:[['kurzbogen',25]],a:['beinschuss','rueckzug','gezielter_schuss']},
 {k:'KRIEG',n:'Kriegsbogenschütze',w:[['kurzbogen',25]],a:['durchdringender_schuss','doppelschuss']},
 {k:'HECKE',n:'Heckenschütze',w:[['kurzbogen',15]],a:['deckungsschuss','gezielter_schuss']}]},
'NPC-014':{n:'Armbrustschütze',rx:/armbrustschütz|armbruster/i,st:[12,14,14,12,12,10],hp:16,mana:0,mv:2,min:2,r:[[null,15],['flickenwams',20],['lederwams',45],['kettenhemd',20]],res:[['dolch',40],['kurzschwert',20],[null,40]],kram:[['heiltrank',15]],spezial:[25,1,3],flucht:25,durch:1,orte:['steinbezirk','kronhuegel'],v:[
 {k:'WACHE',n:'Wacharmbrustschütze',w:[['armbrust',35]],a:['abwehrschuss','praezisionsschuss']},
 {k:'SOELDNER',n:'Söldnerarmbrustschütze',w:[['armbrust',30]],a:['panzerbrecher','schnellladen']},
 {k:'HINTERHALT',n:'Hinterhaltschütze',w:[['armbrust',20]],a:['festnageln']},
 {k:'SCHWER',n:'Schwerer Armbrustschütze',w:[['armbrust',15]],a:['schwerer_bolzen','panzerbrecher']}]},
'NPC-015':{n:'Jäger',rx:/\bjäger|wilderer|waldläufer|großwildjäger/i,st:[12,16,14,12,16,10],hp:18,mana:0,mv:3,min:3,r:[[null,15],['flickenwams',20],['lederwams',65]],res:[['dolch',75],[null,25]],kram:[['*jagdfalle',40],['heiltrank',25],['giftphiole',15]],spezial:[70,1,4],pfeile:[['gift',40],['saeure',25],['fessel',25],['bann',10]],flucht:25,orte:['hain'],v:[
 {k:'WALD',n:'Waldjäger',tier:10,w:[['kurzbogen',35]],a:['markierte_beute','tarnung','beinschuss','falle_platzieren']},
 {k:'GROSSWILD',n:'Großwildjäger',tier:10,w:[['armbrust',15],['speer',10]],a:['markierte_beute','jagdschuss','falle_platzieren']},
 {k:'WILDERER',n:'Wilderer',tier:16,w:[['kurzbogen',25]],a:['falle_platzieren','tarnung']},
 {k:'TIER',n:'Tierführer',tier:100,w:[['kurzbogen',15]],a:['markierte_beute','jagdschuss','falle_platzieren']}]},
'NPC-016':{n:'Hextech-Schütze',rx:/hextech-?\s?schütz|pistolenschütz|pistolero|revolverheld/i,st:[10,16,12,16,12,10],hp:16,mana:0,mv:2,min:5,r:[[null,20],['flickenwams',20],['lederwams',50],['kettenhemd',10]],res:[['dolch',30],['kurzschwert',20],[null,50]],kram:[['giftphiole',10],['heiltrank',15],['*hextech',30]],zweitpistole:10,kugeln:[3,6],flucht:25,echo:['feuer','frost','blitz','schatten'],orte:['messing'],v:[
 {k:'PYRO',n:'Pyroschütze',kugel:'kugel_feuer',w:[['pistole',30]],a:['ueberladener_schuss','praezisionsschuss2']},
 {k:'KRYO',n:'Kryoschütze',kugel:'kugel_frost',zweit:['kugel_blitz','kugel_schatten','kugel_feuer'],w:[['pistole',30]],a:['praezisionsschuss2','elementwechsel']},
 {k:'VOLT',n:'Voltaischer Schütze',kugel:'kugel_blitz',w:[['pistole',25]],a:['stoerschuss','ueberladener_schuss']},
 {k:'SCHATTEN',n:'Schattenschütze',kugel:'kugel_schatten',w:[['pistole',15]],a:['praezisionsschuss2','runensalve']}]},
'NPC-017':{n:'Fallensteller',rx:/fallenstell|saboteur/i,st:[10,16,12,16,14,10],hp:14,mana:0,mv:3,min:3,r:[[null,25],['flickenwams',25],['lederwams',50]],res:[[null,100]],kram:[['dietrich',30],['giftphiole',20],['rauchbombe',15],['heiltrank',15]],spezial:[25,1,3],fallen:[2,4],fw:{eisenfalle:30,schlingenfalle:25,giftfalle:15,blendfalle:10,brandfalle:10,netzfalle:10},flucht:30,orte:['hain','tiefe'],v:[
 {k:'WILD',n:'Wildnisfallensteller',fa:['eisenfalle','schlingenfalle','netzfalle'],w:[['kurzbogen',30],['dolch',5]],a:['falle_platzieren','gewandter_rueckzug']},
 {k:'SABOT',n:'Saboteur',fa:['brandfalle','blendfalle'],w:[['armbrust',20],['kurzschwert',10]],a:['fernzuender','schnellplatzierung','ablenkung','falle_platzieren']},
 {k:'GIFT',n:'Giftfallensteller',fa:['giftfalle'],w:[['dolch',20]],a:['falle_platzieren','stolperangriff']},
 {k:'MECH',n:'Mechanischer Fallensteller',fa:['eisenfalle','brandfalle','netzfalle'],hextech:20,w:[['armbrust',15]],a:['fernzuender','falle_platzieren']}]},
'NPC-018':{n:'Wurfwaffenkämpfer',rx:/wurfwaffen|messerwerfer|speerwerfer|axtwerfer|kampfalchemist/i,st:[14,16,12,10,12,10],hp:16,mana:0,mv:3,min:2,r:[[null,20],['flickenwams',25],['lederwams',45],['kettenhemd',10]],res:[['dolch',30],['schlagring',60],[null,10]],kram:[['giftphiole',20],['feuerbombe',15],['heiltrank',15]],werfer:1,eroeffnung:25,flucht:25,orte:['gosse','hafen'],v:[
 {k:'MESSER',n:'Messerwerfer',vorrat:[3,6],w:[['wurfmesser',40]],a:['doppelwurf','blutender_treffer','rueckzugswurf','alchemistischer_wurf']},
 {k:'SPEER',n:'Speerwerfer',vorrat:[2,4],w:[['wurfspeer',30]],a:['praezisionswurf','durchdringender_wurf','alchemistischer_wurf']},
 {k:'AXT',n:'Axtwerfer',vorrat:[2,3],w:[['wurfaxt',20]],a:['durchdringender_wurf','beintreffer','alchemistischer_wurf']},
 {k:'ALCHEM',n:'Kampfalchemist',vorrat:[2,3],w:[['feuerbombe',4],['giftphiole',4],['weihwasser',2]],a:['alchemistischer_wurf','gewandter_rueckzug']}]},
/* Gruppe C. Die Mindeststufen (min) legt kein Entwurf fest; sie sind aus Probekämpfen gesetzt. */
'NPC-019':{n:'Nekromant',rx:/nekromant|totenbeschwör/i,st:[8,10,10,16,14,12],hp:15,mana:18,mv:3,min:2,zauber:'INT',r:[['*robe',100]],robe:'robe_nekro_n',waffen:[['stab',50],['zauberstab',35],['dolch',15]],kram:[['manatrank',15]],flucht:20,fest:{schatten:15,arkan:-15,licht:-25},echo:['schatten'],orte:['tiefe'],v:[
 {k:'GRABMAGIER',n:'Grabmagier',g:40,a:['untote_erheben','todesgriff','seelenfrost']},
 {k:'KNOCHENRUFER',n:'Knochenrufer',g:25,a:['untote_erheben','frostsplitter','todesgriff']},
 {k:'SEUCHENWIRKER',n:'Seuchenwirker',g:20,a:['seuchenfluch','untote_erheben','todesgriff']},
 {k:'LEICHENALCHEMIST',n:'Leichenalchemist',g:15,a:['leichenexplosion','untote_erheben','seuchenfluch']}]},
'NPC-020':{n:'Kampfmagier',rx:/kampfmagier|kriegsmagier/i,st:[14,12,14,16,12,10],hp:22,mana:22,mv:3,min:3,zauber:'INT',r:[['gambeson',100]],sch:40,waffen:[['langschwert',30],['kurzschwert',25],['streitkolben',15],['speer',15],['zauberstab',15]],kram:[['manatrank',20],['heiltrank',10]],flucht:20,fest:{arkan:15},konterstoss:20,echo:['arkan','feuer','frost','blitz'],orte:['arkanum','gildenring'],v:[
 {k:'FLAMMENKLINGE',n:'Flammenklinge',g:30,el:'feuer',konter:['frost'],a:['arkanschild','elementarklinge','funke','kraftstoss']},
 {k:'FROSTKLINGE',n:'Frostklinge',g:25,el:'frost',konter:['feuer'],a:['arkanschild','elementarklinge','frostsplitter','kraftstoss']},
 {k:'STURMKLINGE',n:'Sturmklinge',g:20,el:'blitz',konter:['erde','wind'],a:['arkanschild','elementarklinge','funkenkugel','kraftstoss']},
 {k:'ARKANWAECHTER',n:'Arkanwächter',g:25,el:'arkan',konter:['leere'],a:['arkanschild','elementarklinge','kraftstoss']}]},
'NPC-021':{n:'Elementarmagier',rx:/elementarmagier|pyromant|kryomant|geomant|aeromant|blitzmagier|feuermagier|frostmagier|eismagier/i,st:[8,12,10,18,14,12],hp:16,mana:26,mv:3,min:4,zauber:'INT',r:[['*robe',100]],robe:'robe_hervor_n',waffen:[['zauberstab',45],['stab',40],['dolch',10],[null,5]],kram:[['manatrank',25],['heiltrank',10],['runenstein',100]],flucht:20,ueberladung:1,echo:['feuer','frost','blitz','erde','wind'],orte:['arkanum'],v:[
 {k:'PYROMANT',n:'Pyromant',g:25,el:'feuer',gegen:'frost',a:['feuersturm','feuerball','arkanschild','funke']},
 {k:'KRYOMANT',n:'Kryomant',g:25,el:'frost',gegen:'feuer',a:['seelenfrost','arkanschild','frostsplitter']},
 {k:'BLITZMAGIER',n:'Blitzmagier',g:20,el:'blitz',gegen:'erde',a:['gewitter','hexblitz','arkanschild','funkenkugel']},
 {k:'GEOMANT',n:'Geomant',g:15,el:'erde',gegen:'wind',a:['steinhaut','runenwall','arkanschild','erdstoss']},
 {k:'AEROMANT',n:'Aeromant',g:15,el:'wind',gegen:'erde',a:['dampfstoss','sturmruf','arkanschild','klingensturm']}]},
'NPC-022':{n:'Illusionist',rx:/illusionist|schleierweber|gaukler?magier/i,st:[8,14,10,16,12,18],hp:14,mana:24,mv:4,min:2,zauber:'CHA',r:[['*robe',100]],robe:'robe_illu_n',waffen:[['zauberstab',45],['dolch',30],['stab',15],[null,10]],kram:[['manatrank',20],['rauchbombe',10]],flucht:25,fest:{arkan:-15},schmerz:1,echo:['arkan'],orte:['arkanum','gildenring'],v:[
 {k:'SPIEGELMAGIER',n:'Spiegelmagier',g:35,a:['trugzwilling','trugbild','verwirrung']},
 {k:'SCHLEIERWEBER',n:'Schleierweber',g:30,a:['trugzwilling','rauchbombe','trugbild']},
 {k:'SCHRECKENSWEBER',n:'Schreckensweber',g:20,a:['verwirrung','trugzwilling','trugbild']},
 {k:'TRUGARCHITEKT',n:'Trugarchitekt',g:15,a:['trugzwilling','verwirrung','trugbild']}]},
'NPC-023':{n:'Hexenmeister',rx:/hexenmeister|hexer\b|fluchwirker/i,st:[9,10,12,16,14,16],hp:18,mana:24,mv:3,min:3,zauber:'CHA',r:[['*robe',100]],robe:'robe_voodoo_n',waffen:[['zauberstab',35],['stab',30],['dolch',30],[null,5]],kram:[['giftphiole',10]],trankpool:1,flucht:20,fest:{schatten:15,leere:15,licht:-25},fluchmehr:15,echo:['schatten','leere'],orte:['tiefe','gosse'],v:[
 {k:'FLUCHWIRKER',n:'Fluchwirker',g:35,a:['loafluch','fluchnadel']},
 {k:'LEERENPAKTIERER',n:'Leerenpaktierer',g:30,a:['leerenblitz','leerenblick','fluchnadel']},
 {k:'GIFTHEXER',n:'Gifthexer',g:20,a:['giftklinge','seuchenfluch','fluchnadel']},
 {k:'RITUALIST',n:'Ritualist',g:15,a:['loafluch','leerenblick','fluchnadel']}]},
'NPC-024':{n:'Runenmagier',rx:/runenmagier|runenwächter|siegelmeister/i,st:[10,12,12,18,16,10],hp:19,mana:24,mv:3,min:3,zauber:'INT',r:[['*robe',100]],robe:'robe_runen_n',waffen:[['stab',45],['zauberstab',30],['dolch',20],[null,5]],kram:[['runenstein',100],['manatrank',20],['heiltrank',10]],flucht:20,fest:{arkan:20},echo:['arkan','erde'],orte:['arkanum','messing'],v:[
 {k:'RUNENWAECHTER',n:'Runenwächter',g:35,a:['runenwall','kampfrune','kraftstoss']},
 {k:'RUNENFALLENSTELLER',n:'Runenfallensteller',g:30,a:['kampfrune','runenwall','kraftstoss']},
 {k:'ELEMENTARRUNENSCHREIBER',n:'Elementarrunenschreiber',g:25,elrune:1,a:['kampfrune','runenwall','funke']},
 {k:'SIEGELMEISTER',n:'Siegelmeister',g:10,a:['runenwall','bannsiegel','kampfrune','kraftstoss']}]},
'NPC-025':{n:'Schamane',rx:/schaman/i,st:[12,12,14,14,18,14],hp:20,mana:24,mv:3,min:5,zauber:'WEI',r:[['*robe',50],['lederwams',50]],robe:'robe_scham_n',waffen:[['stab',65],['speer',20],['dolch',15]],kram:[['heiltrank',20],['manatrank',15]],flucht:20,fest:{natur:20,wind:20},echo:['natur','wind','blitz'],orte:['hain'],v:[
 {k:'GEISTERRUFER',n:'Geisterrufer',g:30,geistschild:1,a:['geisterbegleiter','ahnengeister','tiergeist']},
 {k:'STURMSCHAMANE',n:'Sturmschamane',g:30,sprung:1,a:['gewitter','sturmruf','ahnengeister','tiergeist']},
 {k:'TOTEMMEISTER',n:'Totemmeister',g:25,a:['totem','ahnengeister','tiergeist']},
 {k:'KRIEGSSCHAMANE',n:'Kriegsschamane',g:15,stapel:10,extra:[['krafttrank',100],['krafttrank',100]],a:['krafttrank','ahnengeister','tiergeist']}]},
'NPC-026':{n:'Druide',rx:/druide|druidin|dornenweber/i,st:[10,12,14,14,18,12],hp:18,mana:26,mv:3,min:3,zauber:'WEI',r:[['*robe',70],['lederwams',30]],robe:'robe_druide_n',waffen:[['stab',45],['peitsche',25],['speer',20],['dolch',10]],kram:[['heiltrank',20],['manatrank',15]],flucht:20,fest:{natur:25,feuer:-20},echo:['natur'],orte:['hain'],v:[
 {k:'HAINHUETER',n:'Hainhüter',g:35,heilplus:2,a:['lebenskraft','dornenranken']},
 {k:'DORNENWEBER',n:'Dornenweber',g:30,dornen:[1,4],a:['dornenranken','lebenskraft']},
 {k:'GESTALTWANDLER',n:'Gestaltwandler',g:20,a:['wolfsgestalt','dornenranken','lebenskraft']},
 {k:'SPORENHUETER',n:'Sporenhüter',g:15,giftmehr:15,a:['giftnebel','dornenranken']}]},
'NPC-027':{n:'Blutmagier',rx:/blutmagier|blutmagierin|bluthexe/i,st:[10,12,16,16,12,14],hp:21,mana:20,mv:3,min:6,zauber:'INT',r:[['*robe',100]],robe:'robe_blut_n',waffen:[['dolch',40],['zauberstab',35],['stab',25]],kram:[['heiltrank',15],['manatrank',20]],flucht:15,fest:{blut:25,licht:-20},echoId:'blutdurst',orte:['tiefe','gosse'],v:[
 {k:'BLUTSAUGER',n:'Blutsauger',g:35,sauger:2,a:['lebensband','blutdornen','blutpakt','kochendes_blut']},
 {k:'ADERREISSER',n:'Aderreißer',g:30,blutmehr:25,a:['kochendes_blut','lebensband','blutdornen','blutpakt']},
 {k:'BLUTOPFERER',n:'Blutopferer',g:20,opfer:4,a:['lebensband','kochendes_blut','blutdornen','blutpakt']},
 {k:'BLUTWAECHTER',n:'Blutwächter',g:15,blutwall:1,a:['lebensband','blutdornen','blutpakt','kochendes_blut']}]},
'NPC-028':{n:'Bannmagier',rx:/bannmagier|bannbrecher|kontermagier|inquisitor/i,st:[8,12,12,18,16,12],hp:17,mana:26,mv:3,min:3,zauber:'INT',r:[['*robe',100]],robe:'robe_bann_n',waffen:[['zauberstab',50],['stab',30],['dolch',20]],kram:[['manatrank',25],['heiltrank',10]],flucht:15,fest:{arkan:20},echoId:'arkanwall',orte:['arkanum','tempel'],v:[
 {k:'BANNBRECHER',n:'Bannbrecher',g:35,gegen0:0,rueck:2,a:['gezielter_bann','arkanschild','kraftstoss']},
 {k:'KONTERMAGIER',n:'Kontermagier',g:30,gegen0:2,a:['arkanschild','gezielter_bann','kraftstoss']},
 {k:'SCHILDHUETER',n:'Schildhüter',g:20,schildplus:2,a:['arkanschild','gezielter_bann','kraftstoss']},
 {k:'NULLWAECHTER',n:'Nullwächter',g:15,a:['nullzone','arkanschild','gezielter_bann','kraftstoss']},
 {k:'INQUISITOR',n:'Inquisitor',g:0,gegen0:0,ketzer:2,str:14,waffen:[['langschwert',100]],a:['gezielter_bann','heiligeslicht','segensklinge','bindender_schnitt','riposte','heiligfeuer','arkanschild']}]},
'NPC-029':{n:'Priester der Zwölf',rx:/priester(?:in)? der zw(?:ö|oe)lf/i,st:[12,10,14,12,18,16],hp:18,mana:22,mv:3,min:1,zauber:'WEI',r:[['priesterornat',100]],kram:[['symbol',100],['weihwasser',30],['manatrank',20]],fest:{licht:20,schatten:-15},echoId:'heilhand',orte:['tempel','hospital','pilgerherberge','eskorte'],v:[
 {k:'HOSPITALPRIESTER',n:'Hospitalpriester',g:35,waffen:[['stab',100]],a:['heiligeslicht','arkanschild','alchemistischer_wurf']},
 {k:'FELDKAPLAN',n:'Feldkaplan',g:30,waffen:[['streitkolben',100]],a:['heiligeslicht','segensklinge','alchemistischer_wurf']},
 {k:'EXORZIST',n:'Exorzist',g:20,waffen:[['zauberstab',100]],a:['heiligeslicht','heiligfeuer','alchemistischer_wurf']},
 {k:'TEMPELHUETER',n:'Tempelhüter',g:15,waffen:[['speer',100]],a:['heiligeslicht','arkanschild','alchemistischer_wurf']}]},
'NPC-030':{n:'Alchemist',rx:/\balchemist(in)?\b/i,st:[10,14,12,18,14,10],hp:16,mana:0,mv:3,min:2,r:[['lederwams',100]],waffen:[['dolch',100]],kram:[],orte:['gildenring','arkanum','hafen'],v:[
 {k:'FELDMEDIKUS',n:'Feldmedikus',g:35,extra:[['heiltrank',100],['heiltrank',100],['heiltrank',100]],a:[]},
 {k:'GIFTMISCHER',n:'Giftmischer',g:30,extra:[['giftphiole',100],['giftphiole',100],['heiltrank',100]],a:[]},
 {k:'BOMBENMEISTER',n:'Bombenmeister',g:20,extra:[['feuerbombe',100],['feuerbombe',100],['rauchbombe',100]],a:[]},
 {k:'MUTAGENIST',n:'Mutagenist',g:15,extra:[['krafttrank',100],['krafttrank',100],['heiltrank',100]],a:[]}]},
'NPC-031':{n:'Barde',rx:/\b(?:barde|bardin|barden|minnesängerin|kriegstrommlerin|klagensängerin|närrin)\b/i,st:[10,14,12,14,12,18],hp:15,mana:20,mv:3,min:1,zauber:'CHA',r:[['lederwams',100]],kram:[],orte:['gildenring','gosse','hafen'],v:[
 {"k":"MINNESAENGER","n":"Minnesänger","g":35,"waffen":[["dolch",100]],"extra":[["laute",100]],"a":["mutlied","erholung"],"passiv":"Harmonische Resonanz"},
 {"k":"KRIEGSTROMMLER","n":"Kriegstrommler","g":30,"waffen":[["kurzschwert",100]],"extra":[["kriegstrommel",100]],"a":["kriegsmarsch","donnerwirbel"],"passiv":"Blutiger Takt"},
 {"k":"KLAGENSAENGER","n":"Klagensänger","g":20,"waffen":[["dolch",100]],"extra":[["geige",100]],"a":["totenklage","dissonanz"],"passiv":"Seelenschmerz"},
 {"k":"NARR","n":"Narr","g":15,"waffen":[["rapier",100]],"extra":[["floete",100]],"a":["trugzwilling","spott","verwirrung"],"passiv":"Letztes Lachen"}]}
};
