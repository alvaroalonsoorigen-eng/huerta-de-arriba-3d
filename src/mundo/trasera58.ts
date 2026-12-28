/** Trasera a la carretera de las casas 3228505 y 3228501, según tres vistas de Street View de marzo de 2025.
 *  Las medidas salen de cruzar las fotos con la planta del Catastro: posiciones con unos 20 cm de margen y alturas con unos 40. */
import { azar } from '../datos';
import { bajante, barra, caja_, lamas, type Hueco } from './carpinteria';
import type { Segmento } from './edificios';
import { type Malla, MAT, matiz, type V3 } from './malla';
import { tubo } from './mon/taller';
import { Pared } from './pared';

type Obra = { g: (s: number) => number; ale: number; segs: Segmento[]; cortes?: Hueco[] };
const tono = (c: string, t: number, f = 0.1) => matiz(c, azar(t), f).getStyle();
const es = (P: Pared, a: number[], b: number[]) => { const f = P.en(P.L, 0, 0), q = (x: number, z: number, c: number[]) => Math.hypot(x - c[0], z - c[1]) < 0.3; return (q(P.x, P.z, a) && q(f[0], f[2], b)) || (q(P.x, P.z, b) && q(f[0], f[2], a)); };
const busca = (o: Obra, s: number, y: number) => o.cortes?.find((h) => s > h.a && s < h.b && y > h.y0 && y < h.y1);

/** Piedra que sobresale del rejuntado: canto irregular con el borde matado. */
function canto(d: Malla, P: Pared, s: number, y: number, a: number, b: number, v: number, c: string, sem: number) {
  const n = 7, R = Array.from({ length: n }, (_, k) => { const g = (k / n) * 6.2832 + azar(sem + k) * 0.5, r = 0.82 + 0.3 * azar(sem + k * 3.1); return [Math.cos(g) * a * r, Math.sin(g) * b * r]; });
  const p = (k: number, f: number, h: number): V3 => P.en(s + R[k % n][0] * f, y + R[k % n][1] * f, h), N: V3 = [P.nx, 0, P.nz];
  for (let k = 0; k < n; k++) {
    d.tri(P.en(s, y, v * 1.15), p(k, 0.72, v), p(k + 1, 0.72, v), c, N);
    const g = ((k + 0.5) / n) * 6.2832; d.quad(p(k, 1, 0.002), p(k + 1, 1, 0.002), p(k + 1, 0.72, v), p(k, 0.72, v), c, [P.nx + P.ux * Math.cos(g), Math.sin(g), P.nz + P.uz * Math.cos(g)]);
  }
}

/** Contorno de mortero de borde irregular alrededor de un hueco. */
function cerco(m: Malla, P: Pared, h: Hueco, i: number, dr: number, ab: number, ar: number, c: string, dintel: string, sem: number) {
  const o = 0.016, j = (k: number) => (azar(sem + k) - 0.5) * 0.05;
  m.con(MAT.enfoscado, () => {
    P.caja(m, h.a - i + j(1), h.a, h.y0 - ab, h.y1, 0, o, c); P.caja(m, h.b, h.b + dr + j(2), h.y0 - ab, h.y1, 0, o, c);
    P.caja(m, h.a, h.b, h.y0 - ab + j(3), h.y0, 0, o, c); P.caja(m, h.a - i + j(4), h.b + dr + j(5), h.y1, h.y1 + ar, 0, o + 0.004, dintel);
  });
}

function ventanaAl(mm: Malla, d: Malla, P: Pared, h: Hueco, baja: number, cp: string, muro: string) {
  const D = 0.13, W = '#e9e9e6', r = 0.055;
  caja_(mm, P, h, D, muro, '#2a3036', MAT.vidrio, W);
  mm.con(MAT.metal, () => { // cerco de aluminio blanco por fuera, a ras del muro
    P.caja(mm, h.a - 0.02, h.a + r, h.y0, h.y1, -0.06, 0.03, W); P.caja(mm, h.b - r, h.b + 0.02, h.y0, h.y1, -0.06, 0.03, W);
    P.caja(mm, h.a - 0.02, h.b + 0.02, h.y1 - r, h.y1 + 0.02, -0.06, 0.03, W); P.caja(mm, h.a - 0.04, h.b + 0.04, h.y0 - 0.03, h.y0 + 0.035, -0.06, 0.07, W);
    P.caja(mm, (h.a + h.b) / 2 - 0.035, (h.a + h.b) / 2 + 0.035, h.y0, h.y1, -D + 0.01, -D + 0.05, W);
  });
  const y = h.y1 - (h.y1 - h.y0) * baja; if (baja < 0.05) return;
  lamas(mm, P, h.a + r, h.b - r, y, h.y1 - r, -0.05, cp);
  d.con(MAT.plastico, () => { for (let k = y + 0.05; k < h.y1 - r; k += 0.05) P.caja(d, h.a + r, h.b - r, k - 0.004, k + 0.004, -0.042, -0.036, tono(cp, 2, 0.02)); P.caja(d, h.a + r, h.b - r, y - 0.02, y + 0.02, -0.05, -0.028, cp); });
}

export function trasera58(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-50.8, 48.7], [-45.6, 58])) return;
  const L = P.L, S = (v: number) => L - v, G = (v: number) => o.g(S(v)), CEM = '#a9a69f', ROSA = '#b9a798';
  // Tres ventanas arriba y tres abajo. La de arriba a la derecha sale con la persiana recogida en las tres fotos.
  const alta: [number, number, string][] = [[1.7, 0.94, '#eeeeec'], [5.1, 0.94, '#eeeeec'], [8.09, 0.12, '#eeeeec']], baja = [1.84, 5.17, 9.02];
  alta.forEach(([v, b, c], k) => { const h = busca(o, S(v), G(v) + 4.3); if (!h) return; ventanaAl(m, d, P, h, b, c, CEM); cerco(m, P, h, 0.17, 0.17, 0.15, 0.19, CEM, CEM, k * 9 + 1);
    if (k === 1) m.con(MAT.enfoscado, () => P.caja(m, h.a + 0.12, h.b - 0.16, h.y0 - 0.42, h.y0 - 0.15, 0, 0.014, '#a19d94'));
    if (k < 2) d.con(MAT.metal, () => { for (const s of [h.a - 0.1, h.b + 0.1]) P.caja(d, s - 0.012, s + 0.012, h.y0 + 0.08, h.y0 + 0.11, 0, 0.3, '#8d9092'); for (const q of [0.12, 0.2, 0.28]) P.caja(d, h.a - 0.14, h.b + 0.14, h.y0 + 0.108, h.y0 + 0.113, q, q + 0.005, '#d9dbdb'); }); });
  baja.forEach((v, k) => { const h = busca(o, S(v), G(v) + 1.6); if (!h) return; ventanaAl(m, d, P, h, 0.95, '#5d463e', ROSA); cerco(m, P, h, 0.18, 0.18, 0.13, 0.17, ROSA, ROSA, k * 9 + 40);
    m.con(MAT.enfoscado, () => P.caja(m, h.a - 0.2, h.b + 0.14, h.y1 + 0.17, h.y1 + 0.37, 0, 0.013, '#9a9892')); });
  // Salidas de humo: dos rejillas oscuras entre las dos filas de ventanas.
  d.con(MAT.metal, () => { for (const [v, y] of [[1.75, 3.35], [5.35, 2.72]]) { const s = S(v), g = G(v) + y; P.caja(d, s - 0.1, s + 0.1, g, g + 0.045, 0, 0.09, '#24211f'); P.caja(d, s - 0.05, s + 0.03, g - 0.05, g, 0, 0.05, '#2e2a27'); } });
  // Mampostería: cantos que asoman, respetando ventanas, recercados y zócalo.
  const C = ['#aaa295', '#958f84', '#9a8370', '#8b8983', '#b8b0a2', '#8f7c6b', '#7f7d79', '#a39a8a'];
  d.con(MAT.piedra, () => { let n = 0; for (let f = 0, y = 0.62; y < 5.3; f++, y += 0.2) for (let s = 0.16 + (f % 2) * 0.14; s < L - 0.15; s += 0.31) {
    const t = f * 71.3 + s * 13.7; if (azar(t) < 0.24) continue;
    const a = 0.07 + 0.085 * azar(t + 1), b = 0.045 + 0.05 * azar(t + 2), x = s + (azar(t + 3) - 0.5) * 0.12, yy = o.g(x) + y + (azar(t + 4) - 0.5) * 0.08;
    if (yy + b > o.ale - 0.32 || x - a < 0.05 || x + a > L - 0.05 || o.cortes?.some((h) => x + a > h.a - 0.24 && x - a < h.b + 0.24 && yy + b > h.y0 - 0.2 && yy - b < h.y1 + 0.42)) continue;
    canto(d, P, x, yy, a, b, 0.012 + 0.02 * azar(t + 5), tono(C[Math.floor(azar(t + 6) * C.length)], t + 7, 0.16), t); n++; }
  });
  // Banda de mortero del pie, con el canto superior desigual.
  m.con(MAT.enfoscado, () => { const n = 14; for (let k = 0; k < n; k++) { const a = (L * k) / n, b = (L * (k + 1)) / n, t = (s: number, q: number) => o.g(s) + 0.44 + (azar(q * 7.7) - 0.5) * 0.09, V = 0.03, c = tono('#b4a89a', k, 0.05);
    m.quad(P.en(a, o.g(a) - 0.4, V), P.en(b, o.g(b) - 0.4, V), P.en(b, t(b, k + 1), V), P.en(a, t(a, k), V), c, [P.nx, 0, P.nz]); m.quad(P.en(a, t(a, k), 0), P.en(b, t(b, k + 1), 0), P.en(b, t(b, k + 1), V), P.en(a, t(a, k), V), c, [0, 1, 0]); } });
  bajante(d, P, 0.1, o.g(0.1), o.ale - 0.3, '#2c2522');
  // Dos montones de piedra en la hierba, entre la casa y el muro.
  d.con(MAT.piedra, () => { for (const [v, q, R] of [[2.6, 3.3, 0.75], [6.0, 3.6, 0.85]]) for (let k = 0; k < 26; k++) {
    const t = v * 31 + k, an = azar(t) * 6.28, r = Math.sqrt(azar(t + 0.3)) * R, h = Math.max(0, 0.38 * (1 - r / R)) * azar(t + 0.6), e = 0.09 + 0.1 * azar(t + 0.9), [x, , z] = P.en(S(v) + Math.cos(an) * r, 0, q + Math.sin(an) * r * 0.6), y = o.g(S(v)) + h, c = tono(['#6b675f', '#7a7469', '#57534c'][k % 3], t, 0.15);
    const A = (i: number, w: number, u: number): V3 => { const g = (i / 6) * 6.283 + azar(t + i % 6) * 0.6; return [x + Math.cos(g) * e * w, y + u * e, z + Math.sin(g) * e * w * 0.8]; };
    for (let i = 0; i < 6; i++) { const g = ((i + 0.5) / 6) * 6.283, nn: V3 = [Math.cos(g), 0.4, Math.sin(g)]; d.quad(A(i, 1, -0.6), A(i + 1, 1, -0.6), A(i + 1, 0.8, 0.5), A(i, 0.8, 0.5), c, nn); d.tri(A(i, 0.8, 0.5), A(i + 1, 0.8, 0.5), [x, y + e * 0.75, z], c, [0, 1, 0]); } } });
}

export function vieja58(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [-54.8, 41.8], [-50.8, 48.7])) return;
  const L = P.L, S = (v: number) => L - v, v0 = 6.25, s = S(v0), g = o.g(s), PI = '#b3a184';
  const pu = busca(o, s, g + 0.9), ba = busca(o, s, g + 3.8);
  // Puerta baja de tablas granates, entre jambas y dintel de piedra.
  if (pu) { caja_(m, P, pu, 0.16, PI, '#3a1f1e', MAT.madera, PI); d.con(MAT.madera, () => { const n = 6, w = (pu.b - pu.a - 0.04) / n; for (let k = 0; k < n; k++) P.caja(d, pu.a + 0.02 + k * w + 0.006, pu.a + 0.02 + (k + 1) * w - 0.006, pu.y0 + 0.03, pu.y1 - 0.02, -0.16, -0.125, tono('#4a2624', k * 3, 0.14)); P.caja(d, pu.a + 0.03, pu.b - 0.03, pu.y0 + 1.05, pu.y0 + 1.13, -0.125, -0.105, '#3d2220'); });
    d.con(MAT.metal, () => P.caja(d, pu.b - 0.17, pu.b - 0.11, pu.y0 + 0.8, pu.y0 + 0.93, -0.125, -0.1, '#1f1d1b'));
    d.con(MAT.piedra, () => { P.caja(d, pu.a - 0.32, pu.b + 0.28, pu.y1, pu.y1 + 0.24, 0, 0.03, tono(PI, 3)); for (const l of [0, 1]) for (let k = 0; k < 5; k++) { const w = k % 2 ? 0.2 : 0.32, h = (pu.y1 - pu.y0) / 5; P.caja(d, l ? pu.b : pu.a - w, l ? pu.b + w : pu.a, pu.y0 + k * h + 0.008, pu.y0 + (k + 1) * h - 0.008, 0, 0.026, tono(PI, k * 5 + l * 11, 0.12)); } }); }
  // Balconcillo: hoja de madera con cristal y barandilla de forja a ras del muro.
  if (ba) { const M = '#4d3428'; caja_(m, P, ba, 0.18, PI, '#566878', MAT.vidrio, PI); d.con(MAT.madera, () => { const c = (ba.a + ba.b) / 2, w = 0.06; for (const [a, b] of [[ba.a, ba.a + w], [c - w, c + w], [ba.b - w, ba.b]]) P.caja(d, a, b, ba.y0, ba.y1, -0.17, -0.1, M); for (const y of [ba.y0, ba.y0 + 0.42, ba.y1 - w]) P.caja(d, ba.a, ba.b, y, y + w, -0.17, -0.105, M); });
    d.con(MAT.piedra, () => { P.caja(d, ba.a - 0.3, ba.b + 0.3, ba.y1, ba.y1 + 0.22, 0, 0.022, tono(PI, 8)); for (const l of [0, 1]) for (let k = 0; k < 4; k++) { const w = k % 2 ? 0.2 : 0.3, h = (ba.y1 - ba.y0) / 4; P.caja(d, l ? ba.b : ba.a - w, l ? ba.b + w : ba.a, ba.y0 + k * h + 0.008, ba.y0 + (k + 1) * h - 0.008, 0, 0.02, tono(PI, k * 5 + l * 17, 0.12)); } P.caja(d, ba.a - 0.4, ba.b + 0.4, ba.y0 - 0.1, ba.y0, 0, 0.3, '#8f8674'); });
    d.con(MAT.metal, () => { const F = '#211f1e', a = ba.a - 0.34, b = ba.b + 0.34, y = ba.y0; for (const h of [0.06, 0.62]) P.caja(d, a, b, y + h, y + h + 0.025, 0.24, 0.27, F); for (const q of [a, b]) for (const h of [0.06, 0.62]) P.caja(d, q - 0.012, q + 0.012, y + h, y + h + 0.025, 0, 0.26, F); const n = 11; for (let k = 0; k <= n; k++) barra(d, P, a + ((b - a) * k) / n, y + 0.02, y + 0.64, 0.255, 0.008, F); }); }
  // Arbusto seco, sin hojas, a la derecha de la puerta.
  d.con(MAT.madera, () => { const b0 = S(7.15); for (let k = 0; k < 46; k++) { const r = (q: number) => azar(k * 9.7 + q), an = (r(1) - 0.5) * 2.5, H = 1.5 + 1.25 * r(2), A = Math.sin(an) * H * 0.6, D0 = 0.3 + 0.15 * r(3), D1 = D0 + 0.5 * r(4), e = (f: number, j: number): V3 => P.en(b0 + A * f ** 1.4 + j * (r(5) - 0.5) * 0.3, g + H * f * Math.max(0.5, Math.cos(an * 0.55)), D0 + (D1 - D0) * f), c = tono('#6b5a4c', k, 0.2);
    tubo(d, [e(0, 0), e(0.45, 1), e(1, 0)], 0.013, c, 3, 0.004); for (const f of [0.5, 0.7, 0.85]) { const q = e(f, f < 0.6 ? 0.9 : 0.4), w = 0.35 * (r(f * 10) - 0.5), z = P.en(0, 0, 0), t = P.en(w * 1.6, 0, 0.12); tubo(d, [q, [q[0] + t[0] - z[0], q[1] + 0.18 + 0.2 * r(f * 20), q[2] + t[2] - z[2]]], 0.006, c, 3, 0.002); } } });
}

/** Jardín, verja y acera ante la trasera. El muro va 1,4 m por detrás del bordillo, en línea con la esquina de la casa rosada. */
export function jardin58(m: Malla, suelo: (x: number, z: number) => number, segs: Segmento[], firme: number) {
  const pared = (a: number[], b: number[]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return new Pared(a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, l); }, arriba: V3 = [0, 1, 0];
  const JARDIN = [[-64, 46.8], [-60.9, 45.1], [-58.8, 48.5], [-52.7, 45.4], [-50.9, 48.7], [-46, 57.9], [-51.4, 60.3], [-61.5, 49.4]];
  const dentro = (x: number, z: number) => { let s = false; JARDIN.forEach(([a, b], i) => { const [c, e] = JARDIN[(i + 7) % 8]; if ((b > z) !== (e > z) && x < ((c - a) * (z - b)) / (e - b) + a) s = !s; }); return s; };
  // Matas de hierba de distinto alto, más crecidas junto a los muros.
  m.con(MAT.hoja, () => { for (let k = 0; k < 1900; k++) { const x = -64 + 18.2 * azar(k * 3 + 0.2), z = 45 + 15.4 * azar(k * 7 + 0.5); if (!dentro(x, z)) continue;
    const orilla = !dentro(x + 0.35, z + 0.3) || !dentro(x - 0.35, z - 0.3), h = (orilla ? 0.16 : 0.07) + 0.13 * azar(k * 5 + 0.7) ** 2, y = suelo(x, z) + 0.05, c = tono(['#5c7a34', '#6d8b3c', '#4e6b2e', '#8a9150'][Math.floor(azar(k * 11) * 4)], k, 0.12);
    for (let i = 0; i < 6; i++) { const a = azar(k * 9 + i) * 6.283, e = h * (0.7 + 0.6 * azar(k + i * 3)), f = 0.03 + 0.1 * azar(i * 5 + k), w = 0.011, X = x + (azar(k + i * 1.3) - 0.5) * 0.16, Z = z + (azar(k + i * 2.7) - 0.5) * 0.16; m.tri([X - Math.sin(a) * w, y, Z + Math.cos(a) * w], [X + Math.sin(a) * w, y, Z - Math.cos(a) * w], [X + Math.cos(a) * f, y + e + 0.05, Z + Math.sin(a) * f], c, arriba); } } });
  // Árbol sin hojas de varios pies, tras el muro y junto a la verja.
  m.con(MAT.madera, () => { const X = -60.4, Z = 49.6, y = suelo(X, Z), rama = (p: V3, d: V3, l: number, r: number, n: number, t: number) => { const q = (f: number, w: number): V3 => [p[0] + d[0] * l * f + (azar(t + w) - 0.5) * l * 0.16, p[1] + d[1] * l * f, p[2] + d[2] * l * f + (azar(t + w + 5) - 0.5) * l * 0.16], fin = q(1, 2); tubo(m, [p, q(0.5, 1), fin], r, tono(['#6f655a', '#7d7466', '#8a8566'][Math.floor(azar(t) * 3)], t, 0.12), n > 2 ? 6 : n > 1 ? 4 : 3, r * 0.55);
      if (n) for (let k = 0; k < (n > 2 ? 4 : 3); k++) { const f = 0.45 + 0.55 * azar(t * 3 + k), a = azar(t * 7 + k * 1.9) * 6.283, o = 0.65, e: V3 = [d[0] + Math.cos(a) * o, d[1] * 0.8 + 0.25 * azar(t + k), d[2] + Math.sin(a) * o], L = Math.hypot(...e); const s = f > 0.95 ? fin : ([p[0] + (fin[0] - p[0]) * f, p[1] + (fin[1] - p[1]) * f, p[2] + (fin[2] - p[2]) * f] as V3); rama(s, [e[0] / L, e[1] / L, e[2] / L], l * (0.55 + 0.2 * azar(t + k * 2)), r * 0.5, n - 1, t * 1.7 + k * 13.1 + 1); } };
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.4, i = 0.2 + 0.25 * azar(k); rama([X + Math.cos(a) * 0.13, y - 0.05, Z + Math.sin(a) * 0.13], [Math.cos(a) * i, 0.94, Math.sin(a) * i], 1.45 + 0.5 * azar(k + 3), 0.055, 3, k * 41 + 7); } });
  // Verja negra de dos hojas, con el borde alto en curva, puntas de lanza y chapa abajo; hierba al pie.
  const V = pared([-64.0, 46.75], [-61.65, 49.25]), F = '#25211f', y0 = Math.max(suelo(-64, 46.75), suelo(-61.65, 49.25)) + 0.14, M = V.L / 2; segs.push([-64, 46.75, -61.65, 49.25]);
  m.con(MAT.metal, () => { for (const s of [0.05, M, V.L - 0.05]) V.caja(m, s - 0.03, s + 0.03, y0 - 0.2, y0 + (s === M ? 1.12 : 1.3), -0.04, 0.03, F);
    for (const l of [0, 1]) { const a = l ? M + 0.03 : 0.08, b = l ? V.L - 0.08 : M - 0.03, alto = (s: number) => { const t = (s - a) / (b - a), f = l ? t : 1 - t; return 1.02 + 0.24 * f * f; }; V.caja(m, a, b, y0, y0 + 0.24, -0.012, 0.004, '#2b2725'); V.caja(m, a, b, y0 + 0.24, y0 + 0.27, -0.022, 0.014, F);
      const n = 13; for (let k = 0; k <= n; k++) { const s = a + ((b - a) * k) / n, h = y0 + alto(s) + 0.07; V.caja(m, s - 0.008, s + 0.008, y0 + 0.25, h, -0.012, 0.004, F); m.tri(V.en(s - 0.02, h, 0), V.en(s + 0.02, h, 0), V.en(s, h + 0.09, 0), F, [V.nx, 0, V.nz]); m.tri(V.en(s + 0.02, h, -0.01), V.en(s - 0.02, h, -0.01), V.en(s, h + 0.09, -0.01), F, [-V.nx, 0, -V.nz]); if (k < n) { const s1 = a + ((b - a) * (k + 1)) / n; tubo(m, [V.en(s, y0 + alto(s), -0.004), V.en(s1, y0 + alto(s1), -0.004)], 0.012, F, 4); } } }
    V.caja(m, M - 0.1, M + 0.04, y0 + 0.62, y0 + 0.76, -0.05, 0.05, '#1d1a19'); });
  m.con(MAT.hoja, () => { for (let k = 0; k < 190; k++) { const s = V.L * azar(k * 3.7), q = 0.05 + 0.24 * azar(k * 5.3) ** 2, [x, , z] = V.en(s, 0, V.nx < 0 ? q : -q), y = suelo(x, z) + firme - 0.02, a = azar(k) * 6.28, h = 0.06 + 0.12 * azar(k + 0.5); m.tri([x - Math.sin(a) * 0.012, y, z + Math.cos(a) * 0.012], [x + Math.sin(a) * 0.012, y, z - Math.cos(a) * 0.012], [x + Math.cos(a) * 0.05, y + h, z + Math.sin(a) * 0.05], tono('#5f8036', k, 0.15), arriba); } });
  // Pilar en la punta del muro, a cada lado de la verja, y sillar grande de arenisca a media tapia.
  const T = pared([-61.5, 49.45], [-51.5, 60.35]), sg = T.nx < 0 ? 1 : -1, cara = 0.235 * sg;
  m.con(MAT.piedra, () => { const y = suelo(...([T.en(4.35, 0, 0)[0], T.en(4.35, 0, 0)[2]] as [number, number])); T.caja(m, 3.98, 4.72, y + 0.55, y + 1.02, Math.min(cara - 0.03 * sg, cara + 0.012 * sg), Math.max(cara - 0.03 * sg, cara + 0.012 * sg), '#a48a62'); });
  // Acera vieja: juntas, manchas de liquen y tapa de registro oxidada junto a la casa rosada.
  const A = pared([-61.6, 50.55], [-51.0, 62.2]), h = (s: number, q: number) => { const [x, , z] = A.en(s, 0, q * sg); return suelo(x, z) + firme + 0.134; }, pt = (s: number, q: number, e = 0): V3 => { const [x, , z] = A.en(s, 0, q * sg); return [x, h(s, q) + e, z]; };
  const tira = (s: number, w: number, c: string) => { for (let k = 0; k < 8; k++) { const a = -0.56 + k * 0.13, b = a + 0.13; m.quad(pt(s, a, 0.006), pt(s + w, a, 0.006), pt(s + w, b, 0.006), pt(s, b, 0.006), c, arriba); } };
  m.con(MAT.hormigon, () => { for (let s = 1.2; s < A.L - 0.4; s += 1.95) tira(s, 0.022, '#4a4741'); for (const s of [2.3, 2.46]) tira(s, 0.14, '#8b867b');
    for (let k = 0; k < 220; k++) { const s = 0.3 + (A.L - 0.6) * azar(k * 2.9), q = -0.5 + 0.9 * azar(k * 4.7), r = 0.006 + 0.02 * azar(k * 1.7), n = 5, p = (i: number): V3 => pt(s + Math.cos((i / n) * 6.283) * r * (0.7 + 0.5 * azar(k + (i % n))), q + Math.sin((i / n) * 6.283) * r, 0.006); for (let i = 0; i < n; i++) m.tri(pt(s, q, 0.006), p(i), p(i + 1), ['#8e8b7f', '#7f8170', '#5c5a4e'][k % 3], arriba); } });
  m.con(MAT.metal, () => { const s = A.L - 1.1, n = 20; for (let i = 0; i < n; i++) { const p = (j: number, r: number) => pt(s + Math.cos((j / n) * 6.283) * r, 0 + Math.sin((j / n) * 6.283) * r, 0.004); m.tri(pt(s, 0, 0.004), p(i, 0.24), p(i + 1, 0.24), '#6e4736', arriba); m.quad(p(i, 0.24), p(i + 1, 0.24), p(i + 1, 0.29), p(i, 0.29), '#4d3b31', arriba); } });
}
