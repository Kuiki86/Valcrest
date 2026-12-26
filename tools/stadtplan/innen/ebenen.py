"""Writes data/locations/ebenen.js from gebaeude.json and unter.json (run gebaeude.py and unter.py first)."""
import json, os, sys
H=os.path.dirname(os.path.abspath(__file__))+'/'; R=H+'../../../data/locations/'; I=(sys.argv[1] if len(sys.argv)>1 else H)+'/'
g=json.load(open(I+'gebaeude.json'))['maps']; u=json.load(open(I+'unter.json')); N=lambda de,en:{'de':de,'en':en}
F={'GOS-028':{-1:N('Zisternenhallen','Cistern halls')},'KRH-002':{-1:N('Keller','Cellars'),0:N('Erdgeschoss','Ground floor'),1:N('Obergeschoss','Upper floor'),2:N('Kronturm','Crown tower')},'KIR-004':{-1:N('Krypta','Crypt'),0:N('Tempelhalle','Temple hall'),1:N('Empore','Gallery')},'KRH-004':{-1:N('Keller','Cellars'),0:N('Erdgeschoss','Ground floor'),1:N('Obergeschoss','Upper floor')},'KIR-006':{0:N('Erdgeschoss','Ground floor'),1:N('Obergeschoss','Upper floor')},'ARK-010':{-2:N('Versiegeltes Geschoss','Sealed level'),-1:N('Keller','Cellars'),0:N('Erdgeschoss','Ground floor'),1:N('Erster Stock','First floor'),2:N('Zweiter Stock','Second floor'),3:N('Dritter Stock','Third floor')}}
# a building whose floors are all closed does not show up at all (canal entrances, GOS-028)
# a sealed floor: x opens it once known, d is the place whose discovery shows that it exists
SEAL={('ARK-010',-2):{'x':'ARK-108','d':'ARK-036'},('GOS-028',-1):{'x':'GOS-110','d':'GOS-110'}}
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
B={m:{'f':[{'n':n,'img':'img/'+v['floors'][str(n)],'t':F[m][n],**SEAL.get((m,n),{})} for n in sorted(F[m])],'s':v.get('schild',[500,48,360]),**({'w':v['worte']} if 'worte' in v else {}),'r':v['rooms']} for m,v in g.items()}
U={str(-int(k)):{'img':f'img/unterwelt_{k}.webp','s':[324,1222,320],**v} for k,v in u.items()}
open(R+'ebenen.js','w',encoding='utf8').write('''/* Ebenen der Stadtkarte: Grundrisse der großen Gebäude und die Gänge unter der Stadt.
   Erzeugt mit tools/stadtplan/innen (gebaeude.py, unter.py). Alle Karten nutzen 1000 × 1280 Einheiten.
   BAU: f Stockwerke (n Nummer, img Bild, t Name je Sprache; versiegelt: x Ort, der es öffnet, d Ort, der es verrät) · s Schriftrolle (Mitte, Breite) · w Worte in einem Raum, etwa die Namen der Altäre (Stockwerk, Raum, Text) · r Räume: Stockwerk, Mitte und Umriss je Ort aus orte.js.
   UNTER: n Punkte der Gänge (x,y,…) · e Verbindungen (Punkt,Punkt,…) · k Wege zwischen Orten · o Punkt je Ort · r Größe der Kammer. Daraus entsteht der Nebel. */
(function(root){'use strict';
const BAU={
'''+',\n'.join(f'"{m}":{j(v)}' for m,v in B.items())+'''};
const UNTER={
'''+',\n'.join(f'"{k}":{j(v)}' for k,v in U.items())+'''};
/* Wo liegt ein Ort? Liefert Karte ('' = Stadt), Stockwerk und Lage; ein Raum kann mehrfach vorkommen. */
const inside=(map,id)=>BAU[map]?.r[id]||[];
const home=id=>Object.keys(BAU).find(m=>BAU[m].r[id])||'';
const api={BAU,UNTER,inside,home,floors:map=>map?BAU[map].f.map(f=>f.n):[-3,-2,-1,0],floor:(map,n)=>BAU[map]?.f.find(f=>f.n===n)||null};
if(typeof module==='object'&&module.exports)module.exports=api;root.ValcrestLevels=api;
})(typeof globalThis!=='undefined'?globalThis:this);
''')
