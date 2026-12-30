"""Einmalig benutzt am 30.12.2026: Texte und Bildtafeln aus #489, #503 und #514 ins Buecherregal uebernehmen. /tmp/ch enthielt die ausgepackten Zweige und die wiederhergestellten Tafeln III bis IX."""
import re,os,json,glob,base64,io
from PIL import Image
import numpy as np
Q='/tmp/ch/data/books/bibliotheca-valcrestis/texts/';T='data/books/bibliotheca-valcrestis/'
R=['I','II','III','IV','V','VI','VII','VIII','IX','X']
# --- Tierzeichnungen
KURZ=['chronica-magorum','liber-prohibitus','chronica-obscura','herbarium-valcrestis','bestiarium-valcrestis']
alt=json.load(open('/tmp/ch/'+T+'index.json'))['books'][:41];z={}
for b in alt:
    z[b['series']]=z.get(b['series'],0)+1;nr=os.path.basename(b['art'])[:2]
    Image.open('/tmp/ch/'+b['art']).convert('RGB').save(f"assets/buchtiere/{b['series']}_{R[z[b['series']]-1]}.webp",quality=82,method=6)
print(z,[ (b['title'][:28],os.path.basename(b['art'])) for b in alt[::8]])
# --- Vignetten
def rahmen(im,x0,y0,x1,y1):return im.crop((x0,y0,x1,y1))
V={}
def lade(n):return Image.open('/tmp/ch/assets/books/bibliotheca/wege-orte-01-kirchenviertel.jpg' if n==1 else f'/tmp/ch/rett/{41-1+n}.png' if 3<=n<=9 else f'/tmp/ch/assets/books/bibliotheca/{40+n}.jpg').convert('RGB')
UNTEN={3:(268,340),4:(268,322),5:(252,338),6:(238,338),7:(252,324),8:(252,338),9:(268,324)}
for n in range(1,11):
    im=lade(n);W,H=im.size
    if n==1:
        X=[(12,394),(408,790),(805,1188)];Y=[(8,210),(230,436),(456,646),(668,886)]
    else:
        X=[(k*W//5+(12 if k else 10),(k+1)*W//5-9) for k in range(5)]
        Y=[(12,290),(308,588)] if n in(2,10) else [(12,UNTEN[n][0]-4),(UNTEN[n][1]+4,588)]
    if n==8:Y[1]=(Y[1][0],576)
    V[n]=[im.crop((x[0],y[0],x[1],y[1])) for y in Y for x in X]
# Bild -> Eintrag: in V und VI weicht die Tafel vom Text ab
ZU={5:{8:7,9:9,10:None},6:{9:9,10:None}}
OHNE={5:{9:None},6:{}}
def vig(n,k):
    if n==5:return {9:10,10:None}.get(k,k)
    if n==6:return {9:10,10:None}.get(k,k)
    return k
gr=0;ko=[]
NAME={2:'Kronhügel',3:'Arkanum',4:'Gildenring',5:'Messingviertel',6:'Steinbezirk',7:'Hafenviertel',8:'Hain',9:'Gosse',10:'Tiefe'}
G={2:('den Kronhügel','Der Kronhügel','am Schloss Valcrest','den Pavillon der Masken'),3:('das Arkanum','Das Arkanum','am See der sieben Siegel','die Schenke Zum Tintenfass'),4:('den Gildenring','Der Gildenring','am Großen Platz des Handels','das Haus der Kartografen'),5:('das Messingviertel','Das Messingviertel','an der Zahnradbörse','die Schrottkathedrale'),6:('den Steinbezirk','Der Steinbezirk','am Gasthaus zum Steinkrug','den Jahrmarktplatz'),7:('das Hafenviertel','Das Hafenviertel','an den Hafendocks','das Kartenhaus der Kapitäne'),8:('den Hain','Der Hain','an der Hainpforte','die Waldschmiede'),9:('die Gosse','Die Gosse','an der Kupferbrücke','die Dachbrücken'),10:('die Tiefe','Die Tiefe','in der Kanalisation','das Herz unter der Stadt')}
def eins(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a));return s.replace(a,b)
VERB=re.compile(r'im Spiel|Spielregel|Spielkatalog|Spielzuordn|Berufsdaten|Werkstattfunktion|freigeschaltet|Redaktion|redaktionell|Buch-ID|\bPR\b|Reader|Mature|assets/books|KIR-|kronhuegel|das Viertel (?!am)')
def fertig(s,ziel):
    s=re.sub(r'^---\s*$\n?','',s,flags=re.M);s=re.sub(r'[ ]+$','',s,flags=re.M);s=re.sub(r'\n{3,}','\n\n',s).strip()+'\n';m=VERB.search(s);assert not m,(ziel,s[m.start()-60:m.end()+40])
    os.makedirs(os.path.dirname(T+ziel),exist_ok=True);open(T+ziel,'w',encoding='utf8').write(s);return s
def orte(s,n):
    global gr
    def f(m):
        global gr
        k=int(m[1]);p=vig(n,k);t=f'## {k}. {m[2]}\n\n'
        if p:
            d=f'assets/wege/{n:02d}_{k:02d}.webp';V[n][p-1].save(d,quality=86,method=6);gr+=os.path.getsize(d);t+=f'![{m[2]}]({d} "Aquarell aus dem Reisejournal")\n\n'
        return t+f'**{m[3]}**\n'
    s,c=re.subn(r'^#{2,3} (\d+)\. (.+?) — (★+☆*)[ ]*$',f,s,flags=re.M);assert c==(12 if n==1 else 10),c;return s
BUCH=[]
# Band I
s=open(Q+'wege-und-orte-valcrestis/01_kirchenviertel.md',encoding='utf8').read();s=s[:s.index('# Spielintegration')]
s=eins(s,'# Wege und Orte Valcrestis I\n## Das Kirchenviertel – Heilige Hallen, dünne Wände','# Wege und Orte Valcrestis I – Das Kirchenviertel\n\n*Heilige Hallen, dünne Wände*')
s=re.sub(r'^!\[Aquarelltafel.*\n','',s,flags=re.M);s=re.sub(r'^\*Die zwölf Vignetten.*\n','',s,flags=re.M)
s=orte(s,1);s=eins(s,'### Verborgener Ort · nur für erwachsene Reisende\n','')
s=eins(s,' Das Haus bleibt verborgen, bis der Reisende den Hinweis aus diesem Band kennt. Der Ort wird auf der Karte markiert, sobald die Lektüre abgeschlossen ist und die erwachsene Sicht im Spiel freigeschaltet ist.',' Wer den Hinweis nicht kennt, geht daran vorbei.')
# 18+: Eintrag 12 und sein Absatz im Rundgang erscheinen nur mit Erwachsenenmodus
i=s.index('## 12. Der Samtene Schleier');k=s.index('## Ein Rundgang für einen langen Tag');s=s[:i]+'<!--18-->\n'+s[i:k].rstrip().removesuffix('---').rstrip()+'\n\n<!--/18-->\n'+s[k:]
a='Der Samtene Schleier gehört nicht auf einen gewöhnlichen Rundgang. Wer den Ort sucht, sollte zuerst wissen, warum.';s=eins(s,a,'<!--18-->\n'+a+'\n<!--/18-->')
BUCH.append(('wege-und-orte-valcrestis','I','Das Kirchenviertel','01-kirchenviertel','texts/wege-und-orte-valcrestis/01_kirchenviertel.md',fertig(s,'texts/wege-und-orte-valcrestis/01_kirchenviertel.md')))
for n in range(2,11):
    f=sorted(glob.glob(Q+f'wege-und-orte-valcrestis/{n:02d}_*.md'))[0];s=open(f,encoding='utf8').read();s=s[:s.index('## Redaktionelle und technische Angaben')]
    m=re.match(r'# Wege und Orte Valcrestis \d+\n## (\w+) – (.+)\n',s);assert m[1]==NAME[n];s=f'# Wege und Orte Valcrestis {R[n-1]} – {NAME[n]}\n\n*{m[2]}*\n'+s[m.end():]
    ueber,ist,am,letzt=G[n]
    s,c=re.subn(r'über das Viertel \w+: (.*?), dessen Besitzer offenbar alle noch leben\.\*',rf'über {ueber}: \1, dessen Schreiber offenbar alle noch leben.*',s);assert c==1
    s=re.sub(r'^!\[Aquarelltafel.*\n+','## Ein Wort vorweg\n\n',s,flags=re.M);s=eins(s,'## Orte und Eindrücke\n','')
    s,c=re.subn(r'Beginne am .+? und lass dir',f'Beginne {am} und lass dir',s);assert c==1
    s,c=re.subn(r'Hebe dir den .+? für den Schluss auf',f'Hebe dir {letzt} für den Schluss auf',s);assert c==1
    s,c=re.subn(r'^\w+ ist kein Viertel, das man',f'{ist} ist kein Viertel, das man',s,flags=re.M);assert c==1
    s=orte(s,n);z='texts/wege-und-orte-valcrestis/'+os.path.basename(f);idx=next(b for b in json.load(open('/tmp/ch/'+T+'index.json'))['books'] if b['file']==z)
    BUCH.append(('wege-und-orte-valcrestis',R[n-1],NAME[n],idx['id'].split('.')[1],z,fertig(s,z)))
# Gilden
s=open(Q+'gilden-handwerk-valcrestis/01_Die_Gilden_Valcrestis.md',encoding='utf8').read()
s=eins(s,'\n## Rang, Ruf und Zugehörigkeit\n','\n\n*Rang, Ruf und Zugehörigkeit*\n');s=eins(s,'## Titelseite\n\n### Für jene, die','## Für jene, die')
s=eins(s,'In den gegenwärtigen Spielregeln gibt es vier Rufschwellen: **10, 30, 60 und 85**.','Die Schreiber der Stadt zählen Ruf in Punkten und kennen vier Schwellen: **10, 30, 60 und 85**.');s=eins(s,'der dem Nachbarn nicht grüßt','der den Nachbarn nicht grüßt')
BUCH.append(('gilden-handwerk-valcrestis','I','Die Gilden Valcrestis','01-die-gilden-valcrestis','texts/gilden-handwerk-valcrestis/01_Die_Gilden_Valcrestis.md',fertig(s,'texts/gilden-handwerk-valcrestis/01_Die_Gilden_Valcrestis.md')))
s=open(Q+'gilden-handwerk-valcrestis/02_Zeichen_der_Meister.md',encoding='utf8').read()
s=eins(s,'\n## Handwerk, Lehrjahre und Werkstätten\n','\n\n*Handwerk, Lehrjahre und Werkstätten*\n');s=eins(s,'## Titelseite\n\n### Was Hände','## Was Hände')
s=eins(s,'welche Fertigkeit ihnen im Spiel zugeordnet ist','welche Fertigkeit sie verlangen')
s,c=re.subn(r'Die vorhandenen Berufsdaten führen elf Berufe\..*?Spielzuordnungen\.','Die Stadt kennt elf Berufe. Jeder hat seine Bezirke, eine Begabung, auf die er sich stützt, und eine Fertigkeit, die er schult. Mit wachsender Übung steigt man in seinem Beruf auf, und am Ende stehen zwei Meisterwege zur Wahl.',s,flags=re.S);assert c==1
s=eins(s,'arbeitet im **Hain** und am **Tempel**','arbeitet im **Hain** und im **Kirchenviertel**');s=eins(s,'In der bestehenden Werkstattfunktion wählt man dafür','In der Werkstatt wählt man dafür')
# die Namen der Geheimrezepte soll der Spieler selbst entdecken
s,c=re.subn(r'Zu den verborgenen Rezepten gehören etwa.*?Diese Namen sind im Spielkatalog belegt\.','Fragt man nach den verborgenen Rezepten, werden die Meister einsilbig. Es gibt sie, sagen sie, und dann räumen sie auffällig lange den Tisch auf.',s,flags=re.S);assert c==1
BUCH.append(('gilden-handwerk-valcrestis','II','Zeichen der Meister','02-zeichen-der-meister','texts/gilden-handwerk-valcrestis/02_Zeichen_der_Meister.md',fertig(s,'texts/gilden-handwerk-valcrestis/02_Zeichen_der_Meister.md')))
# Katalog: ohne den 18+-Teil
idx=json.load(open(T+'index.json'));cat=json.load(open(T+'catalog.json'))
for ser,r,t,i,f,s in BUCH:
    o=re.sub(r'<!--18-->[\s\S]*?<!--/18-->\n?','',s);p=[x.strip() for x in re.split(r'^(?=## )',o,flags=re.M)];id=f'book-{ser}.{i}';nm=('Wege und Orte Valcrestis ' if ser[0]=='w' else 'Gilden, Handwerk und Handel ')+r+' – '+t
    idx['books'].append({'id':id,'title':nm,'series':ser,'file':f,'pageCount':len(p)});cat['catalog']['titles'].append({'id':id,'name':nm,'pages':[{'id':f'p{k:02d}','text':x} for k,x in enumerate(p,1)],'secrets':[]})
if 'count' in idx:idx['count']=len(idx['books'])
for f,j in(('index.json',idx),('catalog.json',cat)):open(T+f,'w',encoding='utf8').write(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
json.dump([b[:5] for b in BUCH],open('/tmp/ch/buch.json','w'),ensure_ascii=False)
# Cover: Ortsreihe mit einer eigenen Vignette, Gildenreihe mit Zeichen
MOT={1:5,2:1,3:7,4:1,5:2,6:5,7:9,8:4,9:1,10:8}
def cover(datei,bg,fg,kopf,zeilen,r,mitte):
    y=318 if len(zeilen)>1 else 326;tx=''.join(f'<text x="143" y="{y+i*21}" font-size="{18 if len(z)<=20 else 15}">{z}</text>' for i,z in enumerate(zeilen))
    open('assets/ui_v2/book-covers/'+datei,'w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><rect x="20" y="10" width="270" height="400" rx="12" fill="#b9a784"/><rect x="8" y="4" width="270" height="400" rx="12" fill="{bg}" stroke="#bfa471" stroke-width="3"/>{mitte}<g fill="none" stroke="{fg}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="28" y="24" width="230" height="360"/></g><g fill="{fg}" text-anchor="middle" font-family="serif"><text x="143" y="53" font-size="17">{kopf}</text>{tx}<text x="143" y="372" font-size="26">{r}</text></g></svg>\n')
for n in range(1,11):
    v=V[n][MOT[n]-1];w,h=v.size;q=min(w/180,h/215);v=v.crop((int((w-180*q)/2),int((h-215*q)/2),int((w+180*q)/2),int((h+215*q)/2))).resize((270,322),Image.LANCZOS);b=io.BytesIO();v.save(b,'webp',quality=80,method=6)
    t='KIRCHENVIERTEL' if n==1 else NAME[n].upper()
    cover(f'Wege_und_Orte_Valcrestis_{R[n-1]}.svg','#5a3a22','#e2c78f','WEGE UND ORTE',[t],R[n-1],f'<image x="53" y="70" width="180" height="215" preserveAspectRatio="none" href="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}"/><rect x="53" y="70" width="180" height="215" fill="none" stroke="#e2c78f" stroke-width="2"/>')
S='<g fill="none" stroke="#d9c08a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">%s</g>'
cover('Gilden_und_Handwerk_I.svg','#23384a','#d9c08a','GILDEN UND HANDWERK',['DIE GILDEN','VALCRESTIS'],'I',S%'<path d="M143 84L214 108V176Q214 240 143 276Q72 240 72 176V108ZM143 84V276M72 172H214M96 124L118 152M118 124L96 152M168 150V126L180 134L192 126V150ZM108 196V226M94 210H122M166 226Q180 188 194 226M172 212H188"/>')
cover('Gilden_und_Handwerk_II.svg','#4a2b22','#d9c08a','GILDEN UND HANDWERK',['ZEICHEN DER','MEISTER'],'II',S%'<path d="M84 128L104 108L128 132L108 152ZM118 142L196 220L184 232L106 154M200 112A26 26 0 1 0 214 146L194 140L190 122ZM178 150L98 230A12 12 0 0 0 114 246L196 166M84 268H202"/>')
print('Vignetten',len(glob.glob('assets/wege/*')),round(gr/1e6,2),'MB; Tiere',round(sum(map(os.path.getsize,glob.glob('assets/buchtiere/*')))/1e6,2),'MB; Bücher',len(idx['books']))
