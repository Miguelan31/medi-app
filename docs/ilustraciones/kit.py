"""Kit de dibujo: siluetas orgánicas, volumen, pincelada, tinta, tonos duros y papel, en SVG.

Uso mínimo:
    from kit import *
    L = Lienzo(1200, 1000)
    g = forma([(300,300),(520,240),(640,420),(480,600),(280,520)])
    L += pintar(Campo(g, 60), rampa(['#4a1520','#b84a42','#efac97','#fbdccb']), 900, 3, 12, 34)
    L.punto('capsula', 480, 420, 'Cápsula')      # rótulo para la app, no se dibuja
    L.guardar('pieza')                            # pieza.svg + pieza.json
Requiere: numpy, scipy, shapely, pillow (tonos() además contourpy).
"""
import base64, json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as _edt, gaussian_filter as _gf
from shapely.affinity import rotate as girar, scale as escalar, translate as mover
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union as unir

R = np.random.default_rng(7)
def semilla(n):
    """Cambia el azar: mismo número, mismo dibujo."""
    R.bit_generator.state = np.random.default_rng(n).bit_generator.state
_n = [0]
def _id(p='k'):
    _n[0] += 1; return f'{p}{_n[0]}'

# ---------- geometría ----------
def curva(p, n=14, cerrada=False):
    """Curva suave que pasa por los puntos (admite una 3a columna: grosor)."""
    p = np.array(p, float); m = len(p); out = []
    ix = (lambda i: p[i % m]) if cerrada else (lambda i: p[min(max(i, 0), m-1)])
    for i in range(m if cerrada else m-1):
        a, b, c, d = ix(i-1), ix(i), ix(i+1), ix(i+2)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not cerrada: out.append(p[-1])
    return np.array(out)
def normales(q):
    t = np.gradient(q[:, :2], axis=0); t /= np.linalg.norm(t, axis=1)[:, None]+1e-9
    return t, np.stack([t[:, 1], -t[:, 0]], 1)
def forma(p, n=14): return Polygon(curva(p, n, True)).buffer(0)
def simetrica(mitad, cx, n=14):
    """Silueta simétrica a partir de su mitad derecha, con x medida desde el eje."""
    return forma([(cx+x, y) for x, y in mitad]+[(cx-x, y) for x, y in mitad[::-1] if x > 0], n)
def espejo(g, cx): return escalar(g, -1, 1, origin=(cx, 0))
def disco(x, y, r, ry=None, ang=0): return girar(escalar(Point(x, y).buffer(1, 48), r, ry or r), ang)
def d(p, cerrar=True): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x, y in np.array(p)[:, :2])+('Z' if cerrar else '')
def dg(g):
    s = ''
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'Polygon' or q.is_empty: continue
        s += d(list(q.exterior.coords)[:-1])+''.join(d(list(i.coords)[:-1]) for i in q.interiors)
    return s
class Tubo:
    """Forma alargada con eje y grosor variable: tallos, brazos, vasos, conductos. Puntos (x, y, radio)."""
    def __init__(s, ctrl, n=24): s.q = curva(ctrl, n); s.t, s.n = normales(s.q); s.N = len(s.q)
    def en(s, i, k):
        """Punto sobre el tubo: i a lo largo (0..N-1), k a lo ancho (-1..1)."""
        i = min(max(i, 0), s.N-1.001); j = int(i); f = i-j
        q = s.q[j]*(1-f)+s.q[j+1]*f; n = s.n[j]*(1-f)+s.n[j+1]*f
        return q[:2]+n*q[2]*k
    def linea(s, i0, i1, k, m=9): return [s.en(i, k) for i in np.linspace(i0, i1, m)]
    def silueta(s, puntas=(1, 1)):
        a = s.q[:, :2]+s.n*s.q[:, 2:3]; b = s.q[:, :2]-s.n*s.q[:, 2:3]
        g = [Polygon([a[i], a[i+1], b[i+1], b[i]]).buffer(.4) for i in range(s.N-1)]
        if puntas[1]: g.append(Point(s.q[-1, :2]).buffer(s.q[-1, 2]))
        if puntas[0]: g.append(Point(s.q[0, :2]).buffer(s.q[0, 2]))
        return unir(g)

# ---------- color ----------
def rgb(c): return np.array([int(c[i:i+2], 16) for i in (1, 3, 5)], float)
def hexa(c): return '#%02x%02x%02x' % tuple(int(min(255, max(0, v))) for v in c)
def rampa(cols):
    """De sombra a luz. Cambia el TONO, no solo la claridad: sombra fría, luz cálida o al revés."""
    C = [rgb(c) for c in cols]
    def f(v, j=0):
        v = min(max(float(v), 0), .9999)*(len(C)-1); i = int(v)
        return hexa(C[i]+(C[i+1]-C[i])*(v-i)+(R.normal(0, j, 3) if j else 0))
    return f

# ---------- trazo ----------
def plano(g, color, op=1, extra=''): return f'<path d="{dg(g)}" fill="{color}"'+(f' opacity="{op}"' if op < 1 else '')+f' {extra}/>'
def trazo(p, w, color, op=1, perfil='doble', irreg=.12):
    """Línea de grosor vivo. perfil: doble (afina en ambas puntas), punta, seco (pincel), pluma."""
    q = np.array(p, float)[:, :2]
    if len(q) < 9: q = curva(q, max(3, 12//(len(q)-1)))
    _, n = normales(q); u = np.linspace(0, 1, len(q)); s = np.sin(np.pi*u)
    f = {'doble': s**.6, 'punta': (1-u)**.8, 'seco': np.minimum(1, np.minimum(u, 1-u)*7+.15), 'pluma': .35+.65*s**.8}[perfil]
    a = w/2*f*(1+R.normal(0, irreg, len(q))); b = w/2*f*(1+R.normal(0, irreg, len(q)))
    o = f' opacity="{op:.2f}"' if op < 1 else ''
    return f'<path d="{d(np.vstack([q+n*a[:, None], (q-n*b[:, None])[::-1]]))}" fill="{color}"{o}/>'
def recortar(g, cont):
    i = _id('r'); return f'<clipPath id="{i}"><path d="{dg(g)}"/></clipPath><g clip-path="url(#{i})">{cont}</g>'

# ---------- volumen ----------
class Campo:
    """Infla una silueta: da luz (v), distancia al borde (dist) y dirección de pincelada (flujo).
    D: ancho del borde redondeado (pequeño = pieza cortada con canto; ~medio ancho = cuerpo redondo).
    rugoso/grano: relieve de la superficie. luz: dirección (x, y, z), la MISMA en toda la escena."""
    LUZ = (-.5, -.62, .6)
    def __init__(s, g, D=40, luz=None, rugoso=0, grano=6, paso=2, seed=1):
        s.g = g; x0, y0, x1, y1 = g.bounds; paso = 1 if min(x1-x0, y1-y0) < 90 else paso; s.p = paso
        s.o = np.array([x0-8, y0-8]); w, h = int((x1-x0+16)/paso)+1, int((y1-y0+16)/paso)+1
        im = Image.new('L', (w, h)); dr = ImageDraw.Draw(im); f = lambda r: [tuple((np.array(c[:2])-s.o)/paso) for c in r.coords]
        for q in getattr(g, 'geoms', [g]):
            if q.geom_type != 'Polygon': continue
            dr.polygon(f(q.exterior), fill=255)
            for i in q.interiors: dr.polygon(f(i), fill=0)
        m = np.array(im) > 0; dd = _edt(m)*paso; u = np.clip(dd/D, 0, 1); H = np.sqrt(np.clip(1-(1-u)**2, 0, 1))*D
        if rugoso: H = H+_gf(np.random.default_rng(seed).normal(0, 1, H.shape), grano/paso)*rugoso*grano*3
        H = _gf(H, 3/paso); gy, gx = np.gradient(H, paso); n = np.sqrt(gx**2+gy**2+1); N = np.stack([-gx/n, -gy/n, 1/n], -1)
        Lz = np.array(luz or s.LUZ, float); Lz /= np.linalg.norm(Lz); hv = Lz+[0, 0, 1]; hv /= np.linalg.norm(hv)
        s.v = np.clip(N@Lz, 0, 1); s.brillo = np.clip(N@hv, 0, 1); s.dist = dd; s.fy, s.fx = np.gradient(_gf(dd, 8/paso))
        yy, xx = np.nonzero(m); s.pts = np.stack([xx, yy], 1)
    def en(s, a, p): x, y = ((np.array(p)-s.o)/s.p).astype(int); return a[min(max(y, 0), a.shape[0]-1), min(max(x, 0), a.shape[1]-1)]
    def flujo(s, p): x, y = s.en(s.fx, p), s.en(s.fy, p); n = math.hypot(x, y); return np.array([-y/n, x/n]) if n > .12*s.p else np.array([0., 1.])  # en el eje central no hay dirección
    def azar(s): return s.pts[R.integers(len(s.pts))]*s.p+s.o+R.uniform(0, s.p, 2)
def _seguir(F, p, l, ang, fl):
    a = [np.array(p, float)]; ca, sa = math.cos(ang), math.sin(ang)
    for _ in range(5):
        x, y = fl(a[-1]); f = np.array([x*ca-y*sa, x*sa+y*ca])
        if len(a) > 1 and np.dot(f, a[-1]-a[-2]) < 0: f = -f
        a.append(a[-1]+f*l/5)
    return a

# ---------- acabados ----------
def pintar(F, rf, n, w0, w1, largo, mod=None, op=.9, ang=0, flujo=None, brillos=0, color_brillo='#fff6ec', jit=4, dureza=40):
    """PINTADO. n pinceladas de w1 (gruesas) a w0 (finas) que siguen la forma.
    mod(p, v, dist) -> v ajusta la luz por zona (corte, sombra propia, foco). brillos: superficie húmeda o pulida."""
    s = plano(F.g, rf(.45)); fl = flujo or F.flujo
    e = max(3, w1*.7); x0, y0, x1, y1 = F.g.bounds          # capa de cobertura: que no quede base a la vista
    for x in np.arange(x0, x1+e, max(e, largo*.45)):
        for y in np.arange(y0, y1+e, e):
            p = np.array([x, y])+R.uniform(-e/3, e/3, 2)
            if F.en(F.dist, p) <= 0: continue
            v = F.en(F.v, p); v = mod(p, v, F.en(F.dist, p)) if mod else v
            s += trazo(_seguir(F, p, largo*.8, ang, fl), w1*1.15, rf(v, jit), 1, 'seco')
    for m in range(n):
        f = m/n; p = F.azar(); v = max(0, F.en(F.v, p)+R.normal(0, .035))
        if mod: v = mod(p, v, F.en(F.dist, p))
        s += trazo(_seguir(F, p, largo*(1.3-.7*f)*R.uniform(.6, 1.3), ang, fl), (w1+(w0-w1)*f)*R.uniform(.7, 1.3), rf(v, jit), op, 'seco')
    for _ in range(int(brillos)):
        p = F.azar(); q = F.en(F.brillo, p)**dureza
        if q > .55: s += trazo(_seguir(F, p, largo*R.uniform(.3, .8), ang, fl), R.uniform(1.2, 3.2), color_brillo, .35+.5*q)
    return recortar(F.g, s)
def tonos(F, cols, umbrales, salpicado=400, mod=None, seed=1):
    """GRÁFICO. Planos de tono con borde duro y seco. len(cols) == len(umbrales)+1."""
    import contourpy
    r = np.random.default_rng(seed); v = _gf(F.v, 1.6)
    if mod: yy, xx = np.mgrid[0:v.shape[0], 0:v.shape[1]]; v = mod(xx*F.p+F.o[0], yy*F.p+F.o[1], v, F.dist)
    v = v+_gf(r.normal(0, 1, v.shape), 1.2)*.05+_gf(r.normal(0, 1, v.shape), (2, 5))*.12
    s = plano(F.g, cols[0]); cg = contourpy.contour_generator(z=v, fill_type='OuterCode')
    for t, c in zip(umbrales, cols[1:]):
        dd = ''
        for p, co in zip(*cg.filled(t, 9)):
            for (x, y), k in zip(p*F.p+F.o, co): dd += 'Z' if k == 79 else ('M' if k == 1 else 'L')+f'{x:.1f} {y:.1f}'
        s += f'<path d="{dd}" fill="{c}" fill-rule="evenodd"/>'
        for _ in range(salpicado):
            p = F.azar(); q = F.en(v, p)-t
            if -.13 < q < 0 and R.uniform() < 1+q/.13: s += f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{R.uniform(.5, 2.2):.1f}" fill="{c}"/>'
    return recortar(F.g, s)
def contorno(g, w=6, color='#1b1a3a'):
    """TINTA. Contorno más grueso abajo a la derecha (lado de sombra)."""
    s = ''
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'Polygon' or q.is_empty: continue
        l = q.exterior.length; k = max(12, int(l/7)); c = np.array([q.exterior.interpolate(j/k*l).coords[0] for j in range(k+1)])
        _, n = normales(c); e = n if q.exterior.is_ccw else -n
        ww = w*(.45+.75*np.clip(e[:, 1]+.2+e[:, 0]*.3, 0, 1)); j = R.normal(0, .35, c.shape)
        s += f'<path fill-rule="evenodd" fill="{color}" d="{d(c+n*ww[:, None]/2+j)}{d(c-n*ww[:, None]/2+j)}"/>'
    return s
def trama(F, n, w, color='#1b1a3a', hasta=.42, largo=26, ang=math.pi/2):
    """TINTA. Rayado que cruza la forma solo donde hay sombra."""
    s = ''
    for _ in range(n):
        p = F.azar(); v = F.en(F.v, p)
        if v < hasta*R.uniform(.55, 1.1): s += trazo(_seguir(F, p, largo*(1.4-v), ang, F.flujo), w*R.uniform(.7, 1.2), color, 1, 'punta')
    return recortar(F.g, s)
def tinta_plana(g, color, dx=6, dy=5):
    """TINTA. Color desregistrado, como una impresión de pocas tintas."""
    return f'<path d="{dg(g)}" fill="{color}" transform="translate({dx} {dy})" style="mix-blend-mode:multiply"/>'
def papel(g, c1, c2=None, z=1):
    """PAPEL. Hoja recortada; z de 0 (rasante) a 3 (muy separada)."""
    f, df = c1, ''
    if c2: i = _id('g'); f = f'url(#{i})'; df = f'<linearGradient id="{i}" x2=".35" y2="1"><stop stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
    return f'{df}<g filter="url(#papel{z})"><path d="{dg(g)}" fill="{f}"/><path d="{dg(g)}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6"/></g>'
def sombra(g, dx=30, dy=36, desenfoque=14, color='#0a1418', op=.32):
    """Sombra proyectada: ancla la pieza. Casi negra para que no brille sobre fondo oscuro. Va en la dirección contraria a la luz."""
    return f'<path d="{dg(g)}" fill="{color}" opacity="{op}" transform="translate({dx} {dy})" filter="url(#b{desenfoque})"/>'

def suave(minimo=.42, rango=.55):
    """mod para piel y superficies delicadas: comprime la sombra para que no ensucie."""
    return lambda p, v, d: minimo+rango*v

class Lienzo:
    def __init__(s, w, h): s.w, s.h, s.c, s.df, s.pts, s.pasos = w, h, [], '', [], []
    def __iadd__(s, x): s.c.append(x); return s
    def fuente(s, familia, archivo, estilo='normal'):
        b = base64.b64encode(open(archivo, 'rb').read()).decode()
        s.df += f'<style>@font-face{{font-family:"{familia}";font-style:{estilo};font-weight:200 800;src:url(data:font/woff2;base64,{b})}}</style>'
    def punto(s, id, x, y, nombre, nota='', lado='der'): s.pts.append(dict(id=id, x=x, y=y, nombre=nombre, nota=nota, lado=lado))
    def paso(s, titulo, texto, foco, puntos=()): s.pasos.append(dict(titulo=titulo, texto=texto, foco=list(foco), puntos=list(puntos)))
    def grano(s, op=.42):
        """Solo con fondo pintado: sobre transparente mancha el recorte."""
        s += f'<rect width="{s.w}" height="{s.h}" filter="url(#grano)" style="mix-blend-mode:soft-light" opacity="{op}"/>'
    def guardar(s, nombre, recorte=None):
        """nombre.svg y, si hay puntos, nombre.json con coordenadas 0..1 respecto a la imagen exportada."""
        x0, y0, w, h = recorte or (0, 0, s.w, s.h)
        fs = ''.join(f'<filter id="b{k}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="{k}"/></filter>' for k in (2, 3, 6, 14, 26))
        for z, (a, b, e, q) in enumerate(((1, 1.5, 1, .35), (2, 4, 2.5, .38), (5, 9, 7, .4), (9, 17, 13, .45))): fs += f'<filter id="papel{z}" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="{a}" dy="{b}" stdDeviation="{e}" flood-color="#1c0b45" flood-opacity="{q}"/></filter>'
        fs += '<filter id="grano" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/><feColorMatrix type="saturate" values="0"/></filter>'
        open(nombre+'.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {w} {h}" width="{w}" height="{h}"><defs>{fs}{s.df}</defs>{"".join(s.c)}</svg>')
        if s.pts:
            n = lambda x, y: (round((x-x0)/w, 4), round((y-y0)/h, 4)); P = []
            for p in s.pts: q = dict(p); q['x'], q['y'] = n(p['x'], p['y']); P.append(q)
            S = [dict(p, foco=[*n(*p['foco'][:2]), round(p['foco'][2]/w, 4), round(p['foco'][3]/h, 4)]) for p in s.pasos]
            json.dump(dict(imagen=nombre.split('/')[-1]+'.webp', ancho=w, alto=h, puntos=P, pasos=S), open(nombre+'.json', 'w'), ensure_ascii=False, indent=1)
