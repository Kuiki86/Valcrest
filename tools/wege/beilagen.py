"""Fuenf Beilagen zum Reisefuehrer mit Raetsel (Entwuerfe: docs/buecher/entwuerfe-reisefuehrer).
Schreibt texts/beilagen/*.md und die Eintraege in special-editions.json; mehrfach ausfuehrbar."""
import json,re,glob
W='data/books/bibliotheca-valcrestis/';D='docs/buecher/entwuerfe-reisefuehrer/'
def teil(s,titel):
    m=re.search(r'^#{2,4} '+re.escape(titel)+r'\n+(.*?)(?=^#{2,4} |\Z)',s,re.M|re.S);assert m,titel;return m[1].strip()
def eins(s,a,b):
    assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
B=[
dict(nr='01',datei='01_Die_siebte_Glocke.md',buch='01-kirchenviertel',id='siebte-glocke',echo='seherblick',ab18=True,
 ort=('kir-glaubenslehren','Bibliothek der Glaubenslehren','tempel','KIR-023','bibliothek der glaubenslehren'),
 ziel=('kir-samtener-schleier','Der Samtene Schleier','tempel','KIR-002','samtene[rn]? schleier'),
 entdeckt='KIR-002',spur='Die Spur führt in den Samtenen Schleier, er steht jetzt auf deiner Karte. Hinein kommst du nur mit Einladung. Durchsuche dort die Bücher.',
 rumor='In der Bibliothek der Glaubenslehren sollen drei lose Blätter liegen, auf jedem dieselbe kleine Kerbe.',
 b='P065',d=1,st=[dict(t='Drei Zeichen sind übrig: Buch, Schritt und Glocke. Ordne sie so, wie die Randnotizen es verlangen.',u='order',o=['Buch','Schritt','Glocke'],a=['Glocke|Buch|Schritt'],s='Glocke, Buch, Schritt',h=['Die Notizen sagen „zuerst“, „danach“ und „zuletzt“. Die Zeichen stehen für die Stunde, den bewahrten Namen und einen Menschen auf dem Weg.','Die Stunde kommt zuerst, und sie wird von der Glocke angezeigt.'])],
 nach='Hinter der siebten Kerbe'),
dict(nr='02',datei='02_Das_Fenster_ohne_Wappen.md',buch='02-kronhuegel',id='fenster-ohne-wappen',echo='inst_nachforschung',
 ort=('krh-koenigliches-museum','Königliches Museum','kronhuegel','KRH-050','königliches museum'),
 rumor='Im Königlichen Museum soll jemand eine Beilage zu diesem Band versteckt haben, bei den drei Fenstern der Ostgalerie.',
 b='P057',d=2,st=[dict(t='Drei Zeichnungen, drei Blicke. Ordne sie: zuerst der Blick nach draußen, dann der Blick in den Raum, zuletzt der Blick auf den Betrachter.',u='order',o=['Handfläche','Leerer Brunnen','Innenraum'],a=['Leerer Brunnen|Innenraum|Handfläche'],s='Leerer Brunnen, Innenraum, Handfläche',h=['Zwei der Ansichten stehen schon im Museumskatalog: der Platz und der Saal.','Der Brunnen steht auf dem Platz, also draußen. Die Hand gehört dem, der davorsteht.']),
  dict(t='Das dritte Fenster trägt kein Wappen, weil es weder den Platz noch den Saal zeigt. Was ist eine blanke Scheibe, die dir deine eigene Hand zurückgibt? Ein Wort.',u='text',a=['SPIEGEL','EINSPIEGEL','DERSPIEGEL','SPIEGELBILD'],s='Spiegel',h=['Gesucht ist kein Stifter und kein Haus, sondern ein Gegenstand.','Neben der Nummer steht im Katalog ein kleiner Strich. Er hat denselben Namen wie das, was du suchst: S _ _ _ _ _ L.'])],
 nach='Das Fach hinter der Wandtafel'),
dict(nr='03',datei='03_Die_Sternenkarte_mit_fehlendem_Punkt.md',buch='03-arkanum',id='sternenkarte',echo='runengedaechtnis',
 ort=('ark-turmbibliothek','Turmbibliothek','arkanum','ARK-013','turmbibliothek'),
 rumor='In der Turmbibliothek soll zwischen zwei Abhandlungen über Runen eine Sternenkarte liegen, auf der ein Punkt fehlt.',
 b='P033',d=2,st=[dict(t='Verbinde die Zeichen der Karte. Beginne beim Wanderer und nimm nur die Punkte, zu denen eine Linie führt. Nicht jeder Punkt gehört dazu.',u='seq',o=['Stiller Stern','Ausgang','Freie Mitte','Gekerbter Stern','Wanderer'],a=['Wanderer|Ausgang|Gekerbter Stern'],s='Wanderer, Ausgang, gekerbter Stern',h=['Die Karte zeigt mehr Zeichen, als sie braucht. Zwei bleiben unberührt.','Zum stillen Stern führt keine durchgezogene Linie, und die Mitte soll frei bleiben.'])],
 nach='Die Lesernische'),
dict(nr='07',datei='07_Die_Karte_die_bei_Ebbe_endet.md',buch='07-hafen',id='karte-bei-ebbe',echo='schatzsinn',
 ort=('haf-kartenhaus','Kartenhaus der Kapitäne','hafen','HAF-034','kartenhaus'),
 ziel=('haf-ertrunkener-koenig','Taverne zum Ertrunkenen König','hafen','HAF-035','ertrunkenen? könig'),
 spur='Die Spur führt zur Taverne zum Ertrunkenen König im Hafen. Nimm die Karte mit und durchsuche dort die Schriften.',
 rumor='Im Kartenhaus der Kapitäne soll eine Karte liegen, deren Küstenlinie mitten im Hafen abgeschnitten ist.',
 b='P047',d=2,st=[dict(t='Ordne die drei Zeichen vom Kartenrand danach, was mit dem Wasser geschieht: erst steht es hoch, dann fällt es, dann ruht es.',u='order',o=['Leerer Anker','Voller Kreis','Offene Mondsichel'],a=['Voller Kreis|Offene Mondsichel|Leerer Anker'],s='Voller Kreis, offene Mondsichel, leerer Anker',h=['Die Zeichen sind keine Uhrzeiten. Lies „Ankunft“, „Wasser fällt“ und „Warten“ als Zustände.','Der leere Anker steht für das Ende der Bewegung.'])],
 nach='Unter der losen Planke'),
dict(nr='10',datei='10_Die_Schicht_unter_der_Schicht.md',buch='10-tiefe',id='schicht',echo='inst_geschichte',
 ort=('tie-archiv-der-alten','Archiv der Alten','tiefe','TIE-030','archiv der alten'),
 rumor='Im Archiv der Alten sollen vier Schriftstücke falsch einsortiert sein. Jemand hat eine Berichtigung dazugelegt.',
 b='P003',d=3,st=[dict(t='Ordne die vier Schriftstücke nach der Reihenfolge ihrer Stimmen, die älteste zuerst.',u='order',o=['Abschrift','Bericht über die Tür','Brief ohne Datum','Verzeichnis der Nachtwache'],a=['Brief ohne Datum|Bericht über die Tür|Verzeichnis der Nachtwache|Abschrift'],s='Brief, Bericht, Verzeichnis, Abschrift',h=['Der älteste Satz fragt, der zweite antwortet mit einer Tat, der dritte zählt den Preis, der letzte bewahrt die Antwort.','Der Brief fragt nach dem Schlüssel. Die Abschrift zitiert den Bericht, also ist sie jünger.']),
  dict(t='Lies die unterstrichenen Anfänge der letzten Zeilen in dieser Reihenfolge. Welche Anweisung ergibt sich?',u='text',a=['FRAGNACHDERLEERENSCHICHT','NACHDERLEERENSCHICHT','DERLEERENSCHICHT','LEERENSCHICHT','LEERESCHICHT','DIELEERESCHICHT'],s='Frag nach der leeren Schicht',h=['Die vier letzten Zeilen stehen im Kapitel „Die letzten Zeilen“. Nur die fett geschriebenen Wörter zählen.','Es beginnt mit „Frag nach der …“.'])],
 nach='Die leere Schicht'),
]
j=json.load(open(W+'special-editions.json',encoding='utf8'));neu=[]
j['locations']=[l for l in j['locations'] if l.get('beilage') is not True];j['editions']=[e for e in j['editions'] if 'raetsel' not in e]
for x in B:
    s=open(D+x['datei'],encoding='utf8').read();s=s[s.index('\n# '):];titel=re.search(r'^# (.+)$',s,re.M)[1]
    m=re.search(r'^## title-page\n+### ([^\n]+)\n+(.*?)(?=^## )',s,re.M|re.S);unter,vor=m[1],m[2].strip()
    fund=teil(s,'foundNote');h1,h2=teil(s,'hinweis-1'),teil(s,'hinweis-2');szene=teil(s,'sceneText');schluss=teil(s,'closingNote');loes=teil(s,'solved');falsch=teil(s,'incorrect');extra=''
    if x['nr']=='01':
        loes=eins(loes,'Der Hinweis führt zu KIR-002, dem Samtenen Schleier. Die Karte kann den Ort zeigen, doch Einladung und Zutritt bleiben davon getrennt.','Jetzt weißt du, welche Pforte gemeint ist: die unscheinbare hinter dem Kreuzgang, die zum Samtenen Schleier. Du kennst den Ort. Eine Einladung hast du damit noch nicht.')
        szene=eins(szene,'Der Marker führt zu einer schlichten Pforte, die sich nicht von selbst öffnet. Nur wenn du bereits auf anderem Weg willkommen geheißen wurdest, lässt sich der Raum dahinter betreten. Im kleinen Vorzimmer','Die schlichte Pforte öffnet sich nicht von selbst, man muss willkommen sein. Im kleinen Vorzimmer')
        szene+='\n\nDann ist es still. Das Gesicht verblasst, der Blick bleibt. Du siehst zur Tür und weißt, einen Atemzug bevor sie aufgeht, dass jemand eintreten wird. Und du siehst ihm an, was er lieber für sich behalten hätte.'
    if x['nr']=='02':
        loes=eins(loes,' Es darf im Spiel als registrierte Interaktion am Königlichen Museum geöffnet werden; der Text selbst behauptet nicht, dass die Figur ein Exponat beschädigt oder entwendet.',' Es klemmt nicht einmal, und kein Ausstellungsstück wird dafür berührt.')
        szene=eins(szene,'Das Echo verdichtet sich zwischen Glas und Holz. Es wirkt nicht wie eine Stimme. Eher wie der Gedanke, der dich dazu bringt, eine offensichtliche Antwort noch einmal zu prüfen.','Etwas löst sich zwischen Glas und Holz und geht auf dich über. Es ist keine Stimme. Es ist eher der Gedanke, der dich dazu bringt, eine offensichtliche Antwort noch einmal zu prüfen.')
    if x['nr']=='03':
        loes=eins(loes,'An der Rückwand der Turmbibliothek wird eine schmale Lesernische als registrierte Interaktion sichtbar. Die Beilage gewährt keinen allgemeinen Zutritt zu gesperrten Teilen des Arkanums.','An der Rückwand der Turmbibliothek siehst du jetzt eine schmale Lesernische, an der du eben noch vorbeigegangen bist.')
        szene=eins(szene,'Das Echo steigt nicht aus dem Stein, sondern aus der Ordnung der Zeichen. Es verbindet sich mit der Erinnerung an gelernte Muster. Ein freier Platz auf der Karte wird zu einem freien Platz im Zauberbuch – nicht als neue Fähigkeit, sondern als das Echo, das bereits im Spiel katalogisiert ist.','Die Töne kommen nicht aus dem Stein, sondern aus der Ordnung der Zeichen. Sie legen sich über alles, was du je an Mustern gelernt hast. Und wo auf der Karte ein Platz frei geblieben ist, da ist nun auch in deinem Gedächtnis einer frei, gerade groß genug für eine Rune mehr.')
        h1=eins(h1,'Der wandernde Stern ist mit dem Ausgangspunkt verbunden.','Der wandernde Stern ist mit dem Ausgang verbunden, und vom Ausgang läuft eine Linie weiter zum gekerbten Stern.')
    if x['nr']=='07':
        loes=eins(loes,'Am Anker HAF-035 kann eine verborgene Schatzinteraktion erscheinen. Sie ist ein eigener Fund, kein automatisches Eigentumsrecht an Gegenständen anderer Figuren.','Wenn das Wasser ruht, gibt der Hafen bei der Taverne zum Ertrunkenen König etwas frei.')
        szene=eins(szene,'die route bleibt','die Route bleibt');szene+='\n\nDu merkst es erst auf dem Rückweg. Dein Blick bleibt an losen Brettern hängen, an einem Kasten, der etwas zu schwer steht, an einer Naht, die jemand nachträglich geschlossen hat. Nicht hinter jeder liegt etwas. Aber öfter als früher.'
    if x['nr']=='10':
        loes=eins(loes,' Die Anweisung führt zu einem verborgenen Fach innerhalb von TIE-030. Das Fach ist als Interaktion am Archiv zu registrieren; diese Beilage erschafft keinen neuen Stadtort.',' Du klopfst die Rückwand ab, bis eine Stelle anders klingt.')
        fund=eins(fund,'Um das verborgene Fach zu öffnen, genügt es nicht, Titel zu lesen.','Um das verborgene Fach zu finden, genügt es nicht, Titel zu lesen.')
        fund=eins(fund,'eine Abschrift, deren letzte Zeile fehlt','eine Abschrift, deren Schluss fehlt')
        szene=eins(szene,'Das Echo in der Schale ist leise, doch es macht die Stille schwerer.','Der Nachklang in der Schale ist leise, doch er macht die Stille schwerer. Als er verhallt, bleibt dir der Sinn dafür, welche Stimme eine andere voraussetzt und welche erst später dazukam.')
        extra='\n## Die letzten Zeilen\n\nDie Berichtigung hat die letzte Zeile jedes Schriftstücks abgeschrieben, in der Ordnung des Regals, und jeweils den Anfang unterstrichen.\n\n*Abschrift:* **Schicht** um Schicht schrieb ich ab, bis der Schluss fehlte.\n\n*Bericht über die Tür:* **Nach der** dritten Wache stand sie offen, und niemand hatte sie berührt.\n\n*Brief ohne Datum:* **Frag** nicht mich, frag den, der den Schlüssel verwahrt.\n\n*Verzeichnis der Nachtwache:* **Leeren** Händen gab man keine Laterne mehr.\n'
    text=f'# {titel}\n\n*{unter}*\n\n## Zu diesem Blatt\n\n{vor}\n\n## Fundnotiz\n\n{fund}\n\n## Erster Hinweis\n\n{h1}\n\n## Zweiter Hinweis\n\n{h2}\n{extra}'
    if x['nr']!='01':assert not re.search(r'Samtene',text)
    nachwort=szene+'\n\n'+schluss
    for tn,t in(('text',text),('loes',loes),('nachwort',nachwort),('falsch',falsch)):
        v=re.search(r'\bEcho|Prozent|%|Initiative|Rüstungsklasse|\bRK\b|Lebenspunkt|kritisch|Essenz|Belohnung|im Spiel|registriert|Interaktion|KIR-|TIE-|HAF-|Marker|Zauberbuch',t);assert not v,(x['nr'],tn,t[max(0,v.start()-60):v.end()+30])
    f=f"texts/beilagen/{x['datei']}";open(W+f,'w',encoding='utf8').write(text.rstrip()+'\n')
    for o in[x['ort']]+([x['ziel']] if 'ziel' in x else []):
        geheim=o[3]=='KIR-002';j['locations'].append(dict(id=o[0],displayName=o[1],worldLocationId=o[2],sublocationId=o[3],accessRuleId='location-discovery:KIR-002' if geheim else 'scene-place',visibility='secret' if geheim else 'restricted' if o[3]=='TIE-030' else 'public',bindingStatus='canonical-location-bound',scenePattern=o[4],beilage=True))
    e=dict(id='beilage-wege-und-orte-valcrestis.'+x['id'],titleId='book-wege-und-orte-valcrestis.'+x['buch'],name=titel+' – Beilage',locationId=x['ort'][0],awardTrigger='first-completed-read',rewards=[dict(kind='echo',id=x['echo'])],rumor=x['rumor'],titel=titel,file=f)
    if x.get('ab18'):e['ab18']=True
    if 'ziel' in x:e.update(zielId=x['ziel'][0],spur=x['spur'])
    if 'entdeckt' in x:e['entdeckt']=x['entdeckt']
    e['raetsel']=dict(i='BB-'+x['nr'],b=x['b'],d=x['d'],n=titel,falsch=falsch,st=x['st']);e['loesung']=dict(title='Die Lösung',text=loes);e['afterword']=dict(title=x['nach'],text=nachwort);j['editions'].append(e)
open(W+'special-editions.json','w',encoding='utf8').write(json.dumps(j,ensure_ascii=False,indent=2)+'\n');print(len(j['editions']),'Ausgaben',len(j['locations']),'Orte')
