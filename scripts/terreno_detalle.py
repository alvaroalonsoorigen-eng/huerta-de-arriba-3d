"""Afina el relieve del IGN en dos sitios: excava el cauce del río Tejero junto al puente y nivela la explanada del campo de fútbol,
que es posterior al vuelo. Siempre parte de la copia original (data/raw/terreno-original.bin), así que se puede repetir."""
import json, math, os, shutil, struct
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B, O, J = R + '/public/data/terreno.bin', R + '/data/raw/terreno-original.bin', R + '/public/data/pueblo.json'
if not os.path.exists(O): shutil.copy(B, O)
d = json.load(open(J)); c = d['terreno']['casco']; b = bytearray(open(O, 'rb').read()); P = c['paso']
v = list(struct.unpack_from('<%dh' % (c['nx'] * c['nz']), b, c['offset'])); v0 = v[:]
RIO = [(-120.7, 72.8), (-93.8, 83.4), (-70, 81), (-59, 83.4), (-54, 85.3), (-49.5, 87.4), (-42, 93.3), (-38.5, 97), (-34.5, 102), (-30.5, 108.5), (-26, 115.5), (-20, 124), (-10, 134), (8, 150), (53.5, 195.9)]
CAMPO = [(-317, 161), (-231, 141), (-218, 200), (-315, 226)]; APARCA = [(-334, 164), (-317, 159), (-315, 202), (-328, 203)]; ESQUINA = [(-328, 200), (-315, 200), (-315, 226)]; ENTRADA = [(-316, 151.5), (-299, 151), (-303, 158), (-315, 161)]
def seg(x, z, a, e):
    l = (e[0] - a[0]) ** 2 + (e[1] - a[1]) ** 2; t = max(0, min(1, ((x - a[0]) * (e[0] - a[0]) + (z - a[1]) * (e[1] - a[1])) / l)); return math.hypot(a[0] + (e[0] - a[0]) * t - x, a[1] + (e[1] - a[1]) * t - z)
def dentro(x, z, r):
    k = False
    for i in range(len(r)):
        (ax, az), (bx, bz) = r[i], r[i - 1]
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: k = not k
    return k
fuera = lambda x, z, r: 0 if dentro(x, z, r) else min(seg(x, z, r[i - 1], r[i]) for i in range(len(r)))
NIVEL = 7.0
# Bajo el tablero, el cruce y la explanada el terreno va del todo hundido junto al agua: así no asoman picos de hierba entre los muros.
TAPADO = [[[-49.8, 68.6], [-46.9, 76], [-45.4, 81], [-45.2, 84.6], [-51, 89.9], [-53.4, 90.6], [-60, 91.3], [-72, 93.6], [-72, 98.8], [-66.5, 98.9], [-57.5, 98], [-50, 97], [-44.5, 95.7], [-38.2, 91.9], [-36, 89.6], [-31, 89.6], [-19, 96.8], [-15.6, 91.8], [-24, 85.6], [-29.6, 81], [-32.6, 78.2], [-30.9, 73.4], [-29.8, 64.6], [-31.4, 62.4], [-36.9, 65], [-40.6, 67.1], [-45.1, 70.1], [-46.2, 68.9]], [[-47.4, 74], [-45.2, 81], [-45, 84.9], [-46.6, 84.5], [-51.2, 83.6], [-55.4, 81.7], [-60, 79.7], [-61, 76], [-56, 71]]]
for j in range(c['nz']):
    for i in range(c['nx']):
        x, z, k = c['x0'] + i * P, c['z0'] + j * P, j * c['nx'] + i
        if -125 < x < 58 and 60 < z < 205:
            q = min(seg(x, z, RIO[n], RIO[n + 1]) for n in range(len(RIO) - 1)); fin = min(1, (x + 122) / 25, (54 - x) / 25)
            v[k] -= round(23 * max(0, min(1, (6.2 - q) / 4.4)) * max(0, fin))
            if -64 < x < -34 and q < 8 and min(fuera(x, z, r) for r in TAPADO) < 1.6: v[k] = v0[k] - 23
        if x < -200 and 135 < z < 240:
            if min(fuera(x, z, CAMPO), fuera(x, z, APARCA), fuera(x, z, ESQUINA)) < 5: v[k] = round(NIVEL * 10)
            elif dentro(x, z, ENTRADA): v[k] = round(NIVEL * 10) - 2
struct.pack_into('<%dh' % len(v), b, c['offset'], *v); open(B, 'wb').write(b)
# Relieve original de la zona del río: lo usan el tablero del puente y el nivel del agua.
i0, i1, j0, j1 = [round((q - o) / P) for q, o in ((-130, c['x0']), (65, c['x0']), (55, c['z0']), (210, c['z0']))]
json.dump({'x0': c['x0'] + i0 * P, 'z0': c['z0'] + j0 * P, 'paso': P, 'nx': i1 - i0 + 1, 'nz': j1 - j0 + 1, 'v': [v0[j * c['nx'] + i] for j in range(j0, j1 + 1) for i in range(i0, i1 + 1)], 'eje': [q for p in RIO for q in p]}, open(R + '/src/mundo/rio.json', 'w'))
for q in d['cauces']:
    if q.get('nombre') == 'Río Tejero':
        p = [q['p'][k:k + 3] for k in range(0, len(q['p']), 3)]
        i = next(k for k, a in enumerate(p) if abs(a[0] - 53.5) < .1); f = next(k for k, a in enumerate(p) if abs(a[0] + 120.7) < .1)
        q['p'] = [w for a in p[:i] + [[x, 0, z] for x, z in reversed(RIO)] + p[f + 1:] for w in a]
n = len(d['arboles']); TALUD = [(-340, 150), (-225, 132), (-205, 215), (-318, 246)]; CEM = [(-159, 264), (-126, 262), (-126, 285), (-160, 285)]; ERMITA = [(-126, -296), (-96, -304), (-84, -300), (-90, -286), (-118, -286)]
d['arboles'] = [a for a in d['arboles'] if math.dist(a[:2], (-29, 96)) > 7.5 and not dentro(a[0], a[1], TALUD) and not dentro(a[0], a[1], CEM) and not dentro(a[0], a[1], ERMITA) and min(seg(a[0], a[1], RIO[k], RIO[k + 1]) for k in range(len(RIO) - 1)) > 3]
for i, (nom, x, z) in enumerate([('Campo de fútbol', -266, 180), ('Cementerio', -140, 272), ('Camino de la ermita', -102, -255)]):
    if not any(q['nombre'] == nom for q in d['pois']): d['pois'].append({**d['pois'][3], 'nombre': nom, 'x': x, 'z': z, 'osm': 'propio/%d' % i})
json.dump(d, open(J, 'w'), ensure_ascii=False, separators=(',', ':')); print('relieve listo; árboles', n, '->', len(d['arboles']))
