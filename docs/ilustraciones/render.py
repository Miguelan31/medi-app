"""Convierte SVG a PNG de revisión y WebP de entrega.
python render.py pieza.svg [--escala 2] [--calidad 86] [--hoja]
--dorado: además crea pieza_oro.webp, la versión metálica de cualquier pieza (estado completado).
--hoja: además crea pieza_hoja.png con la pieza sobre claro, sobre oscuro, a tamaño de celular y en gris."""
import argparse, os, re
from PIL import Image
a = argparse.ArgumentParser(); a.add_argument('svg', nargs='+'); a.add_argument('--escala', type=float, default=2); a.add_argument('--calidad', type=int, default=86); a.add_argument('--hoja', action='store_true'); a.add_argument('--dorado', action='store_true'); a = a.parse_args()
def png(f, out, w, h):
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b = p.chromium.launch(); g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=a.escala)
            g.goto('file://'+os.path.abspath(f)); g.screenshot(path=out, omit_background=True); b.close()
    except ImportError:
        raise SystemExit('Falta Playwright: pip install playwright && playwright install chromium (rsvg y cairosvg no respetan todos los filtros)')
for f in a.svg:
    s = open(f).read(600); w, h = (int(float(re.search(k+r'="([\d.]+)"', s).group(1))) for k in (' width', ' height')); n = f[:-4]
    png(f, n+'.png', w, h); im = Image.open(n+'.png').convert('RGBA'); im.save(n+'.webp', quality=a.calidad, method=6)
    print(n, im.size, 'svg', os.path.getsize(f)//1024, 'KB | webp', os.path.getsize(n+'.webp')//1024, 'KB')
    if a.dorado:
        import numpy as np
        q = np.asarray(im).astype(float); l = q[..., :3]@[.299, .587, .114]; m = q[..., 3] > 200; lo, hi = np.percentile(l[m], [2, 98]); u = np.clip((l-lo)/(hi-lo), 0, 1)
        C = np.array([[60, 32, 6], [138, 88, 16], [205, 150, 40], [241, 205, 100], [255, 247, 210]], float); xs = np.linspace(0, 1, 5)
        o = np.stack([np.interp(u, xs, C[:, k]) for k in range(3)], -1); s_ = (q[..., 3:]/255)**3; o = o*s_+q[..., :3]*(1-s_)
        g = Image.fromarray(np.dstack([o, q[..., 3]]).astype('uint8'), 'RGBA'); g.save(n+'_oro.png'); g.save(n+'_oro.webp', quality=a.calidad, method=6)
    if a.hoja:
        k = 700/max(im.size); t = im.resize((int(im.width*k), int(im.height*k))); W, H = t.size; o = Image.new('RGB', (W*2, H*2), '#f4f3ef')
        o.paste('#14181d', (W, 0, W*2, H)); o.paste(t, (0, 0), t); o.paste(t, (W, 0), t)
        m = im.resize((max(1, int(W*.22)), max(1, int(H*.22)))); o.paste(m, (30, H+30), m); m2 = im.resize((48, max(1, int(48*im.height/im.width)))); o.paste(m2, (60+m.width, H+30), m2)
        b = Image.new('RGBA', t.size, '#f4f3ef'); b.alpha_composite(t); o.paste(b.convert('L').convert('RGB'), (W, H)); o.save(n+'_hoja.png')
