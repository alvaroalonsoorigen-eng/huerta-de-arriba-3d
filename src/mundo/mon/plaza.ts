/** Plaza San Vitores. Pavimentos, terraza de hormigón rojo, peldaños, farolas, banco y barandilla, medidos sobre las fotos de dron de Wikimedia
 *  Commons (julio de 2025, CC BY-SA 4.0) y la foto aérea del IGN. Mismos ejes (s, t) que la iglesia. Alturas de la terraza: estimadas en la foto. */
import { ShapeUtils, Vector2 } from 'three';
import { alturaTerreno, dentro, registrarSuelo, type Datos } from '../../datos';
import { MAT, matiz, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { faldonCerrado } from '../bordes';
import { ACERAS } from '../calles';
import { F } from './iglesia';
import { al, LABRADA, obra, type P2, Plano, SILLAR, SILLAREJO, tono, torno, tubo } from './obra';

/** Lo que el pavimento sobresale de la cota que pisa el paseante, como en el resto del pueblo. */
const G = 0.19, ROJO = -0.42, MEDIA = -0.78, NEGRO = '#1d1e20';
const ST = (x: number, z: number): P2 => [(x + 32.8) * 0.935 - (z - 7.1) * 0.355, -(x + 32.8) * 0.355 - (z - 7.1) * 0.935];
/** Contorno de la terraza roja, de la esquina de la iglesia a las casas del este y a la calle Real. */
const ROJA: P2[] = [[15.2, 2.45], [14.95, -0.95], [25.3, -0.75], [34.2, 0.2], [34.4, 5.2], [34.2, 10.7], [32.7, 12.15], [22.5, 12.05], [20.9, 11.7], [15.6, 11.5], [15.6, 9.7], [14.6, 9.7]];
/** Cuña entre las losas azules y el borde de la terraza roja. */
const CUÑA: P2[] = [[25.45, -0.7], [34.2, -0.7], [34.2, 0.2], [25.45, -0.733]];
const S1 = [16.85, 17.95], S2 = [24.55, 25.45];
/** Los dos tramos de peldaños en el plano: la lámina común no se pinta debajo, que asomaba entre las huellas en franjas rosas. */
export const PELDAÑOS: P2[][] = [[S1, -6.35, -0.95], [S2, -6.2, -0.75]].map(([s, a, b]) => { const [u, v] = s as number[], t0 = (a as number) - 0.15, t1 = (b as number) + 0.1; return [F(u - 0.12, t0), F(v + 0.12, t0), F(v + 0.12, t1), F(u - 0.12, t1)]; });
const tope = (t: number) => ROJO - 0.02 * Math.max(0, t) - 0.07 * Math.max(0, -1.5 - t), medio = (t: number) => MEDIA - 0.135 * Math.max(0, -4 - t);
/** Escalón que toca en un tramo de tres peldaños. */
const grada = (f: number, a: number, b: number) => a + ((b - a) * Math.min(3, Math.floor(f * 3) + 1)) / 3;
/** Cota del pavimento; `tr` es la del terreno. */
function nivel(s: number, t: number, tr: number, roja: boolean) {
  const base = tr + G;
  if (roja || s > S2[1]) return Math.max(base, tope(t));
  if (s > S2[0]) return Math.max(base, grada((s - S2[0]) / (S2[1] - S2[0]), medio(t), tope(t)));
  if (s > S1[1]) return Math.max(base, medio(t));
  if (s > S1[0]) return Math.max(base, grada((s - S1[0]) / (S1[1] - S1[0]), base, medio(t)));
  return base;
}
const enRoja = (s: number, t: number) => dentro(s, t, ROJA.flat());
/** Se llama junto a los demás suelos propios, antes de levantar nada. */
export function sueloPlaza(d: Datos) {
  const z = d.zonas.find((q) => q.nombre === 'Plaza San Vitores'); if (!z) return;
  const y = (x: number, zz: number) => { const [s, t] = ST(x, zz), tr = alturaTerreno(d, x, zz); return nivel(s, t, tr, enRoja(s, t)) - G; };
  registrarSuelo(d, { x0: -24, x1: 1.5, z0: -17, z1: 14, dentro: (x, zz) => { const [s, t] = ST(x, zz), r = enRoja(s, t) || dentro(s, t, CUÑA.flat()); return (r || (s > S1[0] && t < -0.7 && t > -14 && dentro(x, zz, z.p))) && y(x, zz) > alturaTerreno(d, x, zz) + 0.004; }, y });
}

const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const u = a / (a - b); o.push([p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u]); } }); return o; };

export function plaza(d: Datos, m: Malla, segs: Segmento[]) {
  const z = d.zonas.find((q) => q.nombre === 'Plaza San Vitores'); if (!z) return;
  const O = obra(m, m), ter = (s: number, t: number) => alturaTerreno(d, ...F(s, t)), giro = m.giro;
  // Contorno de la plaza algo más ancho al oeste, donde están los plátanos y el banco.
  const W: P2[] = []; for (let k = 0; k < z.p.length; k += 2) { const q = ST(z.p[k], z.p[k + 1]); W.push(q[0] < 6 && q[1] > -30 && q[1] < 1 ? [q[0] - (q[0] < 1.5 ? 0.3 : 1.2), q[1]] : q); }
  // Las puertas que dan a la plaza ponen el umbral por encima del enlosado.
  for (const r of [W, ROJA]) ACERAS.push({ q: r.flatMap(([s, t]) => F(s, t)), sobre: G });
  /** Pavimento de un contorno recortado a una franja, en trozos de `C` metros que siguen la cota. */
  const piso = (r: P2[], [s0, s1, t0, t1]: number[], y: (s: number, t: number) => number, mat: number, c: string, C = 1.5, h = 0) => m.con(mat, () => {
    const R = corta(corta(corta(corta(r, 0, s0, true), 0, s1, false), 1, t0, true), 1, t1, false); if (R.length < 3) return;
    const a = R.map((p) => p[0]), b = R.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...a) / C); i * C < Math.max(...a); i++) for (let j = Math.floor(Math.min(...b) / C); j * C < Math.max(...b); j++) {
      const q = corta(corta(corta(corta(R, 0, i * C, true), 0, (i + 1) * C, false), 1, j * C, true), 1, (j + 1) * C, false); if (q.length < 3) continue;
      const V = q.map(([s, t]): V3 => { const p = F(s, t); return [p[0], y(s, t) + h, p[1]]; }); for (const [e, f, g] of ShapeUtils.triangulateShape(q.map((p) => new Vector2(...p)), [])) m.tri(V[e], V[f], V[g], c, [0, 1, 0]);
    }
  });
  const base = (s: number, t: number) => ter(s, t) + G, alta = (s: number, t: number) => Math.max(base(s, t), tope(t)), desc = (s: number, t: number) => Math.max(base(s, t), medio(t));
  faldonCerrado(m, W.map(([s, t]) => F(s, t)), (x, zz) => alturaTerreno(d, x, zz), G, '#8b867a', MAT.hormigon);
  m.giro = Math.atan2(-0.355, 0.935);
  const ARIDO = '#9a8f7d', AZUL = '#7f868a', CLARA = '#a5a295', RAYA = '#8b969b', INF = 99;
  // Ante la iglesia, losas de árido lavado con rayas azuladas; después, una banda de losa gris, el enlosado claro y el andén de los árboles.
  piso(W, [-INF, S1[0], -6.3, INF], base, MAT.losa, ARIDO); piso(W, [-INF, S1[0], -9.2, -6.3], base, MAT.losa, AZUL);
  piso(W, [-INF, 3, -INF, -9.2], base, MAT.losa, AZUL); piso(W, [3, 17.4, -INF, -9.2], base, MAT.losa, CLARA); piso(W, [17.4, 20.4, -INF, -9.2], base, MAT.losa, AZUL); piso(W, [20.4, INF, -INF, -9.2], base, MAT.losa, ARIDO);
  piso(W, [8.9, 13.4, -17.8, -13.2], base, MAT.losa, AZUL, 1.5, 0.004);
  for (const [s0, s1, t0, t1] of [[1, 14.9, -2.15, -1.9], [1.1, 1.35, -6.3, -0.4], [4.5, 4.75, -6.3, -1], [11.2, 11.45, -6.3, -1], [14.65, 14.9, -6.3, -1.2]]) piso(W, [s0, s1, t0, t1], base, MAT.enfoscado, RAYA, 1.5, 0.005);
  piso(W, [S1[1], S2[0], -9.2, -0.75], desc, MAT.losa, ARIDO); piso(W, [S1[0], S1[1], -9.2, -6.35], base, MAT.losa, ARIDO); piso(W, [S2[0], S2[1], -9.2, -6.2], alta, MAT.losa, AZUL); piso(W, [S2[1], INF, -9.2, -0.7], alta, MAT.losa, AZUL);
  // Terraza roja, con las juntas donde se ven en la foto y una cinta de adoquín en su borde.
  for (const q of [[-INF, INF, 0.25, INF], [-INF, 25.4, -INF, 0.25], [34, INF, -INF, 0.25]]) piso(ROJA, q, alta, MAT.hormigon, '#64403a', 2); for (const s of [19.3, 24.1, 28.8]) piso(ROJA, [s - 0.012, s + 0.012, s > 25.4 ? 0.25 : -INF, INF], alta, MAT.liso, '#4b3b36', 2, 0.004); for (const t of [2.4, 6.6]) piso(ROJA, [-INF, INF, t - 0.012, t + 0.012], alta, MAT.liso, '#4b3b36', 2, 0.004);
  // La cinta ocupa su sitio, sin rojo debajo, y llega hasta las losas azules.
  piso(ROJA, [25.4, 34, -INF, 0.25], alta, MAT.adoquin, '#8d8c86', 2); piso(CUÑA, [-INF, INF, -INF, INF], alta, MAT.adoquin, '#8d8c86', 2);
  m.giro = giro;
  // Canto de la terraza hacia la calle Real.
  m.con(MAT.hormigon, () => { for (let k = 5; k < 9; k++) { const a = ROJA[k], b = ROJA[k + 1], n = 8; for (let i = 0; i < n; i++) { const p = (f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], u = p(i / n), v = p((i + 1) / n), A = F(...u), B = F(...v), Q = new Plano(A, B, 0), yu = alta(...u), yv = alta(...v); m.quad([A[0], yu, A[1]], [B[0], yv, B[1]], [B[0], yv - 0.6, B[1]], [A[0], yu - 0.6, A[1]], '#83655e', [-Q.n[0], 0, -Q.n[2]]); } } });
  // Peldaños: tres huellas de piedra oscura con su canto, de una pieza cada 1,2 m.
  const escalera = ([a, b]: number[], t0: number, t1: number, baja: (t: number) => number, sube: (t: number) => number) => { const n = Math.round((t1 - t0) / 1.2), P = 3; for (let i = 0; i < P; i++) for (let k = 0; k < n; k++) { const u0 = t0 + ((t1 - t0) * k) / n + 0.004, u1 = t0 + ((t1 - t0) * (k + 1)) / n - 0.004, s0 = a + ((b - a) * i) / P, s1 = a + ((b - a) * (i + 1)) / P, h = (t: number, q: number) => Math.max(base(s0, t), baja(t) + ((sube(t) - baja(t)) * q) / P), Q = new Plano(F(s0, u1), F(s0, u0), 0, -9), c = tono(['#77766f', '#828179', '#8a8a83'][i], al(i * 5 + k), 0.05), yA = h(u1, i + 1), yB = h(u0, i + 1), g = s1 - s0 + (i === P - 1 ? 0.12 : 0.02);
    Q.con(m, LABRADA, () => { m.quad(Q.en(0, yA, 0.02), Q.en(Q.L, yB, 0.02), Q.en(Q.L, yB, -g), Q.en(0, yA, -g), c, [0, 1, 0]); m.quad(Q.en(0, yA - 0.4, 0), Q.en(Q.L, yB - 0.4, 0), Q.en(Q.L, yB - 0.04, 0), Q.en(0, yA - 0.04, 0), c, Q.n); m.quad(Q.en(0, yA - 0.04, 0.02), Q.en(Q.L, yB - 0.04, 0.02), Q.en(Q.L, yB, 0.02), Q.en(0, yA, 0.02), '#a3a29a', Q.n);
      // Canto claro de la huella y costado cerrado en los dos extremos del tramo: desde arriba se leía como una tira pegada.
      m.quad(Q.en(0, yA + 0.002, 0.02), Q.en(Q.L, yB + 0.002, 0.02), Q.en(Q.L, yB + 0.002, -0.035), Q.en(0, yA + 0.002, -0.035), '#a3a29a', [0, 1, 0]);
      for (const [q, y, s] of [[0, yA, -1], [Q.L, yB, 1]]) m.quad(Q.en(q, y - 0.4, 0.02), Q.en(q, y - 0.4, -g), Q.en(q, y, -g), Q.en(q, y, 0.02), c, [(F(s0, u0)[0] - F(s0, u1)[0]) * s, 0, (F(s0, u0)[1] - F(s0, u1)[1]) * s]); }); } };
  escalera(S1, -6.35, -0.95, (t) => base(S1[0], t), medio); escalera(S2, -6.2, -0.75, medio, tope);
  // Muro de la terraza con albardilla y verja de hierro.
  const verja = (P: Plano, s0: number, s1: number, h: number) => { const N = Math.max(1, Math.round((s1 - s0) / 2.45)); m.con(MAT.metal, () => { for (let k = 0; k <= N; k++) { const s = s0 + ((s1 - s0) * k) / N; P.caja(m, s - 0.03, s + 0.03, h - 0.05, h + 1, -0.03, 0.03, NEGRO); P.rect(m, s - 0.03, s + 0.03, h - 0.05, h + 1, -0.03, NEGRO); } for (const q of [0.12, 0.9]) tubo(m, [P.en(s0, h + q, 0), P.en(s1, h + q, 0)], 0.016, NEGRO, 4); const n = Math.round((s1 - s0) / 0.13); for (let k = 1; k < n; k++) { const s = s0 + ((s1 - s0) * k) / n; tubo(m, [P.en(s, h + 0.12, 0), P.en(s, h + 0.9, 0)], 0.008, NEGRO, 4); torno(m, P.en(s, h + 0.49, 0), [[0.008, 0], [0.018, 0.03], [0.008, 0.06]], 4, NEGRO); } }); };
  { const A = F(14.95, -0.98), B = F(24.75, -0.8), P = new Plano(A, B, 0, MEDIA), h = ROJO + 0.12, O2 = new Plano(F(15.1, 1.75), F(14.95, -0.98), 0, -1.1);
    for (const [Q, w] of [[P, 0.32], [O2, 0.3]] as [Plano, number][]) { Q.con(m, SILLAREJO, () => { Q.rect(m, 0, Q.L, -2.5, h, 0, '#9a8c72'); Q.rect(m, 0, Q.L, h - 0.3, h, -w, '#9a8c72'); }); Q.con(m, SILLAR, () => { m.quad(Q.en(-0.04, h + 0.1, 0.05), Q.en(Q.L + 0.04, h + 0.1, 0.05), Q.en(Q.L + 0.04, h + 0.1, -w - 0.05), Q.en(-0.04, h + 0.1, -w - 0.05), '#8f887a', [0, 1, 0]); Q.rect(m, -0.04, Q.L + 0.04, h, h + 0.1, 0.05, '#8f887a'); m.quad(Q.en(0, h, -w - 0.05), Q.en(Q.L, h, -w - 0.05), Q.en(Q.L, h + 0.1, -w - 0.05), Q.en(0, h + 0.1, -w - 0.05), '#8f887a', [-Q.n[0], 0, -Q.n[2]]); }); }
    { const Q = new Plano(B, F(24.75, -0.45), 0, MEDIA); Q.con(m, SILLAREJO, () => Q.rect(m, 0, Q.L, -2, h + 0.1, 0, '#9a8c72')); }
    const V = new Plano(F(15.1, -0.82), F(24.7, -0.64), 0), V2 = new Plano(F(15.24, 1.6), F(15.1, -0.82), 0); verja(V, 0, V.L, h + 0.1); verja(V2, 0, V2.L, h + 0.1); segs.push([...A, ...B], [...F(15.1, 1.75), ...A], [...B, ...F(24.8, -0.5)]); }
  // Farolas de pie, una a cada lado del rellano.
  for (const [s, t] of [[18.35, -4.75], [24.1, -4.45]]) { const [x, zz] = F(s, t), y = desc(s, t); m.con(MAT.metal, () => { torno(m, [x, y, zz], [[0.1, -0.25], [0.1, 0.45]], 6, NEGRO); }); m.con(MAT.metal, () => torno(m, [x, y - 0.05, zz], [[0.2, -0.2], [0.2, 0.1], [0.15, 0.14], [0.13, 0.4], [0.15, 0.46], [0.1, 0.55], [0.075, 0.95], [0.1, 1.0], [0.1, 1.06], [0.06, 1.12], [0.05, 2.1], [0.075, 2.14], [0.075, 2.2], [0.045, 2.26], [0.04, 2.95], [0.09, 3.02], [0.03, 3.1]], 12, NEGRO)); O.farol([x, y + 3.12, zz], [0.935, 0, -0.355], [0.355, 0, 0.935], 1.25); segs.push([x - 0.1, zz, x + 0.1, zz], [x, zz - 0.1, x, zz + 0.1]); }
  // Banco de piedra del andén, sobre tres dados, y los alcorques de los plátanos.
  { const A = F(4.9, -13.5), B = F(4.9, -10.9), y = Math.max(base(4.65, -13.5), base(4.65, -10.9)), P = new Plano(A, B, y); P.con(m, LABRADA, () => { const n = 3; for (let k = 0; k < n; k++) P.caja(m, (P.L * k) / n + 0.006, (P.L * (k + 1)) / n - 0.006, 0.36, 0.48, -0.5, 0, tono('#a39a88', al(k * 7), 0.1), 0.015); for (const s of [0.1, P.L / 2 - 0.13, P.L - 0.36]) P.caja(m, s, s + 0.26, -0.4, 0.36, -0.44, -0.06, '#938a78', 0.01); });
    m.con(LABRADA > 0 ? MAT.piedra : MAT.piedra, () => { const e = P.en(0, 0.36, -0.5), f = P.en(P.L, 0.36, -0.5); m.quad(e, f, [f[0], f[1] + 0.12, f[2]], [e[0], e[1] + 0.12, e[2]], '#a39a88', [-P.n[0], 0, -P.n[2]]); }); const q = P.en(0, 0, -0.5), r = P.en(P.L, 0, -0.5); segs.push([...A, ...B], [q[0], q[2], r[0], r[2]], [...A, q[0], q[2]], [...B, r[0], r[2]]); }
  for (const [x, zz] of PLATANOS) { const [s, t] = ST(x, zz); piso([[s - 0.55, t - 0.55], [s + 0.55, t - 0.55], [s + 0.55, t + 0.55], [s - 0.55, t + 0.55]], [-INF, INF, -INF, INF], base, MAT.tierra, matiz('#3f382f', 0.5).getStyle(), 1.5, 0.012); segs.push([x - 0.15, zz, x + 0.15, zz], [x, zz - 0.15, x, zz + 0.15]); }
}
/** Plátanos podados del andén oeste: la separación sale de la foto; la línea, de las copas en las aéreas de 2020 y 2023, que coinciden (antes caía 1,5 a 2,5 m al oeste, sobre el paso de cebra). */
export const PLATANOS: P2[] = [[3.1, -5.6], [3.38, -8.9], [3.7, -12.2], [4.2, -15.5], [4.55, -18.8], [4.68, -22.1], [4.95, -25.4]].map(([s, t]) => { const [x, z] = F(s, t); return [Math.round(x * 100) / 100, Math.round(z * 100) / 100]; });
