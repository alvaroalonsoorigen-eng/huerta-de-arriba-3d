"""Añade a public/data/pueblo.json los cierres vistos (scripts/cierres.json) y el suelo de las parcelas vacías (scripts/suelos.json).
Va después de retocar.py y de terreno_detalle.py; `npm run cocer` lo llama solo. Se puede repetir las veces que haga falta."""
import json, math, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = R + '/public/data/pueblo.json'
d = json.load(open(J)); lee = lambda n: json.load(open(R + '/scripts/' + n)) if os.path.exists(R + '/scripts/' + n) else {}
C, S = lee('cierres.json'), lee('suelos.json')
fuera = C.get('quita', [])
viejas = [(p, t) for p, t in zip(d['tapias'], d['tapiaTipos']) if not t.get('cierre') and not any(math.dist(p[:2], q) < .1 for q in fuera)]
def parte(p):
    """Puntos cada 2,5 m como mucho, para que el muro siga el terreno sin saltos."""
    o = p[:2]
    for k in range(0, len(p) - 3, 2):
        a, b = p[k:k + 2], p[k + 2:k + 4]; n = max(1, math.ceil(math.dist(a, b) / 2.5))
        for i in range(1, n + 1): o += [round(a[c] + (b[c] - a[c]) * i / n, 2) for c in (0, 1)]
    return o
nuevas = [(parte(c['p']), dict({k: v for k, v in c.items() if k not in ('p', 'n', 'ref')}, cierre=1)) for c in C.get('cierres', [])]
d['tapias'], d['tapiaTipos'] = [p for p, _ in viejas + nuevas], [t for _, t in viejas + nuevas]
limpia = lambda l: [{k: v for k, v in x.items() if k not in ('n', 'ref')} for x in l]
d['parcelas'] = {'suelos': limpia(S.get('suelos', [])), 'invernaderos': limpia(S.get('invernaderos', [])), 'cancelas': limpia(C.get('cancelas', [])), 'cobertizos': limpia(C.get('cobertizos', [])), 'piscinas': limpia(S.get('piscinas', []))}
json.dump(d, open(J, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f"{len(nuevas)} cierres, {len(d['parcelas']['cancelas'])} cancelas, {len(d['parcelas']['suelos'])} suelos y {len(d['parcelas']['invernaderos'])} invernaderos")
