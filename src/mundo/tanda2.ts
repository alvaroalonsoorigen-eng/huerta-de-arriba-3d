/** Segunda tanda de fachadas de calle Mayor y calle Real, leídas en Street View (marzo de 2025): Mayor 18, 25 y 65, Real 17 y 19, y el remate de la tapia de la huerta.
 *  Medidas: u desde la esquina izquierda vista desde la calle, h desde la acera. Las alturas de la foto se han llevado al alero medido por el láser. */
import { azar } from '../datos';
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

/** Mayor 18: revoco blanco viejo con el paño de mampostería a la vista, cerco de cemento en la ventana de la izquierda, ventanuco con marco de madera y portón de chapa con listones rojos. */
function mayor18(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [41.3, 85.9], [34.2, 77.6])) return;
  const C = new Cara(P, o), G = C.g(9.8), y = (h: number) => G + h, L = P.L;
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


/** Real 19: mortero pardo con las juntas fingidas en relieve, sillares en huecos y esquina, dintel (lleva una inscripción que no se lee con seguridad: no se dibuja), y costado de piedra revuelta con la franja clara arriba. */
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
  const cs = o.cortes ?? [], G = C.g(2.9), pu = cs.filter((h) => h.y0 < G + 0.5).sort((a, b) => b.b - b.a - (a.b - a.a))[0], alto = cs.filter((h) => h.y0 > G + 1.8).sort((a, b) => a.a - b.a)[0];
  const veda: Caja[] = cs.map((h) => ({ a: C.s(h.b) - 0.34, b: C.s(h.a) + 0.34, y0: h.y0 - 0.28, y1: h.y1 + 0.34 }));
  veda.push({ a: -1, b: 0.55, y0: 0, y1: 99 });
  if (alto) {
    // Piedras de la ventana alta: dintel de abajo, hilada de tres y sillar grande.
    const a = C.s(alto.b) - 0.42, b = Math.min(P.L - 0.04, C.s(alto.a) + 0.36), y = alto.y0 - 0.07;
    C.sillares(m, [[a, b, y - 0.4, y]], '#b3a78f', 0.018); C.sillares(m, [[a, a + 0.42, y - 0.62, y - 0.45], [a + 0.46, a + 1.05, y - 0.62, y - 0.45], [a + 1.09, b, y - 0.62, y - 0.45], [a + 0.08, b, y - 1.2, y - 0.67]], '#aa9f8b', 0.018);
    veda.push({ a: a - 0.05, b: b + 0.1, y0: y - 1.24, y1: y + 0.05 });
    d.con(MAT.plastico, () => { C.caja(d, b - 0.3, b - 0.06, y - 1.05, y - 0.62, 0.018, 0.11, '#d2d0c9'); C.caja(d, b - 0.022, b - 0.01, y - 1.3, yb, 0.009, 0.021, '#2a2724'); C.caja(d, 0.5, b - 0.01, y - 1.312, y - 1.3, 0.009, 0.021, '#2a2724'); });
  }
  if (pu) d.con(MAT.piedra, () => { const c = C.s((pu.a + pu.b) / 2) + 0.1; C.caja(d, c - 0.17, c + 0.17, pu.y1 + 0.03, pu.y1 + 0.2, 0.0, 0.045, '#b9b3a4'); });
  // Mortero pardo que tapa la piedra, sobre el que van las juntas.
  C.capa(m, [[0.45, C.g(0.45) - 0.1, yb - 0.04], [P.L * 0.5, C.g(P.L * 0.5) - 0.1, yb - 0.04], [P.L - 0.03, C.g(P.L) - 0.1, yb - 0.04]], 0.008, '#a39480', 3, 0, cs.map((h) => ({ a: C.s(h.b), b: C.s(h.a), y0: h.y0, y1: h.y1 })));
  // Juntas de cinta: red irregular de mortero levantado.
  const R = 0.3, dx = R * 1.75, dy = R * 1.5, V = (i: number, j: number, k: number): P2 => [i * dx + (j % 2 ? dx / 2 : 0) + (azar(i * 13.1 + j * 7.7 + k * 3) - 0.5) * 0.17, G + 1.1 + j * dy + (k ? R : 0) + (azar(i * 5.3 + j * 11.9 + k * 9) - 0.5) * 0.15];
  const libre = (p: P2) => p[0] > 0.5 && p[0] < P.L - 0.06 && p[1] > G + 0.95 && p[1] < yb - 0.1 && !veda.some((h) => p[0] > h.a && p[0] < h.b && p[1] > h.y0 && p[1] < h.y1);
  d.con(MAT.enfoscado, () => { for (let j = 0; j < 16; j++) for (let i = -1; i < 14; i++) { const par = j % 2 ? 1 : 0;
    // Vértice 0 abajo, 1 arriba de cada arista vertical; las otras dos van en diagonal a la hilera siguiente.
    const e: [P2, P2][] = [[V(i, j, 0), V(i, j, 1)], [V(i, j, 1), V(i + par, j + 1, 0)], [V(i, j, 1), V(i + par - 1, j + 1, 0)]];
    e.forEach(([A, B], k) => { if (azar(i * 3.7 + j * 9.1 + k * 5) < 0.14 || !libre(A) || !libre(B) || !libre([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2])) return; const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, w = 0.017, px = (-(B[1] - A[1]) / l) * w, py = ((B[0] - A[0]) / l) * w, c = tono('#aa9c88', azar(i + j * 4 + k), 0.08);
      for (const s of [1, -1]) d.quad(C.en(A[0], A[1], 0.022), C.en(B[0], B[1], 0.022), C.en(B[0] + px * s, B[1] + py * s, 0.004), C.en(A[0] + px * s, A[1] + py * s, 0.004), c, [P.nx - P.ux * px * s * 60, py * s * 60, P.nz - P.uz * px * s * 60]); }); } });
}

/** Real 17: jardinera de piedra con su arbusto redondo, murete y cancela de madera que cierran el paso entre el 17 y el 19, y buzón. */
function real17(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [23.7, -17.3], [28.2, -5.2])) return;
  const pd = o.cortes?.find((h) => h.paso && P.L - h.b > 9.5); if (pd) umbral17 = pd.y0 - 0.01;
  const C = new Cara(P, o), g = C.g(12.4), a = 11.75, b = P.L - 0.03, F = 1.1, yt = g + 0.45, PIEDRA = '#9c937c';
  const muro = (M: Malla, x0: number, z0: number, x1: number, z1: number, gr: number, y0: number, y1: number, c: string) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, vx = -uz, vz = ux, p = (s: number, t: number, y: number): V3 => [x0 + ux * s + vx * t, y, z0 + uz * s + vz * t], w = M.marco, h = gr / 2;
    M.marco = { ox: x0, oz: z0, ux, uz, tipo: 2, L: l }; for (const s of [h, -h]) M.quad(p(0, s, y0), p(l, s, y0), p(l, s, y1), p(0, s, y1), c, [vx * s, 0, vz * s]); M.marco = { ox: x0, oz: z0, ux: vx, uz: vz, tipo: 2, L: gr }; M.quad(p(0, -h, y0), p(0, h, y0), p(0, h, y1), p(0, -h, y1), c, [-ux, 0, -uz]); M.quad(p(l, -h, y0), p(l, h, y0), p(l, h, y1), p(l, -h, y1), c, [ux, 0, uz]); M.marco = w; M.con(MAT.piedra, () => M.quad(p(0, -h, y1), p(l, -h, y1), p(l, h, y1), p(0, h, y1), c, ARRIBA)); };
  const q = (u: number, v: number): P2 => { const e = C.en(u, 0, v); return [e[0], e[2]]; }, T = 0.2;
  for (const [A, B] of [[q(a + T / 2, 0), q(a + T / 2, F)], [q(a, F - T / 2), q(b, F - T / 2)], [q(b - T / 2, 0), q(b - T / 2, F)]]) { muro(m, ...A, ...B, T, g - 0.6, yt, PIEDRA); o.segs.push([...A, ...B]); }
  m.con(MAT.barro, () => m.quad(C.en(a + T, yt - 0.07, 0), C.en(b - T, yt - 0.07, 0), C.en(b - T, yt - 0.07, F - T), C.en(a + T, yt - 0.07, F - T), '#5d4a38', ARRIBA));
  { const e = q((a + b) / 2, 0.66); d.con(MAT.hoja, () => arbusto(d, e[0], yt + 0.55, e[1], 0.6, ['#4d6128', '#8a9440', '#a9a64a', '#667a33', '#c0b45c'], 1.5)); d.con(MAT.madera, () => { for (let k = 0; k < 5; k++) prisma(d, e[0] + (azar(k) - 0.5) * 0.16, e[1] + (azar(k + 9) - 0.5) * 0.16, 1, 0, 0.035, 0.035, yt - 0.1, yt + 0.4, '#5f5240'); });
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
  m.con(MAT.barro, () => m.quad(en(0, -h, ya + 0.004), en(L, -h, yb + 0.004), en(L, h, yb + 0.004), en(0, h, ya + 0.004), '#6a6442', ARRIBA));
  for (const [f0, f1, k] of [[-h, 0.02, 0], [0.02, h, 1]] as const) for (let a = 0, i = 0; a < L - 0.02; i++) {
    const r = (q: number) => azar(sem + k + 'm' + i + '.' + q), b = Math.min(L, a + 0.15 + 0.3 * r(1)), alt = 0.03 + 0.065 * r(2), v = r(3) < 0.5, s0 = f0 + (k ? 0 : (r(4) - 0.6) * 0.07), s1 = f1 + (k ? (r(4) - 0.4) * 0.07 : 0), c = tono(v ? ['#55543a', '#5e5b42', '#4e4f36'][Math.floor(r(5) * 3)] : ['#6a655a', '#5d5952', '#756c5b'][Math.floor(r(5) * 3)], r(6), 0.12);
    const p = (x: number, g: number, y: number) => en(x, g, base(x) + y), A = a + 0.008, B = b - 0.008;
    // Cada canto es un bolo de seis lados desiguales, algo girado y con la cara de arriba inclinada.
    const cx = (A + B) / 2, cg = (s0 + s1) / 2, rx = (B - A) / 2, rg = (s1 - s0) / 2, gi = r(9) * 0.9, aro = (z: number, f: number, y: number) => { const q = ((z % 6) / 6) * 6.2832 + gi, e = 1 + 0.18 * Math.abs(Math.sin(2 * q)), k = (0.86 + 0.26 * azar(sem + i + 'v' + (z % 6))) * f; return p(Math.max(0, Math.min(L, cx + Math.cos(q) * rx * e * k)), cg + Math.sin(q) * rg * e * k, y * (1 + (r(10) - 0.5) * 0.7 * Math.cos(q))); };
    m.con(v ? MAT.barro : MAT.piedra, () => {
      for (let z = 0; z < 6; z++) { const q = ((z + 0.5) / 6) * 6.2832 + gi, nn = N(Math.sin(q)); m.quad(aro(z, 1.04, -0.05), aro(z + 1, 1.04, -0.05), aro(z + 1, 0.8, alt), aro(z, 0.8, alt), c, [U[0] * Math.cos(q) + nn[0], 0.55, U[2] * Math.cos(q) + nn[2]]); }
      for (let z = 1; z < 5; z++) m.tri(aro(0, 0.8, alt), aro(z, 0.8, alt), aro(z + 1, 0.8, alt), c, ARRIBA);
    }); a = b;
  }
  m.con(MAT.hoja, () => hojas(m, Math.round(L * 22), ya * 7 + L, 0.05, MUSGO, (r, t) => ({ p: en(r * L, (t - 0.5) * grueso * 1.1, base(r * L) + 0.03 + 0.05 * azar(r * 91 + t)), n: ARRIBA })));
}

/** Malla de sombreo atada a la valla: tela verde floja, con costuras, y los postes marcados por detrás. */
export function telaVerde(m: Malla, L: number, b0: number, b1: number, H: number, c: string, en: (a: number, g: number, y: number) => V3) {
  const v = Math.max(1, Math.ceil(L / 2.5)), n = v * 6, base = (a: number) => b0 + ((b1 - b0) * a) / L, cae = (a: number) => 0.05 * Math.abs(Math.sin((a / L) * v * Math.PI)), o = en(0, 0, 0), q = en(0, 1, 0), N: V3 = [q[0] - o[0], 0, q[2] - o[2]], F = [0, 0.34, 0.36, 0.7, 0.72, 1];
  m.con(MAT.liso, () => { for (let i = 0; i < n; i++) { const a = (L * i) / n, b = (L * (i + 1)) / n, y = (x: number, f: number) => base(x) + 0.03 + (H + 0.1 - cae(x)) * f; for (let k = 0; k < 5; k++) for (const s of [1, -1]) { const t = tono(c, azar(i * 7 + k), 0.05), w = k % 2 ? tono(c, 0, 0.12) : t; m.quad(en(a, 0.034 * s, y(a, F[k])), en(b, 0.034 * s, y(b, F[k])), en(b, 0.034 * s, y(b, F[k + 1])), en(a, 0.034 * s, y(a, F[k + 1])), w, [N[0] * s, 0, N[2] * s]); }
    } for (let i = 0; i <= v; i++) { const a = Math.min(L - 0.03, Math.max(0.03, (L * i) / v)); for (const s of [1, -1]) m.quad(en(a - 0.03, 0.044 * s, base(a)), en(a + 0.03, 0.044 * s, base(a)), en(a + 0.03, 0.044 * s, base(a) + H + 0.12), en(a - 0.03, 0.044 * s, base(a) + H + 0.12), '#335f54', [N[0] * s, 0, N[2] * s]); } });
}

export const TANDA2: Record<string, (m: Malla, d: Malla, P: Pared, o: Obra) => void> = { '3328905VM9632N_part1': mayor18, '3328512VM9632N_part1': mayor25, '3328511VM9632N_part1': mayor27, '3428204VM9632N_part1': trasHuerto, '3428914VM9632N_part1': mayor65, '3329606VM9632N_part1': real19, '3329607VM9632N_part1': real17 };
