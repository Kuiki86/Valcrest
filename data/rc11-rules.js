/* RC11 foundation: canonical metadata, author rules, geometry. No acquisition or effect hooks enabled. */
(function(root){
"use strict";
function masterShot(distance,side){return Number.isInteger(side)&&side>=5&&Number.isInteger(distance)&&distance>=Math.min(5,side-1)&&distance<side}
function doubleAttack(prev,{combat,round,ownIni,enemyIni,root,manual,legal,committed}){if(!combat||!root||!Number.isInteger(round)||round<1||!Number.isFinite(ownIni)||!Number.isFinite(enemyIni)||ownIni<=0||enemyIni<=0||2*ownIni>enemyIni||!manual||!legal||!committed)return null;if(prev&&prev.combat!==combat)return null;const entry=cooldownPlan(prev,{round,root,cooldown:3});return entry?{combat,...entry}:null}
function conductor(it){return it.def==="IX-B03"}
function hammerHeart(neighbors){return neighbors.some(it=>it.def==="IX-D01")}
function startShield(prev,{combat,adjacent,roll}){if(!combat||prev?.combat===combat||!adjacent)return null;const a=roll(),b=roll();if(![a,b].every(v=>Number.isInteger(v)&&v>=1&&v<=6))throw Error("d6");return{combat,shield:a+b}}
function shape(size){const m=/^(\d+)x(\d+)$/.exec(size);if(!m)return null;const w=Number(m[1]),h=Number(m[2]);return Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)])}
function cells(it){if(!it||!Array.isArray(it.cells)||!Number.isInteger(it.x)||!Number.isInteger(it.y))return[];return it.cells.map(([x,y])=>[x+it.x,y+it.y])}
// Shared inventory geometry; coordinates are supplied by the authoritative host.
// Shared footprint ports. Order is stable: horizontal before vertical, then ascending axis.
// Position flags overlap on small grids; callers retain their own priority.
// Alternating grid pattern: a strict majority is required, ties never qualify.
function footprintParity(it){
 const cs=cells(it);let even=0,odd=0;
 for(const [x,y] of cs){if((x+y)%2===0)even++;else if((x+y)%2===1)odd++;}
 return {even,odd,majority:even>cs.length/2?0:odd>cs.length/2?1:null,total:cs.length};
}
function inventoryPosition(x,y,w,h){
 if(![x,y,w,h].every(Number.isInteger)||w<1||h<1||x<0||y<0||x>=w||y>=h)return null;
 const edgeX=x===0||x===w-1,edgeY=y===0||y===h-1;
 const mid=(v,n)=>v===Math.floor((n-1)/2)||v===Math.floor(n/2);
 return {edgeX,edgeY,corner:edgeX&&edgeY,edge:edgeX||edgeY,center:mid(x,w)&&mid(y,h),interior:!edgeX&&!edgeY};
}
function footprintPorts(it){
 const cs=cells(it);if(!cs.length)return {corners:[],horizontal:[],vertical:[]};
 const xs=[...new Set(cs.map(c=>c[0]))].sort((a,b)=>a-b),ys=[...new Set(cs.map(c=>c[1]))].sort((a,b)=>a-b);
 const lx=xs[0],hx=xs[xs.length-1],ly=ys[0],hy=ys[ys.length-1];
 return {corners:[[lx-1,ly-1],[hx+1,ly-1],[lx-1,hy+1],[hx+1,hy+1]],horizontal:ys.map(y=>[[lx-1,y],[hx+1,y]]),vertical:xs.map(x=>[[x,ly-1],[x,hy+1]])};
}
function neighborCells(it,{mode="orthogonal",width=Infinity,height=Infinity,includeOwn=false}={}){
 if(!["orthogonal","diagonal","all"].includes(mode)||!(width===Infinity||Number.isInteger(width)&&width>0)||!(height===Infinity||Number.isInteger(height)&&height>0))return [];
 const cs=cells(it),own=new Set(cs.map(([x,y])=>x+","+y)),out=new Set();
 for(const [x,y] of cs)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
  const d=Math.abs(dx)+Math.abs(dy);
  if(!d||mode==="orthogonal"&&d!==1||mode==="diagonal"&&d!==2)continue;
  const u=x+dx,v=y+dy,k=u+","+v;
  if((width!==Infinity&&(u<0||u>=width))||(height!==Infinity&&(v<0||v>=height))||(!includeOwn&&own.has(k)))continue;
  out.add(k);
 }
 return [...out];
}
function inventoryAdjacent(a,b,mode="orthogonal"){
 if(!a||!b||a===b||a.uid!=null&&a.uid===b.uid)return false;
 const n=new Set(neighborCells(a,{mode,includeOwn:true}));
 return cells(b).some(([x,y])=>n.has(x+","+y));
}
function adjacent(a,b){return inventoryAdjacent(a,b,"orthogonal")}
function freeNeighborCells(it,others,w,h,mode="all"){
 const occ=new Set(others.flatMap(cells).map(([x,y])=>x+","+y));
 return neighborCells(it,{mode,width:w,height:h}).filter(k=>!occ.has(k));
}
function emptyNeighbors(it,others,w,h){return freeNeighborCells(it,others,w,h,"all")}
const lamellar=Object.freeze({"id":"IX-B01","ac":4,"rarity":2,"automaticRarityAC":0,"priceGold":12,"priceCopper":6000});
const catalog=[{"id":"IX-A01","author_id":"A01","name":"Arkaner Akkumulator","rarity":"Episch","size":"1x2","price_gold":"12","effects":"Elementarkombination erzeugt Ladung (max 3, Element speichern); je Ladung 1 Manaersatz für Hextech; alle 3 gemeinsam entladen: Mehrheitsstatus, bei drei verschiedenen zufällig; Resistenz gilt.","art_direction":"Messingzylinder mit drei farbigen Kristallkammern","asset_id":"item-ix-a01","filename":"item-ix-a01.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":6000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a01.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A02","author_id":"A02","name":"Überlastungsregulator","rarity":"Episch","size":"1x1","price_gold":"14","effects":"Einmal/Kampf angrenzendes Modul +50% numerische Wirkung für +1 Mana; gegenüber magisches Item: +75% statt 50%.","art_direction":"Messingventil mit zwei gegenüberliegenden Anschlüssen","asset_id":"item-ix-a02","filename":"item-ix-a02.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":7000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-a02.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A04","author_id":"A04","name":"Nullpunktreaktor","rarity":"Legendär","size":"2x2","price_gold":"65","effects":"Einmal/Kampf bei 0 Mana angrenzendes Modul kostenlos aktivieren; Auslösepriorität trotz schlechter Initiative.","art_direction":"Dunkle Metallringe um blauviolette Singularität","asset_id":"item-ix-a04","filename":"item-ix-a04.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":32500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-a04.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-A05","author_id":"A05","name":"Arkaner Impulshandschuh","rarity":"Episch","size":"2x2","price_gold":"18","effects":"Nach erster eigener Elementarkombination nächster angrenzender Nahkampfwaffentreffer einmalig +1W6 Arkan.","art_direction":"Messinghandschuh mit blauen Knöchelkristallen","asset_id":"item-ix-a05","filename":"item-ix-a05.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":9000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-a05.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A06","author_id":"A06","name":"Blitzspulenmodul","rarity":"Selten","size":"1x2","price_gold":"10","effects":"Erster Blitztreffer gegen Nass +1W4 Blitz für 1 Mana; +5% Blitzwirkung pro magischem Blitzitem diagonal zwei Felder entfernt, max 20%.","art_direction":"Kupferspule mit blauen Funken","asset_id":"item-ix-a06","filename":"item-ix-a06.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":5000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a06.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A07","author_id":"A07","name":"Kinetischer Beschleuniger","rarity":"Selten","size":"1x2","price_gold":"8","effects":"Nach freiwilliger Bewegung mindestens 2 Felder nächster angrenzender Nahkampfwaffentreffer +3 Schaden einmal/Kampf.","art_direction":"Mechanische Schienen mit blauem Kristall","asset_id":"item-ix-a07","filename":"item-ix-a07.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":2,"priceCopper":4000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-a07.webp","source":"v1.5"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A08","author_id":"A08","name":"Belagerungskern","rarity":"Episch","size":"2x2","price_gold":"22","effects":"Erster angrenzender Feuerwaffentreffer gegen Schild baut bis 6 Schildpunkte für 1 Mana ab ohne LP-Übertrag; 30% Ausbreitung verursachter Elementarmunitionszustände auf angrenzende Gegner.","art_direction":"Schwerer messingverstärkter Munitionskern","asset_id":"item-ix-a08","filename":"item-ix-a08.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":3,"priceCopper":11000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-a08.webp","source":"v1.5"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A09","author_id":"A09","name":"Hextech-Herz","rarity":"Episch","size":"2x2","price_gold":"25","effects":"Einmal/Kampf 50% überschüssige Heilung als Schild max 6 für 1 Mana.","art_direction":"Mechanisches Herz mit blauen Röhren","asset_id":"item-ix-a09","filename":"item-ix-a09.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":12500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-a09.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A10","author_id":"A10","name":"Reaktiver Plattenpanzer","rarity":"Selten","size":"1x2","price_gold":"11","effects":"Erster physischer Gegnertreffer mit LP-Verlust und angrenzender Rüstung: Schild 4; 2% physischen Fernkampfangriff für 5 Mana vollständig negieren.","art_direction":"Gelenkige Stahlplatten mit Kraftfeldprojektor","asset_id":"item-ix-a10","filename":"item-ix-a10.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":5500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a10.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A11","author_id":"A11","name":"Phasenanker","rarity":"Episch","size":"1x1","price_gold":"17","effects":"Einmal/Kampf erzwungene Verschiebung für 1 Mana verhindern, nicht Schaden oder Betäubung.","art_direction":"Violetter Kristall im Kreisel","asset_id":"item-ix-a11","filename":"item-ix-a11.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":8500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-a11.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-A12","author_id":"A12","name":"Ätherischer Blitzableiter","rarity":"Selten","size":"1x2","price_gold":"8","effects":"Erster Blitzschaden bis 4 reduziert vor Schild; bei überlebtem direktem gegnerischem LP-Schaden 10% Chance auf 1W4 Blitzschaden je lebendem Gegner im Nahkampfbereich; keine rekursiven Reaktionen.","art_direction":"Kupferstab mit Kristallisolatoren","asset_id":"item-ix-a12","filename":"item-ix-a12.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":4000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a12.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-A13","author_id":"A13","name":"Thermischer Konverter","rarity":"Episch","size":"1x2","price_gold":"16","effects":"Erste Feuer-Frost-Kombination Schild 4 für 1 Mana bei angrenzendem passendem Foliant.","art_direction":"Rotblaue Wärmetauschkammern","asset_id":"item-ix-a13","filename":"item-ix-a13.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":8000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a13.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A14","author_id":"A14","name":"Kryokammer","rarity":"Selten","size":"1x1","price_gold":"9","effects":"Erster geeigneter Frostzauber +15 Pp Nasschance; +5 Pp Frostwiderstand.","art_direction":"Bereifte Glaszelle mit Eiskristall","asset_id":"item-ix-a14","filename":"item-ix-a14.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":4500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-a14.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A15","author_id":"A15","name":"Glutkompressor","rarity":"Selten","size":"1x2","price_gold":"10","effects":"Erster eigener Brennend-Schaden +2.","art_direction":"Rotglühender Druckkessel","asset_id":"item-ix-a15","filename":"item-ix-a15.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":5000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a15.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A16","author_id":"A16","name":"Prismatischer Transformator","rarity":"Legendär","size":"2x2","price_gold":"55","effects":"Außer Kampf bekanntes Element wählen; einmal/Kampf zulässigen offensiven Hauptzauber darauf umstellen für +2 Mana; keine Fusion oder Freischaltungsumgehung.","art_direction":"Regenbogenprisma in goldenen Ringen","asset_id":"item-ix-a16","filename":"item-ix-a16.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":27500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-a16.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A17","author_id":"A17","name":"Vitalitätsinjektor","rarity":"Selten","size":"1x1","price_gold":"7","effects":"Erster manuell benutzter angrenzender Heiltrank entfernt Blutung.","art_direction":"Grüne Phiole in Messinginjektor","asset_id":"item-ix-a17","filename":"item-ix-a17.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":3500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-a17.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A18","author_id":"A18","name":"Symbiotischer Biokern","rarity":"Episch","size":"1x2","price_gold":"19","effects":"Erster eigener Naturzauber mit tatsächlicher Vergiftung heilt 3 LP für 1 Mana.","art_direction":"Lebender Wurzelkristall mit Zahnrädern","asset_id":"item-ix-a18","filename":"item-ix-a18.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":9500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a18.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A19","author_id":"A19","name":"Blutdruckgenerator","rarity":"Episch","size":"2x1","price_gold":"20","effects":"Erster gegnerischer Einzelangriff mit >=8 LP Verlust gibt 2 Mana; +1 Initiative; eigene Initiative höchstens Hälfte Gegner: zwei Angriffe möglich; Zusatzangriff frühestens drei Kampfrunden nach letzter Nutzung (erste qualifizierende Runde möglich), keine rekursive Zusatzaktion.","art_direction":"Blutrote Flüssigkeit in mechanischer Pumpe","asset_id":"item-ix-a19","filename":"item-ix-a19.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":10000,"rectangularFootprint":[[0,0],[1,0]],"graphic":{"archiveMember":"Assets/item-ix-a19.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A20","author_id":"A20","name":"Alchemistischer Reinigungsfilter","rarity":"Selten","size":"1x1","price_gold":"8","effects":"Einmal/Kampf neu verursachte Vergiftung um 1 Runde verkürzen.","art_direction":"Grüngelber Glasfilter","asset_id":"item-ix-a20","filename":"item-ix-a20.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":4000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-a20.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-A21","author_id":"A21","name":"Mechanische Späherspinne","rarity":"Episch","size":"2x2","price_gold":"20","effects":"Erkundet physisch zugängliche Bereiche durch kleine Öffnungen, berichtet reale Beobachtungen; entdeckbar/beschädigbar.","art_direction":"Kleine Messingspinne mit blauem Auge","asset_id":"item-ix-a21","filename":"item-ix-a21.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":10000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-a21.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A22","author_id":"A22","name":"Arkaner Spektrometer","rarity":"Selten","size":"1x2","price_gold":"12","effects":"+2 geeignete magische Untersuchungen; plusförmig angrenzende magische Items enthüllen tatsächlich beherrschte Gegnerzauber ihrer Schulen.","art_direction":"Optisches Messgerät mit farbigen Linsen","asset_id":"item-ix-a22","filename":"item-ix-a22.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":6000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a22.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A23","author_id":"A23","name":"Resonanzschlüssel","rarity":"Episch","size":"1x1","price_gold":"25","effects":"Manipulationsversuche geeigneter arkanmechanischer Schlösser.","art_direction":"Zahnradskelettschlüssel mit blauem Kristall","asset_id":"item-ix-a23","filename":"item-ix-a23.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":12500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-a23.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-A24","author_id":"A24","name":"Chronometrischer Kondensator","rarity":"Legendär","size":"1x2","price_gold":"45","effects":"Einmal/Kampf positiven zulässigen Effekt um eigenen Zug verlängern für 2 Mana; zusätzlich negativen Effekt um Runde verkürzen; gemeinsame Aktivierung offen, keine Hast/Extraaktionen/Unverwundbarkeit verlängern.","art_direction":"Uhrwerk-Sanduhr mit blauem Sand","asset_id":"item-ix-a24","filename":"item-ix-a24.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":22500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-a24.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B01","author_id":"B01","name":"Lamellenpanzer","rarity":"Selten","size":"2x3","price_gold":"12","effects":"Feste Grund-RK 4 ohne automatischen Seltenheits-RK-Bonus; +5% physischer Widerstand; +1 Initiative ohne weitere schwere Rüstung.","art_direction":"Überlappende Stahllamellen auf Kettengeflecht","asset_id":"item-ix-b01","filename":"item-ix-b01.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":6000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b01.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-B02","author_id":"B02","name":"Bastion des Heiligen Bundes","rarity":"Episch","size":"3x3","price_gold":"38","effects":"+10% Licht/Schattenresistenz; Schilde +20%; Schildbruch 15% 1W6 Licht an angrenzende Gegner; +10 Pp Stun/Furchtresistenz; angrenzende Schilde/defensive Fokusse je +5% Schild max 20%.","art_direction":"Silberplatte, elfenbeinblauer Wappenrock, Goldsonne","asset_id":"item-ix-b02","filename":"item-ix-b02.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":19000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b02.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B03","author_id":"B03","name":"Exoskelett MK IV Messingkoloss","rarity":"Legendär","size":"3x3","price_gold":"85","effects":"+2 Stärke; erste kostenpflichtige Hextech-Aktivierung -1 Mana; vier mittige Außenports: Module +10% Wirkung, alle vier Module +20%; Kristalle je +1 max Mana max4.","art_direction":"Messingexoskelett mit Kolben und Kristallrückgrat","asset_id":"item-ix-b03","filename":"item-ix-b03.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":42500,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b03.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B04","author_id":"B04","name":"Aegis des Arkanums","rarity":"Episch","size":"2x3","price_gold":"45","effects":"+4 max Mana; arkane Schilde +25%; erster gegnerischer Schildbruch +2 Mana; angrenzende arkane Fokusse je +5% Arkanzauber max20%; Schildbruch 30% Nova 1W6 Arkan und 1 Feld Rückstoß an angrenzende Gegner.","art_direction":"Mitternachtsblaue Robe mit Silberbrustplatte und Goldrunen","asset_id":"item-ix-b04","filename":"item-ix-b04.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":22500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b04.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B05","author_id":"B05","name":"Gewand der falschen Schatten","rarity":"Episch","size":"2x3","price_gold":"40","effects":"+2 Heimlichkeit; +15% Gift/Schatten; erster Treffer aus Heimlichkeit +1W6 Schatten; 10% Nahkampftreffer negieren; angrenzende Giftphialen je +5 Pp Vergiftung max20; Schattenangriff gegen Vergiftete 20% Blendung.","art_direction":"Schwarzes Leder, Schattenseide, violette Runen und grüne Phiolen","asset_id":"item-ix-b05","filename":"item-ix-b05.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":20000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b05.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-B06","author_id":"B06","name":"Panzer des Aschenritters","rarity":"Episch","size":"3x3","price_gold":"32","effects":"+20% Feuerresistenz; +15% Schaden gegen Brennende; Nahkampftreffer erlitten 20% Angreifer brennt; angrenzende magische Feueritems je +5% Brennend max20.","art_direction":"Schwarzstahl mit Glutrissen","asset_id":"item-ix-b06","filename":"item-ix-b06.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":16000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b06.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B07","author_id":"B07","name":"Gletscherpanzer","rarity":"Episch","size":"3x3","price_gold":"30","effects":"+25% Frostresistenz; 15% Nahkampfangreifer Nass; Frost gegen Unterkühlte +15%; -1 Initiative.","art_direction":"Eisblauer Kristallstahl mit weißem Fell","asset_id":"item-ix-b07","filename":"item-ix-b07.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":15000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b07.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B08","author_id":"B08","name":"Gewand des Sturmreiters","rarity":"Episch","size":"2x3","price_gold":"34","effects":"+15% Blitzresistenz; +2 Initiative; nach 2 Feldern freiwilliger Bewegung nächster Blitzangriff +1W4 einmal/Kampf; erster erfolgreicher Angriff 10% +1 Bewegungspunkt.","art_direction":"Leichte Silberrüstung mit Blitzrunen","asset_id":"item-ix-b08","filename":"item-ix-b08.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":17000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b08.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B09","author_id":"B09","name":"Gewand des Bergwächters","rarity":"Episch","size":"3x3","price_gold":"28","effects":"+20% Erdresistenz; +1 RK wenn vorheriger Zug ohne Bewegung; +15% Widerstand erzwungene Bewegung; angrenzende Erdfolianten je +10% Erdschilde max20.","art_direction":"Steinlamellen und bernsteinfarbene Runen","asset_id":"item-ix-b09","filename":"item-ix-b09.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":14000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b09.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B10","author_id":"B10","name":"Gewand des Weltenhains","rarity":"Episch","size":"2x3","price_gold":"36","effects":"+20% Naturresistenz; +15% erhaltene Heilung; erste eigene Vergiftung heilt 1W4; je unterschiedliches angrenzendes Naturitem +2 max LP max8.","art_direction":"Lebende Rinde, Ranken, goldene Blätter","asset_id":"item-ix-b10","filename":"item-ix-b10.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":18000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b10.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B11","author_id":"B11","name":"Schleier der vier Winde","rarity":"Episch","size":"2x2","price_gold":"26","effects":"+15% Windresistenz; +1 Initiative; einmal/Kampf +1 Bewegungsfeld; erfolgreicher Windzauber 20% angrenzenden Gegner 1 Feld zurückstoßen.","art_direction":"Hellpetrolfarbener Federstoff mit Silber","asset_id":"item-ix-b11","filename":"item-ix-b11.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":13000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-b11.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B12","author_id":"B12","name":"Gewand der Morgenröte","rarity":"Episch","size":"2x3","price_gold":"34","effects":"+20% Schattenresistenz; +15% Lichtschaden; erste eigene Blendung Schild 5; erster gegnerischer LP-Verlust 15% negativen Zustand entfernen.","art_direction":"Elfenbeinweißes Gewand mit Sonnenornament","asset_id":"item-ix-b12","filename":"item-ix-b12.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":17000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b12.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B13","author_id":"B13","name":"Dornenpanzer des Blutbundes","rarity":"Episch","size":"3x3","price_gold":"42","effects":"+20% Blutresistenz; +15% Blutmagieschaden; unter 50% LP weitere +10%; gegnerischer Nahkampftreffer mit LP-Verlust 20% Blutung beim Angreifer.","art_direction":"Dunkler Dornenstahl mit rotem Herzstein","asset_id":"item-ix-b13","filename":"item-ix-b13.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":21000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b13.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B14","author_id":"B14","name":"Rüstung des Meisterduellanten","rarity":"Selten","size":"2x3","price_gold":"16","effects":"+1 Initiative; +2 Waffenschaden bei genau einem Nahkampfgegner; 15% Konter nach gegnerischem Fehlschlag mit 50% Wirkung; zusätzlich 10% Waffenkonter nach überlebtem direktem gegnerischem Nahkampftreffer mit LP-Schaden, volle Wirkung.","art_direction":"Elegantes schwarzes Leder und burgunderroter Stoff","asset_id":"item-ix-b14","filename":"item-ix-b14.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":8000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b14.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-B15","author_id":"B15","name":"Panzer des Falkenauges","rarity":"Selten","size":"2x3","price_gold":"18","effects":"+2 Wahrnehmung; +1 Fernkampftreffer ohne angrenzenden Gegner; +10 Pp Markiert; angrenzende Munition je +1 Schaden erster Fernkampftreffer max4; ab Distanz min(5, Kampffeldseite−1), aktuell 4 auf 5×5 Trefferchance -30%, Schaden +50%.","art_direction":"Grünes Schützenleder mit Stahl und Munitionsgurt","asset_id":"item-ix-b15","filename":"item-ix-b15.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":9000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b15.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B16","author_id":"B16","name":"Rüstung der letzten Bastion","rarity":"Episch","size":"3x3","price_gold":"40","effects":"+10% physische Resistenz; +1 RK je angrenzender Gegner max3; unter 25% LP weitere +10 Pp physisch; -2 Initiative; +10 Pp alle magischen Elementwiderstände.","art_direction":"Massiver dunkler Belagerungsstahl","asset_id":"item-ix-b16","filename":"item-ix-b16.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":20000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b16.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-B17","author_id":"B17","name":"Gewand des Monsterjägers","rarity":"Episch","size":"2x3","price_gold":"25","effects":"+2 Kreaturenuntersuchung; +10 Pp Zustandsresistenz gegen analysierten Kreaturentyp; +15% Schaden gegen Gegner mit ermittelter Schwachstelle; Infofenster hebt bekannte Schwachstellen hervor.","art_direction":"Abgenutztes Leder und silberne Platten, Trophäen","asset_id":"item-ix-b17","filename":"item-ix-b17.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":12500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b17.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-B18","author_id":"B18","name":"Gewand der Runenmatrix","rarity":"Episch","size":"2x2","price_gold":"42","effects":"Vier Eckports: je Runenstein +5% Elementschaden und +5 Pp Widerstand; alle vier belegt +2 max Mana; geheime Runenformeln siehe Zusatzregister.","art_direction":"Blaue Robe mit vier goldenen Runenfassungen","asset_id":"item-ix-b18","filename":"item-ix-b18.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":21000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-b18.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B19","author_id":"B19","name":"Rüstung des Kristallsymbionten","rarity":"Episch","size":"2x3","price_gold":"46","effects":"Angrenzende magische Edelsteine +15% numerische Wirkung; Startschild +1 je unterschiedlichem Edelsteinelement max6; ab vier Elementen +10 Pp Zustandsresistenz.","art_direction":"Violettblaue Kristallwucherungen auf Silberstahl","asset_id":"item-ix-b19","filename":"item-ix-b19.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":23000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b19.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-B20","author_id":"B20","name":"Alchemistisches Trägergewand","rarity":"Episch","size":"2x3","price_gold":"30","effects":"Angrenzende Heil-/Manatränke +20% Wirkung; Bomben +15% Schaden; Angrenzende Giftphialen: 10% Chance auf einen zusätzlichen Giftstapel bei erfolgreicher Vergiftung; erster manuell benutzter Trank 10% nicht verbraucht.","art_direction":"Brauner Ledermantel mit farbigen Phiolen","asset_id":"item-ix-b20","filename":"item-ix-b20.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":15000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b20.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B21","author_id":"B21","name":"Rüstung der lebenden Schatten","rarity":"Episch","size":"2x2","price_gold":"48","effects":"Je leeres orthogonales Nachbarfeld +2% Schatten; ab 4 +1 Initiative; bei 8 leeren Feldern 10% Nahkampftreffer negieren; außerhalb nicht leer.","art_direction":"Rauchschwarzes Gewebe mit violetten Fäden","asset_id":"item-ix-b21","filename":"item-ix-b21.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":24000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-b21.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B22","author_id":"B22","name":"Die Eiserne Unsterblichkeit","rarity":"Legendär","size":"3x3","price_gold":"100","effects":"+15% physisch; je gegnerischem Angriff mit LP-Verlust Erinnerung max5, je +3 Pp physisch; ab4 Kritimmunität, ab5 Stunimmunität und +10 Pp Zustandsresistenz.","art_direction":"Antiker schwarzer Eisenpanzer mit Goldinschriften","asset_id":"item-ix-b22","filename":"item-ix-b22.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":50000,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-b22.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-B23","author_id":"B23","name":"Gewand des wandelnden Sternenhimmels","rarity":"Legendär","size":"2x3","price_gold":"110","effects":"+5 max Mana; +10% alle magischen Elemente; neuer eigener Hauptzauber-Elementtyp gibt Sternenpunkt; bei3 nächster offensiver Zauber +25%; bei6 unterschiedlichen einmalig +3 Mana; keine Dunkelheitsabzüge beim Zaubern.","art_direction":"Nachtblaue Robe mit Sternbildern und Goldstickerei","asset_id":"item-ix-b23","filename":"item-ix-b23.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":55000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b23.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-B24","author_id":"B24","name":"Rüstung des ungelebten Augenblicks","rarity":"Legendär","size":"2x3","price_gold":"125","effects":"+2 Initiative; +20% Chronomantie; 10% neuen negativen Zustand um1 Runde kürzen; einmal/Kampf Treffer mit >=30% max LP drohendem LP-Schaden halbieren für 3 Mana, kein Weltrollback.","art_direction":"Silberbronze-Uhrwerkpanzer mit Sanduhr","asset_id":"item-ix-b24","filename":"item-ix-b24.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":62500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-b24.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C01","author_id":"C01","name":"Münze des letzten Glücks","rarity":"Legendär","size":"1x1","price_gold":"45","effects":"Einmal/Spieltag geeignete gescheiterte Probe wiederholen; +1 Glück; je Nutzung 5% unglückliches narratives Ereignis binnen24 Spielstunden, DM kontextuell.","art_direction":"Goldmünze mit wechselndem Gesicht","asset_id":"item-ix-c01","filename":"item-ix-c01.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":22500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c01.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C02","author_id":"C02","name":"Prisma der gebrochenen Magie","rarity":"Episch","size":"1x1","price_gold":"28","effects":"+5% Magieschaden; Hauptangriffzauber 10% +1W4 Element aus magischen Items im 8-Felder-Kasten, zufällig je Instanz; unterschiedliche orthogonal angrenzende Elementrunen je +3 Pp max22%; Zusatz kann Combo auslösen.","art_direction":"Gebrochenes irisierendes Prisma","asset_id":"item-ix-c02","filename":"item-ix-c02.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":14000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c02.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C03","author_id":"C03","name":"Herz eines gefallenen Sterns","rarity":"Legendär","size":"2x2","price_gold":"90","effects":"+5 max Mana; +10% Licht/Arkan; nachts außer Kampf alle30 Spielmin +1 Mana; offensiver eigener Zauber 5% +1W8 Licht.","art_direction":"Sternfragment in goldener Fassung","asset_id":"item-ix-c03","filename":"item-ix-c03.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":45000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-c03.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C04","author_id":"C04","name":"Sanduhr der gestohlenen Sekunden","rarity":"Legendär","size":"1x2","price_gold":"65","effects":"+2 Initiative; 10% zu Kampfbeginn +1 Bewegung; einmal/Kampf nach eigener regulärer Bewegung +1 Feld; angrenzende Chronomantiefolianten je +5% Chronomantie max20.","art_direction":"Sanduhr mit rückwärts schwebenden Körnern","asset_id":"item-ix-c04","filename":"item-ix-c04.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":32500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-c04.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C05","author_id":"C05","name":"Flasche der unendlichen Leere","rarity":"Episch","size":"1x1","price_gold":"30","effects":"+10% Leere; 10% +1 Mana bei vollständig abgewehrtem feindlichem Magieangriff; ohne orthogonalen Nachbarn weitere +10% Leere.","art_direction":"Glasflasche mit lichtlosem Inneren","asset_id":"item-ix-c05","filename":"item-ix-c05.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":15000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c05.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C06","author_id":"C06","name":"Sturm im Glas","rarity":"Episch","size":"1x1","price_gold":"22","effects":"+10% Blitz; einmal/Kampf für3 Mana Gewitterzone auf gewähltem Feld 2 Runden, Gegner darin 1W4 Blitz/Runde; Windrune angrenzend +1 Runde.","art_direction":"Glas mit Miniaturgewitter","asset_id":"item-ix-c06","filename":"item-ix-c06.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":11000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c06.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C07","author_id":"C07","name":"Niemals erlöschende Glut","rarity":"Episch","size":"1x1","price_gold":"18","effects":"+10% Feuerresistenz und Brennend; entzündet geeignete Dinge außer Kampf, Wärmequelle; angrenzende Feuerwaffen/Feuerfolianten +5% Feuer.","art_direction":"Glühender Kohlenkern in Metallkäfig","asset_id":"item-ix-c07","filename":"item-ix-c07.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":9000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c07.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C08","author_id":"C08","name":"Träne des ewigen Winters","rarity":"Episch","size":"1x1","price_gold":"24","effects":"+15% Frostresistenz; +5 Pp Nasschance bei geeigneten Frostangriffen; 5% Nassdauer +1 Runde; kleine Wassermengen gefrieren außer Kampf.","art_direction":"Eisblauer tropfenförmiger Kristall","asset_id":"item-ix-c08","filename":"item-ix-c08.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":12000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c08.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C09","author_id":"C09","name":"Samen des ersten Baumes","rarity":"Legendär","size":"1x1","price_gold":"75","effects":"+10% Naturwirkung und erhaltene Heilung; wirksame magische Selbstheilung 10% +1W4 LP; je unterschiedliches angrenzendes Naturitem +2 max LP max8; Naturereignisse/Rituale.","art_direction":"Lebender alter Samen mit goldenem Herzlicht","asset_id":"item-ix-c09","filename":"item-ix-c09.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":37500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c09.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C10","author_id":"C10","name":"Feder des freien Himmels","rarity":"Episch","size":"1x1","price_gold":"20","effects":"+1 Initiative; +2 Akrobatik; -25% Fallschaden; 15% erzwungene Verschiebung widerstehen; weite Sprünge bei geeigneter Narration.","art_direction":"Silberweiße schwebende Feder","asset_id":"item-ix-c10","filename":"item-ix-c10.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":10000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c10.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C11","author_id":"C11","name":"Maske der tausend Gesichter","rarity":"Legendär","size":"2x1","price_gold":"80","effects":"+3 Täuschung, +2 Heimlichkeit, +15% Illusionswirkung; außer Kampf für3 Mana Erscheinung verändern exakt1 Spielstunde, auch im Gespräch Ablauf; keine Stimme/Erinnerung/Fähigkeiten kopiert.","art_direction":"Silbermaske mit überlagerten Gesichtskonturen","asset_id":"item-ix-c11","filename":"item-ix-c11.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":40000,"rectangularFootprint":[[0,0],[1,0]],"graphic":{"archiveMember":"Assets/item-ix-c11.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C12","author_id":"C12","name":"Tagebuch der ungeschriebenen Worte","rarity":"Episch","size":"1x2","price_gold":"25","effects":"+2 Ermittlungsproben; bewusst aktiviert tatsächlich wahrgenommene Gespräche aufzeichnen, wieder lesen, Beweisboard zuordnen.","art_direction":"Lederbuch mit schwebender Schreibfeder","asset_id":"item-ix-c12","filename":"item-ix-c12.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":12500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-c12.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C13","author_id":"C13","name":"Spiegel der verschwiegenen Wahrheit","rarity":"Legendär","size":"1x2","price_gold":"55","effects":"+2 Menschenkenntnis und Illusionsuntersuchung; symbolische eigene verdrängte Erinnerungen und emotionale/magische Spuren, kein Wahrheitsdetektor; 2% Wahnvorstellung (Nutzung als Trigger vorgeschlagen); nahtloser zunehmend surrealer Horror, Kämpfe möglich, Tod -> real 1 LP; ohne Kampf Ende nach30 Spielmin. Isolierter Weltzustand.","art_direction":"Antiker Silberspiegel mit unmöglicher Reflexion","asset_id":"item-ix-c13","filename":"item-ix-c13.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":27500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-c13.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C14","author_id":"C14","name":"Auge des vergessenen Gelehrten","rarity":"Episch","size":"1x1","price_gold":"32","effects":"+2 arkane Untersuchung und Wahrnehmung; Bücher/Folianten/Runen in gleicher Spalte je +1 Untersuchung max zusätzlich3; Hinweise auf reale magische Strukturen.","art_direction":"Kristallauge in goldener Gelehrtenfassung","asset_id":"item-ix-c14","filename":"item-ix-c14.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":16000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c14.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C15","author_id":"C15","name":"Flüsterohr","rarity":"Selten","size":"1x1","price_gold":"12","effects":"+2 akustische Wahrnehmung; leise Geräusche hinter dünnen Türen besser hören; +1 Heimlichkeit beim Lauschen; Lärm kann stören.","art_direction":"Silbernes Ohramulett mit violettem Kristall","asset_id":"item-ix-c15","filename":"item-ix-c15.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":2,"priceCopper":6000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c15.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C16","author_id":"C16","name":"Würfel des unberechenbaren Schicksals","rarity":"Legendär","size":"1x1","price_gold":"60","effects":"Einmal/Kampf für2 Mana W6: 1 eigener1W4 Arkan; 2 eine Runde verlangsamt; 3 heilt1W4; 4 +2 Mana; 5 Schild1W6; 6 Ziel2W6 Arkan. Reduzierte Werte Vorschlag.","art_direction":"Schwarzer Würfel mit Goldsymbolen","asset_id":"item-ix-c16","filename":"item-ix-c16.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":30000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c16.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C17","author_id":"C17","name":"Glocke der Totenstille","rarity":"Episch","size":"1x1","price_gold":"28","effects":"+10% Schattenresistenz; einmal/Kampf für3 Mana alle angrenzenden Gegner Resistenzprobe gegen Verängstigt; nekromantische Rituale außer Kampf.","art_direction":"Schwarze Bronzeglocke mit blasser Gravur","asset_id":"item-ix-c17","filename":"item-ix-c17.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":14000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c17.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C18","author_id":"C18","name":"Anker der Wirklichkeit","rarity":"Legendär","size":"2x2","price_gold":"70","effects":"+15% Arkan/Leere Resistenz; +15 Pp Illusionsresistenz; 20% magische Verschiebung widerstehen; vier unterschiedliche angrenzende Elemente weitere +10 Pp Arkan/Leere; geheim verhindert C13-Wahn bereits unentdeckt.","art_direction":"Metallanker mit stabilisierenden Kristallringen","asset_id":"item-ix-c18","filename":"item-ix-c18.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":35000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-c18.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C19","author_id":"C19","name":"Kelch des letzten Atemzugs","rarity":"Legendär","size":"1x2","price_gold":"85","effects":"+5 max LP; +10% erhaltene Heilung; 15% einmal/Kampf tödlichen Treffer mit1 LP überleben, Ladung verbraucht, erst volle Rast lädt erneut.","art_direction":"Goldkelch mit blassrotem Lebenslicht","asset_id":"item-ix-c19","filename":"item-ix-c19.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":42500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-c19.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C20","author_id":"C20","name":"Kette der gebundenen Seelen","rarity":"Episch","size":"1x2","price_gold":"35","effects":"+10% Blut/Schattenmagieschaden; besiegte Gegner 20% Seelenladung max5; je +2% Schattenmagie; alle5 verbrauchen für2W6 Heilung; kein Farmen erzeugter/reaktivierter Gegner.","art_direction":"Dunkle Kette mit fünf Seelenkapseln","asset_id":"item-ix-c20","filename":"item-ix-c20.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":17500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-c20.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C21","author_id":"C21","name":"Krone der vier Elemente","rarity":"Legendär","size":"2x2","price_gold":"95","effects":"Vier Eckanschlüsse magischer Elementitems je +5% entsprechender Schaden; vier unterschiedliche zusätzlich +3 max Mana, +10% Kombinationswirkung, +5 Pp Zustandsresistenz.","art_direction":"Schwebende Goldkrone mit vier Kristallen","asset_id":"item-ix-c21","filename":"item-ix-c21.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":47500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-c21.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C22","author_id":"C22","name":"Pendel des Gleichgewichts","rarity":"Episch","size":"1x2","price_gold":"32","effects":"Gleiches Element links/rechts gegenüber: +10% Schaden und +10 Pp Resistenz; auch oben/unten passendes Paar: +2 max Mana.","art_direction":"Symmetrisches Messingpendel","asset_id":"item-ix-c22","filename":"item-ix-c22.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":16000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-c22.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-C23","author_id":"C23","name":"Schwarze Perle der Einsamkeit","rarity":"Episch","size":"1x1","price_gold":"26","effects":"+5% Schatten; je leeres diagonales Nachbarfeld weitere +3%; alle4 leer +2 Initiative.","art_direction":"Einzelne schwarze Perle mit violettem Schimmer","asset_id":"item-ix-c23","filename":"item-ix-c23.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":13000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c23.webp","source":"canonical-zip"},"runtimeStatus":"RELEASED_HOST_VALIDATED","acquisitionEnabled":true},{"id":"IX-C24","author_id":"C24","name":"Knoten der verbundenen Schicksale","rarity":"Episch","size":"1x1","price_gold":"34","effects":"Ein gegenüberliegendes Paar gleicher Kategorie: Waffen je +10% Schaden, Folianten je +10% numerische Wirkung, Schilde je +10% Schutz, Werkzeuge je +1 Probe, Hextech je +10% Wirkung.","art_direction":"Verschlungener goldener Doppelknoten","asset_id":"item-ix-c24","filename":"item-ix-c24.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":17000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c24.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C25","author_id":"C25","name":"Kristall der wandernden Resonanz","rarity":"Legendär","size":"1x1","price_gold":"65","effects":"Position dynamisch: Ecke +10 Pp Zustandsresistenz; Zentrum +15% Wirkung angrenzender magischer Items; sonst Rand +2 Initiative; sonst innen +3 max Mana. Gerade Maße 2 mittlere Koordinaten pro Achse; unregelmäßige Formen offen.","art_direction":"Facettierter Kristall mit vierfarbigen Resonanzflächen","asset_id":"item-ix-c25","filename":"item-ix-c25.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":32500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c25.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-C26","author_id":"C26","name":"Kompass der Sehnsucht","rarity":"Episch","size":"1x1","price_gold":"25","effects":"+2 Orientierung; weist auf Orte eigener Erinnerungen, erlebte Geschichten, emotionale Questorte; zusätzlich romantisch relevante NPCs, eigene Sehnsucht nicht Gegenliebe, Abschirmung möglich.","art_direction":"Goldkompass mit herzförmiger Nadel","asset_id":"item-ix-c26","filename":"item-ix-c26.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":12500,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c26.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C27","author_id":"C27","name":"Kerze der vergangenen Stimmen","rarity":"Episch","size":"1x1","price_gold":"30","effects":"+2 Untersuchung magischer Spuren; für5 Mana fragmentarische akustische Echos tatsächlicher vergangener Ereignisse an geeigneten Orten; 5% Hinweis auf reale unheimliche Präsenz.","art_direction":"Schwarze Kerze mit bläulichweißer Flamme","asset_id":"item-ix-c27","filename":"item-ix-c27.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":15000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c27.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C28","author_id":"C28","name":"Schlüssel zur namenlosen Tür","rarity":"Legendär","size":"1x1","price_gold":"100","effects":"+2 Untersuchung rätselhafter magischer Türen; vibriert an geeigneten Orten; öffnet vorgesehene Geheimzugänge, optionale Geheimquests, keine Hauptquestumgehung.","art_direction":"Alter asymmetrischer Schlüssel mit fremdartiger Geometrie","asset_id":"item-ix-c28","filename":"item-ix-c28.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":50000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c28.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C29","author_id":"C29","name":"Musikdose des verlorenen Kindes","rarity":"Episch","size":"1x1","price_gold":"22","effects":"+10 Pp Furchtresistenz; +1 empathische Gespräche; beruhigt geeignete NPCs; reagiert auf Erinnerungsorte; optionale tragische Geschichte.","art_direction":"Alte Holzmusikdose mit winziger Figur","asset_id":"item-ix-c29","filename":"item-ix-c29.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":11000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-c29.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-C30","author_id":"C30","name":"Buch der ungelebten Leben","rarity":"Legendär","size":"2x2","price_gold":"125","effects":"+2 Weisheit; +15% Chronomantie; +3 max Mana; nach bedeutsamen Entscheidungen hypothetische alternative Entwicklungen und übersehene Möglichkeiten, kein Weltrollback.","art_direction":"Dicker Foliant mit sich verzweigenden Lichtseiten","asset_id":"item-ix-c30","filename":"item-ix-c30.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":62500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-c30.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-D01","author_id":"D01","name":"Herz der Maschine","rarity":"Legendär","size":"2x2","price_gold":"95","effects":"+3 max Mana; verbundene Hextech +10% Wirkung, geschlossener Kreislauf +25%; dann jede dritte kostenpflichtige Aktivierung -1 Mana; nur unterschiedliche Module +2 Initiative; geheim bei direkter Nachbarschaft B03 Startschild 2W6 ohne Mana als eigene Ausnahme vom 6-Punkte-Positionspool; B03 leitet den Ring, zählt nicht als verstärkbares Modul, kein Kreislauf nötig.","art_direction":"Großer Reaktor mit umlaufenden Messingleitungen","asset_id":"item-ix-d01","filename":"item-ix-d01.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":47500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-d01.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D02","author_id":"D02","name":"Waage der Gegensätze","rarity":"Episch","size":"1x1","price_gold":"42","effects":"Gegenüberliegende Items Distanz2: Feuer/Frost +15% beide Schaden; Licht/Schatten +10 Pp Zustandsresistenz; Natur/Blut +15% erhaltene Heilung; Erde/Wind +1 RK/+1 Initiative; Arkan/Leere +3 max Mana; zwei gültige Paare 10% Hauptzauber +1 Mana und +2 Proben gegen Fallen/Gleichgewicht/Rückstoß.","art_direction":"Schwebende Waage mit gegensätzlichen Kristallen","asset_id":"item-ix-d02","filename":"item-ix-d02.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":21000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-d02.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D03","author_id":"D03","name":"Truhe im Nichts","rarity":"Legendär","size":"2x2","price_gold":"80","effects":"Je zwei leere der12 umliegenden Felder +1 max Mana; ab4 +10% Leere, ab8 +10 Pp Zustandsresistenz, bei12 erster Hauptzauber -2 Mana; bei12 als Item aktivieren und nächsten gegnerischen Zauber vollständig neutralisieren (einmal/Kampf, kostenlos vorgeschlagen).","art_direction":"Schwarze Truhe mit lichtlosem Innenraum","asset_id":"item-ix-d03","filename":"item-ix-d03.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":40000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-d03.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D04","author_id":"D04","name":"Garten der Alchemistin","rarity":"Episch","size":"2x2","price_gold":"48","effects":"Saatgut erforderlich; Natur-Rune ermöglicht Wachstum, Licht +25% Wachstum, Wasser/Frost +20% Ertrag, Feuer hitzeliebende, Blut Blutkräuter, Schatten Nachtpflanzen, Giftphiole toxische Varianten; geeignete Versorgung Ernte alle24 Spielstunden, max1 gespeichert, geheime Pflanzen möglich.","art_direction":"Miniaturgewächshaus mit Messingrahmen und lebenden Pflanzen","asset_id":"item-ix-d04","filename":"item-ix-d04.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":24000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-d04.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D05","author_id":"D05","name":"Schmiede der kleinen Dinge","rarity":"Episch","size":"2x2","price_gold":"55","effects":"Angrenzende Waffe +1 Schaden je tatsächlich belegtem Feld max4; angrenzende Rüstung ab6 belegten Feldern +1 RK; 1x1 Werkzeuge +1 Probe; Waffe/Rüstung/Werkzeug zusammen +10% geeignete Schmiedearbeit.","art_direction":"Winziger Amboss mit schwebendem Hammer","asset_id":"item-ix-d05","filename":"item-ix-d05.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":27500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-d05.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D06","author_id":"D06","name":"Schachbrett des Strategen","rarity":"Legendär","size":"2x2","price_gold":"75","effects":"Globales Schachbrett nach Rasterkoordinaten; Waffen mehrheitlich dunkle Felder je +3% Waffenschaden max15; magische Items mehrheitlich helle je +3% Magieschaden max15; Gleichstand kein Bonus; ab3 je Gruppe +2 Initiative.","art_direction":"Miniaturschachbrett mit selbstbewegten Goldfiguren","asset_id":"item-ix-d06","filename":"item-ix-d06.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":37500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-d06.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D08","author_id":"D08","name":"Hand des Sammlers","rarity":"Episch","size":"1x1","price_gold":"40","effects":"Verschiedene angrenzende Seltenheiten kumulativ: 1 +5% Goldfund,2 +5% Beute,3 +1 Initiative,4 +2 max Mana; geheim vier gleiche stattdessen +10% Verkaufserlös dieser Seltenheit; kein garantierter Arbitragegewinn.","art_direction":"Goldhand mit bunten Edelsteinen","asset_id":"item-ix-d08","filename":"item-ix-d08.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":20000,"rectangularFootprint":[[0,0]],"graphic":{"archiveMember":"Assets/item-ix-d08.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-D09","author_id":"D09","name":"Polarisator der Materie","rarity":"Legendär","size":"1x3","price_gold":"90","effects":"Spiegelbildlich angeordnete Formen gleicher Kategorie je +15% numerische Wirkung; gleiches Element +10 Pp Resistenz; verschieden je +10% Elementschaden; identische Items 5% zulässigen Effekt halb wiederholen, keine Kopie/Verbrauchsgüter/Extraaktionen/legendären Einmaleffekte.","art_direction":"Länglicher polarisierender Kristallspiegel in Metallrahmen","asset_id":"item-ix-d09","filename":"item-ix-d09.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":45000,"rectangularFootprint":[[0,0],[0,1],[0,2]],"graphic":{"archiveMember":"Assets/item-ix-d09.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-D10","author_id":"D10","name":"Unvollendetes Vermächtnis","rarity":"Legendär","size":"2x2","price_gold":"125","effects":"Sechs erlernbare Pfade, Anforderungen und kumulative Novize/Adept/Meister-Boni siehe Zusatzregister; 20/60/150 legitime Nutzungen vorgeschlagen; Fortschritt pro Instanz, aktuell erfüllter Pfad aktiv, Wahl außer Kampf; alle sechs Meister vorgeschlagen -> geheim +2 alle Grundattribute und zwei erfüllte Pfade gleichzeitig.","art_direction":"Verschachtelte goldene Rahmen mit sechs leeren Runenfassungen","asset_id":"item-ix-d10","filename":"item-ix-d10.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":62500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"archiveMember":"Assets/item-ix-d10.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-F01","author_id":"F01","name":"Eidbrecher","rarity":"Legendär","size":"2x4","price_gold":"115","effects":"Zweihandschwert +15% physisch; +10% gegen höhere RK als eigene; Treffer gleicher Gegner Bruchmarke max3 je -1 effektive RK gegen Waffe; bei3 erfolgreicher Treffer verbraucht Marken optional +2W6 physisch, geheim B02 angrenzend +1W6 Licht; weiterer Treffer bei3 5% Angst: 2 Felder Rückzug, nächster Zug keine freiwillige Bewegung, erhöhte Patzerchance (10 Pp Vorschlag).","art_direction":"Zweihandschwert mit gebrochenem Kronenwappen","asset_id":"item-ix-f01","filename":"item-ix-f01.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":57500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2],[0,3],[1,3]],"graphic":{"archiveMember":"Assets/item-ix-f01.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F02","author_id":"F02","name":"Hungrige Witwe","rarity":"Legendär","size":"1x2","price_gold":"85","effects":"Dolch +2 Heimlichkeit; +15% gegen Vergiftete; +10 Pp Blutung; Krit 10% bestehendes Gift +1 Runde; gegen zugleich Gift/Blutung +1W4 Schatten; geheim B05 angrenzend +5 Pp Krit gegen Geblendete.","art_direction":"Dunkler Dolch mit spinnennetzartiger Gravur","asset_id":"item-ix-f02","filename":"item-ix-f02.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":42500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-f02.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F03","author_id":"F03","name":"Donnermorgenstern von Messingstadt","rarity":"Legendär","size":"3x3","price_gold":"125","effects":"Kriegshammer +10% physisch/+15% Blitz; regulärer Treffer Ladung max3; bei3 Entladung +2W6 Blitz,20% Stun, angrenzende weitere Gegner1W4 Blitz; geheim A06 angrenzend 15% Treffer gibt2 statt1 Ladung; geheim Herz der Maschine D01 angrenzend (A09 zählt nicht) 5% Betäubung bei Angriff.","art_direction":"Kettenmorgenstern mit Stachelkopf, goldener Fassung und Funken; Mechanik unverändert.","asset_id":"item-ix-f03","filename":"item-ix-f03.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":62500,"rectangularFootprint":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"graphic":{"archiveMember":"Assets/item-ix-f03.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F04","author_id":"F04","name":"Letzter Horizont","rarity":"Legendär","size":"1x4","price_gold":"95","effects":"Langbogen +2 Wahrnehmung, +10% Fernkampf, +10 Pp Markiert; ohne Bewegung im Zug +2 Trefferwurf; vorherige eigene Züge ohne Angriff je Fokus max3, nächster erfolgreicher Schuss je +15% Schaden verbraucht alle; geheim B15 Meisterschussabzug 15 statt30%. B15-Synergie verwendet die autorisierte dynamische Meisterschuss-Schwelle.","art_direction":"Langer Bogen mit Horizontgravur","asset_id":"item-ix-f04","filename":"item-ix-f04.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":47500,"rectangularFootprint":[[0,0],[0,1],[0,2],[0,3]],"graphic":{"archiveMember":"Assets/item-ix-f04.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F05","author_id":"F05","name":"Drachenatem MK VII","rarity":"Legendär","size":"2x3","price_gold":"140","effects":"Hextech-Feuerwaffe +10% regulärer Schaden; zwei Munitionsports, Doppelschuss verbraucht beide; gleiches Element +25% Elementschaden, verschieden beide regulären Wirkungen; geheim A08 Ausbreitung40 statt30%; geheim A14: Feuermunition +25% Schaden, Frost 10% Durchdringung weiterer Gegner hinter Ziel1W4, Schatten -1 max Mana pro Treffer bis Kampfende min0, Blitz blendet alle angrenzenden weiteren Gegner.","art_direction":"Fantasy-Messingwaffe mit zwei farbigen Kristallkammern","asset_id":"item-ix-f05","filename":"item-ix-f05.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":70000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-f05.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F06","author_id":"F06","name":"Stab der elften Wahrheit","rarity":"Legendär","size":"1x4","price_gold":"130","effects":"Magierstab +4 max Mana/+10% Magieschaden; elf Elemente dauerhaft durch erste erfolgreiche eigene Zauber entdecken; ab3 +10% Combo, ab6 weitere+2 max Mana, ab9 +10 Pp alle magischen Resistenzen, ab11 einmal/Kampf Hauptzauber -1 Mana; geheim B23 angrenzend nur2 statt3 Sternenpunkte für Verstärkung.","art_direction":"Stab mit elf Kristallen im Ring","asset_id":"item-ix-f06","filename":"item-ix-f06.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":65000,"rectangularFootprint":[[0,0],[0,1],[0,2],[0,3]],"graphic":{"archiveMember":"Assets/item-ix-f06.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F07","author_id":"F07","name":"Lanze des unbewegten Berges","rarity":"Legendär","size":"1x4","price_gold":"100","effects":"Speer/Lanze +10% Schaden, +1 RK, +2 Proben gegen Verschiebung; Konter gegen Gegner der unmittelbar vorher2 Felder heranlief +1W6 physisch; Sperrstellung kostet reguläre Aktion, erster freiwillig Nahkampf betretender Gegner Lanzenangriff, bei Treffer regulär und25% Rückstoß1 Feld, endet; geheim B09 während Stellung weitere+2 RK.","art_direction":"Schwere steinverzierte Lanze","asset_id":"item-ix-f07","filename":"item-ix-f07.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":50000,"rectangularFootprint":[[0,0],[0,1],[0,2],[0,3]],"graphic":{"archiveMember":"Assets/item-ix-f07.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F08","author_id":"F08","name":"Seelenspalter","rarity":"Legendär","size":"2x3","price_gold":"110","effects":"Streitaxt +15% physisch/+10% Schatten; je mit Axt besiegtem Gegner Seelenladung max5, je +3% Waffenschaden; Entladung alle je1W4 Schatten, bei5 zusätzlich25% Furcht; geheim C20 volle Entladung heilt1W6, getrennte Speicher; alternativer Axtwirbel alle Gegner im Nahkampf, regulärer Schaden+2W4-1 gleichmäßig gerundet auf tatsächlich getroffene Ziele, Kills geben Ladungen; Rundung offen.","art_direction":"Dunkle Streitaxt mit fünf Seelenrunen","asset_id":"item-ix-f08","filename":"item-ix-f08.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":55000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-f08.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F09","author_id":"F09","name":"Schild der tausend Gegenschläge","rarity":"Legendär","size":"2x3","price_gold":"105","effects":"Kampfschild +2 RK zusätzlich Klasse, +10% physisch; physischer Treffer vollständig absorbiert gibt Vergeltung max5; Schildangriff verbraucht alle je1W4 Wucht, ab3 20% Rückstoß1 Feld; geheim B22 je Erinnerung Kapazität+1 max10.","art_direction":"Schwerer segmentierter Schild mit Vergeltungsrunen","asset_id":"item-ix-f09","filename":"item-ix-f09.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":52500,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"graphic":{"archiveMember":"Assets/item-ix-f09.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F10","author_id":"F10","name":"Klinge der ungelebten Zukunft","rarity":"Legendär","size":"1x4","price_gold":"150","effects":"Langschwert +2 Initiative, +15% Arkan, +10% Chronomantie; Treffer10% speichert50% tatsächlich verursachten Schaden als Echo zu Beginn nächstem Gegnerzug; geheim B24 Chance15%; zusätzlich A24 angrenzend Echo10% geeigneten negativen Zustand +1 Runde.","art_direction":"Schwert mit zeitversetzten blauen Klingensilhouetten","asset_id":"item-ix-f10","filename":"item-ix-f10.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":75000,"rectangularFootprint":[[0,0],[0,1],[0,2],[0,3]],"graphic":{"archiveMember":"Assets/item-ix-f10.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-F11","author_id":"F11","name":"Horizontbrecher MK IX","rarity":"Legendär","size":"1x5","price_gold":"165","effects":"Hextech-Scharfschützengewehr +15% Feuerwaffenschaden,+2 Wahrnehmung, ab4 Feldern +10 Pp Krit, angrenzende Gegner -20% Schaden; angrenzende Hextech je +5% Munitionswirkung max20; Zug ohne Angriff/Bewegung visiert Ziel an Ladung max3 je +5 Pp Treffer/+15% Schaden, bei3 ignoriert25% Elementresistenz und20% weiterer Gegner auf Linie mit50% Schaden, Schuss verbraucht alle; Munition und Geheimsynergien siehe Zusatzregister. B15-Synergie verwendet die autorisierte dynamische Meisterschuss-Schwelle.","art_direction":"Lange fantastische Messing-Kristall-Präzisionswaffe mit arkaner Linse","asset_id":"item-ix-f11","filename":"item-ix-f11.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":4,"priceCopper":82500,"rectangularFootprint":[[0,0],[0,1],[0,2],[0,3],[0,4]],"graphic":{"archiveMember":"Assets/item-ix-f11.webp","source":"canonical-zip"},"runtimeStatus":"RELEASE_CANDIDATE","acquisitionEnabled":true},{"id":"IX-H01","author_id":"H01","name":"Siegel des ungeschriebenen Vertrages","rarity":"Episch","size":"1x1","price_gold":"35","effects":"+2 Verhandlung; freiwilligen Vertrag besiegeln, Parteien an Frist/Bedingungen erinnern, bei bewusstem Bruch Verfärbung; kein Zwang/Ort/Gedanken; geheim C12 angrenzend ausgesprochene Bedingungen aufzeichnen.","art_direction":"Silberner Siegelring mit wandelnder Gravur","asset_id":"item-ix-h01","filename":"item-ix-h01.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":3,"priceCopper":17500,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h01.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H02","author_id":"H02","name":"Brosche der höfischen Etikette","rarity":"Selten","size":"1x1","price_gold":"16","effects":"+2 Etikette; warnt vor Fauxpas, unpassender Kleidung/Anrede; negative Kleidungs-Etikette um1 reduzieren, keine geheimen Vorlieben.","art_direction":"Goldbrosche mit filigranem Ornament","asset_id":"item-ix-h02","filename":"item-ix-h02.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":2,"priceCopper":8000,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h02.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H03","author_id":"H03","name":"Laterne der verlorenen Spuren","rarity":"Episch","size":"1x2","price_gold":"32","effects":"+2 Spurenverfolgung; für2 Mana10 Spielmin reale schwache Spuren hervorheben; +10% Reichweite visueller Untersuchung im Dunkeln; angrenzende Runen Erde Boden/Fußspuren, Blut Blutspuren, Arkan Magiereste, Natur Tiere/Pflanzen, Frost Feuchte/Kondensation.","art_direction":"Laterne mit violetter Flamme","asset_id":"item-ix-h03","filename":"item-ix-h03.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"VORHANDEN","rarityIndex":3,"priceCopper":16000,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"archiveMember":"Assets/item-ix-h03.webp","source":"canonical-zip"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H04","author_id":"H04","name":"Kartographennadel","rarity":"Episch","size":"1x1","price_gold":"28","effects":"+2 Orientierung; zeichnet erkundete Bereiche/Zugänge/Türen/Gelände auf Pergament; warnt bei unbemerkter Rückkehr; geheim bei realer Raumverzerrung unkontrolliertes Drehen; C13 zeichnet falsche wahrgenommene Welt, kein Schutz.","art_direction":"Feine magische Kartographenfeder","asset_id":"item-ix-h04","filename":"item-ix-h04.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":3,"priceCopper":14000,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h04.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H05","author_id":"H05","name":"Schatulle der persönlichen Erinnerungen","rarity":"Episch","size":"2x2","price_gold":"38","effects":"Vier kleine persönliche Erinnerungsstücke mit Herkunft/NPC-Zuordnung; +1 passende Empathieprobe; Gesprächsoptionen und gelegentliche Rast-Rückblenden; geheim C26 angrenzend Resonanz auf passenden NPC ausrichten, kein Zuneigungszwang.","art_direction":"Holzschatulle mit vier Samtfächern","asset_id":"item-ix-h05","filename":"item-ix-h05.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":3,"priceCopper":19000,"rectangularFootprint":[[0,0],[1,0],[0,1],[1,1]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h05.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H06","author_id":"H06","name":"Münze des zweiten Angebots","rarity":"Episch","size":"1x1","price_gold":"30","effects":"+2 Handel/Verhandlung; einmal/NPC/Spieltag nach Fehlschlag alternatives Angebot (Waren/Dienst/Gefallen/Information); erfolgreicher Alternativhandel10% weiteres tatsächlich verfügbares Angebot; Budget/Bestand/Autonomie gelten.","art_direction":"Händlermünze mit zwei unterschiedlichen Handelszeichen","asset_id":"item-ix-h06","filename":"item-ix-h06.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":3,"priceCopper":15000,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h06.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H07","author_id":"H07","name":"Faden des sicheren Heimwegs","rarity":"Legendär","size":"1x1","price_gold":"65","effects":"Außer Kampf2 Mana Start markieren, begangenen Weg aufzeichnen; +2 Orientierung Rückweg; Warnung bei erfassbarer Blockade; einmal/Spieltag +2 Fluchtprobe auf aufgezeichnetem Weg, kein Teleport/automatische Flucht.","art_direction":"Spule mit goldenem Faden","asset_id":"item-ix-h07","filename":"item-ix-h07.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":4,"priceCopper":32500,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h07.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H08","author_id":"H08","name":"Amulett des stillen Friedens","rarity":"Episch","size":"1x1","price_gold":"35","effects":"+2 Deeskalation; +10 Pp Furchtresistenz; zusätzlicher Beschwichtigungsversuch vor Kampf; einmal/Spieltag erfolgreiche Deeskalation20% freiwillige Offenlegung Konfliktgrund; freiwillige Gesprächspause im Kampf bei geeigneten Gegnern.","art_direction":"Zwei silberne Hände um warmen Kristall","asset_id":"item-ix-h08","filename":"item-ix-h08.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":3,"priceCopper":17500,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h08.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H09","author_id":"H09","name":"Rabe aus schwarzem Glas","rarity":"Legendär","size":"1x2","price_gold":"75","effects":"Für3 Mana schriftliche Nachricht an bekannten NPC mit bekanntem/auffindbarem Ort, tatsächliche Reisezeit, Empfänger autonom, abfangbar/Barrieren; kein Späher, kein Empfängergerät nötig.","art_direction":"Schwarzglas-Rabenfigur mit silbernem Schnabel","asset_id":"item-ix-h09","filename":"item-ix-h09.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":4,"priceCopper":37500,"rectangularFootprint":[[0,0],[0,1]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h09.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false},{"id":"IX-H10","author_id":"H10","name":"Taschenuhr der verpassten Gelegenheiten","rarity":"Legendär","size":"1x1","price_gold":"85","effects":"+1 Initiative,+10% Chronomantie; Hinweise auf bekannte Termine/Fristen; einmal/7 Spieltage nach gerade verpasster Gelegenheit reale alternative Handlungsmöglichkeit, keine Zeitumkehr/harten Fristen; geheim C30 angrenzend gelegentliche hypothetische Alternative.","art_direction":"Alte Taschenuhr mit mehreren rückwärts laufenden Zeigern","asset_id":"item-ix-h10","filename":"item-ix-h10.webp","status":"DESIGN_KONSOLIDIERT_HOST_OFFEN","graphic_status":"FEHLT","rarityIndex":4,"priceCopper":42500,"rectangularFootprint":[[0,0]],"graphic":{"path":"integration/item-expansion/v1.5/assets/item-ix-h10.webp","source":"v1.5"},"runtimeStatus":"BLOCKED_HOST_EFFECTS","acquisitionEnabled":false}];
const byId=Object.fromEntries(catalog.map(x=>[x.id,x]));
function get(id){return Object.prototype.hasOwnProperty.call(byId,id)?JSON.parse(JSON.stringify(byId[id])):null}
function canAcquire(id){return Boolean(get(id)?.acquisitionEnabled)}

// Phase 3B: pure passive modifier projection. No item acquisition or combat triggers.
const magicalElements=["feuer","frost","blitz","erde","wind","natur","licht","schatten","blut","leere","arkan"];
const passiveTable={
 "IX-A14":{elRes:{frost:5}},
 "IX-A19":{init:1},
 "IX-C07":{elRes:{feuer:10},dot:{burning:10}},
 "IX-B01":{elRes:{phys:5}},
 "IX-B02":{elRes:{licht:10,schatten:10}},
 "IX-B04":{mana:4},
 "IX-B05":{check:{Heimlichkeit:2},elRes:{schatten:15}},
 "IX-B06":{elRes:{feuer:20}},
 "IX-B07":{elRes:{frost:25},init:-1},
 "IX-B08":{elRes:{blitz:15},init:2},
 "IX-B09":{elRes:{erde:20}},
 "IX-B10":{elRes:{natur:20}},
 "IX-B11":{elRes:{wind:15},init:1},
 "IX-B12":{elRes:{schatten:20},elPct:{licht:15}},
 "IX-B13":{elRes:{blut:20}},
 "IX-B14":{init:1},
 "IX-B15":{check:{Wahrnehmung:2}},
 "IX-B16":{elRes:{phys:10,...Object.fromEntries(magicalElements.map(e=>[e,10]))},init:-2},
 "IX-B22":{elRes:{phys:15}},
 "IX-B23":{mana:5,elPctAll:10},
 "IX-B24":{init:2},
 "IX-C03":{mana:5,elPct:{licht:10,arkan:10}},
 "IX-C04":{init:2},
 "IX-C05":{elPct:{leere:10}},
 "IX-C06":{elPct:{blitz:10}},
 "IX-C08":{elRes:{frost:15}},
 "IX-C09":{elPct:{natur:10}},
 "IX-C10":{init:1,check:{Akrobatik:2}},
 "IX-C11":{check:{Täuschung:3,Heimlichkeit:2}},
 "IX-C14":{check:{Wahrnehmung:2}},
 "IX-C17":{elRes:{schatten:10}},
 "IX-C18":{elRes:{arkan:15,leere:15}},
 "IX-C19":{hp:5},
 "IX-C23":{elPct:{schatten:5}},
 "IX-C30":{mana:3},
 "IX-F02":{check:{Heimlichkeit:2}},
 "IX-F04":{check:{Wahrnehmung:2}},
 "IX-F06":{mana:4},
 "IX-F07":{ac:1},
 "IX-F09":{ac:2},
 "IX-F10":{init:2},
 "IX-F11":{check:{Wahrnehmung:2}},
 "IX-H02":{check:{Etikette:2}},
 "IX-H10":{init:1}
};
function passiveEffects(id){return Object.prototype.hasOwnProperty.call(passiveTable,id)?JSON.parse(JSON.stringify(passiveTable[id])):{}}
function passiveModifiers(items){
 const seen=new Set(),out=[];
 for(const it of items||[]){
  if(!it||it.placed!==true||typeof it.uid!=="string"||!it.uid||seen.has(it.uid))continue;
  if(!Object.prototype.hasOwnProperty.call(passiveTable,it.def))continue;
  seen.add(it.uid);out.push({uid:it.uid,id:it.def,fx:passiveEffects(it.def)});
 }return out;
}
// Context-specific effects stay separate from unconditional addFx projection.
// Heavy armor classification, poison resistance, chronomancy, spell-only damage,
// healing rounding, and event windows require explicit host mapping.


// Phase 3B context helpers; pure queries, no RNG or save mutation.
// Persistent knowledge projection. Only host-confirmed evidence may add entries.
const knowledgeKinds=Object.freeze(["creature","weakness","item","recipe","location","magic","mastery"]);
function knowledgeId(v){return typeof v==="string"&&v.length>0&&v.length<=128&&v.trim()===v;}
function knowledgeState(old={}){
 const out={};
 for(const k of knowledgeKinds)out[k]=Array.isArray(old?.[k])?[...new Set(old[k].filter(knowledgeId))]:[];
 return out;
}
function knowledgeTransition(old,event={},definitions=[]){
 const out=knowledgeState(old);
 if(event?.hostConfirmed!==true||event?.success!==true||!Array.isArray(definitions))return out;
 for(const d of definitions){
  if(!d||!knowledgeKinds.includes(d.kind)||typeof d.field!=="string"||!Object.prototype.hasOwnProperty.call(event,d.field)||!knowledgeId(event[d.field]))continue;
  const when=d.when??{};
  if(!when||typeof when!=="object"||Array.isArray(when)||!Object.entries(when).every(([k,v])=>Object.prototype.hasOwnProperty.call(event,k)&&event[k]===v))continue;
  if(!out[d.kind].includes(event[d.field]))out[d.kind].push(event[d.field]);
 }
 return out;
}
function hasKnowledge(state,kind,id){
 return knowledgeKinds.includes(kind)&&knowledgeId(id)&&Array.isArray(state?.[kind])&&state[kind].includes(id);
}
const creatureKnowledgeDefinitions=Object.freeze([
 Object.freeze({kind:"creature",field:"creatureType",when:Object.freeze({skill:"Tierkunde",context:"creature-investigation"})}),
 Object.freeze({kind:"weakness",field:"targetId",when:Object.freeze({skill:"Tierkunde",context:"creature-investigation",weaknessConfirmed:true})})
]);
function monsterHunterKnowledge(old={},event={}){
 const state=knowledgeTransition({creature:old?.knownTypes,weakness:old?.knownWeaknessTargets},{...event,success:event?.probeOk===true},creatureKnowledgeDefinitions);
 return {knownTypes:state.creature,knownWeaknessTargets:state.weakness};
}
function monsterHunterBonus(items,{creatureType,knownTypes=[],targetId,knownWeaknessTargets=[]}={}){
 const active=activeArmor(items,"B17"),state={creature:knownTypes,weakness:knownWeaknessTargets};
 return {conditionResistance:active&&hasKnowledge(state,"creature",creatureType)?10:0,damagePct:active&&hasKnowledge(state,"weakness",targetId)?15:0};
}
function activeArmor(items,id){return (items||[]).some(i=>i&&i.placed===true&&i.def==="IX-"+id)}
function armorContext(items,ctx={}){
 const fx={elRes:{},ac:0,init:0};
 if(activeArmor(items,"B01")&&ctx.otherHeavyArmor===false)fx.init++;
 if(activeArmor(items,"B09")&&ctx.previousTurnMoved===false)fx.ac++;
 if(activeArmor(items,"B16")){
  if(Number.isInteger(ctx.adjacentEnemies)&&ctx.adjacentEnemies>=0)fx.ac+=Math.min(3,ctx.adjacentEnemies);
  if(Number.isFinite(ctx.hp)&&Number.isFinite(ctx.maxHp)&&ctx.maxHp>0&&ctx.hp<ctx.maxHp*.25)fx.elRes.phys=10;
 }
 return fx;
}
function armorConditionResistance(items,key){return itemMechanicValue(items,"conditionResistance",{key})}
function armorHealing(items,n){return Number.isFinite(n)&&n>0?Math.round(n*(1+itemMechanicValue(items,"healingPct")/100)):n}
function armorDamageFactor(items,{element,conditions={},spell=false,hp,maxHp}={}){
 const context={element,burning:Boolean(conditions.burning),chilled:Boolean(conditions.chilled),spell:Boolean(spell),belowHalfHp:Number.isFinite(hp)&&maxHp>0&&hp<maxHp*.5};
 return 1+itemMechanicValue(items,"damagePct",context)/100;
}


// Phase 3C: combat-scoped, serializable activation ledger.
// No mutation on failed eligibility; no implicit recursive activation.
// A24: duration changes are explicit, bounded to host-supported effects.
function chronometricPlan({positive,negative,used=false,active=false}={}){
 if(!active||used)return null;
 const extend=positive&&["buff","halve"].includes(positive.key)&&Number.isSafeInteger(positive.turns)&&positive.turns>0&&positive.turns<Number.MAX_SAFE_INTEGER?{key:positive.key,turns:positive.turns+1}:null;
 const shorten=negative&&["burning","poisoned","bleeding"].includes(negative.key)&&Number.isSafeInteger(negative.turns)&&negative.turns>0?{key:negative.key,turns:negative.turns-1}:null;
 return extend||shorten?{extend,shorten,cost:2}:null;
}
// Shared activation history: plans only; caller owns combat scope and commits.
function cooldownPlan(previous,{round,root,cooldown=null}={}){
 if(!Number.isInteger(round)||round<1||!root||cooldown!==null&&(!Number.isInteger(cooldown)||cooldown<1))return null;
 if(previous&&(!Number.isInteger(previous.round)||previous.round<1||!Array.isArray(previous.roots)||cooldown===null||round-previous.round<cooldown||previous.roots.includes(root)))return null;
 return {round,roots:[...(previous?.roots||[]),root]};
}
function activationPlan(ledger,{id,uid,round,cost=0,mana=0,root,manual=true,legal=true,cooldown=null}={}){
 if(!id||!uid||!root||!Number.isInteger(round)||round<1||!Number.isInteger(cost)||cost<0||!resourceCostPlan({cost,available:mana})||!manual||!legal)return null;
 if(cooldown!==null&&(!Number.isInteger(cooldown)||cooldown<1))return null;
 const key=id+":"+uid,prev=ledger&&Object.prototype.hasOwnProperty.call(ledger,key)?ledger[key]:null;
 const entry=cooldownPlan(prev,{round,root,cooldown});
 return entry?{key,entry,cost}:null;
}
// Typed charge pools retain the identity and order of each stored charge.
function typedChargeTransition(previous,{capacity,allowed,add=[],consume=0,reset=false}={}){
 if(!Number.isInteger(capacity)||capacity<1||capacity>100||!Array.isArray(allowed)||!Array.isArray(add)||!Number.isInteger(consume)||consume<0||typeof reset!=="boolean")return null;
 const before=Array.isArray(previous)?previous.slice():[];
 if(before.length>capacity||!before.every(x=>allowed.includes(x))||!add.every(x=>allowed.includes(x)))return null;
 const filled=[...(reset?[]:before),...add].slice(0,capacity);
 if(consume>filled.length)return null;
 return {before,after:filled.slice(consume),consumed:filled.slice(0,consume)};
}
function hexCharge(old,element){
 const charges=Array.isArray(old)?old.slice():[];
 if(charges.length>=3||!magicalElements.includes(element))return charges;
 return typedChargeTransition(charges,{capacity:3,allowed:magicalElements,add:[element]})?.after||charges;
}
const dischargeConditions=Object.freeze({feuer:"burning",frost:"wet",blitz:"stunned",erde:"slowed",wind:"slowed",natur:"poisoned",licht:"blinded",schatten:"feared",blut:"bleeding",leere:"madness",arkan:"marked"});
function dischargePlan(charges,{legal=false,resistance=0}={},choose=xs=>xs[0],roll=()=>1){
 if(!legal)return null;const p=hexDischarge(charges,choose);if(!p)return null;
 const condition=dischargeConditions[p.element];if(!condition)return null;
 return {...p,condition,resisted:roll()<Math.max(0,Math.min(100,resistance))/100};
}
function poisonStackPlan({adjacent=false,manual=false,alive=false,poisoned=false}={},roll=()=>1){
 if(!adjacent||!manual||!alive||!poisoned)return null;
 return mechanicProc({eligible:true,chance:.1},roll)?{ticks:2}:null;
}
function poisonStackTick(ticks,{alive=false,poisoned=false}={},die=()=>1){
 if(!alive||!poisoned||!Number.isInteger(ticks)||ticks<1)return {remaining:0,damage:0};
 return {remaining:Math.min(2,ticks)-1,damage:Math.max(1,Math.min(4,Math.floor(die())))};
}
// Shared probability gate: no RNG consumption for ineligible or guaranteed events.
function mechanicProc({eligible=false,chance=0}={},roll=Math.random){
 if(!eligible||!Number.isFinite(chance)||chance<=0)return false;
 if(chance>=1)return true;
 return roll()<chance;
}
// Declarative event planning: validated descriptors only; host commits effects.
// Shared condition transition, independent of source. Resistance and immunity are host decisions.
function conditionTransition(previous,{type,condition,rounds=1,maxRounds=5}={}){
 const valid=["burning","wet","stunned","slowed","poisoned","blinded","feared","bleeding","madness","marked","chilled","frozen"];
 if(!valid.includes(condition)||!Number.isInteger(maxRounds)||maxRounds<1||maxRounds>100)return null;
 const old=Number.isInteger(previous)&&previous>0?previous:0;
 if(type==="removeCondition")return {condition,before:old,after:0,changed:old>0};
 if(!Number.isInteger(rounds)||rounds<1||rounds>maxRounds)return null;
 let after;
 if(type==="applyCondition")after=Math.max(old,rounds);
 else if(type==="extendCondition")after=old?Math.max(old,Math.min(maxRounds,old+rounds)):0;
 else if(type==="shortenCondition")after=Math.max(0,old-rounds);
 else return null;
 return {condition,before:old,after,changed:old!==after};
}
function mechanicEventPlan(def,event={},roll=Math.random){
 if(!def||typeof def.trigger!=="string"||!def.trigger||event.trigger!==def.trigger||event.secondary===true||event.manual!==true||event.legal!==true)return null;
 const when=def.when===undefined?{}:def.when;
 if(!when||typeof when!=="object"||Array.isArray(when)||!Object.entries(when).every(([k,v])=>Object.prototype.hasOwnProperty.call(event,k)&&(Array.isArray(v)?v.includes(event[k]):v===event[k])))return null;
 if(!Array.isArray(def.effects)||!def.effects.length)return null;
 const effects=[];
 for(const e of def.effects){
  if(!e||typeof e!=="object")return null;
  if(e.type==="bonusDamage"&&Array.isArray(e.dice)&&e.dice.length===2&&Number.isInteger(e.dice[0])&&e.dice[0]>=1&&e.dice[0]<=20&&[4,6,8,10,12,20].includes(e.dice[1])&&["phys",...magicalElements].includes(e.element))effects.push({type:e.type,dice:e.dice.slice(),element:e.element});
  else if(["applyCondition","extendCondition","shortenCondition","removeCondition"].includes(e.type)&&conditionTransition(1,{type:e.type,condition:e.condition,rounds:e.rounds,maxRounds:5})&&(e.type==="removeCondition"||Number.isInteger(e.rounds)))effects.push(e.type==="removeCondition"?{type:e.type,condition:e.condition}:{type:e.type,condition:e.condition,rounds:e.rounds});
  else if(e.type==="negateHit"&&event.trigger==="onIncomingHit"&&event.hit===true)effects.push({type:e.type});
  else return null;
 }
 if(!mechanicProc({eligible:true,chance:def.chance===undefined?1:def.chance},roll))return null;
 return {effects};
}
// Shared defensive event: identical protection sources do not multiply rolls.
const defensiveEventDefinitions=Object.freeze({
 shadowMelee:Object.freeze({trigger:"onIncomingHit",chance:.1,when:Object.freeze({melee:true}),effects:Object.freeze([Object.freeze({type:"negateHit"})])})
});
function shadowMeleeNegation(items,{eligible=false,b21Negate=false}={},roll=Math.random){
 if(!eligible||!(activeArmor(items,"B05")||b21Negate))return false;
 return !!mechanicEventPlan(defensiveEventDefinitions.shadowMelee,{trigger:"onIncomingHit",manual:true,legal:true,hit:true,melee:true},roll);
}
function ownShieldNova({before=0,after=0,enemy=false,active=false,recursive=false,targets=0}={},roll=()=>1){
 return mechanicProc({eligible:before>0&&after===0&&enemy&&active&&!recursive&&targets>0,chance:.3},roll);
}
function shieldBreakPlan(before,after,{active=false,manual=false,used=false}={}){
 const broken=Number.isFinite(before)&&before>0&&after===0;
 return {broken, mana:broken&&active&&manual&&!used?2:0};
}
function hexDischarge(charges,choose){
 if(!Array.isArray(charges)||charges.length!==3||!charges.every(e=>magicalElements.includes(e)))return null;
 const counts=Object.fromEntries(charges.map(e=>[e,charges.filter(x=>x===e).length]));
 const majority=charges.find(e=>counts[e]>=2);
 const element=majority||choose([...charges]);
 return charges.includes(element)?{element,remaining:[]}:null;
}
// RC11 cost projection: pure; caller commits only after legal activation.
function prismElements(cores){
 return [...new Set((cores||[]).filter(c=>c&&!c.fus&&magicalElements.includes(c.el)).map(c=>c.el))];
}
function prismPlan({active=false,used=false,manual=false,element,known=[],core,secondary=false,form,traits=[],runes=[]}={}){
 if(!active||used||!manual||!core||core.k!=="dmg"||core.fus||secondary||!magicalElements.includes(element)||!known.includes(element)||element===core.el)return null;
 if(!["one","two","all"].includes(form)||runes.some(r=>["umkehr","echo","verzoegerung"].includes(r))||traits.some(t=>["splitter","gift","glut","eisnebel","durst"].includes(t))||core.push||core.pull||core.heavy||core.implode)return null;
 return {element,cost:2};
}
// B03: four exterior midpoints, one module per port; crystal adjacency is independent.
function b03Ports(items){
 const p=[...new Map((items||[]).filter(i=>i&&i.placed===true&&cells(i).length).map(i=>[i.uid,i])).values()],a=p.find(i=>i.def==="IX-B03");
 if(!a)return {modules:[],pct:0,mana:0,ports:0};
 const cs=cells(a),xs=cs.map(c=>c[0]),ys=cs.map(c=>c[1]),lx=Math.min(...xs),hx=Math.max(...xs),ly=Math.min(...ys),hy=Math.max(...ys),mx=(lx+hx)/2,my=(ly+hy)/2;
 const ports=[[mx,ly-1],[hx+1,my],[mx,hy+1],[lx-1,my]],matches=ports.map(([x,y])=>p.find(i=>i!==a&&i.hexModule===true&&!conductor(i)&&cells(i).some(([u,v])=>u===x&&v===y)));
 const modules=[...new Set(matches.filter(Boolean).map(i=>i.uid))],count=matches.filter(Boolean).length;
 return {modules,pct:count===4?20:count?10:0,mana:Math.min(4,p.filter(i=>i!==a&&i.kind==="juwel"&&adjacent(a,i)).length),ports:count};
}
function hexSupport(items,uid){
 const p=(items||[]).filter(i=>i&&i.placed===true&&cells(i).length),m=p.find(i=>i.uid===uid&&i.hexModule===true);
 if(!m)return {overload:0,zero:false};
 let overload=0;
 for(const a of p.filter(i=>i.def==="IX-A02"&&adjacent(i,m))){
  const [x,y]=cells(a)[0],mc=cells(m);
  const opposite=mc.some(([u,v])=>Math.abs(u-x)+Math.abs(v-y)===1&&p.some(j=>j!==a&&j!==m&&magicalElements.includes(j.element)&&cells(j).some(([b,c])=>b===2*x-u&&c===2*y-v)));
  overload=Math.max(overload,opposite?75:50);
 }
 return {overload,zero:p.some(i=>i.def==="IX-A04"&&adjacent(i,m))};
}
function hexCostPlan({cost,mana,charges=[],linked=false,closed=false,networkPaid=0,b03=false,b03Used=false,overload=0,overloadUsed=false,zero=false,zeroUsed=false,numeric=true}={}){
 if(!Number.isInteger(cost)||cost<0||!Number.isFinite(mana)||mana<0||!Number.isInteger(networkPaid)||networkPaid<0)return null;
 const paid=cost>0,nextPaid=networkPaid+(linked&&paid?1:0),useB03=paid&&b03&&!b03Used;
 const base=Math.max(0,cost-(linked&&closed&&paid&&nextPaid%3===0?1:0)-(useB03?1:0));
 const mul=linked?(closed?1.25:1.10):1;
 const free=mana===0&&zero&&!zeroUsed&&base>0;
 const attempt=(boost)=>{
  // Extra mana for A02 is explicit: A04 waives the base cost only.
  const due=(free?0:base)+(boost?1:0);
  const pay=hexManaPlan(due,mana,charges);
  if(!pay)return null;
  return {...pay,networkPaid:nextPaid,useB03,useZero:free,useOverload:boost,mul:mul*(boost?1+overload/100:1)};
 };
 return (numeric&&!overloadUsed&&[50,75].includes(overload)&&mana>0?attempt(true):null)||attempt(false);
}
// Pure resource projection. Only the authoritative host commits the result.
function resourceTransition(previous,{cost=0,gain=0,maximum=Infinity,minimum=0}={}){
 if(!Number.isFinite(previous)||!Number.isFinite(cost)||cost<0||!Number.isFinite(gain)||gain<0||!Number.isFinite(minimum)||minimum<0||!(maximum===Infinity||Number.isFinite(maximum))||maximum<minimum||previous<minimum||previous>maximum||previous-cost<minimum)return null;
 const paid=previous-cost,after=Math.min(maximum,paid+gain);
 if(!Number.isFinite(after))return null;
 return {before:previous,after,cost,gained:after-paid};
}
// Substitute charges before paying the residual resource cost.
function resourceCostPlan({cost,available,substitutes=0,minimum=0}={}){
 if(!Number.isFinite(cost)||cost<0||!Number.isInteger(substitutes)||substitutes<0)return null;
 const used=Math.min(cost,substitutes),pay=cost-used;
 const transition=resourceTransition(available,{cost:pay,minimum});
 return transition?{pay,used,after:transition.after}:null;
}
function hexManaPlan(cost,mana,charges){
 if(!Number.isInteger(cost)||cost<0||!Number.isFinite(mana)||mana<0||!Array.isArray(charges)||charges.length>3||!charges.every(e=>magicalElements.includes(e)))return null;
 const p=resourceCostPlan({cost,available:mana,substitutes:charges.length});
 return p?{pay:p.pay,used:p.used,remaining:charges.slice(p.used)}:null;
}


// Phase 3D: pure inventory geometry projection. Host supplies rotated cells and item metadata.
// B18: order-independent formula matching; effects do not depend on discovery.
const runeFormulas=Object.freeze([
 ["sonnenfeuer","Sonnenfeuer",["feuer","feuer","licht","licht"]],
 ["winter","Ewiger Winter",["frost","frost","frost","frost"]],
 ["himmel","Zorn des Himmels",["blitz","blitz","wind","wind"]],
 ["berg","Herz des Berges",["erde","erde","erde","erde"]],
 ["leben","Blühendes Leben",["natur","natur","licht","licht"]],
 ["blutmond","Blutmond",["blut","blut","schatten","schatten"]],
 ["dampf","Dampfmaschine",["feuer","feuer","frost","frost"]],
 ["sturm","Auge des Sturms",["frost","blitz","wind","arkan"]],
 ["verboten","Verbotene Matrix",["blut","schatten","leere","arkan"]],
 ["zwielicht","Zwielicht",["licht","licht","schatten","schatten"]],
 ["perpetuum","Arkanes Perpetuum",["arkan","arkan","arkan","arkan"]],
 ["harmonie","Harmonie der Schöpfung",["feuer","frost","erde","wind"]]
].map(([id,name,els])=>Object.freeze({id,name,els:Object.freeze(els)})));
function runeFormula(elements){if(!Array.isArray(elements)||elements.length!==4)return null;const key=[...elements].sort().join("/");return runeFormulas.find(f=>[...f.els].sort().join("/")===key)||null;}
function runeDamagePct(id,conditions={}){return id==="blutmond"&&conditions.bleeding?15:id==="sturm"&&conditions.wet?20:0;}
function resonanceAmmoBonus(element,key){const t={feuer:["burning",.2],frost:["wet",.1],blitz:["stunned",.1],erde:["slowed",.1],natur:["poisoned",.2],schatten:["feared",.1],licht:["blinded",.1]}[element];return t&&t[0]===key?t[1]:0;}
function runeConditionBonus(id,key){return id==="sonnenfeuer"&&key==="burning"?.2:id==="winter"&&key==="frozen"?.1:0;}
// B23: distinct main spell elements, spend three points on the next offensive spell.
// Pure movement/reaction eligibility; no RNG on invalid actions.
function forcedMovePlan({legal=false,resist=false,anchor=false,used=false,mana=0}={},roll=()=>1){
 if(!legal)return {move:false,reason:"illegal",cost:0};
 if(mechanicProc({eligible:resist,chance:.15},roll))return {move:false,reason:"resist",cost:0};
 if(anchor&&!used&&mana>=1)return {move:false,reason:"anchor",cost:1};
 return {move:true,reason:null,cost:0};
}
function c04ChronoPct(neighbors){return Math.min(20,5*new Set((neighbors||[]).filter(i=>i&&i.kind==="foliant"&&i.school==="Chronomantie"&&typeof i.uid==="string").map(i=>i.uid)).size);}
function c04MovePlan({active=false,moved=false,used=false,start=false,base=2,bonus=0,wind=false,slowed=false,distance=0}={}){if(moved)return {budget:active&&!used?1:0,consume:active&&!used&&distance===1};const normal=Math.max(1,base+bonus+(start&&active?1:0)+(wind?1:0)-(slowed?1:0));return {budget:normal,consume:false};}
function windMovePlan({active=false,used=false,base=2,bonus=0,distance=0,legal=false}={}){
 const normal=base+bonus;
 return {budget:normal+(active&&!used?1:0),consume:!!(active&&!used&&legal&&distance>normal&&distance<=normal+1)};
}
// Reusable counterattack planner: host validates incoming attack and available weapon.
function counterAttackPlan({eligible=false,chance=0,damageScale=1}={},roll=Math.random){
 if(!Number.isFinite(damageScale)||damageScale<=0||damageScale>1)return 0;
 return mechanicProc({eligible,chance},roll)?damageScale:0;
}
function duelistPlan({active=false,legal=false,hit=false,approvedHit=false}={},roll=()=>1){
 return counterAttackPlan({eligible:active&&legal&&(!hit||approvedHit),chance:hit?.1:.15,damageScale:hit?1:.5},roll);
}
function starPlan(previous,{element,offensive=false,manual=true,need=3}={}){
 need=need===2?2:3;
 const p=previous||{},seen=Array.isArray(p.seen)?p.seen.slice():[],points=Math.max(0,Number(p.points)||0);
 if(!manual||!magicalElements.includes(element))return {state:{seen,points,rewarded:!!p.rewarded},bonus:0,mana:0};
 const bonus=offensive&&points>=need?25:0;
 const fresh=!seen.includes(element);if(fresh)seen.push(element);
 const mana=seen.length>=6&&!p.rewarded?3:0;
 return {state:{seen,points:points-(bonus?need:0)+(fresh?1:0),rewarded:!!p.rewarded||mana>0},bonus,mana};
}
function runeManaPlan(id,used,mana,hpCost=0){const eligible=id==="perpetuum"&&!used&&Number.isFinite(mana)&&mana>0&&!hpCost;return {mana:eligible?Math.max(0,mana-1):mana,consume:eligible};}
function hexTriggerPlan({active=false,used=false,legal=false,mana=0,cost=0,chance=1}={},roll=()=>1){
 if(!active||used||!legal||!Number.isFinite(cost)||cost<0||mana<cost)return null;
 if(chance<1&&roll()>=chance)return null;
 return {cost};
}
// C25 amplifies additive numeric modifiers of adjacent magical items, never IDs, dice definitions or proc metadata.
function c02Proc(items,random=Math.random){const p=(items||[]).filter(i=>i&&i.placed===true&&cells(i).length),a=p.find(i=>i.def==="IX-C02");if(!a)return null;const el=i=>i.gemElement||i.element;const nearby=p.filter(i=>i!==a&&i.uid!==a.uid&&inventoryAdjacent(a,i,"all"));const pool=[...new Map(nearby.filter(i=>magicalElements.includes(el(i))&&["foliant","fokus","runenstein","juwel","waffe","ruestung","schild","schmuck"].includes(i.kind)).map(i=>[i.uid,i])).values()];const runes=new Set(nearby.filter(i=>i.kind==="runenstein"&&adjacent(a,i)&&magicalElements.includes(el(i))).map(el));const chance=Math.min(.22,(10+3*runes.size)/100);if(!pool.length||random()>=chance)return null;return {element:el(pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]),dice:[1,4],chance};}
// Deterministic game-time production. Full storage pauses production; no offline wall-clock gain.
// D04 adapter: supply is calculated from placed adjacent items, not narrative claims.
function gardenSupply(items,uid){
 const p=(Array.isArray(items)?items:[]).filter(i=>i&&i.placed===true&&cells(i).length);
 const garden=p.find(i=>i.def==="IX-D04"&&i.uid===uid);if(!garden)return null;
 const nearby=p.filter(i=>inventoryAdjacent(garden,i,"orthogonal"));
 const runes=new Set(nearby.filter(i=>i.def==="runenstein"||i.kind==="runenstein").map(i=>i.gemElement||i.element));
 const variants=["normal"];if(runes.has("feuer"))variants.push("heat");if(runes.has("blut"))variants.push("blood");if(runes.has("schatten"))variants.push("night");if(nearby.some(i=>i.def==="giftphiole"))variants.push("toxic");
 return {enabled:runes.has("natur"),speed:runes.has("licht")?125:100,yieldPct:runes.has("frost")||runes.has("wasser")?120:100,variants};
}
// Data-driven plant selection. Only completed-cycle supply is authoritative.
const gardenPlantDefinitions=Object.freeze([
 {variant:"normal",id:"kraeuter",base:5},
 {variant:"heat",id:"glutkraut",base:5},
 {variant:"blood",id:"blutkraut",base:5},
 {variant:"night",id:"nachtkraut",base:5},
 {variant:"toxic",id:"giftkraut",base:5},
 {variant:"secret",id:"daemmerbluete",base:5,requires:["heat","night","blood"]}
].map(x=>Object.freeze({...x,...(x.requires?{requires:Object.freeze(x.requires)}:{})})));
function gardenHarvest(supply){
 if(!supply?.enabled||![100,120].includes(supply.yieldPct)||!Array.isArray(supply.variants))return null;
 const variants=new Set(supply.variants);
 const outputs={};
 for(const p of gardenPlantDefinitions){
  if(p.requires?p.requires.every(v=>variants.has(v)):variants.has(p.variant))outputs[p.id]=Math.round(p.base*supply.yieldPct/100);
 }
 return {yieldPct:supply.yieldPct,variants:[...variants],outputs};
}
// One seed is reserved by the host for the entire growth cycle; harvest is a separate transaction.
function gardenGrowth(previous={}, {minutes=0,supply,seedReserved=false}={}){
 if(!supply||typeof supply.enabled!=="boolean"||![100,125].includes(supply.speed)||typeof seedReserved!=="boolean")return null;
 return timedProduction(previous,{minutes,period:1440,speed:supply.speed,capacity:1,enabled:supply.enabled&&seedReserved});
}
function timedProduction(previous={}, {minutes=0,period=1440,speed=100,capacity=1,enabled=true}={}){
 const stored=previous?.stored??0,progress=previous?.progress??0;
 if(!Number.isFinite(minutes)||minutes<0||!Number.isFinite(period)||period<=0||!Number.isFinite(speed)||speed<0||!Number.isInteger(capacity)||capacity<1||!Number.isInteger(stored)||stored<0||stored>capacity||!Number.isFinite(progress)||progress<0||progress>=period||typeof enabled!=="boolean")return null;
 if(!enabled||stored===capacity)return {stored,progress,produced:0};
 const total=progress+minutes*speed/100;if(!Number.isFinite(total))return null;
 const produced=Math.min(capacity-stored,Math.floor(total/period)),next=stored+produced;
 return {stored:next,progress:next===capacity?0:total-produced*period,produced};
}
function c03NightMana(start,mins,carry=0){if(!Number.isFinite(start)||!Number.isFinite(mins)||mins<=0)return {gain:0,carry:0};const nightBefore=t=>{const d=Math.floor(t/1440),m=t-d*1440;return d*480+Math.min(m,360)+Math.max(0,m-1320);};const total=nightBefore(start+mins)-nightBefore(start)+Math.max(0,Math.min(29,Number.isFinite(carry)?carry:0));return {gain:Math.floor(total/30),carry:total%30};}
function c25Targets(items,w,h){const p=(items||[]).filter(i=>i&&i.placed===true&&cells(i).length),isCenter=i=>{const pos=inventoryPosition(i.x,i.y,w,h);return pos?.center&&pos.interior};const a=p.find(i=>i.def==="IX-C25"&&cells(i).length===1&&isCenter(i));if(!a)return [];return [...new Set(p.filter(j=>j.def!=="IX-C25"&&typeof j.uid==="string"&&adjacent(a,j)&&magicalElements.includes(j.gemElement||j.element)&&(["foliant","fokus","runenstein","juwel","waffe","ruestung","schild","schmuck"].includes(j.kind)||j.def==="runenstein")).map(j=>j.uid))];}
function c25ExtraFx(fx,factor=.15){const out={};for(const k of ["mana","hp","spellDmg","heal","elPctAll","manaRegen","regen","shieldStart","condRes","potionPct","throwPct","hexPct","fusPct","ac","init","wdmg","leech","dodge","thorns","lowHpDmg","killMana","xpPct","goldPct","lootLuck","mealPct","workPct","gatherBonus","trade","condDmg","pctElite","pctSlow","pctLow","pctCursed","pctCombo","retal","conc"])if(Number.isFinite(fx?.[k]))out[k]=fx[k]*factor;for(const k of ["elPct","elRes","wcDmg","dot","wcCrit","wcHit","statChk","check"])if(fx?.[k]&&typeof fx[k]==="object"&&!Array.isArray(fx[k])){out[k]={};for(const [el,n] of Object.entries(fx[k]))if(Number.isFinite(n))out[k][el]=n*factor;}return out;}
// C24 selects one deterministic opposite pair, horizontal before vertical.
function c24Pair(items,w,h){
 const p=[...new Map((items||[]).filter(i=>i&&i.placed===true&&typeof i.uid==="string"&&cells(i).length).map(i=>[i.uid,i])).values()];
 const a=p.find(i=>i.def==="IX-C24");if(!a)return null;
 const cs=cells(a),xs=cs.map(c=>c[0]),ys=cs.map(c=>c[1]),lx=Math.min(...xs),hx=Math.max(...xs),ly=Math.min(...ys),hy=Math.max(...ys);
 const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h?p.find(j=>j!==a&&j.def!=="IX-C24"&&cells(j).some(([u,v])=>u===x&&v===y)):null;
 const category=j=>j.hexModule===true?"hextech":["waffe","foliant","schild","werkzeug"].includes(j.kind)?j.kind:null;
 const geometry=footprintPorts(a),ports=[...geometry.horizontal,...geometry.vertical].map(pair=>pair.map(p=>at(...p)));
 for(const [u,v] of ports){if(!u||!v||u.uid===v.uid)continue;const k=category(u);if(k&&k===category(v))return {category:k,uids:[u.uid,v.uid],pct:k==="werkzeug"?0:10,probe:k==="werkzeug"?1:0};}
 return null;
}
// Declarative geometry effects: placed instances, distinct sources, bounded numeric output.
const geometryEffectDefinitions=Object.freeze([
 Object.freeze({source:"IX-C05",mode:"orthogonal",maxCount:0,base:10,stat:"elPct",key:"leere"}),
 Object.freeze({source:"IX-C07",mode:"orthogonal",filter:Object.freeze({kind:Object.freeze(["waffe","foliant"]),element:"feuer"}),minCount:1,base:5,stat:"elPct",key:"feuer"}),
 Object.freeze({source:"IX-C09",mode:"orthogonal",filter:Object.freeze({element:"natur"}),distinctBy:"def",perCount:2,cap:8,stat:"hp"})
]);
function geometryEffectPlan(items,definitions=geometryEffectDefinitions){
 const p=[...new Map((Array.isArray(items)?items:[]).filter(i=>i&&i.placed===true&&typeof i.uid==="string"&&cells(i).length).map(i=>[i.uid,i])).values()],out=[];
 for(const d of Array.isArray(definitions)?definitions:[]){
  if(!d||!["orthogonal","diagonal","all"].includes(d.mode)||!["elPct","hp","mana","ac","init","condRes"].includes(d.stat))continue;
  if(d.stat==="elPct"&&!magicalElements.includes(d.key))continue;
  const source=p.find(i=>i.def===d.source);if(!source)continue;
  const filter=d.filter??{};if(!filter||typeof filter!=="object"||Array.isArray(filter)||Object.keys(filter).some(k=>!["kind","element","def","rarity"].includes(k)))continue;
  const matches=p.filter(i=>inventoryAdjacent(source,i,d.mode)&&Object.entries(filter).every(([k,v])=>{const actual=k==="element"?(i.gemElement||i.element):i[k];return Array.isArray(v)?v.includes(actual):v===actual;}));
  if(d.distinctBy!==undefined&&!["def","uid","element","kind"].includes(d.distinctBy))continue;
  const count=d.distinctBy?new Set(matches.map(i=>d.distinctBy==="element"?(i.gemElement||i.element):i[d.distinctBy])).size:matches.length;
  const min=d.minCount??0,max=d.maxCount??Infinity,base=d.base??0,per=d.perCount??0,cap=d.cap??Infinity;
  if(!Number.isInteger(min)||min<0||!(max===Infinity||Number.isInteger(max)&&max>=min)||!Number.isFinite(base)||!Number.isFinite(per)||!(cap===Infinity||Number.isFinite(cap)&&cap>=0)||count<min||count>max)continue;
  const value=Math.min(cap,base+per*count);if(Number.isFinite(value)&&value!==0)out.push({source:d.source,stat:d.stat,key:d.key,value});
 }
 return out;
}
function inventorySynergies(items,w,h){
 const out={fx:{mana:0,init:0,ac:0,hp:0,goldPct:0,lootLuck:0,condRes:0,elPct:{},elRes:{},shieldStart:0},weaponFlat:{},flags:{}};
 const p=(items||[]).filter(i=>i&&i.placed===true&&typeof i.uid==="string"&&cells(i).length);
 const unique=[...new Map(p.map(i=>[i.uid,i])).values()],f=out.fx;
 const addEl=(e,n)=>f.elPct[e]=(f.elPct[e]||0)+n;
 for(const e of geometryEffectPlan(unique)){if(e.stat==="elPct")addEl(e.key,e.value);else f[e.stat]+=e.value;}
 const b03=b03Ports(unique);f.mana+=b03.mana;out.flags.b03Ports=b03.ports;out.flags.b03Mana=b03.mana;out.flags.b03ModulePct=b03.pct;
 const occ=new Set(unique.flatMap(cells).map(([x,y])=>x+","+y));
 const orthEmpty=i=>freeNeighborCells(i,unique,w,h,"orthogonal").length;
 for(const id of ["D02","D03","D05","D06","D08","B04","B10","B18","B19","B21","A06","C05","C07","C09","C18","C21","C22","C23","C25"]){
  const i=unique.find(v=>v.def==="IX-"+id);if(!i)continue;
  const nb=unique.filter(j=>adjacent(i,j));
  const element=j=>j.gemElement||j.element;
  const magic=j=>magicalElements.includes(element(j))&&(["foliant","fokus","runenstein","juwel","waffe","ruestung","schild","schmuck"].includes(j.kind)||j.def==="runenstein");
  const cs=cells(i),xs=cs.map(c=>c[0]),ys=cs.map(c=>c[1]),lx=Math.min(...xs),hx=Math.max(...xs),ly=Math.min(...ys),hy=Math.max(...ys);
  const at=(x,y)=>unique.find(j=>j!==i&&cells(j).some(([a,b])=>a===x&&b===y));
  const geometry=footprintPorts(i),ports=geometry.corners;



  if(id==="C18"&&new Set(nb.filter(magic).map(element)).size>=4){f.elRes.arkan=(f.elRes.arkan||0)+10;f.elRes.leere=(f.elRes.leere||0)+10;}
  if(id==="C21"){const js=[...new Set(ports.map(([x,y])=>at(x,y)).filter(j=>j&&magic(j)))];for(const j of js)addEl(element(j),5);if(js.length===4&&new Set(js.map(element)).size===4){f.mana+=3;f.condRes+=5;out.flags.c21Combo=10;}}
  if(id==="C22"){const match=([a,b])=>a&&b&&a!==b&&magic(a)&&magic(b)&&element(a)===element(b);const horizontal=geometry.horizontal.map(pair=>pair.map(p=>at(...p))).find(match);const vertical=geometry.vertical.map(pair=>pair.map(p=>at(...p))).find(match);if(horizontal){const el=element(horizontal[0]);addEl(el,10);f.elRes[el]=(f.elRes[el]||0)+10;if(vertical&&new Set([...horizontal,...vertical]).size===4)f.mana+=2;}}
  if(id==="C23"){const n=ports.filter(([x,y])=>x>=0&&y>=0&&x<w&&y<h&&!occ.has(x+","+y)).length;addEl("schatten",3*n);if(n===4)f.init+=2;}
  if(id==="C25"&&cs.length===1){const pos=inventoryPosition(lx,ly,w,h);if(pos?.corner)f.condRes+=10;else if(pos?.center)out.flags.c25Center=true;else if(pos?.edge)f.init+=2;else if(pos?.interior)f.mana+=3;}
  if(id==="D02"){
   const at=(x,y)=>unique.find(j=>j!==i&&cells(j).some(([a,b])=>a===x&&b===y));
   const g=footprintPorts({...i,cells:[[0,0]]}),pairs=[...g.horizontal,...g.vertical],used=new Set();
   for(const [a,b] of pairs){const A=at(...a),B=at(...b);if(!A||!B||A===B)continue;const key=[A.element,B.element].sort().join("/");if(used.has(key))continue;
    if(key==="feuer/frost"){addEl("feuer",15);addEl("frost",15)}
    else if(key==="licht/schatten")f.condRes+=10;
    else if(key==="blut/natur")out.flags.d02Heal=15;
    else if(key==="erde/wind"){f.ac++;f.init++}
    else if(key==="arkan/leere")f.mana+=3;
    else continue;used.add(key);
   }out.flags.d02Pairs=used.size;
  }
  if(id==="D06"){
   const majority=(j,parity)=>footprintParity(j).majority===parity;
   const weapons=unique.filter(j=>j!==i&&j.kind==="waffe"&&majority(j,1)).length;
   const magic=unique.filter(j=>j!==i&&magicalElements.includes(j.element)&&majority(j,0)).length;
   out.flags.d06WeaponPct=Math.min(15,weapons*3);out.flags.d06MagicPct=Math.min(15,magic*3);
   if(weapons>=3)f.init+=2;if(magic>=3)f.init+=2;
  }
  if(id==="D03"){const n=Math.min(12,emptyNeighbors(i,unique,w,h).length);f.mana+=Math.floor(n/2);if(n>=4)addEl("leere",10);if(n>=8)f.condRes+=10;out.flags.d03Full=n===12;}
  if(id==="D05"){const tools=nb.filter(j=>j.kind==="werkzeug"&&cells(j).length===1&&j.def!=="runenstein");for(const j of nb){const n=cells(j).length;if(j.kind==="waffe")out.weaponFlat[j.uid]=Math.min(4,n);if(j.kind==="ruestung"&&n>=6)f.ac+=1;}out.flags.d05Tools=tools.length;out.flags.d05SmithPct=tools.length&&nb.some(j=>j.kind==="waffe")&&nb.some(j=>j.kind==="ruestung")?10:0;}
  if(id==="D08"){const rarities=nb.map(j=>j.rarity).filter(v=>Number.isInteger(v)&&v>=0&&v<=4),n=new Set(rarities).size;if(rarities.length===nb.length&&rarities.length===4&&n===1){out.flags.d08SaleRarity=rarities[0];}else{if(n>=1)f.goldPct+=5;if(n>=2)f.lootLuck+=5;if(n>=3)f.init++;if(n>=4)f.mana+=2;}}
  if(id==="A06"){const cs=cells(i);const n=unique.filter(j=>j!==i&&j.element==="blitz"&&cells(j).some(([x,y])=>cs.some(([a,b])=>Math.abs(x-a)===2&&Math.abs(y-b)===2))).length;addEl("blitz",Math.min(20,5*n));}
  if(id==="B04")out.flags.b04SpellPct=Math.min(20,5*nb.filter(j=>j.kind==="fokus"&&j.element==="arkan").length);
  if(id==="B18"){
   // Four exterior diagonal corner ports of the 2x2 footprint; no off-board ports.
   const cs=cells(i),xs=cs.map(c=>c[0]),ys=cs.map(c=>c[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys);
   const ports=footprintPorts(i).corners,used=new Set(),elements=[];
   for(const [x,y] of ports){if(x<0||y<0||x>=w||y>=h)continue;const j=unique.find(j=>j.def==="runenstein"&&magicalElements.includes(j.element)&&cells(j).some(c=>c[0]===x&&c[1]===y));if(!j||used.has(j.uid))continue;used.add(j.uid);elements.push(j.element);addEl(j.element,5);f.elRes[j.element]=(f.elRes[j.element]||0)+5;}
   if(used.size===4)f.mana+=2;out.flags.b18Ports=used.size;
   const formula=runeFormula(elements);if(formula){out.flags.b18Formula=formula.id;
    if(formula.id==="himmel")f.init+=2;
    if(formula.id==="berg")f.ac+=2;
    if(formula.id==="verboten"){addEl("leere",25);f.hp-=5;}
    if(formula.id==="zwielicht"){addEl("licht",15);addEl("schatten",15);}
    if(formula.id==="harmonie")for(const e of formula.els){addEl(e,10);f.elRes[e]=(f.elRes[e]||0)+10;}
   }
  }
  if(id==="B19"){
   const gems=nb.filter(j=>j.kind==="juwel"&&magicalElements.includes(j.gemElement));
   const n=new Set(gems.map(j=>j.gemElement)).size;f.shieldStart+=Math.min(6,n);if(n>=4)f.condRes+=10;out.flags.b19Elements=n;
  }
  if(id==="B10")f.hp+=Math.min(8,2*new Set(nb.filter(j=>j.element==="natur").map(j=>j.def)).size);
  if(id==="B21"){const n=orthEmpty(i);addEl("schatten",2*n);if(n>=4)f.init++;out.flags.b21Negate=n>=8;}
 }
 return out;
}


// Connected Hextech components: B03 conducts, but is never a module target.
// Undirected contact network; only the component reachable from the seed is counted.
// A closed network contains at least one cycle, not necessarily a loop through every member.
function inventoryNetwork(items,seed,{mode="orthogonal"}={}){
 const nodes=[...new Set((Array.isArray(items)?items:[]).filter(i=>i&&cells(i).length))];
 if(!nodes.includes(seed)||!["orthogonal","diagonal","all"].includes(mode))return {members:[],edges:0,closed:false};
 const links=new Map(nodes.map(i=>[i,[]]));
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)if(inventoryAdjacent(nodes[i],nodes[j],mode)){
  links.get(nodes[i]).push(nodes[j]);links.get(nodes[j]).push(nodes[i]);
 }
 const visited=new Set(),stack=[seed];
 while(stack.length){const i=stack.pop();if(visited.has(i))continue;visited.add(i);for(const j of links.get(i))stack.push(j);}
 const members=[...visited],edges=members.reduce((n,i)=>n+links.get(i).length,0)/2;
 return {members,edges,closed:edges>=members.length};
}
function hexNetwork(items){
 const p=(items||[]).filter(i=>i&&i.placed&&cells(i).length);
 const heart=p.find(i=>i.def==="IX-D01");if(!heart)return {modules:[],closed:false,distinct:false};
 const allowed=p.filter(i=>i===heart||conductor(i)||i.hexModule===true);
 const graph=inventoryNetwork(allowed,heart);
 const modules=graph.members.filter(i=>i!==heart&&!conductor(i)&&i.hexModule===true);
 return {modules:modules.map(i=>i.uid),closed:graph.closed,distinct:modules.length>0&&new Set(modules.map(i=>i.def)).size===modules.length};
}
function legendaryWeaponPct(id,{element,poisoned=false,targetAC,ownAC,range}={}){
 let pct=0;
 if(id==="IX-F01"){if(element==="phys")pct+=15;if(Number.isFinite(targetAC)&&Number.isFinite(ownAC)&&targetAC>ownAC)pct+=10}
 if(id==="IX-F02"&&poisoned)pct+=15;
 if(id==="IX-F03")pct+=element==="phys"?10:element==="blitz"?15:0;
 if(id==="IX-F04")pct+=10;
 if(id==="IX-F05"||id==="IX-F07")pct+=10;
 if(id==="IX-F08")pct+=element==="phys"?15:element==="schatten"?10:0;
 if(id==="IX-F09"&&element==="phys")pct+=10;
 if(id==="IX-F10"&&element==="arkan")pct+=15;
 if(id==="IX-F11")pct+=15-(range<=1?20:0);
 return pct;
}
// A22 only reveals authoritative spell records, never inferred abilities.
function spectrometer(items,spells=[]){
 const p=(items||[]).filter(i=>i&&i.placed===true&&cells(i).length),a=p.find(i=>i.def==="IX-A22");
 if(!a)return [];
 const schools=new Set(p.filter(i=>i!==a&&adjacent(a,i)&&magicalElements.includes(i.element)&&["foliant","fokus","runenstein","juwel","waffe","ruestung","schild","schmuck"].includes(i.kind)).map(i=>i.element));
 return [...new Map((Array.isArray(spells)?spells:[]).filter(s=>s&&typeof s.id==="string"&&typeof s.name==="string"&&schools.has(s.element)).map(s=>[s.id,{id:s.id,name:s.name,element:s.element}])).values()];
}
function situationalInventoryBonus(flags,skill,context){let n=0;if(flags?.d02Pairs>=2&&["trap","balance","knockback"].includes(context)&&["Athletik","Akrobatik","Wahrnehmung"].includes(skill))n+=2;if(flags?.d05Tools>0&&context==="smith-tool"&&["Schmiedekunst","Athletik"].includes(skill))n+=1;return n;}
// Global Mechanic Engine V2: additive, declarative modifiers. Values are points or percentage points.
const mechanicKinds=Object.freeze(["probeBonus","conditionResistance","healingPct","spellDamagePct","statBonus","movementResistance","conditionChance","damagePct"]);
const mechanicDefinitions=Object.freeze([
 {"source":"IX-B06","mechanic":"damagePct","value":15,"when":{"burning":true}},
 {"source":"IX-B07","mechanic":"damagePct","value":15,"when":{"element":"frost","chilled":true}},
 {"source":"IX-B13","mechanic":"damagePct","value":15,"when":{"element":"blut","spell":true}},
 {"source":"IX-B13","mechanic":"damagePct","value":10,"when":{"element":"blut","spell":true,"belowHalfHp":true}},
 {"source":"IX-A22","mechanic":"probeBonus","value":2,"when":{"context":"magic-investigation","skill":"Arkanes Wissen"}},
 {"source":"IX-C14","mechanic":"probeBonus","value":2,"when":{"context":"magic-investigation","skill":"Arkanes Wissen"}},
 {"source":"IX-C13","mechanic":"probeBonus","value":2,"when":{"context":"illusion-investigation","skill":"Arkanes Wissen"}},
 {"source":"IX-C13","mechanic":"probeBonus","value":2,"when":{"context":"empathy","skill":"Einblick"}},
 {"source":"IX-C12","mechanic":"probeBonus","value":2,"when":{"context":"investigation","skill":"Nachforschung"}},
 {"source":"IX-C15","mechanic":"probeBonus","value":2,"when":{"context":"acoustic","skill":"Wahrnehmung"}},
 {"source":"IX-C15","mechanic":"probeBonus","value":1,"when":{"context":"eavesdrop","skill":"Heimlichkeit"}},
 {"source":"IX-C26","mechanic":"probeBonus","value":2,"when":{"context":"orientation","skill":"Überleben"}},
 {"source":"IX-C27","mechanic":"probeBonus","value":2,"when":{"context":"magic-traces","skill":"Arkanes Wissen"}},
 {"source":"IX-C28","mechanic":"probeBonus","value":2,"when":{"context":"magic-door","skill":"Arkanes Wissen"}},
 {"source":"IX-C29","mechanic":"probeBonus","value":1,"when":{"context":"empathy","skill":"Einblick"}},
 {"source":"IX-B17","mechanic":"probeBonus","value":2,"when":{"context":"creature-investigation","skill":"Tierkunde"}},
 {"source":"IX-H01","mechanic":"probeBonus","value":2,"when":{"context":"negotiation","skill":"Überzeugen"}},
 {"source":"IX-H03","mechanic":"probeBonus","value":2,"when":{"context":"tracking","skill":"Überleben"}},
 {"source":"IX-H04","mechanic":"probeBonus","value":2,"when":{"context":"orientation","skill":"Überleben"}},
 {"source":"IX-H06","mechanic":"probeBonus","value":2,"when":{"context":"negotiation","skill":"Überzeugen"}},
 {"source":"IX-H06","mechanic":"probeBonus","value":2,"when":{"context":"trade","skill":"Überzeugen"}},
 {"source":"IX-H07","mechanic":"probeBonus","value":2,"when":{"context":"recorded-return","skill":"Überleben"}},
 {"source":"IX-H08","mechanic":"probeBonus","value":2,"when":{"context":"deescalation","skill":"Überzeugen"}},
 {"source":"IX-F07","mechanic":"probeBonus","value":2,"when":{"context":"forced-movement","skill":"Athletik"}},
 {"source":"IX-B02","mechanic":"conditionResistance","value":10,"when":{"key":["stunned","feared"]}},
 {"source":"IX-C29","mechanic":"conditionResistance","value":10,"when":{"key":"feared"}},
 {"source":"IX-H08","mechanic":"conditionResistance","value":10,"when":{"key":"feared"}},
 {"source":"IX-B10","mechanic":"healingPct","value":15,"when":{}},
 {"source":"IX-C09","mechanic":"healingPct","value":10,"when":{}},
 {"source":"IX-C19","mechanic":"healingPct","value":10,"when":{}},
 {"source":"IX-C02","mechanic":"spellDamagePct","value":5,"when":{}},
 {"source":"IX-F06","mechanic":"spellDamagePct","value":10,"when":{}},
 {"source":"IX-C20","mechanic":"spellDamagePct","value":10,"when":{"element":["blut","schatten"]}},
 {"source":"IX-B24","mechanic":"spellDamagePct","value":20,"when":{"school":"chrono"}},
 {"source":"IX-C30","mechanic":"spellDamagePct","value":15,"when":{"school":"chrono"}},
 {"source":"IX-F10","mechanic":"spellDamagePct","value":10,"when":{"school":"chrono"}},
 {"source":"IX-H10","mechanic":"spellDamagePct","value":10,"when":{"school":"chrono"}},
 {"source":"IX-B03","mechanic":"statBonus","value":2,"when":{"key":"STR"}},
 {"source":"IX-C30","mechanic":"statBonus","value":2,"when":{"key":"WEI"}},
 {"source":"IX-B09","mechanic":"movementResistance","value":15,"when":{}},
 {"source":"IX-C10","mechanic":"movementResistance","value":15,"when":{}},
 {"source":"IX-C18","mechanic":"movementResistance","value":20,"when":{"magical":true}},
 {"source":"IX-C08","mechanic":"conditionChance","value":5,"when":{"key":"wet","element":"frost"}},
 {"source":"IX-F02","mechanic":"conditionChance","value":10,"when":{"key":"bleeding"}},
 {"source":"IX-F04","mechanic":"conditionChance","value":10,"when":{"key":"marked"}},
 {"source":"IX-F07","mechanic":"movementResistance","value":10,"when":{}}
].map(e=>Object.freeze({...e,when:Object.freeze(Object.fromEntries(Object.entries(e.when).map(([k,v])=>[k,Array.isArray(v)?Object.freeze(v):v])))})));
// Generic resolver accepts already authorized effects; callers must resolve source eligibility.
function sumMechanicEffects(effects,mechanic,context={}){
 if(!mechanicKinds.includes(mechanic)||!Array.isArray(effects)||!context||typeof context!=="object")return 0;
 let total=0;
 for(const e of effects){
  if(!e||e.mechanic!==mechanic||!Number.isFinite(e.value))continue;
  const when=e.when===undefined?{}:e.when;
  if(!when||typeof when!=="object"||Array.isArray(when))continue;
  if(Object.entries(when).every(([k,v])=>Object.prototype.hasOwnProperty.call(context,k)&&(Array.isArray(v)?v.includes(context[k]):v===context[k])))total+=e.value;
 }
 return total;
}
// Inventory sources are unique by definition, preserving legacy non-stacking behavior.
function itemMechanicValue(items,mechanic,context={},definitions=mechanicDefinitions){
 const sources=new Set((Array.isArray(items)?items:[]).filter(i=>i?.placed===true).map(i=>i.def));
 return sumMechanicEffects((Array.isArray(definitions)?definitions:[]).filter(e=>e&&sources.has(e.source)),mechanic,context);
}
function toolCheckBonus(items,skill,context){return itemMechanicValue(items,"probeBonus",{skill,context})}
function spellDamagePct(items,school,element){return itemMechanicValue(items,"spellDamagePct",{school,element})}
function effectiveStatBonus(items,k){return itemMechanicValue(items,"statBonus",{key:k})}
// C13 activation gate: C18 silently prevents the vision before RNG is consumed.
function c13VisionTrigger(items,{activated=false,inVision=false}={},random=Math.random){
 if(!activated||inVision||!activeArmor(items,"C13")||activeArmor(items,"C18"))return false;
 return random()<.02;
}
function movementResistance(items,magical=false){return itemMechanicValue(items,"movementResistance",{magical:Boolean(magical)})}
function conditionChanceBonus(items,key,element){return itemMechanicValue(items,"conditionChance",{key,element})/100}

// Explicit artifact activation contracts. No mutation during planning.
function artifactActionPlan(id,{active=false,used=false,mana=0,legal=false,souls=0,full=false,wind=false}={}){
 const rules={C06:{cost:3,rounds:wind?3:2},C16:{cost:2},C17:{cost:3},C20:{cost:0,souls:5},D03:{cost:0}};
 const r=rules[id];if(!r||!active||used||!legal||!resourceCostPlan({cost:r.cost,available:mana}))return null;
 if(id==="C20"&&souls!==5||id==="D03"&&!full)return null;
 return {...r,id};
}
function artifactDie(face){
 if(!Number.isInteger(face)||face<1||face>6)return null;
 return [{kind:"selfDamage",dice:[1,4]},{kind:"slow",turns:1},{kind:"heal",dice:[1,4]},{kind:"mana",amount:2},{kind:"shield",dice:[1,6]},{kind:"damage",dice:[2,6]}][face-1];
}
function soulCharge(count,{active=false,eligible=false}={},random=Math.random){
 const n=chargeTransition(count,{capacity:5}).after;return chargeTransition(n,{capacity:5,add:mechanicProc({eligible:active&&eligible&&n<5,chance:.2},random)?1:0}).after;
}
function lethalArtifactPlan({active=false,charged=false,used=false,lethal=false,enemy=false}={},random=Math.random){
 return mechanicProc({eligible:active&&charged&&!used&&lethal&&enemy,chance:.15},random)?{hp:1,charged:false,used:true}:null;
}
// Weapon transitions are per instance; recursive/bonus attacks never earn charges.
// Declarative weapon events; legacy planner remains the host-facing adapter.
const weaponEventDefinitions=Object.freeze({
 "IX-F02":Object.freeze([
  Object.freeze({trigger:"onHit",when:Object.freeze({poisoned:true,bleeding:true}),effects:Object.freeze([Object.freeze({type:"bonusDamage",element:"schatten",dice:Object.freeze([1,4])})])}),
  Object.freeze({trigger:"onHit",chance:.1,when:Object.freeze({crit:true,poisoned:true}),effects:Object.freeze([Object.freeze({type:"extendCondition",condition:"poisoned",rounds:1})])})
 ]),
 "IX-F07":Object.freeze([
  Object.freeze({trigger:"onHit",when:Object.freeze({approached:true}),effects:Object.freeze([Object.freeze({type:"bonusDamage",element:"phys",dice:Object.freeze([1,6])})])})
 ])
});
function weaponEventEffects(id,ctx={},random=Math.random){
 if(!ctx.manual||!ctx.hit)return [];
 const event={trigger:"onHit",manual:true,legal:true,poisoned:Boolean(ctx.poisoned),bleeding:Boolean(ctx.bleeding),crit:Boolean(ctx.crit),approached:Boolean(ctx.approached),secondary:ctx.secondary===true};
 return (Object.prototype.hasOwnProperty.call(weaponEventDefinitions,id)?weaponEventDefinitions[id]:[]).flatMap(d=>mechanicEventPlan(d,event,random)?.effects||[]);
}
function legendaryHitPlan(id,state={},ctx={},random=Math.random){
 if(!ctx.manual||!ctx.hit)return null;
 const n=Math.max(0,Math.trunc(Number(state.charge)||0)),out={charge:n,extra:[],condition:null,echo:0};
 if(id==="IX-F01"){out.charge=chargeTransition(n,{capacity:3,add:1,reset:state.target!==ctx.target}).after;out.target=ctx.target;if(mechanicProc({eligible:state.target===ctx.target&&n===3,chance:.05},random))out.fear=true;}
 for(const e of weaponEventEffects(id,ctx,random)){if(e.type==="bonusDamage")out.extra.push({element:e.element,dice:e.dice});if(e.type==="extendCondition"&&e.condition==="poisoned")out.extendPoison=true;}
 if(id==="IX-F03"){const p=chargeTransition(n,{capacity:3,add:mechanicProc({eligible:ctx.coil,chance:.15},random)?2:1,dischargeAtFull:true});out.charge=p.after;if(p.discharged){out.extra.push({element:"blitz",dice:[2,6]});out.splash={element:"blitz",dice:[1,4]};if(mechanicProc({eligible:true,chance:.2},random))out.condition="stunned";}if(mechanicProc({eligible:ctx.heart,chance:.05},random))out.condition="stunned";}
 if(id==="IX-F04")out.charge=0;

 if(id==="IX-F08"&&ctx.killed&&ctx.eligible)out.charge=chargeTransition(n,{capacity:5,add:1}).after;
 if(id==="IX-F10"&&mechanicProc({eligible:ctx.loss>0,chance:ctx.chrono?.15:.1},random))out.echo=Math.round(ctx.loss/2);
 if(id==="IX-F11")out.charge=0;
 return out;
}
// Numeric charge pools: shared bounded accumulation and consumption.
function chargeTransition(previous,{capacity,add=0,consume=0,reset=false,dischargeAtFull=false}={}){
 if(!Number.isInteger(capacity)||capacity<1||capacity>100||!Number.isInteger(add)||add<0||!Number.isInteger(consume)||consume<0||typeof reset!=="boolean"||typeof dischargeAtFull!=="boolean")return null;
 const before=Math.max(0,Math.min(capacity,Math.trunc(Number(previous)||0)));
 const base=reset?0:before;
 const filled=Math.min(capacity,base+add);
 if(consume>filled)return null;
 const remaining=filled-consume;
 const discharged=dischargeAtFull&&remaining===capacity;
 return {before,after:discharged?0:remaining,discharged};
}
function legendaryFocus(id,n,{attacked=false,moved=false}={}){
 const q=Math.max(0,Math.min(3,Math.trunc(Number(n)||0)));
 if(id==="IX-F04")return chargeTransition(q,{capacity:3,add:attacked?0:1}).after;
 if(id==="IX-F11")return chargeTransition(q,{capacity:3,add:attacked||moved?0:1}).after;
 return q;
}
function legendaryChargePct(id,n){return ["IX-F04","IX-F11"].includes(id)?15*Math.max(0,Math.min(3,Math.trunc(Number(n)||0))):id==="IX-F08"?3*Math.max(0,Math.min(5,Math.trunc(Number(n)||0))):0;}
// A23: only authoritative host lock records may be passed here; never DM proposals.
function resonanceLockPlan(items,lock,context={}){
 if(!activeArmor(items,"A23")||context.inCombat!==false||!lock||typeof lock.id!=="string"||!lock.id.trim()||lock.kind!=="arcane-mechanical"||lock.reachable!==true||lock.locked!==true||lock.manipulable!==true||lock.questProtected!==false)return null;
 return {lockId:lock.id,action:"manipulation-attempt",automaticUnlock:false};
}
// Resolve against the current authoritative record; the host supplies the actual probe result.
function resonanceLockResult(items,lock,context={},probe=null){
 const plan=resonanceLockPlan(items,lock,context);
 if(!plan||!Number.isInteger(lock.dc)||lock.dc<1||lock.dc>40||!probe||probe.lockId!==lock.id||probe.dc!==lock.dc||typeof probe.ok!=="boolean")return null;
 return {lockId:lock.id,success:probe.ok,locked:!probe.ok,questUnlock:false};
}
// A23: persist only opened IDs, never eligibility supplied by a save or narrative.
function resonanceLockState(saved,records=[]){
 const allowed=new Set(records.filter(r=>r&&typeof r.id==="string"&&r.kind==="arcane-mechanical"&&r.questProtected===false&&r.manipulable===true).map(r=>r.id));
 return {version:1,opened:[...new Set((saved?.version===1&&Array.isArray(saved.opened)?saved.opened:[]).filter(id=>typeof id==="string"&&allowed.has(id)))].sort()};
}
function resonanceLockCommit(items,records,saved,context={},probe=null){
 if(!Array.isArray(records)||!probe)return null;
 const matches=records.filter(r=>r&&r.id===probe.lockId);
 if(matches.length!==1)return null;
 const state=resonanceLockState(saved,records),lock=matches[0];
 if(state.opened.includes(lock.id))return null;
 const result=resonanceLockResult(items,lock,context,probe);
 if(!result)return null;
 return {state:{version:1,opened:result.success?[...state.opened,lock.id].sort():state.opened},result};
}
const scoutSpiderTargets=Object.freeze([{"id":"A21-TIE-001-01","district":"tiefe","scene":"Kanalisation","name":"Seitlicher Wartungsschacht","dc":15,"hazardPct":35,"observations":["Der Schacht endet an einem festen Gitter.","Am Boden befindet sich stehendes Wasser."]},{"id":"A21-MES-026-01","district":"messing","scene":"Werkstatt der Prothesenmacher","name":"Inspektionsöffnung am Übungsgehäuse","dc":12,"hazardPct":15,"observations":["Im Gehäuse liegen zwei Zahnradwellen.","Die Wellen sind durch eine Metallstrebe getrennt."]},{"id":"A21-ARK-029-01","district":"arkanum","scene":"Hextech-Werkstatt","name":"Inspektionsöffnung am Resonanzmodell","dc":14,"hazardPct":25,"observations":["Hinter der Öffnung sitzt ein blauer Resonanzkristall.","Ein Kupferleiter verbindet ihn mit einer Messplatte."]}].map(r=>Object.freeze({...r,observations:Object.freeze(r.observations),smallOpening:true,returnPath:true,questProtected:false})));
function scoutSpiderRecords(district,scene){return scoutSpiderTargets.map(r=>({...r,reachable:r.district===district&&r.scene===scene}));}
function scoutSpiderPlan(items,target,context={}){
 if(context.inCombat!==false||!target||typeof target.id!=="string"||!target.id.trim()||target.reachable!==true||target.smallOpening!==true||target.questProtected!==false||target.returnPath!==true)return null;
 const spider=(items||[]).find(i=>i&&i.def==="IX-A21"&&i.placed===true&&typeof i.uid==="string"&&i.uid.trim()&&i.rc11SpiderDamaged!==true);
 if(!spider||!Number.isInteger(target.dc)||target.dc<1||target.dc>40||!Number.isInteger(target.hazardPct)||target.hazardPct<0||target.hazardPct>100)return null;
 return {uid:spider.uid,targetId:target.id,dc:target.dc,hazardPct:target.hazardPct};
}
function scoutSpiderResult(items,target,context={},probe=null,random=Math.random){
 const plan=scoutSpiderPlan(items,target,context);
 if(!plan||!probe||probe.uid!==plan.uid||probe.targetId!==plan.targetId||probe.dc!==plan.dc||typeof probe.ok!=="boolean")return null;
 const observations=probe.ok&&Array.isArray(target.observations)?[...new Set(target.observations.filter(x=>typeof x==="string"&&x.trim()))]:[];
 return {uid:plan.uid,targetId:plan.targetId,detected:!probe.ok,damaged:!probe.ok&&plan.hazardPct>0&&random()*100<plan.hazardPct,observations,questUnlock:false};
}
// A21 transitions are per instance; an unsuccessful expedition never invents observations.
function scoutSpiderCommit(items,target,context={},probe=null,random=Math.random){
 const result=scoutSpiderResult(items,target,context,probe,random);
 if(!result||items.filter(i=>i&&i.uid===result.uid).length!==1)return null;
 return {result,items:items.map(i=>i.uid===result.uid&&result.damaged?{...i,rc11SpiderDamaged:true}:i)};
}
function scoutSpiderRepairPlan(items,uid,{inCombat,workshop,copper}={}){
 const matches=(items||[]).filter(i=>i&&i.uid===uid);
 if(typeof uid!=="string"||!uid||matches.length!==1||matches[0].def!=="IX-A21"||matches[0].rc11SpiderDamaged!==true||inCombat!==false||workshop!=="hextech"||!Number.isSafeInteger(copper)||copper<1000)return null;
 return {uid,costCopper:1000,items:items.map(i=>i.uid===uid?{...i,rc11SpiderDamaged:false}:i),copper:copper-1000};
}
// Der Host liefert den geprüften Plan. Die Antwort darf nur eine Beobachtung ergänzen.
function narrativeObservation(plan,answer){
 if(!plan||!answer||typeof answer!=="object"||Array.isArray(answer))return null;
 for(const key of ["id","verb","target"]){
  if(typeof plan[key]!=="string"||!plan[key].trim()||!Object.hasOwn(answer,key)||answer[key]!==plan[key])return null;
 }
 if(typeof plan.loc!=="string"||!plan.loc.trim()||("loc" in answer&&answer.loc!==plan.loc))return null;
 if(!Object.hasOwn(answer,"status")||!["observed","blocked","failed"].includes(answer.status))return null;
 if(!Object.hasOwn(answer,"note")||typeof answer.note!=="string")return null;
 const note=answer.note.trim();
 if(!note||/(?:geheim(?:er|e|es|en|em)?\s+(?:effekt|synergie|mechanik|auslöser)|zusatzregister|\bIX-[A-Z]\d{2}\b)/i.test(note))return null;
 return {id:plan.id,verb:plan.verb,target:plan.target,loc:plan.loc,status:answer.status,note:note.slice(0,400)};
}
function narrativeRequest(id,context={}){
 const item=get(id);if(!item||!["H","C","A"].includes(item.author_id[0]))return null;
 return {id,rule:item.effects,context,authority:"HOST_VALIDATION_REQUIRED",mayInventFacts:false,mayOverrideNPC:false,mayBypassQuest:false,mayRollbackWorld:false};
}


/* Acquisition adapter: UI-independent, fail closed until explicit catalog release. */
const acquisitionRoutes=Object.freeze({
 "IX-B14":{shops:["ruestung"],loot:"ruestung",minTier:2},
 "IX-A12":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-B19":{shops:["ruestung","arkan"],loot:"ruestung",minTier:3},
 "IX-C06":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-B23":{shops:["arkan"],loot:"ruestung",minTier:4},
 "IX-A04":{shops:["hextech"],loot:"werkzeug",minTier:4},
 "IX-C22":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C23":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-A11":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A20":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-B01":{shops:["ruestung"],loot:"ruestung",minTier:2},
 "IX-B16":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-A05":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A07":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-A15":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-A17":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-B06":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B07":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B12":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B13":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-C05":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-A06":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-A08":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A09":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A10":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-A13":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A18":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-B02":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B04":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B10":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B11":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B18":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B21":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-D06":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-A14":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-A24":{shops:["hextech"],loot:"werkzeug",minTier:4},
 "IX-B08":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B22":{shops:["ruestung"],loot:"ruestung",minTier:4},
 "IX-C16":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-C19":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-A01":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A02":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-B03":{shops:["ruestung"],loot:"ruestung",minTier:4},
 "IX-D01":{shops:["hextech"],loot:"werkzeug",minTier:4},
 "IX-A16":{shops:["hextech"],loot:"werkzeug",minTier:4},
 "IX-A19":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-B09":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-B15":{shops:["ruestung"],loot:"ruestung",minTier:2},
 "IX-B24":{shops:["ruestung"],loot:"ruestung",minTier:4},
 "IX-C20":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C21":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-D03":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-D08":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C03":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-C04":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-C02":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-B20":{shops:["ruestung"],loot:"ruestung",minTier:3},
 "IX-D02":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-D05":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-D04":{shops:["natur","arkan"],loot:"werkzeug",minTier:3},
 "IX-C07":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C08":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C09":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-C10":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C17":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-C25":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-C18":{shops:["arkan"],loot:"werkzeug",minTier:4},
 "IX-C24":{shops:["arkan"],loot:"werkzeug",minTier:3},
 "IX-A22":{shops:["hextech"],loot:"werkzeug",minTier:2},
 "IX-A23":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-A21":{shops:["hextech"],loot:"werkzeug",minTier:3},
 "IX-F01":{shops:[],loot:"waffe",minTier:4},
 "IX-F02":{shops:[],loot:"waffe",minTier:4},
 "IX-F03":{shops:[],loot:"waffe",minTier:4},
 "IX-F04":{shops:[],loot:"waffe",minTier:4},
 "IX-F05":{shops:[],loot:"waffe",minTier:4},
 "IX-F06":{shops:[],loot:"waffe",minTier:4},
 "IX-F07":{shops:[],loot:"waffe",minTier:4},
 "IX-F08":{shops:[],loot:"waffe",minTier:4},
 "IX-F09":{shops:[],loot:"waffe",minTier:4},
 "IX-F10":{shops:[],loot:"waffe",minTier:4},
 "IX-F11":{shops:[],loot:"waffe",minTier:4}
});
function acquisitionCandidates({channel,shop,type,rarity=0,tier="normal",registered=[]}={}){
 const known=new Set(registered),rank={normal:0,elite:1,boss:2}[tier]??-1;
 return Object.entries(acquisitionRoutes).filter(([id,r])=>known.has(id)&&canAcquire(id)&&!isQuestExclusive(id)&&(channel==="shop"?r.shops.includes(shop):channel==="loot"&&(r.loot===type||type==="beliebig")&&rarity>=r.minTier&&(r.minTier<3||rank>=r.minTier-2))).map(([id])=>id);
}

/* RC11 legendäre Questgegenstände (Quelle: integration/item-expansion/v1.5/05_erwerb_hostabgleich.csv, Spalten quest_kandidat/abschluss_kandidat).
   Nie Händler- oder Zufallsbeute. Wege: (1) gewählte Belohnung beim vorgesehenen Questabschluss, eine pro Abschluss;
   (2) extrem seltenes Angebot auf dem Midnight Obscura. q:null = Questzuordnung offen (Designentscheidung). */
const questExclusive=Object.freeze({"IX-A04":{q:"M06",e:"harmonie",src:"quest"},
 "IX-A16":{q:"M03",e:"offen",src:"quest"},
 "IX-A24":{q:"A03",e:"expedition",src:"quest"},
 "IX-B03":{q:"G04",e:"vereint",src:"quest"},
 "IX-B22":{q:"K10",e:"alle",src:"quest"},
 "IX-B23":{q:"M08",e:"frei",src:"quest"},
 "IX-B24":{q:"A03",e:"expedition",src:"quest"},
 "IX-C01":{q:null,e:null,src:"quest"},
 "IX-C03":{q:null,e:null,src:"quest"},
 "IX-C04":{q:"A03",e:"expedition",src:"quest"},
 "IX-C09":{q:"K09",e:"gleichgewicht",src:"quest"},
 "IX-C11":{q:"G03",e:"reform",src:"quest"},
 "IX-C13":{q:"K06",e:"geloest",src:"quest"},
 "IX-C16":{q:null,e:null,src:"quest"},
 "IX-C18":{q:"A04",e:"verbindung",src:"quest"},
 "IX-C19":{q:"M09",e:"wuerde",src:"quest"},
 "IX-C21":{q:"M01",e:"vereint",src:"quest"},
 "IX-C25":{q:null,e:null,src:"quest"},
 "IX-C28":{q:"A04",e:"verbindung",src:"quest"},
 "IX-C30":{q:"M08",e:"frei",src:"quest"},
 "IX-D01":{q:"M06",e:"harmonie",src:"quest"},
 "IX-D03":{q:"A04",e:"verbindung",src:"quest"},
 "IX-D06":{q:"K04",e:"versoehnt",src:"quest"},
 "IX-D09":{q:"M06",e:"harmonie",src:"quest"},
 "IX-D10":{q:"M08",e:"frei",src:"quest"},
 "IX-F01":{q:"K04",e:"anerkannt",src:"loot"},
 "IX-F02":{q:"G03",e:"reform",src:"loot"},
 "IX-F03":{q:"G04",e:"vereint",src:"quest"},
 "IX-F04":{q:null,e:null,src:"quest"},
 "IX-F05":{q:"M04",e:"sicherheitsrat",src:"quest"},
 "IX-F06":{q:"M07",e:"offengelegt",src:"quest"},
 "IX-F07":{q:"K09",e:"gleichgewicht",src:"loot"},
 "IX-F08":{q:null,e:null,src:"loot"},
 "IX-F09":{q:"K10",e:"alle",src:"quest"},
 "IX-F10":{q:"M08",e:"frei",src:"quest"},
 "IX-F11":{q:"G04",e:"vereint",src:"quest"},
 "IX-H07":{q:"G09",e:"saniert",src:"quest"},
 "IX-H09":{q:"M07",e:"geschuetzt",src:"quest"},
 "IX-H10":{q:"A03",e:"expedition",src:"quest"}});
const OBSCURA_RATE=0.02;
/* Items without a quest anchor (q:null: C01, C03, C16, C25, F04, F08) can only be found on the Midnight Obscura
   (author, 08.12.2026). The market opens once per in-game month; their own roll makes one of them appear about once
   per in-game year instead of practically never. Anchored items keep the 2 % roll as their second, rare route. */
const OBSCURA_ORPHAN_RATE=0.08;
function isQuestExclusive(id){return Object.prototype.hasOwnProperty.call(questExclusive,id)}
function questBinding(id){return questExclusive[id]||null}
function questRewardChoices(quest,end,{claimed=[],owned=[]}={}){const no=new Set([...claimed,...owned]);return Object.entries(questExclusive).filter(([id,b])=>b.q&&b.q===quest&&(b.e===end||b.e==="alle")&&canAcquire(id)&&!no.has(id)).map(([id])=>id)}
function obscuraPick({claimed=[],owned=[]}={},random=Math.random){const no=new Set([...claimed,...owned]);const open=Object.keys(questExclusive).filter(id=>canAcquire(id)&&!no.has(id));const pick=a=>a[Math.min(a.length-1,Math.floor(random()*a.length))];const orphans=open.filter(id=>!questExclusive[id].q);if(orphans.length&&random()<OBSCURA_ORPHAN_RATE)return pick(orphans);const anchored=open.filter(id=>questExclusive[id].q);if(!anchored.length||!(random()<OBSCURA_RATE))return null;return pick(anchored)}
function acquisitionPick(ctx,random=Math.random){const a=acquisitionCandidates(ctx);if(!a.length)return null;const p=ctx.channel==="shop"?.15:.10;return random()<p?a[Math.min(a.length-1,Math.floor(random()*a.length))]:null;}
root.VC_RC11=Object.freeze({narrativeObservation,mechanicDefinitions,sumMechanicEffects,itemMechanicValue,mechanicProc,mechanicEventPlan,conditionTransition,chargeTransition,typedChargeTransition,resourceTransition,resourceCostPlan,cooldownPlan,counterAttackPlan,defensiveEventDefinitions,shadowMeleeNegation,weaponEventDefinitions,weaponEventEffects,resonanceLockState,resonanceLockCommit,resonanceLockResult,resonanceLockPlan,scoutSpiderTargets,scoutSpiderRecords,scoutSpiderCommit,scoutSpiderRepairPlan,scoutSpiderPlan,scoutSpiderResult,c13VisionTrigger,c24Pair,c04ChronoPct,c04MovePlan,c02Proc,c03NightMana,situationalInventoryBonus,c25Targets,c25ExtraFx,legendaryHitPlan,legendaryFocus,legendaryChargePct,artifactActionPlan,artifactDie,soulCharge,lethalArtifactPlan,spectrometer,toolCheckBonus,spellDamagePct,effectiveStatBonus,movementResistance,conditionChanceBonus,chronometricPlan,get,canAcquire,acquisitionCandidates,acquisitionPick,questExclusive,isQuestExclusive,questBinding,questRewardChoices,obscuraPick,OBSCURA_RATE,OBSCURA_ORPHAN_RATE,runeFormulas,runeFormula,runeDamagePct,runeConditionBonus,resonanceAmmoBonus,runeManaPlan,starPlan,forcedMovePlan,windMovePlan,duelistPlan,hexTriggerPlan,prismElements,prismPlan,hexSupport,b03Ports,hexCostPlan,hexNetwork,legendaryWeaponPct,narrativeRequest,inventorySynergies,activationPlan,hexCharge,hexDischarge,dischargePlan,dischargeConditions,poisonStackPlan,poisonStackTick,ownShieldNova,shieldBreakPlan,hexManaPlan,activeArmor,armorContext,armorConditionResistance,armorHealing,armorDamageFactor,passiveEffects,passiveModifiers,ids:Object.freeze(catalog.map(x=>x.id)),masterShot,doubleAttack,conductor,hammerHeart,startShield,lamellar,shape,cells,footprintParity,geometryEffectDefinitions,geometryEffectPlan,timedProduction,gardenSupply,gardenGrowth,gardenPlantDefinitions,gardenHarvest,knowledgeKinds,knowledgeState,knowledgeTransition,hasKnowledge,creatureKnowledgeDefinitions,monsterHunterKnowledge,monsterHunterBonus,inventoryNetwork,inventoryPosition,footprintPorts,neighborCells,inventoryAdjacent,freeNeighborCells,adjacent,emptyNeighbors});
})(typeof window!=="undefined"?window:globalThis);
