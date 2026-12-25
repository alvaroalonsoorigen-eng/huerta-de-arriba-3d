"""La foto aérea es de las obras del campo de fútbol. Alrededor del campo se cambia la tierra removida por prado, copiado del prado vecino.
Street View de marzo de 2025: hierba en la cuneta, al pie del talud y encima del corte. Parte siempre de versiones/antes-campo/mat.
uv run --no-project --with pillow --with numpy python scripts/prado_campo.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); x0, z0, an, al = json.load(open(R + '/src/mundo/orto.json'))['casco']
OBRA = [(-359, 152), (-342, 147), (-322, 141), (-290, 138), (-222, 122), (-214, 150), (-176, 172), (-195, 187), (-206, 210), (-231, 243), (-305, 259), (-317, 243), (-331, 210), (-351, 186)]
APARCA = [(-333.5, 165), (-318, 161), (-315.5, 200), (-327.3, 202.5)]  # zahorra: sigue siendo tierra
ERMITA = [(-131, -297), (-122.2, -296), (-97, -303.2), (-86, -302), (-84.4, -294.6), (-89, -288.4), (-95.4, -278.8), (-101.2, -270), (-104, -263), (-104, -256), (-103.3, -245), (-105.6, -243), (-105.9, -247), (-112, -247.5), (-119, -252), (-128, -275)]  # verde en la foto del Catastro
PRADO = (-212, 121, -183, 147)
for lado in (1024, 512):
    a = Image.open(f'{R}/versiones/antes-campo/mat/orto-{lado}.webp').convert('RGB'); W, H = a.size; k = W / an; f = lambda x, z: ((x - x0) * W / an, (z - z0) * H / al)
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([f(*p) for p in OBRA], fill=255); m = m.filter(ImageFilter.GaussianBlur(3.2 * k)); e = Image.new('L', (W, H)); ImageDraw.Draw(e).polygon([f(*p) for p in ERMITA], fill=255); m = np.maximum(np.asarray(m), np.asarray(e.filter(ImageFilter.GaussianBlur(1.6 * k)))); ap = Image.new('L', (W, H)); ImageDraw.Draw(ap).polygon([f(*p) for p in APARCA], fill=255); M = np.asarray(m, float) / 255 * (1 - np.asarray(ap.filter(ImageFilter.GaussianBlur(0.5 * k)), float) / 255)
    A = np.asarray(a, float); u0, v0 = f(*PRADO[:2]); u1, v1 = f(*PRADO[2:]); q = A[int(v0):int(v1), int(u0):int(u1)]; base = np.median(q.reshape(-1, 3), 0)
    rn = np.random.default_rng(5); g = rn.normal(size=(H // 8, W // 8)) * 127
    ruido = lambda r: (lambda y: (y - y.mean()) / y.std())(np.asarray(Image.fromarray(np.clip(128 + rn.normal(size=(H, W)) * 60, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * k)), float))
    t = (4 * ruido(0.3) + 4 * ruido(0.9) + 3 * ruido(2.5))[..., None]
    n = Image.fromarray(np.clip(128 + g, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(k * 0.9)).resize((W, H), 3); N = np.asarray(n, float); N = (N - N.mean()) / N.std()
    P = (base + 0.8 * t) * (1 + 0.06 * N[..., None]) + np.stack([N * 3, N * 0.5, N], -1)
    # Los verdes que ya había se quedan: solo cambia lo que no es hierba (tierra, escollera y sombra).
    v = A[..., 1] - np.maximum(A[..., 0], A[..., 2]); w = M * (1 - 0.6 * np.clip((v - 2) / 8, 0, 1)); w = np.asarray(Image.fromarray((w * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2 * k)), float) / 255
    o = Image.fromarray(np.clip(A * (1 - w[..., None]) + P * w[..., None], 0, 255).astype('uint8')); o.save(f'{R}/public/mat/{lado}/orto.webp', quality=82 if lado == 512 else 80, method=6)
    print(lado, os.path.getsize(f'{R}/versiones/antes-campo/mat/orto-{lado}.webp'), os.path.getsize(f'{R}/public/mat/{lado}/orto.webp'), base)
