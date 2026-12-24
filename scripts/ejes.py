"""Trazado y ancho de las calles que OpenStreetMap no dibuja donde las enseña la foto aérea del IGN. Se puede repetir sin acumular.
Uso: python3 scripts/ejes.py   (después de retocar.py)"""
import json, math, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/public/data/pueblo.json'
d = json.load(open(P)); C = d['calles']; por = {}
for c in C: por.setdefault(c['id'], []).append(c)
def traza(c, l):
    """Nuevo trazado (x, z); la cota se toma del punto más cercano del trazado anterior."""
    v = [c['p'][k:k + 3] for k in range(0, len(c['p']), 3)]
    c['p'] = [w for x, z in l for w in (x, min(v, key=lambda q: math.dist((q[0], q[2]), (x, z)))[1], z)]
def reparte(i, *tramos):
    """Parte una calle en tramos de ancho distinto: (ancho o None para dejar el suyo, puntos)."""
    if len(por[i]) > 1: return
    a = por[i][0]; n = C.index(a); sal = []
    for an, l in tramos: b = json.loads(json.dumps(a)); traza(b, l); b['ancho'] = an or a['ancho']; sal.append(b)
    C[n:n + 1] = sal
# San Juan pasa al norte del muro, no por dentro de los huertos. Junto a la esquina de 3230909 solo quedan unos 2 m entre la casa y el muro.
reparte(309075196, (3, [(-128.2, -97.3), (-98, -92.6), (-90, -91.2), (-87, -90.55)]), (2, [(-87, -90.55), (-84.5, -90), (-81.5, -89.55), (-77.5, -89.55), (-75, -90.2)]), (3, [(-75, -90.2), (-65, -92.5), (-52.5, -94.1)]))
for c in por[162096255]: traza(c, [(10, -135.9), (2.9, -129), (-2, -126.3), (-4.5, -126.3), (-17, -121.4), (-26, -117.2), (-31.5, -114.8), (-34.5, -112.6), (-43.2, -105.2)])
# Callejones entre huertos y entre casas.
for c in por[162096240]: c['ancho'] = 1.8
for c in por[162096244]: traza(c, [(-26.5, -150.1), (-28.6, -141), (-29.9, -130), (-30.6, -118), (-30.8, -114.6)]); c['ancho'] = 2.2
# La calle ancha acaba hacia x 3; de ahí al oeste es un callejón de unos 2,5 m.
reparte(162096252, (None, [(12.97, -47.7), (12.5, -48.6), (11, -56.3), (3, -62.7)]), (2.5, [(3, -62.7), (-8.1, -65.3), (-34.4, -65.4)]))
# Anchos medidos de muro a muro sobre la foto aérea, solo en el tramo que se ha medido.
reparte(162096249, (None, [(88.5, 47.5), (74, 52.45), (72.5, 53.2), (71, 54.5), (69, 56), (65.5, 57.9), (63.6, 59.3), (59.9, 59.5)]), (4, [(59.9, 59.5), (55.2, 61.6), (47, 70.1), (42.6, 74.6), (39.8, 78.5)]))
reparte(162096226, (None, [(128.6, 156.8), (113.6, 143.8), (102.9, 135.9), (90.9, 130.7), (68.4, 120), (63.9, 114.4), (57.6, 105)]), (4.8, [(57.6, 105), (54.9, 101), (39.8, 78.5)]), (None, [(39.8, 78.5), (34.6, 77.5), (28.2, 68.9), (21.5, 61.4), (21.3, 58.7), (12.2, 45.4), (4.4, 36.1), (-1.3, 27.5)]))
reparte(162096225, (None, [(-80.2, -140.4), (-79, -139.2), (-67.5, -107.5), (-64, -101), (-60.7, -97), (-42.5, -90.6), (-33.8, -89), (-32.4, -85), (-28.1, -85.8), (-19.9, -89.7)]), (4.5, [(-19.9, -89.7), (-10, -98.5), (-6, -106), (-1, -112.2), (13.7, -119), (23.8, -125.9)]))
reparte(162096224, (None, [(50.1, 20.3), (58, 24.2), (67.9, 30.3), (74.5, 31.6), (85.3, 41.6), (91.9, 53.9), (91.4, 63.5)]), (3.2, [(91.4, 63.5), (91.2, 66), (89.9, 78.4), (89.5, 82.2), (85.7, 91.5), (77.4, 107.5)]), (None, [(77.4, 107.5), (71.2, 116.1)]), (None, [(67.9, 124), (67.1, 129.7), (69.44, 146.13)]))
def desvia(i, a, b, l):
    """Cambia los puntos que van del más cercano a `a` hasta el más cercano a `b` (incluidos) por los de `l`."""
    for c in por[i]:
        v = [(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]
        if all(q in v for q in l): return
        j, k = (min(range(len(v)), key=lambda n: math.dist(v[n], q)) for q in (a, b)); traza(c, v[:j] + l + v[k + 1:])
# Ejes que cruzaban por dentro de casas: van por el paso libre que dejan las plantas del Catastro.
desvia(120141040, (-115.6, -52.5), (-95.8, -48.6), [(-115.6, -52.6), (-112.4, -50.6), (-97, -50.1), (-94, -49.3)])
desvia(26780076, (-40.6, -0.2), (-46, -10.7), [(-39.6, 2), (-42.4, -1), (-45.5, -7.1), (-46.3, -10.7)])
desvia(162096235, (10.8, -137.8), (5.7, -141.7), [(23.8, -125.9), (18.5, -129.5), (10, -135.9), (6, -139.5), (4.6, -141)])
desvia(162096243, (-2, 75.7), (-2, 75.7), [(21, 62.9), (17.8, 64.65), (9.5, 68.85), (5.5, 70.9), (-2.2, 75.3), (-4.4, 74.6), (-5.7, 72.4)])
# De (20, 63) a (-2, 75) solo hay una rendija de unos 0,6 m entre casas: no es calle. Queda el tramo del oeste.
for c in por[162096243]: traza(c, [(-2.2, 75.3), (-4.4, 74.6), (-5.7, 72.4), (-13.8, 57.6), (-22, 53.2)])
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print('ejes:', len(C), 'tramos de calle; trece calles colocadas según la foto aérea')
