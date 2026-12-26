/** Segunda tanda de fachadas de calle Mayor y calle Real, leídas en Street View (marzo de 2025): Mayor 18, 25 y 65, Real 17 y 19, y el remate de la tapia de la huerta.
 *  Medidas: u desde la esquina izquierda vista desde la calle, h desde la acera. Las alturas de la foto se han llevado al alero medido por el láser. */
import { azar } from '../datos';
import type { Color } from 'three';
import { antena } from './carpinteria';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';
import { arbusto, hojas, prisma } from './piezas';
import type { Hueco } from './carpinteria';

type P2 = [number, number];
type Obra = { g: (s: number) => number; ale: number; vuelo: number; segs: [number, number, number, number][]; cortes?: Hueco[] };
type Caja = { a: number; b: number; y0: number; y1: number };
const ARRIBA: V3 = [0, 1, 0];
const es = (P: Pared, a: P2, b: P2) => { const f = P.en(P.L, 0, 0), q = (x: number, z: number, c: P2) => Math.hypot(x - c[0], z - c[1]) < 0.25; return (q(P.x, P.z, a) && q(f[0], f[2], b)) || (q(P.x, P.z, b) && q(f[0], f[2], a)); };
/** Mezcla de dos tonos: 0 el primero, 1 el segundo. */
const mezcla = (a: string, b: string, t: number) => '#' + matiz(a, 0.5, 0).lerp(matiz(b, 0.5, 0), Math.max(0, Math.min(1, t))).getHexString();
const tono = (c: string, t: number, f = 0.1) => '#' + matiz(c, t, f).getHexString();

/** La misma pared contada desde la esquina izquierda de la calle. */
class Cara {
  constructor(public P: Pared, public o: Obra) {}
  s(u: number) { return this.P.L - u; }
  g(u: number) { return this.o.g(this.s(u)); }
  en(u: number, y: number, v: number) { return this.P.en(this.s(u), y, v); }
  caja(m: Malla, a: number, b: number, y0: number, y1: number, v0: number, v1: number, c: string) { this.P.caja(m, this.s(b), this.s(a), y0, y1, v0, v1, c); }
  plano(m: Malla, a: number, b: number, y0: number, y1: number, v: number, c: string) { this.P.plano(m, this.s(b), this.s(a), y0, y1, v, c); }
  /** Abre el hueco en la pared y deja jambas y fondo. */
  hueco(m: Malla, h: Caja, prof: number, jamba: string, fondo: string, mat: number, paso = false) {
    this.o.cortes?.push({ a: this.s(h.b), b: this.s(h.a), y0: h.y0, y1: h.y1, paso });
    const e = (u: number, y: number, v: number) => this.en(u, y, v), { P } = this;
    m.con(MAT.enfoscado, () => {
      m.quad(e(h.a, h.y0, 0), e(h.a, h.y0, -prof), e(h.a, h.y1, -prof), e(h.a, h.y1, 0), jamba, [-P.ux, 0, -P.uz]);
      m.quad(e(h.b, h.y0, 0), e(h.b, h.y0, -prof), e(h.b, h.y1, -prof), e(h.b, h.y1, 0), jamba, [P.ux, 0, P.uz]);
      m.quad(e(h.a, h.y1, 0), e(h.b, h.y1, 0), e(h.b, h.y1, -prof), e(h.a, h.y1, -prof), jamba, [0, -1, 0]);
      m.quad(e(h.a, h.y0, 0), e(h.b, h.y0, 0), e(h.b, h.y0, -prof), e(h.a, h.y0, -prof), jamba, ARRIBA);
    });
    m.con(mat, () => this.plano(m, h.a, h.b, h.y0, h.y1, -prof, fondo));
  }
  /** Capa sobre la pared con el borde de arriba quebrado: columnas [u, abajo, arriba]. Con tipo > 0 lleva el aparejo del muro; con negativo, un material suelto. Respeta los huecos. */
  capa(m: Malla, cols: [number, number, number][], v: number, c: string, tipo: number, nudo = 0.06, huecos: Caja[] = [], abajo = 0) {
    const us = new Set<number>(cols.map((q) => q[0])); const U0 = cols[0][0], U1 = cols[cols.length - 1][0];
    for (let u = U0 + 0.13; u < U1; u += 0.13) us.add(u);
    for (const h of huecos) for (const u of [h.a, h.b]) if (u > U0 && u < U1) us.add(u);
    const xs = [...us].sort((a, b) => a - b).filter((u, i, t) => !i || u - t[i - 1] > 1e-4), { P } = this;
    const en = (u: number, k: 1 | 2) => { let i = 0; while (i + 2 < cols.length && u > cols[i + 1][0]) i++; const [a, b] = [cols[i], cols[i + 1]], t = (u - a[0]) / (b[0] - a[0] || 1); return a[k] + (b[k] - a[k]) * Math.max(0, Math.min(1, t)); };
    const alto = (u: number) => en(u, 2) + (azar(u * 31.7 + v * 90 + P.x) - 0.5) * 2 * nudo, bajo = (u: number) => en(u, 1) + (azar(u * 17.3 + 5 + P.z) - 0.5) * 2 * abajo;
    const dibuja = () => { for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1], um = (a + b) / 2; let ya = bajo(a), yb = bajo(b); const ta = alto(a), tb = alto(b);
      const q = (na: number, nb: number) => { if (na > ya + 1e-3 || nb > yb + 1e-3) m.quad(this.en(a, ya, v), this.en(b, yb, v), this.en(b, Math.max(yb, nb), v), this.en(a, Math.max(ya, na), v), c, [P.nx, 0, P.nz]); };
      for (const h of huecos.filter((w) => um > w.a && um < w.b).sort((s, w) => s.y0 - w.y0)) { q(Math.min(h.y0, ta), Math.min(h.y0, tb)); ya = Math.max(ya, Math.min(h.y1, ta)); yb = Math.max(yb, Math.min(h.y1, tb)); }
      q(ta, tb);
    } };
    if (tipo > 0) { const w = m.marco; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L: P.L }; dibuja(); m.marco = w; } else m.con(tipo, dibuja);
  }
  /** Cantos que asoman del revoco: piedras sueltas de seis lados. */
  cantos(d: Malla, n: number, sem: number, u0: number, u1: number, y0: number, y1: number, tonos: string[], libre: (u: number, y: number) => boolean) {
    d.con(MAT.piedra, () => { for (let i = 0; i < n; i++) {
      const r = (k: number) => azar('canto' + sem + '.' + i + '.' + k), u = u0 + (u1 - u0) * r(1), y = y0 + (y1 - y0) * r(2) ** 1.35, w = 0.025 + 0.075 * r(3) ** 1.6, h = 0.018 + 0.05 * r(4) ** 1.4; if (!libre(u, y)) continue;
      const c = tono(tonos[Math.floor(r(5) * tonos.length)], r(6), 0.14), p = [0, 1, 2, 3, 4, 5].map((k): V3 => { const a = (k * Math.PI) / 3 + r(7), q = 0.8 + 0.35 * azar(sem + i * 3 + k); return this.en(u + Math.cos(a) * w * q, y + Math.sin(a) * h * q, 0.021); });
      for (let k = 1; k < 5; k++) d.tri(p[0], p[k], p[k + 1], c, [this.P.nx, 0, this.P.nz]);
    } });
  }
  /** Chapa de nervios verticales. */
  chapa(d: Malla, a: number, b: number, y0: number, y1: number, v: number, c: string, paso = 0.075) {
    const n = Math.max(2, Math.round((b - a) / paso)), w = (b - a) / n, { P } = this;
    d.con(MAT.metal, () => { for (let i = 0; i < n; i++) { const u = a + i * w, e = (x: number, y: number, k: number) => this.en(x, y, v + k); for (const [p, q, f, g] of [[0, 0.5, 0, 0.018], [0.5, 1, 0.018, 0]]) d.quad(e(u + w * p, y0, f), e(u + w * q, y0, g), e(u + w * q, y1, g), e(u + w * p, y1, f), c, [P.nx + P.ux * (g > f ? 0.45 : -0.45), 0, P.nz + P.uz * (g > f ? 0.45 : -0.45)]); } });
  }
  /** Sillares sueltos [a, b, y0, y1]. */
  sillares(m: Malla, L: [number, number, number, number][], c: string, sal = 0.03) { m.con(MAT.piedra, () => L.forEach(([a, b, y0, y1], k) => this.caja(m, a, b, y0, y1, -0.02, sal, tono(c, azar(k * 7 + a + y0), 0.09)))); }
}
const MUSGO = ['#5a6636', '#6b7440', '#4a5630', '#77804b'];

/** Cable grueso por puntos: tubo de cuatro caras. */
function cable(d: Malla, p: V3[], r: number, c = '#23211f') {
  for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], t: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1, q = Math.hypot(t[0], t[2]); const e: V3 = q > 0.01 * l ? [-t[2] / q, 0, t[0] / q] : [1, 0, 0], f: V3 = [(t[1] * e[2] - t[2] * e[1]) / l, (t[2] * e[0] - t[0] * e[2]) / l, (t[0] * e[1] - t[1] * e[0]) / l];
    const o = (k: number, z: V3): V3 => { const w = k % 4, s = w === 0 || w === 3 ? r : -r, u = w < 2 ? r : -r; return [z[0] + e[0] * s + f[0] * u, z[1] + e[1] * s + f[1] * u, z[2] + e[2] * s + f[2] * u]; };
    for (let k = 0; k < 4; k++) { const A = o(k, a), B = o(k + 1, a); d.quad(A, B, o(k + 1, b), o(k, b), c, [A[0] + B[0] - 2 * a[0], A[1] + B[1] - 2 * a[1], A[2] + B[2] - 2 * a[2]]); } }
}
/** Haz que cruza el callejón: de la medianera del 16 y el 18, bajo el alero, a la esquina de Mayor 25. Los dos extremos los pone cada casa. */
let haz18: V3[] | null = null, haz25: V3[] | null = null;
function haz(d: Malla) {
  if (!haz18 || !haz25) return; const A = haz18, B = haz25;
  d.con(MAT.plastico, () => A.forEach((a, k) => { const b = B[k], s = [0.2, 0.26, 0.24, 0.34, 0.3, 0.42][k]; cable(d, Array.from({ length: 13 }, (_, i): V3 => { const t = i / 12; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - s * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }), [0.017, 0.015, 0.012, 0.012, 0.009, 0.006][k]); }));
  haz18 = haz25 = null;
}

/** Mayor 18: revoco blanco viejo con el paño de mampostería a la vista, cerco de cemento en la ventana de la izquierda, ventanuco con marco de madera y portón de chapa con listones rojos. */
function mayor18(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [41.3, 85.9], [34.2, 77.6])) return;
  const C = new Cara(P, o), G = C.g(9.8), y = (h: number) => G + h, L = P.L;
  // Arranque del haz de cables en la medianera con el 16, con su bajada y el contador.
  { const z = o.ale - 0.32; haz18 = [0, 1, 2, 3, 4, 5].map((k) => C.en(L - 0.06, z - 0.035 * k, 0.05)); d.con(MAT.metal, () => C.caja(d, L - 0.1, L - 0.02, z - 0.2, z + 0.03, 0, 0.05, '#55524c'));
    d.con(MAT.plastico, () => { C.caja(d, L - 0.085, L - 0.035, z - 1.75, z - 0.2, 0.031, 0.06, '#26241f'); C.caja(d, L - 0.36, L - 0.1, z - 1.12, z - 0.72, 0.031, 0.14, '#c6c7c3'); }); haz(d); }
  const v1 = { a: 1.32, b: 2.19, y0: y(2.48), y1: y(3.22) }, v2 = { a: 8.12, b: 8.66, y0: y(2.7), y1: y(3.45) }, po = { a: 8.8, b: 10.77, y0: C.g(9.8) + 0.0, y1: y(1.87) };
  C.hueco(m, v1, 0.2, '#8d8270', '#6f4032', MAT.madera); C.hueco(m, v2, 0.09, '#6c675f', '#a9a698', MAT.enfoscado); C.hueco(m, po, 0.14, '#b9b5ab', '#7c888e', MAT.metal, true);
  // Revoco blanco viejo de toda la fachada: las calvas van donde se ven en la foto, no al azar.
  C.capa(m, [[0.02, C.g(0) - 0.15, o.ale - 0.02], [L / 2, C.g(L / 2) - 0.15, o.ale - 0.02], [L - 0.02, C.g(L) - 0.15, o.ale - 0.02]], 0.006, '#d5cfc2', 3, 0, [v1, v2, po]);
  // Postigo de tablas rojizas, arrimado a la derecha: a la izquierda queda la jamba en sombra.
  d.con(MAT.madera, () => { for (let i = 0; i < 6; i++) { const a = v1.a + 0.2 + i * 0.112; C.caja(d, a, a + 0.104, v1.y0 + 0.01, v1.y1 - 0.015, -0.195, -0.16 + 0.008 * azar(i), tono('#7d4737', azar(i * 5), 0.16)); } });
  // Mancha de cemento gris alrededor de esa ventana.
  C.capa(m, [[0.5, y(2.3), y(3.3)], [0.95, y(2.1), y(3.75)], [1.35, y(2.08), y(4.2)], [2.1, y(2.1), y(4.3)], [2.5, y(2.2), y(4.72)], [3.1, y(2.3), y(4.74)], [3.4, y(3.3), y(4.2)]], 0.02, '#b0ada4', 3, 0.07, [v1], 0.06);
  C.sillares(m, [[1.12, 2.42, y(3.22), y(3.66)], [0.76, 1.32, y(2.5), y(3.2)], [2.19, 2.63, y(2.52), y(3.2)]], '#a0927a');
  C.sillares(m, [[1.14, 1.66, y(2.1), y(2.48)], [1.67, 2.26, y(2.12), y(2.48)]], '#8f6350');
  // Paño de mampostería sin revocar, de la acera a la ventana chica.
  C.capa(m, [[4.75, C.g(4.75) + 0.1, y(1.05)], [5.93, C.g(5.9) + 0.1, y(1.25)], [5.97, C.g(5.97) + 0.1, y(3.86)], [6.6, C.g(6.6) + 0.1, y(3.8)], [7.5, C.g(7.5) + 0.1, y(3.45)], [7.72, C.g(7.7) + 0.1, y(2.5)], [8.05, C.g(8) + 0.1, y(2.3)], [8.5, C.g(8.5) + 0.1, y(1.95)]], 0.021, '#a5957c', 2, 0.05);
  // Banda del pie: piedra vieja comida por el musgo, hasta la jamba.
  C.capa(m, [[0.02, C.g(0) - 0.15, C.g(0) + 0.55], [2.5, C.g(2.5) - 0.15, C.g(2.5) + 0.62], [5, C.g(5) - 0.15, C.g(5) + 0.5], [8.5, C.g(8.5) - 0.15, C.g(8.5) + 0.52]], 0.028, '#6c6b4e', 2, 0.09);
  d.con(MAT.hoja, () => hojas(d, 420, 18.3, 0.045, MUSGO, (a, b) => { const u = 0.1 + a * 8.3; return { p: C.en(u, C.g(u) + 0.03 + b * b * 0.5, 0.03), n: [P.nx, 0.35, P.nz] }; }));
  // Mancha ocre de humedad encima del musgo.
  C.capa(m, [[0.1, C.g(0) + 0.45, C.g(0) + 0.95], [2, C.g(2) + 0.5, C.g(2) + 0.85], [3.3, C.g(3.3) + 0.45, C.g(3.3) + 1.15], [4.75, C.g(4.7) + 0.4, C.g(4.7) + 1.2]], 0.013, '#c2b097', 3, 0.16);
  C.cantos(d, 420, 18, 0.3, L - 0.15, G + 0.75, G + 4.6, ['#8f7f68', '#7d7062', '#9c8b72', '#77716a', '#927058'], (u, h) => !(u > 0.6 && u < 3.5 && h > y(2)) && !(u > 4.6 && u < 9.05 && h < y(3.95)) && !(u > 8.4 && h < y(2.15)));
  // Marco de tablones grises de la ventana chica.
  d.con(MAT.madera, () => { const c = '#77736b'; for (const [a, b, q, r, k] of [[7.8, 8.95, 3.45, 3.62, 1], [7.82, 8.96, 2.53, 2.7, 2], [8.02, 8.12, 2.7, 3.45, 3], [8.66, 8.78, 2.7, 3.45, 4]]) C.caja(d, a, b, y(q), y(r), -0.02, 0.035, tono(c, azar(k * 3), 0.1)); });
  // Portón: jambas y dintel de cemento, chapa ondulada, listones rojos y umbral pintado.
  m.con(MAT.enfoscado, () => { C.caja(m, 8.5, 8.8, C.g(8.6) - 0.1, y(1.98), -0.02, 0.026, '#bdb9ae'); C.caja(m, 8.8, L - 0.02, y(1.87), y(2.0), -0.02, 0.026, '#aaa69b'); C.caja(m, 10.77, L - 0.02, C.g(10.8) - 0.1, y(1.87), -0.02, 0.026, '#bdb9ae'); });
  C.chapa(d, po.a, po.b, po.y0 + 0.2, po.y1, -0.13, '#7e8b92');
  d.con(MAT.madera, () => { for (const u of [9.2, 9.76, 10.27, 10.72]) C.caja(d, u - 0.035, u + 0.035, po.y0 + 0.2, po.y1 - 0.01, -0.12, -0.085, '#a2452f'); });
  m.con(MAT.hormigon, () => C.caja(m, po.a - 0.02, po.b + 0.02, G - 0.3, G + 0.2, -0.14, 0.05, '#7f8e9b'));
}

/** Mayor 25: portón blanco con montantes rojos y montante acristalado, recerco pintado de blanco, enfoscado con calvas y ventana de madera. */
function mayor25(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [37.1, 76.2], [40.1, 73.9])) return;
  const C = new Cara(P, o), G = C.g(1.6), y = (h: number) => G + h;
  const po = { a: 0.75, b: 2.47, y0: y(0.2), y1: y(1.96) }, v = { a: 1.46, b: 2.42, y0: y(3.6), y1: y(4.62) }, ROJO = '#8a3a31', CREMA = '#cfcab8';
  C.hueco(m, po, 0.2, '#d6d2c8', CREMA, MAT.metal, true); C.hueco(m, v, 0.14, '#aba390', '#39424c', MAT.vidrio);
  const c0 = '#b0a694', H = [po, v];
  C.capa(m, [[0.52, y(2.0), y(2.7)], [0.7, y(2.05), y(3.05)], [0.95, y(2.1), y(3.3)], [1.2, y(2.15), y(3.2)], [1.45, y(2.12), y(2.75)], [1.75, y(2.15), y(2.95)], [1.95, y(2.1), y(3.35)], [2.2, y(2.12), y(2.7)], [2.35, y(2.15), y(2.45)]], 0.009, c0, 3, 0.09, H, 0.02);
  C.capa(m, [[2.42, y(2.8), y(3.3)], [2.62, y(2.4), y(3.42)], [2.95, y(2.6), y(3.2)]], 0.009, '#aa9f8d', MAT.enfoscado, 0.08, H, 0.08);
  C.capa(m, [[3.36, y(2.6), y(4.9)], [3.55, y(2.0), y(5.1)], [3.74, y(2.2), y(5.0)]], 0.009, c0, MAT.enfoscado, 0.12, H, 0.1);
  C.capa(m, [[1.14, y(3.5), y(4.95)], [2.74, y(3.45), y(5.0)]], 0.009, '#94866f', MAT.enfoscado, 0.05, H, 0.05);
  m.con(MAT.enfoscado, () => {
    for (const [a, b, q, r] of [[1.26, 1.46, 3.57, 4.86], [2.42, 2.62, 3.57, 4.86], [1.46, 2.42, 4.62, 4.86]]) C.caja(m, a, b, y(q), y(r), -0.02, 0.02, '#b7ae9e');
    for (const [a, b, q, r] of [[0.48, 0.75, -0.1, 2.18], [2.47, 2.74, 0, 2.18], [0.75, 2.47, 1.96, 2.18]]) C.caja(m, a, b, y(q), y(r), -0.02, 0.022, '#dedbd4');
  });
  // Ventana de dos hojas de madera, con su tabla de alféizar.
  d.con(MAT.madera, () => { const w = '#8a5a3c', q = -0.13; for (const [a, b, e, f] of [[v.a, v.b, v.y1 - 0.07, v.y1], [v.a, v.b, v.y0, v.y0 + 0.07], [v.a, v.a + 0.07, v.y0, v.y1], [v.b - 0.07, v.b, v.y0, v.y1], [1.89, 1.99, v.y0, v.y1]]) C.caja(d, a, b, e, f, q, q + 0.05, w); C.caja(d, v.a - 0.03, v.b + 0.03, v.y0 - 0.05, v.y0 + 0.01, -0.12, 0.05, '#9a6a45'); });
  // Portón: chapa crema de nervios, bastidor y montantes rojos, cristales arriba y gatera.
  C.chapa(d, po.a + 0.05, po.b - 0.05, po.y0 + 0.03, po.y1 - 0.2, -0.19, CREMA, 0.085);
  d.con(MAT.vidrio, () => C.plano(d, po.a + 0.05, po.b - 0.05, po.y1 - 0.17, po.y1 - 0.03, -0.175, '#3b4345'));
  d.con(MAT.metal, () => { for (const [a, b, e, f] of [[po.a, po.a + 0.05, po.y0, po.y1], [po.b - 0.05, po.b, po.y0, po.y1], [1.65, 1.77, po.y0, po.y1], [2.25, 2.31, po.y0, po.y1], [po.a, po.b, po.y1 - 0.2, po.y1 - 0.165], [po.a, po.b, po.y1 - 0.035, po.y1], [1.15, 1.18, po.y1 - 0.2, po.y1], [2.0, 2.03, po.y1 - 0.2, po.y1]]) C.caja(d, a, b, e, f, -0.185, -0.15, ROJO);
    C.caja(d, 1.79, 1.88, po.y0 + 0.92, po.y0 + 0.95, -0.17, -0.12, '#4a4643'); C.caja(d, 0.93, 1.02, po.y0 + 0.09, po.y0 + 0.17, -0.172, -0.16, '#1c1b1a'); });
  // Cuña de cemento del umbral a la calle.
  m.con(MAT.hormigon, () => { const e = (u: number, h: number, v0: number) => C.en(u, h, v0), a = 0.42, b = 2.95, F = 0.75, ya = C.g(a), yb = C.g(b); m.quad(e(a, y(0.2), -0.2), e(b, y(0.2), -0.2), e(b, yb - 0.02, F), e(a, ya - 0.02, F), '#a69f90', ARRIBA); m.tri(e(a, y(0.2), -0.05), e(a, ya - 0.1, -0.05), e(a, ya - 0.02, F), '#8f897c', [-1, 0, 0]); m.tri(e(b, y(0.2), -0.05), e(b, yb - 0.1, -0.05), e(b, yb - 0.02, F), '#8f897c', [1, 0, 0]); });
  // Contador con su bajada de cable.
  d.con(MAT.plastico, () => { C.caja(d, 0.6, 0.82, y(3.15), y(3.55), 0, 0.1, '#d3d2cc'); C.caja(d, 0.88, 0.9, y(3.1), o.ale - 0.05, 0.005, 0.025, '#26241f'); C.caja(d, 0.71, 0.9, y(3.09), y(3.11), 0.005, 0.025, '#26241f'); });
  C.sillares(d, [[3.12, 3.26, y(1.12), y(1.24)]], '#7b7263');
  // Esquina con el callejón: anclaje del haz, caja de registro, latiguillos y los dos cables que siguen bajo el alero hasta la medianera con el 27.
  { const V = 0.05; haz25 = [5.0, 4.95, 4.86, 4.62, 4.58, 4.52].map((h) => C.en(0.06, Math.min(y(h), o.ale - 0.2), V)); const q = (u: number, h: number, v = V) => C.en(u, Math.min(y(h), o.ale - 0.1), v), k = '#23211f';
    d.con(MAT.metal, () => C.caja(d, 0.02, 0.2, Math.min(y(4.48), o.ale - 0.7), Math.min(y(5.06), o.ale - 0.14), 0, 0.045, '#8f9492'));
    d.con(MAT.plastico, () => { C.caja(d, 0.34, 0.5, Math.min(y(4.86), o.ale - 0.34), Math.min(y(5.0), o.ale - 0.2), 0, 0.09, '#d8d7d0'); C.caja(d, 0.4, 0.5, y(4.5), y(4.57), 0, 0.07, '#26241f');
      cable(d, [q(0.06, 5.0), q(0.22, 4.99), q(0.36, 4.93)], 0.012, k); cable(d, [q(0.06, 4.86), q(0.26, 4.8), q(0.34, 4.66), q(0.42, 4.54)], 0.012, k); cable(d, [q(0.06, 4.6), q(0.2, 4.49), q(0.32, 4.47), q(0.42, 4.53)], 0.012, k);
      cable(d, [q(0.48, 4.54), q(0.58, 4.62), q(0.6, 4.8), q(0.7, 4.93), q(0.89, 4.95, 0.03)], 0.012, k);
      cable(d, [q(0.7, 4.93), q(1.05, 5.02), q(1.6, 5.22), q(2.2, 5.42), q(2.9, 5.55), q(3.7, 5.62, 0.03)], 0.007, k); cable(d, [q(0.7, 4.93), q(1.3, 5.0), q(2.0, 5.09), q(2.8, 5.18), q(3.7, 5.22, 0.03)], 0.007, k); });
    haz(d); }
}

/** Casa de detrás del huerto de la calle Mayor: enfoscado claro viejo, con desconchones en el canto y pie manchado de tierra. */
function trasHuerto(m: Malla, _d: Malla, P: Pared, o: Obra) {
  const FR = es(P, [65.6, 95.9], [68.6, 99.9]); if (!FR && !es(P, [71, 91.5], [65.6, 95.9])) return;
  const C = new Cara(P, o), L = P.L, g = (u: number) => C.g(u), CAL = '#bfb8a8', TIE = '#ab9d86';
  C.capa(m, [[0.02, g(0) - 0.1, g(0) + 0.5], [L * 0.4, g(L * 0.4) - 0.1, g(L * 0.4) + 0.28], [L * 0.75, g(L * 0.75) - 0.1, g(L * 0.75) + 0.55], [L - 0.02, g(L) - 0.1, g(L) + 0.4]], 0.007, TIE, 3, 0.12);
  for (const [u, h, w, k] of FR ? [[1.1, 3.1, 0.7, 0.3], [2.6, 1.3, 0.9, 0.25], [3.6, 3.2, 0.6, 0.7]] : [[1.5, 2.6, 0.6, 0.4], [4.2, 1.7, 0.5, 0.5], [5.7, 3.2, 0.4, 0.4]]) C.capa(m, [[u - w, g(u) + h, g(u) + h + 0.05], [u - w * 0.4, g(u) + h - k * 0.5, g(u) + h + k * 0.7], [u + w * 0.3, g(u) + h - k * 0.6, g(u) + h + k], [u + w, g(u) + h, g(u) + h + 0.08]], 0.008, CAL, 3, 0.11, [], 0.1);
  // Canto derecho sin enfoscar, con la piedra a la vista.
  if (FR) C.capa(m, [[L - 0.3, g(L) + 0.2, g(L) + 0.7], [L - 0.2, g(L) - 0.1, o.ale - 0.3], [L - 0.02, g(L) - 0.1, o.ale - 0.1]], 0.015, '#a2937a', 2, 0.15);
}

/** Mayor 27: piedra parda, portón marrón de listones verticales con montante tapado, dinteles de cemento y ventana con jambas de ladrillo hueco. */
function mayor27(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [40.1, 73.9], [44.2, 70.6])) return;
  const C = new Cara(P, o), G = C.g(0.8), y = (h: number) => G + h, MARR = '#8a5a3e';
  const po = { a: 0.16, b: 1.56, y0: y(0.02), y1: y(2.2) }, v = { a: 1.05, b: 1.72, y0: y(3.05), y1: y(3.8) }, yt = y(1.82);
  C.hueco(m, po, 0.26, '#9c8f78', MARR, MAT.metal, true); C.hueco(m, v, 0.2, '#8a7a66', '#4a3a2e', MAT.madera);
  // Hoja de nervios verticales con la puerta de paso marcada.
  C.chapa(d, po.a, po.b, po.y0 + 0.03, yt, -0.25, MARR, 0.064);
  d.con(MAT.metal, () => { for (const [a, b, e, f] of [[po.a, po.b, yt - 0.03, yt + 0.02], [po.a, po.b, po.y0, po.y0 + 0.05], [po.a, po.a + 0.03, po.y0, yt], [po.b - 0.03, po.b, po.y0, yt], [0.57, 0.6, po.y0, yt], [1.02, 1.05, po.y0, yt]]) C.caja(d, a, b, e, f, -0.24, -0.218, '#7c4f36'); C.caja(d, 0.6, 0.7, y(0.84), y(0.87), -0.22, -0.18, '#33302d'); });
  // Montante con un plástico oscuro y su listón.
  d.con(MAT.tela, () => { C.plano(d, po.a, po.b, yt + 0.02, po.y1, -0.24, '#2c2d2d'); C.plano(d, po.a + 0.2, po.b - 0.02, yt + 0.06, po.y1 - 0.08, -0.225, '#565a59'); }); d.con(MAT.madera, () => C.caja(d, po.a + 0.13, po.a + 0.18, yt, po.y1, -0.24, -0.19, '#4d3a2b'));
  m.con(MAT.hormigon, () => { C.caja(m, 0.06, 1.9, y(2.2), y(2.36), -0.02, 0.07, '#a7a69c'); C.caja(m, 0.92, 1.95, y(3.8), y(3.95), -0.02, 0.05, '#a7a69c'); C.caja(m, v.a - 0.02, v.b + 0.02, v.y0 - 0.07, v.y0, -0.1, 0.02, '#77705f'); });
  C.sillares(m, [[1.56, 2.0, y(1.78), y(2.18)], [1.56, 2.06, y(1.3), y(1.75)], [1.56, 1.94, y(0.98), y(1.27)], [1.56, 2.16, y(0.62), y(0.95)], [1.56, 2.02, y(0.24), y(0.59)], [1.56, 2.1, y(-0.15), y(0.21)], [-0.02, 0.16, y(0.95), y(1.45)], [-0.02, 0.16, y(0.5), y(0.92)], [-0.02, 0.16, y(-0.15), y(0.47)]], '#a4926d', 0.025);
  // Jambas de ladrillo hueco, con los dientes a distinta medida.
  d.con(MAT.barro, () => { for (let i = 0; i < 9; i++) { const q = v.y0 + 0.0 + i * 0.083, z = i % 2 ? 0.05 : 0; C.caja(d, v.a - 0.19 + z, v.a, q + 0.004, q + 0.077, -0.18, 0.022, tono('#a8604a', azar(i * 3), 0.1)); C.caja(d, v.b, v.b + 0.23 - z, q + 0.004, q + 0.077, -0.18, 0.022, tono('#a8604a', azar(i * 5 + 1), 0.1)); } });
  d.con(MAT.madera, () => { const q = -0.19; for (const [a, b, e, f] of [[v.a, v.b, v.y1 - 0.05, v.y1], [v.b - 0.06, v.b, v.y0, v.y1], [v.a + 0.2, v.a + 0.29, v.y0, v.y1], [v.a, v.a + 0.03, v.y0, v.y1]]) C.caja(d, a, b, e, f, q, q + 0.05, '#6b3f29'); }); d.con(MAT.tela, () => C.plano(d, v.a + 0.03, v.b - 0.06, v.y0 + 0.03, v.y1 - 0.05, -0.18, '#c9c3b0'));
}

/** Mayor 65, costado al callejón: ventanas anchas de marco claro sin persiana, tubo de estufa, antena con su mástil y paño bajo más claro. */
function mayor65(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [81, 112.4], [77.88, 122.53])) return;
  const C = new Cara(P, o), G = o.g(0), y = (h: number) => G + h;
  const H: (Caja & { k: string })[] = [{ a: 2.35, b: 3.68, y0: y(6.25), y1: y(7.18), k: '#e2e1dc' }, { a: 1.43, b: 2.51, y0: y(3.8), y1: y(4.82), k: '#8f7f66' }, { a: 4.9, b: 6.0, y0: y(3.87), y1: y(5.2), k: '#a08f73' }];
  C.capa(m, [[0.05, C.g(0) - 0.1, y(5.1)], [3, C.g(3) - 0.1, y(5.15)], [4.6, C.g(4.6) - 0.1, y(5.35)], [6.2, C.g(6.2) - 0.1, y(5.4)], [7.4, C.g(7.4) - 0.1, y(5.3)], [8.6, C.g(8.6) - 0.1, y(5.6)], [9.7, C.g(9.7) - 0.1, y(5.5)]], 0.009, '#b3aea3', 3, 0.12, H);
  for (const h of H) {
    C.hueco(m, h, 0.12, '#a29c90', '#8b9294', MAT.vidrio);
    m.con(MAT.enfoscado, () => { for (const [a, b, q, r] of [[h.a - 0.22, h.b + 0.22, h.y1, h.y1 + 0.2], [h.a - 0.22, h.a, h.y0 - 0.2, h.y1], [h.b, h.b + 0.22, h.y0 - 0.2, h.y1], [h.a, h.b, h.y0 - 0.2, h.y0]]) C.plano(m, a, b, q, r, 0.017, '#9b968b'); });
    d.con(MAT.metal, () => { const q = -0.11, w = 0.055, c = (h.a + h.b) / 2; for (const [a, b, e, f] of [[h.a, h.b, h.y1 - w, h.y1], [h.a, h.b, h.y0, h.y0 + w], [h.a, h.a + w, h.y0, h.y1], [h.b - w, h.b, h.y0, h.y1], [c - w / 2, c + w / 2, h.y0, h.y1]]) C.caja(d, a, b, e, f, q, q + 0.05, h.k); });
    d.con(MAT.tela, () => { const c = (h.a + h.b) / 2; for (const [a, b] of [[h.a + 0.07, c - 0.05], [c + 0.05, h.b - 0.07]]) C.plano(d, a, b, h.y0 + 0.06, h.y1 - 0.06, -0.112, '#c9c7bf'); });
  }
  // Tubo de acero de la estufa: sale de la pared por detrás de la valla y pasa del tejado.
  m.con(MAT.metal, () => { const u = 1.1, v = 0.16, r = 0.075, n = 10, y0 = y(3.4), y1 = o.ale + 2.75, e = (a: number, h: number, k = 1) => C.en(u + Math.cos(a) * r * k, h, v + Math.sin(a) * r * k);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, q = (a + b) / 2, N: V3 = [-P.ux * Math.cos(q) + P.nx * Math.sin(q), 0, -P.uz * Math.cos(q) + P.nz * Math.sin(q)]; m.quad(e(a, y0), e(b, y0), e(b, y1), e(a, y1), '#b4b8ba', N); m.quad(e(a, y1 + 0.06, 1.7), e(b, y1 + 0.06, 1.7), e(b, y1 + 0.16, 0.5), e(a, y1 + 0.16, 0.5), '#8d9193', [N[0], 1, N[2]]); m.tri(C.en(u, y1 + 0.02, v), e(a, y1 + 0.06, 1.7), e(b, y1 + 0.06, 1.7), '#5c5f61', [0, -1, 0]); }
    C.caja(m, u - 0.05, u + 0.05, y0, y0 + 0.13, -0.05, v, '#b4b8ba'); C.caja(m, u - 0.015, u + 0.015, y1 - 0.02, y1 + 0.1, v - 0.015, v + 0.015, '#8d9193');
    for (let h = y0 + 0.9; h < o.ale + 1.8; h += 1) C.caja(m, u - 0.095, u + 0.095, h, h + 0.035, 0, v + 0.09, '#9ea2a4'); });
  // Mástil grapado a la pared con antena, parabólica y cable.
  { const u = 6.3, A = C.en(u, 0, 0.09), yt = o.ale + 1.15; d.con(MAT.metal, () => { C.caja(d, u - 0.02, u + 0.02, y(5.2), yt, 0.07, 0.11, '#8d9193'); for (const h of [5.4, 6.7]) C.caja(d, u - 0.05, u + 0.05, y(h), y(h) + 0.04, 0, 0.12, '#8d9193'); }); antena(d, A[0], yt, A[2], 0.12);
    d.con(MAT.plastico, () => { const c: V3 = C.en(u + 0.14, yt + 0.5, 0.3), n = 14, a0: V3 = [P.nx * 0.85 - P.ux * 0.4, 0.3, P.nz * 0.85 - P.uz * 0.4], hh = Math.hypot(a0[0], a0[2]), U: V3 = [-a0[2] / hh, 0, a0[0] / hh], V: V3 = [-a0[0] * 0.3, 0.95, -a0[2] * 0.3], q = (t: number): V3 => [0, 1, 2].map((k) => c[k] + (U[k] * Math.cos(t) * 0.31 + V[k] * Math.sin(t) * 0.36)) as V3; for (let i = 0; i < n; i++) for (const s of [1, -1]) d.tri([c[0] - a0[0] * 0.06, c[1], c[2] - a0[2] * 0.06], q((i / n) * 6.2832), q(((i + 1) / n) * 6.2832), s > 0 ? '#cfd0cd' : '#a5a7a5', [a0[0] * s, 0.2 * s, a0[2] * s]); C.caja(d, u + 0.05, u + 0.065, y(3.9), y(5.4), 0.004, 0.018, '#6d6b66'); }); }
  d.con(MAT.plastico, () => { C.caja(d, 8.5, 8.72, y(6.3), y(6.52), 0, 0.02, '#dcdbd6'); for (let k = 0; k < 4; k++) C.caja(d, 8.53, 8.69, y(6.335 + k * 0.045), y(6.35 + k * 0.045), 0.02, 0.028, '#8f9294'); });
}


/** Real 19: fachada de sillares grandes y desiguales con restos de mortero pardo (el dintel alto lleva una inscripción que no se lee con seguridad: no se dibuja), y costado de piedra revuelta con la franja clara arriba. */
function real19(m: Malla, d: Malla, P: Pared, o: Obra) {
  const FR = es(P, [27, -2], [30.9, 2.3]), CO = es(P, [27, -2], [38.4, -9.9]); if (!FR && !CO) return;
  const C = new Cara(P, o), yb = 5.3 + 3.45;
  // Cordón de cable bajo la franja clara, de esquina a esquina.
  d.con(MAT.plastico, () => P.caja(d, 0, P.L, yb - 0.035, yb - 0.005, 0.004, 0.034, '#2a2724'));
  if (CO) {
    const L = P.L; // u crece hacia la calle: la esquina está en u = L
    C.capa(m, [[0.1, 8.0, yb - 0.04], [6, 7.9, yb - 0.04], [9, 7.75, yb - 0.04], [L - 0.55, 8.3, yb - 0.04]], 0.009, '#b8a78c', 3, 0.0, [], 0.18);
    // Piedra oscura y revuelta, cemento gris junto a la cancela y pie comido por el verdín.
    C.capa(m, [[0.05, C.g(0) - 0.15, 7.95], [6, C.g(6) - 0.15, 7.9], [L - 0.5, C.g(L - 0.5) - 0.15, 8.2]], 0.006, '#776d62', 2, 0.05);
    C.capa(m, [[L - 3.5, C.g(L - 3.5) - 0.1, C.g(L - 3.5) + 0.5], [L - 3.1, C.g(L - 3.1) - 0.1, C.g(L - 3.1) + 1.25], [L - 2.6, C.g(L - 2.6) - 0.1, C.g(L - 2.6) + 1.7], [L - 2.1, C.g(L - 2.1) - 0.1, C.g(L - 2.1) + 1.5], [L - 1.7, C.g(L - 1.7) - 0.1, C.g(L - 1.7) + 0.6]], 0.015, '#85837b', 3, 0.1);
    C.capa(m, [[0.05, C.g(0) - 0.1, C.g(0) + 0.9], [5, C.g(5) - 0.1, C.g(5) + 0.8], [L - 3.4, C.g(L - 3.4) - 0.1, C.g(L - 3.4) + 0.6], [L - 1.6, C.g(L - 1.6) - 0.1, C.g(L - 1.6) + 0.5], [L - 0.5, C.g(L - 0.5) - 0.1, C.g(L - 0.5) + 0.35]], 0.022, '#4c5038', 2, 0.14);
    d.con(MAT.hoja, () => hojas(d, 700, 19.7, 0.045, MUSGO, (a, b) => { const u = 0.3 + a * (L - 0.5); return { p: C.en(u, C.g(u) + 0.02 + b * b * 0.75, 0.032), n: [P.nx, 0.35, P.nz] }; }));
    return;
  }
  // Sillares grandes y desiguales, gastados, con la junta estrecha y hundida, y restos de mortero pardo por encima.
  const cs = o.cortes ?? [], G = C.g(2.9), pu = cs.filter((h) => h.y0 < G + 0.5).sort((a, b) => b.b - b.a - (a.b - a.a))[0], alto = cs.filter((h) => h.y0 > G + 1.8).sort((a, b) => a.a - b.a)[0];
  const hu: Caja[] = cs.map((h) => ({ a: C.s(h.b), b: C.s(h.a), y0: h.y0, y1: h.y1 })), u0 = 0.3, u1 = P.L - 0.03, tope = yb - 0.045;
  C.capa(m, [[u0, C.g(u0) - 0.1, tope], [P.L * 0.5, C.g(P.L * 0.5) - 0.1, tope], [u1, C.g(P.L) - 0.1, tope]], 0.008, '#87795f', 3, 0, hu);
  const TONOS = ['#988b78', '#8b7f6e', '#a3967f', '#82776a', '#93846c', '#9d9280'], CLARO = ['#a3977f', '#9b8f79', '#a0937a'];
  const val = (x: number, y: number, k: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), h = (p: number, q: number) => azar('r19' + k + '.' + p + '.' + q); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  // Cuánto mortero queda en cada punto: mancha de borde suave, casi nada junto a la ventana alta, el dintel y la jamba derecha.
  const limpio: Caja[] = [];
  const resto = (u: number, y: number) => { let k = 0.62 * val(u * 1.5, y * 1.7, 1) + 0.38 * val(u * 4.3, y * 4.9, 2); for (const h of limpio) { const e = Math.max(h.a - u, u - h.b, h.y0 - y, y - h.y1); k -= 0.3 * Math.max(0, Math.min(1, 1 - e / 0.18)); } const t = Math.max(0, Math.min(1, (k - 0.4) / 0.26)); return t * t * (3 - 2 * t); };
  const suelto = (u: number, y: number) => Math.min(1, ...hu.map((h) => Math.max(0, Math.max(h.a - u, u - h.b, h.y0 - y, y - h.y1)) / 0.25), Math.max(0, tope - y) / 0.2, Math.max(0, u - u0) / 0.2, Math.max(0, u1 - u) / 0.2);
  const pieza = (a: number, b: number, y0: number, y1: number, col: string, sem: string, torcida = true) => {
    const N = (x: number, y: number): P2 => { const q = torcida ? suelto(x, y) : 0; return [x + (val(x * 1.1, y * 3.1, 5) - 0.5) * 0.07 * q, y + (val(x * 1.3, y * 1.2, 6) - 0.5) * 0.09 * q]; };
    const eje = (p: number, q: number, k: 'u' | 'y') => { const t = new Set([p, q]); if (q - p > 0.06) { t.add(p + 0.022); t.add(q - 0.022); } const n = Math.max(1, Math.round((q - p) / 0.12)); for (let i = 1; i < n; i++) t.add(p + ((q - p) * i) / n); for (const h of hu) for (const z of k === 'u' ? [h.a, h.b] : [h.y0, h.y1]) if (z > p && z < q) t.add(z); return [...t].sort((x, y) => x - y).filter((z, i, v) => !i || z - v[i - 1] > 0.004); };
    const us = eje(a, b, 'u'), ys = eje(y0, y1, 'y'), base = tono(col, azar(sem), 0.1), pt = new Map<string, { p: V3; c: Color }>();
    const da = (i: number, j: number) => { const w = i + '.' + j; let r = pt.get(w); if (r) return r;
      const x = us[i], y = ys[j], bu = i === 0 || i === us.length - 1, bj = j === 0 || j === ys.length - 1, k = resto(x, y), junta = (0.007 + 0.006 * val(x * 6, y * 6, 7)) * (1 - 0.8 * k), des = bu && bj ? 0.016 : 0;
      const [nu, ny] = N(x, y), du = bu ? (i ? -1 : 1) * (junta + des) : 0, dy = bj ? (j ? -1 : 1) * (junta + des) : 0, cara = 0.021 + 0.007 * (val(x * 5, y * 5, 8) - 0.5);
      const v = bu || bj ? 0.002 + 0.013 * k : cara, m1 = 0.7 + 0.36 * val(x * 7.3, y * 7.3, 9) + 0.26 * val(x * 2.6, y * 3.1, 10), c = matiz(base, 0.5, 0).multiplyScalar(m1).lerp(matiz('#87795f', 0.5, 0), 0.88 * k); if (bu || bj) c.multiplyScalar(0.72 + 0.26 * k);
      r = { p: C.en(nu + du, ny + dy, v), c }; pt.set(w, r); return r; };
    for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < ys.length; j++) { const x = (us[i] + us[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; if (hu.some((h) => x > h.a && x < h.b && y > h.y0 && y < h.y1)) continue;
      const A = da(i, j), B = da(i + 1, j), D = da(i + 1, j + 1), E = da(i, j + 1), n: V3 = [P.nx, 0, P.nz]; m.triC(A.p, B.p, D.p, [A.c, B.c, D.c], n); m.triC(A.p, D.p, E.p, [A.c, D.c, E.c], n); }
  };
  // Piezas que se distinguen en la foto: las de la ventana alta, el dintel del portón y la jamba derecha.
  const fijas: [number, number, number, number, string][] = []; let ta = 0, tb = 0, t0 = 0, t1 = 0, by = 0;
  if (alto) {
    const a = C.s(alto.b) - 0.42, b = u1, y = alto.y0 - 0.07; by = y;
    fijas.push([a, b, y - 0.42, y, CLARO[0]], [a - 0.1, a + 0.36, y - 0.64, y - 0.42, CLARO[1]], [a + 0.36, a + 0.98, y - 0.64, y - 0.42, TONOS[2]], [a + 0.98, b, y - 0.64, y - 0.42, TONOS[5]], [a, b, y - 1.24, y - 0.64, CLARO[1]]);
  }
  if (pu) {
    const a = C.s(pu.b), b = C.s(pu.a), g = C.g(b), l = b + 0.36, h = pu.y1; ta = l; tb = u1; t0 = h; t1 = Math.min(h + 0.72, by ? by - 1.3 : 99);
    fijas.push([a - 0.3, l, h, h + 0.5, CLARO[2]], [a - 0.36, a, h - 0.62, h, TONOS[2]], [a - 0.27, a, h - 1.18, h - 0.62, TONOS[5]], [a - 0.4, a, C.g(a) - 0.1, h - 1.18, TONOS[0]], [b, u1 - 0.04, h - 0.56, h, CLARO[0]], [b, b + (u1 - b) * 0.46, h - 0.84, h - 0.56, CLARO[1]], [b + (u1 - b) * 0.46, u1, h - 0.84, h - 0.56, TONOS[3]], [b, b + (u1 - b) * 0.6, g - 0.1, h - 0.84, CLARO[2]], [b + (u1 - b) * 0.6, u1, g - 0.1, h - 0.84, TONOS[3]]);
  }
  for (const [a, b, y0, y1] of fijas) limpio.push({ a, b, y0, y1 });
  const tapa: Caja[] = [...limpio]; if (t1 > t0) tapa.push({ a: ta, b: 99, y0: t0, y1: t1 });
  const w = m.marco; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 43, L: P.L, g: o.g(0), g1: o.g(P.L) };
  fijas.forEach(([a, b, y0, y1, c], k) => pieza(a, b, y0, y1, c, 'fija' + k, false));
  // El resto, por hiladas de alto cambiante; donde pisan una pieza fija o la mampostería, se cortan a su medida.
  const pon = (a: number, b: number, y0: number, y1: number, sem: string) => {
    let L: Caja[] = [{ a, b, y0, y1 }];
    for (const h of tapa) L = L.flatMap((q) => { if (q.b <= h.a || q.a >= h.b || q.y1 <= h.y0 || q.y0 >= h.y1) return [q]; const r: Caja[] = [], y2 = Math.max(q.y0, h.y0), y3 = Math.min(q.y1, h.y1);
      if (q.y0 < h.y0) r.push({ ...q, y1: h.y0 }); if (q.y1 > h.y1) r.push({ ...q, y0: h.y1 }); if (q.a < h.a) r.push({ a: q.a, b: h.a, y0: y2, y1: y3 }); if (q.b > h.b) r.push({ a: h.b, b: q.b, y0: y2, y1: y3 }); return r; });
    L.forEach((q, k) => { if (q.b - q.a > 0.035 && q.y1 - q.y0 > 0.035) pieza(q.a, q.b, q.y0, q.y1, TONOS[Math.floor(azar(sem + 't' + k) * TONOS.length)], sem + k, true); });
  };
  for (let y = C.g(u0) - 0.12, f = 0; y < tope - 0.05; f++) {
    let h = 0.3 + 0.28 * azar('hilada' + f); if (tope - y - h < 0.2) h = tope - y;
    for (let u = u0, i = 0; u < u1 - 0.02; i++) { const r = (k: number) => azar('sillar' + f + '.' + i + '.' + k); let an = 0.42 + 0.75 * r(1); if (u1 - u - an < 0.3) an = u1 - u;
      if (r(2) < 0.22 && h > 0.4) { const c = y + h * (0.4 + 0.2 * r(3)); pon(u, u + an, y, c, f + 'a' + i); pon(u, u + an, c, y + h, f + 'b' + i); } else pon(u, u + an, y, y + h, f + 'c' + i);
      u += an; }
    y += h;
  }
  m.marco = w;
  // Entre el dintel y la jamba, piedra menuda cogida con cemento claro.
  if (t1 > t0) C.capa(m, [[ta, t0, t1], [(ta + tb) / 2, t0, t1], [tb, t0, t1]], 0.016, '#a29a8c', 2, 0);
  if (by) d.con(MAT.plastico, () => { const b = u1 - 0.02, y = by; C.caja(d, b - 0.3, b - 0.06, y - 1.05, y - 0.62, 0.018, 0.11, '#d2d0c9'); C.caja(d, b - 0.022, b - 0.01, y - 1.3, yb, 0.026, 0.038, '#2a2724'); C.caja(d, 0.5, b - 0.01, y - 1.312, y - 1.3, 0.026, 0.038, '#2a2724'); });
  if (pu) d.con(MAT.piedra, () => { const c = C.s((pu.a + pu.b) / 2) + 0.1; C.caja(d, c - 0.17, c + 0.17, pu.y1 + 0.03, pu.y1 + 0.2, 0.0, 0.045, '#b9b3a4'); });
}

/** Real 17: jardinera de piedra con su arbusto redondo, murete y cancela de madera que cierran el paso entre el 17 y el 19, y buzón. */
function real17(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [23.7, -17.3], [28.2, -5.2])) return;
  const pd = o.cortes?.find((h) => h.paso && P.L - h.b > 9.5); if (pd) umbral17 = pd.y0 - 0.01;
  // Las dos puertas de la foto son un tablero liso, sin cuarterones, con dos tiradores a media altura.
  for (const h of o.cortes ?? []) if (h.paso) { const c = (h.a + h.b) / 2, y = h.y0 + (h.y1 - h.y0) * 0.55; d.con(MAT.liso, () => P.caja(d, h.a + 0.055, h.b - 0.055, h.y0 + 0.02, h.y1 - 0.055, -0.2, -0.172, '#a0745b')); d.con(MAT.metal, () => { for (const q of [-1, 1]) P.caja(d, c + q * (h.b - h.a) * 0.2 - 0.055, c + q * (h.b - h.a) * 0.2 + 0.055, y - 0.012, y + 0.012, -0.172, -0.145, '#c9b184'); }); }
  const C = new Cara(P, o), g = C.g(12.4), a = 11.75, b = P.L - 0.03, F = 1.1, yt = g + 0.45, PIEDRA = '#9c937c';
  const muro = (M: Malla, x0: number, z0: number, x1: number, z1: number, gr: number, y0: number, y1: number, c: string) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, vx = -uz, vz = ux, p = (s: number, t: number, y: number): V3 => [x0 + ux * s + vx * t, y, z0 + uz * s + vz * t], w = M.marco, h = gr / 2;
    M.marco = { ox: x0, oz: z0, ux, uz, tipo: 2, L: l }; for (const s of [h, -h]) M.quad(p(0, s, y0), p(l, s, y0), p(l, s, y1), p(0, s, y1), c, [vx * s, 0, vz * s]); M.marco = { ox: x0, oz: z0, ux: vx, uz: vz, tipo: 2, L: gr }; M.quad(p(0, -h, y0), p(0, h, y0), p(0, h, y1), p(0, -h, y1), c, [-ux, 0, -uz]); M.quad(p(l, -h, y0), p(l, h, y0), p(l, h, y1), p(l, -h, y1), c, [ux, 0, uz]); M.marco = w; M.con(MAT.piedra, () => M.quad(p(0, -h, y1), p(l, -h, y1), p(l, h, y1), p(0, h, y1), c, ARRIBA)); };
  const q = (u: number, v: number): P2 => { const e = C.en(u, 0, v); return [e[0], e[2]]; }, T = 0.2;
  for (const [A, B] of [[q(a + T / 2, 0), q(a + T / 2, F)], [q(a, F - T / 2), q(b, F - T / 2)], [q(b - T / 2, 0), q(b - T / 2, F)]]) { muro(m, ...A, ...B, T, g - 0.6, yt, PIEDRA); o.segs.push([...A, ...B]); }
  m.con(MAT.barro, () => m.quad(C.en(a + T, yt - 0.07, 0), C.en(b - T, yt - 0.07, 0), C.en(b - T, yt - 0.07, F - T), C.en(a + T, yt - 0.07, F - T), '#5d4a38', ARRIBA));
  { const e = q((a + b) / 2, 0.66); d.con(MAT.hoja, () => { for (const [a, h, b, r] of [[0, 0.62, 0, 0.5], [0.3, 0.5, 0.12, 0.34], [-0.28, 0.52, -0.1, 0.36], [0.04, 0.44, -0.26, 0.32], [0.05, 0.9, 0.05, 0.32]]) arbusto(d, e[0] + a, yt + h, e[1] + b, r, ['#4d6128', '#8a9440', '#a9a64a', '#667a33', '#c0b45c'], 1.5); }); d.con(MAT.madera, () => { for (let k = 0; k < 5; k++) prisma(d, e[0] + (azar(k) - 0.5) * 0.16, e[1] + (azar(k + 9) - 0.5) * 0.16, 1, 0, 0.035, 0.035, yt - 0.1, yt + 0.4, '#5f5240'); });
    d.con(MAT.hoja, () => hojas(d, 90, 17.2, 0.07, ['#7a6a4a', '#6f7a3e', '#8d7a55'], (r, t) => { const w = q(a + 0.15 + r * (b - a - 0.3), 0.15 + t * (F - 0.3)); return { p: [w[0], yt - 0.03, w[1]], n: ARRIBA }; })); }
  // Murete con musgo y cancela, de la esquina del 17 a la pared del 19.
  const A: P2 = [28.3, -5.05], B: P2 = [28.68, -4.4], D: P2 = [29.16, -3.58], g0 = o.g(0) + 0.05;
  muro(m, ...A, ...B, 0.24, g0 - 0.6, g0 + 0.95, '#7f7d63'); o.segs.push([...A, ...B], [...B, ...D]);
  d.con(MAT.hoja, () => hojas(d, 150, 17.9, 0.05, MUSGO, (r, t) => { const w = r; return { p: [A[0] + (B[0] - A[0]) * w - 0.105, g0 + t * 0.98, A[1] + (B[1] - A[1]) * w + 0.065], n: [-0.86, 0.3, 0.5] }; }));
  d.con(MAT.madera, () => { const l = Math.hypot(D[0] - B[0], D[1] - B[1]), ux = (D[0] - B[0]) / l, uz = (D[1] - B[1]) / l, en = (t: number): P2 => [B[0] + ux * t, B[1] + uz * t], c = '#8d5c37', a0 = 0.16;
    for (const t of [a0, l - 0.05]) prisma(d, ...en(t), ux, uz, 0.08, 0.08, g0 - 0.25, g0 + 1.28, c);
    for (const h of [0.14, 1.16]) prisma(d, ...en((a0 + l - 0.05) / 2), ux, uz, l - 0.05 - a0, 0.045, g0 + h, g0 + h + 0.08, '#9a6840');
    const n = 7; for (let i = 0; i < n; i++) prisma(d, ...en(a0 + 0.09 + ((l - 0.05 - a0 - 0.18) * i) / (n - 1)), ux, uz, 0.05, 0.022, g0 + 0.16, g0 + 1.22, tono('#96643c', azar(i * 3), 0.1)); });
  d.con(MAT.metal, () => { const h = o.g(0) + 1.75; C.caja(d, 11.75, 12.03, h, h + 0.17, 0, 0.05, '#7f6d55'); });
  // Mojón suelto en el rellano: está en la foto, junto a la rejilla (dibujada en rampa17).
  o.segs.push([MOJON[0] - 0.2, MOJON[1], MOJON[0] + 0.2, MOJON[1]], [MOJON[0], MOJON[1] - 0.2, MOJON[0], MOJON[1] + 0.2]);
}

/** Rampa de hormigón a la puerta derecha de Real 17, de la solera del umbral a la calle, con la rejilla y el mojón de piedra del rellano. `P` cuenta desde la esquina izquierda. */
/** Umbral de la puerta derecha, apuntado al levantar la casa: la rampa muere justo en él. */
let umbral17: number | undefined;
/** Mojón de piedra, metido en el rellano junto a la jardinera para dejar libre el paso. */
const MOJON: P2 = [26.5, -4.35];
export const RAMPA17 = { a: 9.6, b: 11.5, fondo: 2.85 };
export function rampa17(m: Malla, aceras: { q: number[]; sobre: number }[], P: Pared, suelo: (x: number, z: number) => number, firme: number, top: number) {
  const { a, b, fondo: F } = RAMPA17, N = 14, K = 8, alto = umbral17 ?? top, mide = (s: number, v: number) => { const [x, , z] = P.en(s, 0, v); return suelo(x, z) + firme; };
  const NS = 6, NV = 12, V0 = -0.2, T = Array.from({ length: NS + 1 }, (_, i) => Array.from({ length: NV + 1 }, (_, j) => mide(a + ((b - a) * i) / NS, V0 + ((F - V0) * j) / NV)));
  const pie = (s: number, v: number) => { const p = Math.max(0, Math.min(NS - 1e-6, ((s - a) / (b - a)) * NS)), q = Math.max(0, Math.min(NV - 1e-6, ((v - V0) / (F - V0)) * NV)), i = Math.floor(p), j = Math.floor(q), f = p - i, g = q - j; return (T[i][j] * (1 - f) + T[i + 1][j] * f) * (1 - g) + (T[i][j + 1] * (1 - f) + T[i + 1][j + 1] * f) * g; };
  const y = (s: number, v: number) => { const t = Math.max(0, Math.min(1, (v - 0.3) / (F - 0.3))); return Math.max(alto + (pie(s, F) + 0.008 - alto) * t, pie(s, v) + 0.008); }, e = (s: number, v: number, h = 0): V3 => { const q = P.en(s, 0, v); return [q[0], y(s, v) + h, q[2]]; };
  // Hormigón viejo: gris pardo, a trechos comido por el verdín.
  // Mancha continua según el sitio, sin saltos entre una pieza y la de al lado.
  const mancha = (x: number, z: number) => { const f = (u: number, w: number) => { const i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, h = (p: number, q: number) => azar('verdin' + p + '.' + q), s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; }; return 0.65 * f(x * 0.9, z * 0.9) + 0.35 * f(x * 2.3 + 40, z * 2.3); };
  const verdin = (p: V3) => mezcla('#89826f', '#6f6f57', (mancha(p[0], p[2]) - 0.25) * 1.5), CALLE = '#66645f';
  // Rellano: de la rampa a la esquina del 19. Sube apenas hacia las casas y muere a ras de la calle con el borde comido.
  const E0 = P.en(b - 0.05, 0, F), I0 = P.en(b - 0.05, 0, 0), E1: P2 = [26.72, -2.05], I1: P2 = [29.2, -3.45], NU = 18, FT = [-0.09, 0.0, 0.07, 0.16, 0.27, 0.38, 0.5, 0.62, 0.74, 0.87, 1];
  const sube = (t: number) => { const q = Math.max(0, Math.min(1, t / 0.45)); return 0.012 + 0.045 * q * q * (3 - 2 * q); };
  const re = (i: number, j: number): V3 => { const u = i / NU, t = FT[j] + (j < 2 ? (azar('borde' + i) - 0.5) * 0.07 : 0), x = (E0[0] + (E1[0] - E0[0]) * u) * (1 - t) + (I0[0] + (I1[0] - I0[0]) * u) * t, z = (E0[2] + (E1[1] - E0[2]) * u) * (1 - t) + (I0[2] + (I1[1] - I0[2]) * u) * t; return [x, suelo(x, z) + firme + (j ? sube(t) : 0.007), z]; };
  m.con(MAT.hormigon, () => {
    for (let i = 0; i < NU; i++) for (let j = 0; j + 1 < FT.length; j++) m.quad(re(i, j), re(i + 1, j), re(i + 1, j + 1), re(i, j + 1), mezcla(verdin(re(i, j + 1)), CALLE, j === 0 ? 0.75 : j === 1 ? 0.35 : 0), ARRIBA);
    // El pie de la rampa también se deshace en la calzada.
    const bo = (k: number, w: number): V3 => { const q = P.en(a + ((b - a) * k) / K, 0, F + w * (0.7 + 0.6 * azar('pie' + k))); return [q[0], suelo(q[0], q[2]) + firme + 0.008, q[2]]; };
    for (let k = 0; k < K; k++) { m.quad(bo(k, 0), bo(k + 1, 0), bo(k + 1, 0.16), bo(k, 0.16), mezcla(verdin(bo(k, 0)), CALLE, 0.35), ARRIBA); m.quad(bo(k, 0.16), bo(k + 1, 0.16), bo(k + 1, 0.34), bo(k, 0.34), mezcla(verdin(bo(k, 0)), CALLE, 0.75), ARRIBA); }
  });
  m.con(MAT.hoja, () => hojas(m, 260, 17.7, 0.035, MUSGO, (r, t) => { const i = Math.floor(r * (NU - 1)), j = 2 + Math.floor(t * 8), p0 = re(i, j), p1 = re(i + 1, Math.min(10, j + 1)), f = azar(r * 77), g = azar(t * 55); return { p: [p0[0] + (p1[0] - p0[0]) * f, Math.max(p0[1], p1[1]) + 0.006, p0[2] + (p1[2] - p0[2]) * g], n: ARRIBA }; }));
  m.con(MAT.hormigon, () => {
    for (let i = 0; i < N; i++) { const v0 = (F * i) / N, v1 = (F * (i + 1)) / N;
      for (let k = 0; k < K; k++) { const s0 = a + ((b - a) * k) / K, s1 = a + ((b - a) * (k + 1)) / K; m.quad(e(s0, v0), e(s1, v0), e(s1, v1), e(s0, v1), verdin(e((s0 + s1) / 2, (v0 + v1) / 2)), ARRIBA); }
      for (const [s, n] of [[a, -1], [b, 1]]) { const w = (v: number): V3 => { const q = P.en(s, 0, v); return [q[0], pie(s, v) - 0.4, q[2]]; }; m.quad(w(v0), w(v1), e(s, v1), e(s, v0), '#7b7666', [P.ux * n, 0, P.uz * n]); } }
  });
  // La altura al andar va por franjas en la lista de aceras: registrarla como terreno levantaba el firme de alrededor.
  if (umbral17 !== undefined) for (let i = 0; i < 12; i++) { const v0 = i ? (F * i) / 12 : -0.3, v1 = (F * (i + 1)) / 12, s = (a + b) / 2, v = Math.max(0, (v0 + v1) / 2); aceras.push({ q: [[a, v0], [b, v0], [b, v1], [a, v1]].flatMap(([k, w]) => { const e0 = P.en(k, 0, w); return [e0[0], e0[2]]; }), sobre: y(s, v) - (pie(s, v) - firme) }); }
  m.con(MAT.hoja, () => hojas(m, 150, 17.5, 0.035, MUSGO, (r, t) => { const s = a + (b - a) * (t > 0.5 ? 1 - (1 - r) ** 2 * 0.4 : r), v = 0.5 + t * (F - 0.6), q = e(s, v, 0.006); return { p: q, n: ARRIBA }; }));
  // Rejilla del desagüe y mojón.
  const rg: P2 = [26.2, -5.1], yr = suelo(...rg) + firme + 0.05; m.con(MAT.metal, () => { prisma(m, ...rg, P.ux, P.uz, 0.42, 0.3, yr - 0.05, yr + 0.008, '#3d332c'); for (let i = 0; i < 7; i++) prisma(m, rg[0] + P.ux * (i - 3) * 0.055, rg[1] + P.uz * (i - 3) * 0.055, P.ux, P.uz, 0.022, 0.27, yr, yr + 0.018, '#6a4d3c'); });
  const ym = suelo(...MOJON) + firme + 0.05; m.con(MAT.piedra, () => { const n = 9, p = (k: number, f: number, y: number): V3 => { const q = ((k % n) / n) * 6.2832, r = (0.15 + 0.09 * azar('mojon' + (k % n))) * f; return [MOJON[0] + Math.cos(q) * r * 1.15, ym + y + 0.03 * Math.cos(q) * (y > 0.2 ? 1 : 0), MOJON[1] + Math.sin(q) * r]; };
    for (const [f0, y0, f1, y1, c] of [[0.8, -0.05, 1, 0.12, '#6c6d55'], [1, 0.12, 0.9, 0.23, '#7a7865'], [0.9, 0.23, 0.72, 0.27, '#8d896f']] as [number, number, number, number, string][]) for (let k = 0; k < n; k++) { const q = ((k + 0.5) / n) * 6.2832; m.quad(p(k, f0, y0), p(k + 1, f0, y0), p(k + 1, f1, y1), p(k, f1, y1), tono(c, azar(k + y0), 0.08), [Math.cos(q), 0.15, Math.sin(q)]); }
    for (let k = 1; k + 1 < n; k++) m.tri(p(0, 0.72, 0.27), p(k, 0.72, 0.27), p(k + 1, 0.72, 0.27), '#96917a', ARRIBA); });
}

/** Remate de tapia vieja sin albardilla: cantos desiguales asentados con barro y cubiertos de musgo. `en` da el punto a la distancia a del arranque, g del eje y a la cota y. */
export function remateMusgo(m: Malla, L: number, ya: number, yb: number, grueso: number, sem: string, en: (a: number, g: number, y: number) => V3) {
  const h = grueso / 2, base = (a: number) => ya + ((yb - ya) * a) / L, N = (g: number): V3 => { const p = en(0, 0, 0), q = en(0, g, 0); return [q[0] - p[0], 0, q[2] - p[2]]; }, U: V3 = [en(1, 0, 0)[0] - en(0, 0, 0)[0], 0, en(1, 0, 0)[2] - en(0, 0, 0)[2]];
  // Cama de tierra y mortero viejo con el musgo a corros, no en franja.
  const verde = (x: number, t: number) => { const f = (z: number, q: number) => { const i = Math.floor(z), w = z - i, e = w * w * (3 - 2 * w); return azar(sem + q + 'g' + i) * (1 - e) + azar(sem + q + 'g' + (i + 1)) * e; }; return Math.max(0, Math.min(1, (0.65 * f(x * 1.1, t) + 0.35 * f(x * 4.7, t + 5) - 0.5) / 0.16)); };
  const TI = matiz('#54493a', 0.5, 0), VE = matiz('#53582f', 0.5, 0), nc = Math.max(1, Math.round(L / 0.14)), G: [number, number, number][] = [[-h, 0.002, 0], [-h * 0.45, 0.02, 0], [h * 0.45, 0.02, 1], [h, 0.002, 1]];
  m.con(MAT.barro, () => { for (let i = 0; i < nc; i++) for (let k = 0; k < 3; k++) { const x0 = (L * i) / nc, x1 = (L * (i + 1)) / nc, [ga, ha, ta] = G[k], [gb, hb, tb] = G[k + 1], c = (x: number, t: number) => TI.clone().lerp(VE, verde(x, t)), A = en(x0, ga, base(x0) + ha), B = en(x1, ga, base(x1) + ha), D = en(x1, gb, base(x1) + hb), E = en(x0, gb, base(x0) + hb); m.triC(A, B, D, [c(x0, ta), c(x1, ta), c(x1, tb)], ARRIBA); m.triC(A, D, E, [c(x0, ta), c(x1, tb), c(x0, tb)], ARRIBA); } });
  // Piedras del propio muro: pardas, bajas y angulosas, de contorno y tamaño muy distintos. Alguna cruza el muro de lado a lado.
  const PARDO = ['#5b4e3d', '#4a4136', '#665844', '#524c42', '#6e604c', '#574a3c', '#45403a'];
  const laja = (x0: number, x1: number, s0: number, s1: number, id: string) => {
    const r = (q: number) => azar(sem + id + '.' + q), n = 5 + Math.floor(r(1) * 3), alt = 0.018 + 0.034 * r(2), c = tono(PARDO[Math.floor(r(3) * PARDO.length)], r(4), 0.16), cx = (x0 + x1) / 2, cg = (s0 + s1) / 2, rx = (x1 - x0) / 2, rg = (s1 - s0) / 2, gi = r(5) * 1.2, ix = (r(6) - 0.5) * 0.035, ig = (r(7) - 0.5) * 0.03;
    // Vértices a ángulos desiguales, llevados hacia las esquinas de su sitio: caras rectas y no un óvalo.
    const V = Array.from({ length: n }, (_, z) => { const q = gi + ((z + 0.55 * (azar(sem + id + 'a' + z) - 0.5)) / n) * 6.2832, C = Math.cos(q), S = Math.sin(q), e = (0.8 + 0.26 * azar(sem + id + 'v' + z)) / Math.max(Math.abs(C), Math.abs(S), 0.78); return [C * e, S * e] as P2; });
    const p = (z: number, f: number, y: number): V3 => { const [C, S] = V[z % n], x = Math.max(0, Math.min(L, cx + C * rx * f)), g = Math.max(-h - 0.01, Math.min(h + 0.01, cg + S * rg * f)); return en(x, g, base(x) + y + (y > 0 ? C * ix + S * ig : 0)); };
    m.con(MAT.piedra, () => { for (let z = 0; z < n; z++) { const [C, S] = [V[z][0] + V[(z + 1) % n][0], V[z][1] + V[(z + 1) % n][1]], nn = N(S), y = Math.max(0.026, alt); m.quad(p(z, 1, -0.01), p(z + 1, 1, -0.01), p(z + 1, 0.88, y), p(z, 0.88, y), c, [U[0] * C + nn[0], 0.5, U[2] * C + nn[2]]); m.tri(p(z, 0.88, y), p(z + 1, 0.88, y), en(cx, cg, base(cx) + y + 0.006), c, ARRIBA); } });
  };
  for (let a = 0, i = 0; a < L - 0.06; i++) {
    const r = (q: number) => azar(sem + 'fila' + i + '.' + q), b = Math.min(L, a + 0.24 + 0.34 * r(1)), t = r(2);
    if (t < 0.22) laja(a, b, -h, h, 'x' + i);
    else { const g = (r(3) - 0.5) * h * 0.7, c = a + (b - a) * (0.35 + 0.3 * r(4)); const lado = (g0: number, g1: number, k: string, q: number) => { if (q < 0.5) laja(a, b, g0, g1, k + i); else { laja(a, c, g0, g1, k + 'a' + i); if (q < 0.88) laja(c, b, g0, g1, k + 'b' + i); } }; lado(-h, g, 'i', r(5)); lado(g, h, 'd', r(6)); }
    a = b;
  }
  // Musgo solo en los corros verdes, entre piedra y piedra.
  m.con(MAT.hoja, () => hojas(m, Math.round(L * 20), ya * 7 + L, 0.042, MUSGO, (r, t) => { let x = r * L, g = (t - 0.5) * grueso * 0.96; for (let k = 0; k < 5 && verde(x, g > 0 ? 1 : 0) < 0.5; k++) { x = azar(r * 53 + k * 7.1) * L; g = (azar(t * 47 + k * 3.3) - 0.5) * grueso * 0.96; } const y = verde(x, g > 0 ? 1 : 0) < 0.5 ? -0.03 : 0.024 + 0.014 * azar(r * 37 + t); return { p: en(x, g, base(x) + y), n: ARRIBA }; }));
}

/** Malla de sombreo atada a la valla: tela verde floja, con costuras, y los postes marcados por detrás. */
export function telaVerde(m: Malla, L: number, b0: number, b1: number, H: number, c: string, en: (a: number, g: number, y: number) => V3) {
  const v = Math.max(1, Math.ceil(L / 2.5)), n = v * 6, base = (a: number) => b0 + ((b1 - b0) * a) / L, cae = (a: number) => 0.05 * Math.abs(Math.sin((a / L) * v * Math.PI)), o = en(0, 0, 0), q = en(0, 1, 0), N: V3 = [q[0] - o[0], 0, q[2] - o[2]], F = [0, 0.34, 0.36, 0.7, 0.72, 1];
  m.con(MAT.liso, () => { for (let i = 0; i < n; i++) { const a = (L * i) / n, b = (L * (i + 1)) / n, y = (x: number, f: number) => base(x) + 0.03 + (H + 0.1 - cae(x)) * f; for (let k = 0; k < 5; k++) for (const s of [1, -1]) { const t = tono(c, azar(i * 7 + k), 0.05), w = k % 2 ? tono(c, 0, 0.12) : t; m.quad(en(a, 0.034 * s, y(a, F[k])), en(b, 0.034 * s, y(b, F[k])), en(b, 0.034 * s, y(b, F[k + 1])), en(a, 0.034 * s, y(a, F[k + 1])), w, [N[0] * s, 0, N[2] * s]); }
    } for (let i = 0; i <= v; i++) { const a = Math.min(L - 0.03, Math.max(0.03, (L * i) / v)); for (const s of [1, -1]) m.quad(en(a - 0.03, 0.044 * s, base(a)), en(a + 0.03, 0.044 * s, base(a)), en(a + 0.03, 0.044 * s, base(a) + H + 0.12), en(a - 0.03, 0.044 * s, base(a) + H + 0.12), '#335f54', [N[0] * s, 0, N[2] * s]); } });
}

export const TANDA2: Record<string, (m: Malla, d: Malla, P: Pared, o: Obra) => void> = { '3328905VM9632N_part1': mayor18, '3328512VM9632N_part1': mayor25, '3328511VM9632N_part1': mayor27, '3428204VM9632N_part1': trasHuerto, '3428914VM9632N_part1': mayor65, '3329606VM9632N_part1': real19, '3329607VM9632N_part1': real17 };
