/** Piezas propias de algunas casas, leídas en Street View (marzo de 2025) y en la foto de fachada del Catastro (2015). */
import { azar } from '../datos';
import { Malla, MAT, type V3 } from './malla';
import type { Pared } from './pared';
import type { Segmento } from './edificios';

type Obra = { g: (s: number) => number; ale: number; vuelo: number; segs: Segmento[] };
const FORJA = '#1f1d1b', ZINC = '#8b9092', PARDO = '#4a382e', MUSGO = '#7f7c6c', HUELLA = '#8f8a78', SOLADO = '#7a5644';

/** Barra recta entre dos puntos dados como [s, distancia a la pared, altura]. */
function barra(m: Malla, P: Pared, a: [number, number, number], b: [number, number, number], r: number, c: string) {
  const A = P.en(a[0], a[2], a[1]), B = P.en(b[0], b[2], b[1]), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1, t = d.map((v) => v / l);
  const u: V3 = Math.abs(t[1]) > 0.95 ? [P.ux, 0, P.uz] : (() => { const h = Math.hypot(t[0], t[2]); return [-t[2] / h, 0, t[0] / h] as V3; })();
  const w: V3 = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const e = (q: V3, i: number, j: number): V3 => [q[0] + (u[0] * i + w[0] * j) * r, q[1] + (u[1] * i + w[1] * j) * r, q[2] + (u[2] * i + w[2] * j) * r];
  for (const [i0, j0, i1, j1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) m.quad(e(A, i0, j0), e(A, i1, j1), e(B, i1, j1), e(B, i0, j0), c, [u[0] * (i0 + i1) + w[0] * (j0 + j1), u[1] * (i0 + i1) + w[1] * (j0 + j1), u[2] * (i0 + i1) + w[2] * (j0 + j1)]);
}

/** Casa de calle Real con escalera de piedra, rellano y barandilla (placa con el 5). Medidas: u desde la esquina izquierda, f hacia la calle. */
function escaleraReal(m: Malla, d: Malla, P: Pared, o: Obra) {
  // Solo el lado de la puerta, de 7,5 m, que mira al este.
  if (Math.abs(P.L - 7.53) > 0.1 || P.nx < 0.8) return;
  const L = P.L, S = (u: number) => L - u, g = o.g(S(4)), H = 0.85, yr = g + H, h = H / 5, F0 = 0.4, F1 = 1.5, T = (F1 - F0) / 4;
  const cuerpo = (u0: number, u1: number, f0: number, f1: number, y: number, c: string, ch: string, mat: number) => {
    m.con(mat, () => P.caja(m, S(u1), S(u0), g - 0.35, y - 0.05, f0, f1, c, false));
    m.con(MAT.hormigon, () => P.caja(m, S(u1), S(u0), y - 0.05, y, f0, f1 + 0.015, ch, false));
  };
  cuerpo(2.7, 3.6, 0, F0, yr, MUSGO, SOLADO, MAT.piedra); cuerpo(3.6, 5.1, 0, 0.77, yr, MUSGO, SOLADO, MAT.piedra);
  for (let k = 1; k <= 4; k++) cuerpo(2.7, 5, 0, F0 + T * k, yr - h * k, MUSGO, HUELLA, MAT.piedra);
  // Barandilla: a la izquierda sale de la pared y baja en diagonal hasta el poste del pie; a la derecha bordea el rellano y vuelve a la pared.
  const a = 0.78, yp = yr - h * 4;
  const tramo = (p: [number, number, number], q: [number, number, number]) => {
    const l = Math.hypot(S(q[0]) - S(p[0]), q[1] - p[1]), n = Math.max(1, Math.round(l / 0.12)), en = (t: number, y: number): [number, number, number] => [S(p[0] + (q[0] - p[0]) * t), p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + y];
    barra(d, P, en(0, a), en(1, a), 0.018, FORJA); barra(d, P, en(0, 0.09), en(1, 0.09), 0.011, FORJA);
    for (let k = 1; k < n; k++) { const t = k / n; barra(d, P, en(t, 0.09), en(t, a), 0.007, FORJA); barra(d, P, en(t, a * 0.52), en(t, a * 0.52 + 0.045), 0.015, FORJA); }
  };
  const poste = (u: number, f: number, y: number) => barra(d, P, [S(u), f, y - 0.03], [S(u), f, y + a + 0.03], 0.017, FORJA);
  d.con(MAT.metal, () => {
    tramo([2.74, 0.02, yr], [2.74, F0, yr]); tramo([2.74, F0, yr], [2.74, F1 - 0.05, yp]);
    tramo([3.62, 0.73, yr], [4.4, 0.73, yr]); tramo([4.4, 0.73, yr], [5.06, 0.73, yr]); tramo([5.06, 0.73, yr], [5.06, 0.02, yr]);
    poste(2.74, F0, yr); poste(2.74, F1 - 0.05, yp); for (const u of [3.62, 4.4, 5.06]) poste(u, 0.73, yr);
    // Reja baja del sótano, a la derecha del rellano.
    P.plano(d, S(5.85), S(5.25), g + 0.22, g + 0.62, 0.012, '#171513'); for (let u = 5.27; u < 5.86; u += 0.08) barra(d, P, [S(u), 0.03, g + 0.2], [S(u), 0.03, g + 0.64], 0.007, FORJA);
    // Canalón (foto de 2015) y bajante parda en la esquina izquierda (2025).
    const ye = o.ale - 0.32 * o.vuelo - 0.2, v = o.vuelo;
    P.caja(d, 0.05, L - 0.02, ye, ye + 0.11, v + 0.01, v + 0.13, ZINC);
    P.caja(d, S(0.17), S(0.08), o.g(S(0.1)) + 0.1, ye - 0.3, 0.02, 0.11, PARDO); barra(d, P, [S(0.125), 0.065, ye - 0.33], [S(0.125), v + 0.06, ye + 0.03], 0.045, PARDO);
  });
  // Vidrio alargado de la puerta.
  d.con(MAT.vidrio, () => P.plano(d, S(3.87), S(3.73), yr + 0.95, yr + 1.75, -0.17, '#2a2724'));
  // Jardinera baja de piedra y ladrillo con un arbusto seco.
  m.con(MAT.piedra, () => { P.caja(m, S(2.6), S(1.2), g - 0.3, g + 0.36, 0.5, 0.66, '#a29a8b'); for (const u of [1.2, 2.45]) P.caja(m, S(u + 0.15), S(u), g - 0.3, g + 0.36, 0, 0.5, '#978f80'); });
  m.con(MAT.tierra, () => m.quad(P.en(S(2.5), g + 0.3, 0), P.en(S(1.3), g + 0.3, 0), P.en(S(1.3), g + 0.3, 0.52), P.en(S(2.5), g + 0.3, 0.52), '#5b4a38', [0, 1, 0]));
  d.con(MAT.madera, () => { for (let k = 0; k < 16; k++) { const r = (i: number) => azar('seco' + k + i), u = 1.9 + (r(1) - 0.5) * 0.25, u1 = u + (r(2) - 0.5) * 0.7, y1 = g + 0.65 + r(3) * 0.35, f = 0.2 + r(4) * 0.12, f1 = f + r(5) * 0.18; barra(d, P, [S(u), f, g + 0.28], [S(u1), f1, y1], 0.009, '#5a4a3c'); barra(d, P, [S(u1), f1, y1], [S(u1 + (r(6) - 0.5) * 0.4), f1 + (r(7) - 0.4) * 0.15, y1 + 0.15 + r(8) * 0.3], 0.006, '#66554a'); } });
  const p = (u: number, f: number): [number, number] => { const e = P.en(S(u), 0, f); return [e[0], e[2]]; }, c = [p(2.7, 0), p(2.7, F1), p(5, F1), p(5.1, 0.77), p(5.1, 0)];
  for (let k = 0; k + 1 < c.length; k++) o.segs.push([...c[k], ...c[k + 1]]);
}

/** Mayor 75: porche abierto con cancela baja de barrotes y la puerta de la casa al fondo (foto del Catastro de 2015). */
function porcheMayor75(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 3.26) > 0.1) return;
  const s0 = P.L / 2 - 1.18, s1 = P.L / 2 + 1.18, g = o.g(P.L / 2), v = -0.12;
  d.con(MAT.metal, () => {
    for (const h of [0.1, 1.02]) barra(d, P, [s0, v, g + h], [s1, v, g + h], 0.014, FORJA);
    for (let s = s0 + 0.1; s < s1 - 0.05; s += 0.115) barra(d, P, [s, v, g + 0.06], [s, v, g + 1.06], 0.007, FORJA);
    for (const s of [s0 + 0.02, (s0 + s1) / 2, s1 - 0.02]) barra(d, P, [s, v, g], [s, v, g + (s > s0 + 1 && s < s1 - 1 ? 1.3 : 1.08)], 0.02, FORJA);
  });
  // Puerta oscura en la pared del fondo, de (107.7,133.1) a (111,136), hacia la izquierda.
  const q = (t: number, y: number, n: number): V3 => [107.7 + 0.751 * t - 0.66 * n, y, 133.1 + 0.66 * t + 0.751 * n], n: V3 = [-0.66, 0, 0.751];
  m.con(MAT.madera, () => { m.quad(q(1.1, g, 0.4), q(2.1, g, 0.4), q(2.1, g + 2.15, 0.4), q(1.1, g + 2.15, 0.4), '#33271f', n); for (const t of [1.35, 1.6, 1.85]) m.quad(q(t, g + 0.1, 0.41), q(t + 0.015, g + 0.1, 0.41), q(t + 0.015, g + 2.1, 0.41), q(t, g + 2.1, 0.41), '#1f1712', n); });
  const a = P.en(s0, 0, v), b = P.en(s1, 0, v); o.segs.push([a[0], a[2], b[0], b[2]]);
}

export const PIEZAS: Record<string, ((m: Malla, d: Malla, P: Pared, o: Obra) => void) | undefined> = { '3329309VM9632N_part2': escaleraReal, '3428909VM9632N_part1': porcheMayor75 };
