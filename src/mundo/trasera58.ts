/** Trasera a la carretera de las casas 3228505 y 3228501, según tres vistas de Street View de marzo de 2025.
 *  Las medidas salen de cruzar las fotos con la planta del Catastro: posiciones con unos 20 cm de margen y alturas con unos 40. */
import { azar } from '../datos';
import { bajante, barra, caja_, lamas, type Hueco } from './carpinteria';
import type { Segmento } from './edificios';
import { type Malla, MAT, matiz, type V3 } from './malla';
import { tubo } from './mon/taller';
import { Pared } from './pared';

type Obra = { techo?: (s: number) => number; g: (s: number) => number; ale: number; segs: Segmento[]; cortes?: Hueco[] };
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

/** Mampostería: cantos que asoman del rejuntado, respetando huecos y recercados. */
function mamposteria(d: Malla, P: Pared, o: Obra, y0: number, ps: number, py: number, C = ['#aaa295', '#958f84', '#9a8370', '#8b8983', '#b8b0a2', '#8f7c6b', '#7f7d79', '#a39a8a'], quita = 0.24, libre: (s: number, y: number) => boolean = () => true, relieve = 1) {
  const L = P.L;
  d.con(MAT.piedra, () => { for (let f = 0, y = y0; y < 7; f++, y += py) for (let s = 0.16 + (f % 2) * 0.14; s < L - 0.15; s += ps) {
    const t = f * 71.3 + s * 13.7 + P.x; if (azar(t) < quita) continue;
    const a = 0.07 + 0.085 * azar(t + 1), b = 0.045 + 0.05 * azar(t + 2), x = s + (azar(t + 3) - 0.5) * 0.12, yy = o.g(x) + y + (azar(t + 4) - 0.5) * 0.08;
    if (yy + b > (o.techo?.(x) ?? o.ale) - 0.32 || x - a < 0.05 || x + a > L - 0.05 || !libre(x, yy - o.g(x)) || o.cortes?.some((h) => x + a > h.a - 0.24 && x - a < h.b + 0.24 && yy + b > h.y0 - 0.2 && yy - b < h.y1 + 0.42)) continue;
    canto(d, P, x, yy, a, b, (0.012 + 0.02 * azar(t + 5)) * relieve, tono(C[Math.floor(azar(t + 6) * C.length)], t + 7, 0.16), t); }
  });
}

/** Lateral de Carretera 17 al callejón: piedra, dos saeteras con marco, ventana blanca bajo el alero, ventanuco a ras de suelo, contador y bajantes. */
function lateral58(m: Malla, d: Malla, P: Pared, o: Obra) {
  const L = P.L, S = (v: number) => L - v, G = (v: number) => o.g(S(v)), CEM = '#aaa79f', PI = '#c2ab8a';
  mamposteria(d, P, o, 0.18, 0.31, 0.2, ['#b0a084', '#a3957c', '#a8937a', '#9c9588', '#b8ab91', '#a89c86'], 0.62, (s) => s < L - 0.75 && s > 0.3, 0.35);
  for (const [v, y, c, k] of [[1.45, 2.4, PI, 1], [2.4, 2.5, CEM, 2]] as [number, number, string, number][]) { const h = busca(o, S(v), G(v) + y); if (!h) continue; caja_(m, P, h, 0.24, c, '#26292c', MAT.vidrio, c); cerco(m, P, h, 0.09, 0.09, 0.07, 0.12, c, c, k * 13); m.con(MAT.piedra, () => P.caja(m, h.a - 0.12, h.b + 0.12, h.y0 - 0.11, h.y0 - 0.05, 0, 0.09, c)); }
  { const h = busca(o, S(2.6), G(2.6) + 4.1); if (h) { ventanaAl(m, d, P, h, 0.4, '#e6e6e2', CEM); cerco(m, P, h, 0.13, 0.13, 0.12, 0.13, CEM, CEM, 71); } }
  { const h = busca(o, S(2.15), G(2.15) + 0.6); if (h) { caja_(m, P, h, 0.2, CEM, '#17191b', MAT.liso, CEM); d.con(MAT.metal, () => { for (let k = 1; k < 6; k++) barra(d, P, h.a + ((h.b - h.a) * k) / 6, h.y0 + 0.02, h.y1 - 0.02, -0.05, 0.007, '#2a2827'); });
    m.con(MAT.enfoscado, () => { P.caja(m, h.a - 0.75, h.a, h.y0 - 0.08, h.y1 + 0.16, 0, 0.018, CEM); P.caja(m, h.b, h.b + 0.12, h.y0 - 0.08, h.y1 + 0.16, 0, 0.018, CEM); P.caja(m, h.a, h.b, h.y1, h.y1 + 0.16, 0, 0.018, CEM); }); m.con(MAT.hormigon, () => P.caja(m, h.a - 0.8, h.b + 0.16, h.y0 - 0.15, h.y0 - 0.07, 0, 0.1, '#9b978d')); } }
  // Armario blanco del contador con un plástico amarillo encima y su codo de tubo.
  { const s = S(1.72), y = G(1.72) + 1.5; d.con(MAT.plastico, () => { P.caja(d, s - 0.17, s + 0.17, y, y + 0.34, 0, 0.13, '#dcdcd6'); P.caja(d, s - 0.2, s + 0.02, y + 0.08, y + 0.38, 0.1, 0.17, '#d9c23a'); P.caja(d, s - 0.22, s - 0.06, y - 0.02, y + 0.2, 0.05, 0.2, '#cdb531'); }); d.con(MAT.plastico, () => tubo(d, [P.en(s + 0.05, y - 0.2, 0), P.en(s + 0.05, y - 0.2, 0.12), P.en(s + 0.05, y - 0.3, 0.14)], 0.05, '#dad9d2', 8)); }
  bajante(d, P, S(L - 0.16), G(L - 0.2), (o.techo?.(S(L - 0.2)) ?? o.ale) - 0.3, '#2c2522');
  d.con(MAT.metal, () => P.caja(d, S(L - 0.1), S(L - 0.23), G(L - 0.2) - 0.05, G(L - 0.2) + 1.1, 0, 0.13, '#7d5a4b'));
}

/** Fachada de monocapa beis a la placita del callejón: juntas marcadas, contadores, cables grapados, tendedero y bajantes. Foto del Catastro de 2015 y Street View. */
/** Trazos del 58, de derecha a izquierda porque la pared se recorre al revés. */
const ESPEJO58 = [[0.015, 0.118, 0.065, 0.012], [0.068, 0.075, 0.012, 0.05], [0.015, 0.069, 0.065, 0.012], [0.015, 0.025, 0.012, 0.05], [0.015, 0.02, 0.065, 0.012], [-0.08, 0.118, 0.065, 0.012], [-0.08, 0.069, 0.065, 0.012], [-0.08, 0.02, 0.065, 0.012], [-0.08, 0.02, 0.012, 0.11], [-0.027, 0.02, 0.012, 0.11]];
export function crema58(_: Malla, d: Malla, P: Pared, o: Obra) {
  const L = P.L, S = (v: number) => L - v, una = es(P, [-41.7, 56.1], [-38, 54.2]), dos = es(P, [-38, 54.2], [-31.6, 51]); if (!una && !dos) return;
  const J = '#6f6453', y0 = o.g(L / 2), corta_ = (y: number) => { const c = (o.cortes ?? []).filter((h) => y > h.y0 - 0.02 && y < h.y1 + 0.02).sort((a, b) => a.a - b.a), r: [number, number][] = []; let a = 0; for (const h of c) { if (h.a > a) r.push([a, h.a]); a = Math.max(a, h.b); } if (a < L) r.push([a, L]); return r; };
  d.con(MAT.liso, () => { for (const y of [2.42, 3.72, 5.25]) if (y0 + y < o.ale - 0.1) for (const [a, b] of corta_(y0 + y)) P.caja(d, a, b, y0 + y - 0.011, y0 + y + 0.011, 0, 0.004, J); });
  d.con(MAT.plastico, () => { for (const v of una ? [0.32] : [4.35]) for (const k of una ? [0, 1] : [0]) { const s = S(v), y = y0 + 1.15 + k * 0.42, w = una ? 0.15 : 0.24; P.caja(d, s - w, s + w, y, y + 0.36, 0, 0.09, '#dfe0dc'); P.caja(d, s - w * 0.6, s + w * 0.6, y + 0.12, y + 0.28, 0.09, 0.095, '#5d666b'); } });
  // Cable grapado que baja por la fachada y salida de humos blanca.
  const v = una ? 1.95 : 4.1; d.con(MAT.liso, () => { let a = P.en(S(v), o.ale - 0.2, 0.03); for (let k = 1; k <= 9; k++) { const y = o.ale - 0.2 - ((o.ale - y0 - 2.6) * k) / 9, b = P.en(S(v) + (azar(k + P.x) - 0.5) * 0.05, y, 0.03); tubo(d, [a, b], 0.012, '#4a4238', 4); a = b; } });
  if (dos) d.con(MAT.plastico, () => { const s = S(3.98), y = y0 + 2.2; tubo(d, [P.en(s, y + 0.3, 0), P.en(s, y + 0.3, 0.14), P.en(s, y - 0.12, 0.14)], 0.06, '#e6e6e1', 8); });
  // Tendedero de escuadras con cuatro cuerdas.
  d.con(MAT.metal, () => { const [a, b] = una ? [0.3, 2.6] : [0.5, 6.1], y = y0 + 3.55; for (const q of [a, b]) { P.caja(d, S(q) - 0.012, S(q) + 0.012, y, y + 0.025, 0, 0.5, '#2f2c2a'); tubo(d, [P.en(S(q), y - 0.26, 0.01), P.en(S(q), y, 0.36)], 0.01, '#2f2c2a', 4); } for (const q of [0.14, 0.25, 0.36, 0.47]) { const e = P.en(S(a), y + 0.03, q), f = P.en(S(b), y + 0.03, q), c: V3 = [(e[0] + f[0]) / 2, y - 0.03, (e[2] + f[2]) / 2]; tubo(d, [e, c, f], 0.003, '#c9c9c2', 3); } });
  // Rombos de forja en el balcón y en la reja de abajo (fotos del Catastro de 2015 y de la familia).
  if (dos) d.con(MAT.metal, () => { for (const [y, v, q] of [[1.6, 0.13, 0.32], [3.02, 0.33, 0.3]]) { const e = (k: number) => P.en(S(3.15) + [q, 0, -q, 0][k % 4], y0 + y + [0, q * 1.1, 0, -q * 1.1][k % 4], v); for (let k = 0; k < 4; k++) tubo(d, [e(k), e(k + 1)], 0.011, '#1f1d1c', 4); } });
  // Balcón: persiana blanca bajada de suelo a dintel, losa fina y barandilla de barrotes.
  if (dos) { const c = S(3.15), A = 0.62, V = 0.33, h0 = y0 + 2.52, h1 = y0 + 3.5;
    d.con(MAT.plastico, () => { for (let k = 0; k < 38; k++) P.caja(d, c - 0.46, c + 0.46, h0 + 0.03 + k * 0.0515, h0 + 0.076 + k * 0.0515, -0.07, -0.05, k % 2 ? '#e9e9e5' : '#e3e3df'); });
    d.con(MAT.hormigon, () => P.caja(d, c - A - 0.04, c + A + 0.04, h0 - 0.1, h0 - 0.005, 0, V + 0.05, '#a3957c'));
    d.con(MAT.metal, () => { const F = '#1f1d1c'; for (const y of [h0 + 0.06, h1]) { P.caja(d, c - A, c + A, y, y + 0.025, V - 0.012, V + 0.012, F); for (const e of [-1, 1]) P.caja(d, c + e * A - 0.012, c + e * A + 0.012, y, y + 0.025, 0, V, F); } for (let k = 0; k <= 11; k++) { const s = c - A + (2 * A * k) / 11; P.caja(d, s - 0.007, s + 0.007, h0, h1, V - 0.007, V + 0.007, F); } for (const e of [-1, 1]) for (const v of [0.11, 0.22]) P.caja(d, c + e * A - 0.007, c + e * A + 0.007, h0, h1, v - 0.007, v + 0.007, F); }); }
  // Puerta metálica del 58, gemela de la del 56: dos hojas con cristal y barrotes arriba, chapa abajo.
  if (dos) { const c = S(0.7), g = o.g(c), h0 = g + 0.06, h1 = y0 + 2.1, hm = h0 + 0.85, G = '#8b9196', V = 0.015;
    d.con(MAT.liso, () => P.caja(d, c - 0.62, c + 0.62, hm, h1, -0.06, V - 0.01, '#2b353b'));
    d.con(MAT.metal, () => { P.caja(d, c - 0.62, c + 0.62, h0, hm, -0.06, V, '#7b8186'); for (const [a, b] of [[-0.62, -0.55], [0.55, 0.62], [-0.045, 0.045]]) P.caja(d, c + a, c + b, h0, h1, -0.06, V + 0.02, G); for (const [a, b] of [[h0, h0 + 0.07], [hm - 0.03, hm + 0.05], [h1 - 0.07, h1]]) P.caja(d, c - 0.62, c + 0.62, a, b, -0.06, V + 0.02, G); for (const x of [-0.42, -0.3, -0.17, 0.17, 0.3, 0.42]) P.caja(d, c + x - 0.012, c + x + 0.012, hm, h1, -0.02, V + 0.01, '#a4aaae'); P.caja(d, c - 0.1, c - 0.07, hm + 0.02, hm + 0.16, V, V + 0.06, '#33363a'); }); }
  // Número del portal gemelo de la izquierda.
  if (dos) d.con(MAT.plastico, () => { const c = S(0.7), h = y0 + 2.52, R = (x: number, y: number, w: number, k: number) => P.caja(d, c + x, c + x + w, h + y, h + y + k, 0.012, 0.015, '#f2f2ee'); P.caja(d, c - 0.12, c + 0.12, h, h + 0.15, 0, 0.012, '#2447a0'); for (const [x, y, w, k] of ESPEJO58) R(x, y, w, k); });
  if (dos) { bajante(d, P, S(L - 0.12), o.g(0.1), o.ale - 0.2, '#3a3633'); }
}

/** Costado de la casa vieja a la calle del parque: piedra oscura entre revoco claro caído, ventanas con cerco de sillería, puerta verde, bajante gris y vano alto. */
function norte58(m: Malla, d: Malla, P: Pared, o: Obra) {
  const L = P.L, S = (v: number) => L - v, G = (v: number) => o.g(S(v)), PI = '#a09784', C = ['#8d8271', '#978a77', '#857b6c', '#a09480', '#8f7f6d', '#7f776a'];
  mamposteria(d, P, o, 0.16, 0.33, 0.235, C, 0.6, (s, y) => s < L - 0.6 && azar(Math.floor(s * 1.1) * 7.3 + Math.floor(y * 1.3) * 3.1) > 0.16, 0.35);
  // Restos de revoco: rodales claros de borde irregular, sobre todo arriba y junto a la esquina.
  m.con(MAT.enfoscado, () => { for (let k = 0; k < 26; k++) { const s = L - 0.5 - (L - 1) * azar(k * 3.3) ** 1.5, y = 1 + 4 * azar(k * 5.1), R = 0.25 + 0.45 * azar(k * 7.7), n = 9, c = tono('#c3bba9', k, 0.08); if (y + o.g(s) + R > (o.techo?.(s) ?? o.ale) - 0.35 || o.cortes?.some((h) => s + R > h.a - 0.2 && s - R < h.b + 0.2 && o.g(s) + y + R > h.y0 - 0.2 && o.g(s) + y - R < h.y1 + 0.25)) continue; const p = (i: number): V3 => { const a = (i / n) * 6.283, r = R * (0.55 + 0.45 * azar(k * 11 + (i % n))); return P.en(Math.max(0.03, Math.min(L - 0.03, s + Math.cos(a) * r)), o.g(s) + y + Math.sin(a) * r * 0.8, 0.013); }; for (let i = 0; i < n; i++) m.tri(P.en(s, o.g(s) + y, 0.016), p(i), p(i + 1), c, [P.nx, 0, P.nz]); } });
  const sill = (h: Hueco, w: number, c: string, t: number) => d.con(MAT.piedra, () => { P.caja(d, h.a - w, h.b + w, h.y1, h.y1 + 0.24, 0, 0.035, tono(c, t)); P.caja(d, h.a - w, h.b + w, h.y0 - 0.16, h.y0, 0, 0.06, tono(c, t + 1)); const n = Math.max(2, Math.round((h.y1 - h.y0) / 0.4)); for (const l of [0, 1]) for (let k = 0; k < n; k++) { const e = w * (k % 2 ? 0.75 : 1), q = (h.y1 - h.y0) / n; P.caja(d, l ? h.b : h.a - e, l ? h.b + e : h.a, h.y0 + k * q + 0.006, h.y0 + (k + 1) * q - 0.006, 0, 0.03, tono(c, t + k * 3 + l * 7, 0.13)); } });
  for (const [v, y, w] of [[10.6, 2.85, 0.2], [7.3, 2.95, 0.19], [5.8, 5, 0.12]]) { const h = busca(o, S(v), G(v) + y); if (!h) continue; caja_(m, P, h, 0.26, PI, '#20272b', MAT.vidrio, PI); sill(h, w, PI, v * 9);
    d.con(MAT.madera, () => { const M = '#5d5648', c = (h.a + h.b) / 2; for (const [a, b] of [[h.a, h.a + 0.06], [c - 0.035, c + 0.035], [h.b - 0.06, h.b]]) P.caja(d, a, b, h.y0, h.y1, -0.24, -0.17, M); for (const q of [h.y0, (h.y0 + h.y1) / 2 - 0.02, h.y1 - 0.06]) P.caja(d, h.a, h.b, q, q + 0.05, -0.24, -0.175, M); }); }
  { const h = busca(o, S(1.7), G(1.7) + 1); if (h) { caja_(m, P, h, 0.2, PI, '#1f3d36', MAT.madera, PI); sill(h, 0.22, PI, 5); d.con(MAT.madera, () => { const n = 6, w = (h.b - h.a) / n; for (let k = 0; k < n; k++) P.caja(d, h.a + k * w + 0.006, h.a + (k + 1) * w - 0.006, h.y0 + 0.02, h.y1 - 0.02, -0.2, -0.16, tono('#2c5a4e', k, 0.12)); }); d.con(MAT.metal, () => P.caja(d, h.a + 0.1, h.a + 0.15, h.y0 + 0.95, h.y0 + 1.08, -0.16, -0.12, '#1d1b1a')); } }
  { const h = busca(o, S(1.35), G(1.35) + 4.4); if (h) { caja_(m, P, h, 0.24, PI, '#23292c', MAT.vidrio, PI); sill(h, 0.16, PI, 44); d.con(MAT.madera, () => { const M = '#54402f', c = (h.a + h.b) / 2; for (const [a, b] of [[h.a, h.a + 0.07], [c - 0.04, c + 0.04], [h.b - 0.07, h.b]]) P.caja(d, a, b, h.y0, h.y1, -0.22, -0.15, M); P.caja(d, h.a, h.b, h.y0, h.y0 + 0.3, -0.22, -0.155, M); }); } }
  bajante(d, P, S(5.15), G(5.15), (o.techo?.(S(5.15)) ?? o.ale) - 0.3, '#b9bcbb');
  // Esquina de sillería, con piezas alternas.
  d.con(MAT.piedra, () => { let y = G(L) - 0.1; for (let k = 0; y < (o.techo?.(L) ?? o.ale) - 0.6; k++) { const h = 0.28 + 0.14 * azar(k * 3.1), w = k % 2 ? 0.3 : 0.52; P.caja(d, L - w, L + 0.02, y + 0.008, y + h - 0.008, 0, 0.03, tono('#8d8474', k * 7, 0.16)); y += h; } });
}

export function trasera58(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (es(P, [-45.6, 58], [-41.7, 56.1])) { lateral58(m, d, P, o); return; }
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
  mamposteria(d, P, o, 0.62, 0.31, 0.2);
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
  if (es(P, [-54.8, 41.8], [-43.3, 35.7])) { norte58(m, d, P, o); return; }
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
  // Hierba crecida al pie de los muros; el césped fino se siembra al acercarse (PradoErmita.tsx).
  m.con(MAT.hoja, () => { for (let k = 0; k < 1500; k++) { const x = -64 + 18.2 * azar(k * 3 + 0.2), z = 45 + 15.4 * azar(k * 7 + 0.5); if (!dentro(x, z) || (dentro(x + 0.45, z + 0.35) && dentro(x - 0.45, z - 0.35) && dentro(x + 0.35, z - 0.45))) continue;
    const h = 0.1 + 0.2 * azar(k * 5 + 0.7) ** 2, y = suelo(x, z) + 0.03; for (let i = 0; i < 7; i++) { const a = azar(k * 9 + i) * 6.283, e = h * (0.6 + 0.6 * azar(k + i * 3)), f = 0.03 + 0.09 * azar(i * 5 + k), w = 0.006, X = x + (azar(k + i * 1.3) - 0.5) * 0.2, Z = z + (azar(k + i * 2.7) - 0.5) * 0.2; m.tri([X - Math.sin(a) * w, y, Z + Math.cos(a) * w], [X + Math.sin(a) * w, y, Z - Math.cos(a) * w], [X + Math.cos(a) * f, y + e, Z + Math.sin(a) * f], tono(['#55692f', '#63773a', '#4b5f2c', '#7f8450'][(k + i) % 4], k + i, 0.12), arriba); } } });
  // Árbol sin hojas de varios pies, tras el muro y junto a la verja.
  m.con(MAT.madera, () => { const X = -60.4, Z = 49.6, y = suelo(X, Z), rama = (p: V3, d: V3, l: number, r: number, n: number, t: number) => { const q = (f: number, w: number): V3 => [p[0] + d[0] * l * f + (azar(t + w) - 0.5) * l * 0.16, p[1] + d[1] * l * f, p[2] + d[2] * l * f + (azar(t + w + 5) - 0.5) * l * 0.16], fin = q(1, 2); tubo(m, [p, q(0.5, 1), fin], r, tono(['#6f655a', '#7d7466', '#8a8566'][Math.floor(azar(t) * 3)], t, 0.12), n > 2 ? 6 : n > 1 ? 4 : 3, r * 0.55);
      if (n) for (let k = 0; k < (n > 2 ? 4 : 3); k++) { const f = 0.45 + 0.55 * azar(t * 3 + k), a = azar(t * 7 + k * 1.9) * 6.283, o = 0.65, e: V3 = [d[0] + Math.cos(a) * o, d[1] * 0.8 + 0.25 * azar(t + k), d[2] + Math.sin(a) * o], L = Math.hypot(...e); const s = f > 0.95 ? fin : ([p[0] + (fin[0] - p[0]) * f, p[1] + (fin[1] - p[1]) * f, p[2] + (fin[2] - p[2]) * f] as V3); rama(s, [e[0] / L, e[1] / L, e[2] / L], l * (0.55 + 0.2 * azar(t + k * 2)), r * 0.5, n - 1, t * 1.7 + k * 13.1 + 1); } };
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4, i = 0.16 + 0.3 * azar(k); rama([X + Math.cos(a) * 0.17, y - 0.05, Z + Math.sin(a) * 0.17], [Math.cos(a) * i, 0.94, Math.sin(a) * i], 1.75 + 0.6 * azar(k + 3), 0.075, 3, k * 41 + 7); } });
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
  // Juntas abiertas cada dos metros, sin pisar la tapa, y la cinta de adoquín que cruza la acera en la boca del callejón.
  m.con(MAT.hormigon, () => { for (let s = 1.2; s < A.L - 2.6; s += 1.95) tira(s, 0.018, '#5a574f');
    for (let k = 0; k < 220; k++) { const s = 0.3 + (A.L - 0.6) * azar(k * 2.9), q = -0.5 + 0.9 * azar(k * 4.7), r = 0.006 + 0.02 * azar(k * 1.7), n = 5, p = (i: number): V3 => pt(s + Math.cos((i / n) * 6.283) * r * (0.7 + 0.5 * azar(k + (i % n))), q + Math.sin((i / n) * 6.283) * r, 0.006); for (let i = 0; i < n; i++) m.tri(pt(s, q, 0.006), p(i), p(i + 1), ['#8e8b7f', '#7f8170', '#5c5a4e'][k % 3], arriba); } });
  m.con(MAT.adoquin, () => tira(A.L - 1.85, 0.2, '#77736a'));
  m.con(MAT.metal, () => { const s = A.L - 1.1, n = 28; for (let i = 0; i < n; i++) { const p = (j: number, r: number) => pt(s + Math.cos((j / n) * 6.283) * r, 0 + Math.sin((j / n) * 6.283) * r, 0.004); m.tri(pt(s, 0, 0.004), p(i, 0.24), p(i + 1, 0.24), '#4c4340', arriba); m.quad(p(i, 0.24), p(i + 1, 0.24), p(i + 1, 0.29), p(i, 0.29), '#38332f', arriba); m.quad(pt(s + Math.cos((i / n) * 6.283) * 0.13, Math.sin((i / n) * 6.283) * 0.13, 0.007), pt(s + Math.cos(((i + 1) / n) * 6.283) * 0.13, Math.sin(((i + 1) / n) * 6.283) * 0.13, 0.007), pt(s + Math.cos(((i + 1) / n) * 6.283) * 0.15, Math.sin(((i + 1) / n) * 6.283) * 0.15, 0.007), pt(s + Math.cos((i / n) * 6.283) * 0.15, Math.sin((i / n) * 6.283) * 0.15, 0.007), '#5e5450', arriba); } });
}
