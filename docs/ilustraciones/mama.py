from base import *
semilla(9); L=Lienzo(1300,980)
GRA=['#a8702c','#d79a45','#eebf6c','#f9dc9b','#fff3cf']; PIE=['#8a5040','#bd7d64','#dca789','#efc9ae','#fbe6d4']; HUE=['#7d6a58','#b8a48c','#ddcdb4','#f3e9d6','#fffaf0']; GLA=['#8a3a45','#bd6468','#e09a92','#f4c6ba','#ffe9df']
# pared torácica
mus=forma([(905,60),(985,70),(1000,300),(1004,520),(995,760),(975,925),(900,930),(894,700),(890,480),(893,250)],10)
inter=forma([(985,70),(1105,85),(1130,300),(1138,500),(1125,740),(1095,915),(975,925),(995,760),(1004,520),(1000,300)],10)
L+=sombra(unir([mus,inter]),18,22,14)
L+=pintar(Campo(inter,30),rampa(MUS),1100,2,9,40,lambda p,v,q:.18+.4*v)
fl=lambda p:np.array([.12,1.])
L+=pintar(Campo(mus,26),rampa(MUS),1500,2,8,52,lambda p,v,q:v if q<12 else .42+.26*v+.08*math.sin(p[0]*.35),flujo=fl,brillos=40)
for _ in range(120):
    x=R.uniform(900,990);y=R.uniform(90,880); L+=recortar(mus,trazo([(x,y),(x+4,y+40),(x+7,y+80)],1.6,'#fbdccb' if R.uniform()<.5 else '#84292d',.4,'doble'))
for y in(170,362,556,750):
    c=disco(1068,y,40,62,-6); L+=sombra(c,8,12,6,op=.35); L+=pintar(Campo(c,16),rampa(HUE),380,1.8,6,20); i=disco(1068,y,24,44,-6); L+=pintar(Campo(i,14),rampa(['#7a3a30','#b06a55','#d9a088','#efcdb8']),260,1.4,5,12)
    for _ in range(26): 
        a=R.uniform(0,6.28);r=R.uniform(0,.8); L+=plano(disco(1068+22*r*math.cos(a),y+40*r*math.sin(a),R.uniform(1.5,3.5)),'#f3dcc8',.7)
# mama: piel y grasa
B=forma([(884,40),(806,92),(716,150),(610,218),(500,300),(400,384),(326,448),(292,488),(282,522),(292,566),(330,642),(402,738),(500,822),(612,872),(724,884),(814,858),(872,806),(888,740),(886,480),(886,250)],12)
L+=sombra(B,16,26,14); L+=pintar(Campo(B,24),rampa(PIE),1500,2,10,34)
I=B.buffer(-15).difference(Polygon([(0,470),(318,470),(318,575),(0,575)]).buffer(6)); L+=pintar(Campo(I,16),rampa(GRA),700,3,10,24,lambda p,v,q:.08+.2*v)
# lobulillos de grasa
cent=[]
for R0,R1,N in((25,33,5000),(17,24,6000),(10,15,9000)):
    for _ in range(N):
        p=(R.uniform(290,880),R.uniform(60,885)); r=R.uniform(R0,R1)
        if I.contains(Point(p).buffer(r*.72)) and all((p[0]-q[0])**2+(p[1]-q[1])**2>((r+q[2])*.84)**2 for q in cent): cent.append((*p,r))
for x,y,r in sorted(cent,key=lambda c:c[1]):
    g=forma([(x+r*R.uniform(.88,1.12)*math.cos(t),y+r*R.uniform(.84,1.08)*math.sin(t)) for t in np.linspace(0,6.28,8,endpoint=False)],6).intersection(I)
    if g.is_empty or g.geom_type!='Polygon': continue
    L+=recortar(I,sombra(g,2,4,3,'#6b3d10',.45)); L+=pintar(Campo(g,r*.75),rampa(GRA),70,1.6,5,14,lambda p,v,q:.12+.86*v,brillos=6)
# ligamentos de Cooper
for a,b in(((716,166),(880,150)),((560,272),(880,236)),((420,384),(660,352)),((372,682),(640,668)),((490,796),(880,730)),((700,866),(880,806))):
    m=((a[0]+b[0])/2,(a[1]+b[1])/2+R.uniform(-14,14)); q=curva([a,(a[0]*.7+b[0]*.3,m[1]+8),m,b],8)
    L+=trazo(q+[1,4],10,'#6b3d10',.4,'pluma',.1); L+=trazo(q,8.5,'#f2e4d6',1,'pluma',.18); L+=trazo(q-[0,2],2.4,'#ffffff',.7,'doble',.2)
    for k in(5,11,17):
        if k<len(q): s=(-1)**k; L+=trazo([q[k],q[k]+[14,s*12],q[k]+[22,s*30]],4,'#f2e4d6',.9,'punta')
# espacio retromamario
re=forma([(876,84),(893,84),(890,300),(891,480),(893,700),(896,890),(874,890),(884,700),(884,480),(882,260)],8); L+=pintar(Campo(re,9),rampa(LIG),420,1.6,5,40,flujo=lambda p:np.array([0.,1.]))
# glándula
def racimo(cx,cy,rad=40):
    P=[]
    for _ in range(900):
        t,q=R.uniform(0,6.28),rad*math.sqrt(R.uniform()); p=(cx+q*math.cos(t),cy+.86*q*math.sin(t))
        if all(math.hypot(p[0]-o[0],p[1]-o[1])>14.5 for o in P): P.append(p)
    ds=[disco(x,y,R.uniform(10.5,13.5)) for x,y in P]; s=sombra(unir(ds),5,8,6,'#4a1520',.5)+pintar(Campo(unir(ds).buffer(3),14),rampa(GLA),120,2,7,14,lambda p,v,q:.15+.3*v)
    for (x,y),g in sorted(zip(P,ds),key=lambda t:t[0][1]): s+=pintar(Campo(g,12),rampa(GLA),48,1.3,4.5,10,brillos=7)
    return s
lob=[((700,262),(500,392)),((768,392),(480,452)),((776,526),(470,522)),((760,664),(482,594)),((660,776),(490,664))]
for k,(f,c) in enumerate(lob):
    y0=506+k*7; dx,dy=f[0]-c[0],f[1]-c[1]; l=math.hypot(dx,dy); u=np.array([dx,dy])/l; n=np.array([-u[1],u[0]]); fin=np.array(f)-u*64; nodo=np.array(f)-u*150
    hojas=[np.array(f),np.array(f)-u*84+n*46,np.array(f)-u*96-n*46]
    for h in hojas[1:]:
        T=Tubo([(*(nodo-u*6),7),(*((nodo+h)/2+u*6),6.5),(*h,5)]); L+=pintar(Campo(T.silueta(),7),rampa(GLA),90,1.2,4,16)
    T=Tubo([(284,y0,4.5),(322,y0+(k-2)*3,5.5),(372,522+(c[1]-522)*.42,7.5),(*c,10),(*nodo,9.5),(*f,7)]); g=T.silueta(); L+=sombra(g,3,6,3,'#4a1520',.4); L+=pintar(Campo(g,11),rampa(GLA),460,1.6,5,24,brillos=46)
    for h,rr in zip(hojas,(44,36,36)): L+=recortar(I,racimo(*h,rr))
# pezón y areola
ar=B.difference(B.buffer(-13)).intersection(Polygon([(250,412),(372,412),(372,664),(250,664)]).buffer(18)); ARE=['#5e2a26','#8f4b41','#b8705f','#d79a85','#efc4b0']; L+=pintar(Campo(ar,11),rampa(ARE),420,1.6,6,18)
pe=forma([(304,484),(268,482),(240,492),(228,520),(238,548),(268,560),(304,560),(312,522)],10); L+=sombra(pe,4,8,6,op=.3); L+=pintar(Campo(pe,26,rugoso=.1,grano=5),rampa(ARE),420,1.6,6,16,brillos=20)
for k in range(5): L+=trazo([(228,506+k*7),(262,505+k*7),(310,504+k*8)],3.4,'#f4c6ba',.95,'pluma',.05)
for x,y in((330,446),(352,426),(318,622),(344,660)): L+=pintar(Campo(disco(x,y,6,5),6),rampa(ARE),24,1,3,6)
for a in (('conductos',470,522,'Conductos','izq'),('lobulillo',776,526,'Lobulillo','der'),('pezon',250,520,'Pezón','der'),
  ('piel',560,252,'Piel','izq'),('grasa',560,765,'Grasa','der'),('cooper',800,151,'Ligamento de Cooper','izq'),
  ('retro',889,620,'Espacio retromamario','izq'),('pectoral',945,430,'Pectoral mayor','izq'),('costilla',1068,362,'Costilla','izq')): L.punto(*a[:4],lado=a[4])
L.paso('El camino de la leche','Los lobulillos la producen y los conductos la llevan hasta el pezón.',(190,180,760,680),['lobulillo','conductos','pezon'])
L.paso('Lo que la rodea y la sostiene','La grasa determina el tamaño. Los ligamentos de Cooper van de la piel a la fascia.',(280,20,640,860),['piel','cooper','grasa'])
L.paso('Lo que hay detrás','El espacio retromamario permite que la mama se deslice sobre el pectoral.',(700,150,480,600),['retro','pectoral','costilla'])
L.guardar('mama',recorte=(190,20,990,960))
