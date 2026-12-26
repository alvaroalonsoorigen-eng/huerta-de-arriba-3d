"""Arbolado y matorral de Huerta leídos a mano sobre las fotos aéreas del IGN de 2020 y 2023 y las fotos del Catastro.
En el casco quita los árboles que puso el detector (muchos caían en la sombra de casas y copas) y pone los que se ven.
Va el último de la cadena. Cada árbol: [x, z, r, tipo, alto relativo]. Notas y fuentes en versiones/verde.md."""
import json, math, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = R + '/public/data/pueblo.json'
d = json.load(open(J))
azar = lambda n: (lambda v: v - math.floor(v))(math.sin(n * 12.9898) * 43758.5453)
# Tipo: radio de copa y altura de la geometría a escala 1, factor de escala y altura relativa a la que empieza la copa.
T = {0: (1.2, 3.1, 1, .34), 1: (1.45, 4.3, 1.6, .45), 2: (.85, 6.1, 2, .2), 3: (.62, 5.3, 2.1, .08), 4: (1.45, 3.0, 1.5, .3), 5: (1.0, 4.0, 1.6, .12), 6: (1.6, 3.6, 1, .6), 7: (1.2, 3.1, 1, .36), 8: (1.55, 3.45, 1.6, .38)}
A = []   # x, z, radio de copa, altura, tipo
def a(t, *l): A.extend([*p, t] for p in l)
# Noroeste: huertas de San Vitores y camino de Santa María
a(1, (-172, -215, 2.4, 4.6), (-146, -226, 3.3, 6), (-140, -226, 3.3, 6), (-149, -186, 3.3, 6.2), (-196, -226, 3, 5.2))
a(0, (-168, -212, 2.8, 4.8), (-170, -208, 1.8, 3.4), (-157, -222, 2.3, 4), (-152, -223, 2.1, 3.6), (-190, -232, 2.4, 4.4), (-206, -221, 2.2, 3.8), (-132, -226, 3, 5), (-127, -224.5, 2.8, 4.7), (-122.5, -227, 2.6, 4.6), (-126, -196, 1.9, 4.6), (-111, -183, 2.8, 4.8), (-109, -178, 2.2, 3.8), (-125, -160, 2.3, 5), (-70, -222, 2.3, 4), (-88, -158, 1.6, 2.9), (-112, -257, 1.9, 3.4))
a(1, (-104, -187, 3.8, 6.4), (-72, -228, 4.3, 7.6), (-78, -168, 5.2, 9), (-85, -165, 3.3, 6), (-77, -156, 2.8, 5.2), (-118, -276, 3.6, 6.8))
# Camino del norte y subida a la ermita de Santa María
a(1, (-49, -228, 4.2, 7.6), (-46, -221, 3.2, 6), (-38, -222, 3.2, 6.2), (-43, -233, 3.2, 6), (-25, -228, 4.2, 8), (-31, -231, 3.4, 6.6), (-17, -224, 3.2, 6.2), (-11, -218, 3.2, 6.2), (-3, -234, 3.6, 7), (-3, -241, 3.2, 6.4), (2, -250, 2.4, 5), (-79, -287, 3, 5.4), (-74.5, -291, 3, 5.4), (2, -282, 2.8, 5.2), (9, -268, 2.8, 5.2))
a(0, (-83.5, -283, 2.5, 4.4), (-69, -290, 2.6, 4.6), (-64, -285, 2.6, 4.6), (-79, -294, 2, 3.8), (-1, -288, 2.3, 4.4), (6, -275, 2.8, 4.6), (13, -262, 2.4, 4.6), (-6, -275, 1.7, 3.4), (-4, -268, 1.7, 3.2), (-66.8, -255.8, 1.7, 4), (-50, -247, 1.9, 3.4), (-85, -313, 2, 5), (-78, -310, 1.2, 2.6))
a(5, (-16, -196, 1.7, 5.6), (-8, -190, 1, 3))
# Eras del nordeste
a(0, (91, -196.5, 2.2, 4.2), (60, -223, 1.2, 3), (70, -223, .9, 2.8), (69, -229, .9, 2.8), (75, -203, 1, 2.6), (118, -222, 1.8, 3.5), (123, -217, 1.4, 3), (148, -193, 1.4, 3), (162, -211, 2.8, 4.6), (160, -206, 2.3, 4.2), (163, -226, 2.1, 4), (168, -224, 1.9, 3.5), (180, -210, 1.4, 3), (169, -203, 1, 2.5), (177, -201, 1.3, 2.7), (175, -192.5, 1.4, 3), (180, -192.5, 1.5, 3), (167, -191.5, 1.4, 3), (144, -223, 1, 2.6), (140, -217, 1.2, 3), (145, -220, 1.2, 3), (150, -224, 1, 2.8), (18, -190, 2.3, 4.3), (3, -176, 2.3, 4.3), (20, -176, 1.8, 3.4))
a(1, (129, -207, 2, 4.8), (134, -202, 2, 4.8), (138, -198, 2, 4.8), (141, -195, 1.9, 4.4), (156, -195, 2.9, 5.8), (178, -224, 2.4, 4.6), (182, -225, 2.4, 4.6), (14, -192, 2.2, 4.4))
# Paseo de San Vitores: siete árboles de copa pequeña, varios de hoja rojiza
a(7, (-183, -138, 1.7, 3.6), (-155, -116.2, 2, 4.2), (-147, -111, 2.1, 4.2), (-142.8, -106.7, 1.9, 4))
a(0, (-175.2, -129.3, 2, 4), (-168.6, -126.4, 2.1, 4.2), (-159.4, -120.2, 1.8, 3.8))
# Linde arbolada al oeste de la carretera y ladera bajo el paseo
a(1, (-203, -132, 3.2, 6.3), (-199, -127, 2.8, 5.8), (-181, -101, 2.8, 5.8), (-171, -83, 2.2, 4.4), (-160, -98, 2.3, 4.8))
a(0, (-208, -133, 2.8, 5), (-193, -123, 2.3, 5), (-190, -117, 1.9, 4.6), (-187, -112, 1.9, 4.2), (-184, -106, 1.9, 4.2), (-184, -97, 2.3, 4.6), (-195, -94, 1.9, 3.4), (-200, -91, 1.9, 3.4), (-206, -87, 1.7, 3.2), (-212, -80, 2.3, 4.4), (-168, -117, 1.8, 3.2), (-162, -111, 1.8, 3.2), (-146, -148, 1.8, 3.3))
# El Molino y calle de abajo de La Fuente
a(1, (-119, -97, 2.8, 5.8), (-113, -94.5, 2.8, 5.8), (-107, -92.5, 2.8, 5.8), (-97, -87, 2.8, 6.2), (-82, -76, 2.3, 4.4))
a(0, (-101, -90.5, 2.3, 4.8), (-99, -82, 2.3, 4.6), (-84, -89.5, 1.5, 2.9), (-110, -132.5, 1.9, 3.8), (-88, -63, 1.7, 2.9), (-87, -56.5, 1.2, 2.2), (-93, -72, 1.7, 2.9), (-77, -25, 3.2, 4.8), (-113.5, -26, 1.1, 2.4), (-107.5, -17.5, 1.1, 2.2))
# La Fuente: jardín de 3330210 y prado de detrás
a(1, (-30, -106.5, 2.9, 5.2), (-13, -125.4, 3, 5.2))
a(4, (-28.4, -111, 1.5, 3.4))
a(0, (-33.6, -103, 1.2, 2.4), (-29.7, -80, 1.4, 2.8), (22, -106, 1.9, 3.4), (36, -98, 1.9, 3.8))
a(1, (30, -97, 2.8, 5.2), (56, -76, 1.6, 3), (96, -76, 2.8, 4.8))
# Huerta grande entre el Chamizo y Paula
a(1, (-2.5, -66, 4.6, 8.4), (-9, -59.5, 4.2, 7.2), (-14, -69, 2.8, 5.2)); a(0, (-15.5, -61, 2.4, 4))
# Camino del este, setos y espesura junto a las casas
a(0, (75, -106, 1.2, 2.5), (79, -103, 1.5, 3), (82, -100, 1.5, 3), (85, -97, 1.6, 3.2), (89, -94, 1.7, 3.2), (91.5, -91.5, 1.5, 3), (97, -89, 1.5, 3), (43, -141, 1.7, 3.5), (47, -141.5, 1.5, 3), (55, -33.5, 1.6, 3.2), (70, -39, 1.7, 3.4), (69, -44, 1.4, 3), (91, -37, 1.9, 3.4), (57, -26, 1.8, 3.4), (57, -21, 2.6, 4.2), (58.5, -16, 2.7, 4.4), (57.5, -11, 2.5, 4.2), (61, -7, 2.7, 4.4), (62, -2.6, 2.4, 4), (70, -8, 2.3, 4.4), (76, -10.5, 2.3, 4.4), (81, -12.5, 2.2, 4.2), (66, 13, 1.1, 2.5), (67.5, 16.2, 1.2, 2.6), (69.8, 19, 1.2, 2.6), (75, 21, 1.4, 3))
a(1, (86, -15, 2.8, 4.8), (91, -20, 3.2, 6), (96, -23, 3.2, 6)); a(4, (101.5, -23.5, 2.8, 6.2))
a(1, (80, 17.3, 2, 5), (84, 14.5, 2.2, 5.6), (88, 12, 2.2, 5.8), (92, 9.4, 2.3, 6), (96, 7, 2.3, 6), (100, 4.6, 2.2, 5.6), (104, 2, 2.2, 5.6))
# Carretera: chopos y plátanos descabezados al borde oeste (fotos del Catastro de 3228402, 3228501 y 3229204)
a(6, (-150.5, -53, 1.6, 4.4), (-146, -46.5, 1.6, 4.4), (-139, -34, 1.7, 5), (-130.5, -25, 1.9, 5), (-118.7, -13, 1.7, 4.6), (-115, -8.6, 1.7, 4.6), (-103.2, 5, 1.5, 4.4), (-100, 10, 1.5, 4.4), (-97, 15, 1.5, 4.4), (-92.6, 21, 1.2, 3.6), (-83, 33, 1.7, 5), (-66.8, 55.6, 1.6, 4.6), (-61.5, 35.2, 1.1, 3.6), (-56.5, 34.4, 1.1, 3.6))
a(0, (-134, -4.5, 2.3, 4), (-134.5, -23, 2.6, 4.4))
a(1, (-78, 65, 4, 7.6))
# Riberas: la chopera se cortó entre 2012 y 2020; quedan los huertos y su arbolado
a(0, (-25, 99, 1.6, 3.6), (-20.5, 102, 1.7, 3.8), (-17, 105.4, 2, 4.6), (14.5, 140, 1.9, 4))
a(1, (-11.6, 107, 1.9, 4.2), (9, 135, 2.9, 6), (20, 144, 2.8, 5.8), (29.3, 153.2, 2.5, 5))
a(4, (16.5, 122, 2.3, 7), (22, 125.6, 2, 5.8), (27, 128.6, 2, 5.8), (31.5, 132.3, 1.8, 5.2))
a(4, (-16.3, 86.6, 1.7, 4)); a(0, (-5, 66, 1.9, 3.5), (25, 53, 1.9, 3.5), (84, 76, 2.4, 4.4), (98, 81, 1.5, 3), (86, 134, 1.6, 3.2), (10.5, 89.5, 1.9, 3.8))
# Jardín de 3328912 y orilla de la carretera de Quintanar
a(0, (27, 112, 1.5, 3.4), (31, 107, 1.8, 3.6), (33, 100, 1.9, 3.8), (45, 94, 1.5, 3), (41, 126, 1.4, 3.6)); a(1, (38, 96, 3, 5.6), (46, 127.4, 2, 4.4))
a(6, (37, 134.5, 1.7, 5), (74, 155.5, 1.6, 4.6), (87, 162, 1.6, 4.6), (92, 164.5, 1.6, 4.6))
# Sudeste
a(0, (127.5, 129, 1.7, 3), (117, 111, 2.2, 3.8), (133, 100.5, 1.9, 3.4), (151, 95.5, 2.6, 4.8), (156.5, 97, 2.3, 4.4), (170, 97, 2.3, 4.4)); a(1, (143, 93, 2.9, 5.4), (163, 95, 2.9, 5.2))
# >> entrada del sudeste árboles
# Dos árboles grandes y dos coníferas del jardín de 002400300 (aérea del IGN y Street View, marzo de 2025; alturas estimadas)
a(1, (207.3, 210.6, 4.3, 9.5), (209.6, 207.2, 2.8, 8)); a(5, (203.2, 209.3, 1.7, 6.4), (213.7, 209.6, 1.5, 4.8))
a(1, (-126.6, -19.4, 3, 6.8))   # junto a la cancela de Carretera 9 no hay plátano: es un árbol de varios troncos entre zarzas
# << entrada del sudeste
# Suroeste: cuadras de la carretera
a(1, (-133, 144, 3.6, 6.4), (-79, 151, 2.6, 5)); a(0, (-82.5, 157.5, 2.2, 4.4), (-81, 164.5, 2.3, 4.4))
# Prado al sur del frontón: cuatro copas grandes y oscuras (aéreas de 2020 y 2023; sitio y altura, láser del IGN mdsn_v025)
a(4, (-53, 192, 3.4, 10.5), (-66, 179, 3.6, 11), (-38, 203, 3.4, 11), (-16, 213, 3.2, 8))
# Revisión del 25-12-2026: posiciones corregidas al cruzar tres aéreas (2017, 2020 y vigente). «de» es dónde estaba el árbol en el modelo anterior.
RIBERA = json.load(open(R + '/scripts/ribera_laser.json')); ZONA = list(zip(RIBERA['zona'][::2], RIBERA['zona'][1::2]))
REVISION = json.load(open(R + '/scripts/revision_arboles.json')); NUEVAS, FIJOS, sueltos = [], [], []
usados = set()
for e in REVISION:
    p = e['de'] or (e['x'], e['z']); r = (e['copa_m'] or 0) / 2; k = None
    if e['accion'] != 'poner':
        k = min((n for n in range(len(A)) if n not in usados), key=lambda n: math.dist(A[n][:2], p))
        if math.dist(A[k][:2], p) > 4.6: k = None
        if k is None: FIJOS.append(e); continue   # es un árbol del detector: se trata más abajo
        usados.add(k)
    if e['accion'] == 'quitar': A[k] = [1e6, 1e6, 1, 3, 0]; continue
    if e['tipo'] == 'mata':
        NUEVAS.append((e['x'], e['z'], min(2, max(1.5, r * 1.35))))
        if k is not None: A[k] = [1e6, 1e6, 1, 3, 0]
        continue
    t = 6 if e['tipo'] == 'podado' else A[k][4] if k is not None else (1 if r > 2.4 else 0)
    alto = e['alto_m'] or (A[k][3] * max(.8, min(1.25, r / A[k][2])) if k is not None else 1.9 * r + .3)   # sin láser, altura estimada con la proporción del porte
    n = [e['x'], e['z'], r, alto, t]
    if k is None: sueltos.append(n)
    else: A[k] = n
A = [q for q in A if q[0] < 1e5] + sueltos
MANO = len(A)
# Espesuras continuas: contorno, separación, radio, altura
def en(x, z, r):
    k = False
    for i in range(len(r)):
        (ax, az), (bx, bz) = r[i], r[i - 1]
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: k = not k
    return k
def masa(r, paso, rad, alto, t):
    x0, z0 = min(p[0] for p in r), min(p[1] for p in r); x1, z1 = max(p[0] for p in r), max(p[1] for p in r); j = 0
    while z0 + j * paso * .87 <= z1:
        i = 0
        while x0 + i * paso <= x1:
            q = azar(i * 7.3 + j * 3.1 + x0); x = x0 + (i + .5 * (j % 2) + (q - .5) * .7) * paso; z = z0 + (j * .87 + (azar(q * 91) - .5) * .7) * paso
            if en(x, z, r) and q > .1: A.append([round(x, 2), round(z, 2), rad * (.8 + .4 * azar(q * 17)), alto * (.8 + .4 * azar(q * 29)), t])
            i += 1
        j += 1
masa([(105, 33), (111, 36), (126, 42), (124, 50), (110, 48), (104, 46)], 3.2, 1.7, 2.8, 0)
masa([(152, 110), (160, 116), (172, 122), (183, 130), (185, 146), (170, 148), (158, 133)], 4.6, 2.5, 4.4, 0)
masa([(-182, 110), (-165, 107), (-156, 114), (-150, 120), (-158, 128), (-168, 134), (-176, 128)], 4.8, 2.9, 6.2, 1)
masa([(-147, -222.6), (-120, -222.3), (-119.5, -218.5), (-147, -219)], 3, 1.9, 3.6, 0)   # segunda fila del seto del camino de Santa María
A.extend([x, z, r, h, (0 if h < 4.5 else 1)] for x, z, r, h in RIBERA['arboles'])
CASCO = (-216, -303, 104, 166)
def sobra(x, z):
    if en(x, z, ZONA): return True   # setos y ribera al oeste del puente: van con el láser
    if any(a < x < b and c < z < e for a, b, c, e in ((-60, -49, 170, 190), (-66, -56, 178, 189), (-47, -33, 183, 204), (-25, -7, 193, 212))): return True   # el detector ponía árboles dentro de la sombra de esas cuatro copas
    if not (CASCO[0] < x < CASCO[2] and CASCO[1] < z < CASCO[3]):
        return 104 <= x < 186 and z < -185 and z > -236 or math.dist((x, z), (158, -175)) < 4 or math.dist((x, z), (166, -142)) < 4 or 104 <= x < 118 and 80 < z < 125 or -143.5 < x < -112 and 258 < z < 278 or math.dist((x, z), (110, 84)) < 4
    if x < -138 and z > -76 or 58 < x < 104 and z > 150: return False
    if x < -104 and z > 3: return -136 < x and 62 < z < 80 or math.dist((x, z), (-118, 23)) < 4
    return True
# DESPLAZAMIENTO ÚNICO del detector: marcaba la sombra, no la copa. 1 m al este y 3,5 m al sur, una sola vez: la cadena parte siempre de pueblo-base.json y la marca impide repetirlo.
if d.get('detectorMovido'): raise SystemExit('verde.py: los árboles del detector ya están desplazados; regenera desde pueblo-base.json')
quitaD, mueveD, auto = [e for e in FIJOS if e['accion'] == 'quitar'], [e for e in FIJOS if e['accion'] == 'mover'], []
for q in d['arboles']:
    if sobra(q[0], q[1]) or any(math.dist(q[:2], (e['x'], e['z'])) < 1.5 for e in quitaD): continue
    e = next((e for e in mueveD if math.dist(q[:2], e['de']) < 1.5), None)
    q = [e['x'], e['z'], *q[2:]] if e else [round(q[0] + 1, 2), round(q[1] + 3.5, 2), *q[2:]]
    if e: e['hecho'] = 1
    if not sobra(q[0], q[1]) and not any(math.dist(q[:2], p[:2]) < (q[2] * .8 + p[2]) * .55 for p in A): auto.append(q)
d['detectorMovido'] = [1, 3.5]
# Árboles altos del detector (10 m o más, fuera del casco): solo los que caían en sombra y tienen al lado copa en las aéreas de 2020 y vigente y 8 m o más en el láser. [x, z, x nueva, z nueva].
ALTOS = json.load(open(R + '/scripts/altos_detector.json')); n = 0
for q in auto:
    e = next((e for e in ALTOS if math.dist(q[:2], e[:2]) < .3), None)
    if e: q[0], q[1] = e[2], e[3]; n += 1
print('altos afinados', n, 'de', len(ALTOS))
print('revisión:', len(REVISION), 'fichas;', len(FIJOS), 'del detector, sin localizar', [e['de'] for e in mueveD if not e.get('hecho')])
# Obstáculos
def seg(x, z, ax, az, bx, bz):
    l = (bx - ax) ** 2 + (bz - az) ** 2; t = max(0, min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l or 1))); return math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z), ax + (bx - ax) * t, az + (bz - az) * t
class Rejilla:
    def __init__(s): s.c = {}
    def pon(s, ax, az, bx, bz, *k):
        n = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 4))
        for i in {(math.floor((ax + (bx - ax) * t / n) / 8) + u, math.floor((az + (bz - az) * t / n) / 8) + w) for t in range(n + 1) for u in (-1, 0, 1) for w in (-1, 0, 1)}: s.c.setdefault(i, []).append((ax, az, bx, bz, *k))
    def cerca(s, x, z): return min(((*seg(x, z, *q[:4]), *q[4:]) for q in s.c.get((math.floor(x / 8), math.floor(z / 8)), [])), key=lambda q: q[0] - (q[3] if len(q) > 3 else 0), default=None)
casas, muros, vias, rio = Rejilla(), Rejilla(), Rejilla(), Rejilla(); plantas = {}
for c in d['cauces']:
    if c['tipo'] == 'river':
        for k in range(0, len(c['p']) - 5, 3): rio.pon(c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5])
for e in d['edificios']:
    p = [tuple(e['p'][k:k + 2]) for k in range(0, len(e['p']), 2)]
    for k in range(len(p)): casas.pon(*p[k - 1], *p[k])
    for i in range(math.floor(min(q[0] for q in p) / 8), math.floor(max(q[0] for q in p) / 8) + 1):
        for j in range(math.floor(min(q[1] for q in p) / 8), math.floor(max(q[1] for q in p) / 8) + 1): plantas.setdefault((i, j), []).append(p)
for t in d['tapias']:
    for k in range(0, len(t) - 3, 2): muros.pon(*t[k:k + 4])
for c in d['calles']:
    for k in range(0, len(c['p']) - 5, 3): vias.pon(c['p'][k], c['p'][k + 2], c['p'][k + 3], c['p'][k + 5], c['ancho'] / 2)
dentro = lambda x, z: any(en(x, z, p) for p in plantas.get((math.floor(x / 8), math.floor(z / 8)), []))
def aparta(x, z, q, m):
    f = (m - q[0]) / (q[0] or 1e-6); return x + (x - q[1]) * f, z + (z - q[2]) * f
def encaja(x, z, rad, alto, t):
    """Mueve el tronco lo justo para no pisar casa, tapia ni calzada y recorta la copa contra las casas; None si no cabe."""
    x0, z0 = x, z
    for _ in range(6):
        v, m, c, a = vias.cerca(x, z), muros.cerca(x, z), casas.cerca(x, z), rio.cerca(x, z)
        if a and a[0] < 3.2: x, z = aparta(x, z, a, 3.4)   # ningún tronco dentro del Tejero
        elif v and v[0] < v[3] + .75: x, z = aparta(x, z, v, v[3] + .8)
        elif m and m[0] < .55: x, z = aparta(x, z, m, .6)
        elif c and c[0] < .9 and not dentro(x, z): x, z = aparta(x, z, c, 1)
        else: break
    v, m, c = vias.cerca(x, z), muros.cerca(x, z), casas.cerca(x, z)
    if dentro(x, z) or rio.cerca(x, z) and rio.cerca(x, z)[0] < 3 or v and v[0] < v[3] + .6 or m and m[0] < .5 or c and c[0] < .85 or math.dist((x, z), (x0, z0)) > 3.5: return None
    r = min(rad, c[0] + .05) if c else rad; bajo = T[t][3] * alto
    if m and bajo < 1.6: r = min(r, m[0] + .1)
    if v and bajo < 2: r = min(r, v[0] - v[3] + .5)
    if r < .55: return None
    return x, z, r, alto * max(.72, (r / rad) ** .5)
sal, cae = [], []
for i, (x, z, rad, alto, t) in enumerate(A):
    e = encaja(x, z, rad, alto, t)
    if not e:
        if i < MANO: cae.append((x, z))
        continue
    x, z, rad, alto = e; cr, h, esc, _ = T[t]
    if t < 2 and alto / h / rad * cr < .84: t = 8; cr, h, esc, _ = T[t]   # más ancho que alto: copa abierta, en vez de aplastar la otra
    s = rad / cr
    sal.append([round(x, 2), round(z, 2), round(s * 1.6 / esc, 2), t, round(alto / h / s, 3)])
quita = 0
for q in auto:
    cr, h, esc, _ = T[q[3]]; s = q[2] / 1.6 * esc; e = encaja(q[0], q[1], cr * s, h * s, q[3])
    if not e or e[2] < .62 * cr * s: quita += 1; continue
    k = e[2] / (cr * s); sal.append([round(e[0], 2), round(e[1], 2), round(q[2] * k, 2), q[3]] + ([round(min(1.5, e[3] / (h * s) / k), 3)] if k < .97 else []))
sal.append([-34.55, -87.75, 1.0, 4, 1.42])   # laurel o similar a la izquierda de la portada de 3330210 (foto del Catastro): hueco justo, puesto a mano
print('verde: a mano', MANO, 'sin sitio', cae, '; espesuras', len(A) - MANO, '; del detector', len(d['arboles']), '->', len(auto), 'sin sitio', quita, '; total', len(sal))
d['arboles'] = sal
json.dump(d, open(J, 'w'), ensure_ascii=False, separators=(',', ':'))
# Matorral: [x, z, talla]
M = []
def fila(paso, talla, *p):
    n = 0
    for (ax, az), (bx, bz) in zip(p, p[1:]):
        L = math.hypot(bx - ax, bz - az); s = 0
        while s < L: q = azar(n * 3.7 + ax); o = (azar(q * 53) - .5) * .25; M.append([ax + (bx - ax) * s / L - (bz - az) / L * o, az + (bz - az) * s / L + (bx - ax) / L * o, talla * (.92 + .16 * q)]); s += paso * (.9 + .2 * q); n += 1
def corro(r, paso, talla):
    n = len(A); masa(r, paso, 1, 1, 0); M.extend([q[0], q[1], talla * (.85 + .3 * azar(q[0]))] for q in A[n:]); del A[n:]
fila(1.3, 1.9, (-101, 104.5), (-108, 107.5), (-113, 111), (-119, 116.5), (-124, 122), (-128, 133))  # zarzal tras las cuadras
corro([(-128, 146), (-121, 144), (-116, 145), (-117, 149), (-124, 154), (-127, 153)], 1.9, 1.7)
fila(1.1, 1.7, (-80.4, -271), (-77.5, -258), (-75.2, -244))                               # seto entre fincas de Santa María
fila(1.2, 1.6, (-9.4, 118), (-4.4, 125)); fila(1.2, 1.6, (-2, 125.5), (7.6, 118.6))      # setos de la huerta del río
corro([(-128, 63), (-116, 66), (-104, 71), (-104, 74), (-118, 70), (-128, 67)], 2.6, 1.8)
corro([(-131, 268), (-116, 264), (-112, 266), (-113, 277), (-126, 279)], 4.2, 1.5)
corro([(119, 140), (127, 133), (146, 156), (141, 161)], 2.7, 1.8)
for x, z, t in ((-113.8, 25.5, 1.8), (77, -20, 1.5), (84, -21, 1.5), (-104, -107, 1.8), (-100, -108.5, 1.7), (-141, 257.6, 1.6), (-28.3, 77.3, 1.9), (-125, -198.5, 1.75)): M.append([x, z, t])
# >> entrada del sudeste zarzal
# Zarzal cerrado a los dos lados de la carretera, talud del muro de piedra y orilla de la calleja (Street View, marzo de 2025; límites por la aérea del IGN)
corro([(143, 177), (158, 181.5), (172, 190.5), (180, 196), (177, 198), (165, 191.5), (150, 184), (143, 180)], 1.7, 1.75)
corro([(112, 174), (126, 181), (146, 191), (148, 196), (130, 189), (110, 178)], 1.9, 1.95); corro([(154, 196), (166, 200.5), (177, 206), (187, 213), (184, 217), (172, 209), (156, 201)], 1.9, 1.85)
corro([(203.4, 235), (206.6, 241), (210.6, 249), (207.5, 251), (202, 243), (199, 236)], 1.8, 1.8)
corro([(218.2, 219), (221.5, 214), (222, 204), (222, 192), (226, 192), (227, 206), (226, 218), (221, 229), (218, 228.5)], 2.3, 1.75); corro([(216.6, 240), (219, 238), (224, 249), (220.5, 250)], 1.9, 1.7)
M.extend([[-124.6, -19, 1.6], [-125.6, -17.6, 1.75], [-127.2, -17.4, 1.7], [-128, -19.6, 1.65], [-126, -20.9, 1.6]])
# << entrada del sudeste
M.extend([x, z, t] for x, z, t in NUEVAS + RIBERA['matas'])
libre = []
for x, z, t in M:
    g = .8 * (t - .6) * .75; v, m, c = vias.cerca(x, z), muros.cerca(x, z), casas.cerca(x, z)
    if dentro(x, z) or v and v[0] < v[3] + g or m and m[0] < g * .8 or c and c[0] < g + .1: 
        if v and v[0] < v[3] + g or dentro(x, z): continue
        for q in (m, c):
            if q and q[0] < g + .1: x, z = aparta(x, z, q, g + .12)
        v = vias.cerca(x, z)
        if v and v[0] < v[3] + g * .8: continue
    libre.append([round(x, 2), round(z, 2), round(t, 2)])
n = len(M); fila(.85, 1.35, (-53.45, -46), (-51.1, -60)); libre += [[round(c, 2) for c in q] for q in M[n:]]   # arbustos al oeste de 3229502: franja verde pegada a la calle, sin filtro
# Matojos de hierba en los lindes entre hierba y tierra de labor: la linde no queda como un corte de alfombra.
H = []
S = d['parcelas']['suelos']; TIERRA = {'huerto', 'labrado', 'tierra', 'solar'}
for i, s in enumerate(S):
    if s['t'] not in ('prado', 'seco'): continue
    p = s['p']
    for k in range(0, len(p), 2):
        ax, az, bx, bz = p[k], p[k + 1], p[(k + 2) % len(p)], p[(k + 3) % len(p)]; L = math.hypot(bx - ax, bz - az); u = .2
        while u < L:
            x, z = ax + (bx - ax) * u / L, az + (bz - az) * u / L; q = azar(x * 3 + z)
            if any(o is not s and o['t'] in TIERRA and any(seg(x, z, *o['p'][n:n + 2], *(o['p'][n + 2:n + 4] or o['p'][:2]))[0] < .3 for n in range(0, len(o['p']), 2)) for o in S):
                o = (azar(q * 77) - .5) * .5; H.append([round(x - (bz - az) / L * o, 2), round(z + (bx - ax) / L * o, 2), 0])
            u += .45 + .6 * q
# Ribera del Tejero, ya sin chopera: hierba alta y zarza baja, tupidas en los dos taludes (fotos aéreas de 2020 y 2023).
EJE = json.load(open(R + '/src/mundo/rio.json'))['eje']; E = list(zip(EJE[::2], EJE[1::2])); n = 0
for (ax, az), (bx, bz) in zip(E, E[1:]):
    L = math.hypot(bx - ax, bz - az); s = 0
    while s < L:
        for l in (-1, 1):
            q = azar(n * 1.7 + 3); n += 1; o = l * (2.7 + 4.6 * azar(q * 61)); x, z = ax + (bx - ax) * s / L - (bz - az) / L * o, az + (bz - az) * s / L + (bx - ax) / L * o
            if -64 < x < -34 and z < 100 or not -122 < x < 53: continue
            v, m, c = vias.cerca(x, z), muros.cerca(x, z), casas.cerca(x, z)
            if v and v[0] < v[3] + .9 or m and m[0] < .5 or c and c[0] < 1 or dentro(x, z): continue
            H.append([round(x, 2), round(z, 2), 1 if q > .7 else 0])
        s += .55
json.dump({'matas': libre, 'hierbas': H}, open(R + '/src/mundo/verde.json', 'w'), separators=(',', ':'))
print('matas', len(M), '->', len(libre), '; matojos de linde', len(H))
