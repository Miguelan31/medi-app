"""Tiras de la tanda 2: cuadros de 540 en fila, para graficas.json. Uso: python3 lote6.py [tira ...]"""
from base import *
from shapely.geometry import LineString
from lote2 import mini
import sys
N=540
FETO=['#8a5040','#bd7d64','#dca789','#efc9ae','#fbe6d4']; PLA=['#3b0d1c','#7d2436','#b4505a','#d98a88','#f6c8bd']; AGUA=['#6f95a5','#a6c8d2','#d7eaec','#f6fcfb']
HUE=['#7d6a5e','#b9a793','#dfd0ba','#f3e9d8','#fffaf0']; ROJ=['#4a0c12','#8f1f24','#c43c3a','#e8786c','#ffc0b0']; AZU=['#1d2a4c','#34487a','#5f78ad','#9db0d4','#dbe4f4']; ORO=['#6b4208','#b97a1a','#e8b24c','#f7d78e','#fff5d6']
VID=['#4f7085','#8fb4bf','#cfe4e6','#f0faf8','#ffffff']; LILA=['#4a3a63','#7b679a','#ab98c6','#d7cbe6','#f6f0fb']; GEL=['#8fa0a6','#c3d0d0','#e6ecea','#fbfdfb']
def pz(L,g,c,D,n=None,w=9,l=22,br=0,som=(6,10,6,.32),mod=None,**k):
    if som: L.__iadd__(sombra(g,som[0],som[1],som[2],op=som[3]))
    L.__iadd__(pintar(Campo(g,D),rampa(c),n or int(120+g.area/70),1.5,w,l,brillos=br,mod=mod,**k))
def tb(L,q,c,br=20,**k): T=Tubo(q); pz(L,T.silueta(),c,max(p[2] for p in q),br=br,**k); return T
def feto(L,cx,cy,ang=0,e=1,espejo_=1):
    """Recogido y sin rasgos. Con ang=0 viene de cabeza, con la espalda a la izquierda."""
    f=lambda g: mover(girar(escalar(g,e*espejo_,e,origin=(0,0)),ang,origin=(0,0)),cx,cy)
    piel=lambda p,v,q:.24+.7*v
    pie2=Tubo([(18,-70,24),(74,-64,21),(60,-14,16),(84,4,12)]); tr=Tubo([(6,52,36),(-46,16,50),(-48,-48,54),(0,-90,42)]); cab=unir([disco(38,82,54,49,-18),disco(74,92,20,24)]).buffer(6).buffer(-6); pie=Tubo([(6,-88,28),(66,-90,24),(50,-32,18),(78,-16,13)]); br=Tubo([(-18,14,19),(26,6,16),(54,28,12)])
    for g,D in((pie2,20),(tr,46),(cab,46),(pie,22),(br,16)):
        g=f(g.silueta() if isinstance(g,Tubo) else g); pz(L,g,FETO,D*e,int(g.area/26),7,18,0,(4,8,6,.3),piel,op=.88,jit=2)
    o=f(disco(18,84,9,12)); pz(L,o,FETO,7,50,4,8,0,(1,2,2,.35))
def utero(L,cx,cy):
    ex=mover(simetrica([(0,-240),(120,-222),(206,-140),(228,-20),(196,96),(128,176),(84,216),(82,262),(0,268)],cx),0,cy); inn=mover(simetrica([(0,-196),(98,-180),(164,-112),(184,-16),(156,82),(92,150),(24,186),(12,214),(12,266),(0,268)],cx),0,cy)
    L+=sombra(ex,14,20,14,op=.34); L+=pintar(Campo(ex,18),rampa(MUS),1500,2,9,32,lambda p,v,q:v if q<15 else .48+.22*v); L+=pintar(Campo(inn,60),rampa(AGUA),900,3,12,44,lambda p,v,q:.25+.6*v); return inn
def arco(cx,cy,y0,y1,h): return forma([(cx-y0,cy-y1),(cx-y0*.5,cy-y1-h*.55),(cx,cy-y1-h*.7),(cx+y0*.5,cy-y1-h*.55),(cx+y0,cy-y1),(cx+y0*.55,cy-y1+h*.35),(cx,cy-y1+h*.5),(cx-y0*.55,cy-y1+h*.35)],8)
def placen(L,g): L+=sombra(g,5,10,6,op=.45); L+=pintar(Campo(g,22,rugoso=.3,grano=9),rampa(PLA),700,1.8,7,18,brillos=60)
def colocacion(L):
    for k in range(3):
        cx,cy=k*N+270,258; inn=utero(L,cx,cy); placen(L,arco(cx+(40 if k==2 else 0),cy,104,166,54).intersection(inn.buffer(4)))
        feto(L,*((cx-10,cy+16,0,1.16) if k==0 else (cx+6,cy+4,180,1.16) if k==1 else (cx,cy+22,90,1.16)))
def sangrados(L):
    for k in range(3):
        cx,cy=k*N+270,258; inn=utero(L,cx,cy)
        if k==1: placen(L,forma([(cx-132,cy+88),(cx-70,cy+114),(cx,cy+128),(cx+70,cy+114),(cx+132,cy+88),(cx+100,cy+142),(cx+40,cy+178),(cx+10,cy+200),(cx-10,cy+200),(cx-40,cy+178),(cx-100,cy+142)],8).intersection(inn.buffer(4)))
        feto(L,cx-8,cy+(-28 if k==1 else 34),0,.92)
        if k==0: placen(L,arco(cx,cy,120,160,66).intersection(inn.buffer(4)))
        if k==2:
            h=arco(cx,cy,140,150,120).intersection(inn.buffer(3)); L+=pintar(Campo(h,24),rampa(['#2a0508','#5c0f14','#8f1f22','#b93a34']),700,2,8,20,brillos=70); placen(L,arco(cx,cy,122,116,46))
def donde(L):
    U=simetrica([(0,-130),(58,-134),(106,-112),(116,-70),(88,10),(56,84),(58,120),(48,150),(0,154)],0,8); E=simetrica([(0,-96),(50,-102),(80,-92),(52,-10),(20,80),(14,152),(0,153)],0,8); K=simetrica([(0,-80),(40,-86),(64,-82),(38,-6),(8,80),(7,152),(0,153)],0,8); e=1.08
    for k in range(2):
        cx,cy=k*N+270,262; f=lambda g: escalar(g,e,e,origin=(0,0)); tr=lambda s,w:[(s*x*e,y*e,r*w) for x,y,r in((92,-98,15),(128,-128,14),(170,-128,16),(202,-92,18))]
        mini(L,cx,cy,f(U),f(E),f(K),[tr(-1,1),tr(1,1)])
        x,y=(cx+6,cy-62) if k==0 else (cx+178,cy-138)
        if k: pz(L,disco(x,y+2,46,40,30),TRO,30,w=8,br=20)
        r=30 if k==0 else 28; pz(L,disco(x,y,r),TRO,r*.4,w=5,l=12); pz(L,disco(x,y,r*.76),AGUA,r*.6,w=5,l=12,som=None,br=16); pz(L,forma([(x-9,y+10),(x-12,y-2),(x,y-12),(x+11,y-5),(x+4,y+2),(x+8,y+12)],6),EMB,8,60,4,8,som=(2,3,2,.4))
def sangre(L):
    for k,(pl,ro) in enumerate(((132,108),(198,134))):
        cx=k*N+270; b=474; w=66
        for y0,y1,c in((b-ro-pl,b-ro,['#a8792c','#d9ab55','#f1d392','#fdf1d2']),(b-ro,b,ROJ)):
            g=Polygon([(cx-w,y0),(cx+w,y0),(cx+w,y1),(cx-w,y1)]) if c is not ROJ else forma([(cx-w,y0),(cx,y0+2),(cx+w,y0),(cx+w,y1-40),(cx+w*.7,y1-8),(cx,y1),(cx-w*.7,y1-8),(cx-w,y1-40)],8); pz(L,g,c,40,som=None,w=11,l=30,br=60 if c is ROJ else 20)
        cup=disco(cx,b-ro-pl,w,12); pz(L,cup,['#d9ab55','#f1d392','#fffaf0'],8,100,5,14,som=None)
        ext=unir([Polygon([(cx-w-12,96),(cx+w+12,96),(cx+w+12,420),(cx-w-12,420)]),disco(cx,420,w+12,66)]).difference(unir([Polygon([(cx-w,80),(cx+w,80),(cx+w,420),(cx-w,420)]),disco(cx,420,w,54)])); L+=sombra(ext,12,18,14,op=.32); L+=f'<g opacity=".86">{pintar(Campo(ext,7),rampa(VID),700,1.4,6,26,brillos=50)}</g>'
        pz(L,disco(cx,96,w+18,15).difference(disco(cx,96,w-2,8)),VID,8,160,5,16,br=20); L+=trazo([(cx-w+16,130),(cx-w+13,260),(cx-w+16,410)],9,'#ffffff',.55)
        R0=R.uniform(0,1,(ro//5,2))
        for a,c in R0: x,y=cx-w+16+a*(2*w-32),b-ro+16+c*(ro-38); pz(L,disco(x,y,11,8,R.uniform(-30,30)),['#7a1a1c','#b23230','#e06a5c','#ffb6a6'],6,26,3,7,som=(1,2,2,.4))
def cordon(L):
    for k in range(2):
        cx,cy=k*N+270,270; g=forma([(cx+206*math.cos(t)*(1+.03*math.sin(3*t)),cy+206*math.sin(t)*(1+.03*math.cos(2*t))) for t in np.linspace(0,6.283,16,endpoint=False)],8); pz(L,g,['#8d8078','#c2b4a4','#e4dac8','#f8f2e4'],34,2600,11,30,40,(16,24,14,.38),lambda p,v,q:v if q<26 else .58+.2*v);
        for _ in range(26): a,b=R.uniform(0,6.28),R.uniform(20,150); x,y=cx+b*math.cos(a),cy+b*math.sin(a); L+=trazo(curva([(x-22,y),(x,y+R.uniform(-9,9)),(x+22,y+4)],5),2.4,'#b9aa98',.5)
        V=[(cx-74,cy-34,58,76,ROJ)]+[(x+cx,y+cy,42,42,AZU) for x,y in(((78,-72),(52,92)) if k==0 else ((84,16),))]
        for x,y,a,b,c in V:
            pz(L,disco(x,y,a+15,b+15),TRO,14,w=7,l=18,som=(4,6,3,.3)); pz(L,disco(x,y,a,b),c,30,som=None,w=7,l=16,br=20)
            for _ in range(int(a*b/420)): t,q=R.uniform(0,6.28),R.uniform(0,.72)**.6; pz(L,disco(x+a*q*math.cos(t),y+b*q*math.sin(t),8,6,R.uniform(-40,40)),c[1:],5,18,3,6,som=(1,2,2,.35))
def cuello(L):
    for k,(lar,ab,cy) in enumerate(((150,7,96),(34,9,128),(26,74,170),(22,132,236))):
        X=k*N; cx=X+270; o=340 if k else 300; bor=30 if k<2 else 19; vi=(150,150,166,196)[k]
        pz(L,Polygon([(X+34,0),(X+506,0),(X+506,540),(X+34,540)]).intersection(forma([(cx-200,-60),(cx+206,-60),(cx+max(vi,176),200),(cx+vi,380),(cx+vi,620),(cx-vi,620),(cx-vi,380),(cx-max(vi,176),200),(cx-206,-60)],8)),['#2a0912','#5a1c2a','#8a3a44','#b0626a'],60,900,12,40,som=None)
        # bolsa y cabeza, vistas dentro del útero
        g=forma([(cx-168,-60),(cx+168,-60),(cx+150,cy+20),(cx+ab+26,o-lar*.5-14),(cx,o-lar*.5+(10 if ab>20 else -2)),(cx-ab-26,o-lar*.5-14),(cx-150,cy+20)],8).intersection(Polygon([(X,0),(X+540,0),(X+540,540),(X,540)])); L+='' if k==3 else f'<g opacity=".5">{pintar(Campo(g,40),rampa(AGUA),500,2,11,32)}</g>'
        h=disco(cx,cy,128,132 if k<3 else 150); pz(L,h.intersection(Polygon([(X,-10),(X+540,-10),(X+540,540),(X,540)])),FETO,120,1500,10,28,0,(6,12,14,.34),lambda p,v,q:.24+.7*v,op=.88,jit=2)
        for d_ in(-30,-10,12,34): L+=trazo(curva([(cx+d_-6,cy+50),(cx+d_,cy+84),(cx+d_*.8,cy+112)],6),3,'#8a5a40',.35)
        for s in(-1,1):
            m=ab+bor*2+(20 if k==0 else 6); q=[(cx+s*205,-40),(cx+s*196,120),(cx+s*(ab+74 if k<2 else ab+56 if k==2 else 172),o-max(lar*.62,60)),(cx+s*(ab+14),o-max(lar*.42,18)),(cx+s*ab,o-lar*.1),(cx+s*(ab+4),o+lar*.4),(cx+s*(ab+bor),o+lar*.5+10),(cx+s*(m-6),o+lar*.36),(cx+s*m,o+(4 if k==0 else 2)),(cx+s*max(vi+6,m+10),o-(16 if k==0 else 8)),(cx+s*max(vi+14,m+20),o+50),(cx+s*(vi+16),600),(cx+s*254,600),(cx+s*254,o+30),(cx+s*254,o-90),(cx+s*250,60),(cx+s*246,-40)]
            w=forma(q[::s],8).buffer(-1).intersection(Polygon([(X+6,0),(X+534,0),(X+534,540),(X+6,540)])); pz(L,w,MUS,20,1300,9,30,30,(6,10,6,.42),lambda p,v,q:v if q<14 else .46+.24*v)
def giros(L):
    for k in range(4):
        cx,cy=k*N+270,268; alto=k>0; rx,ry=((176,138) if not alto else (142,176))
        hueso=forma([(cx,cy-238),(cx+96,cy-226),(cx+196,cy-150),(cx+232,cy-10),(cx+196,cy+140),(cx+92,cy+214),(cx,cy+232),(cx-92,cy+214),(cx-196,cy+140),(cx-232,cy-10),(cx-196,cy-150),(cx-96,cy-226)],10); hue=disco(cx,cy,rx,ry); pz(L,hueso.difference(hue),HUE,34,2600,10,30,60,(14,20,14,.36)); pz(L,hue,['#2a0912','#4d1622','#74303a'],60,500,12,34,som=None)
        pz(L,disco(cx,cy-(ry+238)/2+2,11,(238-ry)/2-4),['#8fa0a6','#b9c9cc','#dfe9e8'],9,70,5,14,som=(1,2,2,.3))  # sínfisis: el frente
        for j in range(3): L+=trazo(curva([(cx-44+j*6,cy+ry+12+j*15),(cx,cy+ry+17+j*15),(cx+44-j*6,cy+ry+12+j*15)],6),4,'#8f7a68',.55)
        a={0:90,1:0,2:0,3:90}[k]; e={0:.86,1:.96,2:1.14,3:1.14}[k]; f=lambda g: mover(girar(escalar(g,e,e,origin=(0,0)),a,origin=(0,0)),cx,cy+(0 if k<2 else 6))
        if k==3: pz(L,unir([disco(cx,cy-96,70,60),disco(cx,cy+108,70,60),disco(cx,cy,78,120)]).buffer(6),FETO,50,900,10,26,0,(8,12,6,.4),lambda p,v,q:.12+.6*v,op=.88,jit=2)
        for s in(-1,1): pz(L,f(disco(s*98,22,15,26)),FETO,12,120,6,14,0,(3,5,3,.35),lambda p,v,q:.2+.7*v,op=.88,jit=2)
        pz(L,f(forma([(-14,118),(-9,136),(0,142),(9,136),(14,118),(0,100)],8)),FETO,14,80,5,12,0,(3,5,3,.35),lambda p,v,q:.2+.7*v)
        c=f(forma([(0,-132),(70,-112),(98,-30),(92,50),(54,112),(0,128),(-54,112),(-92,50),(-98,-30),(-70,-112)],10)); pz(L,c,FETO,96,1500,10,28,0,(8,14,14,.42),lambda p,v,q:.24+.7*v,op=.88,jit=2)
        linea=lambda q,w,c,o: L.__iadd__(trazo(np.array(f(LineString(curva(q,8))).coords),w,c,o,'pluma',.05))
        for _ in range(330):   # pelo fino de recién nacido, que nace en la coronilla
            t=R.uniform(0,6.283); q=R.uniform(.06,.97)**.6; x,y=86*q*math.cos(t),-38+88*q*math.sin(t); d_=R.uniform(12,22); u,w_=math.cos(t+.5),math.sin(t+.5)
            if y+d_*w_>58: continue
            linea([(x,y),(x+u*d_*.5+1,y+w_*d_*.5),(x+u*d_,y+w_*d_)],2.6,'#7a4d38',.42)
        linea([(0,-84),(2,-40),(0,14)],4,'#8a5040',.75); linea([(0,-84),(-40,-98),(-66,-86)],3.6,'#8a5040',.6); linea([(0,-84),(40,-98),(66,-86)],3.6,'#8a5040',.6)
        pz(L,f(forma([(0,6),(17,28),(0,58),(-17,28)],6)),['#a86a58','#c98d78','#dfae98'],8,60,4,10,som=None)
def circulacion(L):
    # cada cuadro repite los órganos y enciende un tramo del recorrido
    def base(X):
        P=lambda x,y:(X+x,y)
        pz(L,forma([P(210,54),P(262,26),P(330,36),P(356,82),P(322,118),P(250,122),P(204,96)],10),['#8a5a62','#bf8c92','#e2b9b6','#f6dcd4','#fff2ea'],36,900,8,20,30)
        for q in([(226,86),(250,64),(274,78),(298,58),(324,72)],[(230,104),(262,96),(292,104),(326,94)]): L.__iadd__(trazo(curva([P(*a) for a in q],8),4,'#8a5a62',.6))
        for s,x in((1,442),(-1,118)): pz(L,forma([P(x,168),P(x+s*34,196),P(x+s*52,270),P(x+s*42,330),P(x,338),P(x-s*26,300),P(x-s*22,220)],10),['#7a4a5a','#b57f86','#dfb0aa','#f5d6cc'],34,800,8,18,20)
        pz(L,forma([P(96,386),P(170,360),P(262,366),P(300,388),P(252,424),P(170,450),P(104,436)],10),['#3a1210','#6e2a20','#9c4a36','#c47a5c'],36,900,9,26,40)
        pz(L,disco(X+428,470,82,48),PLA,30,1000,8,18,60)
        # corazón abierto: dos aurículas y dos ventrículos
        co=forma([P(196,206),P(238,184),P(278,196),P(322,184),P(366,208),P(376,262),P(344,320),P(290,360),P(236,328),P(196,270)],10); pz(L,co,MUS,16,1200,8,24,30,(8,12,6,.4),lambda p,v,q:v if q<12 else .46+.2*v)
        for q,c in(([(214,212),(258,204),(270,232),(262,250),(218,250),(206,232)],AZU),([(296,204),(342,204),(358,234),(344,250),(300,250),(288,230)],ROJ),([(214,266),(264,264),(270,300),(276,336),(238,308),(216,286)],AZU),([(298,264),(354,264),(348,296),(318,326),(294,336),(292,300)],ROJ)): pz(L,forma([P(*a) for a in q],8),c,22,260,6,14,14,(0,0,2,.0))
        pz(L,disco(X+279,226,13,10),['#8f1f24','#c43c3a','#e8a08c'],8,30,4,8,som=None)
    V={'vena':[(400,440),(350,410),(300,404),(250,404)],'venoso':[(250,404),(216,384),(190,340),(186,280),(204,236),(232,228)],'oval':[(222,232),(262,226),(300,226),(326,238),(328,290)],'aorta':[(322,296),(316,230),(312,168),(300,140),(286,118)],'arterioso':[(244,290),(262,214),(290,160),(340,150),(388,190),(396,300),(392,380),(420,440)]}
    T=[('vena',),('venoso',),('oval',),('aorta',),('arterioso',)]
    for k in range(5):
        X=k*N; base(X)
        for n,q in V.items():
            on=n in T[k]; c='#5f78ad' if n=='arterioso' else '#d8504a'; p=curva([(X+x,y) for x,y in q],14); m=len(p)
            if n in('oval',) and not on: continue
            L.__iadd__(trazo(p+[2,3],22 if on else 13,'#1a060c',.5,'pluma',.02));
            if on: L.__iadd__(trazo(p,22,'#fff3e6',1,'pluma',.02))
            L.__iadd__(trazo(p,14 if on else 11,c,1 if on else .62,'pluma',.03))
            if on:
                a,b=p[-1],p[-6]; t=math.atan2(a[1]-b[1],a[0]-b[0]); fl=Polygon([(a[0]+24*math.cos(t),a[1]+24*math.sin(t)),(a[0]+20*math.cos(t+2.2),a[1]+20*math.sin(t+2.2)),(a[0]+20*math.cos(t-2.2),a[1]+20*math.sin(t-2.2))]); L.__iadd__(plano(fl.buffer(4),'#fff3e6')); L.__iadd__(plano(fl,c))
TIRAS=dict(colocacion=(colocacion,3),sangrados=(sangrados,3),donde=(donde,2),sangre=(sangre,2),cordon=(cordon,2),cuello=(cuello,4),giros=(giros,4),circulacion=(circulacion,5))
if __name__=='__main__':
    for n in sys.argv[1:] or TIRAS:
        f,c=TIRAS[n]; semilla(60+list(TIRAS).index(n)); L=Lienzo(N*c,N); f(L); L.guardar(n)
