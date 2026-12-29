from lote4 import *
from lote3 import blasto
def alveolo():
    semilla(51); L=Lienzo(1200,960); cx,cy=560,440
    # alvéolos vecinos, enteros
    for x,y,r in((170,250,110),(130,520,96),(900,190,104),(980,430,92),(300,770,100)):
        pin(L,disco(x,y,r),r*.95,['#9c4a58','#cc7c80','#eaaba2','#f9d5c8','#fff0e8'],1100,2,9,24,som=9,brillos=40)
        for k in range(7): a=R.uniform(0,6.28); q=np.array([x,y])+np.array([math.cos(a),math.sin(a)])*r*.45; u=np.array([-math.sin(a),math.cos(a)]); L+=recortar(disco(x,y,r-4),trazo(curva([q-u*r*.5,q+np.array([math.cos(a),math.sin(a)])*9,q+u*r*.5],7),7,'#7a2434',.65,'doble',.12))
    # conducto que sale
    D=Tubo([(690,640,66),(780,760,46),(880,850,42),(1010,930,42)]); g=D.silueta((0,0)); c=sombra(g,10,18,10,op=.36)+pintar(Campo(g,26),rampa(ROS),1100,2,9,30,brillos=60)
    a=[D.en(k,.56) for k in range(0,D.N)];b=[D.en(k,-.56) for k in range(0,D.N)]; c+=pintar(Campo(Polygon([*a,*b[::-1]]).buffer(1),30),rampa(['#c9a874','#ead2a0','#fbeed0','#fffaf0']),700,2,8,26); L+=fundir(c,(930,880),(1000,925))
    # alvéolo abierto
    pin(L,disco(cx,cy,286),40,['#7a2434','#a84c5a','#d07c80','#eeb0aa'],1600,2,8,24,som=14)
    # células mioepiteliales por fuera
    for k in range(11):
        t=k*2*math.pi/11+.1
        if abs(t-.86)<.3: continue
        q=[(cx+(288-5*abs(j))*math.cos(t+j*.075),cy+(288-5*abs(j))*math.sin(t+j*.075)) for j in range(-4,5)]; T=Tubo([(*p,r) for p,r in zip(q,(3,5,8,12,15,12,8,5,3))]); g=T.silueta(); L+=sombra(g,3,6,4,op=.4); L+=pintar(Campo(g,14),rampa(['#4a0f1c','#8f1f2e','#c4444a','#eb8a80']),170,1.5,5,20,brillos=16); L+=pintar(Campo(girar(disco(*q[4],9,5),math.degrees(t)+90),5),rampa(['#2f0c20','#5a2444']),16,1.2,3,5)
    # luz con leche
    L+=pintar(Campo(disco(cx,cy,196),90),rampa(['#d2b27e','#efd9ac','#fcf0d6','#fffcf4']),1500,2.2,10,30,lambda p,v,q:.3+.65*v)
    # lactocitos
    n=22
    for k in range(n):
        t=(k+.5)*2*math.pi/n; dt=math.pi/n*.95; P=lambda r,a:(cx+r*math.cos(a),cy+r*math.sin(a))
        g=forma([P(266,t-dt),P(270,t),P(266,t+dt),P(225,t+dt*1.0),P(184,t+dt*.96),P(172,t),P(184,t-dt*.96),P(225,t-dt*1.0)],5); L+=pintar(Campo(g,26),rampa(ROS),190,1.6,6,18,brillos=8); L+=pintar(Campo(disco(*P(243,t),14),13),rampa(['#4a1a3a','#7a3a5e','#a86a8a','#d0a0b8']),40,1.3,4,8)
        for j in range(3): L+=pintar(Campo(disco(*P(R.uniform(188,218),t+R.uniform(-.07,.07)),R.uniform(5,8)),6),rampa(['#d2b27e','#fcf0d6','#fffcf4']),14,1.2,3,5)
    for _ in range(46): a=R.uniform(0,6.28);r=R.uniform(0,152); L+=pintar(Campo(disco(cx+r*math.cos(a),cy+r*math.sin(a),R.uniform(5,14)),10),rampa(['#d8b678','#f7e2b2','#fffaf0']),20,1.3,4,7)
    # capilares
    vaso(L,[(330,40),(300,130),(262,220),(236,330),(220,450),(236,570),(290,680),(380,760),(480,790)],15,ART); vaso(L,[(300,30),(268,130),(232,220),(204,330),(190,460),(208,590),(268,706),(366,790),(480,822)],14,VEN)
    L.guardar('alveolo',recorte=(30,40,1050,880))
def niveles():
    semilla(52); L=Lienzo(900,1500)
    # hipotálamo e hipófisis
    CER=['#7a4a48','#b07c74','#d6a89a','#efd0c2','#fff0e6']
    ce=forma([(150,40),(750,40),(740,120),(640,150),(560,128),(450,150),(340,128),(250,152),(160,120)],10); L+=fundir(fundir(pintar(Campo(ce,40,rugoso=.12,grano=14),rampa(CER),1300,3,11,34,lambda p,v,q:.2+.68*v),(560,90),(745,90)),(330,90),(155,90))
    hi=forma([(330,130),(440,104),(560,118),(590,170),(540,226),(470,262),(400,236),(340,190)],10); pin(L,hi,40,EMB,900,2,8,26,som=8,brillos=50)
    tubo(L,[(465,240,28),(470,290,19),(474,350,22)],EMB,300)
    po=forma([(488,340),(536,336),(566,372),(562,430),(520,462),(486,440)],10); an=forma([(362,366),(402,336),(462,334),(494,366),(498,430),(470,482),(410,484),(368,444)],10)
    pin(L,po,38,['#8a6a5a','#bfa08c','#e2cbb8','#f8ece0'],500,1.8,7,18,som=6,brillos=20); pin(L,an,42,['#7a2434','#b8505c','#e08a88','#f7c4b8','#ffeae2'],800,1.8,8,20,som=7,brillos=50)
    # ovario entero
    ov=forma([(286,790),(310,716),(390,676),(500,680),(590,722),(618,800),(580,880),(480,914),(370,900),(304,856)],12); pin(L,ov,76,OVA,1500,2,9,26,som=13,brillos=110)
    for x,y,r in((374,740,20),(540,770,24),(350,830,17),(500,868,18)): L+=recortar(ov,sombra(disco(x,y,r),4,6,4,op=.25)+pintar(Campo(disco(x,y,r),r*.9),rampa(OVA),90,1.4,5,12,brillos=10))
    fol(L,452,788,50)
    # útero y trompas
    for s in(-1,1): 
        X=lambda x,y,*r:(450+s*x,y,*r); tubo(L,[X(80,1170,13),X(130,1150,12),X(180,1152,16),X(222,1180,22),X(236,1218,20)],TRO,260)
        for k in range(5): a=math.radians(90+(k-2)*24); L+=pintar(Campo(Tubo([X(234,1222,8),X(234+38*math.cos(a)*1,1222+40*math.sin(a),5)]).silueta(),7),rampa(END),40,1.4,4,12)
    U=simetrica([(0,1112),(70,1120),(106,1160),(104,1216),(76,1290),(50,1350),(52,1410),(44,1440),(0,1444)],450); L+=sombra(U,12,18,12,op=.36); L+=pintar(Campo(U,17),rampa(MUS),1300,2,9,30,lambda p,v,q:v if q<15 else .5+.2*v)
    E=simetrica([(0,1156),(66,1152),(74,1172),(46,1246),(22,1318),(16,1420),(0,1424)],450); K=simetrica([(0,1176),(52,1168),(30,1240),(10,1316),(7,1424),(0,1426)],450); L+=pintar(Campo(E,9),rampa(END),420,1.5,5,14,ang=math.pi/2); L+=pintar(Campo(K,9),rampa(CAV),260,1.5,5,18,lambda p,v,q:.12+.5*v)
    L.guardar('niveles',recorte=(130,40,640,1420))
def celulas():
    semilla(53); L=Lienzo(1200,820)
    TEC=['#8a4d2a','#c4824c','#e9b67c','#fbdcae','#fff4e0']; GRN=['#2f6070','#5f98a4','#9ec8cb','#d3ebe8','#f4fdfb']
    # fondo: franja de la pared del folículo
    L+=pintar(Campo(forma([(40,60),(560,50),(560,780),(40,770)],4),60),rampa(['#b98a6c','#e0b894','#f3dcc0','#fdf0de']),1500,3,12,40,lambda p,v,q:.4+.4*v,ang=math.pi/2)
    L+=pintar(Campo(forma([(610,50),(1160,60),(1160,770),(610,780)],4),60),rampa(['#7fa8ac','#b4d2d2','#dcecea','#f4fbfa']),1500,3,12,40,lambda p,v,q:.4+.4*v,ang=math.pi/2)
    for x,y,a in((110,130,80),(110,420,95),(120,690,84),(300,720,70),(470,720,96),(300,96,100),(480,100,82)): g=girar(disco(x,y,86,34),a if x<140 else 8); L+=f'<g opacity=".55">{pintar(Campo(g,30),rampa(TEC),260,2,8,26)}{pintar(Campo(disco(x,y,17,12),12),rampa(["#6b2f2a","#a05a4a"]),24,1.3,4,8)}</g>'
    for x,y in((690,110),(810,100),(930,110),(1050,100),(1120,210),(1120,340),(1120,470),(1120,600),(1050,710),(930,720),(810,716),(690,710)): L+=f'<g opacity=".55">{pintar(Campo(disco(x,y,58,54),48),rampa(GRN),260,2,8,22)}{pintar(Campo(disco(x,y,18),15),rampa(["#1f3f50","#3f7080"]),24,1.3,4,8)}</g>'
    # membrana basal
    tubo(L,[(586,40,13),(578,240,13),(592,430,13),(580,620,13),(588,790,13)],['#7a4c42','#b98c7a','#dfc0ab','#f3e2d0'],700)
    a=forma([(180,240),(350,186),(520,230),(548,400),(520,590),(350,640),(186,588),(150,410)],14); b=forma([(640,240),(800,186),(980,220),(1046,400),(990,590),(810,640),(646,588),(622,410)],14)
    for g,c,n in((a,TEC,(452,560)),(b,GRN,(910,560))): pin(L,g,52,c,2300,2.4,11,34,lambda p,v,q:.34+.6*v,som=14,brillos=90); pin(L,disco(*n,40,35),32,['#5a2430','#8f4a5a','#c08090','#e8bcc0'],240,1.6,6,16,som=4,brillos=20)
    # receptores
    for x in(350,820):
        for s in(-1,1): tubo(L,[(x+s*7,222,7),(x+s*7,176,7),(x+s*24,150,7)],['#381932','#6b3f63','#a887a0','#e0cbd8'],90,brillos=6)
        pin(L,disco(x,126,25),23,LUT,190,1.6,6,14,som=4,brillos=24)
    L.guardar('celulas',recorte=(40,60,1120,710))
def externos():
    semilla(54); L=Lienzo(1300,760); TU=LUT; PL=['#8a2f45','#c25d72','#e797a0','#f9c9c6','#ffe9e4']; HI=['#2f5f66','#5b969a','#98c5c4','#d0e8e4','#f2fcf8']; SE=['#4a2a55','#7f5a8c','#b494bc','#dccbe0','#f7f0f8']
    for i,cx in enumerate((330,970)):
        g=simetrica([(0,40),(190,60),(270,200),(280,400),(230,600),(110,710),(0,724)],cx); L+=sombra(g,14,22,14,op=.3); L+=pintar(Campo(g,120),rampa(PIEL),1800,3,13,40,lambda p,v,q:.3+.5*v)
        if i==0:
            for s in(-1,1):
                X=lambda x,y,*r:(cx+s*x,y,*r)
                tubo(L,[X(120,220,34),X(172,320,52),X(176,440,54),X(130,560,40),X(80,610,24)],HI,900)
                tubo(L,[X(28,236,22),X(58,320,27),X(62,430,28),X(38,530,24),X(12,570,16)],PL,700)
            pin(L,simetrica([(0,300),(24,320),(34,400),(24,500),(0,534)],cx),20,SE,420,1.6,6,20,lambda p,v,q:.12+.7*v)
            L+=trazo([(cx,320),(cx+1,420),(cx,516)],6,'#3a1f45',.7,'doble')
            pin(L,simetrica([(0,104),(48,116),(72,170),(66,236),(36,276),(0,284)],cx),58,TU,700,1.8,8,22,som=8,brillos=50)
        else:
            for s in(-1,1):
                X=lambda x,y,*r:(cx+s*x,y,*r)
                tubo(L,[X(44,176,28),X(120,250,46),X(168,360,56),X(162,470,52),X(100,580,36),X(44,626,18)],HI,900)
                tubo(L,[X(20,236,13),X(60,290,21),X(88,380,25),X(80,480,23),X(40,560,16),X(14,580,9)],PL,600)
            pin(L,simetrica([(0,276),(26,296),(52,370),(50,470),(24,540),(0,556)],cx),26,SE,600,1.6,7,20,lambda p,v,q:.3+.6*v,brillos=30)
            L+=pintar(Campo(disco(cx,352,8,11),8),rampa(CAV),50,1.3,4,9,lambda p,v,q:.05+.3*v); L+=pintar(Campo(disco(cx,454,21,36),18),rampa(CAV),180,1.5,6,16,lambda p,v,q:.05+.34*v)
            pin(L,simetrica([(0,196),(22,202),(32,232),(26,264),(0,276)],cx),26,TU,240,1.6,6,16,som=6,brillos=24)
    L.guardar('externos',recorte=(30,30,1240,720))
def implantacion():
    semilla(55); L=Lienzo(1200,940)
    en=forma([(40,270),(200,246),(330,262),(400,300),(640,316),(840,290),(920,254),(1060,250),(1160,266),(1160,920),(40,920)],10); c=pintar(Campo(en,34),rampa(END),3600,3,12,34,lambda p,v,q:.34+.5*v); L+=fundir(c,(600,800),(600,915))
    for x,a in((130,14),(1070,14),(220,-10),(985,-12)): 
        T=Tubo([(x+a*(-1)**k*.7,264+k*46,15) for k in range(12)]); L+=fundir(pintar(Campo(T.silueta(),14),rampa(CAV),500,1.6,6,18,lambda p,v,q:.18+.5*v)+trazo(T.linea(1,T.N-3,-.7,50),3,'#ffeae2',.6,'pluma'),(600,700),(600,860))
    # decidua: células grandes alrededor
    for _ in range(150):
        a=R.uniform(.1,3.04); r=R.uniform(300,370); x,y=600+r*1.06*math.cos(a),440+r*.98*math.sin(a)
        if en.buffer(-20).contains(Point(x,y)) and y<850: cel(L,x,y,R.uniform(14,19),['#c97a7a','#eaa9a0','#fbd6c8','#fff2ea'],60,'#a04a58',3)
    for p in([(300,900),(330,800),(300,700),(350,630)],[(900,900),(860,800),(900,700),(850,640)],[(600,920),(620,850),(590,790),(600,740)]): L+=fundir(vasoS(p,13,ART),(600,820),(600,910))
    # sincitio: masa irregular con muchos núcleos
    S=[]
    for k in range(34):
        t=k*2*math.pi/34; dn=max(0,math.sin(t)); r=246+(46*dn+8)*math.sin(k*2.6)*(.5+.5*dn)+34*dn; S.append((600+r*1.04*math.cos(t),440+r*math.sin(t)))
    g=forma(S,6); pin(L,g,44,['#5c1f4a','#96487a','#cc86ac','#f0bfd2','#fde8ee'],2600,2.2,10,28,som=8,brillos=60)
    for _ in range(90):
        a=R.uniform(0,6.28); x,y=600+R.uniform(238,300)*math.cos(a),440+R.uniform(232,300)*math.sin(a)
        if g.buffer(-16).contains(Point(x,y)): L+=pintar(Campo(disco(x,y,R.uniform(8,11)),8),rampa(['#3a0f30','#6b2f5a','#a06a90']),20,1.3,3.5,6)
    for _ in range(13):
        a=R.uniform(.35,2.8); x,y=600+R.uniform(250,290)*math.cos(a),440+R.uniform(250,290)*math.sin(a)
        if g.buffer(-20).contains(Point(x,y)): L+=pintar(Campo(girar(disco(x,y,18,11),math.degrees(a)+90),9),rampa(['#5c0f14','#a92c2b','#d5574a']),40,1.4,5,9)
    # citotrofoblasto: una fila
    L+=pintar(Campo(disco(600,440,226),30),rampa(['#7a5a2c','#c9a05a','#edd096']),700,2,8,20)
    for k in range(32): t=k*2*math.pi/32; cel(L,600+206*math.cos(t),440+206*math.sin(t),21,LUT,90,'#8a4d14',5)
    L+=pintar(Campo(disco(600,440,184),90),rampa(LIQ),1300,2.2,10,30,brillos=80)
    # disco de dos capas, amnios y saco vitelino
    am=forma([(478,470),(500,540),(600,580),(700,540),(722,470),(600,462)],10); pin(L,am,20,['#5a7f9a','#9cc2d2','#dcf0f2','#ffffff'],500,1.8,8,22,som=3,brillos=40)
    ys=forma([(476,440),(490,350),(560,300),(640,300),(710,350),(724,440),(600,448)],10); pin(L,ys,20,['#a8803a','#dcb868','#f6e2a8','#fffbe6'],700,1.8,8,22,som=3,brillos=40)
    for k in range(11): x=488+k*22.4; cel(L,x,470,14,['#1f5f7a','#4f9ab4','#9cd0dc','#e2f6f8'],60,'#123a4e',4); cel(L,x,444,11,['#a04a2a','#d98a50','#f7c890','#fff0d4'],46,'#7a3018',3)
    L.guardar('implantacion',recorte=(50,140,1100,770))
def membranas():
    semilla(56); L=Lienzo(1100,1040); cx,cy=560,540
    # decidua y útero alrededor
    U=forma([(cx+a,cy+b) for a,b in((-480,-60),(-420,-330),(-200,-480),(60,-500),(300,-430),(460,-220),(480,60),(390,310),(180,460),(-60,480),(-300,400),(-440,200))],14); L+=sombra(U,14,22,14,op=.34); L+=pintar(Campo(U,34),rampa(MUS),2400,2.6,12,40)
    dc=U.buffer(-44); L+=pintar(Campo(dc,20),rampa(END),1700,2.2,9,24,lambda p,v,q:.3+.6*v)
    # placenta arriba
    P=forma([(cx-300,cy-250),(cx-190,cy-390),(cx,cy-440),(cx+190,cy-390),(cx+290,cy-250),(cx+150,cy-266),(cx,cy-290),(cx-160,cy-270)],12); pin(L,P,36,['#4a0f1c','#8f2f3a','#c05a5a','#e89a8c'],1500,2.2,10,26,som=5,brillos=50)
    co=dc.buffer(-26).difference(P.buffer(6)).buffer(-8).buffer(8); co=max(getattr(co,'geoms',[co]),key=lambda q:q.area)
    L+=pintar(Campo(co,14),rampa(['#8a5a2c','#cf9a50','#f0cb88','#fff0cc']),1200,2,8,26)          # corion
    ce=co.buffer(-15); L+=pintar(Campo(ce,40),rampa(['#b08a80','#dcbcb0','#f3ddd2','#fff6f0']),1500,2.4,10,30,lambda p,v,q:.4+.45*v)   # cavidad coriónica
    A=forma([(cx+a,cy+b) for a,b in((-300,40),(-270,-120),(-140,-212),(20,-226),(190,-196),(300,-80),(316,90),(240,240),(90,322),(-90,314),(-230,214))],14)
    L+=sombra(A,6,10,7,op=.3); L+=pintar(Campo(A,14),rampa(['#3f7088','#7fb0c0','#c4e2e6','#ffffff']),1100,2,8,28,brillos=60); L+=pintar(Campo(A.buffer(-12),120),rampa(['#8fbccc','#bcdde4','#dff2f2','#f8ffff']),2000,2.6,11,36,lambda p,v,q:.3+.6*v,brillos=60)
    # cordón y saco vitelino
    c=[(cx+40,cy-262,24),(cx+80,cy-180,23),(cx+36,cy-110,22),(cx+56,cy-40,22),(cx+14,cy+38,24)]; T=tubo(L,c,['#8a7a86','#c4b4bc','#ecdfe0','#fffaf6'],600)
    for f,k in((0,VEN),(2.1,VEN),(4.2,'#c2332f')): L+=trazo([T.en(i,.6*math.sin(i*.2+f)) for i in range(2,T.N-2)],6,k,.9,'pluma',.04)
    ys=disco(cx+226,cy-226,36,30); L+=trazo(curva([(cx+196,cy-232),(cx+120,cy-244),(cx+58,cy-236)],8),9,'#cf9a50',.95,'pluma',.05); pin(L,ys,28,LUT,300,1.8,7,18,som=5,brillos=30)
    # embrión de unas ocho semanas, muy simple
    B=Tubo([(cx-128,cy-6,72),(cx-104,cy+66,62),(cx-46,cy+124,66),(cx+30,cy+132,58),(cx+82,cy+92,40),(cx+92,cy+46,20)]); ca=disco(cx-116,cy-26,88,80,-20); g=unir([B.silueta(),ca]).buffer(14).buffer(-14); pin(L,g,70,['#9c5a44','#cf8f70','#efbd9c','#fbe0c8','#fff4e8'],2000,2.2,10,28,som=14,brillos=90)
    for e in([(cx-40,cy+70,21),(cx+4,cy+52,18),(cx+26,cy+22,13)],[(cx+44,cy+112,21),(cx+86,cy+118,18),(cx+116,cy+92,13)]): tubo(L,e,['#9c5a44','#cf8f70','#efbd9c','#fbe0c8'],200)
    pin(L,disco(cx-70,cy-34,10),8,['#1f1a30','#3f3a55','#8a86a0'],50,1.3,4,8,brillos=6)
    L.guardar('membranas',recorte=(60,30,1000,1000))
if __name__=='__main__':
    for f in sys.argv[1:]: globals()[f]()
