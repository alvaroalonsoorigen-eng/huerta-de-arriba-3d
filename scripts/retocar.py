"""Afina public/data/pueblo.json: fachada en la calle de su dirección oficial, número de portal, tejado paralelo a la calle
y las correcciones a mano de scripts/retoques.json. Se puede repetir las veces que haga falta."""
import json, math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = R + '/public/data/pueblo.json'
d, t = json.load(open(P)), json.load(open(R + '/scripts/retoques.json'))
dirs = json.load(open(R + '/data/raw/direcciones.json'))
PC = json.load(open(R + '/scripts/pueblo.json'))
CLAVE = PC.get('calles', {})
def ds(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; l = dx * dx + dz * dz or 1
    k = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l))
    q = (a[0] + k * dx, a[1] + k * dz)
    return math.dist(p, q), q, (dx / math.sqrt(l), dz / math.sqrt(l))
def pts(p): return [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
def dentro(x, z, r):
    s = False
    for i in range(len(r)):
        (xa, za), (xb, zb) = r[i], r[i - 1]
        if (za > z) != (zb > z) and x < (xb - xa) * (z - za) / (zb - za) + xa: s = not s
    return s
tramos = [((c['p'][k], c['p'][k + 2]), (c['p'][k + 3], c['p'][k + 5]), c['ancho'], c.get('nombre') or '') for c in d['calles'] if c['tipo'] not in ('track', 'path', 'footway') for k in range(0, len(c['p']) - 3, 3)]
def funde(a, b):
    """Une dos polígonos que comparten pared."""
    def con(r, otro):
        o = []
        for i, p in enumerate(r):
            q = r[(i + 1) % len(r)]; o.append(p)
            en = [v for v in otro if math.dist(v, p) > .05 and math.dist(v, q) > .05 and ds(v, p, q)[0] < .12]
            o += sorted(en, key=lambda v: math.dist(v, p))
        return o
    ar = lambda r: sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r)))
    if ar(a) * ar(b) < 0: b = b[::-1]
    a, b = con(a, b), con(b, a)
    lad = lambda r: [(r[i], r[(i + 1) % len(r)]) for i in range(len(r))]
    ig = lambda p, q: math.dist(p, q) < .13
    A = [s for s in lad(a) if not any(ig(s[0], t[1]) and ig(s[1], t[0]) for t in lad(b))]
    B = [s for s in lad(b) if not any(ig(s[0], t[1]) and ig(s[1], t[0]) for t in lad(a))]
    if len(A) == len(a): return None
    todos = A + B; r = [todos[0][0]]; act = todos.pop(0)
    while todos:
        k = next((i for i, s in enumerate(todos) if ig(s[0], act[1])), None)
        if k is None: return None
        act = todos.pop(k); r.append(act[0])
        if ig(act[1], r[0]) and todos: return None
    # Quita los puntos que quedan en mitad de una fachada recta.
    return [p for i, p in enumerate(r) if ds(p, r[i - 1], r[(i + 1) % len(r)])[0] > .12]
# Cota del terreno original (IGN) en un punto, para apoyar los volúmenes que no trae el Catastro.
import struct
_c = d['terreno']['casco']; _b = open(R + '/data/raw/terreno-original.bin', 'rb').read(); _v = struct.unpack_from('<%dh' % (_c['nx'] * _c['nz']), _b, _c['offset'])
def terreno(x, z):
    u, w = (x - _c['x0']) / _c['paso'], (z - _c['z0']) / _c['paso']; i, j = int(u), int(w); f, g = u - i, w - j; q = lambda a, e: _v[e * _c['nx'] + a] / 10
    return q(i, j) * (1 - f) * (1 - g) + q(i + 1, j) * f * (1 - g) + q(i, j + 1) * (1 - f) * g + q(i + 1, j + 1) * f * g
# "volumenes": construcciones que enseña la foto aérea y no trae el Catastro, o que éste dibuja en otro sitio ("quita": partes a las que sustituye).
for v in t.get('volumenes', []):
    fuera = {v['id'], *v.get('quita', [])}; hs = [terreno(*p) for p in pts(v['p'])]
    d['edificios'] = [e for e in d['edificios'] if e['id'] not in fuera] + [dict({k: x for k, x in v.items() if k not in ('quita', 'n')}, fuente='aerea', h0=v.get('h0', round(min(hs), 1)), h1=v.get('h1', round(max(hs), 1)), fachada=dict(v['fachada']))]
# "planta": contornos con algún vértice más, sin cambiar la forma.
for e in d['edificios']:
    if e['id'] in t.get('planta', {}): e['p'] = t['planta'][e['id']]
# Casas que el Catastro parte en varios volúmenes con la misma altura y que en la calle son una sola fachada (Street View).
for ref, partes in json.load(open(R + '/scripts/street_view.json')).get('fundir', {}).items():
    g = [next((e for e in d['edificios'] if e['id'].startswith(ref) and e['id'].endswith('_part' + str(k))), None) for k in partes]
    if None in g: continue
    base = next((e for e in g if (e.get('fachada') or {}).get('frente')), g[0]); r = pts(base['p']); queda = [e for e in g if e is not base]
    while queda:
        e = next((e for e in queda if funde(r, pts(e['p']))), None)
        if e is None: print('no se puede fundir', ref); break
        r = funde(r, pts(e['p'])); queda.remove(e); d['edificios'].remove(e)
    base['p'] = [c for p in r for c in p]
eds = d['edificios']; plantas = [pts(e['p']) for e in eds]
cajas = [(min(x for x, _ in r), max(x for x, _ in r), min(z for _, z in r), max(z for _, z in r)) for r in plantas]
def tapado(x, z): return any(c[0] <= x <= c[1] and c[2] <= z <= c[3] and dentro(x, z, r) for c, r in zip(cajas, plantas))
def lados(i):
    """Lados que dan a la calle: (nota, a, b, calle)."""
    r = plantas[i]; o = []
    for k in range(len(r)):
        a, b = r[k], r[(k + 1) % len(r)]; L = math.dist(a, b)
        if L < 1.6: continue
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); n = ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)
        if dentro(m[0] + n[0] * .2, m[1] + n[1] * .2, r): n = (-n[0], -n[1])
        if tapado(m[0] + n[0] * .6, m[1] + n[1] * .6): continue
        for A, B, an, nom in tramos:
            q, c, u = ds(m, A, B); q -= an / 2
            if q > 5 or (c[0] - m[0]) * n[0] + (c[1] - m[1]) * n[1] < 0: continue
            par = abs(u[0] * (b[0] - a[0]) + u[1] * (b[1] - a[1])) / L
            if par > .75: o.append((L - max(0, q) * 1.2, a, b, nom, n))
    return o
def calle_de(ref):
    v = dirs.get(ref)
    if not isinstance(v, list) or not v[1]: return None, None
    s = f'{v[0]} {v[1]}'
    return next((c for k, c in CLAVE.items() if k in s), None), v[2]
grupos = {}; mejor = {}
for i, e in enumerate(eds): grupos.setdefault(e['id'].split('_')[0], []).append(i)
mov = num = ejes = 0
for ref, ix in grupos.items():
    L = {i: lados(i) for i in ix}
    for i in ix:
        if L[i]:
            s = max(L[i], key=lambda q: q[0]); l = math.dist(s[1], s[2])
            eds[i]['eje'] = [round((s[2][0] - s[1][0]) / l, 4), round((s[2][1] - s[1][1]) / l, 4)]; ejes += 1
    cand = [(q[0], i, q) for i in ix for q in L[i]]
    if cand: _, i_, q_ = max(cand, key=lambda b: b[0]); mejor[ref] = (eds[i_]['id'], [*q_[1], *q_[2]])
    calle, n = calle_de(ref)
    con = next((i for i in ix if (eds[i].get('fachada') or {}).get('frente')), None)
    buenos = [(q[0], i, q) for i in ix for q in L[i] if calle and calle in q[3] and eds[i].get('fachada')]
    if buenos:
        fr = eds[con]['fachada']['frente'] if con is not None else None
        igual = fr and any({(round(q[1][0], 1), round(q[1][1], 1)), (round(q[2][0], 1), round(q[2][1], 1))} == {(fr[0], fr[1]), (fr[2], fr[3])} for _, _, q in buenos)
        i = con
        if not igual:
            _, i, q = max(buenos, key=lambda b: b[0]); h = None
            if con is not None: h = eds[con]['fachada'].pop('h', None); eds[con]['fachada'].pop('frente', None); eds[con]['fachada'].pop('no', None)
            eds[i]['fachada']['frente'] = [*q[1], *q[2]]
            if h: eds[i]['fachada']['h'] = h
            mov += 1
        if n and n not in ('0', 'S/N') and n.isdigit(): eds[i]['fachada']['no'] = int(n); num += 1
sv = json.load(open(R + '/scripts/street_view.json'))
n = 0
es_solar = lambda e: (sv.get(e['id'][:7]) or {}).get('solar') or (sv.get(e['id']) or {}).get('solar')
FC = json.load(open(R + '/scripts/fotos_catastro.json')) if os.path.exists(R + '/scripts/fotos_catastro.json') else {}
# Almacenes de pueblo: el Catastro los da como industriales y la foto aérea enseña teja. Se dibujan como casa de teja, no como nave de chapa.
import colorsys
na = 0
for e in eds:
    g = e.get('color')
    if e.get('uso') not in ('industrial', 'agricola') or not g or 'b' in [(c or {}).get('m') for c in (e.get('fachada'), sv.get(e['id']), sv.get(e['id'][:7]), FC.get(e['id'].split('_')[0]))]: continue
    mt, _, sat = colorsys.rgb_to_hls(*(int(g[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    if 8 <= mt * 360 <= 33 and sat >= .18: e['uso'] = 'almacen'; na += 1
print(na, 'almacenes con tejado de teja')
solares = [e['p'] for e in eds if es_solar(e)]
d['edificios'] = eds = [e for e in eds if not es_solar(e)]
for e in eds:
    ref = e['id'].split('_')[0]
    if ref == 'fundir': continue
    capas = [t.get(ref) or t.get(ref[:7]), sv.get(ref[:7]), sv.get(e['id'])]
    if not any(capas): continue
    f = e.setdefault('fachada', {'m': 'r', 'c': '#d8ccb8', 'k': '#6a5a48'})
    for c in capas:
        for k, v in (c or {}).items():
            if k in ('eje', 'h0', 'h1', 'uso', 'color'): e[k] = v; continue
            if k == 'estado': e.pop('estado', None); continue
            # Los huecos solo van en el volumen que da a la calle: el resto del solar no hereda puertas.
            if k == 'h' and not (f.get('frente') or (c or {}).get('frente')): continue
            if v == '' or v == 0: f.pop(k, None) if k != 'h' else f.update(h='_')
            else: f[k] = v
    n += 1
# Casas leídas en la foto de fachada del Catastro (2015 a 2019), solo donde no hay ficha de Street View.
nf = 0
for ref, c in FC.items():
    g = [e for e in eds if e['id'].split('_')[0] == ref]
    if not g or any((sv.get(e['id']) or {}).get('h') for e in g): continue
    idm, fr = next(((e['id'], e['fachada']['frente']) for e in g if (e.get('fachada') or {}).get('frente')), None) or mejor.get(ref, (None, None))
    if not fr:
        e = max(g, key=lambda e: abs(sum(e['p'][i - 2] * e['p'][i + 1] - e['p'][i] * e['p'][i - 1] for i in range(0, len(e['p']), 2)))); r = pts(e['p'])
        lib = [(math.dist(a, b), a, b) for a, b in zip(r, r[1:] + r[:1])]; w = max(lib); idm, fr = e['id'], [*w[1], *w[2]]
    for e in g:
        f = e.setdefault('fachada', {})
        for k in ('h', 'e', 'c2', 'm2', 'zc', 'zh', 'rc', 'bc', 'q', 'al', 'z', 'b', 'arco', 'mi', 'pb', 'te'): f.pop(k, None)
        f.update({k: v for k, v in c.items() if k not in ('h', 'no', 'bc')})
        if e['id'] == idm: f.update(frente=fr, h=c['h'], **{k: c[k] for k in ('no', 'bc') if k in c}); nf += 1
        else: f.pop('frente', None)
print(nf, 'fachadas tomadas de la foto del Catastro')
# Alturas de cornisa medidas por láser (IGN). La medida incluye el tejado, así que se descuenta media pendiente.
med = 0
try: alt = json.load(open(R + '/data/raw/alturas.json'))
except OSError: alt = {}
for e in eds:
    v, f = alt.get(e['id']), e.get('fachada')
    if not v or v[2] < 40 or not e.get('plantas') or e.get('uso') in ('industrial', 'agricola') or e.get('especial'): continue
    fijo = (sv.get(e['id']) or {}).get('at') or (sv.get(e['id'][:7]) or {}).get('at') or (t.get(e['id'][:7]) or {}).get('at')
    if fijo: continue
    r = pts(e['p']); fondo = min(max(x for x, _ in r) - min(x for x, _ in r), max(z for _, z in r) - min(z for _, z in r))
    # Manda el láser. Las filas de huecos vistas en foto valen más que las plantas del Catastro, que a veces cuentan el sótano.
    h = (f or {}).get('h'); k = max(1, h.count('/') + 1) if h and h != '_' else e['plantas']; base = 3 + (e['plantas'] - 1) * 2.65
    a = v[0] - min(fondo * .5 * .32, 3.2) * .5; tope, piso = 3 + (k - 1) * 2.65 + 1.8, 2.3 + (k - 1) * 1.75
    if a < piso - 1.6: a = min(base, max(piso, a))
    a = max(piso, min(max(tope, base + 1.8), a))
    if abs(a - base) > .45: e['at'] = round(a, 2); med += 1
    else: e.pop('at', None)
d['solares'] = (d.get('solares') or []) + [p for p in solares if p not in (d.get('solares') or [])]
# Muros y vallas: solo los vistos en Street View (scripts/muros.json). Los que salían de lindes de parcela se descartan.
antes = len(d['tapias'])
if not os.path.exists(R + '/data/raw/tapias-auto.json') or not d.get('soloVistos'): json.dump(d['tapias'], open(R + '/data/raw/tapias-auto.json', 'w'))
M = json.load(open(R + '/scripts/muros.json')) if os.path.exists(R + '/scripts/muros.json') else []
M += t.get('muros', [])
d['tapias'], d['tapiaTipos'] = [m['p'] for m in M], [dict({'porton': 'no'}, **{k: v for k, v in m.items() if k not in ('p', 'n', 'id')}) for m in M]
d['soloVistos'] = 1
d['mobiliario'] = PC.get('mobiliario', [])
for q in d['pois']: q['nombre'] = PC.get('nombres', {}).get(q['osm'], q['nombre'])
print(f'tapias: {antes} antes, {len(M)} ahora')
# La calle de hormigón que baja a Calle Real termina en su borde: antes seguía hasta el eje y asomaba como un parche claro.
for c in d['calles']:
    # Asfaltadas según Street View de marzo de 2025.
    if c['id'] in (162096225, 361467908, 162096242, 671609076): c['firme'] = 'asphalt'
    if c['id'] == 162096250 and c['p'][-1] > -40: c['p'][-3], c['p'][-1] = -35.1, -41.2
# Las calles secundarias acaban en el borde de la carretera: si llegan al eje, el hormigón asoma entre el asfalto como una raya clara.
_car = [c for c in d['calles'] if c['tipo'] in ('primary', 'tertiary')]
_n = 0
for c in d['calles']:
    if c in _car or c.get('firme') == 'asphalt': continue
    for i, j in ((0, 3), (len(c['p']) - 3, len(c['p']) - 6)):
        x, z, x1, z1 = c['p'][i], c['p'][i + 2], c['p'][j], c['p'][j + 2]
        L = math.hypot(x1 - x, z1 - z)
        def dentro(px, pz):
            m = -9
            for o in _car:
                q = o['p']
                for k in range(0, len(q) - 3, 3):
                    ex, ez = q[k + 3] - q[k], q[k + 5] - q[k + 2]
                    t = max(0, min(1, ((px - q[k]) * ex + (pz - q[k + 2]) * ez) / (ex * ex + ez * ez or 1)))
                    m = max(m, o['ancho'] / 2 - math.hypot(px - q[k] - ex * t, pz - q[k + 2] - ez * t))
            return m
        r = 0
        while r < L - 1 and dentro(x + (x1 - x) * r / L, z + (z1 - z) * r / L) > 0.45: r += 0.1
        if r > 0.1: c['p'][i], c['p'][i + 2] = round(x + (x1 - x) * r / L, 2), round(z + (z1 - z) * r / L, 2); _n += 1
print(f'{_n} extremos de calle recortados al borde de la carretera')
# Paso entre la iglesia y la 3229613: el Catastro dibuja el alero. La señal limita a 3 m, así que el muro va 0,6 m más adentro.
for e in d['edificios']:
    if e['id'].startswith('3229613VM9632N'):
        e['p'] = [-46.5, -6.45, -52.54, -12.79, -57.5, -8.1, -51.29, -2.46]
# Esquinas que el Catastro dibuja por el alero y cerraban la calle (Street View, marzo de 2025: Sebastianas 10 y Mayor 55).
for a, b in (((-100.6, -50.4), (-101.0, -49.3)), ((-104.2, -52.1), (-104.15, -52.5)), ((-96.5, -51.2), (-96.5, -51.6)), ((77.7, 123.1), (77.88, 122.53)), ((-41.2, .3), (-43.2, 1.24))):
    for e in d['edificios']:
        for q in [e['p']] + ([e['fachada']['frente']] if (e.get('fachada') or {}).get('frente') else []):
            for k in range(0, len(q), 2):
                if abs(q[k] - a[0]) < .06 and abs(q[k + 1] - a[1]) < .06: q[k], q[k + 1] = b
# Plaza de La Fuente: las dos líneas de OpenStreetMap pasaban por dentro del huerto; van por la plaza y por el callejón.
for c in d['calles']:
    if c['id'] == 162096232: c['p'] = [-37.5, -5.5, -89.8, -42.5, -5.6, -94.2]
    if c['id'] == 162096255: c['p'] = [10.8, -2.7, -137.8, 2, -3.4, -128.7, -3.6, -3.9, -124.1, -17.8, -4.9, -119.6, -31.8, -5.3, -113.6, -34.5, -5.4, -111.6, -43.2, -5.6, -105.2]; c['ancho'] = min(c['ancho'], 3.6)
json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{n} volúmenes retocados, {mov} fachadas recolocadas, {num} números de portal, {ejes} tejados orientados, {med} alturas corregidas con láser')
