"""Compone las figuras fijas: dibujo + nombres. Uso: python3 figuras.py [id ...]  →  fig/<leccion>/<id>.webp y .svg
Medidas en unidades de la figura: 340 de ancho = ancho del texto en un celular."""
import json,os,sys,itertools
from PIL import Image,ImageFont
Image.MAX_IMAGE_PIXELS=None
W=340; TAM=12.5; LH=14; ESC=2.7
F=ImageFont.truetype('sg.ttf',50)
try: F.set_variation_by_axes([600])
except Exception: pass
an=lambda t,s=TAM: 21 if t[0]=='#' else max(F.getlength(q) for q in t.split('|'))*s/50
O=dict(utero=(50,80),mama=(190,20),perfil=(20,196),especulo=(20,196),bimanual=(20,196),cuadrantes=(80,40),palpacion=(0,20),conductos=(20,60),malformaciones=(30,50),recorrido=(110,60),placenta=(60,56),alteraciones=(80,30),ciclo=(20,50),eje=(60,40),vulva=(70,40),ovario=(90,80),ureter=(60,40),cuello=(40,40),posicion=(90,60),alveolo=(30,40),niveles=(130,40),celulas=(40,60),externos=(30,30),implantacion=(50,140),membranas=(60,30))
FIG=[]
def fig(lec,id,pie,paneles,rot=(),tras='',quita=None,col=1,ancho=W,sep=10,extra=None,izq=None): FIG.append(dict(lec=lec,id=id,pie=pie,pan=paneles,rot=rot,tras=tras,quita=quita,col=col,ancho=ancho,sep=sep,extra=extra,izq=izq))
A='anatomia-pelvica-genital';M='anatomia-fisiologia-mama';J='eje-hipotalamo-hipofisis-ovario';C='ciclo-menstrual';B='embriologia-aparato-genital';P='fecundacion-implantacion-placenta';H='historia-clinica-examen-ginecologico'
# rótulo: (nombre con | para partir, x, y del punto, 'a'rriba | 'b'ajo [, panel])
fig(A,'pelvis','La pelvis en un corte de perfil, con el frente a la izquierda.',[('perfil',(20,196,1100,716))],[('Útero',470,300,'a'),('Recto',842,300,'a'),('Sacro',985,330,'a'),('Vejiga',340,500,'a'),('Pubis',236,520,'b'),('Uretra',364,656,'b'),('Vagina',500,712,'b'),('Ano',582,768,'b')],'La pelvis que los contiene','perfil.svg')
fig(A,'fondos-de-saco','El peritoneo, la línea clara, baja entre los órganos y forma dos fondos de saco.',[('perfil',(250,215,560,430))],[('Fondo de saco|vesicouterino',470,452,'b'),('Fondo de saco|de Douglas',682,540,'b'),('Peritoneo',560,322,'a'),('Útero',440,300,'a'),('Recto',760,470,'a')],'### Dos relaciones que evitan daños, tras el párrafo de los fondos de saco')
fig(A,'vulva','La vulva vista de frente, con los labios separados.',[('vulva',(90,50,820,1080))],[('Monte|del pubis',430,190,'a'),('Clítoris',500,450,'a'),('Labio|menor',616,640,'a'),('Labio|mayor',735,600,'a'),('Vestíbulo',462,620,'b'),('Orificio|vaginal',502,692,'b'),('Ano',500,1010,'b')],'## Vulva','vulva.svg',ancho=270)
fig(A,'vestibulo','El vestíbulo de cerca: lo que se abre entre los labios menores.',[('vulva',(330,325,340,560))],[('Capuchón',476,390,'a'),('Glande|del clítoris',494,452,'a'),('Orificio|de la uretra',516,554,'a'),('Skene',473,572,'b'),('Himen',470,700,'b'),('Orificio|vaginal',506,692,'b'),('Bartholin',547,744,'b')],'### El vestíbulo, tras la lista de glándulas',ancho=190)
fig(A,'vagina','La vagina abierta por delante. El fórnix es el surco que rodea al cuello.',[('utero',(540,520,320,400))],[('Cuello uterino',752,600,'a'),('Fórnix',612,594,'a'),('Rugas',740,752,'b'),('Pared',600,800,'b')],'### Estructura de la vagina, tras el párrafo del fórnix',ancho=220)
fig(A,'utero','Útero, trompas y ovarios vistos de frente. A la derecha del dibujo están abiertos.',[('utero',(50,80,1300,800))],[('Fondo',700,150,'a'),('Trompa',300,190,'a'),('Cuerpo',790,330,'a'),('Fimbrias',1185,392,'a'),('Ovario',352,430,'b'),('Istmo',752,505,'b'),('Cuello',762,600,'b'),('Vagina',690,790,'b')],'### Partes','utero.svg')
fig(A,'capas-del-utero','Las capas del útero, de fuera hacia dentro.',[('utero',(520,100,360,400))],[('Perimetrio',853,190,'a'),('Miometrio',822,220,'a'),('Endometrio',622,226,'a'),('Cavidad',700,330,'b'),('Arteria|uterina',566,340,'b')],'### Capas, antes de la tabla',ancho=240)
fig(A,'cuello-uterino','El cuello abierto y, abajo, sus dos epitelios al microscopio.',[('cuello',(40,40,1020,1080))],[('Conducto|endocervical',550,200,'a'),('Zona de|transformación',602,516,'a'),('Ectocérvix',742,480,'a'),('Epitelio cilíndrico',270,900,'b'),('Epitelio escamoso',830,900,'b')],'### El cuello, una frontera entre dos epitelios',ancho=300)
fig(A,'posicion-del-utero','Las dos posiciones más habituales, de perfil y con el frente a la izquierda.',[('posicion',(90,60,730,550),'Anteversión y anteflexión'),('posicion',(810,60,730,550),'Retroversión')],[('Vejiga',200,350,'a',0),('Útero',290,212,'a',0),('Recto',740,230,'a',0),('Vejiga',920,330,'a',1),('Útero',1300,278,'a',1),('Recto',1470,150,'a',1)],'### Posición',col=2)
fig(A,'trompa','La trompa abierta, desde el útero hasta el ovario.',[('utero',(800,110,500,420))],[('Intramural',850,232,'a'),('Istmo',930,203,'a'),('Ampolla',1110,186,'a'),('Infundíbulo',1206,320,'a'),('Fimbrias',1185,405,'b'),('Ovario',1000,480,'b')],'## Trompas uterinas, antes de la tabla',ancho=300)
fig(A,'ovario','El ovario por dentro.',[('ovario',(90,80,1150,760))],[('Epitelio',400,122,'a'),('Folículo|maduro',670,220,'a'),('Túnica|albugínea',985,268,'a'),('Folículos|en reposo',226,560,'b'),('Corteza',380,600,'b'),('Cuerpo|lúteo',640,720,'b'),('Médula',800,560,'b'),('Vasos',1120,498,'b')],'### Estructura del ovario')
fig(A,'ligamentos','Lo que sostiene y lo que envuelve, visto de frente.',[('utero',(90,180,680,500))],[('Suspensorio',160,330,'a'),('Propio',505,371,'a'),('Ovario',352,440,'b'),('Cardinal',420,606,'b'),('Ancho',560,480,'b')],'## Lo que sostiene y lo que envuelve, tras la tabla')
fig(A,'ureter-arteria-uterina','"El agua pasa bajo el puente": el uréter cruza por debajo de la arteria uterina.',[('ureter',(60,40,1080,900))],[('Útero',400,240,'a'),('Uréter',890,130,'a'),('Arteria|uterina',990,338,'a'),('Cuello',400,600,'b'),('Vagina',440,790,'b'),('Uréter',560,800,'b'),('Ligamento|cardinal',900,600,'b')],'### Dos relaciones que evitan daños, tras el párrafo del uréter',ancho=300)
fig(M,'mama','La mama en un corte de perfil, con el frente a la izquierda.',[('mama',(190,20,990,960))],[('Piel',560,252,'a'),('Ligamento|de Cooper',800,151,'a'),('Pectoral|mayor',945,300,'a'),('Costilla',1068,362,'a'),('Pezón',250,520,'b'),('Conducto',470,522,'b'),('Lobulillo',776,526,'b'),('Grasa',600,765,'b')],'## Dónde está y con qué se relaciona','corte.svg',ancho=310)
fig(M,'alveolo','Un alvéolo abierto: los lactocitos fabrican la leche y las células mioepiteliales la empujan.',[('alveolo',(30,40,1050,880))],[('Alvéolo|vecino',170,250,'a'),('Lactocito',560,205,'a'),('Célula|mioepitelial',742,216,'a'),('Capilares',250,640,'b'),('Leche',520,520,'b'),('Conducto',810,800,'b')],'### El árbol que produce la leche, tras la tabla',ancho=310)
fig(M,'sosten-de-la-mama','Lo que rodea y sostiene a la mama.',[('mama',(520,60,620,560))],[('Ligamento|de Cooper',800,151,'a'),('Grasa',690,300,'a'),('Lobulillo',776,526,'b'),('Espacio|retromamario',889,590,'b'),('Pectoral',945,430,'b')],'### Lo que la rodea y la sostiene',ancho=270)
fig(M,'drenaje-de-la-mama','Mama derecha vista de frente, con sus dos caminos principales de drenaje linfático.',[('cuadrantes',(80,40,930,780))],[('Ganglios|axilares',240,182,'a'),('Cola|axilar',330,290,'a'),('Ganglios mamarios|internos',816,360,'a'),('Esternón',890,560,'b')],'### Linfa','cuadrantes.svg',ancho=310)
fig(M,'cuadrantes','Los cuatro cuadrantes de la mama derecha, vista de frente.',[('cuadrantes',(210,180,620,590))],[('Superior|externo',420,350,'a'),('Superior|interno',640,350,'a'),('Inferior|externo',420,610,'b'),('Inferior|interno',640,610,'b')],'## Cómo se describe un hallazgo',ancho=230)
def ex_niveles(p,t,l):
    l([(392,262),(398,300),(424,332)],'e'); t('GnRH',376,286,'end'); l([(430,500),(446,585),(450,668)],'e'); t('FSH y LH',466,600,'start'); l([(450,926),(450,1010),(450,1096)],'e'); t('Estradiol y|progesterona',470,1010,'start')
    l([(284,770),(130,690),(96,430),(120,220),(318,178)],'f'); l([(100,560),(190,490),(362,452)],'f'); t('Estradiol y|progesterona|frenan',64,470,'end')
    l([(330,706),(306,600),(392,498)],'f'); t('Inhibina|frena',292,628,'end')
    l([(616,770),(716,690),(690,540),(494,474)],'e'); t('Estradiol|alto y|sostenido|estimula',736,620,'start')
    t('Hipotálamo',604,176,'start','n'); t('Hipófisis|anterior',350,392,'end','n'); t('Ovario',634,850,'start','n'); t('Útero',572,1320,'start','n')
fig(J,'eje','El eje y sus señales. Línea continua: estimula. Línea discontinua: frena. La inhibina frena solo la FSH.',[('niveles',(130,40,640,1420))],[],'## Idea central','eje.svg',ancho=186,izq=95,extra=ex_niveles)
fig(J,'hipofisis','El hipotálamo y la hipófisis de perfil, con el frente a la izquierda. La hipófisis descansa en un hueco del hueso, la silla turca.',[('eje',(160,110,860,700))],[('Neuronas|de GnRH',520,236,'a'),('Hipotálamo',640,180,'a'),('Neuronas|de oxitocina',716,250,'a'),('Sistema|porta',574,450,'b'),('Hipófisis|anterior',500,640,'b'),('Hipófisis|posterior',700,640,'b'),('Silla turca',812,590,'b')],'### Hipófisis: la que transmite',ancho=310)
def ex_celulas(p,t,l):
    t('Colesterol',350,318,'middle','s'); l([(350,336),(350,378)],'s'); t('Androstenediona',348,418,'middle','s'); l([(512,408),(660,408)],'s'); t('Androstenediona',836,418,'middle','s'); l([(800,436),(800,498)],'s'); t('aromatasa',816,474,'start','s'); t('Estradiol',790,536,'middle','s')
fig(J,'dos-celulas','Dos células, dos gonadotropinas: la teca fabrica el andrógeno y la granulosa lo convierte en estradiol.',[('celulas',(40,60,1120,710))],[('LH',350,126,'a'),('FSH',820,126,'a'),('Célula de la teca',300,560,'b'),('Célula de|la granulosa',780,600,'b'),('Membrana|basal',584,700,'b')],'## Cómo fabrica el ovario sus hormonas','dos-celulas.svg',extra=ex_celulas)
fig(C,'ciclo-ovario','Lo que pasa en el ovario durante un ciclo, de izquierda a derecha.',[('ciclo',(20,60,768,240)),('ciclo',(780,60,760,240))],[('Folículos|en reposo',130,170,'a',0),('Folículos|que crecen',420,170,'a',0),('Folículo|dominante',660,160,'a',0),('Ovulación',980,120,'b',1),('Cuerpo|lúteo',1170,190,'b',1),('Cuerpo lúteo|en regresión',1420,180,'b',1)],'## Qué ocurre en el ovario')
fig(C,'ciclo-endometrio','El endometrio durante el mismo ciclo.',[('ciclo',(20,500,768,356),'Menstruación y fase proliferativa'),('ciclo',(772,430,768,426),'Fase secretora')],[('Tejido que|se desprende',130,630,'a',0),('Capa|funcional',420,690,'a',0),('Glándula|recta',636,640,'a',0),('Glándula|tortuosa',1116,600,'b',1),('Arteria|espiral',1236,680,'b',1),('Capa|basal',980,772,'b',1)],'## Qué ocurre en el endometrio, antes de la tabla')
fig(B,'conductos-inicio','Al principio, todo embrión tiene los dos pares de conductos.',[('conductos',(70,80,400,700))],[('Gónada',184,262,'a'),('Müller',430,220,'a'),('Wolff',390,300,'a'),('Seno|urogenital',250,690,'b')],'## Los conductos internos, tras la lista de los dos pares','conductos.svg',ancho=170)
fig(B,'conductos-destino','Qué queda de cada par según las hormonas.',[('conductos',(505,210,500,570),'Sin testículo'),('conductos',(1010,150,470,536),'Con testículo')],[('Trompa',590,300,'a',0),('Útero',800,440,'a',0),('Epidídimo',1070,300,'a',1),('Deferente',1346,440,'a',1),('Restos|de Wolff',630,385,'b',0),('Vagina,|parte alta',760,626,'b',0),('Müller|desaparece',1281,372,'b',1),('Vesícula|seminal',1376,530,'b',1)],'después de conductos-inicio',col=2)
fig(B,'genitales-externos','Los genitales externos antes de diferenciarse y en su forma femenina. El mismo color indica el mismo origen.',[('externos',(30,30,600,720),'Antes de la semana 9'),('externos',(670,30,600,720),'Forma femenina')],[('Tubérculo|genital',330,200,'a',0),('Pliegues labio-|escrotales',500,300,'a',0),('Clítoris',970,232,'a',1),('Labio|mayor',1134,400,'a',1),('Seno|urogenital',324,420,'b',0),('Pliegues|urogenitales',392,470,'b',0),('Vestíbulo',964,420,'b',1),('Labio|menor',1050,460,'b',1)],'## Los genitales externos','externos.svg',col=2)
fig(B,'formas-del-utero','Formas del útero según el paso que falló.',[('malformaciones',(30,60,400,370),'Normal'),('malformaciones',(440,60,400,370),'Agenesia'),('malformaciones',(850,60,370,370),'Unicorne'),('malformaciones',(30,470,400,360),'Didelfo'),('malformaciones',(440,470,400,360),'Bicorne'),('malformaciones',(850,470,380,360),'Septado')],[],'### El útero según el paso que falló','utero.svg',col=3)
fig(P,'fecundacion','El encuentro: las fimbrias captan el ovocito y la fecundación ocurre en la parte externa de la trompa.',[('recorrido',(130,90,480,675))],[('Fecundación',300,250,'a'),('Trompa',450,170,'a'),('Fimbrias',250,440,'b'),('Ovocito',206,520,'b'),('Ovario',440,680,'b')],'### Los pasos',ancho=230)
fig(P,'primera-semana','La primera semana, desde el ovario hasta el endometrio. Días contados desde la fecundación.',[('recorrido',(110,60,1330,720))],[('Fecundación|día 0',290,262,'a'),('2 a 4 células|días 1 a 3',600,144,'a'),('Mórula|días 3 a 4',738,166,'a'),('Implantación|días 6 a 7',1222,232,'a'),('Ovocito',206,520,'b'),('Blastocisto|días 4 a 5',1130,380,'b')],'## Segmentación','recorrido.svg')
fig(P,'implantacion','El embrión hacia la segunda semana, hundiéndose en el endometrio.',[('implantacion',(50,140,1100,770))],[('Endometrio',150,520,'a'),('Citotrofoblasto',560,238,'a'),('Saco|vitelino',650,360,'a'),('Sincitio-|trofoblasto',846,470,'a'),('Disco de|dos capas',500,458,'b'),('Cavidad|amniótica',600,520,'b'),('Decidua',740,760,'b')],'## Implantación, tras la lista de las dos capas')
fig(P,'placenta','Corte de la placenta, con el lado de la madre arriba y el del feto abajo.',[('placenta',(60,56,1184,876))],[('Músculo',480,110,'a'),('Decidua|basal',560,250,'a'),('Arteria|espiral',1000,140,'a'),('Vellosidad',395,620,'b'),('Cordón|umbilical',650,870,'b'),('Placa|coriónica',860,770,'b')],'### Cómo se construye','placenta.svg')
fig(P,'vellosidades','La sangre materna baña las vellosidades por fuera. La fetal va siempre dentro de sus vasos.',[('placenta',(480,300,520,460))],[('Arteria|espiral',648,322,'a'),('Sangre|materna',778,440,'a'),('Vellosidad',560,600,'b'),('Vasos|fetales',650,620,'b')],'### Por qué no se mezclan las sangres',ancho=260)
fig(P,'membranas','El embrión dentro de sus membranas, hacia la octava semana.',[('membranas',(60,30,1000,1000))],[('Placenta',480,180,'a'),('Cordón',624,420,'a'),('Saco|vitelino',786,312,'a'),('Corion',176,560,'b'),('Amnios',330,740,'b'),('Líquido|amniótico',640,790,'b'),('Decidua',950,810,'b')],'## Membranas fetales, tras la lista',ancho=280)
fig(P,'alteraciones-placenta','Tres alteraciones de la placenta comparadas con la normal.',[('alteraciones',(80,30,520,545),'Normal'),('alteraciones',(720,30,520,545),'Previa: cubre el cuello'),('alteraciones',(80,600,520,530),'Desprendimiento'),('alteraciones',(720,600,520,530),'Acreto: invade el músculo')],[('Placenta',330,130,'a',0),('Orificio|interno',980,520,'a',1),('Sangre|acumulada',330,670,'b',2),('Falta la|decidua',970,650,'b',3)][:0],'## Alteraciones de la placenta y las membranas','alteraciones.svg',col=2)
fig(H,'palpacion-mama','Tres recorridos para palpar toda la mama. Lo importante es usar siempre el mismo.',[('palpacion',(10,30,400,410),'Franjas'),('palpacion',(430,30,400,410),'Círculos'),('palpacion',(850,30,400,410),'Radios')],[],'### Cómo','palpacion.svg',col=3)
fig(H,'especulo','El espéculo abierto deja ver el cuello uterino. Corte de perfil, con el frente a la izquierda.',[('especulo',(200,330,760,582))],[('Vejiga',380,500,'a'),('Cuello|uterino',598,610,'a'),('Sacro',900,560,'a'),('Uretra',362,662,'b'),('Hoja|anterior',430,722,'b'),('Hoja|posterior',546,752,'b'),('Recto',720,590,'b')],'### Espéculo','especulo.svg',ancho=310)
fig(H,'tacto-bimanual','El útero queda entre los dedos de la vagina y la mano del abdomen. Corte de perfil, con el frente a la izquierda.',[('bimanual',(20,196,900,716))],[('Mano sobre|el abdomen',150,250,'a'),('Útero',470,300,'a'),('Recto',835,330,'a'),('Vejiga',350,510,'b'),('Dedos en|la vagina',470,790,'b'),('Cuello|uterino',604,600,'b')],'### Tacto bimanual','bimanual.svg',ancho=310)
# Figuras numeradas: el número corresponde a la fila de la lista o tabla que la explica. 'fuera' = número al margen, con línea.
NUM={'utero':('dentro',[['Fondo'],['Cuerpo'],['Istmo'],['Cuello']]),'capas-del-utero':('dentro',[['Perimetrio'],['Miometrio'],['Endometrio']]),'trompa':('dentro',[['Intramural'],['Istmo'],['Ampolla'],['Infundíbulo']]),
'ovario':('dentro',[['Epitelio'],['Túnica|albugínea'],['Corteza'],['Médula']]),'vulva':('fuera',[['Monte|del pubis'],['Labio|mayor'],['Labio|menor'],['Clítoris']]),
'genitales-externos':('fuera',[['Tubérculo|genital','Clítoris'],['Pliegues|urogenitales','Labio|menor'],['Pliegues labio-|escrotales','Labio|mayor'],['Seno|urogenital','Vestíbulo']]),'membranas':('dentro',[['Amnios'],['Corion'],['Saco|vitelino']])}
CON_NUM=False
def seg(a,b,c,d):
    o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]); return o(a,b,c)*o(a,b,d)<0 and o(c,d,a)*o(c,d,b)<0
def filas(R,top,y0):
    """Reparte los nombres en filas para que las líneas no se crucen ni pasen por encima de otro nombre."""
    if not R: return 0,[]
    R=sorted(R,key=lambda r:r['x']); best=None; n=len(R)
    for k in(1,2,3):
        for asg in itertools.product(range(k),repeat=n):
            if len(set(asg))<k: continue
            alto=[max([len(r['t'].split('|')) for r,a in zip(R,asg) if a==f])*LH+5 for f in range(k)]; caj=[None]*n; mal=0; ok=True
            for f in range(k):   # f=0 es la fila pegada al dibujo
                I=[i for i in range(n) if asg[i]==f]; ws=[an(R[i]['t']) for i in I]
                if sum(ws)+10*(len(I)-1)>W: ok=False;break
                xs=[min(max(R[i]['x']-w/2,0),W-w) for i,w in zip(I,ws)]
                for _ in range(80):
                    for j in range(len(I)-1):
                        d=xs[j]+ws[j]+10-xs[j+1]
                        if d>0: xs[j]-=d/2;xs[j+1]+=d/2
                    xs=[min(max(x,0),W-w) for x,w in zip(xs,ws)]
                if any(xs[j]+ws[j]+7>xs[j+1] for j in range(len(I)-1)): ok=False;break
                off=sum(alto[:f])+7
                for i,x,w in zip(I,xs,ws):
                    h=len(R[i]['t'].split('|'))*LH; y=(y0-off-h) if top else (y0+off); caj[i]=(x,y,w,h); ax=min(max(R[i]['x'],x+min(8,w/2)),x+w-min(8,w/2)); R[i]['a%d'%f]=ax; mal+=abs(ax-R[i]['x'])*1.2
            if not ok: continue
            L=[]
            for i,r in enumerate(R): x,y,w,h=caj[i]; L.append(((r['a%d'%asg[i]],y+h if top else y),(r['x'],r['y'])))
            for i in range(n):
                for j in range(n):
                    if i==j: continue
                    if i<j and seg(*L[i],*L[j]): mal+=400
                    x,y,w,h=caj[j]; 
                    for t in range(1,20):
                        px=L[i][0][0]+(L[i][1][0]-L[i][0][0])*t/20;py=L[i][0][1]+(L[i][1][1]-L[i][0][1])*t/20
                        if x-4<px<x+w+4 and y-1<py<y+h+1: mal+=300;break
                        if (px-R[j]['x'])**2+(py-R[j]['y'])**2<36: mal+=40
            mal+=k*34
            if best is None or mal<best[0]: best=(mal,sum(alto)+7,[(R[i]['t'],caj[i],L[i]) for i in range(n)])
    assert best,[r['t'] for r in R]
    if best[0]>330: print('  revisar',best[0],[r['t'] for r in R])
    return best[1],best[2]
def hacer(f):
    pan=[]; cw=(f['ancho']-f['sep']*(f['col']-1))/f['col']; y=0; x0=(W-f['ancho'])/2 if f['izq'] is None else f['izq']
    for i in range(0,len(f['pan']),f['col']):
        fila=f['pan'][i:i+f['col']]; arr=bool(f['rot']) and any(len(p)>2 for p in fila); y+=22 if arr and i else 0; hs=[cw*p[1][3]/p[1][2] for p in fila]; h=max(hs); ti=any(len(p)>2 for p in fila)
        for j,p in enumerate(fila): pan.append(dict(n=p[0],r=p[1],t=p[2] if len(p)>2 else '',x=x0+j*(cw+f['sep']),y=y+(h-hs[j]),w=cw,h=hs[j],by=y+h,arr=arr,f0=i==0,y0=y))
        y+=h+(20 if ti and not arr else 0)+f['sep']
    alto=y-f['sep']; pr=lambda i,x,y:(pan[i]['x']+(x-pan[i]['r'][0])*pan[i]['w']/pan[i]['r'][2],pan[i]['y']+(y-pan[i]['r'][1])*pan[i]['h']/pan[i]['r'][3])
    R=[]
    for r in f['rot']: x,yy=pr(r[4] if len(r)>4 else 0,r[1],r[2]); R.append(dict(t=r[0],x=x,y=yy,l=r[3]))
    dentro=[]
    if CON_NUM:
        modo,G=NUM[f['id']]
        for q in list(R):
            n=next((i+1 for i,g in enumerate(G) if q['t'] in g),0)
            if not n: continue
            if modo=='dentro': R.remove(q); dentro.append((n,q['x'],q['y']))
            else: q['t']='#%d'%n
    ha,la=filas([r for r in R if r['l']=='a'],1,0); hb,lb=filas([r for r in R if r['l']=='b'],0,alto)
    ext=[]
    if f['extra']:
        def t(s,x,yy,anc,cl='t'):
            X,Y=pr(0,x,yy); c={'t':'il-nota','n':'il-nombre','s':'il-dentro'}[cl]; ls=s.split('|'); Y-=(len(ls)-1)*6.5
            if anc=='end': X=max(X,an(s,11.5 if cl!='n' else TAM)+1)
            if anc=='start': X=min(X,W-1-an(s,11.5 if cl!='n' else TAM))
            ext.append(f'<text class="{c}" x="{X:.1f}" y="{Y:.1f}" text-anchor="{anc}">'+(ls[0] if len(ls)==1 else ''.join(f'<tspan x="{X:.1f}" dy="{0 if i==0 else 13}">{q}</tspan>' for i,q in enumerate(ls)))+'</text>')
        def l(p,k):
            from kit import curva
            q=[pr(0,*z) for z in p]; c=curva(q,8) if len(q)>2 else q; c=[(float(a[0]),float(a[1])) for a in c]; import math
            (xa,ya),(xb,yb)=c[-2] if len(c)<4 else c[-4],c[-1]; an_=math.atan2(yb-ya,xb-xa); cl={'e':'il-estimula','f':'il-frena','s':'il-dentro-linea'}[k]
            ext.append(f'<path class="{cl}" d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in c)+'"/>')
            if k=='f': ext.append(f'<path class="il-tope" d="M{xb-5*math.sin(an_):.1f} {yb+5*math.cos(an_):.1f}L{xb+5*math.sin(an_):.1f} {yb-5*math.cos(an_):.1f}"/>')
            else: ext.append(f'<path class="{cl}-punta" d="M{xb+2*math.cos(an_):.1f} {yb+2*math.sin(an_):.1f}L{xb-7*math.cos(an_-.45):.1f} {yb-7*math.sin(an_-.45):.1f}L{xb-7*math.cos(an_+.45):.1f} {yb-7*math.sin(an_+.45):.1f}Z"/>')
        f['extra'](0,t,l)
    ex=20 if any(p['arr'] for p in pan) else 0; H=ha+alto+hb+2+ex; dy=ha+1+ex; d=f'{"fign" if CON_NUM else "fig"}/{f["lec"]}'; os.makedirs(d,exist_ok=True)
    im=Image.new('RGBA',(round(W*ESC),round(alto*ESC)),(0,0,0,0))
    for p in pan:
        s=Image.open(f'hi/{p["n"]}.png').convert('RGBA'); ox,oy=O[p['n']]; a,b,c,e=p['r']; q=s.crop([round(v*2.2) for v in(a-ox,b-oy,a-ox+c,b-oy+e)]).resize((round(p['w']*ESC),round(p['h']*ESC)),Image.LANCZOS)
        # si el recorte corta el dibujo, esquinas redondeadas
        from PIL import ImageDraw,ImageChops
        m=Image.new('L',q.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,q.width-1,q.height-1),10*ESC,fill=255); q.putalpha(ImageChops.multiply(q.getchannel('A'),m)); im.alpha_composite(q,(round(p['x']*ESC),round(p['y']*ESC)))
    im.save(f'{d}/{f["id"]}.webp',quality=82,method=6)
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" class="il" viewBox="0 0 {W} {H:.0f}" role="img" aria-labelledby="{f["id"]}-t">',f'<title id="{f["id"]}-t">{f["pie"].replace(chr(34),"")}'+(' Se señalan: '+', '.join(r[0].replace('-|','').replace('|',' ') for r in f['rot'])+'.' if f['rot'] else '')+'</title>',f'<image href="{f["id"]}.webp" x="0" y="{dy:.1f}" width="{W}" height="{alto:.1f}"/>']
    g=[]
    for t,(x,y_,w,h),((ax,ay),(bx,by)) in la+lb: g.append(f'<path class="il-halo" d="M{ax:.1f} {ay:.1f}L{bx:.1f} {by:.1f}"/><path class="il-linea" d="M{ax:.1f} {ay:.1f}L{bx:.1f} {by:.1f}"/><circle class="il-punto" cx="{bx:.1f}" cy="{by:.1f}" r="2.6"/>')
    for t,(x,y_,w,h),_ in la+lb:
        if t[0]=='#': g.append(f'<circle class="il-num" cx="{x+w/2:.1f}" cy="{y_+h/2:.1f}" r="9.5"/><text class="il-num-t" x="{x+w/2:.1f}" y="{y_+h/2+4:.1f}" text-anchor="middle">{t[1:]}</text>'); continue
        ls=t.split('|'); cx=x+w/2; g.append(f'<text class="il-nombre" x="{cx:.1f}" y="{y_+10.5:.1f}" text-anchor="middle">'+(t if len(ls)==1 else ''.join(f'<tspan x="{cx:.1f}" dy="{0 if i==0 else LH}">{q}</tspan>' for i,q in enumerate(ls)))+'</text>')
    for n,x,y_ in dentro: g.append(f'<circle class="il-num" cx="{x:.1f}" cy="{y_:.1f}" r="9.5"/><text class="il-num-t" x="{x:.1f}" y="{y_+4:.1f}" text-anchor="middle">{n}</text>')
    for p in pan:
        if p['t']: g.append(f'<text class="il-titulo" x="{p["x"]+p["w"]/2:.1f}" y="{p["by"]+14 if not p["arr"] else -ha-10 if p["f0"] else p["y0"]-8:.1f}" text-anchor="middle">{p["t"]}</text>')
    o.append(f'<g transform="translate(0 {dy:.1f})">'+''.join(ext+g)+'</g></svg>'); open(f'{d}/{f["id"]}.svg','w').write('\n'.join(o)+'\n'); return H
CSS='''.il{display:block;width:100%;height:auto;font-family:"Schibsted Grotesk",system-ui,sans-serif}
.il-nombre{font-size:12.5px;font-weight:600;fill:var(--texto)}
.il-titulo{font-size:13px;font-weight:700;fill:var(--texto-2,var(--texto))}
.il-nota,.il-dentro{font-size:11.5px;font-weight:500;fill:var(--texto)}
.il-dentro{fill:#381932;font-weight:600}
.il-linea{stroke:var(--texto);stroke-width:1.1;fill:none}
.il-halo{stroke:var(--fondo);stroke-width:3.2;fill:none;opacity:.75;stroke-linecap:round}
.il-punto{fill:var(--texto);stroke:var(--fondo);stroke-width:1.2}
.il-estimula{fill:none;stroke:var(--texto);stroke-width:1.8}
.il-estimula-punta{fill:var(--texto)}
.il-frena{fill:none;stroke:#c2606c;stroke-width:1.8;stroke-dasharray:5 3.5}
.il-tope{stroke:#c2606c;stroke-width:2.4;stroke-linecap:round}
.il-dentro-linea{fill:none;stroke:#381932;stroke-width:1.6}
.il-dentro-linea-punta{fill:#381932}
.il-num{fill:#381932;stroke:#FFF3E6;stroke-width:1.6}
.il-num-t{font-size:11.5px;font-weight:700;fill:#FFF3E6}
'''
if __name__=='__main__':
    q=sys.argv[1:]; tot=0
    for f in FIG:
        if q and f['id'] not in q: continue
        print(f['id']) if 0 else None; H=hacer(f); 
    tot=sum(os.path.getsize(f'fig/{f["lec"]}/{f["id"]}.webp') for f in FIG if os.path.exists(f'fig/{f["lec"]}/{f["id"]}.webp')); print(len(FIG),'figuras',tot//1024,'KB, mayor',max(os.path.getsize(f'fig/{f["lec"]}/{f["id"]}.webp') for f in FIG if os.path.exists(f'fig/{f["lec"]}/{f["id"]}.webp'))//1024)
    open('fig/ilustraciones.css','w').write(CSS)
