from base import *
from kit import _seguir,_id
import sys
def anexo(L,cx,s,abierto,todo=True):
    if not todo:
        pass
    X=lambda x,y,*r:(cx+s*x,y,*r)
    # ligamento suspensorio con vasos ováricos: abanico que se pierde hacia la pared pélvica
    T=Tubo([X(415,458,16),X(500,405,22),X(578,325,32),X(640,205,52)]); c=pintar(Campo(T.silueta((1,0)),34),rampa(LIG),620,1.8,8,44,lambda p,v,q:.3+.5*v)
    for k in(-.7,-.45,.05,.4,.72): c+=trazo(T.linea(6,T.N-2,k,12),2,'#fbeae0',.5,'doble')
    for k,co in((-.3,ART),(0,VEN),(.28,ART)): c+=vasoS(T.linea(3,T.N-2,k,12),6,co)
    if todo: L+=fundir(c,X(560,350),X(628,222))
    # ligamento propio
    P=Tubo([X(120,330,13),X(190,372,12),X(262,410,13)]); L+=sombra(P.silueta(),6,12,6,op=.3); L+=pintar(Campo(P.silueta(),13),rampa(LIG),240,1.6,5,30)
    # trompa
    ej=[X(138,235,17),X(215,205,15),X(300,178,18),X(390,176,26),X(468,214,33),X(512,282,36),X(505,335,40)]
    T=Tubo(ej); g=T.silueta((1,0)); fin=T.q[-1,:2]
    fim=[]
    for k,(a,l) in enumerate(zip(np.linspace(-62,62,8),(62,78,92,84,96,86,74,58))):
        t=math.radians((112 if s>0 else 68)+a); dx,dy=math.cos(t),math.sin(t); n=np.array([-dy,dx])
        p=fin+np.array([dx*20,dy*4-16]); f=Tubo([(*p,15),(*(p+np.array([dx,dy])*l*.45+n*8*(-1)**k),13),(*(p+np.array([dx,dy])*l*.8-n*7*(-1)**k),9),(*(p+np.array([dx,dy])*l+n*3),5)]); fim.append(f)
    L+=sombra(unir([g]+[f.silueta() for f in fim]),12,20,14,op=.3)
    ORD=fim[::2]+fim[1::2]
    L+=pintar(Campo(g,30,rugoso=.05),rampa(TRO),1100,2,9,30,brillos=170)
    if abierto:
        lado=-1 if s>0 else 1
        a=[T.en(i,lado*.52) for i in range(2,T.N-1)]; b=[T.en(i,-lado*.62) for i in range(2,T.N-1)]
        h=Polygon([*a,*b[::-1]]).buffer(0).intersection(g); L+=pintar(Campo(h,9),rampa(CAV),420,1.5,5,26)
        for k in(-.32,-.05,.22,.42):
            q=np.array(T.linea(8,T.N-3,k*(-lado)*-1,26)); q[:,1]+=2.2*np.sin(np.arange(26)*1.1+k*9); L+=trazo(q,6.5 if abs(k)<.3 else 5,'#e6959a',.95,'doble',.2); L+=trazo(q-[1,1.6],2,'#ffeae2',.7,'doble',.2)
    for f in ORD:
        L+=pintar(Campo(f.silueta(),13),rampa(END),170,1.4,5,20,brillos=26); L+=trazo(f.linea(3,f.N-6,.1,8),2,'#8d2f42',.5,'doble')
    # ovario
    ov=forma([X(258,412),X(292,372),X(350,362),X(408,388),X(428,440),X(400,492),X(338,508),X(280,480)]); L+=sombra(ov,14,22,14,op=.34)
    L+=pintar(Campo(ov,58,rugoso=.22,grano=11),rampa(OVA),950,2,9,24,brillos=130)
    if abierto:
        ce=forma([X(278,414),X(306,386),X(352,377),X(396,398),X(412,440),X(390,480),X(340,494),X(294,472)]); L+=pintar(Campo(ce,12),rampa(['#8a5a4c','#c49684','#e6c6b2','#f8e6d8']),620,1.6,6,20,lambda p,v,q:v if q<10 else .52+.3*v)
        for x,y,r in((300,422,11),(318,400,13),(352,392,10),(382,408,14),(300,452,14),(324,474,11)):
            c=X(x,y); L+=pintar(Campo(disco(*c,r+4),8),rampa(EMB),60,1.2,4,10); L+=pintar(Campo(disco(*c,r-1),12),rampa(LIQ),50,1.2,4,9,brillos=8); L+=plano(disco(c[0]-1,c[1]+r*.35,3.4),'#cf8350')
        c=X(368,452); L+=pintar(Campo(disco(*c,36,32),24),rampa(EMB),220,1.4,5,15); L+=pintar(Campo(disco(*c,27,23),24),rampa(LIQ),200,1.4,6,16,brillos=40); o=(c[0]-s*13,c[1]+10); L+=pintar(Campo(disco(*o,10),8),rampa(EMB),60,1,3,8); L+=plano(disco(*o,4),'#8e4a2b')
    else:
        for x,y,r in((312,410,15),(372,398,12),(392,448,17),(330,470,12)): 
            c=X(x,y); L+=recortar(ov,sombra(disco(*c,r),3,4,3,op=.25)+pintar(Campo(disco(*c,r),r*.9),rampa(OVA),70,1.3,4,10,brillos=10))
def ligancho(L,cx,s):
    X=lambda x,y:(cx+s*x,y)
    g=forma([X(120,250),X(230,232),X(350,215),X(450,260),X(520,340),X(505,430),X(400,540),X(260,600),X(120,610),X(70,520)],10)
    L+=f'<g opacity=".93">{pintar(Campo(g,30),rampa(["#8a5a58","#c08d84","#dfb9ac","#efd6c9","#f9eae0"]),900,3,13,46,lambda p,v,q:.34+.42*v+.05*math.sin(p[0]*.05+p[1]*.03))}</g>'
    for p in([(110,560),(210,520),(290,560),(380,520)],[(210,520),(250,450),(300,520)],[(130,470),(200,430),(250,330),(330,250)],[(250,330),(300,300),(390,270)],[(200,430),(240,400)]): vaso(L,[X(*q) for q in p],4,VEN if p[0][0]==130 else ART)
def cuerpo(L,cx,vagina=True):
    U=simetrica([(0,118),(70,122),(128,148),(162,205),(160,275),(128,360),(92,440),(70,500),(70,540),(84,580),(86,625),(62,655),(0,662)],cx)
    if vagina:
        V=simetrica([(0,560),(74,560),(104,590),(108,680),(112,800),(108,842),(0,846)],cx); L+=sombra(V,16,18,14,op=.25); L+=pintar(Campo(V,20),rampa(TRO),900,2,10,34)
        C=simetrica([(0,585),(66,588),(82,610),(80,690),(82,800),(80,836),(0,838)],cx); L+=pintar(Campo(C,16),rampa(CAV),700,2,8,30,ang=math.pi/2)
        for i,y in enumerate(range(694,834,15)):
            for sg in(-1,1): 
                q=[(cx+sg*78,y+3),(cx+sg*48,y+7+2*(i%2)),(cx+sg*16,y+3)]; L+=trazo(q,9,'#c25d6c',.85,'pluma',.2); L+=trazo(np.array(q)-[0,2.6],2.6,'#f9c8c2',.6,'doble',.2)
        lig=[]
    for sg in(-1,1):   # cardinal: banda en abanico hacia la pared pélvica
        T=Tubo([(cx+sg*60,572,30),(cx+sg*160,588,24),(cx+sg*270,606,34),(cx+sg*390,634,62)]); c=pintar(Campo(T.silueta((1,0)),30),rampa(LIG),760,1.8,8,50,lambda p,v,q:.28+.52*v)
        for k in np.linspace(-.8,.8,9): c+=trazo(T.linea(3,T.N-2,k,12),2,'#8f5a58' if R.uniform()<.4 else '#fbeae0',.5,'doble')
        if vagina: L+=fundir(c,(cx+sg*230,600),(cx+sg*375,630))
    L+=sombra(U,20,24,14,op=.34)
    L+=pintar(Campo(U,19),rampa(MUS),2100,2,11,38,lambda p,v,q:v if q<17 else .5+.2*v+.06*math.sin(p[0]*.13+p[1]*.05+2*math.sin(p[1]*.03)),brillos=60)
    # vetas del miometrio, siguiendo la forma
    FU=Campo(U,40)
    for _ in range(420):
        p=FU.azar(); q=FU.en(FU.dist,p)
        if q>20: L+=trazo(_seguir(FU,p,R.uniform(26,58),0,FU.flujo),R.uniform(1,2.2),'#84292d' if R.uniform()<.5 else '#fbdccb',.4,'doble')
    # endometrio y cavidad
    E=simetrica([(0,206),(60,204),(112,190),(124,204),(104,250),(66,340),(40,420),(24,480),(18,520),(22,575),(24,612),(13,655),(0,656)],cx)
    K=simetrica([(0,240),(52,236),(98,206),(103,212),(76,262),(42,350),(20,430),(9,485),(6,520),(10,572),(11,606),(6,658),(0,660)],cx)
    L+=pintar(Campo(E,13),rampa(END),900,1.6,6,18,lambda p,v,q:.3+.62*v,ang=math.pi/2,brillos=60)
    L+=pintar(Campo(K,12),rampa(CAV),520,1.6,6,24,lambda p,v,q:.12+.5*v)
    for y in range(505,612,14):   # pliegues del conducto cervical
        for sg in(-1,1): L+=trazo([(cx+sg*7,y+9),(cx+sg*16,y+2),(cx+sg*22,y-6)],3,'#fff0e6',.75,'punta')
    # arteria uterina, por el borde del útero
    bor=lambda y:np.interp(y,[205,275,360,440,500,540,580],[164,160,128,92,70,70,84])
    for sg in(-1,1):
        ys=list(range(556,214,-19)); pts=[(cx+sg*330,650),(cx+sg*230,612),(cx+sg*140,590)]+[(cx+sg*(bor(y)+10+8*(-1)**i),y) for i,y in enumerate(ys)]
        c=vasoS([(p[0]+sg*9,p[1]+8) for p in pts[:-2]],5,VEN)+vasoS(pts,7.5,ART)
        if vagina: L+=fundir(c,(cx+sg*230,600),(cx+sg*330,650))
if __name__=='__main__':
    semilla(4); L=Lienzo(1400,900); cx=700
    for s in(-1,1): ligancho(L,cx,s)
    for s,a in((-1,0),(1,1)): anexo(L,cx,s,a)
    cuerpo(L,cx)
    for a in (('cuerpo',710,330,'Útero','der'),('trompa',340,180,'Trompa uterina','der'),('ovario',352,430,'Ovario','izq'),
      ('miometrio',842,300,'Miometrio','der'),('endometrio',765,320,'Endometrio','der'),('cavidad',690,330,'Cavidad','izq'),
      ('istmo',930,203,'Istmo','izq'),('ampolla',1120,188,'Ampolla','izq'),('fimbrias',1178,392,'Fimbrias','der'),
      ('cardinal',480,597,'Ligamento cardinal','izq'),('propio',508,371,'Ligamento propio','der'),('ancho',560,480,'Ligamento ancho','izq'),
      ('cuello',760,600,'Cuello uterino','der'),('conducto',700,560,'Conducto endocervical','der'),('vagina',745,770,'Vagina','der')): L.punto(*a[:4],lado=a[4])
    L.paso('Vista general','El útero queda en el centro. A cada lado, una trompa termina junto al ovario.',(50,80,1300,800),['cuerpo','trompa','ovario'])
    L.paso('Las capas del útero','El miometrio es músculo. El endometrio reviste la cavidad: su capa funcional se desprende en cada menstruación.',(470,90,470,440),['miometrio','endometrio','cavidad'])
    L.paso('La trompa, abierta','El istmo es angosto, la ampolla es la parte más ancha del tubo y las fimbrias captan el ovocito.',(810,110,480,400),['istmo','ampolla','fimbrias'])
    L.paso('Lo que sostiene y lo que envuelve','El cardinal sostiene el cuello. El propio une ovario y útero. El ancho es un pliegue que envuelve.',(260,320,460,360),['cardinal','propio','ancho'])
    L.paso('Cuello y vagina','El cuello asoma en la vagina. Su conducto comunica con la cavidad del útero.',(500,470,400,400),['cuello','conducto','vagina'])
    L.guardar('utero',recorte=(50,80,1300,800))
