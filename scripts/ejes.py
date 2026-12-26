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
    """Parte una calle en tramos de ancho distinto: (ancho o None para dejar el suyo, puntos). Si ya estaba partida, la rehace."""
    v = por[i]; n = C.index(v[0]); a = json.loads(json.dumps(v[0])); ancho = max(c['ancho'] for c in v); a['p'] = [w for c in v for w in c['p']]; sal = []
    for an, l in tramos: b = json.loads(json.dumps(a)); traza(b, l); b['ancho'] = an or ancho; sal.append(b)
    for c in v: C.remove(c)
    C[n:n] = sal; por[i] = sal
# San Juan pasa al norte del muro, no por dentro de los huertos. Junto a la esquina de 3230909 solo quedan unos 2 m entre la casa y el muro.
reparte(309075196, (3, [(-128.2, -97.3), (-98, -92.6), (-90, -91.2), (-87, -90.55)]), (2, [(-87, -90.55), (-84.5, -90), (-81.5, -89.55), (-77.5, -89.55), (-75, -90.2)]), (3, [(-75, -90.2), (-65, -92.5), (-52.5, -94.1)]))
for c in por[162096255]: traza(c, [(10, -135.9), (2.9, -129), (-2, -126.3), (-4.5, -126.3), (-17, -121.4), (-26, -117.2), (-31.5, -114.8), (-34.5, -112.6), (-43.2, -105.2)])
# Callejones entre huertos y entre casas.
for c in por[162096240]: c['ancho'] = 1.8
for c in por[162096244]: traza(c, [(-26.5, -150.1), (-28.6, -141), (-29.9, -130), (-30.6, -118), (-30.8, -114.6)]); c['ancho'] = 2.2
# La calle ancha acaba hacia x 3; de ahí al oeste es un callejón de unos 2,5 m.
reparte(162096252, (None, [(12.97, -47.7), (12.5, -48.6), (11, -56.3), (3, -62.7)]), (2.5, [(3, -62.7), (-8.1, -65.3), (-34.4, -65.4)]))
# El Diseminado llega con el mismo firme claro hasta el cruce del norte, delante de la casa 15; el camino de tierra acaba en ese cruce.
for c in por[162096230]:
    if c['p'][2] > -215: c['p'][:0] = [-100.6, 4, -218.4]
for c in por[162191140]:
    if c['p'][-1] > -215: del c['p'][-3:]
# Anchos medidos de muro a muro sobre la foto aérea, solo en el tramo que se ha medido.
reparte(162096249, (None, [(88.5, 47.5), (74, 52.45), (72.5, 53.2), (71, 54.5), (69, 56), (65.5, 57.9), (63.6, 59.3), (59.9, 59.5), (56.4, 59.7)]), (4, [(59.9, 59.5), (55.2, 61.6), (47, 70.1), (42.6, 74.6), (39.8, 78.5)]))
reparte(162096226, (None, [(128.6, 156.8), (113.6, 143.8), (102.9, 135.9), (90.9, 130.7), (68.4, 120), (63.9, 114.4), (57.6, 105)]), (4.8, [(57.6, 105), (54.9, 101), (39.8, 78.5)]), (None, [(39.8, 78.5), (34.6, 77.5), (28.2, 68.9), (21.5, 61.4), (21.3, 58.7), (12.2, 45.4), (4.4, 36.1), (-1.3, 27.5)]))
reparte(162096225, (None, [(-80.2, -140.4), (-79, -139.2), (-67.5, -107.5), (-64, -101), (-60.7, -97), (-42.5, -90.6), (-39.3, -88.6), (-37.4, -85), (-33.5, -83.8), (-28.1, -85.6), (-19.9, -89.7)]), (4.5, [(-19.9, -89.7), (-10, -98.5), (-6, -106), (-1, -112.2), (13.7, -119)]), (2.5, [(13.7, -119), (24.1, -126.3), (24.9, -126.85)]))
reparte(162096224, (None, [(50.1, 20.3), (58, 24.2), (67.9, 30.3), (74.5, 31.6), (85.3, 41.6), (91.9, 53.9), (91.4, 63.5)]), (3.2, [(91.4, 63.5), (91.2, 66), (89.9, 78.4), (89.5, 82.2), (85.7, 91.5), (77.4, 107.5)]), (None, [(77.4, 107.5), (71.2, 116.1)]), (None, [(67.9, 124), (67.1, 129.7), (69.44, 146.13)]))
# Alrededor de la obra parada de 3330507: anchos medidos hasta sus muros sobre la foto aérea (repaso del 26-12).
reparte(162096221, (None, [(107.1, -219.3), (82.4, -197.5), (56.9, -178.3), (43.8, -169.1), (39.5, -165), (38, -162), (39, -159.4), (43.9, -154)]), (5.2, [(43.9, -154), (57.2, -139.3)]), (None, [(57.2, -139.3), (60.5, -135.6), (66.29, -126.59)]))
reparte(162096246, (None, [(60.5, -135.6), (60.3, -142)]), (2.4, [(60.3, -142), (59.9, -152.9), (60, -157)]), (None, [(60, -157), (60.2, -161.9), (62.4, -167.9), (56.9, -178.3)]))
def desvia(i, a, b, l):
    """Cambia los puntos que van del más cercano a `a` hasta el más cercano a `b` (incluidos) por los de `l`."""
    for c in por[i]:
        v = [(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]
        if all(q in v for q in l): return
        j, k = (min(range(len(v)), key=lambda n: math.dist(v[n], q)) for q in (a, b)); traza(c, v[:j] + l + v[k + 1:])
# Ejes que cruzaban por dentro de casas: van por el paso libre que dejan las plantas del Catastro.
desvia(120141040, (-115.6, -52.5), (-95.8, -48.6), [(-115.6, -52.6), (-112.4, -50.6), (-97, -50.1), (-94, -49.3)])
desvia(26780076, (-40.6, -0.2), (-46, -10.7), [(-39.6, 2), (-42.4, -1), (-45.5, -7.1), (-46.3, -10.7)])
reparte(162096235, (None, [(42.13, -95.87), (41.9, -96.8), (40.4, -108.8), (37.1, -114.5), (28, -122.7)]), (3.3, [(28, -122.7), (24.1, -126.3), (23.2, -126.8)]), (2.4, [(24.1, -126.3), (18.45, -129.55), (16.6, -131)]), (None, [(16.6, -131), (10, -135.9), (6, -139.5), (4.6, -141), (3.2, -142.8), (-21.9, -149.9), (-26.5, -150.1), (-37.3, -148.4), (-63.4, -146.3), (-70, -145.3), (-80.8, -145.6)]))
# De (20, 63) a (-2, 75) solo hay una rendija de unos 0,6 m entre casas: no es calle. Queda el tramo del oeste.
for c in por[162096243]: traza(c, [(-2.2, 75.3), (-4.4, 74.6), (-5.7, 72.4), (-13.8, 57.6), (-22, 53.2)])
# Calle Carretera: OpenStreetMap la lleva por el borde sudoeste. Eje y ancho del asfalto medidos en secciones de las aéreas del IGN de 2020 y 2023.
CARRETERA = {120141609: [(-228.1, -184.9), (-221.98, -174.58), (-216.76, -166.04), (-209.48, -154.08), (-201.11, -140.43), (-193.75, -128.6), (-181.07, -108.22), (-169.45, -89.54), (-157.62, -70.33), (-145.02, -53.16), (-131.92, -35.49)],
             1089721912: [(-131.96, -35.54), (-107.45, -3.92), (-82.95, 27.69), (-72.54, 41.13), (-68.11, 47.74), (-63.3, 54.16), (-58.42, 60.51), (-48.35, 72.04), (-40.48, 78.83)],
             1089721911: [(-26.2, 89.1), (-13.79, 95.74), (-5.32, 101.06), (12.11, 112.76), (22.74, 120.25), (29.15, 124.93), (38.62, 130.53), (58.58, 141.95), (65.7, 145.62), (70.63, 148.09)]}
for i, l in CARRETERA.items():
    for c in por[i]: traza(c, l); c['ancho'] = 4.2
# Curva sur y tramo hasta la entrada: eje corregido entre 0,8 y 2 m con las vistas de Street View (marzo de 2025).
CURVA = [(214.4, 246.4), (210.9, 235.7), (205.2, 225.2), (198.7, 216.7), (190.2, 207.7), (180.9, 201.9)]
RECTA = [(180.9, 201.9), (174.3, 199.2), (160.18, 192.42), (142.1, 183.7), (124.2, 175.05), (102.6, 164.4), (81.51, 152.99), (70.61, 147.96)]
for c in por[1089721910]:
    v = [(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]
    if v[-1][0] < 100: traza(c, [q for q in v if q[1] > 247] + CURVA + RECTA[1:])
# Ancho de la curva medido en la aérea del IGN (4 a 4,8 m).
LEJOS = [(c['p'][k], c['p'][k + 2]) for c in por[1089721910] for k in range(0, len(c['p']), 3) if c['p'][k + 2] > 247]
reparte(1089721910, *([(None, LEJOS + CURVA[:1])] if LEJOS else []), (4.4, CURVA), (4.2, RECTA))
# >> entrada del sudeste caminos
# El camino paralelo y la calleja de la casa 002400300 son de hormigón. Eje medido en la aérea vigente del IGN.
for c in por[162191145]: traza(c, [(198.6, 215.2), (197.7, 212.2), (196.9, 209), (195.4, 205.5), (193.2, 202.8), (190.6, 200.6), (187.7, 198.7), (184.8, 196.5), (181.8, 194.3), (178.8, 192.2), (175.1, 189.7), (170.2, 186.2), (165.3, 182.7), (160.5, 179.2), (155.5, 176), (150.5, 172.7), (145.5, 169), (140.7, 165), (135.5, 160.7), (130.1, 156.4), (126.9, 152.8), (124.6, 151)]); c['firme'] = 'concrete'
for c in por[788955590]: traza(c, [(206.6, 224.4), (209.8, 222.4), (213.3, 219.6), (214.7, 217.2), (215.9, 214.1), (217.6, 211.2), (218.2, 205), (218.6, 201.5), (218.6, 197.5), (217.9, 192), (216.7, 188.6), (216, 184.5), (216.3, 180), (217.9, 175.1)]); c['firme'] = 'concrete'
# << entrada del sudeste
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print('ejes:', len(C), 'tramos de calle; trece calles colocadas según la foto aérea')
