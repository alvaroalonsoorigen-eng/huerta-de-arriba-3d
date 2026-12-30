/** Fuente de la plaza La Fuente, con las medidas que ya se tomaron en Street View (marzo de 2025). */
import { MAT, type Malla, type V3 } from '../malla';
import { arbusto } from '../piezas';
import type { Segmento } from '../edificios';
import { al, LABRADA, type P2, Plano, tono, tubo } from './obra';

const MAMPOSTERIA = 2;

export function fuente(m: Malla, y: number, segs: Segmento[]) {
  const A: P2 = [-43.6, -95.05], B: P2 = [-46.7, -101.05], prueba = new Plano(B, A, y), P = prueba.n[0] < 0 ? prueba : new Plano(A, B, y), L = P.L, D = 0.42, W = 1.05, BR = 0.24, c = P === prueba ? 2.85 : L - 2.85, MURO = '#8d8168', CO = '#a59c88';
  const inv = P !== prueba, h0 = (s: number) => { const x = inv ? L - s : s; return x < 2.85 ? 1 + (0.32 * x) / 2.85 : 1.32 - (0.4 * (x - 2.85)) / (L - 2.85); };
  const T = new Plano([P.en(L, 0, -D)[0], P.en(L, 0, -D)[2]], [P.en(0, 0, -D)[0], P.en(0, 0, -D)[2]], y);
  // Alas de sillarejo por delante, por detrás y en los cantos.
  const ala = (Q: Plano, a: number, b: number, f: (s: number) => number) => Q.con(m, MAMPOSTERIA, () => Q.fondo(m, [[a, -0.8], [b, -0.8], [b, f(b)], [a, f(a)]], 0, MURO));
  ala(P, 0, c - 0.5, h0); ala(P, c + 0.5, L, h0); ala(T, 0, L - c - 0.5, (s) => h0(L - s)); ala(T, L - c + 0.5, L, (s) => h0(L - s));
  // Cantos: cada uno con su propio plano. Dibujados en el plano del frente, la piedra salía estirada en franjas.
  for (const [s, d0, d1] of [[0, -D, 0], [L, 0, -D]]) { const p = P.en(s, 0, d0), q = P.en(s, 0, d1); ala(new Plano([p[0], p[2]], [q[0], q[2]], y), 0, D, () => h0(s)); }
  /** Albardilla de losas biseladas que sigue la pendiente. */
  const albardilla = (a: number, b: number, fa: number, fb: number, d0: number, d1: number, g: number, n = Math.max(1, Math.round((b - a) / 0.8))) => P.con(m, LABRADA, () => { const v = (s: number, e: number, d: number) => P.en(s, fa + ((fb - fa) * (s - a)) / (b - a) + e, d), z = 0.02; for (let k = 0; k < n; k++) { const s0 = a + ((b - a) * k) / n + 0.005, s1 = a + ((b - a) * (k + 1)) / n - 0.005, t = tono(CO, al(k * 5 + a), 0.12); m.quad(v(s0, g, d0 + z), v(s1, g, d0 + z), v(s1, g, d1 - z), v(s0, g, d1 - z), t, [0, 1, 0]); for (const [d, q] of [[d1, 1], [d0, -1]]) { m.quad(v(s0, 0, d), v(s1, 0, d), v(s1, g - z, d), v(s0, g - z, d), t, P.dir(0, 0, q)); m.quad(v(s0, g - z, d), v(s1, g - z, d), v(s1, g, d - q * z), v(s0, g, d - q * z), t, P.dir(0, 1, q)); } m.quad(v(s0, 0, d0), v(s1, 0, d0), v(s1, 0, d1), v(s0, 0, d1), t, [0, -1, 0]); for (const [s, q] of [[s0, -1], [s1, 1]]) m.quad(v(s, 0, d0), v(s, 0, d1), v(s, g - z, d1), v(s, g - z, d0), t, P.dir(q, 0, 0)); } });
  albardilla(-0.06, c - 0.5, h0(0), h0(c - 0.5), -D - 0.07, 0.07, 0.12); albardilla(c + 0.5, L + 0.06, h0(c + 0.5), h0(L), -D - 0.07, 0.07, 0.12);
  // Cuerpo central de sillares con su frontón, repisa, cartel azul y los tres caños.
  P.con(m, LABRADA, () => { let h = -0.8, k = 0; for (const t of [-0.1, 0.36, 0.78, 1.2, 1.62]) { const m0 = k % 2 ? 0.18 : -0.16; for (const [a, b] of [[c - 0.52, c + m0], [c + m0, c + 0.52]]) P.caja(m, a + 0.003, b - 0.003, h + 0.003, t - 0.003, -D - 0.06, 0.1, tono('#96845f', al(k * 7 + a), 0.12), 0.01); h = t; k++; } P.fondo(m, [[c - 0.52, 1.62], [c + 0.52, 1.62], [c, 2.12]], 0.1, '#96845f'); T.fondo(m, [[L - c - 0.52, 1.62], [L - c + 0.52, 1.62], [L - c, 2.12]], 0.06, '#96845f'); T.rect(m, L - c - 0.52, L - c + 0.52, -0.8, 1.62, 0.06, '#96845f'); P.caja(m, c - 0.25, c + 0.25, 1.36, 1.46, 0.1, 0.18, '#8f8570', 0.02); });
  albardilla(c - 0.76, c, 1.48, 2.16, -D - 0.16, 0.2, 0.16, 1); albardilla(c, c + 0.76, 2.16, 1.48, -D - 0.16, 0.2, 0.16, 1);
  P.con(m, MAT.plastico, () => { P.caja(m, c - 0.1, c + 0.1, 0.9, 1.22, 0.1, 0.112, '#2f6db3'); P.rect(m, c - 0.05, c + 0.05, 1.06, 1.17, 0.115, '#f0efea'); for (let k = 0; k < 3; k++) P.rect(m, c - 0.07, c + 0.07, 0.93 + k * 0.035, 0.945 + k * 0.035, 0.115, '#f0efea'); });
  for (const s of [c - 0.28, c, c + 0.28]) { P.con(m, LABRADA, () => P.caja(m, s - 0.07, s + 0.07, 0.4, 0.54, 0.1, 0.14, '#857a64', 0.015)); m.con(MAT.metal, () => tubo(m, [P.en(s, 0.475, 0.12), P.en(s, 0.475, 0.3), P.en(s, 0.455, 0.36)], 0.017, '#6b5338', 8)); m.con(MAT.agua, () => tubo(m, Array.from({ length: 6 }, (_, k): V3 => { const t = k / 5; return P.en(s, 0.445 - 0.33 * t * t, 0.36 + 0.1 * t); }), 0.009, '#c4d6da', 5, 0.013)); }
  // Tiesto de geranios colgado en el frontón (fotos de agosto de 2021).
  P.con(m, MAT.barro, () => { P.caja(m, c - 0.12, c + 0.12, 1.42, 1.62, 0.1, 0.32, '#b5613f', 0.02); }); { const v = P.en(c, 1.76, 0.22); m.con(MAT.hoja, () => arbusto(m, v[0], v[1], v[2], 0.19, ['#d24d92', '#e066a4', '#c23a80', '#4f7a38'])); }
  // Pilón corrido de losas de canto.
  const a = -0.33, b = L + 0.33; P.con(m, LABRADA, () => { const n = 6; for (let k = 0; k < n; k++) P.caja(m, a + ((b - a) * k) / n + 0.004, a + ((b - a) * (k + 1)) / n - 0.004, -0.6, 0.24, W - BR, W, tono('#a49c8a', al(k * 9), 0.12), 0.02); for (const s of [a, b - BR]) P.caja(m, s, s + BR, -0.6, 0.24, 0, W - BR, '#9b927f', 0.012); const Z = new Plano([P.en(b, 0, W - BR)[0], P.en(b, 0, W - BR)[2]], [P.en(a, 0, W - BR)[0], P.en(a, 0, W - BR)[2]], y); Z.rect(m, 0, Z.L, -0.3, 0.24, 0, '#7d7a68'); });
  m.con(MAT.agua, () => m.quad(P.en(a + BR, 0.12, 0), P.en(b - BR, 0.12, 0), P.en(b - BR, 0.12, W - BR), P.en(a + BR, 0.12, W - BR), '#3c5552', [0, 1, 0]));
  const q = [P.en(a, 0, W), P.en(b, 0, W), P.en(b, 0, -D), P.en(a, 0, -D)]; q.forEach((v, k) => { const n = q[(k + 1) % 4]; segs.push([v[0], v[2], n[0], n[2]]); });
}
