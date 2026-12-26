/** Casa del vértice, junto al puente del Tejero. Planta del Catastro; huecos, alturas y niveles medidos en dos panorámicas de Street View (marzo de 2025)
 *  con la posición de la cámara ajustada a las esquinas. La cochera queda más de un metro por debajo de la carretera, como en la foto. */
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { cotaOriginal, cotaRellano } from './rio';
import { al as azar, cuadro, obra, type P2, Plano, tono, tubo } from './mon/obra';

const HI = '#26272a', OS = '#4a382e', REVOCO = 3, BLOQUE = 51, ARRIBA: V3 = [0, 1, 0];
type Ventana = { a: number; b: number; h0: number; h1: number; hojas?: number; per?: number; c?: string; cp?: string };

/** Soleras de esta casa que se pisan: contorno y cota. Las usa la cocina al final, para que nada de lo ya dibujado cambie. */
export const SOLERAS: { p: number[]; y: number }[] = [];
export function casaVertice(m: Malla, d: Malla, segs: Segmento[]) {
  const A: P2 = [-51, 82.3], B: P2 = [-48.5, 78.4], C: P2 = [-55.7, 73.8], D: P2 = [-58.8, 78.6];
  const y = Math.max(cotaOriginal(-49, 81), cotaOriginal(-47.6, 78.9), cotaOriginal(-50, 82.6)) + 0.12, O = obra(m, d);
  const PU = new Plano(A, B, y, y - 1.2), CA = new Plano(B, C, y, y), CO = new Plano(C, D, y, y - 1.2), RI = new Plano(D, A, y, y - 1.2);
  const AL = 6.55, CU = 8.05, VO = 0.77, PIE = -3, BL = '#e9e6df', GR = '#b9b2a4', BE = '#a79b8a', F = cotaRellano(-49.9, 80.4) + 0.13 - y, RET = 1;
  segs.push([...A, ...B], [...B, ...C], [...C, ...D], [...D, ...A]);
  const M = (mat: number, f: () => void) => m.con(mat, f), T = (mat: number, f: () => void) => d.con(mat, f);
  /** Caja completa, con su cara de atrás. */
  const bulto = (P: Plano, X: Malla, s0: number, s1: number, h0: number, h1: number, v0: number, v1: number, c: string) => { P.caja(X, s0, s1, h0, h1, v0, v1, c); X.quad(P.en(s0, h0, v0), P.en(s1, h0, v0), P.en(s1, h1, v0), P.en(s0, h1, v0), c, P.dir(0, 0, -1)); };
  const quad = (X: Malla, P: Plano, q: number[][], c: string, n: V3) => X.quad(P.en(q[0][0], q[0][1], q[0][2]), P.en(q[1][0], q[1][1], q[1][2]), P.en(q[2][0], q[2][1], q[2][2]), P.en(q[3][0], q[3][1], q[3][2]), c, n);
  const hueco = (v: Ventana) => cuadro(v.a, v.b, v.h0, v.h1);
  const ventana = (P: Plano, { a, b, h0, h1, hojas = 2, per = 0, c = OS, cp = '#8f8b84' }: Ventana) => {
    const V = -0.13, g = h1 - per; M(MAT.vidrio, () => P.rect(m, a, b, h0, h1, V - 0.03, '#2b3036'));
    T(MAT.metal, () => { for (const [p, q, r, t] of [[a, a + 0.05, h0, h1], [b - 0.05, b, h0, h1], [a, b, h0, h0 + 0.05], [a, b, h1 - 0.05, h1]]) P.caja(d, p, q, r, t, V - 0.03, V + 0.03, c); for (let k = 1; k < hojas; k++) { const s = a + ((b - a) * k) / hojas; P.caja(d, s - 0.035, s + 0.035, h0 + 0.05, h1 - 0.05, V - 0.03, V + 0.022, c); } });
    if (per) T(MAT.plastico, () => { P.rect(d, a + 0.05, b - 0.05, g, h1 - 0.05, V + 0.012, '#5f5c57'); for (let h = g; h < h1 - 0.07; h += 0.055) P.caja(d, a + 0.05, b - 0.05, h, h + 0.046, V, V + 0.03, tono(cp, azar(h * 9 + a), 0.05).getStyle()); });
    T(MAT.hormigon, () => P.caja(d, a - 0.07, b + 0.07, h0 - 0.07, h0, -0.13, 0.07, '#8f8a80'));
  };
  const paño = (P: Plano, borde: P2[], v: Ventana[], c: string, off = 0) => { O.comun(P, REVOCO, borde, v.map(hueco), c, 0.16, 0, off); v.forEach((q) => ventana(P, q)); };

  // ---------- costado del puente: blanco, puerta alta con su rellano y cochera de chapa ----------
  const hast = (P: Plano): P2[] => [[P.L, AL], [P.L / 2, CU], [0, AL]], pa: Ventana = { a: 0.16, b: 1.22, h0: 3.82, h1: 6.25 }, ga: Ventana = { a: 1.78, b: 4.3, h0: F, h1: 0.64 };
  O.comun(PU, REVOCO, [[0, VO], [RET, VO], [RET, PIE], [PU.L, PIE], ...hast(PU)], [hueco(pa), hueco(ga), cuadro(2.41, 3.63, 4.68, 6.05), cuadro(2.89, 4.04, 2.02, 3.19)], BL, 0.16);
  ventana(PU, { a: 2.41, b: 3.63, h0: 4.68, h1: 6.05, per: 0.55, cp: '#c9bda4', c: '#6a5038' }); ventana(PU, { a: 2.89, b: 4.04, h0: 2.02, h1: 3.19, per: 0.3, cp: '#c9bda4', c: '#6a5038' });
  // Puerta alta tapada por una cortina de tiras, tejadillo de chapa con su palomilla y buzón.
  M(MAT.madera, () => PU.rect(m, pa.a, pa.b, pa.h0, pa.h1, -0.15, '#3a2c22')); T(MAT.plastico, () => { for (let s = pa.a + 0.02, k = 0; s < pa.b - 0.03; s += 0.052, k++) PU.caja(d, s, s + 0.045, pa.h0 + 0.04, pa.h1 - 0.03, -0.1, -0.085 + 0.012 * azar(k), ['#55524d', '#625f59', '#4a4743'][k % 3]); });
  T(MAT.metal, () => { PU.caja(d, 0.02, 1.8, 6.36, 6.4, 0, 0.55, '#57534c'); tubo(d, [[1.7, 6.34, 0.5], [1.68, 6.15, 0.3], [1.66, 5.9, 0.03]].map(([s, h, v]) => PU.en(s, h, v)), 0.012, HI, 5); PU.caja(d, 1.34, 1.63, 4.95, 5.31, 0, 0.12, '#232427'); });
  // Portón de la cochera: dos hojas de chapa ondulada gris azulada.
  M(MAT.metal, () => PU.rect(m, ga.a, ga.b, ga.h0, ga.h1, -0.1, '#8d9aa1')); T(MAT.metal, () => { for (let s = ga.a + 0.03, k = 0; s < ga.b - 0.05; s += 0.085, k++) PU.caja(d, s, s + 0.045, ga.h0 + 0.03, ga.h1 - 0.03, -0.1, -0.075, k % 9 === 4 ? '#a4aeb2' : '#98a5ab'); const c = 3.12; PU.caja(d, c - 0.012, c + 0.012, ga.h0 + 0.02, ga.h1 - 0.02, -0.1, -0.06, '#5a6468'); for (const h of [F + 0.2, 0.42]) PU.caja(d, ga.a + 0.02, ga.b - 0.02, h, h + 0.05, -0.08, -0.062, '#7f8b91'); PU.caja(d, c + 0.06, c + 0.12, F + 0.85, F + 0.98, -0.07, -0.03, '#3c3a37'); });
  // Escalera volada: rellano, losa inclinada con la cara de abajo rojiza, zancas negras, peldaños y barandilla.
  { const S0 = 2.04, S1 = 6.1, H0 = 3.8, H1 = -0.02, N = 20, W = 1.02, hs = (s: number) => H0 + ((H1 - H0) * (s - S0)) / (S1 - S0), RO = '#8d4d38';
    M(MAT.hormigon, () => { quad(m, PU, [[0, H0, 0], [S0, H0, 0], [S0, H0, W], [0, H0, W]], '#a59f92', ARRIBA); for (let k = 0; k < N; k++) { const s = S0 + ((S1 - S0) * k) / N, a = (S1 - S0) / N, h = H0 + ((H1 - H0) * (k + 1)) / N; PU.caja(m, s, s + a + 0.025, h - 0.2, h, 0, W - 0.03, k % 2 ? '#8f8a7c' : '#9c9688'); } });
    M(MAT.metal, () => { quad(m, PU, [[0, H0 - 0.14, 0], [S0, H0 - 0.14, 0], [S0, H0 - 0.14, W], [0, H0 - 0.14, W]], RO, [0, -1, 0]); PU.caja(m, 0, S0, H0 - 0.16, H0 - 0.01, W - 0.02, W + 0.03, HI); quad(m, PU, [[0, H0 - 0.16, 0], [0, H0 - 0.16, W], [0, H0 - 0.01, W], [0, H0 - 0.01, 0]], HI, PU.dir(-1, 0, 0));
      quad(m, PU, [[S0, H0 - 0.38, 0], [S1, H1 - 0.3, 0], [S1, H1 - 0.3, W], [S0, H0 - 0.38, W]], RO, [0, -1, 0]); for (const v of [0.02, W]) for (const g of [1, -1]) quad(m, PU, [[S0, H0 - 0.4, v + 0.02 * g], [S1, H1 - 0.32, v + 0.02 * g], [S1, H1 + 0.04, v + 0.02 * g], [S0, H0 - 0.02, v + 0.02 * g]], HI, PU.dir(0, 0, g)); });
    const v = W - 0.02, al = 0.93; T(MAT.metal, () => { const l = (q: number[][], r: number) => tubo(d, q.map(([a, b, c]) => PU.en(a, b, c)), r, HI, 5); l([[0.02, H0 + al, 0.02], [0.02, H0 + al, v], [S0, H0 + al, v], [S1, H1 + al, v]], 0.018); l([[0.02, H0 + 0.1, 0.02], [0.02, H0 + 0.1, v], [S0, H0 + 0.1, v], [S1, H1 + 0.12, v]], 0.011); for (const s of [0.02, S0, (S0 + S1) / 2, S1]) l([[s, hs(Math.max(S0, s)) - 0.05, v], [s, hs(Math.max(S0, s)) + al, v]], 0.02);
      for (let q = 0.13; q < v - 0.05; q += 0.12) l([[0.02, H0 + 0.1, q], [0.02, H0 + al, q]], 0.007); for (let s = 0.14; s < S0; s += 0.12) l([[s, H0 + 0.1, v], [s, H0 + al, v]], 0.007); for (let s = S0 + 0.12; s < S1; s += 0.13) l([[s, hs(s) + 0.12, v], [s, hs(s) + al, v]], 0.007);
      // Adorno en rombo cada varios barrotes.
      for (const s of [0.6, 1.4, 2.6, 3.4, 4.2, 5, 5.7]) { const h = hs(Math.max(S0, s)) + 0.52; l([[s, h - 0.13, v + 0.004], [s + 0.05, h, v + 0.004], [s, h + 0.13, v + 0.004], [s - 0.05, h, v + 0.004], [s, h - 0.13, v + 0.004]], 0.006); } });
    segs.push([PU.en(3.4, 0, W)[0], PU.en(3.4, 0, W)[2], PU.en(S1, 0, W)[0], PU.en(S1, 0, W)[2]]); }
  // Patio a la altura de la carretera, al pie de la escalera: muro de bloque hasta el nivel de la cochera.
  { const W: P2[] = [[4.66, 0], [4.66, 1.16], [6.1, 1.16], [7.2, 0.1], [7.2, -0.7], [4.66, -0.7]].map(([s, v]): P2 => { const p = PU.en(s, 0, v); return [p[0], p[2]]; }), PT = -0.03, G = 0.16, cen: P2 = [W.reduce((s, p) => s + p[0], 0) / 6, W.reduce((s, p) => s + p[1], 0) / 6];
    M(MAT.hormigon, () => W.forEach((a, k) => { const b = W[(k + 1) % 6]; m.tri([a[0], y + PT, a[1]], [b[0], y + PT, b[1]], [cen[0], y + PT, cen[1]], '#8d877a', ARRIBA); }));
    for (let k = 0; k < 4; k++) { let a = W[k], b = W[k + 1]; let P = new Plano(a, b, y, y - 1.3); if (P.n[0] * (cen[0] - a[0]) + P.n[2] * (cen[1] - a[1]) > 0) { [a, b] = [b, a]; P = new Plano(a, b, y, y - 1.3); } const tapia = k > 0 && k < 3, top = tapia ? 0.72 : PT;
      P.con(m, k ? BLOQUE : 2, () => { P.rect(m, 0, P.L, -1.9, top, 0, k ? '#9a968b' : '#94836a'); if (tapia) { P.caja(m, 0, P.L, PT, top, -G, 0.001, '#9a968b'); m.quad(P.en(0, PT, -G), P.en(P.L, PT, -G), P.en(P.L, top, -G), P.en(0, top, -G), '#928e84', P.dir(0, 0, -1)); } });
      if (tapia) for (const s of [0, P.L - 0.32]) { P.con(m, BLOQUE, () => bulto(P, m, s, s + 0.32, PT, 1.12, -G - 0.06, 0.05, '#8f8b80')); T(MAT.hormigon, () => P.caja(d, s - 0.03, s + 0.35, 1.12, 1.17, -G - 0.09, 0.08, '#8a867a')); }
      if (k < 3) segs.push([...a, ...b]); } }

  // ---------- fachada a la carretera: revoco gris sobre la terraza ----------
  const TZ = 0.2, P0 = 0.87, cv: Ventana[] = [{ a: 3.14, b: 3.88, h0: 4.69, h1: 5.95, hojas: 1, per: 0.42 }, { a: 5.74, b: 6.92, h0: 4.71, h1: 5.96, per: 0.45 }, { a: 4.72, b: 5.27, h0: 1.87, h1: 2.68, hojas: 1, per: 0.34 }, { a: 6.26, b: 7.38, h0: 1.96, h1: 3.23 }], pu = cuadro(2.77, 3.76, P0, 2.89);
  O.comun(CA, REVOCO, [[0, PIE], [CA.L, PIE], [CA.L, AL], [0, AL]], [...cv.map(hueco), pu], GR, 0.16); cv.forEach((v) => ventana(CA, v));
  M(MAT.madera, () => CA.rect(m, 2.77, 3.76, P0, 2.89, -0.15, '#3a2b22')); T(MAT.plastico, () => { for (let s = 2.79, k = 0; s < 3.72; s += 0.05, k++) CA.caja(d, s, s + 0.043, P0 + 0.03, 2.84, -0.1, -0.086 + 0.012 * azar(k + 40), ['#4a3b30', '#54443a', '#40332a'][k % 3]); });
  T(MAT.madera, () => CA.caja(d, 2.72, 3.81, 2.89, 2.95, -0.1, 0.02, '#b9a673')); T(MAT.metal, () => { CA.caja(d, 2.2, 2.46, 2.14, 2.5, 0, 0.11, '#1f1d1b'); CA.caja(d, 2.23, 2.43, 2.4, 2.425, 0.11, 0.118, '#3c3a37'); });
  T(MAT.plastico, () => { for (const s of [0.5, 0.95]) { CA.caja(d, s, s + 0.38, 1.26, 1.62, 0, 0.09, '#dededa'); CA.rect(d, s + 0.08, s + 0.3, 1.38, 1.53, 0.096, '#5d6163'); } CA.caja(d, 0.42, 0.55, 2.98, 3.13, 0, 0.05, '#c9c5bb'); });
  // Terraza llena de tierra y solera, tapia con pilares hacia la calle y escalón de la puerta con su barandilla.
  const V = 2.6, S0 = 0.72, S1 = 8.42, HM = '#867f70';
  { const r = (P: Plano, q: P2[], h: number) => SOLERAS.push({ p: q.flatMap(([s, v]) => { const e = P.en(s, 0, v); return [e[0], e[2]]; }), y: y + h }); SOLERAS.length = 0;
    r(CA, [[1.95, 0], [3.95, 0], [3.95, 1], [1.95, 1]], P0 - 0.02); for (let k = 0; k < 3; k++) r(CA, [[1.95 - 0.28 * (k + 1), 0], [1.95 - 0.28 * k, 0], [1.95 - 0.28 * k, 1], [1.95 - 0.28 * (k + 1), 1]], P0 - 0.02 - 0.17 * (k + 1));
    r(CA, [[S0, 0], [S1, 0], [S1, V], [S0, V]], TZ); r(PU, [[4.66, 0], [4.66, 1.16], [6.1, 1.16], [7.2, 0.1], [7.2, -0.7], [4.66, -0.7]], -0.03); }
  M(MAT.hormigon, () => { CA.caja(m, S0, S1, -1.9, TZ, 0, V, HM); CA.caja(m, S0, S1, TZ, 0.7, V - 0.17, V + 0.012, '#7f7868'); m.quad(CA.en(S0, TZ, V - 0.17), CA.en(S1, TZ, V - 0.17), CA.en(S1, 0.7, V - 0.17), CA.en(S0, 0.7, V - 0.17), '#7b7465', CA.dir(0, 0, -1)); });
  for (const s of [S0, 2.35, 5.4, S1 - 0.36]) { CA.con(m, BLOQUE, () => bulto(CA, m, s, s + 0.36, TZ - 1.4, 1.26, V - 0.27, V + 0.06, '#8b8578')); T(MAT.hormigon, () => CA.caja(d, s - 0.015, s + 0.375, 1.26, 1.29, V - 0.28, V + 0.07, '#7a7866')); }
  { const G = new Plano([CA.en(S1, 0, 0)[0], CA.en(S1, 0, 0)[2]], [CA.en(S1, 0, V)[0], CA.en(S1, 0, V)[2]], y, y - 1.3), Q = G.n[0] * CA.u[0] + G.n[2] * CA.u[2] > 0 ? G : new Plano([CA.en(S1, 0, V)[0], CA.en(S1, 0, V)[2]], [CA.en(S1, 0, 0)[0], CA.en(S1, 0, 0)[2]], y, y - 1.3);
    Q.con(m, BLOQUE, () => bulto(Q, m, 0, Q.L, -1.9, 0.78, -0.18, 0.015, '#8a8478')); T(MAT.hierba, () => { for (let k = 0; k < 14; k++) { const s = 0.1 + 0.17 * k, w = 0.05 + 0.09 * azar(k + 3); Q.caja(d, s, s + w * 1.6, 0.78, 0.79 + 0.025 * azar(k), -0.16, -0.16 + 0.17 * azar(k + 7) + 0.03, ['#5f6038', '#6d6a3f', '#4f5530'][k % 3]); } }); }
  { const a = CA.en(S0, 0, V), b = CA.en(S1, 0, V), c = CA.en(S1, 0, 0); segs.push([a[0], a[2], b[0], b[2]], [b[0], b[2], c[0], c[2]]); }
  M(MAT.hormigon, () => { CA.caja(m, 1.95, 3.95, TZ, P0 - 0.02, 0, 1, '#a08a72'); for (let k = 0; k < 3; k++) CA.caja(m, 1.95 - 0.28 * (k + 1), 1.95 - 0.28 * k, TZ, P0 - 0.02 - 0.17 * (k + 1), 0, 1, k % 2 ? '#8f8878' : '#988f7e'); });
  T(MAT.metal, () => { const h = P0 + 0.86, l = (q: number[][], r: number) => tubo(d, q.map(([s, a, b]) => CA.en(s, a, b)), r, HI, 5); l([[1.2, h - 0.6, 0.96], [2, h, 0.96], [3.92, h, 0.96], [3.92, h, 0.03]], 0.016); for (let s = 2.05; s < 3.93; s += 0.125) l([[s, P0, 0.96], [s, h, 0.96]], 0.008); for (let q = 0.12; q < 0.9; q += 0.125) l([[3.92, P0, q], [3.92, h, q]], 0.008); for (const s of [1.2, 1.4, 1.6, 1.8]) { const t = h - 0.6 * ((2 - s) / 0.8); l([[s, t - 0.85, 0.96], [s, t, 0.96]], 0.008); } });

  // ---------- costado noroeste: forro de chapa blanca ondulada hasta el tejado, zócalo de hormigón y tubo de humos ----------
  { const L = CO.L, top = (s: number) => AL + (CU - AL) * (1 - Math.abs(s - L / 2) / (L / 2)) - 0.04, h0 = (s: number) => 0.52 + (0.1 * s) / L, CH = '#e3e9ec';
    O.comun(CO, REVOCO, [[0, PIE], [L, PIE], ...hast(CO)], [], '#98958d'); CO.con(m, MAT.plastico, () => CO.fondo(m, [[-0.05, h0(0)], [L, h0(L)], [L, top(L)], [L / 2, top(L / 2)], [-0.05, top(0)]], 0.05, '#cfd8dd'));
    M(MAT.plastico, () => { quad(m, CO, [[-0.05, h0(0), -0.12], [-0.05, h0(0), 0.05], [-0.05, AL, 0.05], [-0.05, AL, -0.12]], CH, CO.dir(-1, 0, 0)); quad(m, CO, [[-0.05, h0(0), 0], [L, h0(L), 0], [L, h0(L), 0.05], [-0.05, h0(0), 0.05]], '#a9b0b3', [0, -1, 0]); });
    T(MAT.plastico, () => { for (let s = 0; s < L - 0.05; s += 0.13) { const w = 0.06, a = (q: number, h: number, v: number) => CO.en(q, h, v), g = (q: number, v: number): [V3, V3] => [a(q, h0(q), v), a(q, top(q), v)], [p0, p1] = g(s, 0.052), [q0, q1] = g(s + 0.02, 0.078), [r0, r1] = g(s + w, 0.078), [t0, t1] = g(s + w + 0.02, 0.052); d.quad(p0, q0, q1, p1, CH, CO.dir(-1, 0, 1)); d.quad(q0, r0, r1, q1, CH, CO.n); d.quad(r0, t0, t1, r1, CH, CO.dir(1, 0, 1)); } });
    // Remate vertical de la esquina, plegado sobre la fachada.
    T(MAT.plastico, () => CA.caja(d, CA.L - 0.2, CA.L + 0.05, 0.5, AL - 0.03, 0, 0.03, CH));
    const s = 1.3, v = 0.24, IN = '#a7adb0'; M(MAT.metal, () => tubo(m, [CO.en(s, -0.55, v), CO.en(s, 8.62, v)], 0.085, IN, 10)); T(MAT.metal, () => { for (const h of [0.75, 1.75, 2.8, 3.95, 5.1, 6.2, 7.3]) tubo(d, [CO.en(s, h, v), CO.en(s, h + 0.05, v)], 0.096, '#8b9194', 10); for (const h of [1.8, 4, 6.25]) CO.caja(d, s - 0.02, s + 0.02, h, h + 0.04, 0, v - 0.05, '#7a8083'); tubo(d, [CO.en(s, -0.42, v), CO.en(s - 0.22, -0.42, v)], 0.085, IN, 10); tubo(d, [CO.en(s, 8.7, v), CO.en(s, 8.84, v)], 0.16, IN, 10, 0.03); }); }

  // ---------- lado del río: planta volada sobre postes, cinco ventanas ----------
  paño(RI, [[0, VO], [RI.L, VO], [RI.L, AL], [0, AL]], [{ a: 0.75, b: 1.6, h0: 4.7, h1: 5.87, hojas: 1, per: 1.12, cp: '#4a3f38' }, { a: 2.85, b: 3.8, h0: 4.7, h1: 5.87, hojas: 1, per: 1.12, cp: '#4a3f38' }, { a: 5.52, b: 7.37, h0: 4.72, h1: 5.84, hojas: 3 }, { a: 1.5, b: 3, h0: 1.94, h1: 3.15 }, { a: 5.85, b: 6.99, h0: 1.95, h1: 3.16 }], BE);
  { const v = -RET / 1; M(MAT.hormigon, () => { quad(m, RI, [[0, VO, 0], [RI.L, VO, 0], [RI.L, VO, v], [0, VO, v]], '#8f8b82', [0, -1, 0]); quad(m, RI, [[0, F, 0.3], [RI.L, F, 0.3], [RI.L, F, v], [0, F, v]], '#a29a8a', ARRIBA); });
    m.marco = { ox: D[0], oz: D[1], ux: RI.u[0], uz: RI.u[2], tipo: REVOCO, L: RI.L, g: y + F }; RI.rect(m, 0, RI.L, PIE, VO, v, '#c4bfb4'); m.marco = null;
    for (const [a, b] of [[4.1, 5], [7.1, 8.1]]) { M(MAT.vidrio, () => RI.rect(m, a, b, -0.1, 0.55, v + 0.012, '#2b3036')); T(MAT.metal, () => { for (const [p, q, r, t] of [[a, a + 0.05, -0.1, 0.55], [b - 0.05, b, -0.1, 0.55], [a, b, -0.1, -0.05], [a, b, 0.5, 0.55], [(a + b) / 2 - 0.03, (a + b) / 2 + 0.03, -0.1, 0.55]]) RI.caja(d, p, q, r, t, v, v + 0.05, OS); }); }
    M(MAT.metal, () => { for (const [k, s] of [0.35, 2.4, 4.5, 6.6, 8.3].entries()) tubo(m, [RI.en(s, F - 0.1, -0.1), RI.en(s, VO, -0.1)], 0.035, k % 2 ? '#8a4a34' : '#7f8a90', 7); });
    T(MAT.metal, () => { const s = RI.L - 0.12; tubo(d, [RI.en(s, AL - 0.1, 0.07), RI.en(s, VO + 0.12, 0.07), RI.en(s - 0.15, VO - 0.02, 0.09), RI.en(s - 1.5, VO - 0.12, 0.12)], 0.042, '#7a4336', 8); }); }
  // Solera delante de la cochera.
  M(MAT.hormigon, () => { PU.caja(m, 0.2, 4.66, F - 0.5, F, 0, 1.3, '#a29a8a'); });

  // ---------- cubierta de teja roja a dos aguas ----------
  { const fuera = (P: Plano, s: number, v: number, h: number): V3 => P.en(s, h, v), H = AL - 0.2, R0 = PU.en(PU.L / 2, CU + 0.03, 0.18), R1 = CO.en(CO.L / 2, CU + 0.03, 0.18), a = fuera(CA, -0.18, 0.35, H), b = fuera(CA, CA.L + 0.18, 0.35, H), c = fuera(RI, -0.18, 0.35, H), e = fuera(RI, RI.L + 0.18, 0.35, H), TE = '#a2543f', dn = (p: V3, k = 0.09): V3 => [p[0], p[1] - k, p[2]];
    M(MAT.teja, () => { m.quad(a, b, R1, R0, TE, ARRIBA); m.quad(c, e, R0, R1, TE, ARRIBA); }); M(MAT.hormigon, () => { m.quad(dn(a), dn(b), dn(R1), dn(R0), '#b3aa9b', [0, -1, 0]); m.quad(dn(c), dn(e), dn(R0), dn(R1), '#b3aa9b', [0, -1, 0]); });
    M(MAT.barro, () => { for (const [p, q, n] of [[a, R0, PU.n], [e, R0, PU.n], [b, R1, CO.n], [c, R1, CO.n], [a, b, CA.n], [c, e, RI.n]] as [V3, V3, V3][]) m.quad(dn(p, 0.12), dn(q, 0.12), [p[0], p[1] + 0.03, p[2]], [p[0], p[1] + 0.03, p[2]], TE, n), m.quad(dn(p, 0.12), dn(q, 0.12), [q[0], q[1] + 0.03, q[2]], [p[0], p[1] + 0.03, p[2]], TE, n); });
    const TJ = ['#a85a44', '#9a4f3b', '#b3644c', '#8f4a39']; O.tejas(CA, -0.1, CA.L + 0.1, H + 0.02, 0.1, 0.6, TJ); O.tejas(RI, -0.1, RI.L + 0.1, H + 0.02, 0.1, 0.6, TJ);
    // Canalón pardo de la carretera y bajante de la esquina del puente.
    T(MAT.metal, () => { tubo(d, [CA.en(-0.1, H - 0.04, 0.4), CA.en(CA.L + 0.1, H - 0.04, 0.4)], 0.06, '#5b4a40', 8); tubo(d, [CA.en(0.1, H - 0.05, 0.38), CA.en(0.1, H - 0.3, 0.08), CA.en(0.1, TZ, 0.08)], 0.04, '#5b4a40', 7); });
    // Chimenea de mampostería oscura con su sombrerete, y antena sobre la cumbrera.
    const Q = new Plano(B, C, y, y + AL); Q.con(m, 2, () => bulto(Q, m, 1.95, 2.75, AL - 0.2, 8.45, -1.55, -0.85, '#77695a')); M(MAT.hormigon, () => { bulto(Q, m, 1.87, 2.83, 8.62, 8.7, -1.63, -0.77, '#6f675b'); for (const s of [1.97, 2.61]) for (const v of [-1.53, -0.99]) bulto(Q, m, s, s + 0.12, 8.45, 8.62, v, v + 0.12, '#6f675b'); quad(m, Q, [[1.95, 8.45, -1.55], [2.75, 8.45, -1.55], [2.75, 8.45, -0.85], [1.95, 8.45, -0.85]], '#3b3733', ARRIBA); });
    T(MAT.metal, () => { const s = PU.L / 2 + 0.1, GA = '#b3b8ba', l = (q: number[][], r: number) => tubo(d, q.map(([a0, h, v]) => PU.en(a0, h, v)), r, GA, 4); l([[s, CU, -0.7], [s, 10.6, -0.7]], 0.02); l([[s - 0.8, 10.35, -0.5], [s + 0.9, 10.75, -0.9]], 0.012); for (let k = 0; k < 9; k++) { const f = k / 8, c0 = s - 0.8 + 1.7 * f, h = 10.35 + 0.4 * f, v = -0.5 - 0.4 * f; l([[c0 - 0.05, h, v - 0.22], [c0 + 0.05, h, v + 0.22]], 0.006); } l([[s - 0.45, 9.6, -0.7], [s + 0.6, 9.85, -0.7]], 0.01); for (let k = 0; k < 5; k++) { const c0 = s - 0.4 + 0.24 * k; l([[c0, 9.62 + 0.057 * k, -1], [c0, 9.62 + 0.057 * k, -0.4]], 0.006); } }); }
}
