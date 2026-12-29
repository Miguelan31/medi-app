from base import *
import sys
PIE=['#8a5040','#bd7d64','#dca789','#efc9ae','#fbe6d4']; GRA=['#a8702c','#d79a45','#eebf6c','#f9dc9b','#fff3cf']; HUE=['#7d6a58','#b8a48c','#ddcdb4','#f3e9d6','#fffaf0']; ESP=['#7a3a30','#b06a55','#d9a088','#efcdb8']
VEJ=['#6b4a22','#b08440','#dcb871','#f3dda6','#fff5d8']; REC=['#5a2a24','#8f4a3c','#bd7560','#dfa58e','#f4d3c0']; GUA=['#3f6f86','#6fa3b8','#a5cddb','#d6ecf2','#f7fdff']; MET=['#3a4048','#737d88','#a9b3bc','#dde3e8','#ffffff']
def intest(L,ej,r=27):
    T=Tubo([(*p,r) for p in ej]); g=T.silueta(); L+=sombra(g,6,10,6,op=.3); L+=pintar(Campo(g,r),rampa(['#7a3f38','#b9766a','#dba497','#f2cdc0','#fff0e6']),420,2,7,22,brillos=60)
def perfil(L,modo='normal'):
    bi=modo=='bimanual'
    cuer=forma([(150,20),(118,150),((200,290) if bi else (104,290)),((132,420) if bi else (120,420)),(158,520),(214,610),(282,690),(346,752),(420,776),(520,782),(566,772),(622,800),(740,872),(900,890),(1030,800),(1096,640),(1120,430),(1108,200),(1080,20)],12)
    L+=pintar(Campo(cuer,26),rampa(PIE),1500,2,10,40)
    G=cuer.buffer(-17); L+=pintar(Campo(G,30,rugoso=.35,grano=14),rampa(GRA),1700,3,12,24,lambda p,v,q:.2+.62*v)
    # pared abdominal muscular y cavidad
    cav=forma([(214,20),((206,150) if bi else (196,150)),((284,292) if bi else (188,290)),((226,392) if bi else (206,390)),(262,440),(300,560),(330,640),(390,700),(520,716),(640,700),(760,640),(850,600),(900,500),(930,330),(900,180),(880,20)],12)
    L+=pintar(Campo(cav.buffer(16).intersection(G),14),rampa(MUS),900,2,8,40); L+=pintar(Campo(cav,40),rampa(['#5f2430','#8d4048','#b96a68','#d99a92']),1100,3,13,46,lambda p,v,q:.22+.45*v)
    # sacro
    S=Tubo([(975,40,72),(1000,170,72),(1010,300,64),(985,430,52),(925,540,38),(850,610,22)]); g=S.silueta((0,1)); L+=sombra(g,-8,16,14,op=.3); L+=pintar(Campo(g,26),rampa(HUE),1000,2,9,26); L+=pintar(Campo(g.buffer(-13),16),rampa(ESP),900,1.6,6,14)
    for i in np.linspace(S.N*.08,S.N*.86,6): L+=trazo(S.linea(i,i+.01,0,2)+[], 1,'#fff') if 0 else trazo([S.en(i,-.96),S.en(i+1.5,0),S.en(i,.96)],9,'#f3e9d6',1,'pluma',.1)
    # pubis
    pu=girar(disco(236,520,38,76),28); L+=sombra(pu,8,12,6,op=.3); L+=pintar(Campo(pu,18),rampa(HUE),420,2,7,20); L+=pintar(Campo(pu.buffer(-12),14),rampa(ESP),300,1.6,5,12)
    # recto
    dx=22 if modo=='especulo' else 0
    R0=Tubo([(850,120,46),(858,240,48),(820,360,50),(768,470,54),(724+dx,580,50),(672+dx,672,42),(610+dx*.5,738,28),(578,776,17)]); g=R0.silueta((0,1)); L+=sombra(g,-10,14,14,op=.35); L+=pintar(Campo(g,34),rampa(REC),1200,2,9,30,brillos=60)
    a=[R0.en(i,.5) for i in range(0,R0.N-3)];b=[R0.en(i,-.5) for i in range(0,R0.N-3)]; lu=Polygon([*a,*b[::-1]]).buffer(0); L+=pintar(Campo(lu,16),rampa(CAV),520,2,7,24,lambda p,v,q:.1+.5*v)
    for i in range(10,R0.N-14,15): L+=trazo([R0.en(i,.5),R0.en(i+4,.1),R0.en(i,-.3)],9,'#c98274',.8,'punta')
    # intestino
    for x,y,r in((262,196,0),(352,186,1),(446,190,0),(538,184,1),(632,196,0),(722,188,1),(300,236 if not bi else 214,1),(690,250,0),(610,240,1),(776,240,1)):
        q=[(x-52,y+18),(x-30,y-14),(x,y-(20 if r else 8)),(x+30,y-10),(x+50,y+20)]; intest(L,q,30)
    # vejiga y uretra
    U=Tubo([(386,566,17),(364,656,15),(344,748,13)]); L+=pintar(Campo(U.silueta(),13),rampa(VEJ),300,1.6,6,24)
    ve=forma([(288,496),(322,446),(392,432),(456,456),(478,512),(444,566),(392,584),(326,562)],12); L+=sombra(ve,10,16,14,op=.35); L+=pintar(Campo(ve,24),rampa(VEJ),800,2,9,28,brillos=60); L+=pintar(Campo(ve.buffer(-19),24),rampa(['#6b4210','#a8742a','#d6a955','#efd08a']),420,2,7,20,lambda p,v,q:.18+.5*v)
    L+=trazo(U.linea(0,U.N-2,0,9),5,'#6b4210',.8,'pluma',.05)
    # vagina
    ab=1.9 if modo=='especulo' else 1.35 if modo=='bimanual' else 1
    V=Tubo([(640,560,46),(590,622,40*ab if ab>1 else 34),(520,696,30*ab),(456,748,25*ab),(414,782,21*ab)]); g=V.silueta((1,0)); L+=sombra(g,8,12,6,op=.35); L+=pintar(Campo(g,14),rampa(TRO),800,2,8,30)
    k=.62 if ab>1 else .3
    a=[V.en(i,k) for i in range(4,V.N)];b=[V.en(i,-k) for i in range(4,V.N)]; lu=Polygon([*a,*b[::-1]]).buffer(3); L+=pintar(Campo(lu,10),rampa(CAV),420,1.6,6,20,lambda p,v,q:.15+.45*v)
    for i in range(20,V.N-6,7):
        for s in(1,-1): L+=trazo([V.en(i,s*.95),V.en(i+2,s*(k+.12))],5,'#c25d6c',.75,'punta')
    pv=curva([(206,372),(248,408),(300,432),(360,420),(420,424),(470,452),(508,486)],8); L+=trazo(pv+[1,3],8,'#4a1520',.35,'pluma',.04); L+=trazo(pv,6,'#fff0e6',.95,'pluma',.05)
    # útero en anteversión
    T=Tubo([(604,618,40),(600,560,46),(584,484,46),(546,404,56),(480,336,76),(406,304,76)]); g=T.silueta(); L+=sombra(g,14,22,14,op=.42)
    L+=pintar(Campo(g,20),rampa(MUS),1900,2,10,36,lambda p,v,q:v if q<17 else .48+.22*v+.06*math.sin(p[0]*.12+p[1]*.07),brillos=50)
    F=Campo(g,40)
    for _ in range(210):
        p=F.azar()
        if F.en(F.dist,p)>18: L+=trazo(_seguir(F,p,R.uniform(24,50),0,F.flujo),R.uniform(1,2),'#84292d' if R.uniform()<.5 else '#fbdccb',.4,'doble')
    E=Tubo([(604,640,9),(600,565,10),(586,494,12),(548,420,17),(488,356,27),(428,322,24)]); L+=pintar(Campo(E.silueta(),12),rampa(END),420,1.6,5,14,ang=math.pi/2)
    K=Tubo([(604,652,4),(600,565,3.5),(586,494,4),(550,422,6),(492,360,9),(436,327,7)]); L+=pintar(Campo(K.silueta(),6),rampa(CAV),200,1.4,4,18,lambda p,v,q:.12+.4*v)
    # peritoneo
    per=[(508,486),(488,462),(446,414),(396,384),(344,352),(322,304),(342,252),(396,222),(474,244),(548,302),(602,384),(634,470),(660,530),(682,540),(706,500),(742,420),(790,330),(806,220),(800,130)]
    q=curva(per,8); L+=trazo(q+[1,3],8,'#4a1520',.35,'pluma',.04); L+=trazo(q,6,'#fff0e6',.95,'pluma',.05)
    return V
def especulo(L):
    ant=Tubo([(552,612,6),(512,654,9),(452,704,10),(400,748,11),(372,784,11),(350,850,12)]); pos=Tubo([(664,636,6),(612,696,9),(546,752,10),(484,794,11),(444,828,12),(404,888,12)])
    for T in(pos,ant): g=T.silueta(); L+=sombra(g,8,12,6,op=.45); L+=pintar(Campo(g,11),rampa(MET),420,1.6,6,34,brillos=120,color_brillo='#ffffff')
    c=disco(412,798,17); L+=sombra(c,5,8,6,op=.4); L+=pintar(Campo(c,14),rampa(MET),160,1.4,5,12,brillos=40,color_brillo='#ffffff')
def dedo(L,ej,ramp=GUA,punta=(0,1)):
    T=Tubo(ej); g=T.silueta(punta); L+=sombra(g,8,14,6,op=.4); L+=pintar(Campo(g,max(p[2] for p in ej)),rampa(ramp),520,2,8,32,brillos=70,color_brillo='#ffffff'); return T
def bimanual(L):
    dedo(L,[(420,930,34),(486,824,26),(556,744,21),(600,690,18)])
    T=dedo(L,[(344,900,46),(430,806,33),(504,730,24),(560,680,21),(588,660,19)])
    for i in(38,62): L+=trazo([T.en(i,-.8),T.en(i+3,0),T.en(i,.8)],3,'#3f6f86',.45,'doble')
    for x,y,k in((196,338,2),(204,298,1),(196,256,0)): dedo(L,[(-20,120+k*62,36),(60,162+k*56,31),(126,212+k*48,25),(x-10,y,20)])
if __name__=='__main__':
    for n,sem in(('perfil',11),('especulo',12),('bimanual',13)):
        semilla(sem); L=Lienzo(1200,940); perfil(L,n)
        if n=='especulo': especulo(L)
        if n=='bimanual': bimanual(L)
        L.guardar(n,recorte=(20,196,1100,716))
