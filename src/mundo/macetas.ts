/** Macetas reales de Huerta de Arriba, sitio por sitio. Street View de marzo de 2025; donde no entra el coche de Google, foto del Catastro de 2015 (se indica en cada una). La forma común está en maceteros.ts. */
import { MAT, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import type { Hueco } from './carpinteria';
import { floresVentana, jardinera, maceta, type Mata, type Vaso } from './maceteros';
import type { Segmento } from './edificios';

/** Una pared vista desde la calle: u son metros desde su esquina izquierda, v lo que sale hacia la calle. */
class Cara {
  n: [number, number];
  constructor(public P: Pared, public m: Malla, public d: Malla, public cortes: Hueco[], public g: (s: number) => number, public segs: Segmento[]) { this.n = [P.nx, P.nz]; }
  en(u: number, y: number, v: number): V3 { return this.P.en(this.P.L - u, y, v); }
  piso(u: number) { return this.g(this.P.L - u); }
  /** Pie del hueco que cae en u, por encima de `min` metros sobre la calle. */
  pie(u: number, min = 0.6) { const s = this.P.L - u, h = this.cortes.filter((c) => s > c.a - 0.05 && s < c.b + 0.05 && c.y0 - this.g(s) > min).sort((a, b) => a.y0 - b.y0)[0]; return h?.y0; }
  /** Maceta en el suelo de la calle; las grandes no se atraviesan. */
  suelta(u: number, v: number, o: Vaso, planta: Mata, alza = 0) { const p = this.en(u, this.piso(u) + alza, v), r = o.r ?? 0.13; maceta(this.m, this.d, p, o, planta); if (r > 0.15) this.segs.push([p[0] - r, p[2], p[0] + r, p[2]], [p[0], p[2] - r, p[0], p[2] + r]); }
  /** Macetas sueltas en el alféizar que hay en u: [u, radio, alto, color, planta]. */
  repisa(min: number, l: [number, number, number, string, Mata, Vaso?][], v = -0.03) { for (const [u, r, h, c, planta, o] of l) { const y = this.pie(u, min); if (y !== undefined) maceta(this.m, this.d, this.en(u, y + 0.003, v), { r, h, c, ...o }, planta); } }
}
const BARRO = '#b2623e';
const MADERA = '#94775a', BREZO = ['#8c4b36', '#a65f42', '#6e4031', '#7d6a44'], SECO = ['#8b7350', '#75603f', '#a08a62'], APAGADO = ['#5d6b3c', '#74703f', '#4b5a33', '#8a5a40'];

/** Dos barras finas que sujetan las macetas del alféizar. */
function barras(C: Cara, a: number, b: number, y: number) { C.d.con(MAT.metal, () => { for (const h of [0.1, 0.21]) C.P.caja(C.d, C.P.L - b, C.P.L - a, y + h, y + h + 0.014, 0.05, 0.064, '#3a3633'); }); }
/** Carretera 45: media cuba de madera con sus aros y una conífera amarillenta. */
export function cuba(m: Malla, segs: Segmento[], x: number, y: number, z: number) {
  const r = 0.31, h = 0.46, N = 16; maceta(m, m, [x, y, z], { r, h, c: MADERA, mat: 'plastico', panza: true }, { planta: 'cipres', porte: 0.95, verde: ['#8d8f3c', '#a79f4a', '#66753a', '#b5a556'], sem: 6 });
  m.con(MAT.metal, () => { for (const [t, k] of [[0.16, 0.8], [0.5, 1.0], [0.82, 0.9]]) for (let i = 0; i < N; i++) { const q = (j: number, v: number): V3 => { const g = (j / N) * 6.283185; return [x + Math.cos(g) * r * (k + 0.025), y + v, z + Math.sin(g) * r * (k + 0.025)]; }, g = ((i + 0.5) / N) * 6.283185; m.quad(q(i, h * t - 0.018), q(i + 1, h * t - 0.018), q(i + 1, h * t + 0.018), q(i, h * t + 0.018), '#4a3f38', [Math.cos(g), 0, Math.sin(g)]); } });
  segs.push([x - r, z, x + r, z], [x, z - r, x, z + r]);
}

const SITIOS: Record<string, [number, number, (C: Cara) => void][]> = {
  // Real 1, costado de la calle: mata rojiza en dos de las tres ventanas.
  '3229503VM9632N_part1': [[-52.5, -37.2, (C) => { for (const [u, a, b, w] of [[2.78, 2.15, 3.05, 0.42], [6.0, 5.1, 7.1, 0.5]]) { const y = C.pie(u, 2); if (y === undefined) continue; barras(C, a - 0.03, b + 0.03, y); floresVentana(C.m, C.d, C.en(u, y + 0.003, -0.03), C.n, w, 0.14, { planta: 'arbusto', verde: BREZO, porte: 0.22, sem: u }, { c: '#7a4a36' }); } }]],
  // Carretera 5: geranios al pie de las cristaleras del balcón y maceta de barro junto a la puerta.
  '3229302VM9632N_part1': [[-131.9, -47.4, (C) => { const f = (u: number, w: number, s: number) => { const y = C.pie(u, 2.5); if (y !== undefined) floresVentana(C.m, C.d, C.en(u, y - 0.015, 0.13), C.n, w, 0.17, { planta: 'geranio', flor: ['#b5473a', '#c4604a'], verde: APAGADO, porte: 0.2, densidad: 0.8, sem: s }, { c: '#8a4f38' }); }; f(3.35, 1.5, 3); f(7.0, 1.05, 8);
    const y = C.pie(5.3, 2.5); if (y !== undefined) maceta(C.m, C.d, C.en(4.6, y - 0.015, 0.36), { r: 0.11, h: 0.19, c: BARRO, plato: true }, { planta: 'seca', porte: 0.1, sem: 4 }); }]],
  // Carretera 43: tres macetas pequeñas tras la reja.
  '3427404VM9632N_part1': [[101.1, 155.2, (C) => C.repisa(0.6, [[5.85, 0.062, 0.11, BARRO, { planta: 'geranio', verde: APAGADO, flor: [], porte: 0.12, sem: 1 }], [6.2, 0.068, 0.12, '#8d4b34', { planta: 'seca', porte: 0.13, sem: 2 }], [6.52, 0.06, 0.1, BARRO, { planta: 'geranio', verde: APAGADO, flor: [], porte: 0.11, sem: 3 }]])]],
  // Carretera 45: jardineras de obra a los lados de la puerta y dos macetas en el balcón.
  '3427406VM9632N_part3': [[112.9, 162.9, (C) => obra45(C, 3.62, 4.32, 5)]],
  '3427406VM9632N_part4': [[117.9, 165.1, (C) => { obra45(C, 1.22, 2.0, 9); const y = C.pie(1.6, 2.5); if (y === undefined) return; maceta(C.m, C.d, C.en(1.35, y - 0.015, 0.36), { r: 0.12, h: 0.2, c: BARRO }, { planta: 'largas', porte: 0.3, densidad: 0.7, sem: 2 }); maceta(C.m, C.d, C.en(1.95, y - 0.015, 0.34), { r: 0.13, h: 0.2, c: '#80543f' }, { planta: 'seca', porte: 0.1, sem: 7 }); }]],
  // San Pedro 3 (foto de 2015): once macetas de barro colgadas de la baranda.
  '3330210VM9633S_part1': [[-33.4, -88.1, (C) => { const y = C.pie(5.0, 2.5); /* la losa queda 0,42 por debajo de la puerta */ if (y !== undefined) [2.32, 2.66, 3.13, 4.12, 4.62, 5.1, 6.16, 6.7, 7.56, 7.92, 8.26].forEach((u, k) => maceta(C.m, C.d, C.en(u, y + 0.38, 0.395), { r: 0.088, h: 0.15, c: k % 3 ? '#b5613c' : '#a4553a' }, { planta: k % 4 === 1 ? 'seca' : 'geranio', flor: [], verde: APAGADO, porte: 0.12, densidad: 0.7, sem: k + 1 })); }]],
  // Huertas 49 (foto de 2015): una maceta en cada extremo del alféizar.
  '3330505VM9633S_part1': [[73.3, -133.5, (C) => C.repisa(0.6, [[1.4, 0.07, 0.12, BARRO, { planta: 'seca', porte: 0.2, verde: SECO, sem: 1 }], [2.0, 0.065, 0.11, BARRO, { planta: 'seca', porte: 0.09, verde: SECO, sem: 2 }]])]],
  // Real 47 (foto de 2015): maceta colgada de la pared, pasada la puerta, y jardinera al final del balcón.
  '3428306VM9632N_part2': [[73, 53.4, (C) => { const y = C.piso(7.45) + 1.02; C.d.con(MAT.metal, () => { C.P.caja(C.d, C.P.L - 7.46, C.P.L - 7.44, y - 0.03, y - 0.012, 0, 0.27, '#2b2826'); C.P.caja(C.d, C.P.L - 7.46, C.P.L - 7.44, y - 0.16, y - 0.012, 0, 0.018, '#2b2826'); }); maceta(C.m, C.d, C.en(7.45, y - 0.012, 0.16), { r: 0.13, h: 0.2, c: '#b4573a' }, { planta: 'geranio', flor: ['#b8433a'], verde: APAGADO, porte: 0.17, densidad: 0.7, sem: 3 }); }],
    [75.4, 60.9, (C) => { const y = C.pie(3.0, 2.5); if (y !== undefined) jardinera(C.m, C.d, C.en(3.6, y - 0.015, 0.36), C.n, { w: 0.5, f: 0.17, h: 0.15, c: '#b4573a' }, { planta: 'seca', porte: 0.13, sem: 5 }); }]],
  // Real 49 (foto de 2015): dos macetones con arbusto, uno a cada lado de la puerta de arco.
  '3428307VM9632N_part1': [[81.3, 66, (C) => { C.suelta(2.42, 0.36, { r: 0.21, h: 0.38, c: '#5b524b', mat: 'plastico', plato: true }, { planta: 'arbusto', porte: 0.42, verde: ['#41582b', '#5a7137', '#76883f'], sem: 1 }); C.suelta(0.02, 0.42, { r: 0.2, h: 0.36, c: '#5b524b', mat: 'plastico', plato: true }, { planta: 'arbusto', porte: 0.36, verde: ['#41582b', '#5a7137', '#76883f'], sem: 2 }); }]],
};
/** Jardinera baja de mampostería oscura con el borde claro y la mata seca. */
function obra45(C: Cara, a: number, b: number, sem: number) { const u = (a + b) / 2, y = C.piso(u); jardinera(C.m, C.d, C.en(u, y - 0.06, 0.2), C.n, { w: b - a, f: 0.36, h: 0.4, c: '#8d857a', mat: 'piedra', grueso: 0.07 }, { planta: 'seca', porte: 0.36, densidad: 2.2, verde: SECO, sem }); }

/** La llama edificios.ts en cada pared exterior, cuando sus huecos ya están abiertos. */
export function macetas(id: string, P: Pared, m: Malla, d: Malla, cortes: Hueco[], g: (s: number) => number, segs: Segmento[]) {
  const l = SITIOS[id]; if (!l) return; const e = P.en(P.L, 0, 0);
  for (const [x, z, f] of l) if (Math.hypot(e[0] - x, e[2] - z) < 0.25) f(new Cara(P, m, d, cortes, g, segs));
}
