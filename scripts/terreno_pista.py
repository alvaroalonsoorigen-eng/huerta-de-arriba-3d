"""Nivela la pista del frontón en la malla fina del terreno (public/data/terreno.bin). Ejecutar después de terreno_detalle.py. Se puede repetir."""
import json, os, struct, statistics
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = R + '/public/data/terreno.bin'
c = json.load(open(R + '/public/data/pueblo.json'))['terreno']['casco']; b = bytearray(open(B, 'rb').read()); n = c['nx'] * c['nz']; P = c['paso']
v = list(struct.unpack_from('<%dh' % n, b, c['offset']))
E, U, W = (-71.8, 140.8), (.770, .637), (.636, -.771)
def dentro(x, z): a = (x - E[0]) * U[0] + (z - E[1]) * U[1]; q = (x - E[0]) * W[0] + (z - E[1]) * W[1]; return -.8 <= a <= 45 and -.8 <= q <= 24.2
N = {}
for j in range(c['nz'] - 1):
    for i in range(c['nx'] - 1):
        x, z = c['x0'] + i * P, c['z0'] + j * P
        if any(dentro(x + p * .5, z + q * .5) for p in range(11) for q in range(11)):
            for k in ((i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1)): N[k] = v[k[1] * c['nx'] + k[0]]
dentro_ = [h for (i, j), h in N.items() if dentro(c['x0'] + i * P, c['z0'] + j * P)]
y = round(statistics.median(dentro_)); print('nodos', len(N), 'cota', y, 'dm; dentro', min(dentro_), 'a', max(dentro_), '; borde', sorted(N.values()))
for i, j in N: v[j * c['nx'] + i] = y
struct.pack_into('<%dh' % n, b, c['offset'], *v); open(B, 'wb').write(b)
