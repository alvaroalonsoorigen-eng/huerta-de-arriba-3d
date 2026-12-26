/** Sebastianas 28 y 34 a 46 y el soportal de Carretera 11: piezas propias leídas en la foto del Catastro (26 de febrero de 2015),
 *  rectificada sobre el ancho real de cada pared, y en la foto aérea libre de Commons (5 de julio de 2025), que manda cuando las dos no coinciden.
 *  `u` se mide desde la izquierda vista desde la calle; las alturas, sobre la acera. */
import { azar } from '../datos';
import { bajante, caja_, placa, type Hueco } from './carpinteria';
import type { Segmento } from './edificios';
import { Malla, MAT, matiz, type V3 } from './malla';
import type { Pared } from './pared';
import { tubo, voluta } from './mon/taller';
import { floresVentana, jardinera, maceta } from './maceteros';
import { aleroTeja, comba } from './esquina26';

export type ObraCasa = { g: (s: number) => number; ale: number; vuelo: number; segs: Segmento[]; cortes?: Hueco[] };
type P2 = [number, number];
const NEGRO = '#1f1e1d', CANTERA = '#b49c74', GRANATE = '#74262b';

const es = (P: Pared, a: P2, b: P2) => { const e = P.en(P.L, 0, 0), c = (x: number, z: number, q: P2) => Math.hypot(x - q[0], z - q[1]) < 0.3; return (c(P.x, P.z, a) && c(e[0], e[2], b)) || (c(P.x, P.z, b) && c(e[0], e[2], a)); };

/** Herramientas de una pared: todo en `u` y con la altura `y` absoluta. */
function taller(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  const L = P.L, n: V3 = [P.nx, 0, P.nz], g = (u: number) => o.g(L - u), e = (u: number, y: number, v: number): V3 => P.en(L - u, y, v);
  const caja = (M: Malla, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, c: string) => P.caja(M, L - u1, L - u0, y0, y1, v0, v1, c);
  const cara = (M: Malla, u0: number, u1: number, y0: number, y1: number, v: number, c: string) => P.plano(M, L - u1, L - u0, y0, y1, v, c);
  /** Hueco recortado cuyo centro está en `u`; si hay varios en vertical, el más cercano a la altura `y` sobre la acera. */
  const hueco = (u: number, y = 0) => (o.cortes ?? []).filter((h) => Math.abs(L - (h.a + h.b) / 2 - u) < 0.12).sort((a, b) => Math.abs(a.y0 - g(u) - y) - Math.abs(b.y0 - g(u) - y))[0] as Hueco | undefined;
  const hilo = (M: Malla, l: [number, number, number][], r: number, c = NEGRO, k = 4) => tubo(M, l.map(([u, y, v]) => e(u, y, v)), r, c, k);
  const rizo = (M: Malla, u: number, y: number, v: number, r: number, a0: number, giro: number, grosor = 0.006, c = NEGRO) => hilo(M, voluta(u, y, 0.006, r, a0, giro, 9).map(([a, b]) => [a, b, v]), grosor, c, 3);
  /** Pieza plana de contorno cualquiera (convexo) con su canto. */
  const pieza = (M: Malla, l: P2[], v: number, c: string, v0 = 0) => {
    const cu = l.reduce((t, q) => t + q[0], 0) / l.length, cy = l.reduce((t, q) => t + q[1], 0) / l.length;
    l.forEach((a, k) => { const b = l[(k + 1) % l.length]; M.tri(e(cu, cy, v), e(a[0], a[1], v), e(b[0], b[1], v), c, n);
      const mu = (a[0] + b[0]) / 2 - cu, my = (a[1] + b[1]) / 2 - cy; M.quad(e(a[0], a[1], v0), e(b[0], b[1], v0), e(b[0], b[1], v), e(a[0], a[1], v), c, [-P.ux * mu, my, -P.uz * mu]); });
  };
  /** Rosca de dovelas entre dos curvas, con su intradós. La tira de detrás hace de junta. */
  const rosca = (M: Malla, dentro: (t: number) => P2, fuera: (t: number) => P2, N: number, v: number, fondo: number, col: (k: number) => string, junta: string, j = 0.012) => {
    const T = 3, qd = (t: number, w: number, vv: number, c: string) => M.quad(e(...dentro(t), vv), e(...dentro(w), vv), e(...fuera(w), vv), e(...fuera(t), vv), c, n);
    for (let k = 0; k < N; k++) for (let i = 0; i < T; i++) {
      const a = (k + i / T) / N, b = (k + (i + 1) / T) / N, a1 = a + (i ? 0 : j), b1 = b - (i === T - 1 ? j : 0), c = col(k), p = dentro(a), q = dentro(b), r = fuera(a), s = fuera(b);
      qd(a1, b1, v, c); qd(a, b, v - 0.008, junta);
      M.quad(e(...p, -fondo), e(...q, -fondo), e(...q, v), e(...p, v), c, [P.ux * (p[1] - q[1]) * -1, -1, 0]);
      if (v > 0.02) M.quad(e(...r, 0), e(...s, 0), e(...s, v), e(...r, v), c, [0, 1, 0]);
    }
  };
  const num = (u: number, y: number, c: number, sale = 0) => placa(d, P, [{ a: L - u - 0.2, b: L - u + 0.2, y0: -999, y1: y - 0.26 }], c, 999, undefined, sale);
  /** Caja de contador: cuerpo, visor y pegatina azul. */
  const contador = (u0: number, u1: number, y0: number, y1: number, c = '#c9ccc8', f = 0.1) => { const w = u1 - u0, h = y1 - y0; d.con(MAT.plastico, () => { caja(d, u0, u1, y0, y1, 0, f, c); caja(d, u0 + w * 0.6, u0 + w * 0.86, y0 + h * 0.5, y0 + h * 0.82, f, f + 0.006, '#3a4042'); caja(d, u0 + w * 0.4, u0 + w * 0.68, y0 + h * 0.18, y0 + h * 0.38, f, f + 0.004, '#3f7fc0'); }); };
  /** Respiradero de tubo acodado con sombrerete de lamas. */
  const respiradero = (u: number, y: number, h: number) => d.con(MAT.plastico, () => { const c = '#eeeeea'; hilo(d, [[u, y, 0], [u, y + 0.01, 0.07], [u, y + 0.07, 0.1], [u, y + h, 0.1]], 0.045, c, 8); for (let k = 0; k < 3; k++) hilo(d, [[u, y + h - 0.13 + k * 0.05, 0.1], [u, y + h - 0.105 + k * 0.05, 0.1]], 0.062, k % 2 ? '#d6d6d2' : c, 8); });
  const canalon = (c: string, u0 = 0.02, u1 = L - 0.02) => m.con(MAT.metal, () => { const y = o.ale - 0.32 * o.vuelo - 0.2; caja(m, u0, u1, y, y + 0.1, o.vuelo + 0.01, o.vuelo + 0.12, c); });
  const cable = (l: [number, number, number][], r = 0.011) => d.con(MAT.plastico, () => hilo(d, l, r, '#1b1b1b', 4));
  /** Sillares a hiladas sobre la pared, que hace de junta; se recortan en los huecos y en las zonas `libre`. */
  const sillares = (cs: string[], alto: [number, number], ancho: [number, number], llaga: number, libre: [number, number, number, number][], pie?: { h: number; cs: string[] }) => m.con(MAT.piedra, () => {
    const no = [...(o.cortes ?? []).map((h): [number, number, number, number] => [L - h.b, L - h.a, h.y0, h.y1]), ...libre], sem = Math.round(P.x * 7);
    let y = Math.min(g(0.2), g(L - 0.2)) - 0.25;
    for (let f = 0; y < o.ale - 0.08; f++) {
      const y1 = Math.min(o.ale - 0.02, y + alto[0] + (alto[1] - alto[0]) * azar(sem + f * 7.1));
      let u = 0.01 - ancho[0] * (0.2 + 0.7 * azar(sem + f * 3.3));
      for (let k = 0; u < L - 0.02; k++) {
        const w = ancho[0] + (ancho[1] - ancho[0]) * azar(sem + f * 17 + k * 5.7), r = azar(sem + f * 31 + k * 2.3), lista = pie && y - g(Math.min(L, Math.max(0, u))) < pie.h ? pie.cs : cs;
        const c = matiz(lista[Math.floor(r * lista.length)], azar(sem + f * 5 + k * 13), 0.1).getStyle();
        let l: [number, number, number, number][] = [[Math.max(0.005, u + llaga / 2), Math.min(L - 0.005, u + w - llaga / 2), y + llaga / 2, y1 - llaga / 2]];
        for (const [a, b, h0, h1] of no) l = l.flatMap(([p, q, s, t]): [number, number, number, number][] => p >= b || q <= a || s >= h1 || t <= h0 ? [[p, q, s, t]] : [[p, Math.min(q, a), s, t], [Math.max(p, b), q, s, t], [Math.max(p, a), Math.min(q, b), s, Math.min(t, h0)], [Math.max(p, a), Math.min(q, b), Math.max(s, h1), t]]);
        for (const [p, q, s, t] of l) if (q - p > 0.03 && t - s > 0.03) cara(m, p, q, s, t, 0.012, c);
        u += w;
      }
      y = y1;
    }
  });
  return { L, g, e, n, caja, cara, hueco, hilo, rizo, pieza, rosca, num, contador, respiradero, canalon, cable, sillares };
}
type T = ReturnType<typeof taller>;

/** Sillares sueltos de un cerco: [u0, u1, y0, y1] sobre una base común. */
const cerco = (M: Malla, t: T, y: number, l: number[][], cs = CANTERA, v = 0.028) => M.con(MAT.piedra, () => l.forEach(([a, b, c, f], k) => t.caja(M, a, b, y + c, y + f, 0, v, matiz(cs, azar(k * 3.7 + a * 9 + t.L), 0.14).getStyle())));

/** Pie de la pared sin revoco: mampostería oscura con el borde de arriba roto. `libre` son tramos sin tocar y `ojo`, un hueco que hay que rodear. */
function descarnado(m: Malla, P: Pared, t: T, u0: number, u1: number, bajo: (u: number) => number, libre: number[][] = [], ojo?: number[]) {
  const q = P.en(0, 0, 0), N = Math.ceil((u1 - u0) / 0.16), antes = m.marco; m.marco = { ox: q[0], oz: q[2], ux: P.ux, uz: P.uz, tipo: 2, L: P.L, g: t.g(P.L - 0.2), g1: t.g(0.2) };
  const pano = (a: number, b: number, a0: number, b0: number, a1: number, b1: number) => m.quad(t.e(a, a0, 0.008), t.e(b, b0, 0.008), t.e(b, b1, 0.008), t.e(a, a1, 0.008), '#857b6b', t.n);
  for (let k = 0; k < N; k++) {
    const a = u0 + ((u1 - u0) * k) / N, b = u0 + ((u1 - u0) * (k + 1)) / N, me = (a + b) / 2; if (libre.some(([p, r]) => me > p && me < r)) continue;
    const y = (u: number, i: number) => t.g(u) + bajo(u) + (azar(i * 3.1 + P.x) - 0.5) * 0.3, a0 = t.g(a) - 0.3, b0 = t.g(b) - 0.3;
    if (ojo && b > ojo[0] && a < ojo[1]) { pano(a, b, a0, b0, ojo[2], ojo[2]); pano(a, b, ojo[3], ojo[3], y(a, k), y(b, k + 1)); } else pano(a, b, a0, b0, y(a, k), y(b, k + 1));
  }
  m.marco = antes;
}

/** 34: arco de dovelas grandes, ventana de sillares, hueco redondo y revoco descarnado. */
function casa34(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (es(P, [-46.5, -6.45], [-52.54, -12.79])) { const t = taller(m, d, P, o); // costado a la calle: la foto lo coge de refilón
    descarnado(m, P, t, 0.45, P.L - 0.05, (u) => 0.65 + 0.2 * Math.sin(u * 1.3)); return; }
  if (!es(P, [-51.29, -2.46], [-46.5, -6.45])) return;
  const t = taller(m, d, P, o), h = t.hueco(3.85); if (!h) return;
  const c = 3.85, R = 0.8, yc = h.y1 - R, y = h.y0, D = 0.3, cs = ['#9f8d6c', '#968667', '#a0947a', '#998866', '#97917f', '#9a8260', '#95866a'];
  caja_(m, P, h, D, '#8c7b60', '#2b2622', MAT.madera);
  m.con(MAT.piedra, () => {
    t.rosca(m, (a) => [c - Math.cos(Math.PI * a) * R, yc + Math.sin(Math.PI * a) * R], (a) => [c - Math.cos(Math.PI * a) * 1.42, yc + Math.sin(Math.PI * a) * 1.36], 7, 0.045, D, (k) => cs[k], '#857a66', 0.004);
    // Impostas y jambas.
    for (const [a, b, p, q, k] of [[2.5, 3.08, yc - 0.2, yc, 0], [4.62, 5.2, yc - 0.2, yc, 1]]) t.caja(m, a, b, p, q, -0.02, 0.075, cs[k + 2]);
    for (const [a, b, f0, f1, k] of [[2.1, 3.05, 0.72, 1, 1], [2.5, 3.05, -0.2, 0.72, 4], [4.65, 5.3, 0.62, 1, 4], [4.65, 5.12, -0.2, 0.62, 5]]) t.caja(m, a, b, y + (yc - 0.2 - y) * f0 + 0.006, y + (yc - 0.2 - y) * f1 - 0.006, 0, 0.04, cs[k]);
  });
  // Puerta: postigo de cuarterones grises, listones más rojos a los lados y chapa abajo.
  m.con(MAT.madera, () => { for (let k = 0; k < 8; k++) t.caja(m, c - R + k * 0.2 + 0.004, c - R + (k + 1) * 0.2 - 0.004, y + 0.9, h.y1 - 0.02, -D, -D + 0.03, ['#574c42', '#4d443c', '#5f5449'][k % 3]); });
  d.con(MAT.madera, () => {
    for (const [a, b] of [[3.5, 3.6], [4.22, 4.34]]) t.caja(d, a, b, y + 0.92, h.y1 - 0.12, -D + 0.03, -D + 0.05, '#7a5644');
    t.caja(d, 3.62, 4.2, y + 0.92, h.y1 - 0.06, -D + 0.03, -D + 0.045, '#77716a');
    for (const [a, b] of [[3.66, 3.88], [3.94, 4.16]]) for (const [f, k] of [[0.98, 1.3], [1.36, 1.72]]) { t.caja(d, a, b, y + f, y + k, -D + 0.045, -D + 0.052, '#544d46'); t.caja(d, a + 0.03, b - 0.03, y + f + 0.03, y + k - 0.03, -D + 0.052, -D + 0.064, '#7d766e'); }
  });
  m.con(MAT.metal, () => t.caja(m, c - R + 0.01, c + R - 0.01, y + 0.015, y + 0.92, -D, -D + 0.05, '#4e3932'));
  d.con(MAT.metal, () => { t.caja(d, 4.45, 4.51, y + 0.12, y + 0.18, -D + 0.05, -D + 0.054, '#241a17'); t.caja(d, c - R + 0.01, c + R - 0.01, y + 0.9, y + 0.925, -D + 0.05, -D + 0.058, '#4a2f27'); });
  // Ventana alta: cerco de sillares y contraventana de tablas.
  const w = t.hueco(3.76, 3.5);
  if (w) { const b = w.y0, a0 = P.L - w.b, a1 = P.L - w.a, H = w.y1 - w.y0;
    caja_(m, P, w, 0.24, '#9b8a6d', '#241f1b', MAT.madera);
    cerco(m, t, b, [[a0 - 0.35, a1 + 0.28, H, H + 0.34], [a0 - 0.5, a0, 0.3, H], [a0 - 0.36, a0, 0, 0.29], [a1, a1 + 0.42, 0.42, H], [a1, a1 + 0.34, 0, 0.41], [a0 - 0.4, a1 + 0.3, -0.42, 0], [a0 - 0.2, a1 + 0.26, -0.86, -0.43]], '#b09c78', 0.035);
    d.con(MAT.madera, () => { for (let k = 0; k < 5; k++) t.caja(d, a0 + 0.04 + k * ((a1 - a0 - 0.08) / 5) + 0.004, a0 + 0.04 + (k + 1) * ((a1 - a0 - 0.08) / 5) - 0.004, b + 0.03, b + H * 0.9, -0.22, -0.19, k % 2 ? '#4d4339' : '#5a4f44'); for (const u of [a0 + 0.14, a1 - 0.34]) t.caja(d, u, u + 0.2, b + 0.26, b + 0.48, -0.19, -0.175, '#6a5d50'); t.caja(d, a0 + 0.02, a1 - 0.02, b + H * 0.58, b + H * 0.66, -0.19, -0.16, '#685a4c'); });
    t.num(3.8, b - 0.6, 34, 0.036);
    const f = b - 0.85; t.contador(2.66, 2.93, f + 0.02, f + 0.36, '#8fa3b2', 0.12); d.con(MAT.plastico, () => t.caja(d, 2.95, 3.25, f + 0.04, f + 0.24, 0.035, 0.12, '#d8dad5'));
    t.cable([[2.62, o.ale - 0.25, 0.02], [2.62, f + 1, 0.02], [2.62, f - 0.04, 0.02], [2.72, f - 0.06, 0.03]]);
  }
  // Hueco pequeño dentro de un cerco redondo de piedra.
  const x = t.hueco(1.36, 1.1);
  if (x) { const cy = (x.y0 + x.y1) / 2; caja_(m, P, x, 0.25, '#6e6454', '#15120f', MAT.piedra);
    const lado = (a: number, r: number): P2 => { const cu = Math.cos(a), su = Math.sin(a), k = r ? r : 0.17 / Math.max(Math.abs(cu), Math.abs(su)); return [1.36 - cu * k, cy + su * k * 1.02]; };
    m.con(MAT.piedra, () => t.rosca(m, (q) => lado(q * 6.28319, 0), (q) => lado(q * 6.28319, 0.4), 6, 0.05, 0.1, (k) => ['#8f8470', '#9a8e78', '#857a68'][k % 3], '#5f574a', 0.006)); }
  // Sillares de la esquina con la iglesia, a medio tapar, y zócalo de hormigón.
  const ge = t.g(P.L - 0.3), alto = o.ale - ge;
  m.con(MAT.piedra, () => { for (let k = 0, f = 0.38; f < alto - 0.35; k++, f += 0.37) { const w2 = [0.72, 0.42, 0.95, 0.5][k % 4]; t.caja(m, P.L - w2, P.L - 0.002, ge + f, ge + f + 0.34, 0, 0.02, matiz(['#907a5c', '#857a68', '#998e78', '#866b50'][(k * 3) % 4], azar(k * 5.1), 0.1).getStyle()); } });
  m.con(MAT.hormigon, () => { t.caja(m, 5.16, P.L, ge - 0.3, ge + 0.2, 0, 0.09, '#8f8d85'); t.caja(m, 5.16, P.L, ge + 0.2, ge + 0.36, 0, 0.06, '#97958c'); });
  descarnado(m, P, t, 0.02, 5.1, (u) => (u < 1.7 ? 2.05 : 2.15 + 0.1 * Math.sin(u * 2)), [[2.5, 5.25]], x ? [1.04, 1.68, x.y0 - 0.1, x.y1 + 0.1] : undefined);
}

/** 36: el rincón del patio, con la puerta baja, dos ventanucos y el contador. */
function casa36(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-53.7, 0.3], [-51.1, -1.9])) return;
  const t = taller(m, d, P, o), h = t.hueco(1.0); if (!h) return;
  const y = h.y0, a = P.L - h.b, b = P.L - h.a;
  caja_(m, P, h, 0.2, '#8a7a62', '#1d1a18', MAT.madera);
  // Enfoscado ocre de la parte baja, con el borde roto; arriba queda la cal.
  m.con(MAT.enfoscado, () => { const N = 26, u = (k: number) => 1.55 + ((P.L - 1.56) * k) / N, z = (k: number) => t.g(u(k)) + 2.95 + 0.35 * Math.min(1, k / 9) + (azar(k * 4.3) - 0.5) * 0.12; for (let k = 0; k < N; k++) m.quad(t.e(u(k), t.g(u(k)) - 0.3, 0.008), t.e(u(k + 1), t.g(u(k + 1)) - 0.3, 0.008), t.e(u(k + 1), z(k + 1), 0.008), t.e(u(k), z(k), 0.008), '#988869', t.n); });
  cerco(m, t, y, [[0.08, 1.66, 2.0, 2.48], [b, b + 0.62, 1.5, 1.98], [b, b + 0.4, 0.85, 1.48], [b, b + 0.55, -0.1, 0.83], [0.02, a, -0.1, 0.95], [0.02, a, 0.97, 1.98]], '#8c7d62');
  d.con(MAT.metal, () => { for (let k = 1; k < 6; k++) t.hilo(d, [[a + ((b - a) * k) / 6, y + 1, -0.12], [a + ((b - a) * k) / 6, y + 1.95, -0.12]], 0.008, '#3a3531'); t.caja(d, a, b, y + 1, y + 1.04, -0.14, -0.1, '#3a3531'); });
  m.con(MAT.tela, () => { const N = 6; for (let k = 0; k < N; k++) { const p = a + ((b - a) * k) / N, q = a + ((b - a) * (k + 1)) / N, v = (i: number) => -0.1 + (i % 2 ? 0.035 : 0); m.quad(t.e(p, y + 0.02, v(k)), t.e(q, y + 0.02, v(k + 1)), t.e(q, y + 1.02, v(k + 1)), t.e(p, y + 1.02, v(k)), k % 2 ? '#8b9390' : '#99a19d', t.n); } });
  t.num(1.25, y + 2.24, 36, 0.03);
  for (const [u, f] of [[0.98, 4], [1.08, 5.55]]) { const w = t.hueco(u, f); if (!w) continue; const p = P.L - w.b, q = P.L - w.a, H = w.y1 - w.y0;
    caja_(m, P, w, 0.22, '#8f7d60', '#1a1715', MAT.vidrio); d.con(MAT.madera, () => { t.caja(d, p, p + 0.04, w.y0, w.y1, -0.2, -0.16, '#4a3c30'); t.caja(d, q - 0.04, q, w.y0, w.y1, -0.2, -0.16, '#4a3c30'); });
    cerco(m, t, w.y0, f < 5 ? [[p - 0.16, q + 0.2, H, H + 0.36], [p - 0.3, p, 0, H - 0.01], [q, q + 0.26, 0, H - 0.01], [p - 0.14, q + 0.18, -0.34, -0.01], [p - 0.18, q + 0.12, -0.7, -0.36], [p - 0.1, q + 0.15, -1.06, -0.72]] : [[p - 0.4, p, -0.02, H + 0.04], [q, q + 0.24, -0.02, H + 0.04], [p - 0.1, q + 0.02, -0.24, -0.03]], '#988a6e'); }
  // Contador, cable y bajante blanca junto al 34.
  const gc = t.g(2.3); t.contador(2.17, 2.42, gc + 1.5, gc + 2.1, '#d9dbd6');
  t.cable([[2.36, gc + 2.1, 0.02], [2.4, gc + 3.6, 0.02], [2.52, gc + 5, 0.02], [2.6, gc + 5.12, 0.03], [2.76, gc + 5.06, 0.02], [2.78, o.ale - 0.35, 0.02]], 0.014);
  bajante(m, P, 0.09, t.g(P.L - 0.1) + 0.05, o.ale - 0.35, '#e3e5e4');
}

/** 38: sillería de llaga clara, ventana en ele con antepecho de forja y alero granate. La cochera, lisa y oscura, es la de 2025. */
function casa38(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  const patio = es(P, [-54.2, -0.4], [-51, 4.9]), frente = es(P, [-39.6, 3.8], [-43.2, 1.24]);
  if (!patio && !frente && !es(P, [-51, 4.9], [-43.2, 1.24])) return;
  const t = taller(m, d, P, o), L = P.L;
  // Alero cerrado, pintado de granate.
  m.con(MAT.enfoscado, () => { const yb = o.ale - 0.5, yf = o.ale - 0.32 * o.vuelo - 0.2, v = o.vuelo; m.quad(t.e(0, yb, 0.02), t.e(L, yb, 0.02), t.e(L, yf - 0.02, v), t.e(0, yf - 0.02, v), '#7d2f31', [P.nx * 0.6, -0.8, P.nz * 0.6]); m.quad(t.e(0, yf - 0.02, v), t.e(L, yf - 0.02, v), t.e(L, yf + 0.14, v), t.e(0, yf + 0.14, v), '#7d2f31', t.n); for (const u of [0, L]) m.tri(t.e(u, yb, 0.02), t.e(u, yf - 0.02, v), t.e(u, yf + 0.12, 0.02), '#6f292b', [P.ux * (u ? -1 : 1), 0, P.uz * (u ? -1 : 1)]); });
  t.canalon('#8b9092'); if (!patio && !frente) return;
  if (patio) { // Tejadillo de teja con tornapunta: la foto enseña sus dos extremos y el cierre acristalado de la izquierda.
    const a = 0.35, b = 3.9, y = t.g(2) + 2.85, F = 0.75;
    m.con(MAT.barro, () => m.quad(t.e(a, y + 0.06, F), t.e(b, y + 0.06, F), t.e(b, y + 0.36, 0), t.e(a, y + 0.36, 0), '#8f4a36', [P.nx * 0.3, 1, P.nz * 0.3]));
    d.con(MAT.barro, () => { for (let u = a + 0.1; u < b; u += 0.2) t.hilo(d, [[u, y + 0.36, 0], [u, y + 0.06, F + 0.03]], 0.07, matiz('#9c4f38', azar(u * 9), 0.14).getStyle(), 6); });
    m.con(MAT.enfoscado, () => { t.caja(m, a, b, y - 0.03, y + 0.05, 0, F, '#e4e4de'); });
    const h = t.g(0.7); // puerta acristalada con visillo y dos peldaños blancos: la foto solo deja ver su canto, el ancho es estimado
    m.con(MAT.hormigon, () => { t.caja(m, 0.2, 1.3, h - 0.3, h + 0.17, 0, 0.62, '#dcdcd6'); t.caja(m, 0.25, 1.25, h + 0.17, h + 0.34, 0, 0.32, '#dcdcd6'); });
    m.con(MAT.vidrio, () => t.cara(m, 0.35, 1.15, h + 0.36, h + 2.5, 0.012, '#7d8587')); d.con(MAT.tela, () => t.cara(d, 0.42, 1.08, h + 0.95, h + 2.44, 0.016, '#d5d5cf'));
    m.con(MAT.plastico, () => { for (const [q, r] of [[0.3, 0.38], [1.12, 1.2], [0.72, 0.78]]) t.caja(m, q, r, h + 0.34, h + 2.55, 0, 0.05, '#ecece8'); for (const [f, k] of [[0.34, 0.9], [2.47, 2.55]]) t.caja(m, 0.3, 1.2, h + f, h + k, 0, 0.05, '#ecece8'); });
    d.con(MAT.metal, () => { for (const u of [a + 0.06, b - 0.08]) t.hilo(d, [[u, y - 0.03, F - 0.1], [u, y - 0.5, 0]], 0.014, '#8b9092'); });
    return;
  }
  const v = t.hueco(1.5, 3.7), G = t.hueco(2.63), p = t.hueco(0.72); if (!v || !G || !p) return;
  const v0 = L - v.b, v1 = L - v.a, g0 = L - G.b, g1 = L - G.a, c0 = 1.25, cs = ['#a69c88', '#aea38d', '#9d9587', '#a89a7d', '#a5a093', '#b3a993', '#9d8f76'], tono = (k: number) => matiz(cs[(k * 3) % cs.length], azar(k * 2.9), 0.1).getStyle();
  t.sillares(cs, [0.24, 0.36], [0.34, 0.85], 0.032, [[v0 - 0.12, v1 + 0.12, v.y1, v.y1 + 0.33], [g0 - 0.1, g1 + 0.08, G.y1, G.y1 + 0.33], [0.2, 1.24, p.y1, p.y1 + 0.42]]);
  m.con(MAT.piedra, () => {
    for (const [a, b, y, N] of [[v0 - 0.12, v1 + 0.12, v.y1, 5], [g0 - 0.1, g1 + 0.08, G.y1, 7]]) for (let k = 0; k < N; k++) { // dintel recto de dovelas abiertas hacia arriba
      const x = (f: number, q: number) => { const c = (a + b) / 2, w = (b - a) / 2; return c + (f * 2 - 1) * (w - (q ? 0 : 0.1)); }, j = 0.012;
      t.pieza(m, [[x(k / N, 0) + j, y + 0.005], [x((k + 1) / N, 0) - j, y + 0.005], [x((k + 1) / N, 1) - j, y + 0.32], [x(k / N, 1) + j, y + 0.32]], 0.016, tono(k + N), 0); }
    // Dintel de la puerta: banda rehundida con la inscripción gastada, que la foto no deja leer.
    t.caja(m, 0.22, 1.22, p.y1, p.y1 + 0.21, 0, 0.02, '#b3a994'); t.caja(m, 0.22, 1.22, p.y1 + 0.235, p.y1 + 0.41, 0, 0.018, '#aca08a');
  });
  d.con(MAT.piedra, () => { for (let k = 0; k < 26; k++) { const u = 0.32 + 0.8 * azar(k * 3.7), y = p.y1 + 0.06 + 0.09 * azar(k * 5.9), w = 0.012 + 0.035 * azar(k * 1.7); t.cara(d, u, u + w, y, y + 0.012 + 0.02 * azar(k * 8.3), 0.0215, '#8d836f'); } });
  t.num(0.7, p.y1 + 0.33, 38, 0.02);
  // Ventana en ele: media con antepecho de sillería y puerta de balcón a la derecha.
  const y = v.y0, ym = y + 1.05;
  caja_(m, P, v, 0.22, '#a99d86', '#e9e9e4', MAT.persiana);
  m.con(MAT.piedra, () => { t.caja(m, v0, c0, y, ym - 0.05, -0.22, 0.012, '#aca08a'); t.caja(m, v0, c0 + 0.02, ym - 0.05, ym, -0.22, 0.03, '#c2b8a2'); t.caja(m, c0, v1, y - 0.05, y + 0.01, -0.22, 0.04, '#c2b8a2'); });
  m.con(MAT.plastico, () => { t.caja(m, c0, c0 + 0.06, y, v.y1, -0.21, -0.15, '#f1f1ee'); t.caja(m, v0, v1, v.y1 - 0.06, v.y1, -0.21, -0.15, '#f1f1ee'); });
  d.con(MAT.metal, () => { const z = 0.05, a = c0 + 0.03, b = v1 - 0.03, w = b - a; for (const f of [0.02, 0.18, 0.97, 1.0]) t.caja(d, a, b, y + f, y + f + 0.018, z - 0.012, z + 0.012, NEGRO);
    for (let k = 0; k <= 9; k++) t.hilo(d, [[a + (w * k) / 9, y + 0.02, z], [a + (w * k) / 9, y + 1, z]], k % 9 ? 0.007 : 0.012);
    for (const [q, f] of [[0.17, 0.82], [0.83, 0.82], [0.17, 0.32], [0.83, 0.32], [0.5, 0.68], [0.5, 0.52]]) for (const s of [-1, 1]) for (const r of [-1, 1]) t.rizo(d, a + w * q + s * 0.035, y + f + r * 0.04, z + 0.008, 0.03, s > 0 ? Math.PI : 0, 1.1 * s * r);
    t.rizo(d, a + 0.12, y + 0.1, z, 0.05, 0, 1); t.rizo(d, b - 0.12, y + 0.1, z, 0.05, Math.PI, -1); });
  floresVentana(m, d, t.e((c0 + v1) / 2, y + 0.012, -0.07), [P.nx, P.nz], v1 - c0 - 0.1, 0.14, { planta: 'geranio', porte: 0.24, sem: 31, flor: ['#c8202c', '#b81a26'] }, { h: 0.12, c: '#7d4634' });
  // Tiesto colgado de una cadena, delante de la media ventana.
  { const q: [number, number, number] = [v0 + 0.16, ym + 0.12, 0.13]; maceta(m, d, t.e(...q), { r: 0.085, h: 0.12, mat: 'barro' }, { planta: 'geranio', porte: 0.13, sem: 41, flor: ['#d8707c'] }); d.con(MAT.metal, () => { t.hilo(d, [[q[0], q[1] + 0.1, q[2]], [q[0], v.y1 + 0.02, q[2]]], 0.004); t.hilo(d, [[q[0], v.y1 + 0.02, 0], [q[0], v.y1 + 0.02, q[2]]], 0.007); }); }
  // Cochera de cuatro hojas de chapa nervada, gris pizarra en 2025.
  caja_(m, P, G, 0.2, '#a99d86', '#2d3338', MAT.metal, '#8f8a80');
  m.con(MAT.metal, () => { for (let k = 0; k < 4; k++) { const a = g0 + ((g1 - g0) * k) / 4 + 0.008, b = g0 + ((g1 - g0) * (k + 1)) / 4 - 0.008; for (const [q, r] of [[a, a + 0.05], [b - 0.05, b]]) t.caja(m, q, r, G.y0 + 0.02, G.y1 - 0.01, -0.2, -0.15, '#262b30'); t.caja(m, a, b, G.y1 - 0.07, G.y1 - 0.01, -0.2, -0.15, '#262b30'); t.caja(m, a, b, G.y0 + 0.02, G.y0 + 0.09, -0.2, -0.15, '#262b30'); } });
  d.con(MAT.metal, () => { for (let k = 0; k < 4; k++) { const a = g0 + ((g1 - g0) * k) / 4 + 0.06, w = (g1 - g0) / 4 - 0.12; for (let i = 0; i < 6; i++) t.caja(d, a + (w * i) / 6 + 0.01, a + (w * (i + 0.55)) / 6 + 0.01, G.y0 + 0.09, G.y1 - 0.07, -0.2, -0.178, '#363d43'); } t.caja(d, (g0 + g1) / 2 + 0.02, (g0 + g1) / 2 + 0.05, G.y0 + 0.95, G.y0 + 1.08, -0.15, -0.12, '#8a8d8f'); });
  // Bajante blanca de la esquina y cables bajo el alero.
  bajante(m, P, 0.09, t.g(L - 0.1) + 0.05, o.ale - 0.45, '#e2e3e1');
  for (const k of [0, 1, 2]) t.cable([[1.2, o.ale - 0.56 - k * 0.025, 0.03], [3.9, o.ale - 0.56 - k * 0.03, 0.03], [4.0, o.ale - 0.85 - k * 0.03, 0.03], [L - 0.02, o.ale - 0.9 - k * 0.03, 0.04]], 0.012);
}

/** 40: rejas, balcón de barrotes curvos y los recercados granates de la foto de 2025. */
function casa40(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-37.8, 7.8], [-39.6, 3.9])) return;
  const t = taller(m, d, P, o), L = P.L, r = t.hueco(1.38, 1), b = t.hueco(1.97, 2.6), a = t.hueco(1.95, 5.6), p = t.hueco(3.36);
  if (r) { const y0 = r.y0, y1 = r.y1, u0 = L - r.b, u1 = L - r.a, z = 0.1; // reja volada con tres triángulos de volutas
    d.con(MAT.metal, () => { for (const f of [y0 + 0.1, y1 - 0.08]) { t.caja(d, u0 - 0.12, u1 + 0.12, f, f + 0.02, z - 0.01, z + 0.01, NEGRO); for (const u of [u0 - 0.11, u1 + 0.1]) t.hilo(d, [[u, f + 0.01, 0], [u, f + 0.01, z]], 0.009); }
      const N = 11, w = u1 - u0 + 0.2; for (let k = 0; k <= N; k++) t.hilo(d, [[u0 - 0.1 + (w * k) / N, y0 - 0.02, z], [u0 - 0.1 + (w * k) / N, y1 + 0.03, z]], 0.008);
      for (const f of [0.2, 0.5, 0.8]) { const c = u0 + (u1 - u0) * f, q = y0 + 0.62; t.hilo(d, [[c - 0.13, q - 0.22, z + 0.012], [c, q, z + 0.012], [c + 0.13, q - 0.22, z + 0.012]], 0.007); for (const s of [-1, 1]) { t.rizo(d, c + s * 0.075, q - 0.25, z + 0.012, 0.055, s > 0 ? 0 : Math.PI, -s); t.rizo(d, c + s * 0.03, q + 0.03, z + 0.012, 0.025, 0, s); } } });
    m.con(MAT.barro, () => t.caja(m, u0 - 0.02, u1 + 0.02, y0 - 0.05, y0 + 0.01, -0.1, 0.06, '#7c3a33')); floresVentana(m, d, t.e((u0 + u1) / 2, y0 + 0.012, -0.015), [P.nx, P.nz], u1 - u0, 0.13, { planta: 'geranio', porte: 0.26, sem: 4, flor: ['#c8202c', '#b81a26', '#d8323a'] }, { h: 0.12, c: '#8a4a34' }); }
  if (b) { const y = b.y0, u0 = L - b.b, u1 = L - b.a; // antepecho con los barrotes abombados
    d.con(MAT.metal, () => { for (const f of [0.1, 0.88, 1.0]) t.hilo(d, [[u0 - 0.06, y + f, 0.03], [u1 + 0.06, y + f, 0.03]], 0.011); for (const f of [0.1, 0.88, 1.0]) for (const u of [u0 - 0.06, u1 + 0.06]) t.caja(d, u - 0.022, u + 0.022, y + f - 0.022, y + f + 0.022, 0, 0.05, NEGRO);
      for (let k = 0; k < 7; k++) { const u = u0 + 0.06 + ((u1 - u0 - 0.12) * k) / 6; t.hilo(d, [[u, y + 0.1, 0.03], [u, y + 0.2, 0.1], [u, y + 0.34, 0.12], [u, y + 0.6, 0.06], [u, y + 0.88, 0.03]], 0.0075); } });
    floresVentana(m, d, t.e((u0 + u1) / 2, y + 0.012, -0.06), [P.nx, P.nz], u1 - u0, 0.13, { planta: 'geranio', porte: 0.24, sem: 9, flor: ['#e0788a', '#e88f9c', '#d45f78'] }, { h: 0.12, c: '#8a4a34' }); }
  if (a) { const u0 = L - a.b, u1 = L - a.a; m.con(MAT.enfoscado, () => { t.caja(m, u0, u0 + 0.02, a.y0, a.y1, -0.17, 0.004, GRANATE); t.caja(m, u1 - 0.02, u1, a.y0, a.y1, -0.17, 0.004, GRANATE); t.caja(m, u0, u1, a.y0, a.y0 + 0.02, -0.17, 0.004, GRANATE); });
    d.con(MAT.metal, () => t.hilo(d, [[u0 - 0.05, a.y0 + 0.14, 0.03], [u1 + 0.08, a.y0 + 0.14, 0.03]], 0.009)); floresVentana(m, d, t.e((u0 + u1) / 2, a.y0 + 0.022, -0.07), [P.nx, P.nz], u1 - u0, 0.12, { planta: 'geranio', porte: 0.2, sem: 15, flor: ['#c8202c', '#b81a26'] }, { h: 0.11, c: '#8a4a34' }); }
  if (p) { const y = p.y0, u1 = L - p.a, u0 = L - p.b;
    // Paño granate entre la puerta y la bajante, y murete bajo de la esquina.
    m.con(MAT.enfoscado, () => { t.caja(m, u1 + 0.02, L - 0.01, y - 0.3, p.y1 + 0.17, 0, 0.018, GRANATE); t.caja(m, L - 0.4, L - 0.02, t.g(L - 0.2) - 0.3, t.g(L - 0.2) + 0.32, 0, 0.3, GRANATE); });
    m.con(MAT.hormigon, () => t.caja(m, L - 0.4, L - 0.02, t.g(L - 0.2) + 0.32, t.g(L - 0.2) + 0.35, 0, 0.31, '#9a968c'));
    // Jardinera de barro sobre el murete, con mata verde sin flor.
    jardinera(m, d, t.e(L - 0.24, t.g(L - 0.2) + 0.35, 0.16), [P.nx, P.nz], { w: 0.34, f: 0.17, h: 0.15, mat: 'barro' }, { planta: 'geranio', flor: [], porte: 0.2, sem: 22 });
    d.con(MAT.plastico, () => { t.caja(d, u1 + 0.02, u1 + 0.24, y + 1.42, y + 1.76, 0.018, 0.12, '#232323'); t.caja(d, u1 + 0.05, u1 + 0.21, y + 1.66, y + 1.69, 0.12, 0.124, '#4a4a4a'); });
    t.num((u0 + u1) / 2 + 0.05, p.y1 + 0.27, 40, 0.004); }
  const g = t.g(2.6); t.contador(2.52, 2.74, g + 1.35, g + 1.9, '#e2e4e0'); t.respiradero(2.6, g + 2.12, 0.38); t.respiradero(2.93, t.g(2.9) + 4.95, 0.36);
  d.con(MAT.plastico, () => t.caja(d, 3.68, 3.84, t.g(3.7) + 4.88, t.g(3.7) + 5.06, 0, 0.012, '#6d4a3c'));
  t.canalon('#5a5450');
}

/** 42: reja de volutas con corona, dos antepechos labrados, contador, respiradero y bajante negra. */
function casa42(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-36.1, 11.2], [-37.8, 7.8])) return;
  const t = taller(m, d, P, o), L = P.L, r = t.hueco(1, 0.7), b = t.hueco(1.78, 2.55), a = t.hueco(1.83, 5.35), p = t.hueco(2.93);
  if (r) { const z = 0.09, y0 = r.y0 - 0.12, y1 = r.y1 + 0.1, u0 = L - r.b - 0.12, u1 = L - r.a + 0.12, c = (u0 + u1) / 2, w = 0.1;
    d.con(MAT.metal, () => {
      const marco = (i: number) => { t.hilo(d, [[u0 + i, y0 + i, z], [u1 - i, y0 + i, z]], 0.008); t.hilo(d, [[u0 + i, y1 - i, z], [u1 - i, y1 - i, z]], 0.008); t.hilo(d, [[u0 + i, y0 + i, z], [u0 + i, y1 - i, z]], 0.008); t.hilo(d, [[u1 - i, y0 + i, z], [u1 - i, y1 - i, z]], 0.008); };
      marco(0); marco(w); for (const u of [u0, u1]) for (const y of [y0 + 0.05, y1 - 0.05]) t.hilo(d, [[u, y, 0], [u, y, z]], 0.01);
      for (let k = 1; k < 9; k++) t.hilo(d, [[u0 + w + ((u1 - u0 - 2 * w) * k) / 9, y0 + w, z], [u0 + w + ((u1 - u0 - 2 * w) * k) / 9, y1 - w, z]], 0.007);
      const my = (y0 + y1) / 2; for (const u of [u0 + w / 2, u1 - w / 2]) for (const s of [-1, 1]) { t.rizo(d, u, my + s * 0.05, z, 0.045, s * 1.57, 1.1); t.hilo(d, [[u - w / 2, my + s * 0.1, z], [u + w / 2, s > 0 ? y1 - w : y0 + w, z]], 0.005); t.rizo(d, u, s > 0 ? y1 - 0.05 : y0 + 0.05, z, 0.04, 0, 1.2); }
      for (const y of [y0 + w / 2, y1 - w / 2]) for (const s of [-1, 1]) { t.rizo(d, c + s * 0.05, y, z, 0.045, s > 0 ? 0 : Math.PI, 1.1); t.hilo(d, [[c + s * 0.1, y - w / 2, z], [s > 0 ? u1 - w : u0 + w, y + w / 2, z]], 0.005); t.rizo(d, c + s * 0.42, y, z, 0.04, 0, 1.2); }
      // Corona de arriba y corazón del centro.
      for (const s of [-1, 1]) { t.hilo(d, [[c + s * ((u1 - u0) / 2 - 0.02), y1 + 0.03, z], [c + s * 0.2, y1 + 0.13, z]], 0.007); t.rizo(d, c + s * ((u1 - u0) / 2 - 0.05), y1 + 0.05, z, 0.045, 0, 1.2); t.rizo(d, c + s * 0.14, y1 + 0.07, z, 0.055, s > 0 ? 0 : Math.PI, 1.2); t.rizo(d, c + s * 0.05, my + 0.06, z + 0.01, 0.05, s > 0 ? Math.PI : 0, -1.2 * s); t.rizo(d, c + s * 0.05, my - 0.07, z + 0.01, 0.045, s > 0 ? Math.PI : 0, 1.2 * s); }
      t.hilo(d, Array.from({ length: 13 }, (_, k) => [c + 0.07 * Math.cos((k * Math.PI) / 6), y1 + 0.09 + 0.07 * Math.sin((k * Math.PI) / 6), z]), 0.007);
    }); }
  if (b) { const y = b.y0 + 0.03, u0 = L - b.b + 0.02, u1 = L - b.a - 0.02, w = u1 - u0, z = 0.02;
    d.con(MAT.metal, () => { for (const f of [0, 0.22, 0.72, 1.0]) t.caja(d, u0, u1, y + f, y + f + 0.014, z - 0.01, z + 0.01, NEGRO); for (let k = 0; k <= 7; k++) t.hilo(d, [[u0 + (w * k) / 7, y, z], [u0 + (w * k) / 7, y + 1, z]], 0.008);
      for (let k = 0; k < 7; k++) { const c = u0 + (w * (k + 0.5)) / 7; t.rizo(d, c, y + 0.07, z, 0.045, 0, 1.2); t.rizo(d, c, y + 0.16, z, 0.04, 3.14, 1.2); t.hilo(d, [[c - w / 14, y + 0.98, z], [c, y + 0.76, z], [c + w / 14, y + 0.98, z]], 0.005); } }); }
  if (a) { const y = a.y0 + 0.02, u0 = L - a.b + 0.02, u1 = L - a.a - 0.02, w = u1 - u0, z = 0.02;
    d.con(MAT.metal, () => { for (const f of [0, 0.29]) t.caja(d, u0, u1, y + f, y + f + 0.014, z - 0.01, z + 0.01, NEGRO); for (let k = 0; k <= 5; k++) t.hilo(d, [[u0 + (w * k) / 5, y, z], [u0 + (w * k) / 5, y + 0.3, z]], 0.007);
      for (let k = 0; k < 5; k++) { const c = u0 + (w * (k + 0.5)) / 5; for (const s of [-1, 1]) { t.rizo(d, c + s * 0.045, y + 0.21, z, 0.045, s > 0 ? Math.PI : 0, -1.2 * s); t.hilo(d, [[c + s * 0.09, y + 0.2, z], [c + s * 0.05, y + 0.09, z], [c, y + 0.02, z]], 0.006); } } }); }
  if (p) { const y = p.y0, u0 = L - p.b, u1 = L - p.a, D = 0.22; // en 2025, hoja lisa gris azulada
    caja_(m, P, p, D, '#e7eaec', '#7488a0', MAT.metal, '#a8a69e'); m.con(MAT.metal, () => { t.caja(m, u0, u0 + 0.05, y, p.y1, -D, -D + 0.06, '#66798f'); t.caja(m, u1 - 0.05, u1, y, p.y1, -D, -D + 0.06, '#66798f'); t.caja(m, u0, u1, p.y1 - 0.05, p.y1, -D, -D + 0.06, '#66798f'); });
    d.con(MAT.metal, () => { t.caja(d, u1 - 0.14, u1 - 0.1, y + 0.95, y + 1.12, -D, -D + 0.02, '#2f3338'); t.caja(d, u1 - 0.24, u1 - 0.1, y + 1.04, y + 1.06, -D + 0.04, -D + 0.055, '#2f3338'); }); t.num((u0 + u1) / 2 + 0.03, p.y1 + 0.2, 42); }
  const g = t.g(2.1); t.contador(1.92, 2.36, g + 1.47, g + 1.82, '#dadcd8', 0.05); t.respiradero(2.12, g + 2.18, 0.36);
  // Bajante negra con su arqueta blanca y el mazo de cables que baja del alero.
  bajante(m, P, L - 0.07, t.g(0.1) + 0.25, o.ale - 0.35, '#26282a'); m.con(MAT.enfoscado, () => t.caja(m, 0.0, 0.2, t.g(0.1) - 0.2, t.g(0.1) + 0.28, 0, 0.16, '#e9ebeb')); d.con(MAT.plastico, () => t.caja(d, 0.07, 0.13, t.g(0.1) + 0.1, t.g(0.1) + 0.16, 0.16, 0.165, '#33373a'));
  const y = o.ale - 0.45; for (const k of [0, 1, 2]) t.cable([[0.14 + k * 0.025, y - 1.15, 0.03], [0.15 + k * 0.025, y - 0.7, 0.03], [0.3 + k * 0.03, y - 0.3 - k * 0.03, 0.03], [0.65, y - 0.08 - k * 0.03, 0.03], [1.2, y - k * 0.03, 0.03], [L, y + 0.02 - k * 0.03, 0.03]], 0.013);
  t.cable([[L - 0.02, y, 0.02], [L - 0.02, t.g(L) + 2.55, 0.02], [L - 0.07, t.g(L) + 2.45, 0.02], [L - 0.14, t.g(L) + 2.47, 0.03]]);
  // Tendedero.
  d.con(MAT.metal, () => { for (const u of [0.22, L - 0.2]) { t.hilo(d, [[u, g + 4.1, 0], [u, g + 4.1, 0.3]], 0.008, '#b9bcbc'); t.hilo(d, [[u, g + 3.95, 0], [u, g + 4.1, 0.22]], 0.006, '#b9bcbc'); } for (const v of [0.14, 0.28]) t.hilo(d, [[0.22, g + 4.1, v], [L / 2, g + 4.06, v], [L - 0.2, g + 4.1, v]], 0.0025, '#c9cccc', 3); });
  t.canalon('#3a3634');
}

/** 44: sillería de junta rosada, puerta en arco rebajado, escudo sobre la ventana y contador. El farol y la bajante están en detalles.ts. */
function casa44(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-34.3, 15.1], [-36.1, 11.2])) return;
  const t = taller(m, d, P, o), L = P.L, p = t.hueco(2.02), w = t.hueco(1.97, 3.55); if (!p || !w) return;
  const u0 = L - p.b, u1 = L - p.a, W = u1 - u0, F = 0.2, y = p.y0, cs = ['#d6c8aa', '#d0c0a0', '#dacdb2', '#cbbb9e', '#d3c4a2', '#d8cdb8'], pie = ['#b9a27c', '#c0aa86', '#ad9672', '#c4b292'];
  t.sillares(cs, [0.27, 0.4], [0.4, 0.95], 0.018, [], { h: 1.15, cs: pie });
  m.con(MAT.piedra, () => t.rosca(m, (f) => [u0 + W * f, p.y1 - F + F * (1 - (2 * f - 1) ** 2)], (f) => [u0 - 0.24 + (W + 0.48) * f, p.y1 + 0.3 + 0.1 * (1 - (2 * f - 1) ** 2) - 0.12 * Math.abs(2 * f - 1) ** 6], 5, 0.018, 0.2, (k) => cs[(k * 2) % 6], '#c4a794', 0.008));
  // Hoja: tablones claros abajo, vidrio oscuro en el postigo y largueros rojizos.
  const D = 0.2; caja_(m, P, p, D, '#cbb999', '#3a2a1c', MAT.madera, '#a39c90');
  m.con(MAT.madera, () => { const x = [0.01, 0.2, 0.39, 0.6, 0.8, 0.99]; for (let k = 0; k < 5; k++) t.caja(m, u0 + W * x[k] + 0.003, u0 + W * x[k + 1] - 0.003, y + 0.02, y + 1.24, -D, -D + 0.04, ['#a8723f', '#bb8c57', '#c39a66', '#b98a55', '#a56c3a'][k]);
    for (const [a, b] of [[0.01, 0.3], [0.72, 0.99]]) t.caja(m, u0 + W * a, u0 + W * b, y + 1.25, p.y1, -D, -D + 0.04, '#94562c'); t.caja(m, u0 + W * 0.3, u0 + W * 0.72, p.y1 - 0.09, p.y1, -D, -D + 0.04, '#94562c'); });
  m.con(MAT.vidrio, () => t.cara(m, u0 + W * 0.3, u0 + W * 0.72, y + 1.25, p.y1 - 0.09, -D + 0.012, '#191d20'));
  d.con(MAT.madera, () => { for (const [a, b] of [[0.06, 0.25], [0.77, 0.94]]) { t.caja(d, u0 + W * a, u0 + W * b, y + 1.32, y + 1.62, -D + 0.04, -D + 0.046, '#7a4522'); t.caja(d, u0 + W * a + 0.03, u0 + W * b - 0.03, y + 1.35, y + 1.59, -D + 0.046, -D + 0.058, '#9c5d31'); } t.caja(d, u0 + W * 0.28, u0 + W * 0.74, y + 1.215, y + 1.255, -D + 0.04, -D + 0.055, '#8a4f28'); });
  d.con(MAT.metal, () => { for (const u of [u0 + 0.12, u1 - 0.12]) { t.caja(d, u - 0.08, u + 0.08, y + 1.0, y + 1.03, -D + 0.04, -D + 0.05, '#2a2522'); t.hilo(d, [[u, y + 1.02, -D + 0.05], [u, y + 0.96, -D + 0.07], [u, y + 0.9, -D + 0.05]], 0.007); } });
  // Ventana de dos hojas con visillo.
  const a = L - w.b, b = L - w.a, H = w.y1 - w.y0, c = (a + b) / 2, V = 0.14, M = '#6b3522'; caja_(m, P, w, V, '#cbb999', '#262b30', MAT.vidrio);
  m.con(MAT.madera, () => { for (const [q, r] of [[a, a + 0.055], [c - 0.04, c + 0.04], [b - 0.055, b]]) t.caja(m, q, r, w.y0, w.y1, -V, -V + 0.06, M); for (const f of [0, H - 0.06]) t.caja(m, a, b, w.y0 + f, w.y0 + f + 0.06, -V, -V + 0.06, M); });
  d.con(MAT.madera, () => t.caja(d, a, b, w.y0 + H * 0.6, w.y0 + H * 0.6 + 0.035, -V, -V + 0.05, M));
  d.con(MAT.tela, () => { for (const [q, r] of [[a + 0.06, c - 0.045], [c + 0.045, b - 0.06]]) { t.cara(d, q, r, w.y0 + 0.07, w.y1 - 0.07, -V + 0.005, '#c9ccca'); t.cara(d, q + (r - q) * 0.4, q + (r - q) * 0.62, w.y0 + 0.07, w.y0 + H * 0.4, -V + 0.007, '#8d9192'); } });
  // Escudo tallado: contorno, cruz de particiones y las bandas del cuartel de abajo a la derecha, lo único que se distingue.
  const e0 = w.y1 + 0.06, k = 0.24, cu = 1.96, S = '#cdbfa3', S2 = '#bfb091', borde: P2[] = [[-k, 0.64], [k, 0.64], [k, 0.27], [k * 0.86, 0.14], [k * 0.5, 0.04], [0, 0], [-k * 0.5, 0.04], [-k * 0.86, 0.14], [-k, 0.27]].map(([p2, q]): P2 => [cu + p2, e0 + q]);
  m.con(MAT.piedra, () => t.pieza(m, borde, 0.04, S, 0));
  d.con(MAT.piedra, () => { const z = 0.045; t.hilo(d, [...borde, borde[0]].map(([p2, q]) => [p2, q, z]), 0.016, S2, 6); t.caja(d, cu - 0.01, cu + 0.01, e0 + 0.03, e0 + 0.62, 0.04, 0.052, S2); t.caja(d, cu - k + 0.02, cu + k - 0.02, e0 + 0.33, e0 + 0.35, 0.04, 0.052, S2); for (const f of [0.12, 0.2, 0.28]) t.hilo(d, [[cu + 0.02, e0 + f - 0.05, z], [cu + k * 0.86, e0 + Math.min(0.32, f + 0.07), z]], 0.011, S2, 4); });
  t.num(2.02, y + 2.62, 44, 0.015); { const g = t.g(0.6); t.contador(0.33, 0.8, g + 1.25, g + 1.8, '#b9cad6'); }
  t.cable([[0.34, t.g(0.3) + 4.45, 0.02], [0.35, t.g(0.3) + 3, 0.02], [0.37, t.g(0.3) + 2.68, 0.02], [0.43, t.g(0.3) + 2.64, 0.03], [0.48, t.g(0.3) + 2.75, 0.03]]);
  t.cable([[2.72, o.ale - 0.25, 0.02], [2.72, p.y1 + 0.1, 0.02]], 0.006); t.canalon('#2b2b2b');
}

/** 46: jambas de sillar, cortina delante de la puerta, tres huecos altos y reja de volutas. El zócalo azulado de 2015 ya no estaba en 2025. */
function casa46(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-29.9, 24.5], [-34.3, 15.1])) return;
  const t = taller(m, d, P, o), L = P.L, p = t.hueco(2.47), v = t.hueco(2.5, 3.8), w = t.hueco(6.25, 3.55), r = t.hueco(7.45, 0.3);
  if (p) { const y = p.y0, u0 = L - p.b, u1 = L - p.a, H = p.y1 - y, D = 0.24, K = '#70432a';
    cerco(m, t, y, [[u0 - 0.28, u1 + 0.3, H, H + 0.3], [u0 - 0.32, u0, -0.2, 0.5], [u0 - 0.26, u0, 0.51, 1.12], [u0 - 0.34, u0, 1.13, H - 0.01], [u1, u1 + 0.3, -0.2, 0.6], [u1, u1 + 0.24, 0.61, 1.2], [u1, u1 + 0.33, 1.21, H - 0.01]], '#a8936c');
    caja_(m, P, p, D, '#9c8967', '#1d2124', MAT.vidrio, '#9b9488');
    m.con(MAT.madera, () => { const c = (u0 + u1) / 2; for (const [a, b] of [[u0, c], [c, u1]]) { for (const [q, s] of [[a, a + 0.08], [b - 0.08, b]]) t.caja(m, q + 0.004, s - 0.004, y + 0.02, p.y1, -D, -D + 0.06, K); t.caja(m, a + 0.08, b - 0.08, y + 0.02, y + 0.72, -D, -D + 0.045, K); t.caja(m, a + 0.08, b - 0.08, p.y1 - 0.08, p.y1, -D, -D + 0.06, K); } });
    d.con(MAT.metal, () => { const c = (u0 + u1) / 2; for (const [a, b] of [[u0 + 0.08, c - 0.08], [c + 0.08, u1 - 0.08]]) for (let k = 1; k < 5; k++) t.hilo(d, [[a + ((b - a) * k) / 5, y + 0.72, -D + 0.03], [a + ((b - a) * k) / 5, p.y1 - 0.08, -D + 0.03]], 0.008, '#4a3a30'); });
    // Cortina de rayas, corrida hacia la izquierda.
    m.con(MAT.tela, () => { const a = u0 + 0.05, b = u0 + (u1 - u0) * 0.76, n = 14; for (let k = 0; k < n; k++) { const s = a + ((b - a) * k) / n, q = k % 2 ? 0.025 : 0; t.caja(m, s, s + (b - a) / n, y + 0.06, p.y1 - 0.03, -0.09 + q, -0.07 + q, ['#9a8558', '#7d6c47', '#937e53'][k % 3]); } });
    t.num((u0 + u1) / 2 + 0.03, p.y1 + 0.17, 46, 0.03);
    const g = t.g(3.4); t.contador(3.28, 3.48, g + 2.05, g + 2.43, '#aab0b2'); t.cable([[3.54, o.ale - 0.3, 0.02], [3.55, g + 3.4, 0.02], [3.53, g + 2, 0.02], [3.4, g + 1.98, 0.03], [3.2, g + 1.96, 0.04], [3.18, g + 1.8, 0.04]]); }
  if (v) { const a = L - v.b, b = L - v.a, H = v.y1 - v.y0; cerco(m, t, v.y0, [[a - 0.28, b + 0.3, H, H + 0.32], [a - 0.34, a, 0, H - 0.01], [b, b + 0.34, 0.2, H - 0.01], [b, b + 0.26, 0, 0.19], [a - 0.24, b + 0.24, -0.46, -0.01], [a - 0.3, b + 0.28, -0.86, -0.47], [a - 0.16, b + 0.12, -1.18, -0.87]], '#a8936c'); }
  if (w) { const a = L - w.b, b = L - w.a, H = w.y1 - w.y0; cerco(m, t, w.y0, [[a - 0.16, b + 0.22, H, H + 0.34], [a - 0.22, a, 0, H - 0.01], [b, b + 0.24, 0, H - 0.01], [a - 0.2, b + 0.24, -0.42, -0.01], [a - 0.2, b + 0.34, -0.92, -0.43]], '#a29377'); }
  if (r) { const u0 = L - r.b, u1 = L - r.a, y0 = r.y0, y1 = r.y1, z = -0.05, W = u1 - u0;
    d.con(MAT.metal, () => { for (const f of [y0 + 0.12, y1 - 0.12]) t.caja(d, u0, u1, f, f + 0.014, z - 0.012, z + 0.012, NEGRO); for (let k = 1; k < 9; k++) t.hilo(d, [[u0 + (W * k) / 9, y0, z], [u0 + (W * k) / 9, y1, z]], 0.008); for (const q of [1.5, 7.5]) for (let k = 0; k < 5; k++) { const y = y0 + 0.26 + ((y1 - y0 - 0.5) * k) / 4; t.rizo(d, u0 + (W * q) / 9, y, z, 0.05, k % 2 ? 0 : 3.14, 1.2); } }); }
  // Dos tendederos cortos bajo los huecos altos (2025).
  d.con(MAT.metal, () => { for (const [u, h] of [[2.45, 3.2], [6.95, 3.35]]) { const y = t.g(u) + h; t.hilo(d, [[u, y, 0], [u, y, 0.42]], 0.009, '#dcdedd'); t.hilo(d, [[u, y - 0.16, 0], [u, y, 0.26]], 0.007, '#dcdedd'); } });
  t.canalon('#dfe1df');
}

/** Escudo de piedra tallado: campo abombado, reborde y piezas gastadas. `c` es su centro y `y` su punta; las piezas no se leen en la foto, solo la partición y las bandas. */
export function blason(m: Malla, d: Malla, e: T['e'], P: Pared, c: number, y: number, z: number, k: number) {
  const t = { e, n: [P.nx, 0, P.nz] as V3, hilo: (_: Malla, l: [number, number, number][], r: number, cc: string, _n: number) => tubo(d, l.map((q) => e(...q)), r, cc, 6) }, col = (i: number) => matiz(['#a98a58', '#b0925f', '#9c7e50', '#a5875a'][i % 4], azar(i * 4.3), 0.12).getStyle(), O2 = '#8a6d42';
  const E = ([[-0.17, 0.4], [-0.06, 0.375], [0, 0.4], [0.06, 0.375], [0.17, 0.4], [0.172, 0.2], [0.15, 0.1], [0.085, 0.03], [0, 0], [-0.085, 0.03], [-0.15, 0.1], [-0.172, 0.2]] as P2[]).map(([u, h]): P2 => [c + u, y + h * k]), cy = y + 0.22 * k, ab = (u: number, h: number) => z + 0.05 - 0.55 * (u - c) ** 2 - 0.25 * (h - cy) ** 2;
    m.con(MAT.piedra, () => { E.forEach((A, i) => { const B = E[(i + 1) % E.length], M = (T: P2, f: number): P2 => [c + (T[0] - c) * f, cy + (T[1] - cy) * f], ho = (T: P2): V3 => t.e(T[0], T[1], ab(...T)), mu = (A[0] + B[0]) / 2 - c, mh = (A[1] + B[1]) / 2 - cy, g = (f: number): V3 => [-P.ux * mu * f + P.nx, mh * f, -P.uz * mu * f + P.nz];
      m.tri(t.e(c, cy, ab(c, cy)), ho(M(A, 0.5)), ho(M(B, 0.5)), col(1), g(0.6)); m.quad(ho(M(A, 0.5)), ho(M(B, 0.5)), ho(M(B, 0.86)), ho(M(A, 0.86)), col(1), g(1.4));
      // Reborde del escudo y su canto hasta el fondo del panel.
      const s = 0.016, R = (T: P2, f: number): V3 => { const v = M(T, f); return t.e(v[0], v[1], ab(...v) + s); }; m.quad(ho(M(A, 0.86)), ho(M(B, 0.86)), R(B, 0.88), R(A, 0.88), O2, [P.ux * mu * 3, -mh * 3, P.uz * mu * 3]); m.quad(R(A, 0.88), R(B, 0.88), R(B, 1), R(A, 1), col(2), t.n); m.quad(R(A, 1), R(B, 1), t.e(B[0], B[1], z), t.e(A[0], A[1], z), O2, [-P.ux * mu, mh, -P.uz * mu]); }); });
    d.con(MAT.piedra, () => { const v = (u: number, h: number, s = 0.004): [number, number, number] => [c + u, y + h * k, ab(c + u, y + h * k) + s], li = (l: P2[], r: number, cc = col(3)) => t.hilo(d, l.map(([u, h]) => v(u, h)), r, cc, 6);
      li([[0, 0.05], [0, 0.35]], 0.009); li([[-0.14, 0.21], [0.14, 0.21]], 0.009); for (const h of [0.07, 0.115, 0.16]) li([[0.012, h], [0.12, h + 0.035]], 0.008); for (const h of [0.25, 0.29, 0.33]) li([[-0.12, h], [-0.02, h]], 0.007); li([[0.07, 0.24], [0.07, 0.33]], 0.012); li([[0.04, 0.29], [0.1, 0.29]], 0.01); li([[-0.07, 0.08], [-0.1, 0.13], [-0.05, 0.17], [-0.02, 0.12], [-0.07, 0.08]], 0.008); });
}

/** 28, la casa del escudo: dintel con el escudo tallado en relieve, antepecho moldurado, puerta de chapa con lamas, ventana baja de cerco blanco, poyos, contadores, cables, canalón y alero de teja en escalera.
 *  Donde no coinciden manda 2025: piedra rejuntada en vez de encalada y persianas pardas en vez de verdes. Las medidas salen de la de 2015.
 *  Fotos: Catastro (26 de febrero de 2015) y Street View (marzo de 2025). */
function casa28(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-61.9, -19.3], [-57.9, -26.4])) return;
  const t = taller(m, d, P, o), L = P.L, w = t.hueco(6.35, 3.5), p = t.hueco(6.45), b = t.hueco(2.8, 2.1), q = t.hueco(3.95, 1), O = ['#a98a58', '#b0925f', '#9c7e50', '#a5875a'], col = (k: number) => matiz(O[k % 4], azar(k * 4.3), 0.12).getStyle();
  // Banda de revoco rosado bajo el alero, con el borde comido.
  m.con(MAT.enfoscado, () => { const n = 34, y = (u: number) => o.ale - 0.62 - 0.14 * azar(Math.round(u * 9)) - 0.1 * Math.sin(u * 1.3) - 0.9 * Math.max(0, Math.min(1, (u - 7.35) / 0.3)), libre = (u: number) => !w || u < L - w.b - 0.5 || u > L - w.a + 0.5; for (let k = 0; k < n; k++) { const a = (L * k) / n, e = (L * (k + 1)) / n, f = libre(a) && libre(e) ? 0 : 0.42; m.quad(t.e(a, y(a) + f, 0.009), t.e(e, y(e) + f, 0.009), t.e(e, o.ale - 0.05, 0.009), t.e(a, o.ale - 0.05, 0.009), matiz('#d9cbbb', azar(k * 3.3), 0.05).getStyle(), t.n); } });
  if (w) { const a = L - w.b, e = L - w.a, c = (a + e) / 2, y = w.y1, H = Math.min(0.56, o.ale - 0.12 - y), z = 0.05, k = H / 0.56;
    // Cerco: dos jambas por lado, dintel de una pieza, repisa con dos molduras y sillar de debajo.
    cerco(m, t, w.y0, [[a - 0.27, a, 0, 0.36], [a - 0.25, a, 0.37, y - w.y0], [e, e + 0.26, 0, 0.44], [e, e + 0.24, 0.45, y - w.y0]], O[0], 0.035);
    m.con(MAT.piedra, () => { t.caja(m, a - 0.3, e + 0.3, y, y + H, 0, z, col(1)); t.caja(m, a - 0.33, e + 0.36, w.y0 - 0.1, w.y0, -0.12, 0.13, col(2)); t.caja(m, a - 0.3, e + 0.33, w.y0 - 0.15, w.y0 - 0.1, 0, 0.09, col(3)); t.caja(m, a - 0.29, e + 0.32, w.y0 - 0.22, w.y0 - 0.15, 0, 0.06, col(0)); t.caja(m, a - 0.36, e + 0.34, w.y0 - 0.46, w.y0 - 0.23, 0, 0.03, col(5)); t.caja(m, c - 1.05, e + 0.9, w.y0 - 0.78, w.y0 - 0.48, 0, 0.022, '#a59880'); });
    // Panel rehundido: filete en los cuatro lados, escudo abombado en medio y labor gastada a los costados.
    const x0 = a - 0.25, x1 = e + 0.25, h0 = y + 0.05 * k, h1 = y + H - 0.05 * k;
    m.con(MAT.piedra, () => { for (const [q0, q1, r0, r1] of [[x0, x1, h1 - 0.035, h1], [x0, x1, h0, h0 + 0.03], [x0, x0 + 0.035, h0 + 0.03, h1 - 0.035], [x1 - 0.035, x1, h0 + 0.03, h1 - 0.035]]) t.caja(m, q0, q1, r0, r1, z, z + 0.022, col(1)); });
    blason(m, d, t.e, P, c, y + 0.075 * k, z, k);
    d.con(MAT.piedra, () => {
      // Labor de los costados: hojas y roleos que la foto solo deja ver como bultos.
      for (const s of [-1, 1]) { const u0 = c + s * 0.36, h = (f: number) => y + f * k; t.rizo(d, u0 - s * 0.06, h(0.34), z + 0.008, 0.07, s > 0 ? 0 : Math.PI, s * 1.4, 0.013, col(3)); t.rizo(d, u0 + s * 0.05, h(0.2), z + 0.008, 0.075, s > 0 ? Math.PI : 0, -s * 1.4, 0.013, col(2)); t.hilo(d, [[u0 - s * 0.12, h(0.12), z + 0.006], [u0, h(0.27), z + 0.014], [u0 + s * 0.11, h(0.4), z + 0.006]], 0.013, col(1), 6); } });
  }
  // Ventana alta de la izquierda: sillares alternos y antepecho de forja a ras.
  if (b) { const a = L - b.b, e = L - b.a, H = b.y1 - b.y0; cerco(m, t, b.y0, [[a - 0.24, e + 0.26, H, H + 0.36], ...[0, 1, 2, 3].flatMap((k) => [[a - (k % 2 ? 0.2 : 0.3), a, (H * k) / 4 + 0.004, (H * (k + 1)) / 4 - 0.004], [e, e + (k % 2 ? 0.28 : 0.2), (H * k) / 4 + 0.004, (H * (k + 1)) / 4 - 0.004]]), [a - 0.2, e + 0.2, -0.13, -0.004]], '#ab8f68'); }
  // Puerta de barrotes oscuros con dintel y jambas de sillar.
  if (p) { const y = p.y0, u0 = L - p.b, u1 = L - p.a, H = p.y1 - y, D = 0.22;
    cerco(m, t, y, [[u0 - 0.42, u0 + 0.62, H, H + 0.42], [u0 + 0.63, u1 + 0.44, H, H + 0.4], [u0 - 0.4, u0, -0.25, 0.42], [u0 - 0.32, u0, 0.43, 0.98], [u0 - 0.42, u0, 0.99, 1.5], [u0 - 0.36, u0, 1.51, H - 0.01], [u1, u1 + 0.42, -0.25, 0.5], [u1, u1 + 0.36, 0.51, 1.12], [u1, u1 + 0.46, 1.13, 1.62], [u1, u1 + 0.38, 1.63, H - 0.01]], '#c3b294', 0.026);
    caja_(m, P, p, D, '#8f8068', '#12110f', MAT.liso, '#8b867a'); m.con(MAT.piedra, () => t.caja(m, u0 - 0.06, u1 + 0.06, y - 0.3, y + 0.03, -D, 0.05, '#8d877b'));
    // Hoja de 2025: chapa lisa abajo, lamas verticales arriba y un poste pardo a la izquierda.
    m.con(MAT.metal, () => { t.caja(m, u0, u0 + 0.13, y, p.y1, -D, -0.05, '#5b5348'); t.caja(m, u0 + 0.13, u1, y + 0.03, y + 0.98, -D, -D + 0.05, '#a29782'); t.caja(m, u0 + 0.13, u1, y + 0.98, y + 1.03, -D, -D + 0.07, '#8d836f'); t.caja(m, u0 + 0.13, u1, p.y1 - 0.05, p.y1, -D, -D + 0.07, '#7b7262'); t.caja(m, u0 + 0.13, u1, y + 1.03, p.y1 - 0.05, -D, -D + 0.02, '#4c463c'); });
    d.con(MAT.metal, () => { const N = 11, w0 = u0 + 0.15, w = (u1 - w0) / N; for (let k = 0; k < N; k++) t.caja(d, w0 + w * k, w0 + w * (k + 0.62), y + 1.03, p.y1 - 0.05, -D + 0.02, -D + 0.05, matiz('#8a806c', azar(k * 3), 0.06).getStyle()); t.caja(d, u0 + 0.17, u0 + 0.27, y + 0.9, y + 0.96, -D + 0.05, -D + 0.08, '#c9c4b6'); t.caja(d, (u0 + u1) / 2 + 0.06, (u0 + u1) / 2 + 0.2, y + 1.07, y + 1.12, -D + 0.05, -D + 0.09, '#5f6f86'); });
    // Poyos de sillar a los dos lados de la puerta.
    m.con(MAT.piedra, () => { const g = (u: number) => t.g(u) + 0.29; t.caja(m, u0 - 1.02, u0 - 0.24, g(5.1) - 0.4, g(5.1) + 0.33, 0, 0.42, '#7d725f'); t.caja(m, u0 - 1.06, u0 - 0.2, g(5.1) + 0.33, g(5.1) + 0.43, 0, 0.47, '#887c66'); t.caja(m, u1 + 0.16, u1 + 0.62, g(7.5) - 0.4, g(7.5) + 0.36, 0, 0.44, '#83775f'); }); }
  // Ventana baja con reja: cerco de losas blancas y repisa de dos gruesos.
  if (q) { const a = L - q.b, e = L - q.a, H = q.y1 - q.y0; cerco(m, t, q.y0, [[a - 0.24, e + 0.24, H, H + 0.27], ...[0, 1].flatMap((k) => [[a - 0.24, a, (H * k) / 2 + 0.003, (H * (k + 1)) / 2 - 0.003], [e, e + 0.24, (H * k) / 2 + 0.003, (H * (k + 1)) / 2 - 0.003]])], '#ded8ca', 0.022);
    m.con(MAT.piedra, () => { t.caja(m, a - 0.26, e + 0.26, q.y0 - 0.09, q.y0, -0.1, 0.07, '#d9d2c2'); t.caja(m, a - 0.14, e + 0.16, q.y0 - 0.2, q.y0 - 0.09, 0, 0.05, '#a3957d'); }); }
  { const g = t.g(5); t.contador(4.86, 5.2, g + 1.88, g + 2.2, '#d9dad5', 0.12); const h = t.g(7.7); t.contador(7.52, 7.9, h + 1.72, h + 2.05, '#d9dad5', 0.12);
    d.con(MAT.enfoscado, () => { t.caja(d, 4.86, 5.04, g + 2.3, g + 2.44, 0, 0.07, '#dcdbd4'); }); }
  // Alero de teja en escalera, canalón pardo con su cuello de cisne y mazo de cables con la acometida.
  aleroTeja(m, d, P, o, 0, 0); t.canalon('#5a4a3e');
  { const y = o.ale; m.con(MAT.metal, () => t.hilo(m, [[L - 0.62, y - 0.3, o.vuelo + 0.05], [L - 0.62, y - 0.5, o.vuelo + 0.03], [L - 0.5, y - 0.6, o.vuelo - 0.06], [L - 0.2, y - 0.68, 0.14], [L - 0.06, y - 0.85, 0.09]], 0.05, '#4a3a30', 8)); }
  const h = t.g(6.8); for (const k of [0, 1, 2]) t.cable(Array.from({ length: 16 }, (_, i): [number, number, number] => [0.1 + ((L - 0.2) * i) / 15, o.ale - 0.56 - k * 0.035 - 0.035 * Math.abs(Math.sin(i * 1.9 + k)), 0.04]), 0.012);
  for (const k of [0, 1]) t.cable([[7.33 + k * 0.03, o.ale - 0.55, 0.03], [7.35 + k * 0.03, h + 4, 0.03], [7.34 + k * 0.03, h + 2.98, 0.035], [7.36 + k * 0.03, h + 2.5, 0.04]], 0.011);
  t.cable([[7.34, h + 2.98, 0.035], [6.9, h + 2.96, 0.03], [5.75, h + 2.93, 0.03], [5.62, h + 2.88, 0.03], [5.58, h + 2.7, 0.035], [5.52, h + 2.6, 0.04]], 0.011);
  // Mazo gordo y cuatro cables finos hasta el costado de la 32.
  const A = t.e(L - 0.05, o.ale - 0.3, 0.2), B: V3 = [-55.5, 2.35, -16.95]; d.con(MAT.plastico, () => { comba(d, A, B, 0.35, 0.03); comba(d, [A[0], A[1] - 0.05, A[2]], [B[0], B[1] + 0.02, B[2]], 0.36, 0.022, '#2b2a29');
    for (const k of [0, 1, 2, 3]) comba(d, t.e(L - 0.1, o.ale - 0.62 - k * 0.16, 0.08), [-57.2 - k * 0.35, 1.75 - k * 0.07, -15.2 - k * 0.33], 0.22 + 0.05 * k, k < 2 ? 0.012 : 0.007); });
}

/** Carretera 11: soportal de arco rebajado de ladrillo, con la puerta verde al fondo, a la izquierda. Fondo de 1,4 m, estimado. */
function soportal11(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  if (!es(P, [-84.7, 10.6], [-76.7, 20.3])) return;
  const t = taller(m, d, P, o), h = t.hueco(6.2); if (!h) return;
  const u0 = P.L - h.b, u1 = P.L - h.a, W = u1 - u0, D = 1.4, y = h.y0 + 0.12, F = 0.36, LAD = '#9a6a55';
  const muro = (a: V3, b: V3, y0: number, y1: number, n: V3) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), antes = m.marco; m.marco = { ox: a[0], oz: a[2], ux: (b[0] - a[0]) / l, uz: (b[2] - a[2]) / l, tipo: 4, L: l }; m.quad([a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]], LAD, n); m.marco = antes; };
  muro(t.e(u0, 0, -D), t.e(u1, 0, -D), y - 0.3, h.y1 + 0.05, t.n); muro(t.e(u0, 0, 0), t.e(u0, 0, -D), y - 0.3, h.y1 + 0.05, [-P.ux, 0, -P.uz]); muro(t.e(u1, 0, -D), t.e(u1, 0, 0), y - 0.3, h.y1 + 0.05, [P.ux, 0, P.uz]);
  m.con(MAT.enfoscado, () => m.quad(t.e(u0, h.y1, 0), t.e(u1, h.y1, 0), t.e(u1, h.y1, -D), t.e(u0, h.y1, -D), '#d9d3c4', [0, -1, 0]));
  m.con(MAT.hormigon, () => { m.quad(t.e(u0, y, 0.02), t.e(u1, y, 0.02), t.e(u1, y, -D), t.e(u0, y, -D), '#cfc4aa', [0, 1, 0]); }); m.con(MAT.hormigon, () => t.caja(m, u0 - 0.1, u1 + 0.1, y - 0.4, y, 0, 0.3, '#b9b4a8'));
  // Rosca de ladrillo a sardinel y relleno de las esquinas del hueco.
  const den = (f: number): P2 => [u0 + W * f, h.y1 - F + F * (1 - (2 * f - 1) ** 2)], gr = 0.25, fue = (f: number): P2 => { const [a, b] = den(f), s = (4 * F * (1 - 2 * f)) / W, l = Math.hypot(s, 1); return [a - (s / l) * gr, b + gr / l]; };
  const antes = m.marco, q = P.en(0, 0, 0); m.marco = { ox: q[0], oz: q[2], ux: P.ux, uz: P.uz, tipo: 4, L: P.L };
  for (let k = 0; k < 12; k++) { const a = den(k / 12), b = den((k + 1) / 12); m.quad(t.e(...a, 0), t.e(...b, 0), t.e(b[0], h.y1 + 0.002, 0), t.e(a[0], h.y1 + 0.002, 0), LAD, t.n); } m.marco = antes;
  m.con(MAT.barro, () => t.rosca(m, den, fue, 34, 0.018, 0.25, (k) => ['#a06b55', '#936150', '#a97560', '#8a5a49'][(k * 7) % 4], '#b3a692', 0.003));
  // Puerta verde con papeles pegados.
  const a = u0 + 0.1, b = u0 + 0.95, z = -D, V = '#2f5a44';
  m.con(MAT.madera, () => { t.caja(m, a, b, y, y + 2, z, z + 0.05, V); for (const [r, s] of [[a - 0.05, a], [b, b + 0.05]]) t.caja(m, r, s, y, y + 2.05, z, z + 0.08, '#284d3a'); t.caja(m, a - 0.05, b + 0.05, y + 2, y + 2.06, z, z + 0.08, '#284d3a'); });
  d.con(MAT.madera, () => { for (const [f, g] of [[0.12, 0.62], [0.72, 1.12]]) { t.caja(d, a + 0.12, b - 0.12, y + f, y + g, z + 0.05, z + 0.062, '#27503b'); } });
  d.con(MAT.tela, () => { t.cara(d, a + 0.22, a + 0.43, y + 1.45, y + 1.75, z + 0.054, '#e6e6e0'); t.cara(d, a + 0.47, a + 0.68, y + 1.32, y + 1.62, z + 0.054, '#dcdccf'); });
}

export const SEBASTIANAS: Record<string, (m: Malla, d: Malla, P: Pared, o: ObraCasa) => void> = { '3229613VM9632N_part1': casa34, '3229614VM9632N_part1': casa36, '3229615VM9632N_part1': casa38, '3229616VM9632N_part1': casa40, '3229617VM9632N_part1': casa42, '3229618VM9632N_part1': casa44, '3229619VM9632N_part1': casa46, '3229610VM9632N_part2': casa28, '3229801VM9632N_part3': soportal11 };
