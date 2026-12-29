from base import *
import sys
PIE=['#8a5040','#bd7d64','#dca789','#efc9ae','#fbe6d4']; ARE=['#5e2a26','#8f4b41','#b8705f','#d79a85','#efc4b0']; HUE=['#7d6a58','#b8a48c','#ddcdb4','#f3e9d6','#fffaf0']
NOD=['#2f5a3a','#5f8f5c','#9cc188','#d3e6b8','#f4fbe2']; WOL=['#1f4f5a','#3f8590','#7dbcc0','#bfe3df','#f0fbf8']; SEN=['#6b4a22','#b08440','#dcb871','#f3dda6','#fff5d8']
def seno(L,cx,cy,r,cola=0):
    P=[(cx+r*1.0*math.cos(t),cy+r*(1.0 if math.sin(t)<0 else 1.06)*math.sin(t)) for t in np.linspace(0,2*math.pi,16,endpoint=False)]
    g=forma(P,8)
    if cola: g=unir([g,forma([(cx-r*.55,cy-r*.72),(cx-r*1.0,cy-r*1.12),(cx-r*1.32,cy-r*1.36),(cx-r*1.42,cy-r*1.2),(cx-r*1.12,cy-r*.78),(cx-r*.86,cy-r*.3)],8)]).buffer(14).buffer(-14)
    L+=sombra(g,r*.07,r*.12,14,op=.3); L+=pintar(Campo(g,r*.85),rampa(PIE),int(r*7),2,10,34,suave(.3,.66),op=.85,jit=2)
    a=disco(cx,cy+r*.04,r*.23); L+=pintar(Campo(a,r*.2),rampa(ARE),int(r*1.6),1.5,5,12,suave(.34,.4),jit=3)
    for k in range(11): t=k*.57; L+=pintar(Campo(disco(cx+r*.17*math.cos(t),cy+r*.04+r*.17*math.sin(t),r*.016),3),rampa(ARE),10,1,2,3)
    p=disco(cx,cy+r*.03,r*.085); L+=sombra(p,3,5,3,op=.35); L+=pintar(Campo(p,r*.08),rampa(ARE),int(r*.7),1.3,4,8,brillos=8); return g
def cuadrantes():
    semilla(21); L=Lienzo(1150,860); cx,cy,r=520,470,250
    t=forma([(150,60),(330,40),(560,70),(800,60),(960,60),(980,300),(970,560),(960,800),(700,830),(420,835),(270,800),(240,600),(190,420),(120,250)],10)
    c=pintar(Campo(t,60),rampa(PIE),1500,3,12,46,lambda p,v,q:.42+.34*v,op=.85,jit=2); i=_id('m'); L+=f'<mask id="{i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="900"><path d="{dg(t.buffer(-52))}" fill="#fff" filter="url(#b26)"/></mask><g mask="url(#{i})" opacity=".62">{c}</g>'
    # esternón y cartílagos
    for y in(170,300,430,560): 
        for s in(1,): T=Tubo([(870,y,17),(800,y+10,16),(742,y+34,15)]); L+=fundir(sombra(T.silueta(),5,8,6,op=.3)+pintar(Campo(T.silueta(),16),rampa(HUE),200,1.8,6,24),(800,y),(738,y+34))
    es=forma([(842,96),(886,84),(934,96),(940,170),(918,230),(926,420),(928,620),(908,700),(888,752),(868,700),(850,620),(852,420),(860,230),(838,170)],9); L+=sombra(es,8,14,14,op=.34); L+=pintar(Campo(es,26),rampa(HUE),900,2,8,28)
    seno(L,cx,cy,r,1)
    # división en cuadrantes
    for a in([(cx,cy-r+8),(cx+2,cy-r*.6),(cx,cy-r*.27)],[(cx,cy+r*.33),(cx-2,cy+r*.7),(cx,cy+r+8)],[(cx-r+6,cy+8),(cx-r*.6,cy+10),(cx-r*.27,cy+9)],[(cx+r*.27,cy+9),(cx+r*.6,cy+10),(cx+r-6,cy+8)]): L+=trazo(a,4.5,'#5e2a26',.75,'pluma',.05)
    # vasos linfáticos y ganglios
    def linf(q,w=5): 
        global _; c=curva(q,10); return trazo(c+[1.5,3],w*1.2,'#1c3322',.35,'pluma',.05)+trazo(c,w,'#5f8f5c',.95,'pluma',.05)+trazo(c-[1,1.4],w*.35,'#e8f5d4',.7,'doble')
    for q in([(cx-20,cy-40),(cx-90,cy-120),(cx-190,cy-190),(cx-300,cy-300)],[(cx-50,cy+20),(cx-160,cy-40),(cx-250,cy-170),(cx-330,cy-285)],[(cx+40,cy-90),(cx-70,cy-190),(cx-200,cy-260),(cx-306,cy-330)],[(cx-60,cy+110),(cx-190,cy+20),(cx-262,cy-130),(cx-345,cy-262)]): L+=linf(q)
    for q in([(cx+50,cy-30),(cx+140,cy-80),(cx+230,cy-90),(810,360)],[(cx+50,cy+60),(cx+150,cy+40),(cx+230,cy+10),(812,486)],[(cx+70,cy-120),(cx+170,cy-190),(812,236)]): L+=linf(q,3.8)
    for x,y,a in((196,150,28),(240,182,30),(172,204,26),(218,232,27),(166,262,21),(254,130,21),(130,150,20)): 
        g=girar(disco(x,y,a,a*.72),R.uniform(-40,40)); L+=sombra(g,5,9,6,op=.4); L+=pintar(Campo(g,a*.7),rampa(NOD),130,1.6,5,13,brillos=22)
    for y in(236,360,486): g=girar(disco(816,y,19,14),70); L+=sombra(g,4,7,3,op=.4); L+=pintar(Campo(g,14),rampa(NOD),90,1.5,5,11,brillos=16)
    L.guardar('cuadrantes',recorte=(80,40,930,780))
def palpacion():
    semilla(22); L=Lienzo(1260,460)
    def flecha(q,w=7):
        q=np.array(q,float); f=q[-1]-q[-6]; f/=np.linalg.norm(f); n=np.array([-f[1],f[0]]); p=q[-1]+f*10
        return trazo(q+[2,3],w*1.3,'#3a0d12',.4,'pluma',.03)+trazo(q,w,'#fffaf2',1,'pluma',.03)+f'<path d="{d([p+f*13,p-f*13+n*14,p-f*6,p-f*13-n*14])}" fill="#fffaf2" stroke="#3a0d12" stroke-opacity=".35" stroke-width="2"/>'
    for k in range(3):
        cx,cy,r=210+k*420,230,178; seno(L,cx,cy,r)
        if k==0:
            P=[];xs=np.linspace(-.8,.8,7)
            for i,x in enumerate(xs): h=math.sqrt(1-x*x)*.86; P+=[(cx+x*r,cy+(-h if i%2==0 else h)*r),(cx+x*r,cy),(cx+x*r,cy+(h if i%2==0 else -h)*r)]
            L+=flecha(curva(P,8))
        if k==1: t=np.linspace(0,2*math.pi*3.6,150); L+=flecha(np.stack([cx+(.88-.68*t/t[-1])*r*np.cos(t-1.57),cy+(.88-.68*t/t[-1])*r*np.sin(t-1.57)],1))
        if k==2:
            for a in np.linspace(0,2*math.pi,8,endpoint=False): L+=flecha(curva([(cx+r*.88*math.cos(a),cy+r*.88*math.sin(a)),(cx+r*.6*math.cos(a),cy+r*.6*math.sin(a)),(cx+r*.36*math.cos(a),cy+r*.36*math.sin(a))],8),6)
    L.guardar('palpacion',recorte=(0,20,1260,430))
def tubo(L,ej,c,n=360,p=(1,1),brillos=40,op=.32): T=Tubo(ej);g=T.silueta(p);L+=sombra(g,6,10,6,op=op);L+=pintar(Campo(g,max(q[2] for q in ej)),rampa(c),n,1.7,6,24,brillos=brillos);return T
def resto(L,q,c): 
    q=curva(q,14)
    for i in range(0,len(q)-8,13): L+=trazo(q[i:i+8],7,c,.6,'pluma',.05)
def conductos():
    semilla(23); L=Lienzo(1500,800)
    def gon(cx,cy,test=0,r=44,indif=0):
        g=girar(disco(cx,cy,r*.74 if not test else r*.8,r*1.25),0); L.__iadd__(sombra(g,8,13,6,op=.34)); L.__iadd__(pintar(Campo(g,r*.8),rampa(OVA if not test else ['#6b4a40','#a5836f','#d6bda4','#f0e2cd','#fffaf0']),380,1.8,7,18,brillos=30))
        if test: L.__iadd__(pintar(Campo(g.buffer(-8),14),rampa(EMB),260,1.8,5,20,lambda p,v,q:.3+.45*v+.12*math.sin(p[1]*.5)))
        elif not indif:
            for a,b in((-9,-26),(12,-14),(-12,4),(10,16),(-4,32)): L.__iadd__(pintar(Campo(disco(cx+a,cy+b,8),7),rampa(LIQ),24,1.2,3,7))
    # 1 etapa indiferente
    cx=250
    su=forma([(cx-74,600),(cx+74,600),(cx+92,650),(cx+60,720),(cx,744),(cx-60,720),(cx-92,650)],9); L+=sombra(su,10,16,14,op=.32); L+=pintar(Campo(su,40),rampa(SEN),800,2,9,26,brillos=50)
    for s in(-1,1):
        X=lambda x,y,r:(cx+s*x,y,r)
        for y in range(150,390,24): tubo(L,[X(134,y,6),X(112,y+5,5.5),X(92,y-3,5)],WOL,40,brillos=4,op=.2)
        gon(cx+s*66,260,indif=1)
        tubo(L,[X(140,110,11),X(142,240,12),X(138,380,12),X(108,490,12),X(84,560,12),X(66,628,11)],WOL,520)
        tubo(L,[X(184,90,18),X(180,190,13),X(176,300,13),X(150,410,13),X(92,500,14),X(30,556,15),X(18,622,14)],TRO,560)
    # 2 con ovarios
    cx=750
    U=simetrica([(0,300),(50,296),(94,318),(100,370),(74,450),(50,520),(54,560),(46,590),(0,594)],cx); V=simetrica([(0,560),(44,556),(58,590),(58,660),(0,664)],cx); 
    SU=simetrica([(0,650),(58,650),(62,700),(46,744),(0,756)],cx); L+=sombra(SU,8,13,6); L+=pintar(Campo(SU,24),rampa(SEN),340,2,7,22,brillos=26); L+=sombra(V,8,13,6); L+=pintar(Campo(V,20),rampa(TRO),420,2,8,26)
    for s in(-1,1):
        X=lambda x,y,*r:(cx+s*x,y,*r)
        resto(L,[X(128,330),X(124,430),X(104,540),X(84,650)],'#3f8590'); gon(cx+s*156,404)
        T=tubo(L,[X(84,330,12),X(140,280,12),X(196,280,16),X(228,328,22)],TRO,360,(1,0))
        for k,a in enumerate((-46,-16,14,44)): t=math.radians((78 if s>0 else 102)+a); p=np.array(X(228,326)); tubo(L,[(*p,9),(*(p+[34*math.cos(t),34*math.sin(t)]),6),(*(p+[54*math.cos(t),52*math.sin(t)]),3)],END,46,brillos=6,op=.2)
    L+=sombra(U,12,18,14,op=.36); L+=pintar(Campo(U,17),rampa(MUS),900,2,8,28,lambda p,v,q:v if q<15 else .5+.2*v); 
    E=simetrica([(0,336),(44,328),(64,342),(40,430),(16,520),(12,590),(0,592)],cx); K=simetrica([(0,350),(34,344),(50,350),(28,440),(6,520),(5,592),(0,593)],cx); L+=pintar(Campo(E,8),rampa(END),240,1.5,5,12,ang=math.pi/2); L+=pintar(Campo(K,8),rampa(CAV),200,1.5,5,18,lambda p,v,q:.12+.5*v)
    # 3 con testículos
    cx=1250
    SU=simetrica([(0,560),(50,556),(74,600),(60,650),(30,690),(24,752),(0,756)],cx); L+=sombra(SU,8,13,6); L+=pintar(Campo(SU,28),rampa(SEN),460,2,8,24,brillos=36)
    for s in(-1,1):
        X=lambda x,y,*r:(cx+s*x,y,*r)
        resto(L,[X(52,230),X(48,340),X(30,440),X(12,540)],'#c9645a'); gon(cx+s*132,330,1,54)
        P=[X(176+9*(-1)**i,262+i*13,8.5) for i in range(11)]; tubo(L,P,WOL,360,brillos=26)
        tubo(L,[X(176,398,9),X(196,360,9),X(210,250,9),X(180,176,9),X(120,190,9),X(98,320,9),X(96,440,9),X(74,530,9),X(36,600,9)],WOL,620)
        ves=[X(94,500,13),X(120,488,17),X(132,524,18),X(112,556,17),X(80,566,12)]; tubo(L,ves,WOL,240)
    L.guardar('conductos',recorte=(20,60,1460,720))
def mini(L,cx,cy,U,E,K,tr,e=1):
    M=lambda g:mover(escalar(g,e,e,origin=(0,0)),cx,cy)
    for t in tr: tubo(L,[(cx+e*x,cy+e*y,e*r) for x,y,r in t],TRO,150,brillos=12)
    g=M(U); L+=sombra(g,9,14,6,op=.36); L+=pintar(Campo(g,15),rampa(MUS),900,1.8,8,26,lambda p,v,q:v if q<13 else .5+.2*v+.05*math.sin(p[0]*.2+p[1]*.1))
    E=E.intersection(U);K=K.intersection(U)
    L+=pintar(Campo(M(E),7),rampa(END),260,1.5,5,11,ang=math.pi/2); L+=pintar(Campo(M(K),7),rampa(CAV),220,1.5,5,16,lambda p,v,q:.12+.5*v)
def malformaciones():
    semilla(24); L=Lienzo(1260,900)
    sim=lambda m:simetrica(m,0,8)
    U=sim([(0,-130),(58,-134),(106,-112),(116,-70),(88,10),(56,84),(58,120),(48,150),(0,154)]); E=sim([(0,-96),(50,-102),(80,-92),(52,-10),(20,80),(14,152),(0,153)]); K=sim([(0,-80),(40,-86),(64,-82),(38,-6),(8,80),(7,152),(0,153)])
    tL=[(-100,-96,11),(-140,-118,9),(-178,-104,12)]; tR=[(-x,y,r) for x,y,r in tL]
    def cuerno(s,dx=0,rot=0):
        u=[(0,150),(-26,120),(-34,60),(-44,-20),(-40,-90),(-10,-126),(26,-112),(38,-60),(32,20),(26,90),(24,140)]; e=[(-2,152),(-12,110),(-14,40),(-20,-30),(-14,-82),(2,-92),(12,-60),(10,20),(8,90),(6,152)]; k=[(0,152),(-5,100),(-6,30),(-10,-40),(-5,-72),(1,-76),(5,-50),(3,30),(2,100)]
        h=lambda p:mover(girar(escalar(forma(p,8),s,1,origin=(0,0)),rot,origin=(0,150)),dx,0); return h(u),h(e),h(k)
    pos=[(230,210),(640,210),(1040,210),(230,650),(640,650),(1040,650)]
    mini(L,*pos[0],U,E,K,[tL,tR])
    # agenesia: solo el lugar que ocuparía
    ex=mover(U,*pos[1]).exterior
    for t in np.arange(0,ex.length-20,38): L+=trazo([ex.interpolate(t+k).coords[0] for k in(0,7,14,21)],6,'#b07c84',.9,'pluma',.05)
    for s in(-1,1): tubo(L,[(640+s*(100+x),y,r) for x,y,r in((4,114,7),(40,96,8),(76,106,11))],TRO,110,brillos=8)
    a,b,c=cuerno(1,14,14); mini(L,*pos[2],a,b,c,[[(62,-94,10),(100,-112,9),(134,-96,12)]])
    for s in(-1,1): a,b,c=cuerno(s,s*50,s*9); mini(L,*pos[3],a,b,c,[[(s*96,-92,10),(s*134,-112,9),(s*168,-98,12)]])
    a1=cuerno(-1,-10,-24); a2=cuerno(1,10,24); base=sim([(0,30),(50,20),(56,84),(58,120),(48,150),(0,154)]); u=unir([a1[0],a2[0],base]).buffer(8).buffer(-8); e=unir([a1[1],a2[1],sim([(0,34),(40,44),(24,110),(16,150),(0,152)])]).buffer(4).buffer(-4); k=unir([a1[2],a2[2],sim([(0,58),(30,56),(12,104),(7,152),(0,153)])]).buffer(3).buffer(-3); mini(L,*pos[4],u,e,k,[[(-108,-60,10),(-140,-88,9),(-172,-78,12)],[(108,-60,10),(140,-88,9),(172,-78,12)]])
    sep=Polygon([(-15,-140),(15,-140),(11,20),(5,64),(-5,64),(-11,20)]); mini(L,*pos[5],U,E.difference(sep),K.difference(sep.buffer(8)),[tL,tR])
    L.guardar('malformaciones',recorte=(30,50,1200,780))
if __name__=='__main__':
    for f in sys.argv[1:] or('cuadrantes','palpacion','conductos','malformaciones'): globals()[f]()
