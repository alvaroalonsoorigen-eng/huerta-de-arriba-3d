/** Porches abiertos, vuelos y soportales que el motor de casas no hace (macizos rectos hasta el suelo).
 *  Contornos: partes del Catastro (INSPIRE). Forma: foto del Catastro. Lo que la foto no deja medir va marcado como estimado. */
import { ShapeUtils, Vector2 } from 'three';
import { MAT, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';

type P2 = [number, number];
const ARR: V3 = [0, 1, 0], ABA: V3 = [0, -1, 0], PD = 0.32;

/** Las mismas piezas que en terrazas.ts, que no las exporta. */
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

export function mallaPorches(m: Malla, segs: Segmento[], suelo: (x: number, z: number) => number) {
  const { barra, cara, reja } = util(m, segs);
  const v = (p: P2, y: number): V3 => [p[0], y, p[1]], opuesta = (n: V3): V3 => [-n[0], -n[1], -n[2]];
  /** Polígono plano horizontal. */
  const placa = (r: P2[], y: number, c: string, mat: number, n: V3 = ARR) => m.con(mat, () => { for (const [a, b, d] of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) m.tri(v(r[a], y), v(r[b], y), v(r[d], y), c, n); });
  /** Faldón de teja con grueso, visto por arriba, por abajo y de canto. */
  const faldon = (q: V3[], bajo: string, c = '#cfa384', g = 0.13) => {
    const b = q.map((r): V3 => [r[0], r[1] - g, r[2]]), cx = q.reduce((s, r) => s + r[0] / 4, 0), cz = q.reduce((s, r) => s + r[2] / 4, 0);
    m.con(MAT.teja, () => m.quad(q[0], q[1], q[2], q[3], c, ARR));
    m.con(MAT.madera, () => { m.quad(b[0], b[1], b[2], b[3], bajo, ABA); q.forEach((r, k) => { const e = (k + 1) % 4; m.quad(b[k], b[e], q[e], r, bajo, [(r[0] + q[e][0]) / 2 - cx, 0, (r[2] + q[e][2]) / 2 - cz]); }); });
  };
  const pilar = (p: P2, y0: number, y1: number, g: number, c: string, mat: number, choca = true) => {
    barra([p[0] - g / 2, p[1]], [p[0] + g / 2, p[1]], g, y0, y1, y0, y1, c, mat);
    if (choca) segs.push([p[0] - g / 2, p[1], p[0] + g / 2, p[1]], [p[0], p[1] - g / 2, p[0], p[1] + g / 2]);
  };
  const pie = (r: P2[]) => Math.min(...r.map((p) => suelo(...p))) - 0.5;
  /** Solera con sus cantos, a ras del punto más alto del suelo. */
  const solera = (r: P2[], y: number, c: string) => {
    placa(r, y, c, MAT.hormigon); const g0 = pie(r), cx = r.reduce((s, p) => s + p[0] / r.length, 0), cz = r.reduce((s, p) => s + p[1] / r.length, 0);
    r.forEach((a, k) => { const b = r[(k + 1) % r.length]; cara(a, b, g0, y, c, MAT.enfoscado, [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz]); });
  };

  { // Casa nueva 09176A00200005: el faldón este del ala baja sigue sobre un porche de madera. Visto: pilares, viga y cercha. Estimado: sitio del segundo pilar.
    const A: P2 = [-164.9, -173.4], e: P2 = [0.9363, 0.3511], f: P2 = [-0.3418, 0.9398], S1 = 2.55, T1 = 7.02, ALE = -0.9, MAD = '#8a5a34', p = (s: number, t: number): P2 => [A[0] + e[0] * s + f[0] * t, A[1] + e[1] * s + f[1] * t];
    const y = (s: number) => ALE + 0.1 - PD * s, vg = y(S1) - 0.16, r = [p(0, 0), p(S1 + 0.1, 0), p(S1 + 0.1, T1 + 0.05), p(0, T1 + 0.05)], ys = Math.max(...r.slice(0, 2).map((q) => suelo(...q))) + 0.1;
    solera(r, ys, '#c9c1b2');
    faldon([v(p(-0.05, 0.02), y(-0.05)), v(p(S1 + 0.4, 0.02), y(S1 + 0.4)), v(p(S1 + 0.4, T1 + 0.45), y(S1 + 0.4)), v(p(-0.05, T1 + 0.45), y(-0.05))], '#7a4f30');
    barra(p(S1 - 0.08, 0), p(S1 - 0.08, T1), 0.18, vg - 0.24, vg, vg - 0.24, vg, MAD, MAT.madera);
    barra(p(-6.1, T1 + 0.08), p(S1, T1 + 0.08), 0.16, vg - 0.24, vg, vg - 0.24, vg, MAD, MAT.madera);
    for (let k = 0; k < 9; k++) { const t = 0.4 + k * 0.82; barra(p(S1 - 0.5, t), p(S1 + 0.36, t), 0.09, y(S1 - 0.5) - 0.27, y(S1 - 0.5) - 0.13, y(S1 + 0.36) - 0.27, y(S1 + 0.36) - 0.13, MAD, MAT.madera); }
    const cu = ALE + 0.86, C = -3.05, t = T1 + 0.08; barra(p(C - 0.08, t), p(C + 0.08, t), 0.12, vg, cu, vg, cu, MAD, MAT.madera);
    for (const k of [-1, 1]) barra(p(C, t), p(C + 1.25 * k, t), 0.1, vg, vg + 0.15, cu - PD * 1.25 - 0.12, cu - PD * 1.25 + 0.03, MAD, MAT.madera);
    for (const [q, base] of [[p(S1 - 0.1, T1 - 0.1), 0.55], [p(S1 - 0.1, 3.1), 0]] as [P2, number][]) { if (base) pilar(q, suelo(...q) - 0.4, ys + base, 0.34, '#e9e6de', MAT.enfoscado, false); pilar(q, ys, vg - 0.24, 0.2, MAD, MAT.madera); }
  }
  { // Casa nueva 09176A00701647: el faldón noroeste cubre el porche de la esquina, con un pilar oscuro. Contorno del Catastro; grueso de vigas, estimado.
    const a: P2 = [-246.5, -185.2], b: P2 = [-248.6, -183.7], c: P2 = [-250.8, -187.1], q: P2 = [-248.8, -188.4], K: P2 = [-0.5714, -0.8207], R: P2 = [0.8308, -0.5566], G = '#3b3b3d', ALE = -8.3, SE = 3.97;
    const en = (k: number, r: number): P2 => [a[0] + K[0] * (k - 4.1) + R[0] * r, a[1] + K[1] * (k - 4.1) + R[1] * r], y = (k: number) => ALE + 0.1 + PD * (SE - Math.abs(k - SE));
    const r = [a, b, c, q], ys = Math.max(...r.map((s) => suelo(...s))) + 0.08; solera(r, ys, '#bdbab2');
    faldon([v(en(SE, -2.55), y(SE)), v(en(SE, 0.45), y(SE)), v(en(8.4, 0.45), y(8.4)), v(en(8.4, -2.55), y(8.4))], '#d9d5ca');
    barra(en(4.1, -0.09), en(8.0, -0.09), 0.18, y(4.1) - 0.36, y(4.1) - 0.13, y(8) - 0.36, y(8) - 0.13, G, MAT.metal);
    barra(en(7.95, -2.4), en(7.95, 0), 0.16, y(7.95) - 0.36, y(7.95) - 0.13, y(7.95) - 0.36, y(7.95) - 0.13, G, MAT.metal);
    pilar(en(7.9, -0.12), ys, y(7.9) - 0.34, 0.24, G, MAT.metal);
  }
  { // Casa 001902200: la planta alta vuela sobre una terraza corrida al noroeste y al suroeste. Medido en la foto con la barandilla (1 m); los vuelos, por el tejado de la foto aérea.
    const O: P2 = [-212.5, -207], u: P2 = [-0.6931, 0.7208], n: P2 = [-0.7208, -0.6931], L = 10.4, F = -7.57, D = 1.1, E = L + 1, X = 6.2, YT = -3.9, YB = YT + 2.25, ALE = 0.05, SE = 3.785;
    const p = (s: number, t: number): P2 => [O[0] + u[0] * s + n[0] * t, O[1] + u[1] * s + n[1] * t], N: V3 = [n[0], 0, n[1]], U: V3 = [u[0], 0, u[1]], y = (t: number) => ALE + 0.14 + PD * (SE - Math.abs(t + SE));
    const PI = '#9a8672', HO = '#8f887c', PE = '#d9d5c9', g = (s: number, t: number) => suelo(...p(s, t));
    for (const [t0, t1] of [[-SE, D + 0.5], [-SE, F - 0.5]]) faldon([v(p(-0.5, t0), y(t0)), v(p(E + 0.5, t0), y(t0)), v(p(E + 0.5, t1), y(t1)), v(p(-0.5, t1), y(t1))], '#7d7468', '#b08a74', 0.15);
    // Losa de la terraza y muro volado, con su bajo.
    for (const [r, k] of [[[p(0, 0), p(E, 0), p(E, D), p(0, D)], 0], [[p(L, F), p(E, F), p(E, 0), p(L, 0)], 1]] as [P2[], number][]) { placa(r, YT, '#a39c90', MAT.hormigon); placa(r, YT - 0.22, HO, MAT.hormigon, ABA); placa(r, YB + k * 0.002, '#8d8272', MAT.enfoscado, ABA); }
    cara(p(0, D), p(E, D), YT - 0.22, YT, HO, MAT.hormigon, N); cara(p(E, D), p(E, F), YT - 0.22, YT, HO, MAT.hormigon, U); cara(p(0, 0), p(0, D), YT - 0.22, YT, HO, MAT.hormigon, opuesta(U)); cara(p(L, F), p(E, F), YT - 0.22, YT, HO, MAT.hormigon, opuesta(N));
    cara(p(0, D), p(E, D), YB, y(D) - 0.14, PI, MAT.piedra, N, 2); cara(p(0, 0), p(0, D), YB, y(D) - 0.14, PI, MAT.piedra, opuesta(U), 2); cara(p(L, F), p(E, F), YB, y(F) - 0.14, PI, MAT.piedra, opuesta(N), 2);
    const h1 = y(D) - 0.14; cara(p(E, D), p(E, F), YB, h1, PI, MAT.piedra, U, 2);
    { const a = p(E, D), b = p(E, F), l = Math.hypot(b[0] - a[0], b[1] - a[1]); m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l, tipo: 2, L: l }; m.con(MAT.piedra, () => { m.tri(v(a, h1), v(b, h1), v(p(E, -SE), y(-SE) - 0.14), PI, U); m.tri(v(b, h1), v(b, y(F) - 0.14), v(p(E, -SE), y(-SE) - 0.14), PI, U); }); m.marco = null; }
    // Dos ventanas con la persiana echada en el hastial.
    for (const f of [0.28, 0.66]) { const t = D - (D - F) * f, a = p(E + 0.03, t + 0.47), b = p(E + 0.03, t - 0.47); cara(a, b, YB + 0.45, YB + 1.45, PE, MAT.persiana, U); barra(p(E + 0.05, t + 0.55), p(E + 0.05, t - 0.55), 0.1, YB + 0.37, YB + 0.45, YB + 0.37, YB + 0.45, HO, MAT.hormigon); }
    // Basamento de piedra bajo la esquina, con la cochera; a la izquierda la terraza queda sobre pilares.
    const g0 = Math.min(g(X, D), g(E, D), g(E, F)) - 0.6; cara(p(X, D), p(E, D), g0, YT - 0.22, PI, MAT.piedra, N, 2); cara(p(X, 0), p(X, D), g0, YT - 0.22, PI, MAT.piedra, opuesta(U), 2); cara(p(E, D), p(E, F), g0, YT - 0.22, PI, MAT.piedra, U, 2); cara(p(L, F), p(E, F), g0, YT - 0.22, PI, MAT.piedra, opuesta(N), 2);
    { const s = E - 1.85, c = g(s, D + 0.2) + 0.03, hp = Math.min(c + 2.1, YT - 0.3); cara(p(s - 1.05, D + 0.03), p(s + 1.05, D + 0.03), c - 0.3, hp, '#dedcd4', MAT.madera, N); barra(p(s - 0.02, D + 0.05), p(s + 0.02, D + 0.05), 0.03, c, hp, c, hp, '#8d8b84', MAT.metal); }
    segs.push([...p(X, 0), ...p(X, D)], [...p(X, D), ...p(E, D)], [...p(E, D), ...p(E, F)], [...p(E, F), ...p(L, F)]);
    for (const s of [0.2, 4.9, E - 0.2]) { pilar(p(s, D - 0.2), YT, YB, 0.34, HO, MAT.hormigon, false); if (s < X) pilar(p(s, D - 0.2), g(s, D) - 0.5, YT - 0.22, 0.34, HO, MAT.hormigon); }
    reja(p(0.06, 0.05), p(0.06, D - 0.08), YT, YT); for (const [a, b] of [[0.4, 4.7], [5.1, E - 0.4]]) reja(p(a, D - 0.08), p(b, D - 0.08), YT, YT);
    reja(p(E - 0.08, D - 0.4), p(E - 0.08, F + 0.06), YT, YT); reja(p(E - 0.08, F + 0.06), p(L + 0.05, F + 0.06), YT, YT);
  }
  { // Casa 09176A00305007: terraza en esquina sobre semisótano de ladrillo, soportal con postes al suroeste y mirador acristalado. Contornos del Catastro; número de postes, estimado.
    const Y = 4.72, LA = '#a5654a', PI = '#a88a70', MA = '#4a3529', r: P2[] = [[98.1, -150.3], [102.5, -143.6], [104.4, -140.5], [114.7, -147.2], [110.8, -153.3], [108.2, -151.5], [110.1, -148.5], [103.4, -144.2], [99, -150.8]], cen: P2 = [106.5, -149];
    placa(r, Y, '#b9907a', MAT.baldosa); placa(r, Y - 0.3, '#8f8375', MAT.hormigon, ABA);
    const fuera = (a: P2, b: P2): V3 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q: V3 = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l]; return ((a[0] + b[0]) / 2 - cen[0]) * q[0] + ((a[1] + b[1]) / 2 - cen[1]) * q[2] < 0 ? opuesta(q) : q; };
    for (let k = 0; k < 5; k++) { const a = r[k], b = r[k + 1], q = fuera(a, b), g0 = pie([a, b]), d = (p: P2, s: number): P2 => [p[0] + q[0] * s, p[1] + q[2] * s]; cara(d(a, 0.04), d(b, 0.04), Y - 0.3, Y, PI, MAT.piedra, q);
      if (k > 0 && k < 4) cara(a, b, g0, Y - 0.3, LA, MAT.piedra, q, 8);
      if (k < 4) reja(d(a, -0.06), d(b, -0.06), Y, Y); segs.push([...a, ...b]); }
    // Soportal: paño de ladrillo al fondo y postes en el borde.
    { const a: P2 = [97.9, -152.5], b: P2 = [103.4, -144.2], q = fuera(a, b), d = (p: P2): P2 => [p[0] + q[0] * 0.03, p[1] + q[2] * 0.03]; cara(d(a), d(b), pie([a, b]), Y - 0.3, LA, MAT.piedra, q, 8);
      const o = r[0], f = r[1]; for (let k = 0; k < 5; k++) { const t = 0.03 + k * 0.23, c: P2 = [o[0] + (f[0] - o[0]) * t + 0.12, o[1] + (f[1] - o[1]) * t - 0.08], h = suelo(...c); if (Y - 0.3 - h > 0.5) pilar(c, h - 0.3, Y - 0.3, 0.14, MA, MAT.madera); } }
    // Mirador de carpintería oscura, con balcón encima.
    { const a: P2 = [97.9, -152.5], b: P2 = [97, -152], c: P2 = [98.1, -150.3], e: P2 = [99, -150.8], q = [a, b, c, e], H = Y + 2.55, vid = '#5f6a6c';
      placa(q, Y, '#b9907a', MAT.baldosa); placa(q, Y - 0.3, '#8f8375', MAT.hormigon, ABA); placa(q, H + 0.16, '#a88a70', MAT.hormigon); placa(q, H, MA, MAT.madera, ABA);
      for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) { const s = q[i], t = q[j], w = fuera(s, t), k = Math.max(1, Math.round(Math.hypot(t[0] - s[0], t[1] - s[1]) / 0.7)); cara(s, t, Y - 0.3, Y, PI, MAT.piedra, w); cara(s, t, Y, H, vid, MAT.vidrio, w); cara(s, t, H, H + 0.16, MA, MAT.madera, w);
        for (const h of [Y, Y + 1.0, Y + 2.0, H - 0.08]) barra(s, t, 0.07, h, h + 0.07, h, h + 0.07, MA, MAT.madera); for (let l = 0; l <= k; l++) pilar([s[0] + ((t[0] - s[0]) * l) / k, s[1] + ((t[1] - s[1]) * l) / k], Y, H, 0.08, MA, MAT.madera, false);
        reja(s, t, H + 0.16, H + 0.16); cara(s, t, pie(q), Y - 0.3, LA, MAT.piedra, w, 8); } }
  }
}
