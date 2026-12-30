"""Gildenbaende III bis VI aus #514 (Zweig als refs/chatty/514 geholt) bereinigen und in Texte, Index, Katalog und Cover schreiben."""
import json,re,subprocess
T='data/books/bibliotheca-valcrestis/';S='gilden-handwerk-valcrestis'
def lies(f):return subprocess.run(['git','show',f'refs/chatty/514:{T}texts/{S}/{f}.md'],capture_output=True,text=True,check=True).stdout
def r(s,*p):
    for a,b in p:
        assert s.count(a)==1,(a[:80],s.count(a));s=s.replace(a,b)
    return s
def absatz(s,kapitel,neu):
    m=re.search(r'^## '+re.escape(kapitel)+r'\n+(.*?)(?=^## )',s,re.M|re.S);assert m,kapitel;return s[:m.start(1)]+neu.strip()+'\n\n'+s[m.end(1):]
VERB=re.compile(r'im Spiel|des Spiels|Spielregel|im System|das System|Entdeckungssystem|Klick|freigeschaltet|Materialeintr|Materialschlüssel|Titelseite|Glutstahl|Donnerhammer|Reifpanzer|Sonnentau|Drachenatem|Witwenkuss|Sturmbrühe|Sternring|Plasmakugel|Sturmrevolver|Nachtschatten|Gürteltasche|Resonanzstein|Waldmeister|Dämmerblüten-Elixier|Messingbezirk|\bMessing\b|im Tempel|Magister Fen\b|multipliziert')
a=lies('03_Die_Waage_am_Gildenring')
a=r(a,('## Titelseite\n\n### Vom Wert','## Vom Wert'),
('Im Kronhügel wird der Grundpreis mit 1,20 multipliziert, in der Gosse mit 0,85, in der Tiefe mit 1,15 und im Steinbezirk mit 0,95. Das sind ein Aufschlag von zwanzig Prozent, ein Abschlag von fünfzehn, ein Aufschlag von fünfzehn und ein Abschlag von fünf Prozent. Das macht','Am Kronhügel schlagen die Händler zwanzig Prozent auf, in der Tiefe fünfzehn. In der Gosse zahlt man fünfzehn Prozent weniger, im Steinbezirk fünf. Das macht'),
('Auch Hafen und Messingbezirk haben ihre Eigenheiten: Tränke und Munition kosten im Hafen fünfzehn Prozent weniger, Munition im Messingbezirk ebenfalls','Auch Hafen und Messingviertel haben ihre Eigenheiten: Tränke und Munition kosten im Hafen fünfzehn Prozent weniger, Munition im Messingviertel ebenfalls'),
('Magister Fen im Arkanum ist','Magister Fenwick im Arkanum ist'),('bei Magister Fen Arkanes','bei Magister Fenwick Arkanes'),
('Werkmeisterin Tilde im Messingbezirk','Werkmeisterin Tilde im Messingviertel'),('Bruder Anselm im Tempel','Bruder Anselm im Kirchenviertel'),
('Die Probe nutzt die passende soziale oder fachliche Fertigkeit und wird durch die Stufe im Beruf Händler unterstützt.','Es kommt darauf an, die passende Seite an sich zu zeigen, und wer den Beruf des Händlers gelernt hat, tut sich leichter.'),
('Ein guter Erfolg senkt den heutigen Preis um mindestens zehn Prozent; besonders starke Ergebnisse können weitere Abschläge bringen. Eine natürliche Zwanzig führt zum größten vorgesehenen Nachlass von fünfundzwanzig Prozent. Ein Fehlschlag kann die Preise für diesen Tag erhöhen; eine natürliche Eins bringt zwanzig Prozent Aufschlag.','Gelingt es, sinken die Preise für diesen Tag um mindestens zehn Prozent, bei einem guten Auftritt um mehr. Wer einen Glanztag erwischt, bekommt ein Viertel erlassen. Misslingt es, zahlt man bis zum Abend zehn Prozent mehr, und wer sich gründlich blamiert, zwanzig.'),
('Feilschen ist keine kostenlose Wiederholungsschleife: Die Gelegenheit gilt für diesen Händler am jeweiligen Tag, und die Probe kostet Zeit.','Eine zweite Gelegenheit gibt es bei diesem Händler erst am nächsten Tag, und eine Viertelstunde ist auch schnell vertan.'),
('Hafen und Messingbezirk bieten die genannten Munitionsvorteile','Hafen und Messingviertel bieten günstige Munition'),
('Hat die Gruppe einen Beruf, der','Kennt jemand in deiner Runde einen Beruf, der'))
b=lies('04_Auftrag_Rezept_und_Meisterstueck')
b=r(b,('## Titelseite\n\n### Über Arbeit','## Über Arbeit'),
('Im Spiel erscheinen Kundenaufträge, sobald Werkstattarbeit freigeschaltet ist. Es können bis zu drei zugleich offen sein, und ein Beruf erhält nicht gleichzeitig mehrere offene Aufträge.','Kundenaufträge kommen, sobald man in einer Werkstatt bekannt ist. Mehr als drei nimmt niemand zugleich an, und für jeden Beruf hängt immer nur einer am Brett.'),
('die benötigte Menge, den Auftraggeber, den Grundlohn','die Menge, den Auftraggeber, den Grundlohn'),
('Für Munition und Tränke kann die geforderte Menge zwei betragen; andere Aufträge verlangen eine Einheit.','Bei Munition und Tränken werden zwei verlangt, sonst ein Stück.'),
('Diese Folge ist klein, aber ausdrücklich vorgesehen.','Der Schaden ist klein, aber er spricht sich herum.'),('die Bürgerschaft verliert einen Rufpunkt','und bei der Bürgerschaft sinkt der Ruf ein wenig'),
('kann dennoch Berufserfahrung bringen','bringt dennoch etwas Übung'))
b,c=re.subn(r'Zu den im Werkstattbuch geführten Entdeckungen zählen.*?nicht bloß abgeschrieben\.','Welche Entdeckungen in der Halle der Meisterstücke verzeichnet sind, steht hier mit Absicht nicht. Ich habe die Liste gesehen. Sie ist länger, als die meisten Meister zugeben, und für fast jeden Beruf steht etwas darauf. Die Werkstatt soll entdeckt werden, nicht bloß abgeschrieben.',b,flags=re.S);assert c==1
b=r(b,('Ein Meisterstück ist im System ein Gegenstand, der beim Herstellen als solcher markiert wurde. Es kann benannt werden und verändert den vorgesehenen Lohn eines passenden Kundenauftrags: Wird','Ein Meisterstück gelingt nicht auf Bestellung. Wenn es gelingt, sieht man es sofort, und der Handwerker darf ihm einen Namen geben. Auch dem Kunden ist es etwas wert: Wird'),
('Zugleich erhält der Beruf fünfzehn Berufserfahrungspunkte, und der Ruf bei der Bürgerschaft steigt.','Zugleich wächst die Übung im Beruf, und der Ruf bei der Bürgerschaft steigt.'),
('Damit belohnt das System drei Dinge: passende Arbeit, erfüllte Menge und rechtzeitige Übergabe. Die Berufserfahrung hilft der Werkstatt','Belohnt werden also drei Dinge: passende Arbeit, volle Menge und rechtzeitige Übergabe. Die Übung hilft der Werkstatt'),
('Eine Lieferung sollte vor dem Klick geprüft werden','Eine Lieferung sollte man prüfen, bevor man sie aus der Hand gibt'))
c5=lies('05_Was_Stadt_und_Land_hergeben')
c5=r(c5,('## Titelseite\n\n### Ein Verzeichnis für Sammler, Fuhrleute und Werkstätten\n\n*Zusammengestellt von Jora Pell, Schreiberin im Karawanenhof.*\n','*Zusammengestellt von Jora Pell, Schreiberin im Karawanenhof.*\n\n## Ein Verzeichnis für Sammler, Fuhrleute und Werkstätten\n'),
('Am Karawanenhof sieht man Rohstoffe nicht als abstrakte Symbole. Man sieht','Am Karawanenhof ist ein Rohstoff kein Wort auf einer Liste. Man sieht'),
('auch wenn beides im Vorrat denselben Namen trägt','auch wenn im Lager beides einfach Holz heißt'),
('Die Sammelgebiete des Spiels sind Bezirke: Tempel, Hain, Tiefe, Messing, Gosse und Hafen. Ihre Tabellen führen Materialarten, keine erfundenen Einzelpflanzen oder Minen. Ein','Gesammelt wird in sechs Bezirken: im Kirchenviertel, im Hain, in der Tiefe, im Messingviertel, in der Gosse und im Hafen. Die Listen führen Warenarten, keine einzelnen Pflanzen oder Gruben. Ein'),
('Im Tempel führt die Sammelliste Kräuter und Saatgut.','Im Kirchenviertel führt die Sammelliste Kräuter und Saatgut.'),('Der Messingbezirk führt Hextech-Feinteile und Erz.','Das Messingviertel führt Hextech-Feinteile und Erz.'),
('Das sind die tatsächlichen Materialgruppen, die den Gebieten zugeordnet sind. Eine Liste','Eine Liste'),
('schaut auf Hain, Tempel und Gosse','schaut auf Hain, Kirchenviertel und Gosse'),('orientiert sich an Tiefe und Messing.','orientiert sich an Tiefe und Messingviertel.'),
('Kräuter stehen in den Sammellisten von Tempel, Hain und Gosse. Saatgut ist dem Tempel und dem Hain zugeordnet.','Kräuter stehen in den Sammellisten von Kirchenviertel, Hain und Gosse. Saatgut gibt es im Kirchenviertel und im Hain.'),
('Im allgemeinen Materialverzeichnis gibt es außerdem besondere Kräuter: Glutkraut, Blutkraut, Nachtkraut, Giftkraut und Dämmerblüte. Sie sind eigenständige Materialeinträge. Aus dem Namen allein lässt sich keine Wirkung ableiten; entscheidend sind die Rezepte, die sie verlangen, und die Regeln des Gegenstands, der daraus entsteht.','Daneben gibt es besondere Kräuter: Glutkraut, Blutkraut, Nachtkraut, Giftkraut und Dämmerblüte. Man findet sie nicht beim Sammeln am Weg, sondern zieht sie im Garten. Aus dem Namen allein lässt sich keine Wirkung ableiten, entscheidend ist das Rezept.'),
('In der Materialübersicht hat es einen eigenen Eintrag. Es wirkt','Es wirkt'),
('Der Name „Holz“ fasst den Bestand im Spiel zusammen; er erzählt nicht von einer bestimmten Baumart oder Qualität. Solche Unterschiede darf ein Tagebuch ausschmücken, aber sie verändern nicht automatisch die Materialmenge.','Das Wort „Holz“ auf dem Zettel sagt nichts über Baumart oder Güte. Der Schreiner wird danach fragen, das Lager nicht.'),
('Auch der Messingbezirk listet Erz','Auch das Messingviertel listet Erz'),('Das Materialverzeichnis unterscheidet Eisenerz und Edelstein klar. Ein Juwelier','Ein Juwelier'),
('Im erweiterten Materialverzeichnis erscheinen solche feineren Stoffnamen als eigene Materialien. Verwechsle sie nicht mit dem Sammelbegriff „Stoff & Garn“.','Solche feinen Stoffe kauft man auf dem Markt, und im Lager liegen sie für sich. Verwechsle sie nicht mit gewöhnlichem Stoff und Garn.'),
('Hextech-Feinteile sind in Messing und Tiefe eingetragen.','Hextech-Feinteile sind im Messingviertel und in der Tiefe eingetragen.'),('sein Beruf ist an den Messingbezirk gebunden','sein Beruf ist im Messingviertel zu Hause'),
('Die Nähe zwischen Materialfund und Werkstatt macht Messing zu einem','Die Nähe zwischen Fund und Werkstatt macht das Messingviertel zu einem'),('Das kann für eine Gruppe nützlich sein, die nicht nur eine einzelne Rezeptur verfolgt.','Das ist nützlich für alle, die mehr als ein Vorhaben verfolgen.'),
('bieten Tempel und Hain Überschneidungen','bieten Kirchenviertel und Hain Überschneidungen'),('Messing bringt Feinteile mit Erz zusammen.','Das Messingviertel bringt Feinteile mit Erz zusammen.'),
('Dauer, Menge oder Zufallsergebnis','Dauer, Menge oder Glück'),('die Kenntnis, wo seine Kategorie in Valcrest geführt wird','die Kenntnis, wo man es in Valcrest findet'),
('notiere es als Beobachtung, nicht als neue Spielregel.','schreib es an den Rand. So ist dieses Buch entstanden.'))
d=lies('06_Essenz_Tinte_und_Zahnrad')
d=r(d,('## Titelseite\n\n### Ein Werkstattregister für Stoffe mit mehr als einem Zweck\n\n*Nach den Lehrtafeln der Halle der Berufsausbildung im Gildenring.*\n','*Nach den Lehrtafeln der Halle der Berufsausbildung im Gildenring.*\n\n## Ein Werkstattregister für Stoffe mit mehr als einem Zweck\n'),
('wie ein Bestandteil im Spiel verwendet wird. Darum unterscheidet dieses Buch zwischen Materialbestand, Experiment und fertigem Gegenstand.','wozu ein Bestandteil taugt. Darum unterscheidet dieses Buch zwischen Vorrat, Versuch und fertigem Gegenstand.'),
('Im Materialverzeichnis haben Arkanstaub, Runentinte und Seelensplitter eigene Namen. Dazu kommen','Arkanstaub, Runentinte und Seelensplitter kennt jeder Lehrling dem Namen nach. Dazu kommen'),
('Bindungsessenz und Arkankristall stehen ebenfalls als eigene Materialien darin.','Bindungsessenz und Arkankristall sieht man seltener.'),
('Arkanstaub, Runentinte und Seelensplitter sind Grundstoffe mit eigenen Materialeinträgen. Ihre Bedeutung ist nicht austauschbar: Tinte kann in einer runenkundigen Arbeit auftauchen, ein Splitter in einer anspruchsvollen Metall- oder Hextech-Rezeptur, und Staub kann bei einer Schneiderarbeit verlangt sein.','Arkanstaub, Runentinte und Seelensplitter sind Grundstoffe, und keiner ersetzt den anderen. Staub ist der Anfang: Aus zwei Teilen reibt der Runenschreiber eine Portion Tinte. Tinte trägt Zeichen. Splitter sind selten, und man braucht sie dort, wo ein Stück über das Gewöhnliche hinaus verfeinert werden soll.'),
('Feuer, Frost, Blitz, Erde, Wind, Natur, Licht, Schatten, Blut, Leere und Arkanes sind als getrennte Materialschlüssel geführt. Bindungsessenz und Arkankristall ergänzen den Bestand. Daneben existieren','Sie gehören in getrennte Fläschchen und auf getrennte Regalbretter. Daneben gibt es'))
d=absatz(d,'Metall nimmt Eigenschaften nur im Rezept an','''Die bekannten Arbeiten des Schmieds kommen ohne jeden Zauber aus. Der Dolch braucht Eisenerz und Holz, das Langschwert mehr Erz und etwas Leder für den Griff, das Kettenhemd viel Erz und Geduld.

Dass es auch anders geht, weiß jeder, der einmal eine Klinge gesehen hat, die im Dunkeln glüht. Fragt man den Schmied danach, sagt er, das sei eine Frage der Übung, und dreht das Blatt um. So viel darf hier stehen: Nicht jeder Gegenstand, der neben einer Essenz liegt, nimmt etwas davon an. Es braucht die richtige Mischung und eine Hand, die sie schon oft geführt hat.

Wer sucht, sollte seine Rezeptliste und seinen Vorrat nebeneinanderlegen. Ein Splitter, der für eine Verfeinerung zurückgelegt wurde, ist nicht mehr frei für einen Versuch.''')
d=absatz(d,'Kräuter, Licht und Schatten in der Alchemie','''Der einfachste Trank besteht aus Kräutern und sonst nichts. Für den Manatrank kommt arkane Essenz dazu, für die Giftphiole Naturessenz, und die Feuerbombe entsteht ganz ohne Kraut aus Feueressenz und Arkanstaub.

Der Kräuterkundige braucht für dieselbe Heilung weniger Kräuter als der Alchemist, und aus einem größeren Bündel zieht er Naturessenz. Wer Nachtkraut im Garten hat, kann den Alchemisten bitten, Schattenessenz daraus zu gewinnen. Der Koch wirft Feueressenz in die Suppe, und wer sie einmal gegessen hat, weiß, warum.

Daneben gibt es Mischungen, über die in den Lehrsälen nur gelächelt wird. Es lohnt sich, aufzuhorchen, wenn ein Versuch misslingt: Manchmal bleibt die Ahnung zurück, welche Zutat noch zu etwas Besonderem gehört.''')
d=absatz(d,'Edelstein, Runentinte und Arkanes','''Edelstein und Runentinte ergeben zusammen den Runenstein, das erste größere Stück, an dem ein Runenschreiber gemessen wird. Für eine ganz neue Rune braucht er mehr Tinte und einen Seelensplitter dazu, und die Übung mehrerer Jahre.

Der Juwelier geht einen anderen Weg. Er schleift den Stein, fasst ihn mit etwas Erz zum Ring oder setzt zwei Steine zu einem Fokus zusammen. Ein Edelstein, der heute als Schmuck verkauft wird, fehlt morgen für beides.

Beide Berufe erzählen, dass sich ihnen beim Versuch schon Formeln gezeigt haben, die in keinem Lehrbuch stehen. Aufgeschrieben hat sie keiner. Auch das ist eine Auskunft.''')
d=absatz(d,'Hextech: Feinteile und Elementladung','''Eine Kugel aus dem Messingviertel ist schnell erklärt: Feinteile und eine Essenz. Feuer, Frost oder Blitz, mehr Auswahl hat der Lehrling nicht, und das ist auch besser so. Für den Zahnradkern kommt zu den Feinteilen Erz, für die Pistole außerdem Holz.

Feinteile ersetzen weder Erz noch einen Splitter, wenn das Rezept beides nennt. Eine technische Werkstatt prüft Mengen genau. So vermeidet sie, einen seltenen Vorrat aufzubrauchen und am Ende eine halbe Maschine zu besitzen.

Hextech-Werkstätten und Zahnradbörse liegen im Messingviertel nah beieinander, und auch Feinteile und Erz sammelt man dort. Wer nachts am Hinterhof der Werkstätten vorbeigeht, hört manchmal einen Knall, der zu keinem bekannten Rezept passt.''')
d=absatz(d,'Stoff, Leder und der Staub des Nähkastens','''Auch Schneider greifen zu besonderen Zutaten. Der Wappenrock wird aus Stoff und Lichtessenz gearbeitet, die Robe verlangt Arkanstaub, der Umhang Schattenessenz. Man sieht den Stücken an, dass mehr als Garn darin steckt.

Samt, Seide, Brokat und Goldfaden sind keine anderen Namen für gewöhnlichen Stoff. Wenn ein Schnitt sie verlangt, muss genau dieser Ballen im Regal liegen.

Und dann gibt es noch die Schublade, die jeder Schneider zuschiebt, wenn Kundschaft hereinkommt. Die Meisterwege Gewandmeister und Lederkünstler sind bekannt. Was in der Schublade liegt, muss man selbst herausfinden.''')
d=r(d,('Eine passende geheime Rezeptur kann entdeckt werden','Eine geheime Rezeptur kann entdeckt werden'),
('Die Materialkombination, die das Entdeckungssystem prüft, ist nicht dasselbe wie die Menge der fertigen Rezeptur. Eine','Die Mischung eines Versuchs ist nicht die Menge des fertigen Rezepts. Eine'))
CAP=[('III','Die Waage am Gildenring','03_Die_Waage_am_Gildenring','03-die-waage-am-gildenring',a,'#3a2f4a',['DIE WAAGE AM','GILDENRING'],'M143 92V262M108 266H178M84 124H202M143 104A8 8 0 1 0 143 88A8 8 0 0 0 143 104M84 124L62 186H106ZM202 124L180 186H224ZM62 186A22 14 0 0 0 106 186M180 186A22 14 0 0 0 224 186'),
('IV','Auftrag, Rezept und Meisterstück','04_Auftrag_Rezept_und_Meisterstueck','04-auftrag-rezept-und-meisterstueck',b,'#2f4435',['AUFTRAG, REZEPT','UND MEISTERSTÜCK'],'M94 92H176L196 112V262H94ZM176 92V112H196M112 134H178M112 156H178M112 178H156M168 204A20 20 0 1 0 168 244A20 20 0 1 0 168 204M158 240L152 266L168 258L184 266L178 240'),
('V','Was Stadt und Land hergeben','05_Was_Stadt_und_Land_hergeben','05-was-stadt-und-land-hergeben',c5,'#4a3f22',['WAS STADT UND','LAND HERGEBEN'],'M70 216H216L204 176H82ZM100 176C96 142 116 130 124 152C126 122 160 120 160 150C176 132 194 150 186 176M96 236A18 18 0 1 0 96 272A18 18 0 1 0 96 236M190 236A18 18 0 1 0 190 272A18 18 0 1 0 190 236M78 216L96 254M208 216L190 254M142 132V100M142 112L126 98M142 112L158 98'),
('VI','Essenz, Tinte und Zahnrad','06_Essenz_Tinte_und_Zahnrad','06-essenz-tinte-und-zahnrad',d,'#24403f',['ESSENZ, TINTE','UND ZAHNRAD'],'M96 96H124M102 96V126L78 176A16 16 0 0 0 92 200H128A16 16 0 0 0 142 176L118 126V96M88 164H132M176 206A28 28 0 1 0 176 262A28 28 0 1 0 176 206M176 224A10 10 0 1 0 176 244A10 10 0 1 0 176 224M176 196V206M176 262V272M138 234H148M204 234H214M149 207L156 214M196 254L203 261M203 207L196 214M156 254L149 261M220 88C186 104 168 138 164 176M220 88C222 124 204 152 170 156')]
idx=json.load(open(T+'index.json',encoding='utf8'));cat=json.load(open(T+'catalog.json',encoding='utf8'));neu=[]
for n,t,f,i,s,bg,z,svg in CAP:
    s=re.sub(r'[ ]+$','',s,flags=re.M);s=re.sub(r'\n{3,}','\n\n',s.replace('\n*','\n\n*',1) if s.split('\n')[1].startswith('*') else s).strip()+'\n';m=VERB.search(s);assert not m,(n,s[max(0,m.start()-70):m.end()+50])
    p=[x.strip() for x in re.split(r'^(?=## )',s,flags=re.M)];id=f'book-{S}.{i}';nm=f'Gilden, Handwerk und Handel {n} – {t}';file=f'texts/{S}/{f}.md';open(T+file,'w',encoding='utf8').write(s)
    idx['books']=[x for x in idx['books'] if x['id']!=id]+[{'id':id,'title':nm,'series':S,'file':file,'pageCount':len(p)}]
    cat['catalog']['titles']=[x for x in cat['catalog']['titles'] if x['id']!=id]+[{'id':id,'name':nm,'pages':[{'id':f'p{k:02d}','text':x} for k,x in enumerate(p,1)],'secrets':[]}]
    tx=''.join(f'<text x="143" y="{318+k*21}" font-size="{18 if len(x)<16 else 16}">{x}</text>' for k,x in enumerate(z))
    open(f'assets/ui_v2/book-covers/Gilden_und_Handwerk_{n}.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><rect x="20" y="10" width="270" height="400" rx="12" fill="#b9a784"/><rect x="8" y="4" width="270" height="400" rx="12" fill="{bg}" stroke="#bfa471" stroke-width="3"/><g fill="none" stroke="#d9c08a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="{svg}"/><rect x="28" y="24" width="230" height="360"/></g><g fill="#d9c08a" text-anchor="middle" font-family="serif"><text x="143" y="53" font-size="17">GILDEN UND HANDWERK</text>{tx}<text x="143" y="372" font-size="26">{n}</text></g></svg>\n')
idx['count']=len(idx['books'])
for f,j in(('index.json',idx),('catalog.json',cat)):open(T+f,'w',encoding='utf8').write(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
print(len(idx['books']),'Bände')
