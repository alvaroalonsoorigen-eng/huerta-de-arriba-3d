/** Terrazas, escaleras exteriores y cobertizos abiertos que el motor de casas no hace.
 *  Casa de Sebastianas 4 (3130501): una planta con tejado a cuatro aguas sobre una terraza de muro naranja, con barandilla negra y escalera.
 *  Planta del Catastro, foto del Catastro (2015) y foto aérea. Estimado: cota de la terraza, sitio exacto de la escalera y alturas. */
import { dentro, registrarSuelo, type Datos } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { azar } from '../datos';

type P2 = [number, number];
export const COTA = -3;
const Q: P2[] = [[-153.8, -156], [-148.4, -155.4], [-145.9, -155.2], [-144.7, -167.1], [-152.7, -167.8]];
const U: P2 = [0.9939, 0.1104], N: P2 = [0.1104, -0.9939], S0 = 3.5, S1 = 4.9, HUELLA = 0.25, PASOS = 6;
const local = (x: number, z: number): P2 => { const a = x - Q[0][0], b = z - Q[0][1]; return [a * U[0] + b * U[1], a * N[0] + b * N[1]]; };
const mundo = (s: number, t: number): P2 => [Q[0][0] + U[0] * s + N[0] * t, Q[0][1] + U[1] * s + N[1] * t];
const PIE = -4.62, ALTO = (COTA - PIE) / (PASOS + 1);
const cota = (x: number, z: number) => { const [s, t] = local(x, z); return s > S0 && s < S1 && t < PASOS * HUELLA ? PIE + ALTO * (Math.floor(Math.max(0, t) / HUELLA) + 1) : COTA; };

/** Casa 001902800, elevada sobre zócalo de piedra, con terraza y ocho peldaños (foto del Catastro, 2015). Fondo de la terraza, estimado. */
const PISO = 6.75, FA: P2 = [-70.6, -237.1], FU: P2 = [0.9487, -0.3162], FN: P2 = [0.3162, 0.9487], LF = 9.49, FT = 1.25, E0 = 4.6, E1 = 6.2, EH = 0.28;
const f2 = (s: number, t: number): P2 => [FA[0] + FU[0] * s + FN[0] * t, FA[1] + FU[1] * s + FN[1] * t];
const CASA: P2[] = [[-73.7, -246.1], f2(0, 0), f2(0, FT), f2(E0, FT), f2(E0, FT + 7 * EH), f2(E1, FT + 7 * EH), f2(E1, FT), f2(LF, FT), f2(LF, 0), [-64.7, -249.1]];
const cotaCasa = (x: number, z: number) => { const t = (x - FA[0]) * FN[0] + (z - FA[1]) * FN[1] - FT; return t > 0 ? PISO - 0.155 * (Math.floor(t / EH) + 1) : PISO; };

export function sueloTerraza(d: Datos) {
  const p = Q.flat(); registrarSuelo(d, { x0: -154, x1: -144.5, z0: -168, z1: -155, dentro: (x, z) => dentro(x, z, p), y: cota });
  const c = CASA.flat(); registrarSuelo(d, { x0: -75, x1: -60, z0: -250, z1: -232, dentro: (x, z) => dentro(x, z, c), y: cotaCasa });
}

function util(m: Malla, segs: Segmento[]) {
  const NEGRO = '#22252a';
  /** Prisma entre dos puntos, con grueso g centrado y alturas propias en cada extremo. */
  const barra = (a: P2, b: P2, g: number, a0: number, a1: number, b0: number, b1: number, c: string, mat: number) => m.con(mat, () => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [(-(b[1] - a[1]) / l) * g / 2, ((b[0] - a[0]) / l) * g / 2], v = (p: P2, k: number, y: number): V3 => [p[0] + n[0] * k, y, p[1] + n[1] * k];
    for (const k of [1, -1]) m.quad(v(a, k, a0), v(b, k, b0), v(b, k, b1), v(a, k, a1), c, [n[0] * k, 0, n[1] * k]);
    m.quad(v(a, 1, a1), v(b, 1, b1), v(b, -1, b1), v(a, -1, a1), c, [0, 1, 0]);
    for (const [p, y0, y1, d] of [[a, a0, a1, -1], [b, b0, b1, 1]] as [P2, number, number, number][]) m.quad(v(p, 1, y0), v(p, -1, y0), v(p, -1, y1), v(p, 1, y1), c, [((b[0] - a[0]) / l) * d, 0, ((b[1] - a[1]) / l) * d]);
  });
  const cara = (a: P2, b: P2, y0: number, y1: number, c: string, mat: number, n: V3, tipo = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; m.marco = tipo ? { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l, tipo, L: l } : null; m.con(mat, () => m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, n)); m.marco = null; };
  const reja = (a: P2, b: P2, ya: number, yb: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), en = (s: number): P2 => [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l], y = (s: number) => ya + ((yb - ya) * s) / l;
    for (const h of [0.1, 0.9]) barra(a, b, 0.035, ya + h, ya + h + 0.035, yb + h, yb + h + 0.035, NEGRO, MAT.metal);
    const k = Math.max(1, Math.round(l / 0.13)); for (let i = 1; i < k; i++) { const p = en((l * i) / k - 0.008), q = en((l * i) / k + 0.008), h = y((l * i) / k); barra(p, q, 0.016, h + 0.1, h + 0.92, h + 0.1, h + 0.92, NEGRO, MAT.metal); }
    const w = Math.max(1, Math.round(l / 1.9)); for (let i = 0; i <= w; i++) { const s = Math.min(l - 0.03, Math.max(0.03, (l * i) / w)), p = en(s - 0.025), q = en(s + 0.025), h = y(s); barra(p, q, 0.05, h - 0.02, h + 1.03, h - 0.02, h + 1.03, NEGRO, MAT.metal); }
    segs.push([...a, ...b]);
  };
  return { barra, cara, reja };
}

export function mallaTerraza(m: Malla, segs: Segmento[]) {
  const NAR = '#c9764c', LOSA = '#a8a49a';
  const { barra, cara, reja } = util(m, segs);
  // Losa: tres piezas alrededor del hueco de la escalera, más el triángulo del este.
  const F = PASOS * HUELLA, y = COTA, losa = (p: P2[]) => m.con(MAT.hormigon, () => { for (let k = 1; k + 1 < p.length; k++) m.tri([p[0][0], y, p[0][1]], [p[k][0], y, p[k][1]], [p[k + 1][0], y, p[k + 1][1]], LOSA, [0, 1, 0]); });
  const izq = (t: number): P2 => { const f = t / local(...Q[4])[1]; return [Q[0][0] + (Q[4][0] - Q[0][0]) * f, Q[0][1] + (Q[4][1] - Q[0][1]) * f]; };
  losa([Q[0], mundo(S0, 0), mundo(S0, F), izq(F)]); losa([mundo(S1, 0), Q[1], Q[2], Q[3], mundo(S1, F)]); losa([izq(F), mundo(S0, F), mundo(S1, F), Q[3], Q[4]]);
  // Muro de la terraza, por fuera, y costados de la escalera.
  const fuera: V3 = [-N[0], 0, -N[1]], g0 = -6;
  cara(Q[0], mundo(S0, 0), g0, y, NAR, MAT.enfoscado, fuera); cara(mundo(S1, 0), Q[1], g0, y, NAR, MAT.enfoscado, fuera); cara(Q[1], Q[2], g0, y, NAR, MAT.enfoscado, fuera);
  cara(Q[2], Q[3], g0, y, NAR, MAT.enfoscado, [1, 0, 0.1]); cara(Q[4], Q[0], g0, y, NAR, MAT.enfoscado, [-1, 0, 0.1]); cara(Q[3], Q[4], g0, y, NAR, MAT.enfoscado, [0, 0, -1]);
  cara(mundo(S0, 0), mundo(S0, F), g0, y, NAR, MAT.enfoscado, [U[0], 0, U[1]]); cara(mundo(S1, 0), mundo(S1, F), g0, y, NAR, MAT.enfoscado, [-U[0], 0, -U[1]]);
  for (let k = 0; k <= PASOS; k++) { const t = k * HUELLA, a = mundo(S0, t), b = mundo(S1, t), h = PIE + ALTO * (k + 1); cara(a, b, k ? h - ALTO : g0, h, '#8f8b82', MAT.hormigon, fuera);
    if (k < PASOS) { const c = mundo(S1, t + HUELLA), e = mundo(S0, t + HUELLA); m.con(MAT.hormigon, () => m.quad([a[0], h, a[1]], [b[0], h, b[1]], [c[0], h, c[1]], [e[0], h, e[1]], LOSA, [0, 1, 0])); } }
  const D = 0.1; reja(mundo(0.1, D), mundo(S0 - 0.06, D), y, y); reja(mundo(S1 + 0.06, D), mundo(5.4, D), y, y); reja(mundo(5.4, D), [Q[2][0] - 0.05, Q[2][1] - 0.1], y, y);
  for (const s of [S0 + 0.05, S1 - 0.05]) reja(mundo(s, 0.05), mundo(s, F), PIE + ALTO, y);
  // Pretil bajo del lado oeste.
  { const a: P2 = [Q[0][0] + 0.12, Q[0][1] - 0.1], b: P2 = [Q[4][0] + 0.12, Q[4][1] + 0.1]; barra(a, b, 0.2, y, y + 0.4, y, y + 0.4, NAR, MAT.enfoscado); segs.push([...a, ...b]); }
  // Tejado a cuatro aguas con alero de un metro, canto y bajo de madera.
  const e = 0.95, A = (s: number, t: number): V3 => { const c: P2 = [-149.25, -161.55], w: P2 = [0.9966, 0.0829], n: P2 = [0.0829, -0.9966]; return [c[0] + w[0] * s + n[0] * t, 0, c[1] + w[1] * s + n[1] * t]; }, X = 2.7 + e, T = 4.05 + e, al = COTA + 2.62, cu = al + 1.6;
  const v = (s: number, t: number, h: number): V3 => { const p = A(s, t); return [p[0], h, p[2]]; }, r = [v(-X, -T, al), v(X, -T, al), v(X, T, al), v(-X, T, al)], c0 = v(0, -T + X, cu), c1 = v(0, T - X, cu), TJ = '#a24c39';
  m.con(MAT.teja, () => { m.tri(r[0], r[1], c0, TJ, [0, 1, 0.4]); m.tri(r[2], r[3], c1, TJ, [0, 1, -0.4]); m.quad(r[1], r[2], c1, c0, TJ, [0.4, 1, 0]); m.quad(r[3], r[0], c0, c1, TJ, [-0.4, 1, 0]); });
  const baja = (p: V3): V3 => [p[0], p[1] - 0.2, p[2]];
  r.forEach((a, k) => { const b = r[(k + 1) % 4], q = A(0, 0); m.con(MAT.madera, () => m.quad(baja(a), baja(b), b, a, matiz('#a8763f', azar(k), 0.05), [(a[0] + b[0]) / 2 - q[0], 0, (a[2] + b[2]) / 2 - q[2]])); });
  m.con(MAT.madera, () => m.quad(baja(r[0]), baja(r[1]), baja(r[2]), baja(r[3]), '#8a6238', [0, -1, 0]));
  // Tejas de cumbrera y limatesas.
  for (const [p, q] of [[r[0], c0], [r[1], c0], [r[2], c1], [r[3], c1], [c0, c1]] as [V3, V3][]) { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.4); for (let i = 0; i < n; i++) { const f = (k: number): P2 => [p[0] + (q[0] - p[0]) * k, p[2] + (q[2] - p[2]) * k], h = (k: number) => p[1] + (q[1] - p[1]) * k; barra(f(i / n), f((i + 0.96) / n), 0.17, h(i / n) - 0.05, h(i / n) + 0.09, h((i + 1) / n) - 0.05, h((i + 1) / n) + 0.06, matiz(TJ, azar(i * 7 + p[0]), 0.08) as unknown as string, MAT.barro); } }
}

export function mallaCobertizos(m: Malla, segs: Segmento[], suelo: (x: number, z: number) => number) {
  const { barra, cara, reja } = util(m, segs), HORM = '#a8a49a', ARR: V3 = [0, 1, 0];
  const v = (p: P2, y: number): V3 => [p[0], y, p[1]];
  { // Casa 001902800: zócalo, terraza, barandilla y escalera.
    const P = '#b9a27c', z: P2[] = [[-73.7, -246.1], f2(0, 0), f2(0, FT), f2(E0, FT), f2(E1, FT), f2(LF, FT), f2(LF, 0), [-64.7, -249.1]], cen: P2 = [-67.6, -243.1];
    z.forEach((a, k) => { const b = z[(k + 1) % z.length], g: P2 = [(a[0] + b[0]) / 2 - cen[0], (a[1] + b[1]) / 2 - cen[1]], l = Math.hypot(...g), o: P2 = [(g[0] / l) * 0.04, (g[1] / l) * 0.04]; cara([a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], 4.6, PISO, P, MAT.piedra, [g[0], 0, g[1]], 2); });
    m.con(MAT.baldosa, () => m.quad(v(f2(-0.04, -0.02), PISO), v(f2(LF + 0.04, -0.02), PISO), v(f2(LF + 0.04, FT + 0.05), PISO), v(f2(-0.04, FT + 0.05), PISO), '#a8654c', ARR));
    for (let k = 0; k < 8; k++) { const t = FT + k * EH, h = PISO - 0.155 * k; cara(f2(E0, t), f2(E1, t), k === 7 ? 4.8 : h - 0.155, h, '#a8654c', MAT.barro, [FN[0], 0, FN[1]]); if (k < 7) m.con(MAT.barro, () => m.quad(v(f2(E0, t), h - 0.155), v(f2(E1, t), h - 0.155), v(f2(E1, t + EH), h - 0.155), v(f2(E0, t + EH), h - 0.155), '#a8654c', ARR));
      if (k < 7) for (const [s, q] of [[E0, -1], [E1, 1]]) cara(f2(s, t), f2(s, t + EH), 4.8, h - 0.155, P, MAT.piedra, [FU[0] * q, 0, FU[1] * q], 2); }
    reja(f2(0.05, 0.05), f2(0.05, FT - 0.06), PISO, PISO); reja(f2(0.05, FT - 0.06), f2(E0 - 0.05, FT - 0.06), PISO, PISO); reja(f2(E1 + 0.05, FT - 0.06), f2(LF - 0.05, FT - 0.06), PISO, PISO); reja(f2(LF - 0.05, 0.05), f2(LF - 0.05, FT - 0.06), PISO, PISO);
    for (const s of [E0 + 0.05, E1 - 0.05]) reja(f2(s, FT), f2(s, FT + 7 * EH), PISO - 0.1, PISO - 1.1);
  }
  { // Casa 001800300: escalera exterior pegada a la cara norte, hasta el descansillo del balcón.
    const a: P2 = [-287.4, -189.6], u: P2 = [-0.9749, 0.2228], n: P2 = [-0.2228, -0.9749], w = 0.95, p = (s: number, t: number): P2 => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t], g = suelo(...p(0.2, 0.5)), al = suelo(...p(3.6, 0)) + 2.65, N = 14, ha = 3 / N, hc = (al - g) / (N + 1);
    for (let k = 0; k < N; k++) { const s = 0.1 + k * ha, h = g + hc * (k + 1); barra(p(s, 0.02 + w / 2), p(s + ha + 0.02, 0.02 + w / 2), w, h - 0.22, h, h - 0.22, h, HORM, MAT.hormigon); }
    barra(p(3.1, 0.02 + w / 2), p(4.6, 0.02 + w / 2), w, al - 0.2, al, al - 0.2, al, HORM, MAT.hormigon);
    barra(p(0.1, 0.02 + w / 2), p(0.1 + ha, 0.02 + w / 2), w, g - 0.5, g + hc, g - 0.5, g + hc, HORM, MAT.hormigon);
    reja(p(0.15, w - 0.05), p(3.1, w - 0.05), g + hc, al); reja(p(3.1, w - 0.05), p(4.57, w - 0.05), al, al); reja(p(4.57, w - 0.05), p(4.57, 0.05), al, al);
  }
  /** Faldón con grueso, visto por arriba y por abajo. */
  const faldon = (q: V3[], c: string, bajo: string, mat: number) => { const b = q.map((r): V3 => [r[0], r[1] - 0.12, r[2]]), cx = q.reduce((s, r) => s + r[0] / 4, 0), cz = q.reduce((s, r) => s + r[2] / 4, 0);
    m.con(mat, () => m.quad(q[0], q[1], q[2], q[3], c, ARR)); m.con(MAT.madera, () => { m.quad(b[0], b[1], b[2], b[3], bajo, [0, -1, 0]); q.forEach((r, k) => { const e = (k + 1) % 4; m.quad(b[k], b[e], q[e], r, bajo, [(r[0] + q[e][0]) / 2 - cx, 0, (r[2] + q[e][2]) / 2 - cz]); }); }); };
  const pilar = (p: P2, y1: number, g: number, c: string) => { barra([p[0] - g / 2, p[1]], [p[0] + g / 2, p[1]], g, suelo(...p) - 0.4, y1, suelo(...p) - 0.4, y1, c, MAT.hormigon); segs.push([p[0] - g / 2, p[1], p[0] + g / 2, p[1]], [p[0], p[1] - g / 2, p[0], p[1] + g / 2]); };
  { // Cobertizo 001902500: abierto al sur y al este, con pilares y cerrado al oeste. Contorno de la foto aérea; alturas y número de pilares, estimados.
    const A: P2 = [0.6, -209.8], B: P2 = [8.2, -209.8], C: P2 = [12.6, -228.2], D: P2 = [5, -230.8], md = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], F = md(A, B), G = md(D, C), h = (p: P2, k: number) => suelo(...p) + k;
    const cf = Math.max(h(A, 0), h(B, 0)), cd = Math.max(h(C, 0), h(D, 0));
    faldon([v(A, cf + 2.3), v(F, cf + 3.05), v(G, cd + 3.05), v(D, cd + 2.3)], '#8b8e8c', '#5c4a3a', MAT.enfoscado); faldon([v(F, cf + 3.05), v(B, cf + 2.3), v(C, cd + 2.3), v(G, cd + 3.05)], '#94827a', '#5c4a3a', MAT.enfoscado);
    const w: P2 = [0.9, -210.2], x: P2 = [5.1, -230.4]; barra(w, x, 0.25, h(w, -0.6), cf + 2.22, h(x, -0.6), cd + 2.22, '#a3917c', MAT.enfoscado); segs.push([...w, ...x]);
    pilar([4.3, -210.2], cf + 2.9, 0.4, HORM); for (let k = 0; k < 5; k++) { const f = 0.02 + (k * 0.96) / 4; pilar([B[0] - 0.4 + (C[0] - B[0]) * f, B[1] + (C[1] - B[1]) * f], cf + (cd - cf) * f + 2.2, k ? 0.28 : 0.45, HORM); }
  }
  { // Soportal de 09176A00200387 (plano del Catastro de 2021). Pilares: número y sitio estimados.
    const a: P2 = [93.7, -244.8], b: P2 = [104.8, -262], c: P2 = [107, -260.6], e: P2 = [95.5, -243.1], y0 = Math.max(suelo(...a), suelo(...e)), y1 = Math.max(suelo(...b), suelo(...c));
    faldon([v(a, y0 + 2.62), v(b, y1 + 2.62), v(c, y1 + 2.2), v(e, y0 + 2.2)], '#b57a5e', '#6a4c34', MAT.teja);
    for (let k = 0; k < 5; k++) { const f = 0.01 + (k * 0.98) / 4; pilar([e[0] - 0.15 + (c[0] - e[0]) * f, e[1] - 0.1 + (c[1] - e[1]) * f], y0 + (y1 - y0) * f + 2.12, 0.22, '#c4b49c'); }
  }
}
