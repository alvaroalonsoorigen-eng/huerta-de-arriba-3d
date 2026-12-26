/** Rincón de Sebastianas entre la 32 y la 28, según Street View de marzo de 2025 y la foto del Catastro de 2015: murete desconchado con teja, verja de dos hojas, leñera de un agua y tapia de ladrillo.
 *  Las medidas salen de proyectar la foto sobre la planta del Catastro: margen de unos 20 cm. */
import { Color } from 'three';
import { azar } from '../datos';
import { teja } from './carpinteria';
import type { Segmento } from './edificios';
import { type Malla, MAT, matiz, type V3 } from './malla';
import { Plano, tubo } from './mon/taller';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const NEGRO = '#1d1d1c', ACERA = 0.305, MORTERO = '#a9a59d';
/** Esquina de la 32, esquina de la leñera, quiebro de la tapia y encuentro con la 28. */
const H: P2 = [-52.8, -19.4], Q: P2 = [-56.72, -24.88], K: P2 = [-58.95, -22.72], R: P2 = [-60.02, -22.6];
const MURO = 2.35, PUERTA = 4.63;

const tono = (c: string, t: number, f = 0.1) => matiz(c, azar(t), f).getStyle();

/** Desconchón de borde comido: del tono de dentro al del muro en cinco aros, para que no parezca un recorte. */
function mancha(M: Malla, P: Plano, s: number, h: number, a: number, b: number, v: number, c: string, sem: number, lim?: (s: number, h: number) => P2, fondo = MORTERO) {
  const n = 26, f1 = azar(sem) * 6.3, f2 = azar(sem + 3) * 6.3, f3 = azar(sem + 5) * 6.3, C = new Color(c), F = new Color(fondo), aros = [0, 0.45, 0.68, 0.82, 0.93, 1];
  const p = (k: number, f: number): V3 => { const g = (k / n) * 6.2832, r = f * (0.86 + 0.16 * Math.sin(g * 2 + f1) + 0.12 * Math.sin(g * 3 + f2) + 0.07 * Math.sin(g * 7 + f3) * f + 0.05 * (azar(sem + (k % n) * 1.7) - 0.5) * f), q: P2 = [s + Math.cos(g) * a * r, h + Math.sin(g) * b * r]; return P.en(...(lim ? lim(...q) : q), v); };
  for (let i = 0; i < 5; i++) for (let k = 0; k < n; k++) { const col = C.clone().lerp(F, [0, 0.1, 0.35, 0.65, 0.9][i]).multiplyScalar(0.96 + 0.08 * azar(sem + k * 3 + i * 7)); if (!i) M.tri(p(0, 0), p(k, aros[1]), p(k + 1, aros[1]), col, P.n); else M.quad(p(k, aros[i]), p(k + 1, aros[i]), p(k + 1, aros[i + 1]), p(k, aros[i + 1]), col, P.n); }
}

/** Tejas curvas viejas, sueltas y desiguales: `en(a, b, y)` va del borde alto (a = 0) al bajo (a = largo). */
function tejas(m: Malla, d: Malla, en: (a: number, b: number, y: number) => V3, largo: number, ancho: number, tonos: string[], sem: number) {
  const arriba: V3 = [0, 1, 0], base = tonos[0];
  m.con(MAT.teja, () => m.quad(en(0, 0, 0), en(largo, 0, 0), en(largo, ancho, 0), en(0, ancho, 0), base, arriba));
  m.con(MAT.madera, () => m.quad(en(0, 0, -0.03), en(largo, 0, -0.03), en(largo, ancho, -0.03), en(0, ancho, -0.03), '#4a3b30', [0, -1, 0]));
  const N = Math.floor(ancho / 0.2), F = Math.ceil(largo / 0.36);
  d.con(MAT.barro, () => { for (let k = 0; k <= N; k++) for (let f = 0; f < F; f++) {
    const r = (q: number) => azar(sem + k * 13.7 + f * 3.1 + q), b = 0.06 + (k * (ancho - 0.12)) / N + (r(1) - 0.5) * 0.035, a1 = Math.min(largo + 0.07, largo - (F - 1 - f) * 0.36 + 0.05 + (r(2) - 0.5) * 0.06), a0 = Math.max(0, a1 - 0.45); if (a1 - a0 < 0.12 || r(3) < 0.03) continue;
    teja(d, en(a1, b + (r(4) - 0.5) * 0.03, 0.012), en(a0, b, 0.004), 0.092, matiz(tonos[Math.floor(r(5) * tonos.length)], r(6), 0.12), 4, f === F - 1);
  } });
}

/** Leño tumbado, con sus dos testas. */
function leno(d: Malla, a: V3, b: V3, r: number, c: string) {
  const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u), w: P2 = [-u[2] / l, u[0] / l]; tubo(d, [a, b], r, c, 6);
  for (const [p, g] of [[a, -1], [b, 1]] as [V3, number][]) for (let k = 0; k < 6; k++) { const e = (t: number): V3 => [p[0] + w[0] * Math.cos(t) * r, p[1] + Math.sin(t) * r, p[2] + w[1] * Math.cos(t) * r]; d.tri(p, e((k * Math.PI) / 3), e(((k + 1) * Math.PI) / 3), '#b99a72', [u[0] * g, u[1] * g, u[2] * g]); }
}

export function rincon26(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[]) {
  const A = new Plano(H, Q, 0), L = A.L, W = new Plano(Q, K, 0), T = new Plano(K, R, 0), pisa = (P: Plano, s: number, v = 0.1) => { const [x, , z] = P.en(s, 0, v); return suelo(x, z) + ACERA; };
  segs.push([...H, ...Q], [...Q, ...K], [...K, ...R]);
  const y0 = pisa(A, MURO), yc = pisa(A, (PUERTA + L) / 2);

  // Murete de mortero gris con el revoco caído y teja vieja a lo largo del lomo.
  { const top = (s: number) => pisa(A, 0) + 1.62 - (0.2 * s) / MURO - 0.05 * Math.sin(s * 2.3), n = 8, G = 0.28;
    A.con(m, 3, () => { for (let k = 0; k < n; k++) { const a = -0.02 + ((MURO + 0.02) * k) / n, b = -0.02 + ((MURO + 0.02) * (k + 1)) / n, c = MORTERO;
      m.quad(A.en(a, pisa(A, a) - 0.5, 0), A.en(b, pisa(A, b) - 0.5, 0), A.en(b, top(b), 0), A.en(a, top(a), 0), c, A.n); m.quad(A.en(a, pisa(A, a) - 0.8, -G), A.en(b, pisa(A, b) - 0.8, -G), A.en(b, top(b), -G), A.en(a, top(a), -G), c, [-A.n[0], 0, -A.n[2]]); }
      m.quad(A.en(MURO, y0 - 0.6, 0), A.en(MURO, y0 - 0.6, -G), A.en(MURO, top(MURO), -G), A.en(MURO, top(MURO), 0), '#8b8578', A.u); });
    m.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { const a = -0.02 + ((MURO + 0.02) * k) / n, b = -0.02 + ((MURO + 0.02) * (k + 1)) / n; m.quad(A.en(a, top(a), 0), A.en(b, top(b), 0), A.en(b, top(b), -G), A.en(a, top(a), -G), '#8a7f6e', [0, 1, 0]); }
    });
    A.con(m, 3, () => { const y = pisa(A, 1); for (const [s, h, a, b, c] of [[0.1, 0.95, 0.09, 0.4, '#c5bda5'], [0.5, 1.12, 0.24, 0.27, '#ccc1a5'], [0.72, 0.85, 0.12, 0.13, '#c0b69b'], [1.25, 0.92, 0.27, 0.25, '#d1c6a9'], [0.68, 0.55, 0.08, 0.1, '#beb39b'], [0.88, 0.45, 0.1, 0.2, '#c6bba2'], [0.4, 0.38, 0.13, 0.18, '#bfb49c'], [2.22, 0.75, 0.1, 0.22, '#cfc1a0'], [1.6, 0.3, 0.22, 0.1, '#afa793']] as [number, number, number, number, string][]) { mancha(m, A, s, y + h, a * 1.15, b * 1.15, 0.006 + s * 0.002, c, s * 9); } });
    A.con(m, 3, () => { const y = pisa(A, 1); for (const [s, h, a, b] of [[0.95, 1.3, 0.5, 0.12], [1.75, 0.55, 0.3, 0.3], [0.25, 0.2, 0.25, 0.14]]) mancha(m, A, s, y + h, a, b, 0.014, '#8e8a82', s * 5); });
    d.con(MAT.barro, () => { for (let k = 0; k < 6; k++) { const a = 0.02 + k * 0.385, b = Math.min(MURO + 0.05, a + 0.45), q = A.en(a, top(a) - 0.015 + 0.02 * azar(k), -0.12), r = A.en(b, top(b) - 0.005 + 0.02 * azar(k + 5), -0.12 + 0.05 * (azar(k * 3) - 0.5)); teja(d, q, r, 0.15, tono(['#94553f', '#a9674b', '#7d4a39', '#b07a5c'][k % 4], k * 5.1, 0.16), 6); } });
    m.con(MAT.barro, () => A.caja(m, 0, MURO + 0.02, top(MURO) - 0.02, top(MURO) + 0.05, -0.22, -0.02, '#8a4f3d'));
    // Cartelito blanco y rojo.
    d.con(MAT.plastico, () => { const y = pisa(A, 1.8) + 0.78; A.caja(d, 1.72, 1.93, y, y + 0.3, 0, 0.012, '#e9e6e2'); A.caja(d, 1.77, 1.89, y + 0.1, y + 0.17, 0.012, 0.016, '#c03a3a'); A.caja(d, 1.83, 1.88, y + 0.17, y + 0.24, 0.012, 0.016, '#c03a3a'); }); }

  // Verja negra de dos hojas entre el murete y la leñera; los barrotes asoman sobre el travesaño.
  m.con(MAT.metal, () => { const y = Math.max(y0, pisa(A, PUERTA)) + 0.05, c = (MURO + PUERTA) / 2, h = 1.38;
    for (const [s, g] of [[MURO + 0.04, 0.03], [c, 0.045], [PUERTA - 0.04, 0.03]]) A.caja(m, s - g, s + g, pisa(A, s) - 0.15, y + h + 0.1, -0.05, 0.01, NEGRO);
    for (const [a, b] of [[MURO + 0.07, c - 0.045], [c + 0.045, PUERTA - 0.07]]) { for (const f of [0.05, 0.66, h - 0.05]) A.caja(m, a, b, y + f, y + f + 0.035, -0.035, -0.01, NEGRO); const n = Math.round((b - a) / 0.115); for (let k = 1; k < n; k++) { const s = a + ((b - a) * k) / n; A.caja(m, s - 0.008, s + 0.008, y, y + h + 0.09, -0.03, -0.014, NEGRO); } }
    A.caja(m, c - 0.13, c - 0.05, y + 0.7, y + 0.84, -0.055, 0.0, '#2b2a28'); });

  // Leñera: testero de mortero gris, costado de piedra y ladrillo, y una sola agua que cae al callejón.
  const F = L - PUERTA, hA = yc + 1.95, hB = yc + 1.62, S = W.L, bajo = (s: number) => hA + ((hB - hA) * (s - PUERTA)) / F;
  A.con(m, 3, () => { const n = 6; for (let k = 0; k < n; k++) { const a = PUERTA + (F * k) / n, b = PUERTA + (F * (k + 1)) / n; m.quad(A.en(a, pisa(A, a) - 0.5, 0), A.en(b, pisa(A, b) - 0.5, 0), A.en(b, bajo(b), 0), A.en(a, bajo(a), 0), MORTERO, A.n); } });
  A.con(m, 3, () => { const lim = (s: number, h: number): P2 => { const q = Math.min(L - 0.01, Math.max(PUERTA + 0.01, s)); return [q, Math.min(bajo(q) - 0.17, h)]; };
    for (const [s, h, a, b, c] of [[0.35, 1.55, 0.4, 0.14, '#cdc0a4'], [0.95, 1.4, 0.4, 0.2, '#c9bda1'], [1.55, 1.2, 0.35, 0.2, '#c2b499'], [0.12, 0.9, 0.12, 0.6, '#bdb39d'], [0.6, 0.75, 0.42, 0.32, '#b0aba0'], [1.35, 0.5, 0.42, 0.24, '#8f8a81'], [1.0, 0.95, 0.24, 0.12, '#8f8a81'], [1.75, 0.85, 0.25, 0.26, '#8f8a81'], [0.9, 0.18, 0.7, 0.12, '#a5a08f']] as [number, number, number, number, string][]) mancha(m, A, PUERTA + s, yc + h, a * 1.15, b * 1.15, 0.006 + s * 0.004, c, s * 7 + h, lim);
  });
  // Piedras que asoman donde falta el mortero, y la esquina.
  m.con(MAT.piedra, () => { for (let k = 0; k < 13; k++) { const s = L - 0.12 - 0.85 * azar(k * 3.1), h = yc + 0.12 + 1.15 * azar(k * 5.7), a = 0.08 + 0.09 * azar(k), b = 0.05 + 0.05 * azar(k * 7); mancha(m, A, Math.min(s, L - a - 0.02), h, a, b, 0.016 + 0.001 * k, tono(['#9a8f7c', '#8b8271', '#a6987f'][k % 3], k * 2.1), k * 11, undefined, '#7d776c'); }
    for (let k = 0, y = yc - 0.3; y < hB - 0.2; k++) { const h = 0.24 + 0.1 * azar(k * 4.3), t = Math.min(hB - 0.17, y + h), w = k % 2 ? 0.2 : 0.34; A.caja(m, L - w, L + 0.02, y + 0.008, t, -0.05, 0.022, tono('#a2937a', k * 3.7)); W.caja(m, -0.02, k % 2 ? 0.36 : 0.22, y + 0.008, t, -0.05, 0.022, tono('#a89a7f', k * 5.9)); y += h; } });
  // Viga y tabla oscuras bajo la teja del testero.
  m.con(MAT.madera, () => { const f = (a: number, b: number, v: number, c: string) => { m.quad(A.en(PUERTA - 0.06, hA - a, v), A.en(L + 0.12, hB - a - 0.02, v), A.en(L + 0.12, hB - b - 0.02, v), A.en(PUERTA - 0.06, hA - b, v), c, A.n); m.quad(A.en(PUERTA - 0.06, hA - a, v), A.en(L + 0.12, hB - a - 0.02, v), A.en(L + 0.12, hB - a - 0.02, 0), A.en(PUERTA - 0.06, hA - a, 0), c, [0, -1, 0]); }; f(0.15, 0.03, 0.035, '#403a34'); f(0.045, -0.02, 0.09, '#5b5046'); });
  const corte = 1.62;
  for (const [a, b, t, c] of [[0, corte, 2, '#b5a486'], [corte, S, 4, '#c39a84']] as [number, number, number, string][]) W.con(m, t, () => { const n = 4; for (let k = 0; k < n; k++) { const p = a + ((b - a) * k) / n, q = a + ((b - a) * (k + 1)) / n; m.quad(W.en(p, pisa(W, p) - 0.5, 0), W.en(q, pisa(W, q) - 0.5, 0), W.en(q, hB, 0), W.en(p, hB, 0), c, W.n); } });
  // Tapia de ladrillo que cierra contra la 28, algo más alta.
  T.con(m, 4, () => { const c = '#b98a76', t = hB + 0.12; m.quad(T.en(0, pisa(T, 0) - 0.6, 0.02), T.en(T.L, pisa(T, T.L) - 0.6, 0.02), T.en(T.L, t, 0.02), T.en(0, t, 0.02), c, T.n); m.quad(T.en(0, hB - 2, -0.12), T.en(T.L, hB - 2, -0.12), T.en(T.L, t, -0.12), T.en(0, t, -0.12), c, [-T.n[0], 0, -T.n[2]]); m.quad(T.en(0, hB - 0.3, 0.02), T.en(0, hB - 0.3, -0.12), T.en(0, t, -0.12), T.en(0, t, 0.02), c, [-T.u[0], 0, -T.u[2]]); });
  m.con(MAT.barro, () => m.quad(T.en(0, hB + 0.12, 0.02), T.en(T.L, hB + 0.12, 0.02), T.en(T.L, hB + 0.12, -0.12), T.en(0, hB + 0.12, -0.12), '#7e4633', [0, 1, 0]));
  // Tejado: el largo va del huerto al callejón y el ancho, de la calle hacia dentro.
  { const u: P2 = [A.u[0], A.u[2]], w: P2 = [W.u[0], W.u[2]], ini = A.en(PUERTA - 0.1, 0, 0.1), f = F + 0.28, k = (hB - hA) / F;
    tejas(m, d, (a, b, y): V3 => [ini[0] + u[0] * a + w[0] * b, hA + 0.03 + k * (a - 0.1) + y, ini[2] + u[1] * a + w[1] * b], f, S + 0.12, ['#a85d43', '#b8694a', '#8d4c3a', '#c07a58', '#7a4536', '#a2674f'], 7);
    // Costado del huerto: abierto, con troncos de poste y la leña apilada.
    const D = (b: number, h: number, dentro: number): V3 => { const p = A.en(PUERTA + 0.05 + dentro, 0, 0); return [p[0] + w[0] * b, yc + h, p[2] + w[1] * b]; }, n: V3 = [-u[0], 0, -u[1]];
    m.con(MAT.madera, () => m.quad(D(0.1, -0.4, 0.45), D(S, -0.4, 0.45), D(S, 1.86, 0.45), D(0.1, 1.86, 0.45), '#2b241e', n));
    m.con(MAT.madera, () => { for (const b of [0.12, 1.1, 2.1, S - 0.1]) tubo(m, [D(b, -0.4, 0.06), D(b + 0.04, 0.8, 0.05), D(b, 1.9, 0.07)], 0.075, tono('#6d5a49', b * 7), 7); });
    d.con(MAT.madera, () => { for (let f = 0; f < 11; f++) for (let j = 0; j < 22; j++) { const b = 0.25 + j * 0.125 + (f % 2) * 0.06, r = 0.045 + 0.018 * azar(f * 7 + j); if (b > S - 0.2) continue; const g = D(b, 0.02 + f * 0.112, 0.12 + 0.07 * azar(j + f * 3)), e = D(b, 0.02 + f * 0.112, 0.44); leno(d, g, e, r, tono(['#7b6148', '#8a7053', '#67513d'][(f + j) % 3], f + j * 3)); } }); }

  // Cobertizo bajo de teja negruzca que asoma detrás de la verja: poste rojizo y viga.
  { const e = (s: number, y: number, v: number) => A.en(s, y, v), g = (s: number, v: number) => { const [x, , z] = e(s, 0, v); return suelo(x, z); }, hs = yc + 2.12;
    tejas(m, d, (a, b, y) => e(PUERTA + 0.1 - b, hs + 0.28 - 0.17 * a + y, -3.15 + a), 1.5, 1.75, ['#3d332d', '#4c3d34', '#5a4638', '#332b27'], 90);
    m.con(MAT.madera, () => { A.caja(m, PUERTA - 1.65, PUERTA + 0.1, hs - 0.09, hs + 0.02, -1.8, -1.7, '#5b3a30'); for (const s of [PUERTA - 1.5, PUERTA - 0.25]) A.caja(m, s - 0.05, s + 0.05, g(s, -1.75) - 0.3, hs - 0.08, -1.81, -1.7, '#6a4033'); for (const s of [PUERTA - 1.5, PUERTA - 0.25]) A.caja(m, s - 0.05, s + 0.05, g(s, -3.05) - 0.3, hs + 0.24, -3.1, -3.0, '#55382f'); });
    d.con(MAT.madera, () => { for (let k = 0; k < 9; k++) { const s = PUERTA - 1.35 + k * 0.12; tubo(d, [e(s, g(s, -2.4), -2.35), e(s + 0.08 * (azar(k) - 0.4), g(s, -2.4) + 1.35 + 0.4 * azar(k * 3), -2.75)], 0.03 + 0.02 * azar(k * 5), tono('#6b5340', k * 3), 5); } }); }

  // Sumidero de rejilla junto al bordillo, delante del callejón.
  { const o = [-55.72, -26.62], u = [-0.43, 0.9], w = [0.9, 0.43], y = suelo(o[0], o[1]) + 0.2, e = (a: number, b: number, h = 0): V3 => [o[0] + u[0] * a + w[0] * b, y + h, o[1] + u[1] * a + w[1] * b];
    d.con(MAT.metal, () => { d.quad(e(-0.28, -0.17), e(0.28, -0.17), e(0.28, 0.17), e(-0.28, 0.17), '#161615', [0, 1, 0]); for (let k = 0; k < 9; k++) { const a = -0.26 + k * 0.062; d.quad(e(a, -0.15, 0.006), e(a + 0.03, -0.15, 0.006), e(a + 0.03, 0.15, 0.006), e(a, 0.15, 0.006), '#5a5651', [0, 1, 0]); }
      for (const [a, b, p, q] of [[-0.3, -0.19, 0.3, -0.15], [-0.3, 0.15, 0.3, 0.19], [-0.3, -0.15, -0.26, 0.15], [0.27, -0.15, 0.3, 0.15]]) d.quad(e(a, b, 0.008), e(p, b, 0.008), e(p, q, 0.008), e(a, q, 0.008), '#66615b', [0, 1, 0]); }); }
  // Verdín al pie del testero, del murete y del callejón: por la pared y en el suelo, con el borde ondulado y sin picos.
  const ola = (q: number, k: number) => 0.5 + 0.22 * Math.sin(q * 2.9 + k) + 0.16 * Math.sin(q * 6.7 + k * 2) + 0.1 * Math.sin(q * 13.1 + k * 3);
  for (const [P, a, b, an, z] of [[A, 0, MURO, 0.12, 1], [A, PUERTA, L, 0.16, 2], [W, 0, S, 0.42, 3], [T, 0, T.L, 0.36, 4]] as [Plano, number, number, number, number][]) { const n = Math.round((b - a) / 0.09);
    d.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { const s = a + ((b - a) * k) / n, t = a + ((b - a) * (k + 1)) / n, h = (q: number) => 0.03 + an * ola(q, z), c = (f: number) => tono(f ? '#666449' : '#4c5136', k * 3 + f, 0.08);
      for (const f of [0, 1]) { const y = (q: number, e: number) => pisa(P, q) + h(q) * [0, 0.62, 1][e]; d.quad(P.en(s, y(s, f), 0.026), P.en(t, y(t, f), 0.026), P.en(t, y(t, f + 1), 0.026), P.en(s, y(s, f + 1), 0.026), c(f), P.n);
        const w = (q: number, e: number) => (0.05 + an * 0.9 * ola(q + 4, z)) * [0, 0.6, 1][e], g = (q: number, e: number): V3 => P.en(q, pisa(P, q, Math.max(0.02, w(q, e))) + 0.014, w(q, e)); d.quad(g(s, f), g(t, f), g(t, f + 1), g(s, f + 1), c(f), [0, 1, 0]); } } }); }
}
