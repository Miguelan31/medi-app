from kit import _id
from base import *
from lote2 import tubo
from lote3 import cel,zona
import sys
PIEL=['#7d4c3a','#ab745a','#d09c7e','#e8c0a2','#f7dfc9']; MEN=['#6b2f35','#9c5355','#c98079','#e8b0a2','#fadccf']; ROS=['#8a3340','#bd5c66','#e08f90','#f6c0b8','#ffe8e0']
VEJ=['#6b4a22','#b08440','#dcb871','#f3dda6','#fff5d8']; REC=['#5a2a24','#8f4a3c','#bd7560','#dfa58e','#f4d3c0']
def pin(L,g,D,c,n,w0=1.8,w1=8,l=26,mod=None,som=0,**k):
    if som: L+=sombra(g,som,som*1.7,som*.9,op=.36)
    L+=pintar(Campo(g,D),rampa(c),n,w0,w1,l,mod,**k); return L
def vulva():
    semilla(41); L=Lienzo(1000,1180); cx=500
    fondo=simetrica([(0,40),(190,60),(330,150),(410,330),(430,620),(420,860),(350,1050),(210,1130),(0,1150)],cx)
    piel=pintar(Campo(fondo,160),rampa(PIEL),2800,3,14,48,lambda p,v,q:.46+.24*v)
    i=_id('r'); L+=f'<radialGradient id="g{i}" gradientUnits="userSpaceOnUse" cx="500" cy="590" r="600" gradientTransform="translate(500 590) scale(.74 1) translate(-500 -590)"><stop offset=".72" stop-color="#fff"/><stop offset=".96" stop-color="#000"/></radialGradient><mask id="{i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1180"><rect width="1000" height="1180" fill="url(#g{i})"/></mask><g mask="url(#{i})">{piel}</g>'
    monte=simetrica([(0,70),(170,90),(270,190),(262,300),(150,360),(0,372)],cx)
    # labios mayores: un solo relieve continuo con el monte y el periné
    fuera=simetrica([(0,96),(150,120),(238,230),(282,420),(286,620),(246,790),(160,916),(60,968),(0,966)],cx,16); dentro=simetrica([(0,330),(48,350),(104,440),(142,570),(142,700),(104,812),(44,886),(0,894)],cx,16)
    lm=fuera.difference(dentro); F=Campo(lm,64)
    def luz(p,v,q):
        do=fuera.exterior.distance(Point(p)); k=min(1,do/70); return (.60*(1-k)+k*(.16+.8*v))
    i=_id('r'); L+=f'<radialGradient id="g{i}" gradientUnits="userSpaceOnUse" cx="500" cy="560" r="500" gradientTransform="translate(500 560) scale(.66 1) translate(-500 -560)"><stop offset=".74" stop-color="#fff"/><stop offset=".97" stop-color="#000"/></radialGradient><mask id="{i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1180"><rect width="1000" height="1180" fill="url(#g{i})"/></mask><g mask="url(#{i})">{pintar(F,rampa(PIEL),3400,2.2,10,34,luz)}</g>'
    L+=recortar(dentro,f'<g>{plano(dentro,"#9c5a4a")}{pintar(Campo(dentro,60),rampa(["#6b3a34","#a06252","#c98a74","#e0aa94"]),900,2,9,30,lambda p,v,q:.12+.6*v)}</g>')
    for s in(-1,1):
        for x0,k in((250,.3),(214,.28),(180,.24)): L+=trazo(curva([(cx+s*(x0-70),250),(cx+s*(x0-14),420),(cx+s*x0,600),(cx+s*(x0-34),770),(cx+s*(x0-110),890)],12),2.6,'#a87058',k,'doble',.2)
    # vello corto, ralo
    for _ in range(330):
        a=R.uniform(0,6.28); p=np.array([cx+R.normal()*112,215+R.normal()*50])
        if not fuera.buffer(-46).contains(Point(p)): continue
        u=np.array([.18*(p[0]-cx)/90,1.]); u/=np.hypot(*u); n=np.array([-u[1],u[0]]); l=R.uniform(16,30); L+=trazo(curva([p,p+u*l*.5+n*R.uniform(-4,4),p+u*l+n*R.uniform(-7,7)],5),2,'#5a3426',.55,'punta')
    # labios menores
    for s in(-1,1):
        X=lambda x,y:(cx+s*x,y)
        g=forma([X(6,372),X(44,384),X(92,452),X(138,560),X(150,680),X(118,790),X(62,858),X(20,872),X(30,820),X(66,740),X(80,640),X(66,540),X(38,470),X(8,430)],10); pin(L,g,26,MEN,1000,1.8,7,28,lambda p,v,q:.12+.86*v,som=7,brillos=40)
        for y in range(450,840,44):
            x=np.interp(y,[430,560,680,790,858],[70,122,134,100,54]); L+=trazo(curva([X(x,y),X(x-18,y+5),X(x-36,y+2)],5),2.4,'#9c5355',.35,'punta')
    # vestíbulo
    v=simetrica([(0,452),(30,474),(58,545),(72,640),(60,735),(30,812),(0,838)],cx); pin(L,v,34,ROS,1000,1.8,7,22,lambda p,v,q:.36+.5*v,brillos=60)
    # capuchón y glande
    c=simetrica([(0,338),(34,350),(48,392),(42,440),(24,456),(0,440)],cx); pin(L,c,30,MEN,420,1.6,7,22,lambda p,v,q:.25+.7*v,som=6)
    pin(L,disco(cx,450,17,20),17,ROS,170,1.4,5,12,som=4,brillos=24)
    # uretra, Skene
    pin(L,disco(cx,552,17,21),15,ROS,150,1.4,4,10,som=3); L+=pintar(Campo(disco(cx,554,5,11),6),rampa(CAV),40,1.2,3,8,lambda p,v,q:.1+.3*v)
    for s in(-1,1): L+=plano(disco(cx+s*27,570,4.6,5.6),'#7a2434'); L+=plano(disco(cx+s*27-1.4,574.6,3.4,1.8),'#ffe8e0',.8)
    # orificio vaginal con himen irregular
    P=[(cx+(38+4*math.sin(5*t+1))*math.cos(t),690+(58+5*math.sin(6*t))*math.sin(t)) for t in np.linspace(0,6.28,30,endpoint=False)]; pin(L,forma(P,5),16,END,420,1.6,5,14,lambda p,v,q:.2+.75*v,som=5,brillos=30)
    Q=[(cx+(20+5*math.sin(6*t+.6))*math.cos(t),692+(38+5*math.sin(7*t))*math.sin(t)) for t in np.linspace(0,6.28,34,endpoint=False)]; L+=pintar(Campo(forma(Q,5),18),rampa(CAV),260,1.6,6,18,lambda p,v,q:.05+.34*v)
    for s in(-1,1): L+=plano(disco(cx+s*47,744,4.6,5.6),'#7a2434'); L+=plano(disco(cx+s*47-1.4,748.6,3.4,1.8),'#ffe8e0',.8)
    # periné y ano
    L+=trazo([(cx,866),(cx+2,905),(cx,950)],5,'#a06a52',.5,'doble')
    L+=pintar(Campo(disco(cx,1010,46,42),40),rampa(['#5e3028','#8f5746','#b98068','#d9a88c']),420,1.6,6,18,lambda p,v,q:.25+.6*v)
    for t in np.linspace(0,6.28,17,endpoint=False): L+=trazo([(cx+7*math.cos(t),1010+7*math.sin(t)),(cx+25*math.cos(t+.08),1010+23*math.sin(t+.08)),(cx+44*math.cos(t),1010+40*math.sin(t))],4,'#5e3028',.6,'doble')
    L+=plano(disco(cx,1010,7,6),'#3e1a18')
    L.guardar('vulva',recorte=(70,40,860,1110))
def fol(L,x,y,r,c1=EMB,antro=.72,som=1):
    if som: L+=sombra(disco(x,y,r),r*.1,r*.18,5,op=.3)
    L+=pintar(Campo(disco(x,y,r),r*.24),rampa(TRO),int(r*5),1.5,5,14); L+=pintar(Campo(disco(x,y,r*.88),r*.2),rampa(c1),int(r*7),1.5,5,12,lambda p,v,q:v+.05*math.sin(p[0]*.6)*math.cos(p[1]*.6))
    if antro: L+=pintar(Campo(disco(x+r*.05,y-r*.05,r*antro),r*.5),rampa(LIQ),int(r*5),1.6,6,18,brillos=int(r*.4))
def ovario():
    semilla(42); L=Lienzo(1300,900)
    # hilio y vasos
    T=Tubo([(1010,470,96),(1110,470,84),(1270,470,100)]); L+=fundir(pintar(Campo(T.silueta((0,0)),40),rampa(LIG),900,2,10,50,lambda p,v,q:.3+.5*v),(1120,470),(1262,470))
    ov=forma([(120,470),(150,300),(270,170),(460,104),(680,104),(880,170),(1020,290),(1060,450),(1010,620),(870,740),(670,806),(450,800),(260,730),(150,620)],14)
    L+=sombra(ov,18,28,14,op=.36); L+=pintar(Campo(ov,44,rugoso=.2,grano=12),rampa(OVA),2600,2.4,11,30,brillos=90)
    alb=ov.buffer(-16); L+=pintar(Campo(alb,16),rampa(['#b39a86','#d9c7b4','#f0e4d6','#fffaf2']),1300,2,7,34)
    cor=ov.buffer(-38); L+=pintar(Campo(cor,30),rampa(['#9a6455','#cb9280','#e8c2ae','#f7e0d0']),3000,2,8,18,lambda p,v,q:.42+.34*v,ang=.5)
    med=forma([(420,450),(520,372),(700,350),(880,380),(1030,420),(1060,470),(1030,520),(880,566),(700,580),(520,540)],12); L+=pintar(Campo(med,60),rampa(['#7a2f35','#b05a5a','#d98f86','#f0bfb0']),1500,2.4,10,34,lambda p,v,q:.3+.5*v)
    for p,w,c in(([(1262,440),(1120,440),(960,452),(800,430),(640,452),(500,440)],12,ART),([(960,452),(880,410),(780,392),(700,374)],7,ART),([(800,432),(720,470),(620,500)],7,ART),([(1262,500),(1120,500),(960,496),(820,520),(680,522),(560,496)],13,VEN),([(960,496),(860,470),(760,476)],7,VEN),([(820,520),(740,556),(660,552)],6,VEN)): L+=fundir(vasoS(p,w,c),(1150,470),(1262,470))
    # corteza: folículos en orden, de izquierda abajo a derecha
    for x,y in((212,560),(238,602),(200,512),(272,640),(226,470),(196,440),(262,556),(306,676)): fol(L,x,y,17,EMB,0); cel(L,x,y,8,OVA,18,'#8e4a2b',0)
    for x,y,r in((256,366,30),(330,300,36)): fol(L,x,y,r,EMB,0); zona(L,x,y,r*.36); cel(L,x,y,r*.36,OVA,40)
    fol(L,430,224,56,EMB,.6); zona(L,412,244,15); cel(L,412,244,15,OVA)
    x,y,r=660,226,100; fol(L,x,y,r)
    for a in np.linspace(.2,3.2,10): cel(L,x-44+27*math.cos(a+2),y+50+23*math.sin(a+2),11,EMB,26,None,0)
    zona(L,x-44,y+48,19); cel(L,x-44,y+48,19,OVA)
    # cuerpo lúteo y cicatriz
    X,Y=660,684; P=[(X+(98+9*math.sin(5*t))*math.cos(t),Y+(76+7*math.cos(6*t))*math.sin(t)) for t in np.linspace(0,6.28,26,endpoint=False)]; g=forma(P,5); L+=sombra(g,9,15,6,op=.34); L+=pintar(Campo(g,46,rugoso=.4,grano=10),rampa(LUT),1300,1.8,8,18,brillos=70)
    L+=pintar(Campo(forma([(X+(34+8*math.sin(5*t))*math.cos(t),Y+(24+6*math.cos(4*t))*math.sin(t)) for t in np.linspace(0,6.28,14,endpoint=False)],5),12),rampa(['#5c0f14','#8f1f22','#c05a48']),180,1.5,5,12)
    for t in np.linspace(0,6.28,11,endpoint=False): L+=trazo([(X+44*math.cos(t),Y+33*math.sin(t)),(X+66*math.cos(t+.12),Y+50*math.sin(t+.12)),(X+88*math.cos(t),Y+67*math.sin(t))],4,'#8a4d14',.7,'punta')
    g=forma([(890+(44+6*math.sin(4*t))*math.cos(t),648+(36+5*math.cos(5*t))*math.sin(t)) for t in np.linspace(0,6.28,16,endpoint=False)],5); L+=sombra(g,6,10,5,op=.3); L+=pintar(Campo(g,26,rugoso=.3,grano=8),rampa(['#8a7268','#bca79a','#e2d5c8','#f8f1e8']),420,1.7,6,14)
    for x,y in((880,250),(930,300),(845,214),(480,700),(430,672)): fol(L,x,y,16,EMB,0); cel(L,x,y,7.5,OVA,18,'#8e4a2b',0)
    L.guardar('ovario',recorte=(90,80,1150,760))
def ureter():
    semilla(43); L=Lienzo(1200,980); cx=360
    # útero bajo, cuello y vagina
    V=simetrica([(0,560),(120,560),(168,610),(176,740),(182,960),(0,980)],cx); L+=sombra(V,14,18,14,op=.28); c=pintar(Campo(V,26),rampa(TRO),1300,2.4,11,40); L+=fundir(c,(cx,820),(cx,960))
    for sg in(1,):
        T=Tubo([(cx+100,520,60),(cx+300,540,48),(cx+520,570,66),(cx+780,610,104)]); c=pintar(Campo(T.silueta((1,0)),44),rampa(LIG),1200,2,10,56,lambda p,v,q:.3+.5*v)
        for k in np.linspace(-.8,.8,9): c+=trazo(T.linea(3,T.N-2,k,12),2.4,'#8f5a58' if R.uniform()<.4 else '#fbeae0',.5,'doble')
        L+=fundir(c,(cx+520,560),(cx+770,600))
    U=simetrica([(0,40),(236,46),(216,170),(172,300),(134,410),(124,480),(142,560),(150,630),(112,680),(0,694)],cx); L+=sombra(U,18,22,14,op=.36); c=pintar(Campo(U,34),rampa(MUS),2600,2.4,13,44,lambda p,v,q:.2+.7*v+.05*math.sin(p[0]*.07+p[1]*.04),brillos=80); L+=fundir(c,(cx,170),(cx,48))
    L+=pintar(Campo(disco(cx,684,30,9),9),rampa(CAV),120,1.5,5,12,lambda p,v,q:.1+.4*v)
    # uréter: baja, pasa por DEBAJO de la arteria y se acerca al cuello
    UR=['#7a5a2c','#b98f4e','#e0c084','#f6e5bb','#fffbe8']; T=Tubo([(900,30,25),(872,180,25),(806,330,25),(700,470,25),(600,580,25),(556,690,25),(560,820,25),(548,970,25)]); g=T.silueta(); L+=fundir(fundir(sombra(g,10,16,8,op=.4)+pintar(Campo(g,25),rampa(UR),1300,2,8,30,brillos=120)+trazo(T.linea(4,T.N-3,-.35,30),3,'#fffbe8',.6,'doble'),(560,840),(552,955)),(890,150),(900,40))
    # arteria uterina: por delante y por encima
    ej=[(1130,300,27),(1010,330,26),(880,376,25),(760,404,24),(640,408,23),(560,410,22),(516,392,20)]; A=Tubo(ej); g=A.silueta((1,0)); c=sombra(g,14,26,9,op=.5)+pintar(Campo(g,25),rampa(['#5c0f14','#a92c2b','#d5574a','#f0a08c','#ffe0d4']),1100,2,8,30,brillos=130); L+=fundir(c,(990,330),(1118,310))
    tubo(L,[(522,398,19),(548,340,17),(520,290,16),(566,236,15),(548,176,14),(590,110,13),(584,40,12)],['#5c0f14','#a92c2b','#d5574a','#f0a08c'],700)
    tubo(L,[(540,412,14),(528,468,12),(548,520,11),(532,580,10),(548,650,8)],['#5c0f14','#a92c2b','#d5574a','#f0a08c'],300)
    L.guardar('ureter',recorte=(60,40,1080,900))
def cuello():
    semilla(44); L=Lienzo(1100,1180); cx=550
    V=simetrica([(0,300),(250,300),(300,350),(316,470),(322,640),(0,650)],cx); c=pintar(Campo(V,26),rampa(TRO),1300,2.4,10,36); H=simetrica([(0,340),(226,340),(262,380),(276,480),(280,660),(0,670)],cx); c+=pintar(Campo(H,26),rampa(CAV),1000,2.4,10,36,lambda p,v,q:.16+.4*v); L+=fundir(c,(cx,560),(cx,650))
    C=simetrica([(0,40),(214,40),(196,140),(186,240),(204,340),(214,430),(176,506),(96,532),(0,528)],cx); c=sombra(C,14,20,12,op=.4)+pintar(Campo(C,30),rampa(MUS),2400,2.4,11,40,lambda p,v,q:.3+.5*v+.05*math.sin(p[1]*.05+p[0]*.1)); L+=fundir(c,(cx,150),(cx,48))
    # epitelio escamoso por fuera, cilíndrico en el conducto
    for s in(-1,1):
        X=lambda x,y:(cx+s*x,y)
        q=[X(200,330),X(212,430),X(174,504),X(100,528),X(66,524)]; T=Tubo([(*p,13) for p in q]); L+=pintar(Campo(T.silueta(),12),rampa(['#a56a62','#d9a79a','#f3d6c8','#fff3ea']),500,1.8,6,26,brillos=40)
        z=Tubo([(*X(78,526),14),(*X(46,518),15),(*X(30,494),14),(*X(26,462),12)]); L+=pintar(Campo(z.silueta(),13),rampa(LUT),260,1.6,5,14,brillos=24)
    K=simetrica([(0,40),(22,40),(26,140),(34,240),(30,340),(24,430),(20,500),(30,534),(0,536)],cx); c=pintar(Campo(K,18),rampa(CAV),520,1.8,6,24,lambda p,v,q:.08+.42*v)
    for s in(-1,1):
        for y in range(60,470,15): w=np.interp(y,[40,140,240,340,430,500],[22,26,34,30,24,20]); c+=''.join([trazo(curva([(cx+s*(w+22),y-10),(cx+s*(w+10),y-3),(cx+s*(w-6),y+6)],5),11,'#c9444c',.95,'pluma',.15),trazo(curva([(cx+s*(w+20),y-13),(cx+s*(w+8),y-6),(cx+s*(w-5),y+3)],5),3.4,'#ffc4b8',.7,'doble',.1)])
    L+=fundir(c,(cx,150),(cx,48))
    # dos acercamientos
    for i,ox in enumerate((270,830)):
        o=(ox,890); r=214; g=disco(*o,r); L+=sombra(g,12,20,12,op=.34); L+=plano(g,'#fff6ee')
        c=''
        if i==0:   # cilíndrico: una fila
            c+=pintar(Campo(forma([(40,960),(270,950),(500,960),(500,1120),(40,1120)],6),40),rampa(['#a5605a','#d49a8c','#efc8b8','#fbe6da']),900,2,8,26)
            for k in range(10):
                x=66+k*46; b=Tubo([(x,966,20),(x,900,21),(x,800,20),(x,772,17)]); s=b.silueta((0,1)); c+=pintar(Campo(s,19),rampa(['#a83a44','#d86a6c','#f2a49c','#ffdcd2']),230,1.6,6,22)
                c+=pintar(Campo(disco(x,924,13,18),13),rampa(['#4a1a3a','#7a3a5e','#a86a8a']),50,1.3,4,9); c+=pintar(Campo(disco(x,806,11,22),11),rampa(LIQ),40,1.3,4,9,lambda p,v,q:.4+.5*v)
        else:      # escamoso: varias capas que se aplanan
            c+=pintar(Campo(forma([(600,1012),(830,1004),(1060,1012),(1060,1120),(600,1120)],6),40),rampa(['#a5605a','#d49a8c','#efc8b8','#fbe6da']),800,2,8,26)
            c+=pintar(Campo(forma([(600,786),(1060,786),(1060,1016),(600,1016)],3),30),rampa(['#a56a62','#cf9a8c','#ecc8b8','#f8e4d8']),700,2,8,24)
            for f,(y,h,w,n) in enumerate(((986,27,34,14),(938,25,42,12),(892,22,54,9),(852,17,66,8),(820,12,80,7),(794,9,92,6))):
                for k in range(n):
                    x=610+(k+.5*(f%2))*w; s=forma([(x-w*.49,y),(x-w*.3,y-h*.9),(x+w*.3,y-h*.9),(x+w*.49,y),(x+w*.3,y+h*.9),(x-w*.3,y+h*.9)],5); c+=pintar(Campo(s,h*.7),rampa(['#b07468','#deb0a0','#f5dccd','#fff8f0']),int(w*2.4),1.5,5,14); c+=pintar(Campo(disco(x,y,max(6,w*.14),max(3.4,h*.36)),6),rampa(['#4a1a3a','#7a3a5e','#a86a8a']),18,1.2,3.5,6)
        L+=recortar(g,c); L+=trazo([(ox+r*math.cos(t),890+r*math.sin(t)) for t in np.linspace(0,6.29,90)],8,'#c98a7a',1,'pluma',.02)
    L.guardar('cuello',recorte=(40,40,1020,1080))
def posicion():
    semilla(45); L=Lienzo(1560,640)
    for i,ox in enumerate((0,720)):
        P=lambda pts:[(p[0]+ox,*p[1:]) for p in pts]
        tubo(L,P([(764,60,38),(752,190,42),(716,320,44),(650,440,38),(580,540,28),(540,600,18)]),REC,900,(0,1))
        U=Tubo(P([(238,404,13),(222,500,12),(204,600,11)])); L+=pintar(Campo(U.silueta((1,0)),12),rampa(VEJ),240,1.6,6,22)
        y0=0 if i==0 else -34
        ve=forma(P([(110,330+y0*.3),(150,290+y0),(230,280+y0),(300,306+y0),(318,356),(280,404),(220,420),(146,398)]),10); L+=sombra(ve,8,14,8,op=.34); L+=pintar(Campo(ve,40),rampa(VEJ),900,2,9,28,brillos=70)
        T=Tubo(P([(438,398,32),(400,470,27),(352,548,24),(330,604,22)])); g=T.silueta((1,0)); L+=sombra(g,7,12,6,op=.34); L+=pintar(Campo(g,22),rampa(TRO),620,1.9,8,28); a=[T.en(k,.32) for k in range(5,T.N)];b=[T.en(k,-.32) for k in range(5,T.N)]; L+=pintar(Campo(Polygon([*a,*b[::-1]]).buffer(2),9),rampa(CAV),260,1.6,5,20,lambda p,v,q:.15+.4*v)
        ej=[(430,430,31),(430,372,35),(408,306,38),(350,240,52),(272,206,56),(214,204,50)] if i==0 else [(436,432,31),(452,378,35),(488,326,38),(544,284,50),(604,268,55),(644,272,50)]
        T=Tubo(P(ej)); g=T.silueta(); L+=sombra(g,11,18,10,op=.42); L+=pintar(Campo(g,18),rampa(MUS),1500,2,9,32,lambda p,v,q:v if q<15 else .48+.22*v+.06*math.sin(p[0]*.12+p[1]*.07),brillos=50)
        L+=pintar(Campo(Tubo([(*q[:2],m) for q,m in zip(P(ej),(7,8,10,17,20,12))]).silueta(),10),rampa(END),420,1.5,5,14); L+=pintar(Campo(Tubo([(*q[:2],m) for q,m in zip(P(ej),(3,3,4,6,7,4))]).silueta(),5),rampa(CAV),160,1.4,4,16,lambda p,v,q:.12+.4*v)
    L.guardar('posicion',recorte=(90,60,1450,550))
if __name__=='__main__':
    for f in sys.argv[1:]: globals()[f]()
