from base import *
from lote2 import tubo,mini,NOD
import sys
def cel(L,x,y,r,c=EMB,n=None,nuc='#8e4a2b',b=8):
    L+=pintar(Campo(disco(x,y,r),r*.9),rampa(c),n or int(r*5),1.4,max(4,r*.22),max(8,r*.6),brillos=b)
    if nuc: L+=pintar(Campo(disco(x-r*.1,y+r*.05,r*.34),r*.3),rampa([nuc,'#b0683a','#dca06a']),30,1.2,3,6)
def zona(L,x,y,r,fuera=1.32):
    g=disco(x,y,r*fuera); L+=sombra(g,r*.18,r*.28,6,op=.38); L+=f'<g opacity=".78">{pintar(Campo(g,r*.32),rampa(LIQ),int(r*6),1.4,5,14,brillos=16)}</g>'
def blasto(L,x,y,r,z=1,ang=0):
    if z: zona(L,x,y,r,1.14)
    else: L+=sombra(disco(x,y,r),r*.18,r*.28,6,op=.38)
    L+=pintar(Campo(disco(x,y,r),r*.2),rampa(TRO),int(r*6),1.4,5,12); L+=pintar(Campo(disco(x,y,r*.82),r*.6),rampa(LIQ),int(r*5),1.5,6,16,brillos=22)
    for k in range(22): t=k*2*math.pi/22; cel(L,x+r*.91*math.cos(t),y+r*.91*math.sin(t),r*.115,TRO,24,None,0)
    for a,b in((-.28,-.5),(0,-.6),(.28,-.5),(-.14,-.34),(.16,-.34),(0,-.44)): v=np.array([a,b]); c,s=math.cos(ang),math.sin(ang); cel(L,x+r*(v[0]*c-v[1]*s),y+r*(v[0]*s+v[1]*c),r*.17,EMB,50,'#8e4a2b',3)
def recorrido():
    semilla(31); L=Lienzo(1500,820)
    # útero (mitad), trompa abierta y ovario
    U=forma([(860,150),(980,96),(1140,86),(1300,120),(1396,210),(1400,340),(1340,480),(1270,600),(1236,700),(1060,700),(1030,600),(960,480),(880,350),(846,240)],12); L+=sombra(U,16,22,14,op=.34); L+=pintar(Campo(U,24),rampa(MUS),2000,2,11,38,lambda p,v,q:v if q<20 else .48+.2*v+.06*math.sin(p[0]*.1+p[1]*.06))
    T=Tubo([(962,246,9),(912,226,20),(806,176,30),(680,142,40),(540,140,54),(400,180,66),(300,270,74),(262,380,78)]); g=T.silueta((1,0)); fin=T.q[-1,:2]
    L+=sombra(g,12,22,14,op=.34); L+=pintar(Campo(g,22),rampa(TRO),1700,2,9,34,brillos=80)
    a=[T.en(i,.7) for i in range(0,T.N)];b=[T.en(i,-.7) for i in range(0,T.N)]; lu=Polygon([*a,*b[::-1]]).buffer(2); L+=pintar(Campo(lu,30),rampa(['#7a2434','#a8505c','#d08a8c','#f0bfb8']),1200,2,9,30,lambda p,v,q:.12+.62*v)
    for k in(-.6,-.44,.46,.62):
        q=np.array(T.linea(4,T.N-2,k,40)); q[:,1]+=3*np.sin(np.arange(40)*1.3+k*8); L+=trazo(q,10,'#e6959a',.9,'pluma',.2); L+=trazo(q-[1,2.6],3,'#ffeae2',.7,'doble',.2)
    for k,(a,l) in enumerate(zip(np.linspace(-58,58,8),(84,110,126,112,128,116,98,78))):
        t=math.radians(98+a); u=np.array([math.cos(t),math.sin(t)]); n=np.array([-u[1],u[0]]); p=fin+u*[42,-18]; s=(-1)**k; tubo(L,[(*p,23),(*(p+u*l*.45+n*12*s),19),(*(p+u*l*.8-n*10*s),13),(*(p+u*l+n*4),7)],END,230,brillos=26)
    ov=forma([(300,610),(350,556),(440,540),(530,566),(566,640),(530,720),(440,752),(340,730),(296,680)],10); L+=sombra(ov,16,24,14,op=.34); L+=pintar(Campo(ov,70,rugoso=.2,grano=12),rampa(OVA),1200,2,10,26,brillos=100)
    ce=ov.buffer(-20); L+=pintar(Campo(ce,12),rampa(['#8a5a4c','#c49684','#e6c6b2','#f8e6d8']),800,2,7,22,lambda p,v,q:v if q<10 else .5+.3*v)
    for x,y,r in((500,600,17),(526,652,14),(486,700,18),(420,712,13),(350,690,15)): L+=pintar(Campo(disco(x,y,r+4),9),rampa(EMB),60,1.4,4,10); L+=pintar(Campo(disco(x,y,r),r*.8),rampa(LIQ),50,1.4,4,9,brillos=8)
    L+=pintar(Campo(disco(376,610,46),30),rampa(EMB),300,1.6,6,18); L+=pintar(Campo(disco(376,606,33),28),rampa(LIQ),220,1.6,6,16,brillos=30)
    # cavidad
    E=forma([(930,226),(1010,216),(1140,214),(1260,216),(1330,226),(1300,320),(1230,440),(1186,560),(1180,700),(1116,700),(1112,560),(1066,440),(980,320)],10); K=forma([(948,232),(1020,246),(1140,250),(1240,244),(1300,238),(1266,320),(1200,440),(1160,560),(1156,702),(1140,702),(1136,560),(1096,440),(1010,320)],10); L+=pintar(Campo(E,14),rampa(END),1000,2,7,20,ang=math.pi/2,brillos=40); L+=pintar(Campo(K,22),rampa(CAV),700,2,8,28,lambda p,v,q:.12+.5*v)
    # recorrido
    ov_=(206,520); zona(L,*ov_,30); cel(L,*ov_,30)
    p=T.en(T.N*.82,.0); zona(L,*p,33); cel(L,*p,33)
    for k in range(5):   # espermatozoides
        t=-1.9+k*.62; c=np.array(p)+np.array([math.cos(t),math.sin(t)])*(52+4*(k%2)); u=np.array([math.cos(t),math.sin(t)]); n=np.array([-u[1],u[0]]); L+=trazo(curva([c,c+u*14+n*5,c+u*28-n*5,c+u*42+n*3],6),2.6,'#fff6ec',1,'punta'); L+=pintar(Campo(girar(disco(*c,8,5),math.degrees(t)),5),rampa(LIQ),14,1,3,5)
    def morula(q,r,pos,cr):
        zona(L,*q,r)
        for x,y in pos: cel(L,q[0]+x*r,q[1]+y*r,cr*r,EMB,None,'#8e4a2b',4)
    morula(T.en(T.N*.66,0),32,[(-.44,0),(.44,.04)],.5); morula(T.en(T.N*.50,0),30,[(-.42,-.4),(.42,-.42),(-.4,.42),(.44,.4)],.46)
    R0=[(.0,.0)]+[(.42*math.cos(t),.42*math.sin(t)) for t in np.linspace(0,6.28,6,endpoint=False)]+[(.78*math.cos(t+.3),.78*math.sin(t+.3)) for t in np.linspace(0,6.28,11,endpoint=False)]; morula(T.en(T.N*.33,0),24,R0,.27)
    blasto(L,1130,372,46); blasto(L,1222,232,46,0,0)
    L.guardar('recorrido',recorte=(110,60,1330,720))
def placenta():
    semilla(32); L=Lienzo(1300,940)
    m=forma([(60,60),(400,40),(800,44),(1240,60),(1244,150),(1240,206),(800,190),(400,194),(60,206)],8); L+=sombra(m,8,14,14); L+=pintar(Campo(m,20),rampa(MUS),1700,2,10,46,lambda p,v,q:v if q<14 else .46+.24*v,flujo=lambda p:np.array([1.,.05]))
    esp=forma([(66,300),(400,290),(800,292),(1236,300),(1240,560),(1232,752),(800,744),(400,748),(70,752),(62,520)],8); L+=pintar(Campo(esp,40),rampa(['#5c0f14','#8f1f22','#b93a34','#d86a58']),1500,3,13,50,lambda p,v,q:.2+.5*v)
    for _ in range(170): 
        p=(R.uniform(80,1220),R.uniform(310,735)); L+=pintar(Campo(girar(disco(*p,8,5),R.uniform(0,180)),4),rampa(['#6a1416','#b0302c','#e0705c']),9,1,3,5)
    de=forma([(60,190),(400,178),(800,176),(1240,190),(1242,270),(1100,318),(980,292),(860,322),(700,300),(560,324),(420,296),(280,320),(160,298),(60,312)],8); L+=sombra(de,4,10,6,op=.35); L+=pintar(Campo(de,20),rampa(END),1300,2,8,24,ang=math.pi/2)
    for x in(300,650,1000):   # arterias espirales
        tubo(L,[(x-24,70,13),(x+14,102,13),(x-16,136,13),(x+16,170,14),(x-10,206,16),(x+6,250,20),(x,306,27)],['#5c0f14','#a92c2b','#d5574a','#f0a08c'],420)
        L+=pintar(Campo(disco(x,316,25,10),9),rampa(['#3a080b','#7a1a1c','#a92c2b']),60,1.4,4,10)
        for s in(-1,0,1): L+=trazo(curva([(x+s*10,330),(x+s*34,372),(x+s*66,408)],8),13,'#e8816c',.55,'punta')
    for x in(130,480,830,1160): tubo(L,[(x,60,11),(x+8,130,12),(x,200,14),(x+4,292,20)],['#27324f','#4a5f8c','#8296bd','#c6d0e4'],260)
    pc=forma([(56,740),(400,728),(800,728),(1244,740),(1244,800),(800,794),(400,794),(56,802)],8); L+=sombra(pc,8,16,14); 
    VEL=['#7d4b52','#b98286','#e2b8b2','#f6ddd3','#fffaf2']
    def arbol(x,e,al):
        ej=[(x,748,26*e),(x+7,660,23*e),(x-5,560,20*e),(x+3,al+30,17*e),(x,al,16*e)]; ram=[]; alto=748-al
        for i,(f,s,l,an) in enumerate(((.16,1,86,30),(.24,-1,92,34),(.40,1,96,42),(.50,-1,94,40),(.66,1,84,46),(.76,-1,78,50),(.92,1,44,58),(.95,-1,42,60))):
            y=748-f*alto; an=math.radians(an+R.uniform(-5,5)); l=l*e*R.uniform(.92,1.06); P=lambda t,g=0:(x+s*l*t*math.cos(an)-s*math.sin(an)*g,y-l*t*math.sin(an)-math.cos(an)*g)
            ram.append([(x,y,13*e),(*P(.5,-7),12*e),(*P(1),17*e)])
            for t,h,k in((.45,27,1),(.72,30,-1),(.95,27,1),(.98,24,-1)):
                if l<60*e and t<.7: continue
                p0=P(t);h*=e;d=an+k*math.radians(62 if t<.9 else 48); ram.append([(*p0,8*e),(p0[0]+s*h*.5*math.cos(d),p0[1]-h*.5*math.sin(d),9*e),(p0[0]+s*h*math.cos(d),p0[1]-h*math.sin(d),13*e)])
        gs=[Tubo(q).silueta() for q in[ej]+ram]; g=unir(gs).buffer(5).buffer(-5); L.__iadd__(sombra(g,8,14,6,op=.45)); L.__iadd__(pintar(Campo(g,15),rampa(VEL),1500,1.8,7,20,brillos=60))
        c=recortar(g.buffer(-3),''.join(vasoS([(p[0]-6*e,p[1]) for p in q],5.5*e,VEN)+vasoS([(p[0]+5*e,p[1]+2) for p in q],5*e,'#c2332f') for q in[ej]+ram)); L.__iadd__(c)
    for x,e,al in((140,.86,400),(395,1.0,384),(650,1.05,392),(905,1.0,384),(1158,.86,402)): arbol(x,e,al)
    L+=pintar(Campo(pc,20),rampa(['#7a5a4a','#b38f76','#dcc0a4','#f3e4cf','#fffaf0']),1000,2,9,40)
    for x in(140,395,905,1158): 
        for dy,co in((-7,VEN),(9,'#c2332f')): L+=vasoS([(x,752+dy),((x+650)/2,772+dy),(650,778+dy)],7,co)
    T=Tubo([(650,770,50),(646,840,46),(660,920,46),(650,1000,46)]); g=T.silueta((0,0)); L+=sombra(g,12,18,14); L+=pintar(Campo(g,42),rampa(['#6d5a62','#b59a9c','#e2cfc8','#fbf1e6']),800,2,8,30,brillos=60)
    for f,co in((0,VEN),(2.1,VEN),(4.2,'#c2332f')): L+=trazo([T.en(i,.62*math.sin(i*.09+f)) for i in range(3,T.N-1,2)],13,co,.9,'pluma',.04)
    L.guardar('placenta',recorte=(60,56,1184,876))
def alteraciones():
    semilla(33); L=Lienzo(1300,1160); PLA=['#3b0d1c','#7d2436','#b4505a','#d98a88','#f6c8bd']
    for k,(cx,cy) in enumerate(((330,290),(970,290),(330,850),(970,850))):
        ex=simetrica([(0,-240),(120,-222),(206,-140),(228,-20),(196,96),(128,176),(84,216),(82,262),(0,268)],cx); ex=mover(ex,0,cy); inn=simetrica([(0,-196),(98,-180),(164,-112),(184,-16),(156,82),(92,150),(24,186),(12,214),(12,266),(0,268)],cx); inn=mover(inn,0,cy)
        L+=sombra(ex,16,22,14,op=.34); L+=pintar(Campo(ex,18),rampa(MUS),1500,2,9,32,lambda p,v,q:v if q<15 else .48+.22*v)
        L+=pintar(Campo(inn,60),rampa(['#6f95a5','#a6c8d2','#d7eaec','#f6fcfb']),900,3,12,44,lambda p,v,q:.25+.6*v); 
        # feto muy simple, de espaldas: silueta recogida
        fx,fy=cx+(6 if k!=1 else 0),cy+(34 if k!=1 else -46)
        cab=disco(fx+34,fy+58,47,43) ; tr=Tubo([(fx+4,fy+36,34),(fx-52,fy+2,48),(fx-52,fy-60,50),(fx+2,fy-96,38)]); pie=Tubo([(fx+6,fy-92,25),(fx+58,fy-72,21),(fx+34,fy-26,17),(fx+58,fy-6,12)]); br=Tubo([(fx-14,fy+2,17),(fx+26,fy-10,14),(fx+48,fy+10,12)])
        for g,D in((pie.silueta(),20),(tr.silueta(),44),(cab,40),(br.silueta(),15)): L+=sombra(g,5,9,6,op=.3); L+=pintar(Campo(g,D),rampa(['#8a5040','#bd7d64','#dca789','#efc9ae','#fbe6d4']),420,1.6,6,18,lambda p,v,q:.24+.7*v,op=.85,jit=2)
        arco=lambda y0,y1,h:forma([(cx-y0,cy-y1),(cx-y0*.5,cy-y1-h*.55),(cx,cy-y1-h*.7),(cx+y0*.5,cy-y1-h*.55),(cx+y0,cy-y1),(cx+y0*.55,cy-y1+h*.35),(cx,cy-y1+h*.5),(cx-y0*.55,cy-y1+h*.35)],8)
        def pl(g): L.__iadd__(sombra(g,5,10,6,op=.45)); L.__iadd__(pintar(Campo(g,22,rugoso=.3,grano=9),rampa(PLA),700,1.8,7,18,brillos=60))
        if k==0: pl(arco(128,158,74).intersection(inn.buffer(4)))
        if k==1: pl(forma([(cx-132,cy+92),(cx-70,cy+118),(cx,cy+132),(cx+70,cy+118),(cx+132,cy+92),(cx+100,cy+142),(cx+40,cy+178),(cx+10,cy+200),(cx-10,cy+200),(cx-40,cy+178),(cx-100,cy+142)],8).intersection(inn.buffer(4)))
        if k==2:
            h=arco(140,150,120).intersection(inn.buffer(3)); L+=pintar(Campo(h,24),rampa(['#2a0508','#5c0f14','#8f1f22','#b93a34']),600,2,8,20,brillos=70)
            pl(arco(126,112,46)); L+=trazo(curva([(cx+128,cy-128),(cx+172,cy-40),(cx+150,cy+76),(cx+70,cy+162),(cx+8,cy+214),(cx+2,cy+276)],10),13,'#8f1f22',.95,'pluma',.15)
        if k==3:
            base=arco(134,158,74).intersection(inn.buffer(4)); r=[Tubo([(cx+x,cy-160-abs(x)*-.18,17),(cx+x*1.1,cy-192+abs(x)*.22,13),(cx+x*1.2,cy-l+abs(x)*.3,6)]).silueta() for x,l in((-92,214),(-52,224),(-8,226),(38,224),(80,216))]; pl(unir([base]+r))
    L.guardar('alteraciones',recorte=(80,30,1140,1110))
def ciclo():
    semilla(34); L=Lienzo(1560,860)
    # ovario: seis momentos
    xs=[130,390,650,910,1170,1420]
    def fol(x,y,r,c1=EMB,antro=.72): 
        g=disco(x,y,r); L.__iadd__(sombra(g,r*.14,r*.24,6,op=.36)); L.__iadd__(pintar(Campo(disco(x,y,r),r*.24),rampa(TRO),int(r*5),1.5,5,14)); L.__iadd__(pintar(Campo(disco(x,y,r*.88),r*.2),rampa(c1),int(r*7),1.5,5,12,lambda p,v,q:v+.05*math.sin(p[0]*.6)*math.cos(p[1]*.6)))
        if antro: L.__iadd__(pintar(Campo(disco(x+r*.05,y-r*.05,r*antro),r*.5),rampa(LIQ),int(r*5),1.6,6,18,brillos=int(r*.4)))
    y=170
    for dx,dy,r in((-46,-34,22),(6,-52,20),(52,-20,24),(-50,30,20),(4,8,26),(48,46,19)): fol(xs[0]+dx,y+dy,r,EMB,0); cel(L,xs[0]+dx,y+dy,r*.42,OVA,24,'#8e4a2b',0)
    for dx,dy,r in((-62,-30,30),(-44,48,26)): fol(xs[1]+dx,y+dy,r,['#8a6a5a','#b89a88','#d8c4b4','#efe4da'],.5)
    fol(xs[1]+32,y,54); cel(L,xs[1]+8,y+28,15,EMB)
    fol(xs[2],y,88); 
    for a in np.linspace(.4,2.8,8): cel(L,xs[2]-40+22*math.cos(a+2),y+44+18*math.sin(a+2),10,EMB,24,None,0)
    zona(L,xs[2]-40,y+42,16); cel(L,xs[2]-40,y+42,16,OVA)
    # ovulación
    g=disco(xs[3],y+12,76).difference(Polygon([(xs[3]+10,y+6),(xs[3]+50,y-110),(xs[3]+130,y-60)])); L+=sombra(g,10,18,6,op=.36); L+=pintar(Campo(g,17),rampa(TRO),600,1.6,6,16); h=disco(xs[3],y+12,62).difference(Polygon([(xs[3]+4,y+10),(xs[3]+50,y-110),(xs[3]+130,y-60)])); L+=pintar(Campo(h,14),rampa(EMB),500,1.6,6,14); L+=pintar(Campo(disco(xs[3]-6,y+18,44).difference(Polygon([(xs[3]+4,y+10),(xs[3]+50,y-110),(xs[3]+130,y-60)])),22),rampa(LIQ),260,1.6,6,16,brillos=20)
    ox,oy=xs[3]+84,y-78
    for a in np.linspace(0,6.28,13,endpoint=False): cel(L,ox+31*math.cos(a),oy+31*math.sin(a),9,EMB,20,None,0)
    zona(L,ox,oy,20); cel(L,ox,oy,20,OVA)
    # cuerpo lúteo y albicans
    P=[(xs[4]+(80+9*math.sin(5*t))*math.cos(t),y+(76+8*math.cos(6*t))*math.sin(t)) for t in np.linspace(0,6.28,26,endpoint=False)]; g=forma(P,5); L+=sombra(g,12,20,6,op=.36); L+=pintar(Campo(g,44,rugoso=.4,grano=10),rampa(LUT),1100,1.8,8,18,brillos=60); c=forma([(xs[4]+(27+8*math.sin(5*t))*math.cos(t),y+(24+7*math.cos(4*t))*math.sin(t)) for t in np.linspace(0,6.28,14,endpoint=False)],5); L+=pintar(Campo(c,12),rampa(['#5c0f14','#8f1f22','#c05a48']),160,1.5,5,12)
    for t in np.linspace(0,6.28,11,endpoint=False): L+=trazo([(xs[4]+34*math.cos(t),y+32*math.sin(t)),(xs[4]+54*math.cos(t+.12),y+50*math.sin(t+.12)),(xs[4]+72*math.cos(t),y+68*math.sin(t))],4,'#8a4d14',.7,'punta')
    g=forma([(xs[5]+(44+6*math.sin(4*t))*math.cos(t),y+(40+5*math.cos(5*t))*math.sin(t)) for t in np.linspace(0,6.28,16,endpoint=False)],5); L+=sombra(g,8,14,6,op=.34); L+=pintar(Campo(g,26,rugoso=.3,grano=8),rampa(['#8a7268','#bca79a','#e2d5c8','#f8f1e8']),420,1.7,6,14)
    # endometrio
    top=lambda x:np.interp(x,[40,110,190,250,400,650,900,1100,1330,1440,1520],[600,640,690,690,640,560,500,455,440,452,520])+(6*math.sin(x*.05)); X=np.arange(40,1521,14)
    mu=Polygon([(40,812),*[(x,800) for x in X],(1520,812),(1520,850),(40,850)]).buffer(0); 
    ba=Polygon([*[(x,736+3*math.sin(x*.04)) for x in X],(1520,806),(40,806)]).buffer(0); fu=Polygon([*[(x,top(x)) for x in X],*[(x,742) for x in X[::-1]]]).buffer(0)
    L+=sombra(unir([mu,ba,fu]),8,16,14); L+=pintar(Campo(fu,20),rampa(END),3000,2,9,24,lambda p,v,q:.34+.6*v,flujo=lambda p:np.array([.05,1.]),brillos=80); L+=pintar(Campo(ba,14),rampa(['#7a2434','#a84c5a','#d07c80','#eeb0aa']),1100,2,8,22,flujo=lambda p:np.array([.05,1.])); L+=pintar(Campo(mu,16),rampa(MUS),900,2,9,46,flujo=lambda p:np.array([1.,.04]))
    for i,x in enumerate(range(236,1500,80)):   # glándulas: rectas, luego tortuosas
        t=top(x); am=np.interp(x,[230,700,900,1150,1500],[0,3,11,16,13]); w=np.interp(x,[230,700,1000,1200,1500],[4.5,6,8,10.5,8]); n=int((770-t)/16)+2; q=[(x+am*(-1)**k,t+2+k*(764-t)/(n-1),w) for k in range(n)]; T=Tubo(q); g=T.silueta((0,1)); L+=recortar(unir([fu,ba]),pintar(Campo(g,w),rampa(CAV),int(90+3*(770-t)),1.4,5,14,lambda p,v,q:.18+.5*v)+trazo(T.linea(1,T.N-3,-.7,40),2.4,'#ffeae2',.6,'pluma'))
    for x in range(276,1500,160): 
        t=top(x)+40; q=[(x+np.interp(x,[262,900,1200],[3,9,13])*(-1)**k,y_) for k,y_ in enumerate(np.linspace(806,t,max(5,int((806-t)/20))))]; L+=vasoS(q,5.5,ART)
    for _ in range(46): x=R.uniform(50,215); yy=R.uniform(top(x)-46,top(x)+8); L+=pintar(Campo(girar(disco(x,yy,R.uniform(4,10),R.uniform(3,7)),R.uniform(0,180)),5),rampa(['#5c0f14','#a92c2b','#d86a58']),12,1.2,3.5,6)
    L.guardar('ciclo',recorte=(20,50,1520,806))
def eje():
    semilla(35); L=Lienzo(1200,900); CER=['#7a4a48','#b07c74','#d6a89a','#efd0c2','#fff0e6']
    # base del cerebro, quiasma, hipotálamo, hipófisis en la silla turca
    ce=forma([(60,40),(1140,40),(1140,180),(1040,236),(900,232),(800,262),(700,250),(640,300),(560,330),(470,306),(400,250),(280,262),(160,230),(60,190)],10); L+=pintar(Campo(ce,46,rugoso=.12,grano=14),rampa(CER),2200,3,12,36,lambda p,v,q:.14+.74*v)
    hu=forma([(120,470),(300,480),(400,520),(438,610),(470,700),(560,742),(660,738),(740,690),(772,600),(800,520),(850,480),(1000,470),(1120,480),(1120,860),(120,860)],9); L+=sombra(hu,8,16,14,op=.3); L+=pintar(Campo(hu,24),rampa(['#7d6a58','#b8a48c','#ddcdb4','#f3e9d6','#fffaf0']),1600,3,11,34); L+=pintar(Campo(hu.buffer(-26),22),rampa(['#7a3a30','#b06a55','#d9a088','#efcdb8']),1200,2,8,20,lambda p,v,q:.3+.5*v)
    hi=forma([(440,180),(560,150),(700,160),(770,210),(740,280),(670,326),(610,360),(540,340),(470,290),(430,236)],10); L+=sombra(hi,8,14,6,op=.4); L+=pintar(Campo(hi,44),rampa(EMB),1100,2,9,26,brillos=50)
    qu=forma([(330,322),(400,300),(450,324),(440,366),(380,378),(320,358)],8); L+=sombra(qu,6,10,6,op=.4); L+=pintar(Campo(qu,24),rampa(['#8a7a4a','#c4b47c','#ebe0b4','#fffbe6']),260,1.8,6,24)
    ta=tubo(L,[(600,340,36),(606,400,26),(616,470,24),(630,530,36)],EMB,420,(1,1))
    an=forma([(470,560),(510,512),(580,506),(622,540),(630,610),(616,676),(560,706),(500,690),(466,630)],10); po=forma([(640,532),(690,520),(736,552),(748,612),(724,670),(670,692),(634,664),(630,596)],10)
    for g,c in((po,['#8a6a5a','#bfa08c','#e2cbb8','#f8ece0']),(an,['#7a2434','#b8505c','#e08a88','#f7c4b8','#ffeae2'])): L+=sombra(g,8,14,6,op=.45); L+=pintar(Campo(g,40),rampa(c),900,1.8,8,20,brillos=40)
    for _ in range(80): 
        p=(R.uniform(480,620),R.uniform(520,695)); 
        if an.buffer(-10).contains(Point(p)): cel(L,*p,R.uniform(7,10),['#7a2434','#b8505c','#e08a88','#f7c4b8'],22,'#7a2434',1)
    # neuronas: GnRH hasta los capilares; oxitocina hasta la hipófisis posterior
    for x,y,e in((520,236,(586,410)),(570,214,(594,420)),(540,280,(588,430))): L+=trazo(curva([(x,y),((x+590)/2,(y+360)/2),(588,366),e],8),5,'#1f4f5a',.95,'pluma',.05); cel(L,x,y,15,['#1f4f5a','#3f8590','#7dbcc0','#d8f0ee'],60,'#123640',6)
    for x,y in((680,216),(716,250)): L+=trazo(curva([(x,y),(640,320),(622,400),(628,480),(664,560),(690,612+(x-680)*.6)],8),5,'#8a4d14',.95,'pluma',.05); cel(L,x,y,16,LUT,60,'#8a4d14',6)
    # sistema porta
    for k in range(5): L+=vasoS([(566+k*9,392+(k%2)*8),(572+k*8,420),(562+k*9,452),(566+k*7,500),(530+k*20,560),(510+k*24,612+(k%2)*24)],5,ART if k%2 else '#c2332f')
    L+=vasoS([(420,440),(500,424),(566,406),(608,400)],9,ART)
    L.guardar('eje',recorte=(60,40,1080,810))
if __name__=='__main__':
    for f in sys.argv[1:] or('recorrido','placenta','alteraciones','ciclo','eje'): globals()[f]()
