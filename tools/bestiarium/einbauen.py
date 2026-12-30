# The author's bestiary (texts with DM notes, one 4 x 4 plate sheet per volume) becomes the books of the game.
# python einbauen.py <folder with Baende/ and Bilder/>
# Player book: every section except "Spielleitung", editorial wording replaced (WORTE). DM notes: docs/buecher/BESTIARIUM_SPIELLEITUNG.md.
import sys,os,re,json
from PIL import Image
Q=sys.argv[1];W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');T=W+'/data/books/bibliotheca-valcrestis/'
ROEM=['I','II','III','IV','V','VI','VII','VIII']
DATEI=['01_Bestiae_Silvestres','02_Creaturae_Profundis','03_Bestiae_Aquaticae','04_Bestiae_Caeli_et_Altitudinis','05_Monstra_Camporum_et_Arenarum','06_Fauna_Arcana_et_Mirabilia','07_Constructa_Mortui_et_Chimaerae','08_Fabulae_Relicta_et_Bestiae_Incognitae']
# grid lines measured on the sheets: x, y (the rows are not equally high)
RASTER=[((0,315,630,945,1262),(0,312,608,906,1246)),((0,315,629,943,1261),(0,316,613,897,1247)),((0,314,629,944,1261),(0,315,613,914,1247)),((0,312,623,935,1247),(0,315,630,945,1261)),
 ((0,313,625,938,1246),(0,313,629,944,1263)),((0,312,619,934,1246),(0,310,610,917,1263)),((0,311,623,935,1246),(0,311,629,917,1262)),((0,313,628,940,1254),(0,312,626,939,1254))]
VERSATZ={(7,14):(311,591),(7,15):(591,935)} # volume VII: the line between plates 14 and 15 stands further left
WORTE={
1:[('Als mögliche Materialien werden Abgeworfenes Geweihfragment verzeichnet.','Als mögliches Material wird ein abgeworfenes Geweihfragment verzeichnet.'),('Als mögliche Materialien werden Nebelfell, Existenz unbestätigt verzeichnet.','Als mögliches Material wird Nebelfell genannt; seine Existenz ist unbestätigt.')],
3:[('keine Giftfähigkeit vorgesehen','nicht giftig'),('kein regulärer Kampfgegner','kein Kampfgegner'),('keine Jagdaufgabe','keine Jagd nötig'),('Sekretprobe als fiktives Alchemiematerial','Sekretprobe'),('keine reale Heilanleitung','keine Heilanleitung'),('Abgelöstes Leuchtgel als Vorschlag','Abgelöstes Leuchtgel'),('Verbindung zum Herbarium Spiegelalge prüfen','Vergleich mit der Spiegelalge des Herbariums'),('Tarnungsanalyse; Eliteprofil nur nach Freigabe','Tarnungsanalyse'),('Elementarwesen-Abgleich','Vergleich mit Elementarwesen'),('Leuchtorgan nur als genehmigter Loot-Vorschlag','Leuchtorgan; nicht gesichert'),('Reines Lore-Mysterium; kein Spawn oder Boss ohne Freigabe','Berichte sammeln; das Wesen bleibt ein Rätsel')],
4:[('Die Gruppe prüft den Ort','Man prüfe den Ort'),('deshalb darf eine Begegnung nicht als Gelegenheit zum Fang ausgespielt werden','deshalb ist eine Begegnung keine Gelegenheit zum Fang'),('Keine Werte oder Elementarresistenzen aus diesem Band ableiten','Dieser Band kann keine Widerstände belegen')],
5:[('erhält durch dieses Buch automatisch Werte, Beute oder einen festen Platz in der Welt','gilt allein durch dieses Buch als erwiesen')],
6:[('ohne sie zu Besitz, Beute oder automatischen Belohnungen zu erklären','ohne sie zu Besitz oder Beute zu erklären'),(' Das perlmuttartige sechsbeinige Wesen steht mit einer bekannten Valcrest-Erzählung in Verbindung; seine Spezies, Herkunft und mögliche Freundschaft bleiben dennoch eigenständige Entscheidungen im Spiel.',' Art und Herkunft des perlmuttartigen sechsbeinigen Wesens bleiben ungeklärt.'),('Gelrückstand nur mit Glasprobe und DM-Freigabe','Gelrückstand nur als Glasprobe'),
 # quest M02 "Das Wesen im Gewächshaus": arch, other reality and forced bonds are its secret
 ('Überwucherter Steinbogen und feuchte Gewächshäuser; frische Spuren können in fremde Räume führen.','Verwilderte Gärten und feuchte Gewächshäuser; frische Spuren enden manchmal ohne erkennbaren Grund.'),('Ältere Geschichten sprechen von einer Spezies, die Magie vor den Menschen beobachtete und freiwillige Freundschaft kannte.','Ältere Geschichten sprechen von einer Art, die Magie schon vor den Menschen kannte.'),('Das Findelkind hielt Abstand','Das Wesen hielt Abstand'),('Erzwungene Bindung zerstört Vertrauen; tatsächliche biologische Schwächen sind noch offen.','Sehr scheu; wer es bedrängt, sieht es nicht wieder. Schwächen sind nicht bekannt.')],
7:[('keine pauschalen Schwächen oder Kampfwerte vor','keine pauschalen Schwächen vor'),('keine pauschale Elementarschwäche festlegen','keine pauschale Elementarschwäche bekannt'),('sofern der DM die Konstruktion bestätigt','sofern es sicher ein Konstrukt war'),('heilige/arkanische Interaktionen sind DM-Entscheidung','heilige und arkane Einflüsse sind ungeklärt'),('Keine Knochen als Loot; Grabstätte respektieren','Keine Knochen entnehmen; Grabstätte respektieren'),('nicht als pauschale Schwäche nutzen','eine pauschale Schwäche ist das nicht'),('aber nicht als Lösung vorgesehen','aber keine Lösung'),('möglicherweise ohne aktive Energiequelle; keine Werte ableiten','möglicherweise ohne aktive Energiequelle')],
8:[('Der Band setzt keine neue Quest, keinen Boss und keine kanonische Wahrheit fest. Die Spielleitung kann Geschichten einzeln aufgreifen, verändern oder als reine Überlieferung stehen lassen.','Der Band setzt keine Wahrheit fest; jede Geschichte kann reine Überlieferung sein.'),('Rückenrücken','Rücken')]}
VERBOTEN=re.compile(r'Spielleitung|\bDM\b|Loot|Spawn|\bBoss|Freigabe|Kampfwert|\bWerte\b|Quest|fiktiv|\bLore\b|Vorschlag|im Spiel|Freischalt|Belohnung|Talentimpuls|Findelkind|Steinbogen')
os.makedirs(W+'/assets/bestiarium',exist_ok=True);dm=[];kat=[];ind=[];summe=0
for n,(r,d) in enumerate(zip(ROEM,DATEI),1):
    s=open(f'{Q}/Baende/Band_{r}.md',encoding='utf8').read().replace('\r','').strip()+'\n'
    titel=re.match(r'# Bestiarium Valcrestis – (\w+): (.+)\n',s);assert titel[1]==r;name=titel[2];dm.append(f'## {r} – {name}\n')
    for e in re.split(r'^(?=## \d\d – )',s,flags=re.M)[1:]:
        dm.append('### '+re.match(r'## (.+)',e)[1]+'\n');teile=re.findall(r'^### Spielleitung: (.+)\n+((?:(?!^#).*\n)+)',e,re.M);assert len(teile)==2
        dm+=[f'- **{a}:** {" ".join(b.split())}' for a,b in teile]+['']
    s=re.sub(r'^### Spielleitung:.*?(?=^##|\Z)','',s,flags=re.M|re.S);s,k=re.subn(r'^\*(?:Ergänzung|Hinweis) für die Spielleitung.*\n','',s,flags=re.M);assert k==(n not in(2,3)),r
    for a,b in WORTE.get(n,[]):assert s.count(a)==1,(r,a,s.count(a));s=s.replace(a,b)
    s=re.sub(r'^(### .+)\n(?=\S)',r'\1\n\n',s,flags=re.M);namen=dict(re.findall(r'^## (\d\d) – (.+)$',s,re.M));assert len(namen)==16
    s,k=re.subn(r'^\*Abbildung: Tafel (\w+), Feld (\d\d) .*\*$',lambda m:f'![{namen[m[2]]}](assets/bestiarium/{n:02d}_{m[2]}.webp "Kohlezeichnung aus dem Reisejournal")',s,flags=re.M);assert k==16
    s=re.sub(r'\n{3,}','\n\n',s).strip()+'\n';assert not VERBOTEN.search(s),(r,VERBOTEN.search(s))
    open(f'{T}texts/bestiarium-valcrestis/{d}.md','w',encoding='utf8').write(s)
    seiten=[x.strip() for x in re.split(r'^(?=## )',s,flags=re.M)];id='book-bestiarium-valcrestis.'+d.lower().replace('_','-')
    voll=f'Bestiarium Valcrestis {r} – {name}'
    kat.append({'id':id,'name':voll,'pages':[{'id':f'p{i:02d}','text':x} for i,x in enumerate(seiten,1)],'secrets':[]});ind.append({'id':id,'title':voll,'series':'bestiarium-valcrestis','file':f'texts/bestiarium-valcrestis/{d}.md','pageCount':len(seiten)})
    b=Image.open(f'{Q}/Bilder/Bestiarium_{r}_Tafel.png').convert('RGB');gx,gy=RASTER[n-1];assert b.size==(gx[4],gy[4])
    if n==7:b.paste(b.crop((612,918,618,1066)),(619,918)) # there the ordinary grid line still runs through the parchment of plate 15
    for i in range(16):
        x0,x1=VERSATZ.get((n,i+1),gx[i%4:i%4+2]);y0,y1=gy[i//4:i//4+2]
        p=f'{W}/assets/bestiarium/{n:02d}_{i+1:02d}.webp';b.crop((x0+4,y0+4,x1-4,y1-4)).save(p,quality=88,method=6);summe+=os.path.getsize(p)
for f,holen,neu in(('catalog.json',lambda j:j['catalog']['titles'],kat),('index.json',lambda j:j['books'],ind)):
    j=json.load(open(T+f,encoding='utf8'));l=holen(j);k=next(i for i,b in enumerate(l) if 'bestiarium' in b['id']);l[:]=[b for b in l if 'bestiarium' not in b['id']];l[k:k]=neu
    if 'count' in j:j['count']=len(l)
    open(T+f,'w',encoding='utf8').write(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
open(W+'/docs/buecher/BESTIARIUM_SPIELLEITUNG.md','w',encoding='utf8').write('# Bestiarium Valcrestis I bis VIII – Hinweise für die Spielleitung\n\nAus der Lieferung des Autors vom 30.12.2026, im Wortlaut. Alles hier ist **nicht aktiv**: Vorschläge zu Fundzeichen, Begegnung, Beute, Echo und Talent, keine Werte, Drops oder Freischaltungen. Der Spieler sieht davon nichts.\n\n'+'\n'.join(dm).strip()+'\n')
print(f'{len(ind)} Bände, 128 Tafeln, {summe/1e6:.2f} MB')
