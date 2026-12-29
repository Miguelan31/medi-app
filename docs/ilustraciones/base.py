from kit import *
MUS=['#4a1520','#84292d','#b84a42','#d9786a','#efac97','#fbdccb']; TRO=['#5a1c25','#97383a','#c9645a','#e6998a','#f6c9b8','#fff0e6']
END=['#8d2f42','#c25d6c','#e6959a','#f9c8c2','#ffeae2']; CAV=['#3e0c18','#7a2434','#b04c58','#d98488']; OVA=['#7a4c42','#b98c7a','#dfc0ab','#f3e2d0','#fffaf2']
LUT=['#8a4d14','#c98324','#edb845','#ffe49a']; LIQ=['#4f7085','#8fb4bf','#e6f3f2']; EMB=['#8e4a2b','#cf8350','#f3bd84','#ffe9c4']; LIG=['#8f5a58','#c08a82','#dfb3a6','#f0d3c6','#fbeae0']; ART='#a92c2b'; VEN='#4a5f8c'
def vaso(L,p,w,col,osc='#3a0d12'):
    q=curva(p,10); L.__iadd__(trazo(q+[1.5,2.5],w*1.25,osc,.35,'pluma',.04)); L.__iadd__(trazo(q,w,col,.95,'pluma',.04)); L.__iadd__(trazo(q-[w*.16,w*.2],w*.3,'#ffd9cc',.5,'doble',.05)); return L

def fundir(cont,a,b,c=0,e=1):
    """Desvanece de a (visible) a b (transparente): lo que sigue fuera de la lámina."""
    i=_id('f'); return f'<linearGradient id="g{i}" gradientUnits="userSpaceOnUse" x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}"><stop offset="{c}" stop-color="#fff"/><stop offset="{e}" stop-color="#000"/></linearGradient><mask id="{i}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2400" height="2400"><rect x="-200" y="-200" width="2400" height="2400" fill="url(#g{i})"/></mask><g mask="url(#{i})">{cont}</g>'
def vasoS(p,w,col): 
    L=[]; 
    class A: 
        def __iadd__(s,x): L.append(x); return s
    vaso(A(),p,w,col); return ''.join(L)
from kit import _seguir,_id
__all__=[k for k in globals() if not k.startswith('__')]
