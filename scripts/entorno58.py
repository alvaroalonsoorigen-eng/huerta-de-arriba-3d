"""Casas y cierres alrededor del parque infantil y de Carretera 17, según Street View de marzo de 2025 y las fotos del Catastro de 2015.
Se puede repetir: deja las fichas y los cierres siempre igual."""
import json, math
SV, PU, CI, SU = 'scripts/street_view.json', 'public/data/pueblo.json', 'scripts/cierres.json', 'scripts/suelos.json'
CA = [-54.8, 41.8, -34.8, 31.2, -26.7, 48.5, -45.6, 58]
TECHO = {'ca': CA, 'cp': [0, 2], 'tp': [3, 6.05, 0.06], 'pd': 0.36}
CREMA = {'m': 'r', 'c': '#a89a80', 'k': '#d9dad6', 'kp': '#e6e6e1', 'kd': '#80858a', 'po': 'metal', 'at': 6.4, 'al': 'madera', 'tj': '#8d5145', 'q': 0}
F = {
 '3228501VM9632N_part1': {'al': 'no', 'cu': 'placa', 'tj': '#67665d', 'k': '#5f6c70'},
 '3228501VM9632N_part2': {**TECHO, 'c': '#b3a996', 'h': 'X@1.7:0.95::0:2.05/X@1.35:0.75::3.9:5.0/X@10.6:0.62::2.4:3.3 X@7.3:0.6::2.6:3.25/X@5.8:0.5::4.7:5.3',
   'cm': [[-46.5, 42.3, 5], [-44.6, 40.9, 5], [-44.7, 44.4, 5], [-44.9, 45.9, 5]]},
 '3228505VM9632N_part1': {**TECHO, 'c': '#a89d8c', 'h': 'X@2.15:0.5::0.3:0.95/X@1.45:0.3::2.15:2.75 X@2.4:0.3::2.2:2.85/X@2.6:0.62::3.75:4.45',
   'cm': [[-46.9, 53.9, 6], [-45.4, 54.6, 7], [-43.2, 47.8, 11], [-42.6, 49.6, 5], [-41.6, 50.0, 10], [-41.6, 51.6, 8]]},
 '3228505VM9632N_part2': {**CREMA, 'ca': None, 'pd': None, 'h': 'P@0.95:0.9 R@3.25:1.2/V@1.35:0.75 B@3.3:0.95:0.3/v@1.3:0.45 v@3.4:0.7', 'cm': [[-39.6, 53.3, 9]]},
 '3228504VM9632N_part1': {**CREMA, 'h': 'P@5.0:1.5 R@6.6:0.55/V@5.0:1.35/v@5.05:0.6'},
 '3228502VM9632N_part1': {'otras': [{'frente': [-34.8, 31.2, -43.3, 35.7], 'm': 'm', 'c': '#9f8f78', 'h': 'V@7.75:0.7::1.1:2.2/V@7.15:0.6::4.2:5.0'}]},
 '3328302VM9632N_part1': {'m': 'r', 'c': '#cbc5b6', 'k': '#6a5a4a', 'al': 'madera', 'h': '_', 'at': 5.6, 'q': 0, 'frente': [-46.1, 59.8, -42, 57.6], 'otras': [{'frente': [-42, 57.6, -36.4, 65.6], 'm': 'r', 'c': '#d3d1ca', 'h': '_'}]},
 '3229620VM9632N_part1': {'c': '#a3947f', 'rc': '#aaa69c', 'k': '#5a3426', 'kp': '#6d4232', 'h': 'R@1.0:1.3 R@3.3:1.1 R@6.05:1.35/V@1.0:1.2 B@3.3:0.85:-1 V@6.05:1.1 C@3.45:6.7/v@3.3:0.55'},
 '3229618VM9632N_part1': {'at': 6.55, 'kd': '#2f2b2a', 'h': 'R@2.9:1.0/B@2.1:1.3:-1 B@5.4:1.3:-1 C@4.2:6.2/V@2.1:0.95 V@5.4:0.95'},
}
sv = json.load(open(SV)); d = json.load(open(PU))
for e in d['edificios']:
    n = F.get(e['id'])
    if not n: continue
    f = dict(e.get('fachada') or {}); g = dict(sv.get(e['id']) or {})
    for t in (f, g):
        for k, v in n.items():
            if v is None: t.pop(k, None)
            else: t[k] = v
    f.setdefault('frente', g.get('frente')); e['fachada'] = f; sv[e['id']] = {**f, **g}
# Plátanos podados del parque y de la carretera: van modelados en entorno58.ts, sin hoja; fuera los árboles frondosos que ocupaban su sitio.
d['arboles'] = [a for a in d['arboles'] if min(math.dist(a[:2], q) for q in ((-65.3, 56.4), (-61.5, 35.2))) > 1]
d['mobiliario'] = [m for m in d['mobiliario'] if not (m['t'] == 'papelera' and math.dist((m['x'], m['z']), (-66.1, 40)) < 1)]
json.dump(sv, open(SV, 'w'), ensure_ascii=False, indent=1); json.dump(d, open(PU, 'w'), ensure_ascii=False, separators=(',', ':'))

L = []
N = 'Murete de mampostería con dos barras entre pilares de arenisca (Street View, marzo de 2025); los pilares, el portón y la papelera van en entorno58.ts'
def tramo(a, b, s0, s1):
    l = math.dist(a, b); u = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); return [round(a[0] + u[0] * s0, 2), round(a[1] + u[1] * s0, 2), round(a[0] + u[0] * s1, 2), round(a[1] + u[1] * s1, 2)]
A, B, C = (-76.5, 27.63), (-65.24, 40.82), (-45.3, 30.7)
def valla(p): L.append({'ref': 'parque', 'p': p, 'tipo': 'jardin', 'tubos': 1, 'teja': False, 'porton': 'no', 'color': '#8d8474', 'marco': 2, 'murete': 0.7, 'reja_h': 0.42, 'reja_color': '#55565a', 'n': N})
for a, b in ((0.2, 7.3), (7.7, 12.1), (16.0, 17.1)): valla(tramo(A, B, a, b))
Q = [0.2, 4.8, 9.2, 13.6, 18.0, 22.3]
for a, b in zip(Q, Q[1:]): valla(tramo(B, C, a + 0.2, b - 0.2 if b < 22 else b))
L.append({'ref': 'muro musgoso del prado', 'p': [-70.7, 49.3, -68.6, 51.4, -66.8, 53.3, -65.3, 55.0], 'tipo': 'piedra', 'remate': 'musgo', 'teja': False, 'porton': 'no', 'alto': 0.95, 'color': '#847a63', 'n': 'Muro de piedra seca con musgo, entre la cancela negra y el plátano. Street View, marzo de 2025; sitio y alto estimados'})
# El archivo lleva una ficha por línea: se cambian solo las de este trabajo.
t = [l for l in open(CI).read().split('\n') if '"ref": "parque"' not in l and '"ref": "muro musgoso del prado"' not in l]
n = next(q for q, l in enumerate(t) if l.startswith('"cierres"'))
t[n + 1:n + 1] = ['  ' + json.dumps(c, ensure_ascii=False) + ',' for c in L]
for q, l in enumerate(t[:-1]):
    if t[q + 1].strip() in (']', '],') and l.endswith(','): t[q] = l[:-1]
open(CI, 'w').write('\n'.join(t)); json.load(open(CI)); print('fichas', len(F), 'cierres', len(L))
