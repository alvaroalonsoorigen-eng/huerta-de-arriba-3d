/** Piezas propias de algunas casas, leídas en Street View (marzo de 2025) y en la foto de fachada del Catastro (2015). */
import { azar } from '../datos';
import { antena, bajante } from './carpinteria';
import { hojas } from './piezas';
import { Malla, MAT, matiz, type V3 } from './malla';
import { maceta, mata } from './maceteros';
import { Pared } from './pared';
import type { Segmento } from './edificios';
import type { Hueco } from './carpinteria';
import { SEBASTIANAS } from './sebastianas';
import { casa26, casa32 } from './esquina26';
import { TANDA2 } from './tanda2';
import { DIEZ } from './diez';
import { crema58, trasera58, vieja58 } from './trasera58';

type Obra = { techo?: (s: number) => number; g: (s: number) => number; ale: number; vuelo: number; segs: Segmento[]; cortes?: Hueco[] };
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
  d.con(MAT.madera, () => { for (let k = 0; k < 22; k++) { const r = (i: number) => azar('seco' + k + i), u = 1.9 + (r(1) - 0.5) * 0.25, u1 = u + (r(2) - 0.5) * 0.7, y1 = g + 0.65 + r(3) * 0.35, f = 0.2 + r(4) * 0.12, f1 = f + r(5) * 0.18; barra(d, P, [S(u), f, g + 0.28], [S(u1), f1, y1], 0.009, '#5a4a3c'); barra(d, P, [S(u1), f1, y1], [S(u1 + (r(6) - 0.5) * 0.4), f1 + (r(7) - 0.4) * 0.15, y1 + 0.15 + r(8) * 0.3], 0.006, '#66554a'); } });
  for (const [u, w] of [[1.62, 0.22], [2.12, 0.24]]) mata(m, d, P.en(S(u), g + 0.3, 0.26), [P.ux, P.uz], w, 0.2, { planta: 'seca', porte: 0.3, densidad: 1.6, sem: u * 9 });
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
  // Losa de hormigón que vuela sobre el porche, de esquina a esquina.
  m.con(MAT.enfoscado, () => P.caja(m, 0.02, P.L - 0.02, g + 2.62, g + 2.92, -0.05, 0.3, '#b7b2a6'));
  // Puerta oscura en la pared del fondo, de (107.7,133.1) a (111,136), hacia la izquierda.
  const q = (t: number, y: number, n: number): V3 => [107.7 + 0.751 * t - 0.66 * n, y, 133.1 + 0.66 * t + 0.751 * n], n: V3 = [-0.66, 0, 0.751];
  m.con(MAT.madera, () => { m.quad(q(1.1, g, 0.4), q(2.1, g, 0.4), q(2.1, g + 2.15, 0.4), q(1.1, g + 2.15, 0.4), '#33271f', n); for (const t of [1.35, 1.6, 1.85]) m.quad(q(t, g + 0.1, 0.41), q(t + 0.015, g + 0.1, 0.41), q(t + 0.015, g + 2.1, 0.41), q(t, g + 2.1, 0.41), '#1f1712', n); });
  const a = P.en(s0, 0, v), b = P.en(s1, 0, v); o.segs.push([a[0], a[2], b[0], b[2]]);
}

export const PIEZAS: Record<string, ((m: Malla, d: Malla, P: Pared, o: Obra) => void) | undefined> = { '3329309VM9632N_part2': escaleraReal, '3428909VM9632N_part1': porcheMayor75 };

/** ¿Es esta pared la que va de a a b (en cualquier sentido)? */
const es = (P: Pared, a: number[], b: number[]) => { const f = P.en(P.L, 0, 0), q = (x: number, z: number, c: number[]) => Math.hypot(x - c[0], z - c[1]) < 0.25; return (q(P.x, P.z, a) && q(f[0], f[2], b)) || (q(P.x, P.z, b) && q(f[0], f[2], a)); };
/** Pared nueva entre dos puntos, mirando al mismo lado que P. */
const tendida = (P: Pared, a: number[], b: number[]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; return ux * P.ux + uz * P.uz > 0 ? new Pared(a[0], a[1], ux, uz, l) : new Pared(b[0], b[1], -ux, -uz, l); };

/** Carretera 45: un solo balcón de lado a lado con barandilla blanca de barrotes (foto del Catastro). */
function balcon45(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [112.9, 162.9], [116.9, 164.6])) return;
  const Q = tendida(P, [112.9, 162.9], [122.6, 167.2]), y = Math.max(6.7, Math.min(o.g(P.L / 2) + 2.75, o.ale - 1.75)), F = 0.85, a = 0.04, b = Q.L - 0.04, BLANCO = '#e4e4e0', H = 0.95;
  m.con(MAT.hormigon, () => Q.caja(m, a, b, y - 0.17, y - 0.01, -0.12, F, '#8f897e'));
  d.con(MAT.metal, () => {
    for (const h of [0.08, H]) { barra(d, Q, [a, F - 0.05, y + h], [b, F - 0.05, y + h], 0.018, BLANCO); for (const s of [a + 0.02, b - 0.02]) barra(d, Q, [s, 0, y + h], [s, F - 0.05, y + h], 0.018, BLANCO); }
    const n = Math.round((b - a) / 0.125); for (let i = 0; i <= n; i++) { const s = a + 0.02 + ((b - a - 0.04) * i) / n; barra(d, Q, [s, F - 0.05, y], [s, F - 0.05, y + H], i % 12 ? 0.009 : 0.02, BLANCO); }
    for (const s of [a + 0.02, b - 0.02]) for (let f = 0.12; f < F - 0.1; f += 0.125) barra(d, Q, [s, f, y], [s, f, y + H], 0.009, BLANCO);
  });
}

/** Carretera 41: la cubierta plana del garaje es una terraza con cierre de malla y una parra enredada (Catastro, 2015; sigue en 2025). */
function terraza41(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (es(P, [77.7, 138.8], [74, 135.6]) || P.L < 0.5) return;
  const y = o.ale + 0.02, H = 1.25, f = -0.12, GALVA = '#8d9294', SARMIENTO = '#5a4634', n = Math.max(1, Math.round(P.L / 1.9));
  d.con(MAT.metal, () => {
    for (let i = 0; i <= n; i++) { const s = 0.12 + ((P.L - 0.24) * i) / n; barra(d, P, [s, f, y - 0.25], [s, f, y + H + 0.05], 0.022, GALVA); }
    for (const h of [0.06, H]) barra(d, P, [0.12, f, y + h], [P.L - 0.12, f, y + h], 0.008, GALVA);
    // Malla romboidal: hilos cruzados cada 18 cm.
    const p = 0.18, a = 0.12, b = P.L - 0.12, h0 = 0.06, h1 = H;
    for (let q = a - (h1 - h0); q < b; q += p) for (const k of [1, -1]) { const s0 = Math.max(a, q), s1 = Math.min(b, q + h1 - h0), yy = (s: number) => (k > 0 ? h0 + s - q : h1 - (s - q)); if (s1 - s0 > 0.02) barra(d, P, [s0, f, y + yy(s0)], [s1, f, y + yy(s1)], 0.0028, GALVA); }
  });
  const r = (k: number) => azar('parra' + P.x.toFixed(1) + k), brazo = (s: number, j: number) => 0.55 + j * 0.42 + 0.14 * Math.sin(s * 2.3 + j * 2 + P.x);
  d.con(MAT.madera, () => { for (const j of [0, 1]) for (let s = 0.15; s + 0.25 < P.L; s += 0.25) { const u = Math.min(P.L - 0.1, s + 0.25); barra(d, P, [s, f + 0.03, y + brazo(s, j)], [u, f + 0.03, y + brazo(u, j)], 0.014, SARMIENTO); if (r(s * 4 + j) > 0.5) barra(d, P, [s, f + 0.03, y + brazo(s, j)], [s + (r(s * 9 + j) - 0.5) * 0.5, f + 0.05, y + brazo(s, j) + 0.1 + r(s * 7) * 0.25], 0.007, SARMIENTO); } });
  d.con(MAT.hoja, () => hojas(d, Math.round(P.L * 34), P.x * 5 + P.z, 0.12, ['#5d7034', '#6b7d3c', '#4f632e'], (a, b) => { const s = 0.15 + a * (P.L - 0.3), j = b < 0.5 ? 0 : 1, q = P.en(s, y + brazo(s, j) + ((b * 2) % 1 - 0.45) * 0.42, f + 0.05); return { p: q, n: [P.nx, 0.25, P.nz] }; }));
}

/** Número 68, cara de la carretera (Street View, 2025): celosía blanca, bajante, y ático retranqueado forrado de chapa roja con su chimenea. */
function trasera68(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-15.7, 79.3], [-13.5, 82.8])) return;
  const L = P.L, S = (u: number) => L - u, g = o.g(L / 2), BLANCO = '#e6e5e0', CHAPA = '#6c3638';
  const c0 = 0.95, c1 = 3.3, y0 = g + 0.75, y1 = g + 2.15, n = Math.round((c1 - c0) / 0.2), k = Math.round((y1 - y0) / 0.2);
  d.con(MAT.enfoscado, () => {
    P.plano(d, S(c1), S(c0), y0, y1, 0.012, '#6a645c');
    for (let i = 0; i <= n; i++) { const u = c0 + ((c1 - c0) * i) / n; P.caja(d, S(u) - 0.034, S(u) + 0.034, y0, y1, 0.012, 0.05, BLANCO); }
    for (let j = 0; j <= k; j++) { const y = y0 + ((y1 - y0) * j) / k; P.caja(d, S(c1) - 0.022, S(c0) + 0.022, y - 0.034, y + 0.034, 0.012, 0.05, BLANCO); }
  });
  bajante(d, P, S(L - 0.14), g + 0.1, o.ale - 0.1, BLANCO);
  // Ático: 0,7 m por detrás de la fachada; la altura es estimada.
  const F = -0.7, A = -3.4, b0 = o.ale - 0.4, b1 = o.ale + 2.25, x0 = 0.12, x1 = L - 0.12;
  m.con(MAT.metal, () => P.caja(m, x0, x1, b0, b1, A, F, CHAPA));
  d.con(MAT.metal, () => { for (let s = x0; s <= x1; s += 0.2) P.caja(d, s, s + 0.035, b0, b1, F, F + 0.02, '#784042'); });
  const v0 = b0 + 1.35, v1 = b0 + 2.35, a = S(2.2), b = S(1.2);
  d.con(MAT.plastico, () => { P.caja(d, a - 0.06, b + 0.06, v0 - 0.06, v1 + 0.06, F, F + 0.045, BLANCO); });
  d.con(MAT.vidrio, () => { for (const [p, q] of [[a, (a + b) / 2 - 0.02], [(a + b) / 2 + 0.02, b]]) P.plano(d, p, q, v0, v1, F + 0.05, '#2a3035'); });
  const t = (s: number, f: number): V3 => P.en(s, b1 + 0.02 + ((F + 0.3 - f) * 0.62) / 3, f);
  m.con(MAT.teja, () => m.quad(t(x0 - 0.15, F + 0.3), t(x1 + 0.15, F + 0.3), t(x1 + 0.15, A - 0.1), t(x0 - 0.15, A - 0.1), '#a05a40', [0, 1, 0]));
  m.con(MAT.metal, () => { m.quad(t(x0 - 0.15, F + 0.3), t(x1 + 0.15, F + 0.3), P.en(x1 + 0.15, b1 - 0.1, F + 0.3), P.en(x0 - 0.15, b1 - 0.1, F + 0.3), '#5a2a2c', [P.nx, 0, P.nz]); for (const [s, q] of [[x0, -1], [x1, 1]]) m.tri(P.en(s, b1, F), P.en(s, b1, A), t(s, A), CHAPA, [P.ux * q, 0, P.uz * q]); });
  const cs = S(3.3), cf = -2.3;
  m.con(MAT.piedra, () => { P.caja(m, cs - 0.24, cs + 0.24, b1 - 0.1, b1 + 1.45, cf - 0.24, cf + 0.24, '#96573f'); });
  m.con(MAT.hormigon, () => P.caja(m, cs - 0.31, cs + 0.31, b1 + 1.45, b1 + 1.53, cf - 0.31, cf + 0.31, '#a39c90'));
  const w = P.en(S(1), 0, -2.4); antena(d, w[0], b1 + 0.5, w[2], 0.35);
}
/** Número 68, frente: bajante blanca en la esquina derecha (Catastro). */
function frente68(_m: Malla, d: Malla, P: Pared, o: Obra) { if (es(P, [-3, 76.4], [-5.8, 73])) bajante(d, P, 0.12, o.g(0.2) + 0.1, o.ale - 0.15, '#dcdcd8'); }

/** San Pedro 22: subida pegada a la fachada hasta la puerta alta, con muro de piedra y barandilla de forja (Catastro, 2015). Fondo y huellas, estimados. */
function subida22(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [4.4, -45], [9.9, -56.2])) return;
  const S = (u: number) => P.L - u, u0 = 0.15, u1 = 8.3, u3 = 10.4, F = 1.15, y0 = o.g(S(u0)) + 0.1, y1 = o.g(S(9)) + 2.38, N = 12, PIEDRA = '#8d7a62', LOSA = '#8f887c';
  const q0 = P.en(0, 0, 0), aparejo = m.marco, muro = { ox: q0[0], oz: q0[2], ux: P.ux, uz: P.uz, tipo: 2, L: P.L };
  // Rampa recta de mampostería (Street View, 2025): cara vista a trozos para que siga el suelo, y piso liso.
  for (let k = 0; k < N; k++) {
    const a = u0 + ((u1 - u0) * k) / N, b = u0 + ((u1 - u0) * (k + 1)) / N, ya = y0 + ((y1 - y0) * k) / N, yb = y0 + ((y1 - y0) * (k + 1)) / N;
    m.marco = muro;
    m.quad(P.en(S(b), o.g(S(b)) - 0.35, F), P.en(S(a), o.g(S(a)) - 0.35, F), P.en(S(a), ya, F), P.en(S(b), yb, F), PIEDRA, [P.nx, 0, P.nz]); m.marco = null;
    m.con(MAT.hormigon, () => m.quad(P.en(S(b), yb, 0), P.en(S(a), ya, 0), P.en(S(a), ya, F + 0.02), P.en(S(b), yb, F + 0.02), LOSA, [0, 1, 0]));
  }
  m.marco = muro; m.quad(P.en(S(u3), o.g(S(u3)) - 0.4, F), P.en(S(u1), o.g(S(u1)) - 0.4, F), P.en(S(u1), y1 - 0.14, F), P.en(S(u3), y1 - 0.14, F), PIEDRA, [P.nx, 0, P.nz]); m.marco = null;
  { const e = P.en(S(u3), 0, 0); m.marco = { ox: e[0], oz: e[2], ux: P.nx, uz: P.nz, tipo: 2, L: F }; m.quad(P.en(S(u3), o.g(S(u3)) - 0.4, 0), P.en(S(u3), o.g(S(u3)) - 0.4, F), P.en(S(u3), y1 - 0.14, F), P.en(S(u3), y1 - 0.14, 0), PIEDRA, [-P.ux, 0, -P.uz]); m.marco = null; }
  m.con(MAT.hormigon, () => P.caja(m, S(u3), S(u1), y1 - 0.14, y1, 0, F + 0.04, LOSA));
  const v = F - 0.05, H = 0.92, y = (u: number) => (u >= u1 ? y1 : y0 + ((y1 - y0) * (u - u0)) / (u1 - u0));
  d.con(MAT.metal, () => {
    for (const h of [0.1, H]) { barra(d, P, [S(u0), v, y(u0) + h], [S(u1), v, y1 + h], h > 0.5 ? 0.02 : 0.012, FORJA); barra(d, P, [S(u1), v, y1 + h], [S(u3 - 0.04), v, y1 + h], h > 0.5 ? 0.02 : 0.012, FORJA); barra(d, P, [S(u3 - 0.04), v, y1 + h], [S(u3 - 0.04), 0, y1 + h], h > 0.5 ? 0.02 : 0.012, FORJA); }
    for (let u = u0; u < u3; u += 0.14) barra(d, P, [S(u), v, y(u) + 0.02], [S(u), v, y(u) + H], 0.008, FORJA);
    for (let f = 0.12; f < v; f += 0.14) barra(d, P, [S(u3 - 0.04), f, y1], [S(u3 - 0.04), f, y1 + H], 0.008, FORJA);
    for (const u of [u0, 3.1, 5.6, u1, u3 - 0.04]) barra(d, P, [S(u), v, y(u) - 0.05], [S(u), v, y(u) + H + 0.05], 0.02, FORJA);
  });
  m.marco = aparejo;
  const p = (u: number, f: number): [number, number] => { const e = P.en(S(u), 0, f); return [e[0], e[2]]; }, c = [p(u0, 0), p(u0, F), p(u3, F), p(u3, 0)];
  for (let k = 0; k + 1 < c.length; k++) o.segs.push([...c[k], ...c[k + 1]]);
}

/** Diseminado 13: faja rosada entre las dos plantas (Catastro, 2015). */
function faja13(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-93.1, -197.2], [-91.8, -189.3])) return;
  const y = Math.max(o.g(0.3), o.g(P.L - 0.3)) + 2.95; d.con(MAT.enfoscado, () => P.caja(d, 0.01, P.L - 0.01, y, y + 0.17, 0, 0.02, '#c08f8a'));
}

/** San Juan 31: tres buhardillas de madera sobre el alero (Catastro, 2019; repartidas según la foto aérea). Medidas estimadas. */
function buhardillas31(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-7.6, -147.2], [-2.2, -157.9])) return;
  const PINO = '#7a4a2c', yb = o.ale + 0.1, W = 0.62, H = 1.3, F = -0.75, A = -4.2;
  for (const u of [3, 6.6, 10.2]) {
    const s = P.L - u;
    m.con(MAT.madera, () => { P.caja(m, s - W, s + W, yb, yb + H, A, F, PINO); m.tri(P.en(s - W, yb + H, F), P.en(s + W, yb + H, F), P.en(s, yb + H + 0.42, F), PINO, [P.nx, 0, P.nz]); });
    m.con(MAT.teja, () => { for (const g of [-1, 1]) m.quad(P.en(s, yb + H + 0.52, F + 0.35), P.en(s + g * (W + 0.28), yb + H - 0.12, F + 0.35), P.en(s + g * (W + 0.28), yb + H - 0.12, A), P.en(s, yb + H + 0.52, A), '#a05a40', [P.ux * g * 0.5, 1, P.uz * g * 0.5]); });
    d.con(MAT.madera, () => { for (const g of [-1, 1]) { barra(d, P, [s, F + 0.33, yb + H + 0.47], [s + g * (W + 0.28), F + 0.33, yb + H - 0.17], 0.045, '#5a3420'); P.caja(d, s + g * 0.4 - 0.05, s + g * 0.4 + 0.05, yb + 0.35, yb + H - 0.08, F, F + 0.05, '#5a3420'); } P.caja(d, s - 0.03, s + 0.03, yb + 0.35, yb + H - 0.08, F, F + 0.05, '#5a3420'); });
    d.con(MAT.vidrio, () => P.plano(d, s - 0.4, s + 0.4, yb + 0.4, yb + H - 0.12, F + 0.02, '#2a3035'));
  }
}

/** Mayor 7: galería acristalada que dobla la esquina en la planta alta (Catastro, 2015). Largo de la cara oeste, estimado. */
function galeria7(_m: Malla, d: Malla, P: Pared, o: Obra) {
  const sur = es(P, [14.6, 42.5], [19.3, 38.1]), oeste = es(P, [7.4, 34.3], [14.6, 42.5]); if (!sur && !oeste) return;
  const f = P.en(P.L, 0, 0), alFinal = Math.hypot(f[0] - 14.6, f[2] - 42.5) < 0.3, W = sur ? 3.3 : 7.2, a = alFinal ? P.L - W : 0, b = alFinal ? P.L : W, y1 = o.ale - 0.22, y0 = y1 - 2.05, B = '#e4e6e6', n = Math.round(W / 0.82);
  d.con(MAT.vidrio, () => P.plano(d, a, b, y0, y1, 0.03, '#5d6a72'));
  d.con(MAT.plastico, () => {
    for (const [h, g] of [[y0, 0.05], [y0 + 0.62, 0.03], [y1 - 0.5, 0.03], [y1 - 0.05, 0.05]]) P.caja(d, a, b, h - g, h + g, 0, 0.075, B);
    for (let k = 0; k <= n; k++) { const s = a + ((b - a) * k) / n, g = k % 2 ? 0.028 : 0.045; P.caja(d, Math.max(a, s - g), Math.min(b, s + g), y0, y1, 0, 0.08, B); }
  });
}

/** Carretera 7: tres escalones pegados a la pared hasta la puerta del costado, con murete blanco hacia la calleja (Catastro, 2015). Medidas estimadas. */
function escalones7(m: Malla, _d: Malla, P: Pared, o: Obra) {
  // Frente: paño blanco debajo de cada ventana y dintel gris hasta el alero.
  if (es(P, [-126.2, -36.4], [-120.5, -29.4])) m.con(MAT.enfoscado, () => { for (const [u, w] of [[2.3, 1.5], [5, 1.5], [7.4, 1]]) { const s = P.L - u, y = o.g(s); P.caja(m, s - w / 2, s + w / 2, y + 0.8, y + 1.74, -0.02, 0.012, '#e8e9ea'); P.caja(m, s - w / 2, s + w / 2, y + 3.45, o.ale - 0.02, -0.02, 0.012, '#b9bdc2'); } });
  if (!es(P, [-118.7, -42.4], [-126.2, -36.4])) return;
  const S = (u: number) => P.L - u, g = o.g(S(3)), F = 0.4, GRIS = '#a39e94', CAL = '#e6e4dc', bajo = Math.min(o.g(S(2)), o.g(S(4.6))) - 0.3;
  m.con(MAT.hormigon, () => {
    P.caja(m, S(3.65), S(2.3), bajo, g + 0.5, 0, F, GRIS);
    for (const [k, y] of [[0, 0.34], [1, 0.17]]) P.caja(m, S(3.95 + k * 0.3), S(3.65 + k * 0.3), bajo, g + y, 0, F, GRIS);
  });
  // El murete baja con los escalones.
  m.con(MAT.enfoscado, () => {
    P.caja(m, S(3.4), S(2.2), bajo, g + 0.78, F, F + 0.1, CAL);
    const e = (u: number, y: number, v: number): V3 => P.en(S(u), y, v), a = 3.4, b = 4.4, ya = g + 0.78, yb = o.g(S(b)) + 0.16;
    for (const [v, n] of [[F, -1], [F + 0.1, 1]]) m.quad(e(b, bajo, v), e(a, bajo, v), e(a, ya, v), e(b, yb, v), CAL, [P.nx * n, 0, P.nz * n]);
    m.quad(e(b, yb, F), e(a, ya, F), e(a, ya, F + 0.1), e(b, yb, F + 0.1), CAL, [0, 1, 0]); m.quad(e(b, bajo, F), e(b, bajo, F + 0.1), e(b, yb, F + 0.1), e(b, yb, F), CAL, [-P.ux, 0, -P.uz]);
  });
  const p = (u: number, f: number): [number, number] => { const q = P.en(S(u), 0, f); return [q[0], q[2]]; }, c = [p(2.2, 0), p(2.2, F + 0.1), p(4.4, F + 0.1), p(4.4, 0)];
  for (let k = 0; k + 1 < c.length; k++) o.segs.push([...c[k], ...c[k + 1]]);
}

/** Carretera 41: el cuerpo central sale 95 cm, con la galería abierta de ladrillo y la puerta de casa al fondo (Catastro, 2015; Street View, 2025). */
function galeria41(m: Malla, P: Pared, o: Obra, yP: number, y2: number) {
  const S = (u: number) => P.L - u, a = 5.8, b = 9.3, D = 0.95, t = o.ale - 0.5, LAD = '#a4573f', CAL = '#f1f1ec', q0 = P.en(0, 0, 0), aparejo = m.marco;
  const e = (u: number, y: number, v: number): V3 => P.en(S(u), y, v), n: V3 = [P.nx, 0, P.nz], iz: V3 = [P.ux, 0, P.uz], de: V3 = [-P.ux, 0, -P.uz], fuera = (v: V3): V3 => [-v[0], -v[1], -v[2]];
  const cara = (u0: number, u1: number, y0: number, y1: number, v: number, c: string, k = n) => m.quad(e(u1, y0, v), e(u0, y0, v), e(u0, y1, v), e(u1, y1, v), c, k);
  const canto = (u: number, y0: number, y1: number, c: string, k: V3, v0 = 0, v1 = D) => m.quad(e(u, y0, v0), e(u, y0, v1), e(u, y1, v1), e(u, y1, v0), c, k);
  const suelo = Math.min(o.g(S(a)), o.g(S(b))) - 0.6;
  m.marco = null;
  m.con(MAT.enfoscado, () => {
    cara(a, b, suelo, yP, D, CAL); canto(a, suelo, y2, CAL, iz); canto(b, suelo, yP, CAL, de);
    // Dentro: fondo, costado y techo blancos.
    cara(a, b, y2, t, 0.03, CAL); canto(b - 0.12, y2, t, CAL, iz); m.quad(e(a, t, 0), e(b, t, 0), e(b, t, D), e(a, t, D), CAL, [0, -1, 0]);
  });
  m.con(MAT.hormigon, () => m.quad(e(a, y2, 0), e(b, y2, 0), e(b, y2, D), e(a, y2, D), '#a8a196', [0, 1, 0]));
  m.marco = { ox: q0[0], oz: q0[2], ux: P.ux, uz: P.uz, tipo: 8, L: P.L };
  const yq = y2 + 0.95, yd = t + 0.02;
  cara(a, b, yP, yq, D, LAD); cara(a, a + 0.3, yq, yd, D, LAD); cara(b - 0.3, b, yq, yd, D, LAD); cara(a, b, yd - 0.12, o.ale - 0.3, D, LAD);
  cara(a, b, y2, yq, D - 0.12, CAL, fuera(n)); canto(b, yP, o.ale - 0.1, LAD, de); canto(a, yd - 0.12, o.ale - 0.1, LAD, iz);
  m.marco = null;
  m.con(MAT.hormigon, () => P.caja(m, S(b - 0.3), S(a + 0.3), yq, yq + 0.05, D - 0.14, D + 0.04, '#8f8a80'));
  m.con(MAT.madera, () => { P.caja(m, S(7.05), S(6.15), y2, y2 + 2.08, 0.03, 0.06, '#33302d'); P.caja(m, S(6.98), S(6.22), y2 + 0.03, y2 + 2.02, 0.06, 0.08, '#d9d8d2'); });
  // Ventana baja junto a la escalera.
  m.con(MAT.madera, () => P.caja(m, S(8.65), S(7.85), yP - 1.02, yP - 0.28, D, D + 0.03, '#d9d8d2')); m.con(MAT.vidrio, () => cara(7.91, 8.59, yP - 0.96, yP - 0.34, D + 0.035, '#2b3036'));
  // El faldón de la casa sigue hasta tapar el cuerpo.
  const V = D + 0.4, y = (v: number) => o.ale + 0.06 - 0.32 * v, x0 = a - 0.2, x1 = b + 0.2;
  m.con(MAT.teja, () => m.quad(e(x1, y(V), V), e(x0, y(V), V), e(x0, y(0), 0), e(x1, y(0), 0), '#a5684f', [P.nx * 0.32, 1, P.nz * 0.32]));
  m.con(MAT.madera, () => { m.quad(e(x1, y(V) - 0.08, V), e(x0, y(V) - 0.08, V), e(x0, y(0) - 0.08, 0), e(x1, y(0) - 0.08, 0), '#8a7a68', [0, -1, 0]); cara(x0, x1, y(V) - 0.08, y(V), V, '#8a7a68'); for (const [u, k] of [[x0, iz], [x1, de]] as [number, V3][]) m.quad(e(u, y(V) - 0.08, V), e(u, y(V), V), e(u, y(0), 0), e(u, y(0) - 0.08, 0), '#8a7a68', k); });
  m.marco = aparejo;
}

/** Carretera 41: terraza delante de la casa, muro de piedra con franja blanca, escalera y barandilla blancas (Catastro, 2015; sigue en 2025). Fondo y cotas, estimados. */
function escalera41(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [89.3, 148.7], [98.2, 153.6])) return;
  const S = (u: number) => P.L - u, yP = o.ale - 3.75, yt = yP - 0.55, yb = yP - 1.25, F = 1.5, A = 7.2, B = 8.3, C = 9.75, W = 0.95, y2 = yP + 0.05, BLANCO = '#e4e4e0', CAL = '#f1f1ec', LOSA = '#b9b6ae', PIEDRA = '#77736a';
  const e = (u: number, y: number, v: number): V3 => P.en(S(u), y, v), n: V3 = [P.nx, 0, P.nz], pie = (u: number) => o.g(S(u)) - 0.6;
  const top = (u: number) => (u <= A ? yt : u >= B ? yb : yt + ((yb - yt) * (u - A)) / (B - A)), q0 = P.en(0, 0, 0), aparejo = m.marco, muro = { ox: q0[0], oz: q0[2], ux: P.ux, uz: P.uz, tipo: 2, L: P.L };
  // Cara de la calle: mampostería abajo y franja blanca arriba, que baja con la escalera.
  const us = [0, 1.2, 2.4, 3.6, 4.8, 6, A, B, C];
  for (let k = 0; k + 1 < us.length; k++) {
    const a = us[k], b = us[k + 1], h = (u: number) => (u <= A ? yt - 0.75 : pie(u));
    if (h(a) > pie(a)) { m.marco = muro; m.quad(e(b, pie(b), F), e(a, pie(a), F), e(a, h(a), F), e(b, h(b), F), PIEDRA, n); m.marco = null; }
    m.con(MAT.enfoscado, () => m.quad(e(b, h(b), F), e(a, h(a), F), e(a, top(a), F), e(b, top(b), F), CAL, n));
  }
  m.marco = null;
  m.con(MAT.enfoscado, () => {
    m.quad(e(0, pie(0), 0), e(0, pie(0), F), e(0, yt, F), e(0, yt, 0), CAL, [P.ux, 0, P.uz]);
    P.caja(m, S(C + 0.25), S(C), pie(C), yb + 0.85, F - 0.3, F, CAL); m.quad(e(C, pie(C), F), e(C, pie(C), 0), e(C, yb, 0), e(C, yb, F), CAL, [-P.ux, 0, -P.uz]);
  });
  const N = 4;
  m.con(MAT.hormigon, () => {
    P.caja(m, S(A), S(0), yt - 0.08, yt, 0, F + 0.02, LOSA); P.caja(m, S(C), S(B), yb - 0.08, yb, 0, F + 0.02, LOSA);
    for (let k = 0; k < N; k++) P.caja(m, S(A + ((B - A) * (k + 1)) / N), S(A + ((B - A) * k) / N), yb - 0.4, yt - ((yt - yb) * (k + 1)) / (N + 1), 0, F - 0.12, LOSA);
    // Segundo tramo: de la terraza a la puerta de la galería.
    for (let k = 0; k < N; k++) P.caja(m, S(4.3 + 0.375 * (k + 1)), S(4.3 + 0.375 * k), yt - 0.05, yt + ((y2 - yt) * (k + 1)) / N, 0, W, CAL);
  });
  const H = 0.85, r = (l: [number, number, number][]) => { for (let k = 0; k + 1 < l.length; k++) { const [u0, v0, y0] = l[k], [u1, v1, y1] = l[k + 1], L = Math.hypot(u1 - u0, v1 - v0), c = Math.max(1, Math.round(L / 0.14)); for (const h of [0.08, H]) barra(d, P, [S(u0), v0, y0 + h], [S(u1), v1, y1 + h], h > 0.5 ? 0.022 : 0.014, BLANCO); for (let i = 0; i <= c; i++) { const t = i / c, u = S(u0 + (u1 - u0) * t), v = v0 + (v1 - v0) * t, y = y0 + (y1 - y0) * t; barra(d, P, [u, v, y - 0.02], [u, v, y + H], i % 12 ? 0.009 : 0.02, BLANCO); } } };
  d.con(MAT.metal, () => { r([[0.05, 0.05, yt], [0.05, F - 0.06, yt], [A, F - 0.06, yt], [B, F - 0.06, yb], [C, F - 0.06, yb]]); r([[4.35, W - 0.04, yt + 0.1], [5.8, W - 0.04, y2]]); });
  galeria41(m, P, o, yP, y2);
  m.marco = aparejo;
  const p = (u: number, f: number): [number, number] => { const q = P.en(S(u), 0, f); return [q[0], q[2]]; }, c = [p(0, 0), p(0, F), p(C + 0.25, F), p(C + 0.25, F - 0.3), p(C, 0)];
  for (let k = 0; k + 1 < c.length; k++) o.segs.push([...c[k], ...c[k + 1]]);
}

/** Carretera 10: porche de teja sobre dos pilares delante del portón y la puerta (Street View, 2025). El fondo sale de la foto aérea; alturas y pilares, estimados. */
function porche10(m: Malla, _d: Malla, P: Pared, o: Obra) {
  if (!es(P, [55.9, 150.5], [51.5, 146.8])) return;
  const S = (u: number) => P.L - u, W = P.L, F = 3, g = Math.max(o.g(S(0.5)), o.g(S(W - 0.5))), ya = g + 3.35, yb = g + 2.65, MADERA = '#5d4330', TEJA = '#8a4f3d', e = (u: number, y: number, v: number): V3 => P.en(S(u), y, v);
  const caida: V3 = [P.nx * 0.24, 1, P.nz * 0.24], x0 = -0.2, x1 = W + 0.2;
  m.con(MAT.teja, () => m.quad(e(x1, yb, F), e(x0, yb, F), e(x0, ya, 0), e(x1, ya, 0), TEJA, caida));
  m.con(MAT.madera, () => {
    m.quad(e(x1, yb - 0.1, F), e(x0, yb - 0.1, F), e(x0, ya - 0.1, 0), e(x1, ya - 0.1, 0), MADERA, [0, -1, 0]);
    m.quad(e(x1, yb - 0.1, F), e(x0, yb - 0.1, F), e(x0, yb, F), e(x1, yb, F), TEJA, [P.nx, 0, P.nz]);
    for (const [u, s] of [[x0, 1], [x1, -1]]) m.quad(e(u, yb - 0.1, F), e(u, ya - 0.1, 0), e(u, ya, 0), e(u, yb, F), MADERA, [P.ux * s, 0, P.uz * s]);
    P.caja(m, S(W), S(0), yb - 0.32, yb - 0.1, F - 0.5, F - 0.28, MADERA);
    for (let u = 0.1; u < W; u += 0.6) barra(m, P, [S(u), 0, ya - 0.17], [S(u), F - 0.05, yb - 0.15], 0.05, MADERA);
  });
  for (const u of [0.2, W - 0.2]) {
    m.con(MAT.piedra, () => P.caja(m, S(u + 0.2), S(u - 0.2), o.g(S(u)) - 0.6, yb - 0.32, F - 0.6, F - 0.2, '#998a76'));
    const a = P.en(S(u + 0.2), 0, F - 0.4), b = P.en(S(u - 0.2), 0, F - 0.4), c = P.en(S(u), 0, F - 0.6), f = P.en(S(u), 0, F - 0.2); o.segs.push([a[0], a[2], b[0], b[2]], [c[0], c[2], f[0], f[2]]);
  }
}

/** Garaje del camino bajo: las tiras rojas del portón blanco (Catastro, 2015). El portón mide 2 m y su eje está a 3 m de la esquina izquierda. */
function tiras5(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-81.4, 121.8], [-77.7, 118.2])) return;
  const S = (u: number) => P.L - u, g = o.g(S(3)), h = Math.min(2.7, o.ale - g - 0.5), ROJO = '#8f3b36';
  d.con(MAT.metal, () => { for (const [a, b] of [[0.37, 0.48], [0.93, 1.04], [1.44, 1.55], [1.95, 1.99]]) P.caja(d, S(2 + b), S(2 + a), g + 0.06, g + h - 0.03, -0.17, -0.135, ROJO); P.caja(d, S(3.99), S(2.01), g + 0.06, g + 0.1, -0.17, -0.13, ROJO); });
}

/** Nave de San Pedro: chapa blanca ondulada en la parte alta del costado, con sus huecos libres (Catastro, 2015). */
function chapa03(m: Malla, _d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-50.1, -186.8], [-46.1, -178.7])) return;
  const S = (u: number) => P.L - u, y0 = o.g(P.L / 2) + 2.95, B = '#eef0f0', p = 0.2, n = Math.round(P.L / p), alto = (u: number) => o.ale + 0.3 * Math.min(u, P.L - u) - 0.1, V = [2, 3, o.g(S(2.5)) + 3.55, o.g(S(2.5)) + 4.65];
  m.con(MAT.metal, () => { for (let k = 0; k < n; k++) {
    const a = (P.L * k) / n, b = (P.L * (k + 1)) / n, y1 = Math.min(alto(a), alto(b)), tr = b > V[0] && a < V[1] ? [[y0, V[2]], [V[3], y1]] : [[y0, y1]];
    for (const [u, v] of tr) if (v - u > 0.05) { P.caja(m, S(b), S(a), u, v, 0, 0.03, B); P.caja(m, S(a + p * 0.62), S(a + p * 0.12), u, v, 0.03, 0.06, B); }
  } });
}

/** Real 3: franjas blancas verticales del costado largo, entre los huecos (Catastro, 2015). */
function franjas3(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-32.5, -56], [-33.1, -40.4])) return;
  d.con(MAT.enfoscado, () => { for (const [a, b] of [[1.95, 3.8], [6.6, 7.75], [10.5, 11.8], [14.2, 15.4]]) { const s0 = P.L - b, s1 = P.L - a; P.caja(d, s0, s1, Math.max(o.g(s0), o.g(s1)) + 0.5 + 0.04 * a, o.ale - 0.5, 0, 0.014, '#ddd3c2'); } });
}

/** Plaza: franja amarilla bajo el alero (Catastro, 2019). */
function franja10(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (es(P, [-6.4, 16.4], [0.7, 28.1])) d.con(MAT.enfoscado, () => P.caja(d, 0, P.L, o.ale - 0.7, o.ale - 0.01, 0, 0.014, '#e3bd62'));
}

/** Mayor 28: tejadillo de teja roja sobre la puerta (Catastro, 2015). */
function tejadillo28(m: Malla, _d: Malla, P: Pared, o: Obra) {
  if (!es(P, [71.8, 127.4], [68.6, 130.8])) return;
  const s = P.L - 1.9, y = o.g(s) + 2.5, W = 0.78, F = 0.5, ROJO = '#a8402f', e = (u: number, h: number, v: number): V3 => P.en(s + u, y + h, v);
  m.con(MAT.teja, () => m.quad(e(-W, 0, F), e(W, 0, F), e(W, 0.3, 0), e(-W, 0.3, 0), ROJO, [P.nx * 0.6, 1, P.nz * 0.6]));
  m.con(MAT.barro, () => {
    m.quad(e(-W, -0.06, F), e(W, -0.06, F), e(W, 0, F), e(-W, 0, F), ROJO, [P.nx, 0, P.nz]); m.quad(e(-W, -0.06, F), e(W, -0.06, F), e(W, 0.2, 0), e(-W, 0.2, 0), '#8a7a68', [0, -1, 0]);
    for (const k of [-1, 1]) m.quad(e(W * k, -0.06, F), e(W * k, 0.2, 0), e(W * k, 0.3, 0), e(W * k, 0, F), ROJO, [P.ux * k, 0, P.uz * k]);
  });
}

/** Mayor 45: el hueco grande del costado se cierra con una contraventana de tablas oscuras (Catastro, 2015). */
function contra45(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [81.1, 41.2], [77.2, 35.2])) return;
  const s = P.L - 3.5, y = o.g(s) + 0.8, W = 0.7, H = 2.2, n = 8;
  d.con(MAT.madera, () => {
    for (let k = 0; k < n; k++) P.caja(d, s - W + (2 * W * k) / n + 0.006, s - W + (2 * W * (k + 1)) / n - 0.006, y, y + H, 0, 0.035 + (k % 2) * 0.006, k % 3 ? '#4d3d30' : '#433428');
    for (const h of [0.3, H - 0.4]) P.caja(d, s - W + 0.03, s + W - 0.03, y + h, y + h + 0.1, 0.03, 0.06, '#3a2d23');
    P.caja(d, s - W - 0.12, s + W + 0.12, y + H, y + H + 0.16, 0, 0.05, '#5b4636');
  });
}

/** Casa de bloque: porche de placa delante de la puerta, con un pie de bloque; a la derecha apoya en el cuerpo que sale (Catastro, 2015). Fondo estimado. */
function porche14(m: Malla, _d: Malla, P: Pared, o: Obra) {
  if (!es(P, [86.9, -210.4], [94.1, -218])) return;
  const S = (u: number) => P.L - u, a = 2.5, b = P.L - 0.03, F = 2.2, g = o.g(S(4.7)), ya = g + 2.72, yb = g + 2.5, GRIS = '#77746d', e = (u: number, y: number, v: number): V3 => P.en(S(u), y, v);
  m.con(MAT.hormigon, () => {
    m.quad(e(b, yb, F), e(a, yb, F), e(a, ya, 0), e(b, ya, 0), GRIS, [0, 1, 0]); m.quad(e(b, yb - 0.09, F), e(a, yb - 0.09, F), e(a, ya - 0.09, 0), e(b, ya - 0.09, 0), GRIS, [0, -1, 0]);
    m.quad(e(b, yb - 0.09, F), e(a, yb - 0.09, F), e(a, yb, F), e(b, yb, F), GRIS, [P.nx, 0, P.nz]); m.quad(e(a, yb - 0.09, F), e(a, ya - 0.09, 0), e(a, ya, 0), e(a, yb, F), GRIS, [P.ux, 0, P.uz]);
    P.caja(m, S(3.55), S(3.25), o.g(S(3.4)) - 0.6, yb - 0.25, F - 0.4, F - 0.1, '#868580');
  });
  m.con(MAT.madera, () => P.caja(m, S(b), S(a + 0.1), yb - 0.25, yb - 0.09, F - 0.35, F - 0.17, '#5d4a3a'));
  const p = e(3.25, 0, F - 0.25), q = e(3.55, 0, F - 0.25); o.segs.push([p[0], p[2], q[0], q[2]]);
}

/** Mayor 20: imposta de sillar entre las dos plantas y cancela verde junto a la esquina (Street View, marzo de 2025). */
function imposta20(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [55.7, 107], [52.7, 102.1])) return;
  const y = o.g(P.L / 2) + 3.3, n = 5, VERDE = '#3f8f78', g = o.g(0.2);
  m.con(MAT.piedra, () => { for (let i = 0; i < n; i++) P.caja(m, (P.L * i) / n + 0.006, (P.L * (i + 1)) / n - 0.006, y, y + 0.27, -0.02, 0.06, matiz('#a8967a', azar(i * 5 + P.x), 0.08).getStyle()); });
  // Cierra el paso entre la esquina de la casa y el muro, que empieza en la jamba revocada (muros.json).
  const a = -1.16, b = -0.06, f = -0.04;
  m.con(MAT.enfoscado, () => { const s = a - 0.17, h = o.g(s); P.caja(m, s - 0.15, a - 0.01, h - 0.4, g + 1.86, -0.3, 0.12, '#8d8570'); });
  d.con(MAT.metal, () => {
    P.caja(d, a, b, g + 0.06, g + 0.85, f - 0.015, f + 0.015, VERDE);
    for (let k = 0; k <= 9; k++) { const s = a + ((b - a) * k) / 9; barra(d, P, [s, f, g + 0.85], [s, f, g + 1.95], k % 9 ? 0.009 : 0.022, VERDE); }
    for (const h of [0.87, 1.85]) barra(d, P, [a, f, g + h], [b, f, g + h], 0.014, VERDE);
  });
  const p = P.en(a, 0, f), q = P.en(b, 0, f); o.segs.push([p[0], p[2], q[0], q[2]]);
}

/** Mayor 22: balaustrada blanca de la terraza, por encima del alero y del lado del 24. El fondo de la terraza no se ve: el largo sale de la aérea. */
function balaustrada22(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [58.2, 111.2], [55.7, 107])) return;
  const BLANCO = '#e6e4de', y = o.ale + 0.12, f = -0.45, a = 0.15, b = 2.9;
  d.con(MAT.hormigon, () => {
    P.caja(d, a, b, y - 0.3, y + 0.14, f - 0.09, f + 0.09, BLANCO); P.caja(d, a, b, y + 0.76, y + 0.88, f - 0.1, f + 0.1, BLANCO);
    for (const s of [a, (a + b) / 2 - 0.1, b - 0.2]) P.caja(d, s, s + 0.2, y + 0.14, y + 0.76, f - 0.1, f + 0.1, BLANCO);
    for (let s = a + 0.34; s < b - 0.25; s += 0.2) if (Math.abs(s - (a + b) / 2) > 0.18) { barra(d, P, [s, f, y + 0.14], [s, f, y + 0.76], 0.035, BLANCO); barra(d, P, [s, f, y + 0.24], [s, f, y + 0.46], 0.055, BLANCO); }
  });
}

/** Cobertizo de Mayor 24: bancos de tablones sobre troncos y ventanuco tapado con tabla (Street View, marzo de 2025). */
function bancos24(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [65.9, 125.5], [62.7, 118.4])) return;
  const S = (u: number) => P.L - u;
  d.con(MAT.madera, () => {
    for (const [a, b, h] of [[0.2, 2.2, 0.5], [2.1, 3.7, 0.46], [3.8, 5.6, 0.42]]) {
      const ya = o.g(S(a)) + h, yb = o.g(S(b)) + h, e = (u: number, y: number, v: number): V3 => P.en(S(u), y, v), F0 = 0.14, F1 = 0.52, c = matiz('#77695a', azar(a), 0.1).getStyle();
      d.quad(e(a, ya, F0), e(b, yb, F0), e(b, yb, F1), e(a, ya, F1), c, [0, 1, 0]); d.quad(e(a, ya - 0.07, F1), e(b, yb - 0.07, F1), e(b, yb, F1), e(a, ya, F1), c, [P.nx, 0, P.nz]);
      d.quad(e(a, ya - 0.07, F0), e(b, yb - 0.07, F0), e(b, yb - 0.07, F1), e(a, ya - 0.07, F1), '#4c4238', [0, -1, 0]);
      for (const [u, y, k] of [[a, ya, 1], [b, yb, -1]]) d.quad(e(u, y - 0.07, F0), e(u, y - 0.07, F1), e(u, y, F1), e(u, y, F0), c, [P.ux * k, 0, P.uz * k]);
      for (const u of [a + 0.25, b - 0.25]) { const g = o.g(S(u)), y = ya + ((yb - ya) * (u - a)) / (b - a) - 0.06; barra(d, P, [S(u), 0.33, g - 0.1], [S(u), 0.33, y], 0.13, '#5b4d40'); }
    }
    // Puerta con media hoja de listones y tablero claro clavado encima.
    { const s = S(7.05), g = o.g(s); for (let k = 0; k < 6; k++) P.caja(d, s - 0.44 + k * 0.155, s - 0.44 + k * 0.155 + 0.085, g + 0.1, g + 1.3, 0.02, 0.05, '#8a7a66'); for (const h of [0.12, 0.68, 1.22]) P.caja(d, s - 0.46, s + 0.46, g + h, g + h + 0.09, 0.03, 0.062, '#94846e');
      for (let k = 0; k < 8; k++) P.caja(d, s - 0.6, s + 0.56, g + 1.62 + k * 0.074, g + 1.62 + k * 0.074 + 0.069, 0.03, 0.055, matiz('#c9a878', azar(k + 3), 0.05).getStyle()); }
    const s = S(2.35), y = o.g(s) + 0.75; P.caja(d, s - 0.3, s + 0.3, y, y + 0.7, 0, 0.03, '#8b7f70'); P.caja(d, s - 0.36, s + 0.36, y + 0.7, y + 0.82, 0, 0.06, '#5a4d40');
  });
}

/** Mayor 30: rueda de carro roja, banco, macetas y cortina de rayas en media puerta (Street View, marzo de 2025). */
function frente30(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [75.3, 123.7], [71.8, 127.4])) return;
  const S = (u: number) => P.L - u, ROJO = '#a32a2c';
  d.con(MAT.madera, () => {
    const u = 1.12, y = o.g(S(u)) + 1.5, R = 0.76, N = 24, v = 0.09, p = (r: number, a: number): [number, number, number] => [S(u) + Math.cos(a) * r, v, y + Math.sin(a) * r];
    for (let k = 0; k < N; k++) barra(d, P, p(R, (k * 2 * Math.PI) / N), p(R, ((k + 1.05) * 2 * Math.PI) / N), 0.04, ROJO);
    for (let k = 0; k < 12; k++) barra(d, P, p(0.08, (k * Math.PI) / 6), p(R, (k * Math.PI) / 6), 0.022, ROJO);
    barra(d, P, [S(u), 0.02, y], [S(u), 0.2, y], 0.11, '#8a2426');
    // Banco corrido entre la esquina y la puerta.
    const g = Math.max(o.g(S(0.3)), o.g(S(2.2))); P.caja(d, S(2.3), S(0.2), g + 0.4, g + 0.46, 0.08, 0.5, '#7c5a40'); for (const q of [0.35, 1.25, 2.15]) for (const w of [0.14, 0.44]) barra(d, P, [S(q), w, g - 0.2], [S(q), w, g + 0.4], 0.035, '#5f4532');
  });
  // Cortina de rayas en la mitad derecha del arco.
  const c = 3.4, R = 0.61, gp = o.g(S(c)), yr = gp + 2.33 - R + 0.03;
  d.con(MAT.tela, () => { const n = 8; for (let i = 0; i < n; i++) { const a = 0.03 + (R * 0.97 * i) / n, b = 0.03 + (R * 0.97 * (i + 1)) / n, h = (x: number) => yr + Math.sqrt(Math.max(0, R * R - x * x)) - 0.03, e = (x: number, y: number): V3 => P.en(S(c + x), y, 0.034); d.quad(e(a, gp + 0.08), e(b, gp + 0.08), e(b, h(b)), e(a, h(a)), i % 2 ? '#cdbf9c' : '#54382b', [P.nx, 0, P.nz]); } });
  // Macetas a la derecha de la puerta.
  for (const [u, v, r, h, k] of [[4.42, 0.3, 0.15, 0.28, 0], [4.72, 0.55, 0.17, 0.32, 1], [4.98, 0.28, 0.14, 0.62, 2]]) {
    const p = P.en(S(u), o.g(S(u)), v); maceta(m, d, p, { r, h, c: ['#a85d40', '#9a5b41', '#8f4f38'][k], plato: k < 2 }, { planta: (['geranio', 'arbusto', 'largas'] as const)[k], flor: [], porte: [0.24, 0.32, 0.34][k], sem: k + 3 }); if (r > 0.15) o.segs.push([p[0] - r, p[2], p[0] + r, p[2]], [p[0], p[2] - r, p[0], p[2] + r]);
  }
}

/** Real 20: dos huecos cegados con paños de sillares lisos y más claros, a ras de la mampostería en el costado de la calle (Street View, marzo de 2025). */
function cegados20(m: Malla, _d: Malla, P: Pared, o: Obra) {
  if (!es(P, [42.4, 23.5], [37.9, 16.8])) return;
  m.con(MAT.piedra, () => {
    // [centro, abajo, alturas de hilada, media anchura]
    for (const [u, y0, W, ...hs] of [[3.3, 2.45, 0.62, 0.36, 0.3, 0.42, 0.34, 0.3], [3.25, 0.5, 0.42, 0.4, 0.34]]) {
      const s = P.L - u, g = o.g(s); let y = g + y0;
      hs.forEach((h, k) => {
        const r = (i: number) => azar(k * 11 + i + y0 * 3), a = s - W + (r(1) - 0.5) * 0.24, b = s + W + (r(2) - 0.5) * 0.24, n = r(3) > 0.55 ? 3 : 2; let x = a;
        for (let i = 0; i < n; i++) { const x1 = i === n - 1 ? b : a + ((b - a) * (i + 1)) / n + (r(4 + i) - 0.5) * 0.2; P.caja(m, x + 0.006, x1 - 0.006, y + 0.006, y + h - 0.006, -0.03, 0.006 + 0.004 * r(7 + i), matiz('#cbb68e', r(9 + i), 0.05).getStyle()); x = x1; }
        y += h;
      });
    }
  });
}

/** Mayor 28: tejadillo y paño encalado de blanco a la derecha de la puerta (Street View, marzo de 2025). */
function frente28(m: Malla, d: Malla, P: Pared, o: Obra) {
  tejadillo28(m, d, P, o);
  if (es(P, [71.8, 127.4], [68.6, 130.8])) d.con(MAT.enfoscado, () => { const a = P.L - 4.5, b = P.L - 2.85, g = Math.min(o.g(a), o.g(b)); P.caja(d, a, b, g - 0.1, g + 0.95, -0.02, 0.012, '#e3e4e2'); });
}

/** Escuela, franja blanca: siete persianas pardas cerradas, paño amarillo sobre la puerta verde y sus tres peldaños (Street View, marzo de 2025). */
function escuela(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-117.1, -32.1], [-101.7, -13.1])) return;
  const S = (u: number) => P.L - u;
  d.con(MAT.persiana, () => { for (const [u, w] of [[0.95, 1.05], [2.37, 1.05], [3.79, 1.05], [5.21, 1.05], [6.63, 1.05], [8.05, 1.05], [12.25, 1.2]]) { const g = o.g(S(u)); P.caja(d, S(u) - w / 2 + 0.02, S(u) + w / 2 - 0.02, g + 1.12, g + 3.04, -0.09, -0.02, '#6a4431'); } });
  const s = S(10.15), g = o.g(s); d.con(MAT.enfoscado, () => P.caja(d, s - 0.63, s + 0.63, g + 2.5, g + 3.02, -0.1, -0.01, '#d9b84c'));
  m.con(MAT.hormigon, () => { for (let k = 0; k < 3; k++) P.caja(m, s - 0.95, s + 0.95, g - 0.3, g + 0.45 - k * 0.15, 0, 0.32 * (k + 1), '#a19d94'); });
}

/** Trasera de Real 13 sobre el tejado del 2: chapa nervada clara. */
function chapa13(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [3.4, -14.9], [5.9, -10.7]) && !es(P, [5.9, -10.7], [7.9, -7.1])) return;
  d.con(MAT.metal, () => { P.plano(d, 0, P.L, o.ale - 4, o.ale - 0.03, 0.02, '#dcd9cf'); for (let s = 0.06; s < P.L; s += 0.24) P.caja(d, s, s + 0.06, o.ale - 4, o.ale - 0.03, 0.02, 0.05, '#e6e3da'); });
}

/** Canales 58: viga de madera sobre el portón, baja y separada del alero, y jamba de ladrillo hueco (Street View, marzo de 2025; proporción de la puerta, foto del Catastro). */
function porton58(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [28.3, -69.8], [35.1, -75.8])) return;
  const s = P.L - 6.6, g = o.g(s); d.con(MAT.madera, () => P.caja(d, s - 1.25, s + 1.15, g + 1.77, g + 1.99, -0.05, 0.05, '#6b5440'));
  m.con(MAT.barro, () => { for (let k = 0; k < 6; k++) P.caja(m, s - 1.12, s - 0.86, g + k * 0.27 + 0.01, g + k * 0.27 + 0.26, 0, 0.02, matiz('#8f6250', azar(k + 5), 0.08).getStyle()); });
}

/** Canales 23: puerta bajo el descansillo de la rampa, con paño de cuadros (Street View, marzo de 2025). */
function subida23(m: Malla, d: Malla, P: Pared, o: Obra) {
  subida22(m, d, P, o); if (!es(P, [4.4, -45], [9.9, -56.2])) return;
  const F = 1.15, s = P.L - 9.75, g = o.g(s), y = Math.min(g + 1.95, o.g(P.L - 9) + 2.2);
  d.con(MAT.madera, () => { P.caja(d, s - 0.48, s + 0.48, g + 0.02, y, F - 0.02, F + 0.015, '#3b2d24'); const n = 5, h = (y - g - 0.3) / 8; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) P.plano(d, s - 0.4 + i * 0.16, s - 0.4 + (i + 1) * 0.16 - 0.01, g + 0.16 + k * h, g + 0.16 + (k + 1) * h - 0.01, F + 0.02, ['#c9b391', '#7a4632', '#d9cdb6', '#4d3a30'][(i * 3 + k * 5 + ((i * k) % 3)) % 4]); });
}

/** Reja de barrotes con pasamanos, a `F` de la pared. */
function reja(d: Malla, P: Pared, a: number, b: number, y0: number, y1: number, F: number, c: string) {
  d.con(MAT.metal, () => { for (const y of [y0 + 0.06, y1 - 0.04]) P.caja(d, a, b, y, y + 0.04, F - 0.02, F + 0.02, c); const n = Math.round((b - a) / 0.13); for (let k = 0; k <= n; k++) { const s = a + ((b - a) * k) / n; P.plano(d, s - 0.009, s + 0.009, y0, y1, F, c); } });
}

/** Carretera 5: última planta retranqueada, con faldón rojizo y barandilla sobre la losa (Street View, marzo de 2025; vuelos estimados). */
function retranqueo5(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-137.5, -55], [-131.9, -47.4])) return;
  const S = (u: number) => P.L - u, y = Math.max(o.g(0.5), o.g(P.L - 0.5)) + 5.75, F = 0.7, R = '#9c5844', e = (u: number, v: number, h: number): V3 => P.en(S(u), h, v), alto = o.ale - 0.06;
  m.con(MAT.hormigon, () => P.caja(m, 0, P.L, y - 0.18, y, 0, F, '#a39d92'));
  m.con(MAT.enfoscado, () => { for (const [a, b] of [[0, 2.2], [4.2, 6.1], [7.9, P.L]]) {
    m.quad(e(b, 0.34, y), e(a, 0.34, y), e(a, 0.02, alto), e(b, 0.02, alto), R, [P.nx, 0.2, P.nz]);
    for (const [u, s] of [[a, 1], [b, -1]]) m.tri(e(u, 0, y), e(u, 0.34, y), e(u, 0.02, alto), R, [P.ux * s, 0, P.uz * s]);
  } });
  reja(d, P, 0.03, P.L - 0.03, y, y + 0.95, F - 0.05, '#2a2624');
}

/** Consultorio: rampa de hormigón ocre a lo largo de la fachada, con pasamanos pardo (Street View, marzo de 2025; medidas estimadas). */
function rampaConsultorio(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-84.7, 10.6], [-76.7, 20.3])) return;
  const S = (u: number) => P.L - u, F = 1.35, C = '#b8905c', y0 = o.g(S(6.2)) + 0.02, N = 8, U = (k: number) => 7.6 + (4.8 * k) / N, Y = (u: number) => { const f = (u - 7.6) / 4.8; return y0 * (1 - f) + (o.g(S(12.4)) + 0.02) * f; };
  m.con(MAT.hormigon, () => {
    P.caja(m, S(7.6), S(4.8), y0 - 0.6, y0, 0, F, C);
    for (let k = 0; k < N; k++) { const a = U(k), b = U(k + 1), q = (u: number, v: number, h: number): V3 => P.en(S(u), h, v);
      m.quad(q(b, F, Y(b)), q(a, F, Y(a)), q(a, 0, Y(a)), q(b, 0, Y(b)), C, [0, 1, 0]); m.quad(q(b, F, Y(b) - 0.6), q(a, F, Y(a) - 0.6), q(a, F, Y(a)), q(b, F, Y(b)), C, [P.nx, 0, P.nz]); }
  });
  d.con(MAT.metal, () => { const T = '#6b4a3c'; for (const h of [0.5, 0.92]) { barra(d, P, [S(4.9), F - 0.06, y0 + h], [S(7.6), F - 0.06, y0 + h], 0.022, T); barra(d, P, [S(7.6), F - 0.06, y0 + h], [S(12.3), F - 0.06, Y(12.3) + h], 0.022, T); }
    for (const u of [4.9, 6.2, 7.6, 9.2, 10.8, 12.3]) { const y = u < 7.6 ? y0 : Y(u); barra(d, P, [S(u), F - 0.06, y - 0.05], [S(u), F - 0.06, y + 0.92], 0.022, T); } });
}

/** Chalé de Carretera: tejadillo sobre la puerta y el ventanal, balaustrada y peldaños blancos (Catastro, 2015; medidas estimadas). */
function chale35(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [16.8, 96.1], [21.2, 103])) return;
  const S = (u: number) => P.L - u, g = o.g(S(3.6)), e = (u: number, v: number, h: number): V3 => P.en(S(u), h, v), a = 2.7, b = 7.4, y = g + 2.72, B = '#efeee9';
  m.con(MAT.teja, () => m.quad(e(b, 0.75, y), e(a, 0.75, y), e(a, 0, y + 0.3), e(b, 0, y + 0.3), '#a5583e', [P.nx * 0.4, 1, P.nz * 0.4]));
  m.con(MAT.enfoscado, () => { m.quad(e(b, 0.75, y - 0.03), e(a, 0.75, y - 0.03), e(a, 0, y + 0.02), e(b, 0, y + 0.02), B, [0, -1, 0]); for (const [u, s] of [[a, 1], [b, -1]]) m.tri(e(u, 0, y), e(u, 0.75, y), e(u, 0, y + 0.3), B, [P.ux * s, 0, P.uz * s]); for (let k = 0; k < 2; k++) P.caja(m, S(4.4), S(2.8), g - 0.4, g + 0.3 - k * 0.15, 0, 0.6 + 0.3 * k, B); });
  d.con(MAT.enfoscado, () => { const h = g + 2.86; P.caja(d, S(2.1), S(0.9), h - 0.12, h, 0, 0.3, B); P.caja(d, S(2.1), S(0.9), h + 0.8, h + 0.88, 0.2, 0.32, B); for (let k = 0; k < 7; k++) P.caja(d, S(2.06 - k * 0.18), S(1.98 - k * 0.18), h, h + 0.8, 0.22, 0.3, B); });
}

/** Carretera 43: franja de ladrillo entre plantas, cinta de hormigón y ladrillo a los lados de las ventanas altas (Catastro, 2015; Street View, marzo de 2025). */
function ladrillo43(m: Malla, _d: Malla, P: Pared, o: Obra) {
  if (!es(P, [101.1, 155.2], [109.6, 161.1])) return;
  const g = o.g(P.L / 2), C = '#a9583a', v = (o.cortes ?? []).filter((h) => h.y0 > g + 2.4), y0 = g + 2.42, y1 = v.length ? Math.min(...v.map((h) => h.y0)) - 0.06 : g + 3.3, tope = o.ale - 0.06;
  m.con(MAT.hormigon, () => P.caja(m, 0, P.L, y0, y0 + 0.2, 0, 0.05, '#a6a49c'));
  m.con(MAT.barro, () => { const fila = (a: number, b: number, p: number, q: number) => { const n = Math.max(1, Math.round((q - p) / 0.075)), h = (q - p) / n; for (let k = 0; k < n; k++) P.caja(m, a, b, p + k * h, p + (k + 1) * h - 0.012, 0, 0.03, matiz(C, azar(k * 7 + a), 0.08).getStyle(), false); };
    if (y1 > y0 + 0.3) fila(0, P.L, y0 + 0.2, y1); for (const h of v) { fila(Math.max(0, h.a - 0.32), h.a - 0.01, y1, tope); fila(h.b + 0.01, Math.min(P.L, h.b + 0.32), y1, tope); if (tope > h.y1 + 0.1) fila(h.a, h.b, h.y1 + 0.02, tope); } });
}

/** Piezas sueltas sobre casas que sigue dibujando el motor común. */
export const SUELTAS: typeof PIEZAS = { ...SEBASTIANAS, '3228505VM9632N_part1': trasera58, '3228501VM9632N_part2': vieja58, '3228505VM9632N_part2': crema58, '3228504VM9632N_part1': crema58, '3229609VM9632N_part1': casa26, '3229612VM9632N_part1': casa32, '3229612VM9632N_part2': casa32, ...TANDA2, ...DIEZ, '3229301VM9632N_part1': retranqueo5, '3427404VM9632N_part1': ladrillo43, '3229801VM9632N_part3': rampaConsultorio, '3328926VM9632N_part1': chale35, '3427406VM9632N_part3': balcon45, '3427401VM9632N_part2': terraza41, '3328922VM9632N_part1': trasera68, '3328922VM9632N_part2': frente68, '3329304VM9632N_part1': subida23, '3229202VM9632N_part1': escuela, '3329901VM9632N_part1': chapa13, '3330805VM9633S_part1': porton58, '001900600VM96C_part2': faja13, '3331809VM9633S_part1': buhardillas31, '3329808VM9632N_part1': galeria7, '3229201VM9632N_part1': escalones7, '3427403VM9632N_part3': escalera41, '3327502VM9632N_part1': porche10, '002400500VM96C_part1': tiras5, '3231703VM9633S_part1': chapa03, '3329310VM9632N_part1': franjas3, '3329810VM9632N_part1': franja10, '3427401VM9632N_part1': frente28, '3329804VM9632N_part1': cegados20, '3427402VM9632N_part1': frente30, '3328906VM9632N_part1': imposta20, '3328907VM9632N_part1': balaustrada22, '3328908VM9632N_part1': bancos24, '3428303VM9632N_part1': contra45, '001901400VM96C_part1': porche14 };
