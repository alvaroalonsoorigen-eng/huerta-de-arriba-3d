/** Casas de la plaza San Vitores y de la calle Real junto al Ayuntamiento, hueco a hueco: números 2, 4, 11, 13 D y 15, casa de la esquina y nave.
 *  Medido en Street View (marzo de 2025) con la posición y el rumbo de cada cámara ajustados a las esquinas del Catastro; lo que allí no se ve, en la foto de fachada del Catastro (2015). */
import { Color, ShapeUtils, Vector2 } from 'three';
import { alturaSuelo, azar, type Datos, type Edificio } from '../datos';
import LETRAS from './letras.json';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { barra, puertaR, ventanaR, type Hueco } from './carpinteria';
import type { Pared } from './pared';
import type { Segmento } from './edificios';
import { esfera, Plano, tubo, voluta } from './mon/taller';

type P2 = [number, number];
type Obra = { g: (s: number) => number; techo: (s: number) => number; ale: number; cortes: Hueco[]; pisar: (h: Hueco) => Hueco };
const NEGRO = '#1d1c1c', ARRIBA: V3 = [0, 1, 0];

/** Fachada vista desde la calle: `s` de izquierda a derecha, `y` en cota del pueblo. */
class Cara {
  L: number;
  constructor(public m: Malla, public d: Malla, public P: Pared, public o: Obra) { this.L = P.L; }
  p = (s: number, y: number, v: number): V3 => this.P.en(this.L - s, y, v);
  g = (s: number) => this.o.g(this.L - s);
  /** Cota del tejado encima de cada punto del muro: en un hastial sube hacia la cumbre. */
  techo = (s: number) => this.o.techo(this.L - s);
  get n(): V3 { return [this.P.nx, 0, this.P.nz]; }
  caja(M: Malla, mat: number, a: number, b: number, y0: number, y1: number, v0: number, v1: number, c: string) { M.con(mat, () => this.P.caja(M, this.L - b, this.L - a, y0, y1, v0, v1, c)); }
  plano(M: Malla, mat: number, a: number, b: number, y0: number, y1: number, v: number, c: string) { M.con(mat, () => this.P.plano(M, this.L - b, this.L - a, y0, y1, v, c)); }
  poli(M: Malla, mat: number, q: P2[], v: number, c: string) { M.con(mat, () => { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((e) => new Vector2(...e)), [])) M.tri(this.p(...q[i], v), this.p(...q[j], v), this.p(...q[k], v), c, this.n); }); }
  /** Abre un hueco en el muro. Con `paso` es una puerta y su umbral se ajusta a la acera. */
  hueco(a: number, b: number, y0: number, y1: number, paso = false): Hueco { let h: Hueco = { a: this.L - b, b: this.L - a, y0, y1 }; if (paso) { h.paso = true; h = this.o.pisar(h); } this.o.cortes.push(h); return h; }
  tubo(l: [number, number, number][], r: number, c: string, n = 5, mat: number = MAT.metal) { this.d.con(mat, () => tubo(this.d, l.map((e) => this.p(...e)), r, c, n)); }
}

const tono = (c: string, t: number, f = 0.09) => matiz(c, t, f, new Color()).getStyle();
/** Sillar suelto, algo salido del muro. */
const sillar = (C: Cara, a: number, b: number, y0: number, y1: number, v: number, c: string, sem = 0) => C.caja(C.d, MAT.piedra, a + 0.005, b - 0.005, y0 + 0.005, y1 - 0.005, -0.01, v + 0.008 * azar(sem + a * 7 + y0), tono(c, azar(sem * 3.1 + a * 5 + y0 * 11)));
/** Sillares de esquina, largos y cortos alternados y de alturas desiguales. `lado` 0 a la izquierda, 1 a la derecha. */
function esquina(C: Cara, lado: 0 | 1, y0: number, y1: number, tonos: string[], sem: number, k = 1, v = 0.022) {
  for (let y = y0, i = Math.floor(sem) % 2; y < y1 - 0.06; i++) { const h = Math.min(y1 - y, 0.27 + 0.17 * azar(sem + i * 3.7)), w = ((i % 2 ? 0.34 : 0.56) + 0.12 * azar(sem + i * 1.9)) * k; sillar(C, lado ? C.L - w : 0, lado ? C.L : w, y, y + h, v, tonos[Math.floor(azar(sem + i * 5.3) * tonos.length) % tonos.length], sem + i); y += h; }
}
/** Jambas de sillares desiguales a los dos lados de un hueco. */
function jambas(C: Cara, a: number, b: number, y0: number, y1: number, w: number, tonos: string[], sem: number, alto = 0.36, v = 0.022) {
  for (const l of [0, 1]) { const n = Math.max(1, Math.round((y1 - y0) / alto)); for (let i = 0; i < n; i++) { const q = w * (i % 2 ? 0.72 : 1) * (0.9 + 0.25 * azar(sem + i * 2.3 + l)), u = y0 + ((y1 - y0) * i) / n, z = y0 + ((y1 - y0) * (i + 1)) / n; sillar(C, l ? b : a - q, l ? b + q : a, u, z, v, tonos[Math.floor(azar(sem + i * 7.1 + l * 3) * tonos.length) % tonos.length], sem + i); } }
}
const recerco = (C: Cara, a: number, b: number, y0: number, y1: number, w: number, tonos: string[], sem: number, pie = true, v = 0.022) => { jambas(C, a, b, y0, y1, w, tonos, sem, 0.36, v); const n = Math.max(1, Math.round((b - a + 2 * w) / 0.42)); for (let k = 0; k < n; k++) { const u = a - w + ((b - a + 2 * w) * k) / n, z = a - w + ((b - a + 2 * w) * (k + 1)) / n; sillar(C, u, z, y1, y1 + w * 0.95, v, tonos[(k + Math.floor(sem)) % tonos.length], sem + k * 3); if (pie) sillar(C, u, z, y0 - w * 0.6, y0, v, tonos[(k * 2 + Math.floor(sem)) % tonos.length], sem + k * 5); } };

/** Mampostería en relieve: cada piedra es una pieza y el mortero sale en cordón. Los huecos se restan y `vale` deja dibujar solo una parte. */
function mamposteria(C: Cara, [A, B, Y0, Y1]: number[], huecos: number[][], w: number, h: number, sem: number, tonos: string[], junta: string, o: { j?: number; lo?: number; hi?: number; vale?: (s: number, y: number) => boolean } = {}) {
  const m = C.d, nx = Math.max(1, Math.round((B - A) / w)), ny = Math.max(1, Math.round((Y1 - Y0) / h)), W = (B - A) / nx, H = (Y1 - Y0) / ny, z = (i: number, j: number, k: number) => azar(i * 12.9898 + j * 78.233 + k * 37.719 + sem * 5.13), J = o.j ?? 0.02, lo = o.lo ?? 0.014, hi = o.hi ?? 0.032;
  const sitio = (i: number, j: number): P2 | null => (i < -1 || j < -1 || i > nx || j > ny || z(i, j, 9) < 0.08 ? null : [A + (i + 0.5 + (j % 2 ? 0.25 : -0.25) + (z(i, j, 1) - 0.5) * 0.9) * W, Y0 + (j + 0.5 + (z(i, j, 2) - 0.5) * 0.8) * H]);
  const corta = (q: P2[], f: (p: P2) => number) => { const s: P2[] = []; q.forEach((p, n) => { const t = q[(n + 1) % q.length], x = f(p), y = f(t); if (x <= 0) s.push(p); if (x * y < 0) { const l = x / (x - y); s.push([p[0] + (t[0] - p[0]) * l, p[1] + (t[1] - p[1]) * l]); } }); return s; };
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
    const c = sitio(i, j); if (!c) continue;
    let q: P2[] = [[A, Y0], [B, Y0], [B, Y1], [A, Y1]];
    for (let dj = -2; dj <= 2 && q.length; dj++) for (let di = -2; di <= 2 && q.length; di++) { const v = di || dj ? sitio(i + di, j + dj) : null; if (!v) continue; const e = 1.6, a = v[0] - c[0], b = (v[1] - c[1]) * e, k = (v[0] ** 2 - c[0] ** 2 + e * (v[1] ** 2 - c[1] ** 2)) / 2; q = corta(q, (p) => a * p[0] + b * p[1] - k); }
    q = corta(q, (p) => p[1] - C.techo(p[0]) + 0.13);
    if (q.length < 3 || (o.vale && !o.vale(c[0], c[1]))) continue;
    let piezas = [q];
    for (const [a, b, y0, y1] of huecos) piezas = piezas.flatMap((r) => { if (r.every((p) => p[0] <= a) || r.every((p) => p[0] >= b) || r.every((p) => p[1] <= y0) || r.every((p) => p[1] >= y1)) return [r]; const en = corta(corta(r, (p) => a - p[0]), (p) => p[0] - b); return [corta(r, (p) => p[0] - a), corta(r, (p) => b - p[0]), corta(en, (p) => p[1] - y0), corta(en, (p) => y1 - p[1])]; });
    const col = tono(tonos[Math.floor(z(i, j, 3) * tonos.length) % tonos.length], z(i, j, 4), 0.1), jn = tono(junta, z(i, j, 7), 0.05), d = lo * (0.5 + 0.7 * z(i, j, 6));
    for (let r of piezas) {
      r = r.filter((p, n) => { const t = r[(n + 1) % r.length]; return Math.hypot(p[0] - t[0], p[1] - t[1]) > 0.012; }); if (r.length < 3) continue;
      const cx = r.reduce((s, p) => s + p[0], 0) / r.length, cy = r.reduce((s, p) => s + p[1], 0) / r.length, rad = Math.min(...r.map((p, n) => { const t = r[(n + 1) % r.length], l = Math.hypot(t[0] - p[0], t[1] - p[1]); return Math.abs((t[0] - p[0]) * (p[1] - cy) - (p[0] - cx) * (t[1] - p[1])) / l; }));
      const k = Math.max(0.3, 1 - (J * (0.8 + 0.5 * z(i, j, 5))) / Math.max(rad, 0.03)), e = r.map((p): P2 => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
      m.con(MAT.piedra, () => { for (let n = 1; n + 1 < e.length; n++) m.tri(C.p(...e[0], d), C.p(...e[n], d), C.p(...e[n + 1], d), col, C.n); });
      m.con(MAT.liso, () => r.forEach((p, n) => { const f = (n + 1) % r.length; m.quad(C.p(...e[n], d), C.p(...e[f], d), C.p(...r[f], hi), C.p(...p, hi), jn, C.n); }));
    }
  }
}

// ---- letras y piezas menudas ----
const GLIFOS = LETRAS as unknown as Record<string, [number, number[][]]>, TRIS: Record<string, P2[][]> = {};
const area2 = (q: Vector2[]) => q.reduce((s, a, k) => { const b = q[(k + 1) % q.length]; return s + a.x * b.y - b.x * a.y; }, 0);
function glifo(ch: string): P2[][] {
  if (TRIS[ch]) return TRIS[ch];
  const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => Array.from({ length: l.length / 2 }, (_, k) => new Vector2(l[k * 2], l[k * 2 + 1]))), mayor = [...cs].sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)))[0], sg = mayor ? Math.sign(area2(mayor)) : 1;
  const fuera = cs.filter((c) => Math.sign(area2(c)) === sg), dentro = cs.filter((c) => Math.sign(area2(c)) !== sg), o: P2[][] = [];
  for (const c of fuera) { const X = c.map((v) => v.x), Y = c.map((v) => v.y), h = dentro.filter((q) => q.every((v) => v.x >= Math.min(...X) && v.x <= Math.max(...X) && v.y >= Math.min(...Y) && v.y <= Math.max(...Y))), v = [...c, ...h.flat()]; for (const f of ShapeUtils.triangulateShape(c, h)) o.push(f.map((k): P2 => [v[k].x, v[k].y])); }
  return (TRIS[ch] = o);
}
/** Texto centrado en `x`, de `h` de alto y `w` de ancho total. `en` coloca cada punto. */
function letrero(m: Malla, en: (x: number, y: number) => V3, n: V3, t: string, x: number, y: number, h: number, w: number, c: string) {
  const e = w / [...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0); let x0 = x - w / 2;
  m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) m.tri(en(x0 + f[0][0] * e, y + f[0][1] * h), en(x0 + f[1][0] * e, y + f[1][1] * h), en(x0 + f[2][0] * e, y + f[2][1] * h), c, n); x0 += (GLIFOS[ch]?.[0] ?? 0.4) * e; } });
}
/** Placa azul de portal. */
const numero = (C: Cara, s: number, y: number, t: string, v = 0) => { const w = 0.05 + 0.032 * t.length; C.caja(C.d, MAT.plastico, s - w, s + w, y - 0.065, y + 0.065, v, v + 0.012, '#24459c'); letrero(C.d, (a, b) => C.p(a, b, v + 0.02), C.n, t, s, y - 0.04, 0.08, w * 1.5, '#eef0f4'); };
const bajante = (C: Cara, s: number, y0: number, y1: number, c: string, r = 0.045, v = 0.065) => { C.tubo([[s, y0, v], [s, y1, v]], r, c, 8, MAT.plastico); for (let y = y0 + 0.5; y < y1; y += 1.7) C.caja(C.d, MAT.metal, s - r - 0.014, s + r + 0.014, y, y + 0.03, 0, v + r + 0.008, c); };
/** Caja doble de contadores. */
const contadores = (C: Cara, a: number, b: number, y0: number, y1: number, v = 0.02) => { C.caja(C.d, MAT.plastico, a, b, y0, y1, 0, v + 0.02, '#cfcdc4'); for (const k of [0, 1]) { const u = a + (b - a) * (0.12 + 0.42 * k); C.caja(C.d, MAT.plastico, u, u + (b - a) * 0.34, y0 + (y1 - y0) * 0.35, y1 - (y1 - y0) * 0.16, v + 0.02, v + 0.03, '#5f5f56'); } };
/** Cable sujeto a la pared por sus puntos, con comba entre ellos. */
const cable = (C: Cara, l: P2[], r = 0.013, c = '#171717', comba = 0.05, v = 0.03) => { const q: [number, number, number][] = []; l.forEach(([s, y], k) => { q.push([s, y, v + r]); const t = l[k + 1]; if (!t) return; const n = Math.max(1, Math.round(Math.hypot(t[0] - s, t[1] - y) / 0.5)), lado = Math.abs(t[0] - s) > Math.abs(t[1] - y); for (let i = 1; i < n; i++) { const f = i / n; q.push([s + (t[0] - s) * f, y + (t[1] - y) * f - (lado ? comba * 4 * f * (1 - f) : 0), v + r]); } }); C.tubo(q, r, c, 5, MAT.plastico); for (const [s, y] of l) C.caja(C.d, MAT.metal, s - 0.012, s + 0.012, y - 0.02, y + 0.02, 0, v + r, '#3a3a3a'); };
/** Reja de barrotes con dos pletinas, metida en el hueco o a ras. */
const rejaC = (C: Cara, a: number, b: number, y0: number, y1: number, v: number, paso = 0.11, c = NEGRO) => C.d.con(MAT.metal, () => { const n = Math.max(2, Math.round((b - a) / paso)); for (let k = 0; k <= n; k++) barra(C.d, C.P, C.L - (a + ((b - a) * k) / n), y0, y1, v, 0.008, c); for (const y of [y0 + 0.07, (y0 + y1) / 2, y1 - 0.09]) C.P.caja(C.d, C.L - b - 0.03, C.L - a + 0.03, y, y + 0.02, v - 0.012, v + 0.006, c); });
/** Losa y barandilla de balcón. `aros`: barrotes con un aro a media altura, como el del número 11. */
function balcon(C: Cara, a: number, b: number, y: number, v: number, alto: number, gro: number, losa: string, c: string, o: { paso?: number; aros?: boolean; postes?: number[] } = {}) {
  C.caja(C.m, MAT.hormigon, a - 0.05, b + 0.05, y - gro, y, -0.02, v + 0.05, losa); C.caja(C.m, MAT.hormigon, a, b, y - gro - 0.05, y - gro, -0.02, v - 0.04, tono(losa, 0.1, 0.12));
  const M = C.d, L = C.L, paso = o.paso ?? 0.115, n = Math.round((b - a) / paso), k = Math.max(3, Math.round(v / paso)), en = (f: number): [number, number] => [a + (b - a) * f, v];
  M.con(MAT.metal, () => {
    for (const h of [0.1, alto]) { C.P.caja(M, L - b, L - a, y + h - 0.012, y + h + 0.012, v - 0.018, v + 0.018, c); for (const s of [a, b]) C.P.caja(M, L - s - 0.016, L - s + 0.016, y + h - 0.012, y + h + 0.012, 0, v, c); }
    for (let i = 0; i <= n; i++) barra(M, C.P, L - en(i / n)[0], y + 0.1, y + alto, v, 0.007, c);
    for (const s of [a, b]) for (let i = 1; i < k; i++) barra(M, C.P, L - s, y + 0.1, y + alto, (v * i) / k, 0.007, c);
    for (const s of [a, b, ...(o.postes ?? [])]) barra(M, C.P, L - s, y - 0.01, y + alto + 0.03, v, 0.017, c);
    if (o.aros) for (let i = 0; i < n; i++) { const s = a + ((b - a) * (i + 0.5)) / n, r = (b - a) / n / 2 - 0.009; tubo(M, Array.from({ length: 9 }, (_, q) => C.p(s + Math.cos((q * Math.PI) / 4) * r, y + alto * 0.55 + Math.sin((q * Math.PI) / 4) * r, v)), 0.005, c, 4); }
  });
}

// ================= casas =================
const ROJIZOS = ['#a58a68', '#a0856a', '#ad9572', '#9d907c', '#a3805f'], CAL = ['#b3a78f', '#a89a80', '#bdae92', '#a6937a'], ARENISCA = ['#8f5f4c', '#9c6a55', '#85574a', '#a37560'];

/** Real 11: árido proyectado, esquinas y jambas de sillares rojizos, puerta de dos hojas forrada de chapa por abajo y balcón de forja clara. */
function casa11(C: Cara) {
  const { d, L, P } = C, g = C.g(L / 2), OX = '#a9a69e';
  esquina(C, 0, C.g(0.3) - 0.3, C.o.ale - 0.12, ROJIZOS, 3); esquina(C, 1, C.g(L - 0.3) - 0.3, C.o.ale - 0.12, ROJIZOS, 8);
  const pa = 2.87, pb = 4.2, h = C.hueco(pa, pb, g + 0.05, 1.66, true), y0 = h.y0, y1 = h.y1, V = -0.2, gr = '#8d7b62';
  // Derrames y hoja: arriba cuarterones de madera, abajo chapa pardo dorada.
  for (const [a, b, c0, c1] of [[pa - 0.001, pa, y0, y1], [pb, pb + 0.001, y0, y1]]) C.caja(C.m, MAT.piedra, a, b, c0, c1, V - 0.02, 0, gr);
  d.con(MAT.piedra, () => { d.quad(C.p(pa, y0, V), C.p(pa, y0, 0), C.p(pa, y1, 0), C.p(pa, y1, V), gr, [-P.ux, 0, -P.uz]); d.quad(C.p(pb, y0, V), C.p(pb, y0, 0), C.p(pb, y1, 0), C.p(pb, y1, V), gr, [P.ux, 0, P.uz]); d.quad(C.p(pa, y1, V), C.p(pb, y1, V), C.p(pb, y1, 0), C.p(pa, y1, 0), gr, [0, -1, 0]); d.quad(C.p(pa, y0, V), C.p(pb, y0, V), C.p(pb, y0, 0.02), C.p(pa, y0, 0.02), '#98907f', ARRIBA); });
  C.plano(C.m, MAT.madera, pa, pb, y0, y1, V, '#6e4526'); const mid = y0 + (y1 - y0) * 0.47, c = (pa + pb) / 2;
  C.caja(d, MAT.metal, pa + 0.03, pb - 0.03, y0 + 0.015, mid, V, V + 0.05, '#8a7442');
  for (const [a, b] of [[pa + 0.03, c - 0.004], [c + 0.004, pb - 0.03]]) { C.caja(d, MAT.madera, a, b, mid, y1 - 0.02, V, V + 0.035, '#96602f'); const w = (b - a - 0.1) / 2; for (const k of [0, 1]) { const s = a + 0.045 + k * (w + 0.01); C.caja(d, MAT.madera, s, s + w, mid + 0.07, y1 - 0.1, V + 0.035, V + 0.042, '#7b4b24'); C.caja(d, MAT.madera, s + 0.035, s + w - 0.035, mid + 0.11, y1 - 0.14, V + 0.042, V + 0.056, '#a56c38'); } }
  C.caja(d, MAT.metal, pb - 0.16, pb - 0.1, y1 - 0.28, y1 - 0.2, V + 0.05, V + 0.075, '#3a332a');
  // Piedras de la puerta, a los anchos leídos en la foto, y dintel de una pieza.
  for (const [a, b, u, w, t] of [[2.42, pa, y0 - 0.1, 0.62, 1], [2.02, pa, 0.62, 0.86, 0], [1.6, pa, 0.86, 1.5, 4], [2.4, pa, 1.5, y1, 2], [pb, 4.62, y0 - 0.1, 0.72, 2], [pb, 4.98, 0.72, 1.06, 0], [pb, 5.36, 1.06, 1.52, 4], [pb, 4.66, 1.52, y1, 1]]) sillar(C, a, b, u, w, 0.03, ROJIZOS[t], a * 3 + u);
  sillar(C, 2.82, 4.28, y1, 2.36, 0.034, '#a88a69', 5); sillar(C, 2.42, 2.82, y1, 2.36, 0.026, ROJIZOS[4], 6); sillar(C, 4.28, 4.62, y1, 2.36, 0.026, ROJIZOS[1], 7); numero(C, 3.55, 2.1, '11', 0.045);
  // Hueco del medio: persiana blanca y antepecho de forja clara con volutas.
  { const a = 3.06, b = 3.98, q0 = 2.38, q1 = 3.84, H = C.hueco(a, b, q0, q1); ventanaR(C.m, d, P, H, { carp: '#dcdcd6', pared: '#a99a82', persiana: 0.93, colorPersiana: '#d9d9d4', sem: 11.7 });
    jambas(C, a, b, q0, q1 - 0.36, 0.42, CAL, 21, 0.46, 0.026); sillar(C, a - 0.95, a, q1 - 0.36, q1 + 0.02, 0.026, CAL[1], 1); sillar(C, b, b + 0.82, q1 - 0.36, q1 + 0.02, 0.026, CAL[2], 2); sillar(C, a - 0.3, b + 0.34, q1 + 0.02, q1 + 0.24, 0.026, CAL[0], 3);
    d.con(MAT.metal, () => { const t = q0 + 0.78, v = 0.02; for (const y of [q0 + 0.05, t]) tubo(d, [C.p(a, y, v), C.p(b, y, v)], 0.011, OX, 5); for (let k = 0; k <= 4; k++) { const s = a + 0.02 + ((b - a - 0.04) * k) / 4; tubo(d, [C.p(s, q0 + 0.05, v), C.p(s, t, v)], 0.008, OX, 4); if (k === 4) break; const m0 = s + (b - a - 0.04) / 8; for (const [y, a0, vu] of [[q0 + 0.24, 0, 1.25], [q0 + 0.58, 3.14, 1.25]]) tubo(d, voluta(m0, y, 0.01, 0.075, a0, vu, 12).map(([x, yy]) => C.p(x, yy, v)), 0.005, OX, 4); } }); }
  // Balcón alto.
  { const y = 4.3, top = Math.min(5.98, C.o.ale - 0.42), a = 3.05, b = 4.0, H = C.hueco(a, b, y + 0.02, top); ventanaR(C.m, d, P, H, { carp: '#d8d8d2', pared: '#a99a82', persiana: 0.9, colorPersiana: '#dadad5', sem: 4.2 }); jambas(C, a, b, y, top, 0.3, CAL, 31, 0.42, 0.024); sillar(C, a - 0.26, b + 0.26, top, top + 0.2, 0.024, CAL[1], 9); balcon(C, 2.4, 4.68, y, 0.62, 0.95, 0.11, '#8f897c', OX, { aros: true }); }
  // Cable negro entre pisos, bajada junto a la esquina izquierda y caja blanca.
  cable(C, [[0.02, 4.02], [1.5, 4.0], [2.9, 3.97], [4.2, 3.98], [5.7, 4.05], [L - 0.02, 4.1]], 0.02, '#171717', 0.03, 0.045); cable(C, [[0.98, 4.02], [0.98, 2.95], [0.72, 2.8]], 0.013); cable(C, [[0.8, 2.62], [1.6, 2.6], [2.75, 2.42]], 0.006, '#6d6a64', 0.02, 0.012); C.caja(d, MAT.plastico, 0.36, 0.72, 2.45, 2.88, 0.03, 0.17, '#cfcdc4');
}
/** Costado del 11 hacia el Ayuntamiento: revoco claro caído por abajo, dos ventanucos con reja y bajante parda. */
function lado11(C: Cara) {
  const { L } = C; esquina(C, 0, C.g(0.3) - 0.3, C.o.ale - 0.12, ROJIZOS, 14);
  for (const [a, b, y0, y1, v] of [[5.3, 5.88, 2.7, 3.5, 0.05], [5.28, 5.76, 4.72, 5.4, 0.03]]) { const H = C.hueco(a, b, y0, y1); ventanaR(C.m, C.d, C.P, H, { carp: '#8d8574', pared: '#cbbfa8', sem: 9.3 + y0 }); C.caja(C.d, MAT.enfoscado, a - 0.16, a, y0 - 0.12, y1 + 0.14, 0, 0.012, '#d9d0bd'); C.caja(C.d, MAT.enfoscado, b, b + 0.16, y0 - 0.12, y1 + 0.14, 0, 0.012, '#d9d0bd'); C.caja(C.d, MAT.enfoscado, a, b, y1, y1 + 0.14, 0, 0.012, '#d9d0bd'); rejaC(C, a + 0.02, b - 0.02, y0 - 0.03, y1 + 0.03, v, 0.1, '#3a2c26'); }
  const cae = (s: number) => 0.55 + 0.32 * s + 0.35 * Math.sin(s * 2.1) * azar(Math.round(s * 2)) + (azar(Math.round(s * 5) + 3) - 0.5) * 0.3;
  mamposteria(C, [0.45, L - 0.2, C.g(1) - 0.2, 3.4], [], 0.25, 0.15, 4, ['#a08a70', '#97836b', '#8f7e6a', '#aa957a', '#957a63'], '#b3a288', { j: 0.009, hi: 0.018, vale: (s, y) => y < cae(s) || (s > 6.1 && y < 3.2 && azar(Math.round(s * 4) + Math.round(y * 5) * 7) < 0.5) });
  bajante(C, L - 0.1, C.g(L - 0.2) - 0.05, C.o.ale - 0.35, '#4a3a33'); cable(C, [[0.2, 4.55], [2.2, 4.5], [4.4, 4.42], [L - 0.2, 4.4]], 0.013); cable(C, [[0.2, 4.7], [3.2, 4.62], [L - 0.2, 4.5]], 0.009);
}

/** Cordón de mortero sobre una grieta: curva seguida por los puntos, sin juntas entre tramos. */
function cordon(C: Cara, l: P2[], n: number) {
  const pt = (k: number) => l[Math.max(0, Math.min(l.length - 1, k))], c: P2[] = [];
  for (let k = 0; k + 1 < l.length; k++) { const N = Math.max(2, Math.round(Math.hypot(pt(k + 1)[0] - pt(k)[0], pt(k + 1)[1] - pt(k)[1]) / 0.035)); for (let i = k ? 1 : 0; i <= N; i++) { const t = i / N, f = (e: 0 | 1) => 0.5 * (2 * pt(k)[e] + (pt(k + 1)[e] - pt(k - 1)[e]) * t + (2 * pt(k - 1)[e] - 5 * pt(k)[e] + 4 * pt(k + 1)[e] - pt(k + 2)[e]) * t * t + (3 * pt(k)[e] - pt(k - 1)[e] - 3 * pt(k + 1)[e] + pt(k + 2)[e]) * t * t * t); c.push([f(0) + (azar(n * 31 + c.length * 1.7) - 0.5) * 0.008, f(1)]); } }
  const M = c.length - 1, bordes = c.map((p, i): [P2, P2] => { const a = c[Math.max(0, i - 1)], b = c[Math.min(M, i + 1)], e = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / e, y = (b[0] - a[0]) / e, punta = Math.sqrt(Math.min(1, (Math.min(i, M - i) + 0.15) / 2)), w = (s: number) => punta * (0.019 + 0.012 * azar(n * 7 + Math.floor(i / 3) + s * 50) + 0.005 * azar(i * 3.1 + s * 9)); return [[p[0] + x * w(1), p[1] + y * w(1)], [p[0] - x * w(2), p[1] - y * w(2)]]; });
  for (let i = 0; i < M; i++) C.poli(C.d, MAT.enfoscado, [bordes[i][0], bordes[i][1], bordes[i + 1][1], bordes[i + 1][0]], 0.006 + n * 0.0006, '#9a9089');
}
/** Número 2 hacia la calle Real: revoco con grietas selladas, balcón corrido con dos puertas y ventana baja con reja. */
function casa2real(C: Cara) {
  const { d, m, P, L } = C, PA = '#a39282', HI = '#2a2b2d', y = 2.74;
  const b1 = C.hueco(1.0, 1.76, y + 0.02, 4.76), b2 = C.hueco(4.1, 4.95, y + 0.02, 4.86); ventanaR(m, d, P, b1, { carp: '#dcdcd8', pared: PA, sem: 3.4, prof: 0.24, metal: true }); C.caja(d, MAT.plastico, 1.05, 1.71, y + 0.03, y + 0.72, -0.21, -0.17, '#d6d6d1');
  ventanaR(m, d, P, b2, { carp: '#d8d8d3', pared: PA, persiana: 0.99, colorPersiana: '#dddcd8', sem: 6.1, prof: 0.2 });
  balcon(C, 0.36, 5.68, y, 0.52, 0.95, 0.12, '#6f6b63', HI, { postes: [2.95], paso: 0.125 });
  const v = C.hueco(0.63, 1.28, 1.4, 2.2); ventanaR(m, d, P, v, { carp: '#5b5a55', pared: '#8f8172', sem: 8.8 }); rejaC(C, 0.65, 1.26, 1.41, 2.19, -0.05, 0.12);
  // Brazos de los toldos, tendedero, gancho y foco de la esquina.
  for (const [s, h] of [[0.5, 4.42], [5.5, 4.72]]) { C.tubo([[s, h, 0], [s - 0.03, h + 0.05, 0.55]], 0.014, HI); C.caja(d, MAT.metal, s - 0.04, s + 0.04, h - 0.06, h + 0.06, 0, 0.012, HI); }
  for (const h of [4.5, 4.56, 4.62]) C.tubo([[2.25, h, 0.09], [3.72, h, 0.09]], 0.007, '#c8cac8'); for (const s of [2.27, 3.7]) C.tubo([[s, 4.3, 0.01], [s, 4.62, 0.02], [s, 4.62, 0.16], [s, 4.48, 0.16]], 0.011, '#b9bcba');
  C.tubo([[6.78, 2.5, 0], [6.45, 2.52, 0.06], [6.32, 2.46, 0.08], [6.28, 2.54, 0.08], [6.33, 2.6, 0.08]], 0.014, HI); C.caja(d, MAT.metal, L - 0.42, L - 0.1, C.o.ale - 0.62, C.o.ale - 0.42, 0.1, 0.2, '#8d9296'); C.caja(d, MAT.metal, L - 0.28, L - 0.24, C.o.ale - 0.55, C.o.ale - 0.49, 0, 0.1, '#6d7072');
  d.con(MAT.metal, () => esfera(d, C.p(2.7, y - 0.25, 0.1), 0.06, HI, 8)); C.tubo([[2.7, y - 0.25, 0], [2.7, y - 0.25, 0.1]], 0.012, HI);
  contadores(C, 5.95, 6.42, 1.38, 1.76);
  // Rótulo pintado de la carretera, sobre su piedra.
  C.caja(d, MAT.enfoscado, 6.56, 7.2, 2.9, 3.25, 0, 0.034, '#b5a893'); for (const [t, h] of [['SALIDA', 3.1], ['CANALES', 2.95]] as [string, number][]) letrero(d, (a, b) => C.p(a, b, 0.042), C.n, t, 6.88, h, 0.09, t === 'SALIDA' ? 0.42 : 0.5, '#7a5a48');
  // Grietas selladas con mortero gris (Street View, marzo de 2025): cordones continuos, de ancho irregular y punta redonda, que se ramifican alrededor de los contadores.
  for (const [i, l] of ([[[5.42, 2.6], [5.5, 2.5], [5.55, 2.24], [5.32, 2.03], [5.17, 1.86], [5.03, 1.82]], [[5.54, 2.27], [5.72, 2.01], [5.9, 1.8]], [[4.94, 1.1], [5.27, 1.12], [5.52, 1.29], [5.77, 1.34], [5.98, 1.32]], [[5.25, 1.46], [5.27, 1.12], [5.42, 0.94], [5.52, 0.68], [5.52, 0.42]], [[5.94, 1.33], [5.985, 1.05], [6.04, 0.68], [6.1, 0.45]], [[6.15, 1], [6.23, 1.2], [6.45, 1.23]], [[6.59, 2.2], [6.57, 1.92], [6.5, 1.74]]] as P2[][]).entries()) cordon(C, l, i);
  esquina(C, 1, C.g(L - 0.2) - 0.3, C.o.ale - 0.2, CAL, 40, 0.72); bajante(C, 0.07, C.g(0.2) - 0.05, C.o.ale - 0.3, '#b6b3ab');
}
/** Número 2 hacia la plaza: mampostería, balcón pequeño, reja alargada y puerta metálica. */
function casa2plaza(C: Cara) {
  const { d, m, P } = C, HI = '#2a2b2d', y = 2.66;
  const b = C.hueco(2.3, 3.1, y + 0.02, 4.78); ventanaR(m, d, P, b, { carp: '#d8d8d3', pared: '#a8987f', persiana: 0.99, colorPersiana: '#dddcd8', sem: 5.5 }); jambas(C, 2.3, 3.1, y, 4.78, 0.24, CAL, 51, 0.4); sillar(C, 2.05, 3.35, 4.78, 5.02, 0.024, CAL[2], 52);
  balcon(C, 1.65, 3.72, y, 0.6, 0.95, 0.14, '#77736a', HI, { paso: 0.125 });
  const r = C.hueco(1.38, 2.18, 0.98, 2.16); ventanaR(m, d, P, r, { carp: '#77736a', pared: '#a8987f', sem: 7.7 }); recerco(C, 1.38, 2.18, 0.98, 2.16, 0.2, CAL, 53); rejaC(C, 1.4, 2.16, 0.92, 2.22, 0.05, 0.12);
  const p = C.hueco(3.28, 4.08, C.g(3.7) + 0.05, 2.2, true); puertaR(m, d, P, p, 2, '#8e8f8b', '#a8987f', 3.3); jambas(C, 3.28, 4.08, p.y0, p.y1, 0.2, CAL, 54); sillar(C, 3.06, 4.3, p.y1, p.y1 + 0.24, 0.024, CAL[0], 55); numero(C, 3.68, p.y1 + 0.12, '2', 0.035);
  esquina(C, 0, C.g(0.2) - 0.3, C.o.ale - 0.2, CAL, 40, 1.05);
  C.tubo([[0.5, 2.5, 0.02], [0.25, 2.52, 0.05], [0.02, 2.5, 0.04]], 0.014, HI);
}

/** Quiebra los lados de un contorno para que el borde del revoco caído no quede recto. */
const roto = (q: P2[], sem: number): P2[] => q.flatMap((a, k) => { const b = q[(k + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.16)); return Array.from({ length: n }, (_, i): P2 => { const t = i / n, o = i ? (azar(sem + k * 7.3 + i * 2.9) - 0.5) * 0.14 : 0; return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * o, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * o]; }); });

/** Número 4: puerta con dos peldaños y chapa, ventana alta con antepecho, ventanuco enrejado y un hueco cegado con sillares. */
function casa4(C: Cara) {
  const { d, m, P, L } = C, g = C.g(0.9), PA = '#a8987f', pa = 0.42, pb = 1.44, y0 = g + 0.34;
  // Paños de revoco ocre que quedan sobre la piedra.
  C.poli(d, MAT.enfoscado, roto([[2.1, g - 0.1], [L - 0.35, g - 0.1], [L - 0.3, 1.2], [L - 0.42, 2.1], [L - 0.36, 2.9], [3.9, 3.05], [3.75, 4.3], [3.3, 4.55], [2.75, 4.4], [2.62, 3.4], [2.3, 2.95], [2.18, 2.3], [2.02, 1.5], [2.16, 0.8]], 7), 0.008, '#ad9870');
  const h = C.hueco(pa, pb, y0, 2.36); h.paso = true; puertaR(m, d, P, h, 1, '#6b4630', PA, 5.1); C.caja(d, MAT.metal, pa + 0.07, pb - 0.07, y0 + 0.03, y0 + 0.82, -0.2, -0.17, '#6f6250');
  for (const [k, f] of [[0, 0.62], [1, 0.32]]) C.caja(m, MAT.piedra, pa - 0.14, pb + 0.14, g - 0.4, y0 - 0.16 + k * 0.155, -0.02, f, tono('#8f8878', k * 0.7));
  jambas(C, pa, pb, y0 - 0.2, 2.36, 0.26, CAL, 61); sillar(C, pa - 0.22, pb + 0.22, 2.36, 2.66, 0.03, '#a4957c', 62); numero(C, pa - 0.1, 2.5, '4', 0.05);
  { const a = 0.6, b = 1.27, H = C.hueco(a, b, 2.98, 4.42); ventanaR(m, d, P, H, { carp: '#3b3029', pared: PA, sem: 2.2 }); recerco(C, a, b, 2.98, 4.42, 0.22, CAL, 63, false); sillar(C, a - 0.24, b + 0.24, 2.84, 2.98, 0.05, CAL[0], 64); rejaC(C, a + 0.02, b - 0.02, 3.0, 3.62, 0.0, 0.12); }
  { const H = C.hueco(2.92, 3.45, 1.62, 2.26); ventanaR(m, d, P, H, { carp: '#4a3d33', pared: PA, sem: 6.6 }); recerco(C, 2.92, 3.45, 1.62, 2.26, 0.17, CAL, 65); rejaC(C, 2.94, 3.43, 1.58, 2.3, 0.045, 0.11); }
  // Hueco alto cegado con sillares dentro de su recerco.
  recerco(C, 2.78, 3.5, 3.05, 4.2, 0.19, ['#a08e74', '#94836c'], 66, true, 0.03); for (const [a, b, u, w] of [[2.78, 3.5, 3.05, 3.5], [2.78, 3.12, 3.5, 3.86], [3.12, 3.5, 3.5, 3.86], [2.78, 3.5, 3.86, 4.2]]) sillar(C, a, b, u, w, 0.014, '#a88a5c', a + u);
  cable(C, [[2.05, C.o.ale - 0.4], [2.1, 4.1], [2.02, 2.95]], 0.012); C.caja(d, MAT.plastico, 1.92, 2.12, 2.7, 2.95, 0, 0.07, '#3a3532'); bajante(C, L - 0.09, C.g(L - 0.2) - 0.05, C.o.ale - 0.3, '#2c2a2a');
}

/** 13 D: mampostería con recercos de arenisca roja, dos balconeras con antepecho y portón de tablas claveteadas. */
function casa13(C: Cara) {
  const { d, m, P, L } = C, RO = ['#7a3f2c', '#6b3626'], PA = '#8f6552', T = 3.5, HI = '#26221f';
  const vent = (a: number, b: number, y0: number, y1: number, sem: number, pers = 0.1) => { const H = C.hueco(a, b, y0, y1); ventanaR(m, d, P, H, { carp: RO[0], pared: PA, persiana: pers, colorPersiana: RO[0], sem }); recerco(C, a, b, y0, y1, 0.26, ARENISCA, sem); return H; };
  for (const [a, b, y1] of [[1.0, 1.95, 5.38], [5.1, 6.18, 5.46]]) { vent(a, b, T, y1, a * 3 + 0.7, 0.09); C.caja(d, MAT.piedra, a - 0.1, b + 0.1, T - 0.07, T + 0.005, -0.12, 0.09, ARENISCA[0]);
    d.con(MAT.metal, () => { const v = 0.06, n = Math.round((b - a) / 0.09); for (const y of [T + 0.06, T + 0.72, T + 0.92]) C.P.caja(d, L - b - 0.02, L - a + 0.02, y, y + 0.02, v - 0.012, v + 0.012, HI); for (const s of [a - 0.01, b + 0.01]) for (const y of [T + 0.06, T + 0.92]) C.P.caja(d, L - s - 0.01, L - s + 0.01, y, y + 0.02, 0, v, HI); for (let k = 0; k <= n; k++) barra(d, P, L - (a + ((b - a) * k) / n), T + 0.06, T + 0.94, v, 0.006, HI); for (let k = 0; k < n; k += 1) { const s = a + ((b - a) * (k + 0.5)) / n, r = (b - a) / n / 2 - 0.007; tubo(d, Array.from({ length: 7 }, (_, q) => C.p(s + Math.cos((q * Math.PI) / 3) * r, T + 0.83 + Math.sin((q * Math.PI) / 3) * r, v)), 0.004, HI, 4); } }); }
  const alto = Math.min(6.3, C.o.ale - 0.3); for (const [a, b] of [[1.08, 2.0], [5.08, 6.12]]) { vent(a, b, alto - 0.52, alto, a * 5 + 1.1, 0); rejaC(C, a + 0.02, b - 0.02, alto - 0.52, alto, -0.03, 0.08, HI); }
  for (const [a, b] of [[1.05, 1.83], [3.0, 3.8]]) { vent(a, b, 1.72, 2.62, a * 7 + 2.3, 0.12); rejaC(C, a + 0.02, b - 0.02, 1.7, 2.6, 0.0, 0.1, HI); C.caja(d, MAT.piedra, a - 0.12, b + 0.12, 1.66, 1.725, -0.1, 0.1, ARENISCA[2]); }
  // Portón: catorce tablas, tres mirillas, puerta de paso y filas de clavos.
  { const a = 4.42, b = 6.95, h = C.hueco(a, b, C.g(5.7) + 0.05, 2.86, true), V = -0.16, n = 14; d.con(MAT.piedra, () => { d.quad(C.p(a, h.y0, V), C.p(a, h.y0, 0), C.p(a, h.y1, 0), C.p(a, h.y1, V), PA, [-P.ux, 0, -P.uz]); d.quad(C.p(b, h.y0, V), C.p(b, h.y0, 0), C.p(b, h.y1, 0), C.p(b, h.y1, V), PA, [P.ux, 0, P.uz]); d.quad(C.p(a, h.y1, V), C.p(b, h.y1, V), C.p(b, h.y1, 0), C.p(a, h.y1, 0), PA, [0, -1, 0]); d.quad(C.p(a, h.y0, V), C.p(b, h.y0, V), C.p(b, h.y0, 0.04), C.p(a, h.y0, 0.04), '#8b867c', ARRIBA); });
    C.plano(m, MAT.madera, a, b, h.y0, h.y1, V, '#3d1e15'); for (let k = 0; k < n; k++) { const s = a + ((b - a) * k) / n, e = a + ((b - a) * (k + 1)) / n; C.caja(d, MAT.madera, s + 0.005, e - 0.005, h.y0 + 0.02, h.y1 - 0.02, V, V + 0.03 + (k % 2) * 0.006, tono('#643022', azar(k * 3.3), 0.12)); for (let q = 0; q < 7; q++) { const y = h.y0 + 0.14 + ((h.y1 - h.y0 - 0.3) * q) / 6; C.caja(d, MAT.metal, (s + e) / 2 - 0.013, (s + e) / 2 + 0.013, y - 0.013, y + 0.013, V + 0.03, V + 0.047, '#231a17'); } }
    for (const s of [4.98, 5.62, 6.33]) { C.caja(d, MAT.metal, s - 0.06, s + 0.06, h.y1 - 0.36, h.y1 - 0.22, V + 0.03, V + 0.048, '#2c1c16'); C.plano(d, MAT.vidrio, s - 0.042, s + 0.042, h.y1 - 0.34, h.y1 - 0.24, V + 0.056, '#20262b'); } C.caja(d, MAT.metal, 5.2, 5.32, h.y0 + 0.95, h.y0 + 0.98, V + 0.03, V + 0.09, HI);
    const nn = 6; for (let k = 0; k < nn; k++) sillar(C, a - 0.32 + ((b - a + 0.64) * k) / nn, a - 0.32 + ((b - a + 0.64) * (k + 1)) / nn, h.y1, h.y1 + 0.32, 0.026, ARENISCA[k % 4], k); jambas(C, a, b, h.y0 - 0.1, h.y1, 0.3, ARENISCA, 71); }
  // Placa de hierro con aspa, número, farolillo, contadores y piedra con inscripción muy gastada.
  { const s = 5.62, y = 3.07; C.caja(d, MAT.metal, s - 0.14, s + 0.14, y, y + 0.34, 0, 0.045, '#232326'); d.con(MAT.metal, () => { for (const k of [-1, 1]) tubo(d, [C.p(s - 0.1 * k, y + 0.04, 0.05), C.p(s, y + 0.17, 0.052), C.p(s + 0.1 * k, y + 0.3, 0.05)], 0.008, '#3d3d40', 4); for (const [a, b] of [[-0.12, -0.12], [0.12, 0.12]]) tubo(d, [C.p(s + a, y + 0.02, 0.05), C.p(s + b, y + 0.32, 0.05)], 0.007, '#3d3d40', 4); }); }
  numero(C, 5.62, 2.97, '13D', 0.04);
  { const s = 4.08, y = 2.86, e = (a: number, b: number, v: number): V3 => C.p(s + a, y + b, v); C.tubo([[s, y - 0.12, 0], [s, y - 0.1, 0.12]], 0.014, HI); d.con(MAT.metal, () => { tubo(d, [e(0, -0.13, 0.12), e(0, -0.06, 0.12)], 0.03, HI, 6, 0.07); tubo(d, [e(0, 0.14, 0.12), e(0, 0.24, 0.12)], 0.1, HI, 6, 0.015); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + 0.5; tubo(d, [e(Math.cos(a) * 0.06, -0.06, 0.12 + Math.sin(a) * 0.06), e(Math.cos(a) * 0.085, 0.15, 0.12 + Math.sin(a) * 0.085)], 0.007, HI, 4); } }); d.con(MAT.plastico, () => tubo(d, [e(0, -0.05, 0.12), e(0, 0.14, 0.12)], 0.055, '#d8d2bd', 6, 0.075)); }
  contadores(C, 3.9, 4.12, 2.0, 2.3); C.caja(d, MAT.piedra, 3.86, 4.6, 3.86, 4.24, 0, 0.026, '#a8795f');
  d.con(MAT.piedra, () => { for (const [y, n] of [[4.08, 7], [3.93, 4]]) for (let k = 0; k < n; k++) { const s = 4.23 + (k - (n - 1) / 2) * 0.09, t = azar(k * 3 + y); tubo(d, [C.p(s - 0.02, y, 0.028), C.p(s + 0.02 * (t - 0.3), y + 0.09, 0.028)], 0.005, '#7a5442', 4); if (t > 0.4) tubo(d, [C.p(s + 0.025, y, 0.028), C.p(s + 0.02 * (t - 0.3), y + 0.09, 0.028)], 0.005, '#7a5442', 4); } });
  bajante(C, L - 0.12, C.g(L - 0.2) - 0.05, C.o.ale - 0.35, '#3a2d28');
}

const PARDAS = ['#8f7a66', '#84705f', '#978270', '#7d6a5c', '#a08b75'], JUNTA = '#c9c2b2', RECERCO = '#bfb6a5';
const cerco = (C: Cara, a: number, b: number, y0: number, y1: number, w: number) => { for (const [s, e, u, v] of [[a - w, a, y0 - 0.04, y1 + w], [b, b + w, y0 - 0.04, y1 + w], [a, b, y1, y1 + w]]) C.caja(C.d, MAT.enfoscado, s, e, u, v, 0, 0.04, RECERCO); };
/** Casa de la señal de Logroño, costado a la calle Real: piedra parda con la junta blanca en relieve y zócalo de cemento. */
function lado15(C: Cara) {
  const { d, m, P, L } = C, G = 1.8, H: number[][] = [], PE = '#6b5846';
  const v = (a: number, b: number, y0: number, y1: number, w: number, per: number, sem: number) => { ventanaR(m, d, P, C.hueco(a, b, y0, y1), { carp: '#5c5148', pared: RECERCO, persiana: per, colorPersiana: PE, sem }); cerco(C, a, b, y0, y1, w); C.caja(d, MAT.piedra, a - 0.05, b + 0.05, y0 - 0.05, y0 + 0.004, -0.1, 0.06, '#7d766a'); H.push([a - w, b + w, y0 - 0.05, y1 + w]); };
  v(1.72, 2.41, G + 1.15, G + 1.98, 0.27, 0.97, 1.3); v(3.47, 4.3, G + 1.15, G + 2.04, 0.27, 0.97, 2.6); v(1.29, 1.85, G + 3.2, G + 3.8, 0.13, 0.97, 3.9); v(2.35, 2.78, G + 3.26, G + 3.86, 0.17, 0.97, 4.8);
  // Los ventanucos altos solo se ven a medias: el sitio es el de la foto, el tamaño es estimado.
  for (const [a, b] of [[2.35, 2.8], [3.6, 4.2]]) { v(a, b, G + 5.3, G + 5.85, 0.12, 0, a * 3); rejaC(C, a + 0.02, b - 0.02, G + 5.3, G + 5.85, 0.02, 0.1); }
  mamposteria(C, [0.08, L - 0.42, G + 0.72, C.o.ale + 2.6], H, 0.44, 0.29, 7, PARDAS, JUNTA, { j: 0.013 });
  esquina(C, 1, G + 0.72, C.o.ale - 0.12, ['#9c8a72', '#94826c', '#a8977e'], 17, 0.8, 0.034);
  cable(C, [[0.1, G + 3.98], [2.6, G + 4.2], [5.9, G + 4.55], [L - 0.05, G + 4.6]], 0.028, '#171717', 0.06, 0.05); cable(C, [[0.1, G + 3.9], [3, G + 4.14], [5.86, G + 4.46]], 0.018, '#171717', 0.09, 0.05); cable(C, [[5.98, G + 4.55], [5.98, G + 2.7], [5.86, G + 2.62]], 0.022); C.caja(d, MAT.plastico, 5.72, 5.94, G + 2.68, G + 2.98, 0.03, 0.13, '#b9bda9'); C.caja(d, MAT.plastico, 6.12, 6.3, G + 4.42, G + 4.56, 0.03, 0.13, '#c4c4bc'); C.caja(d, MAT.plastico, 3.78, 3.93, G + 0.36, G + 0.5, 0, 0.03, '#c6c4bb');
  bajante(C, 0.04, G - 0.05, C.o.ale - 0.3, '#2f2927');
}
/** La misma casa por su puerta, el número 15 (Catastro, 2015): balcón corrido, dos ventanas bajas y puerta de aluminio. */
function frente15(C: Cara) {
  const { d, m, P, L } = C, G = C.g(6.1), H: number[][] = [], PE = '#6d6a63', w = 0.17;
  const v = (a: number, b: number, y0: number, y1: number, per: number, sem: number) => { ventanaR(m, d, P, C.hueco(a, b, y0, y1), { carp: '#4a4540', pared: RECERCO, persiana: per, colorPersiana: PE, sem }); cerco(C, a, b, y0, y1, w); H.push([a - w, b + w, y0 - 0.05, y1 + w]); };
  v(2.3, 3.17, G + 0.72, G + 1.75, 0.97, 1.1); v(3.88, 4.72, G + 0.8, G + 1.72, 0.97, 2.1); const y = G + 2.5; v(2.04, 2.95, y + 0.02, y + 1.86, 0.97, 3.1); v(4.7, 5.62, y + 0.02, y + 1.86, 0.97, 4.1); v(5.02, 5.62, G + 5.08, G + 5.62, 0, 5.1); rejaC(C, 5.04, 5.6, G + 5.08, G + 5.62, 0.02, 0.11);
  balcon(C, 1.64, 6.1, y, 0.62, 0.95, 0.13, '#8a857a', NEGRO, { postes: [3.87] });
  const p = C.hueco(5.78, 6.6, G + 0.05, G + 2.12, true); puertaR(m, d, P, p, 2, '#5b4c3a', RECERCO, 8.4); cerco(C, 5.78, 6.6, p.y0, p.y1, 0.12); H.push([5.66, 6.72, G - 1, p.y1 + 0.12], [1.6, 6.15, y - 0.2, y]); numero(C, 6.2, p.y1 + 0.24, '15', 0.034); contadores(C, 5.2, 5.5, G + 1.35, G + 1.65, 0.03);
  mamposteria(C, [0.42, L - 0.05, Math.max(C.g(0.5), C.g(L / 2), G) + 0.35, C.o.ale - 0.05], H, 0.44, 0.29, 9, PARDAS, JUNTA, { j: 0.013 }); esquina(C, 0, C.g(0.3) + 0.7, C.o.ale - 0.12, ['#9c8a72', '#94826c', '#a8977e'], 17, 0.8, 0.034);
  cable(C, [[0.05, G + 4.62], [3, G + 4.6], [L - 0.05, G + 4.55]], 0.016, '#171717', 0.08, 0.045); bajante(C, L - 0.05, C.g(L - 0.2) - 0.05, C.o.ale - 0.3, '#2f2927');
}
/** Costado del 29 a la calle Real: dos ventanas con persiana rojiza y recerco claro de sillares. */
function lado29(C: Cara) {
  const { d, m, P } = C, G = 1.79; for (const [a, b, y0, y1, w] of [[3.39, 4.33, G + 1.9, G + 2.76, 0.28], [3.62, 4.14, G + 4.05, G + 4.7, 0.2]]) { ventanaR(m, d, P, C.hueco(a, b, y0, y1), { carp: '#6a4536', pared: '#b5a78e', persiana: 0.97, colorPersiana: '#7a4a38', sem: a }); recerco(C, a, b, y0, y1, w, ['#b8aa90', '#ada087'], 81 + y0); }
}
/** Nave: hastial de revoco y portón granate de dos hojas. */
function nave(C: Cara) {
  const { d, m, P } = C, a = 1.21, b = 3.43, PA = '#9f9184', h = C.hueco(a, b, C.g(2.3) + 0.04, C.g(2.3) + 2.62, true), V = -0.14, R = '#5a2229', c = (a + b) / 2;
  d.con(MAT.enfoscado, () => { d.quad(C.p(a, h.y0, V), C.p(a, h.y0, 0), C.p(a, h.y1, 0), C.p(a, h.y1, V), PA, [-P.ux, 0, -P.uz]); d.quad(C.p(b, h.y0, V), C.p(b, h.y0, 0), C.p(b, h.y1, 0), C.p(b, h.y1, V), PA, [P.ux, 0, P.uz]); d.quad(C.p(a, h.y1, V), C.p(b, h.y1, V), C.p(b, h.y1, 0), C.p(a, h.y1, 0), PA, [0, -1, 0]); d.quad(C.p(a, h.y0, V), C.p(b, h.y0, V), C.p(b, h.y0, 0.05), C.p(a, h.y0, 0.05), '#8b867c', ARRIBA); });
  C.plano(m, MAT.metal, a, b, h.y0, h.y1, V, R); for (const [u, w] of [[a + 0.02, c - 0.006], [c + 0.006, b - 0.02]]) { const n = 9; for (let k = 0; k < n; k++) C.caja(d, MAT.metal, u + ((w - u) * k) / n + 0.006, u + ((w - u) * (k + 1)) / n - 0.006, h.y0 + 0.03, h.y1 - 0.03, V, V + 0.022, tono(R, azar(k + u), 0.05)); }
  C.caja(d, MAT.metal, c + 0.05, c + 0.09, h.y0 + 1.02, h.y0 + 1.2, V + 0.022, V + 0.05, '#8c8778');
}

type Lado = { id: string; de: P2; a: P2; f: (C: Cara) => void; suma?: boolean };
const V9 = (s: string) => s.replace('_', 'VM9632N_');
/** Extremos tal como están en el Catastro. */
const LADOS: Lado[] = [
  { id: V9('3329306_part1'), de: [-12.3, -23.8], a: [-5.6, -21.7], f: casa11 }, { id: V9('3329306_part1'), de: [-5.6, -21.7], a: [-3.6, -28.7], f: lado11 },
  { id: V9('3329306_part1'), de: [-9.6, -34.5], a: [-12.3, -23.8], f: (C) => esquina(C, 1, C.g(C.L - 0.3) - 0.3, C.o.ale - 0.12, ROJIZOS, 3), suma: true },
  { id: V9('3329904_part1'), de: [3.4, -14.9], a: [-3.1, -11.7], f: casa2real }, { id: V9('3329904_part1'), de: [-3.1, -11.7], a: [-1.2, -7.2], f: casa2plaza },
  { id: V9('3329903_part1'), de: [-1.2, -7.2], a: [1, -2.4], f: casa4 }, { id: V9('3329901_part1'), de: [9.9, -18.2], a: [3.4, -14.9], f: casa13 },
  { id: V9('3329408_part1'), de: [13.4, -26.7], a: [14.5, -20.4], f: lado15 }, { id: V9('3329408_part1'), de: [14.5, -20.4], a: [21.2, -21.8], f: frente15 },
  { id: V9('3329409_part1'), de: [12.5, -31.7], a: [13.4, -26.7], f: lado29 }, { id: V9('3329810_part3'), de: [0.2, 0.4], a: [-2.2, 4.7], f: nave },
];
/** Dibuja la fachada si es una de las de la plaza. Devuelve `true` si sustituye a la común. */
export function caraPlaza(id: string, m: Malla, d: Malla, P: Pared, o: Obra): boolean {
  const [x1, , z1] = P.en(P.L, 0, 0), r = (a: number, b: number, p: P2) => Math.hypot(a - p[0], b - p[1]) < 0.3;
  const l = LADOS.find((q) => q.id === id && ((r(P.x, P.z, q.de) && r(x1, z1, q.a)) || (r(P.x, P.z, q.a) && r(x1, z1, q.de)))); if (!l) return false;
  l.f(new Cara(m, d, P, o)); return !l.suma;
}

/** Lo que la foto corrige en la ficha general de cada casa: revoco o piedra, esquinas, alero y altura de la nave. */
export function fichasPlaza(eds: Edificio[]) {
  const pon = (id: string, f: Partial<NonNullable<Edificio['fachada']>>, e: Partial<Edificio> = {}) => { const q = eds.find((v) => v.id === V9(id)); if (q?.fachada) { Object.assign(q.fachada, f); Object.assign(q, e); } };
  pon('3329306_part1', { m: 'g', q: 0, no: undefined, c: '#968972', otras: [{ frente: [-5.6, -21.7, -3.6, -28.7], h: '_', c: '#c3b69e', m: 'r' }, { frente: [-9.6, -34.5, -12.3, -23.8], h: 'V _ P _ _/V V V _ _/V _ V _ _' }] });
  pon('3329904_part1', { q: 0, no: undefined, bc: undefined, c: '#a39282', ca: 1, otras: [{ frente: [-3.1, -11.7, -1.2, -7.2], h: '_', c: '#a08a72', m: 'm' }] });
  pon('3329903_part1', { no: undefined, al: 'madera', c: '#a38d70' }); pon('3329901_part1', { no: undefined });
  pon('3329408_part1', { no: undefined, bc: undefined, q: 0, c: '#8f7a66', al: 'madera' }, { eje: [0.979, -0.205] }); // el alero con canes corre sobre la puerta: la cumbrera va paralela a esa fachada
  // El láser da 4,8 m porque mezcla la nave con la casa alta de detrás; en la foto el alero queda a unos 3 m y la cumbre a 4,4.
  pon('3329810_part3', { m: 'r', c: '#9f9184', tj: '#56534c', pd: 0.48, q: 0, al: 'no' }, { at: 2.1 });
}

/** Mobiliario del soportal, tapia de la nave y desperfectos del hormigón rojo. Va en la malla que se reparte sola entre lejos y cerca. */
export function plazaExtra(datos: Datos, m: Malla, segs: Segmento[]) {
  // ---------- soportal del Ayuntamiento: tablón, buzón, banco y placa de altitud ----------
  const A: P2 = [-3.6, -28.7], B: P2 = [5.9, -26.1], F = new Plano(A, B, 0), q = (s: number, v: number): P2 => { const p = F.en(s, 0, v); return [p[0], p[2]]; }, U = 1.5;
  const T = new Plano(q(0.12, -3), q(0.12, -0.62), 0), I = new Plano(q(0.12, -3), q(F.L - 0.12, -3), 0), caja = (P: Plano, mat: number, a: number, b: number, h0: number, h1: number, v0: number, v1: number, c: string) => m.con(mat, () => P.caja(m, a, b, h0, h1, v0, v1, c));
  const lado = T.n[0] * F.u[0] + T.n[2] * F.u[2] > 0 ? T : new Plano(q(0.12, -0.62), q(0.12, -3), 0), sT = (v: number) => (lado === T ? 3 + v : -0.62 - v);
  { const a = Math.min(sT(-2.72), sT(-1.4)), b = Math.max(sT(-2.72), sT(-1.4)), y0 = U + 1.1, y1 = U + 2.06; caja(lado, MAT.metal, a, b, y0, y1, 0.012, 0.075, '#26211f'); caja(lado, MAT.madera, a + 0.05, b - 0.05, y0 + 0.05, y1 - 0.05, 0.075, 0.082, '#9a9789');
    // Papeles sin contenido legible: en la foto no se leen.
    for (let k = 0; k < 9; k++) { const s = a + 0.1 + (k % 5) * 0.23, h = y0 + 0.12 + Math.floor(k / 5) * 0.4; caja(lado, MAT.plastico, s, s + 0.17, h + 0.04 * azar(k), h + 0.26 + 0.05 * azar(k * 3), 0.082, 0.09, ['#dedbd0', '#e6e4dc', '#cfd6da', '#e2d9bd'][k % 4]); } }
  { const a = 0.2, b = 0.56, y0 = U + 1.42, y1 = U + 1.88; caja(I, MAT.plastico, a, b, y0, y1, 0, 0.2, '#d9a51e'); caja(I, MAT.plastico, a - 0.012, b + 0.012, y1, y1 + 0.03, 0, 0.215, '#c8941a'); caja(I, MAT.plastico, a + 0.05, b - 0.05, y1 - 0.12, y1 - 0.09, 0.2, 0.208, '#2a2a2c'); caja(I, MAT.plastico, a + 0.08, b - 0.08, y0 + 0.1, y0 + 0.24, 0.2, 0.207, '#e9e3cc'); caja(I, MAT.plastico, a + 0.02, b - 0.06, y0 - 0.24, y0 - 0.06, 0, 0.09, '#c9c8c2'); }
  { const a = 7.05, b = 8.4; caja(I, MAT.enfoscado, a, b, U, 4.75, 0.02, 0.05, '#a8a295'); const s = 7.82, y = 3.86; caja(I, MAT.plastico, s - 0.24, s + 0.24, y - 0.13, y + 0.13, 0.05, 0.062, '#c9a53c'); letrero(m, (x, yy) => I.en(x, yy, 0.069), I.n, 'ALTITUD', s, y, 0.09, 0.38, '#3a3222'); }
  { const a = 6.35, b = 8.4, G = '#6f7678', v = 0.62; m.con(MAT.metal, () => { for (let k = 0; k < 6; k++) I.caja(m, a, b, U + 0.42, U + 0.445, v - 0.08 - k * 0.075, v - 0.015 - k * 0.075, G); for (let k = 0; k < 5; k++) I.caja(m, a, b, U + 0.52 + k * 0.085, U + 0.585 + k * 0.085, 0.12 - k * 0.008, 0.145 - k * 0.008, G);
    for (const s of [a + 0.12, b - 0.12]) { tubo(m, [I.en(s, U - 0.02, v - 0.03), I.en(s, U + 0.42, v - 0.06), I.en(s, U + 0.42, 0.17), I.en(s, U + 0.95, 0.1)], 0.02, G, 6); tubo(m, [I.en(s, U - 0.02, 0.14), I.en(s, U + 0.42, 0.17)], 0.02, G, 6); tubo(m, [I.en(s, U + 0.42, v - 0.06), I.en(s, U + 0.64, v - 0.08), I.en(s, U + 0.64, 0.14)], 0.016, G, 6); } });
    const p0 = I.en(a, 0, 0.1), p1 = I.en(b, 0, 0.1), p2 = I.en(b, 0, v), p3 = I.en(a, 0, v); for (const [e, f] of [[p0, p1], [p1, p2], [p2, p3], [p3, p0]]) segs.push([e[0], e[2], f[0], f[2]]); }
  // Cable y gancho bajo la losa del balcón.
  m.con(MAT.plastico, () => tubo(m, [0.1, 1.2, 2.6, 4.1, 5.6, 7.1, 8.6, F.L - 0.1].map((s, k) => F.en(s, 5.12 - 0.05 * (k % 2) - (k === 0 ? 0.3 : 0), 0.04)), 0.014, '#1b1a1a', 5)); m.con(MAT.metal, () => tubo(m, [F.en(4.3, 5.26, 0.3), F.en(4.3, 5.02, 0.3), F.en(4.36, 4.94, 0.3), F.en(4.42, 5.0, 0.3)], 0.013, '#232326', 5));

  // ---------- tapia baja de bloque claro que arranca de la nave y se curva hacia la casa de atrás ----------
  { const eje: P2[] = [[-2.25, 4.8], [-2.95, 6.6], [-3.55, 8.6], [-3.95, 10.7], [-4.05, 12.7], [-3.78, 14.75]], n: P2[] = []; for (let k = 0; k + 1 < eje.length; k++) for (let i = 0; i < 4; i++) { const t = i / 4, a = eje[Math.max(0, k - 1)], b = eje[k], c = eje[k + 1], d = eje[Math.min(eje.length - 1, k + 2)], f = (x: 0 | 1) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t ** 3); n.push([f(0), f(1)]); } n.push(eje[eje.length - 1]);
    const top = Math.max(...n.map(([x, z]) => alturaSuelo(datos, x, z))) + 1.3; let s = 0;
    for (let k = 0; k + 1 < n.length; k++) { const [a, b] = [n[k], n[k + 1]], P = new Plano(a, b, 0), Q = P.n[0] < 0 ? P : new Plano(b, a, 0), g = Math.min(alturaSuelo(datos, ...a), alturaSuelo(datos, ...b)) - 0.4, l = Q.L;
      m.con(MAT.enfoscado, () => { Q.rect(m, 0, l, g, top, 0, '#a08d72'); m.quad(Q.en(0, g, -0.2), Q.en(l, g, -0.2), Q.en(l, top, -0.2), Q.en(0, top, -0.2), '#a08d72', [-Q.n[0], 0, -Q.n[2]]); }); m.con(MAT.piedra, () => { for (let h = top - 0.02, f = 0; h > g; h -= 0.145, f++) { const c = f % 2 ? l / 2 : 0; for (const [u, w] of c ? [[0, c], [c, l]] : [[0, l]]) Q.caja(m, u + 0.006, w - 0.006, h - 0.137, h, 0, 0.018, tono(['#c2ad8c', '#b8a081', '#ccb998'][Math.floor(azar(k * 7 + f * 3 + u) * 3) % 3], azar(k + f * 5 + u), 0.07)); } Q.caja(m, 0, l, top, top + 0.07, -0.24, 0.05, '#b9ab93'); m.quad(Q.en(0, top, -0.24), Q.en(l, top, -0.24), Q.en(l, top + 0.07, -0.24), Q.en(0, top + 0.07, -0.24), '#b9ab93', [-Q.n[0], 0, -Q.n[2]]); });
      const e = Q.en(0, 0, 0.03), f = Q.en(l, 0, 0.03), e2 = Q.en(0, 0, -0.22), f2 = Q.en(l, 0, -0.22); segs.push([e[0], e[2], f[0], f[2]], [e2[0], e2[2], f2[0], f2[2]]); s += l; } void s; }

  // ---------- desconchones del hormigón rojo, donde asoma el árido ----------
  for (const [x, z, r, sem] of [[-8.7, -13.9, 0.32, 1], [-7.9, -13.4, 0.2, 2], [-7.2, -12.6, 0.14, 3], [-6.4, -12.9, 0.12, 4], [-5.6, -11.4, 0.3, 5], [-7.0, -10.6, 0.24, 6], [-4.9, -10.2, 0.13, 7], [-10.6, -13.4, 0.22, 8], [-11.6, -12.7, 0.15, 9]]) { const n = 13, P = Array.from({ length: n }, (_, k): V3 => { const a = (k * 6.28319) / n, l = r * (0.45 + 0.8 * azar(sem * 13 + k * 3.1)), px = x + Math.cos(a) * l * 1.3, pz = z + Math.sin(a) * l; return [px, alturaSuelo(datos, px, pz) + 0.19 + 0.008, pz]; }), c: V3 = [x, alturaSuelo(datos, x, z) + 0.198, z]; m.con(MAT.hormigon, () => P.forEach((p, k) => m.tri(c, p, P[(k + 1) % n], tono('#86776c', azar(sem * 3 + k), 0.1), ARRIBA))); }
}
