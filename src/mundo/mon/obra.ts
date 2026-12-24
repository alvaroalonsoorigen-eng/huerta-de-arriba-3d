/** Piezas de obra que comparten las ermitas, el Ayuntamiento y las fuentes: tejas de alero, cornisas de ladrillo, roscas, clavos, puertas de tablones, faroles y remates.
 *  `m` es la malla que siempre se ve y `d` la de detalle, que se carga al acercarse. */
import { MAT, type Malla, type V3 } from '../malla';
import { teja } from '../carpinteria';
import { al, arco, cuadro, esfera, LABRADA, type P2, Plano, SILLAR, SILLAR_LISO, SILLAREJO, TABLON, tono, torno, tubo, vano, voluta } from './taller';

export const HIERRO = '#26272a', ARRIBA: V3 = [0, 1, 0];
export function obra(m: Malla, d: Malla) {
  const paño = (P: Plano, tipo: number, borde: P2[], huecos: P2[][], c: string, fondo: number | number[] = 0, v = 0, M = m) => P.con(M, tipo, () => P.pano(M, borde, huecos, v, c, fondo));
  /** Paño de un material común del pueblo (2 mampostería, 3 enfoscado, 4 ladrillo). */
  const comun = (P: Plano, tipo: number, borde: P2[], huecos: P2[][], c: string, fondo: number | number[] = 0, v = 0, off = 0) => { m.marco = { ox: P.a[0] - P.u[0] * off, oz: P.a[1] - P.u[2] * off, ux: P.u[0], uz: P.u[2], tipo, L: P.L, g: P.cota }; P.pano(m, borde, huecos, v, c, fondo); m.marco = null; };
  /** Fila de tejas de alero con la boca a la vista. `h` puede cambiar a lo largo del muro (hastiales y faldones). */
  const tejas = (P: Plano, s0: number, s1: number, h: number | ((s: number) => number), v: number, pend = 0.27, cs: string[] = ['#b4906f'], r0 = 0.092, largo = 0.5) => d.con(MAT.barro, () => { const n = Math.max(1, Math.round((s1 - s0) / (r0 * 2.28))), p = (s1 - s0) / n, H = typeof h === 'number' ? () => h : h; for (let k = 0; k < n; k++) { const s = s0 + (k + 0.5) * p, r = al(k * 3.1 + s0 + P.a[0]), e = 0.03 * (r - 0.5); teja(d, P.en(s + e * 0.4, H(s) + 0.02, v + e), P.en(s, H(s) + 0.02 + pend * largo, v - largo), r0, tono(cs[Math.floor(al(k * 5.7 + s0) * cs.length)], r, 0.24), 5); } });
  /** Rosca de arco pieza a pieza: ladrillo de canto o dovelas de piedra. a0 y a1 en radianes. */
  const rosca = (P: Plano, s: number, h: number, r: number, g: number, v: number, n: number, cs: string[], o: { M?: Malla; tipo?: number; base?: number; junta?: number; a0?: number; a1?: number; bisel?: number } = {}) => { const M = o.M ?? m, a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI, j = (o.junta ?? 0.012) / (r + g / 2), b = o.base ?? 0, w = o.bisel ?? 0; P.con(M, o.tipo ?? LABRADA, () => { for (let k = 0; k < n; k++) { const A = a0 + ((a1 - a0) * k) / n + j / 2, B = a0 + ((a1 - a0) * (k + 1)) / n - j / 2; P.moldura(M, arco(s, h, r, B, A, n > 14 ? 1 : 3), w ? [[b, 0], [v - w, 0], [v, w], [v, g - w], [v - w, g], [b, g]] : [[b, 0], [v, 0], [v, g], [b, g]], tono(cs[k % cs.length], al(k * 1.7 + s + h), 0.14), { tapas: !!w }); } }); };
  /** Clavo de roseta de cuatro hojas. */
  const clavo = (P: Plano, s: number, h: number, v: number, k = 1, c = HIERRO) => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.785, q = (f: number, R: number, z: number) => P.en(s + Math.cos(a + f) * R * k, h + Math.sin(a + f) * R * k, v + z); d.tri(q(-0.62, 0.024, 0.001), q(0, 0.036, 0.003), q(0, 0.004, 0.016), c, P.dir(Math.cos(a - 0.4), Math.sin(a - 0.4), 2)); d.tri(q(0.62, 0.024, 0.001), q(0, 0.036, 0.003), q(0, 0.004, 0.016), c, P.dir(Math.cos(a + 0.4), Math.sin(a + 0.4), 2)); } };
  /** Hoja de tablones verticales con cabeza en arco: `top` da la altura de la cabeza en cada punto. */
  const hojaTablas = (P: Plano, a: number, b: number, h0: number, top: (s: number) => number, v: number, n: number, cs: string[]) => {
    P.con(m, TABLON, () => { const N = 8; for (let k = 0; k < N; k++) { const s0 = a - 0.015 + ((b - a + 0.03) * k) / N, s1 = a - 0.015 + ((b - a + 0.03) * (k + 1)) / N; m.quad(P.en(s0, h0, v - 0.014), P.en(s1, h0, v - 0.014), P.en(s1, top(s1), v - 0.014), P.en(s0, top(s0), v - 0.014), '#2c221a', P.n); } });
    P.con(m, TABLON, () => { for (let k = 0; k < n; k++) { const s0 = a + ((b - a) * k) / n + 0.004, s1 = a + ((b - a) * (k + 1)) / n - 0.004, c = tono(cs[k % cs.length], al(k * 3.7 + a), 0.16), z = v + 0.004 * al(k * 9 + a); m.quad(P.en(s0, h0, z), P.en(s1, h0, z), P.en(s1, top(s1) - 0.004, z), P.en(s0, top(s0) - 0.004, z), c, P.n); for (const s of [s0, s1]) d.quad(P.en(s, h0, z), P.en(s, h0, v - 0.014), P.en(s, top(s), v - 0.014), P.en(s, top(s), z), c, P.dir(s === s0 ? -1 : 1, 0, 0)); } });
  };
  /** Farol de cuatro caras con cristal opalino, tejadillo y chimenea. `c` es el centro de la base. */
  const farol = (c: V3, u: V3, n: V3, k = 1) => {
    const p = (a: number, y: number, b: number): V3 => [c[0] + (u[0] * a + n[0] * b) * k, c[1] + y * k, c[2] + (u[2] * a + n[2] * b) * k], g = 0.105, G = 0.2, H = 0.46, esq: P2[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    d.con(MAT.metal, () => { torno(d, c, [[0.02 * k, -0.1 * k], [0.035 * k, -0.07 * k], [0.03 * k, -0.04 * k], [0.09 * k, -0.02 * k], [0.12 * k, 0]], 10, HIERRO);
      esq.forEach(([a, b], i) => { const [e, f] = esq[(i + 1) % 4]; tubo(d, [p(a * g, 0, b * g), p(a * G, H, b * G)], 0.013 * k, HIERRO, 4); tubo(d, [p(a * G, H, b * G), p(e * G, H, f * G)], 0.016 * k, HIERRO, 4); tubo(d, [p(a * g, 0.01, b * g), p(e * g, 0.01, f * g)], 0.014 * k, HIERRO, 4); });
      esfera(d, p(0, H + 0.32, 0), 0.028 * k, HIERRO, 8); });
    m.con(MAT.metal, () => esq.forEach(([a, b], i) => { const [e, f] = esq[(i + 1) % 4], N: V3 = [(u[0] * (a + e) + n[0] * (b + f)) / 2, 0, (u[2] * (a + e) + n[2] * (b + f)) / 2], M1 = G + 0.03, M2 = 0.085; m.quad(p(a * M1, H, b * M1), p(e * M1, H, f * M1), p(e * M2, H + 0.17, f * M2), p(a * M2, H + 0.17, b * M2), HIERRO, [N[0], 0.8, N[2]]); m.quad(p(a * 0.06, H + 0.17, b * 0.06), p(e * 0.06, H + 0.17, f * 0.06), p(e * 0.06, H + 0.24, f * 0.06), p(a * 0.06, H + 0.24, b * 0.06), HIERRO, N); m.quad(p(a * 0.1, H + 0.24, b * 0.1), p(e * 0.1, H + 0.24, f * 0.1), p(0, H + 0.3, 0), p(0, H + 0.3, 0), HIERRO, [N[0], 1, N[2]]); }));
    m.con(MAT.plastico, () => esq.forEach(([a, b], i) => { const [e, f] = esq[(i + 1) % 4]; m.quad(p(a * g * 0.96, 0.01, b * g * 0.96), p(e * g * 0.96, 0.01, f * g * 0.96), p(e * G * 0.96, H, f * G * 0.96), p(a * G * 0.96, H, b * G * 0.96), '#e4e1d6', [u[0] * (a + e) + n[0] * (b + f), 0, u[2] * (a + e) + n[2] * (b + f)]); }));
  };
  /** Farol de pared sobre palomilla curva con volutas. */
  const farolPared = (P: Plano, s: number, h: number, k = 1) => {
    const e = (v: number, y: number): V3 => P.en(s, h + y * k, v * k), curva = (a: P2, b: P2, q: P2, n: number) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return e(a[0] * (1 - f) ** 2 + 2 * q[0] * f * (1 - f) + b[0] * f * f, a[1] * (1 - f) ** 2 + 2 * q[1] * f * (1 - f) + b[1] * f * f); });
    d.con(MAT.metal, () => { P.caja(d, s - 0.035, s + 0.035, h - 0.1 * k, h + 0.46 * k, 0, 0.025, HIERRO, 0.006); tubo(d, curva([0.02, 0.4], [0.62, 0.5], [0.36, 0.33], 8), 0.015, HIERRO); tubo(d, curva([0.02, -0.06], [0.6, 0.46], [0.2, 0.32], 10), 0.013, HIERRO);
      for (const [v, y, r, a, g] of [[0.11, 0.24, 0.085, 0.4, 1], [0.24, 0.32, 0.055, 2.4, -1], [0.35, 0.385, 0.036, 0.4, 1]]) tubo(d, voluta(v, y, 0.008, r, a, 1.35 * g, 14).map(([p, q]) => e(p, q)), 0.008, HIERRO, 5); tubo(d, [e(0.62, 0.49), e(0.62, 0.62)], 0.02, HIERRO); });
    farol(e(0.62, 0.71), P.u, P.n, k);
  };
  /** Reja de barrotes redondos con travesaños. */
  const reja = (P: Plano, s0: number, s1: number, h0: number, h1: number, v: number, paso = 0.12, tr: number[] = [], c = HIERRO, r = 0.009) => { m.con(MAT.metal, () => { const n = Math.max(1, Math.round((s1 - s0) / paso)); for (let k = 0; k <= n; k++) { const s = s0 + ((s1 - s0) * k) / n; tubo(m, [P.en(s, h0, v), P.en(s, h1, v)], r, c, 4); } for (const h of [h0 + 0.02, h1 - 0.02, ...tr]) P.caja(m, s0 - 0.01, s1 + 0.01, h - 0.012, h + 0.012, v - 0.012, v + 0.012, c); }); };
  /** Cruz de forja sencilla o trebolada. */
  const cruz = (c: V3, u: V3, alto: number, ancho: number, trebol = false, r = 0.018) => m.con(MAT.metal, () => { const p = (a: number, y: number): V3 => [c[0] + u[0] * a, c[1] + y, c[2] + u[2] * a], w = ancho / 2, hy = alto - w; tubo(m, [p(0, 0), p(0, alto)], r, HIERRO, 5); tubo(m, [p(-w, hy), p(w, hy)], r, HIERRO, 5); if (trebol) for (const [a, y] of [[-w, hy], [w, hy], [0, alto]]) { esfera(d, p(a, y), r * 1.9, HIERRO, 7); for (const q of [-1, 1]) esfera(d, a ? p(a - Math.sign(a) * r * 2, y + q * r * 2.6) : p(q * r * 2.6, y - r * 2), r * 1.6, HIERRO, 6); } });
  /** Faldón de tejas viejas, una a una: `en(s, q)` da el punto a `s` metros a lo largo del alero y `q` subiendo por el faldón. */
  const faldon = (en: (s: number, q: number) => V3, s0: number, s1: number, L: number, cs: string[], paso = 0.21, fila = 0.42) => d.con(MAT.barro, () => { const n = Math.round((s1 - s0) / paso), F = Math.max(1, Math.round(L / fila)), g = L / F; for (let k = 0; k < n; k++) for (let i = 0; i < F; i++) { const r = al(k * 13.7 + i * 5.3 + s0), s = s0 + ((k + 0.5) * (s1 - s0)) / n + 0.02 * (r - 0.5), a = en(s, i * g - 0.03 - (i ? 0.03 * r : 0)), b = en(s + 0.015 * (al(k + i * 9) - 0.5), (i + 1) * g + 0.02); a[1] += 0.045; b[1] += 0.018; teja(d, a, b, paso * 0.43, tono(cs[Math.floor(al(k * 3.1 + i * 7.7) * cs.length)], r, 0.22), 4, i === 0); } });
  return { faldon, paño, comun, tejas, rosca, clavo, hojaTablas, farol, farolPared, reja, cruz };
}
export type Obra = ReturnType<typeof obra>;
export { al, arco, cuadro, esfera, LABRADA, type P2, Plano, SILLAR, SILLAR_LISO, SILLAREJO, TABLON, tono, torno, tubo, vano, voluta };
