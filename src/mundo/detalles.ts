/** Los cuatro puntos en máximo detalle: cruce del Puente Jarrín, calle Real, camino de la ermita y plaza La Fuente.
 *  Situado con Street View (marzo de 2025), fotos de visitantes y ortofoto del IGN. Todo está medido a ojo sobre esas imágenes. */
import { jardin58 } from './trasera58';
import { casaFlores } from './casaflores';
import { entorno58 } from './entorno58';
import { ACERAS, firme as firmeCalle, SANTA_MARIA } from './calles';
import { Color, ShapeUtils, SRGBColorSpace, Vector2 } from 'three';
import { alturaTerreno, azar, type Datos } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { arbusto, hojas, poste } from './piezas';
import { agua, piedrasRio, cotaOriginal, cotaRellano, CRUCE, MARGEN, PARADA, RELLANO } from './rio';
import R0 from './rio.json';
import LETRAS from './letras.json';
import { Pared } from './pared';
import { anotaCable, faldon, faldonCerrado } from './bordes';
import { enRejilla, limpia, plano } from './lamina';
import RELLENOS from './rellenos.json';
import { cables, bajante } from './carpinteria';
import type { Segmento } from './edificios';
import { fuente } from './mon/fuente';
import { RAMPA17, rampa17 } from './tanda2';
import { LABRADA, Plano, tono, tubo } from './mon/taller';
import { parque } from './parque';
import { entradaPueblo } from './entradapueblo';
import { orilla } from './orilla';
import { ARBOL_CEMENTERIO, cementerio } from './cementerio';
import { PELDAÑOS } from './mon/plaza';
import { suelosDiez } from './diez';

export type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], GRIS = '#9aa0a4', NEGRO = '#22252a';
const FIRME = 0.175, PINTURA = 0.2;

/** Letras de verdad para las señales: contornos de Inter Bold (licencia libre OFL), con la altura de la mayúscula igual a 1. */
const GLIFOS = LETRAS as unknown as Record<string, [number, number[][]]>;
const area2 = (q: Vector2[]) => q.reduce((s, a, k) => { const b = q[(k + 1) % q.length]; return s + a.x * b.y - b.x * a.y; }, 0);
const TRIS: Record<string, P2[][]> = {};
function glifo(ch: string): P2[][] {
  if (TRIS[ch]) return TRIS[ch];
  const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => Array.from({ length: l.length / 2 }, (_, k) => new Vector2(l[k * 2], l[k * 2 + 1]))), mayor = [...cs].sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)))[0], sg = mayor ? Math.sign(area2(mayor)) : 1;
  const fuera = cs.filter((c) => Math.sign(area2(c)) === sg), huecos = cs.filter((c) => Math.sign(area2(c)) !== sg), o: P2[][] = [];
  const caben = (c: Vector2[], h: Vector2[]) => { const X = c.map((v) => v.x), Y = c.map((v) => v.y); return h.every((v) => v.x >= Math.min(...X) && v.x <= Math.max(...X) && v.y >= Math.min(...Y) && v.y <= Math.max(...Y)); };
  for (const c of fuera) { const h = huecos.filter((q) => caben(c, q)), T = ShapeUtils.triangulateShape(c, h), v = [...c, ...h.flat()]; for (const f of T) o.push(f.map((k): P2 => [v[k].x, v[k].y])); }
  return (TRIS[ch] = o);
}
const anchoTexto = (t: string, h: number, max = Infinity) => Math.min(max, [...t].reduce((s, c) => s + (GLIFOS[c]?.[0] ?? 0.4), 0) * h * 0.84);

/** Calle Sebastianas, dada por buena por el usuario: sus piezas se quedan como están. */
const SEBASTIANAS = (x: number, z: number) => x > -46 && x < -22 && z > 36 && z < 64;

export function detalles(suelo: Suelo, m: Malla, segs: Segmento[], d: Datos) {
  /** Pared mirando a un lado: s de izquierda a derecha vista desde fuera. */
  const frente = (izq: P2, der: P2) => { const l = Math.hypot(der[0] - izq[0], der[1] - izq[1]), p = new Pared(izq[0], izq[1], (der[0] - izq[0]) / l, (der[1] - izq[1]) / l, l); p.nx = -p.uz; p.nz = p.ux; return p; };
  /** Panel centrado en (x, z) cuya cara mira al punto h. */
  const hacia = (x: number, z: number, h: P2) => { const l = Math.hypot(h[0] - x, h[1] - z), nx = (h[0] - x) / l, nz = (h[1] - z) / l, p = new Pared(x, z, nz, -nx, 1); p.nx = nx; p.nz = nz; return p; };
  const texto = (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string, centro = true, max = t.length * h * 0.95) => {
    const w = anchoTexto(t, h, max), e = w / ([...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0) || 1); let x0 = centro ? s - w / 2 : s;
    m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) { const [a, b, q] = f.map(([u, v]) => P.en(x0 + u * e, y + v * h, d)); m.tri(a, b, q, c, [P.nx, 0, P.nz]); } x0 += (GLIFOS[ch]?.[0] ?? 0.4) * e; } });
  };
  const disco = (P: Pared, s: number, y: number, r: number, d: number, c: string, n = 24) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; m.tri(P.en(s, y, d), P.en(s + Math.cos(a) * r, y + Math.sin(a) * r, d), P.en(s + Math.cos(b) * r, y + Math.sin(b) * r, d), c, [P.nx, 0, P.nz]); } };
  const poli = (P: Pared, q: P2[], d: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) m.tri(P.en(q[i][0], q[i][1], d), P.en(q[j][0], q[j][1], d), P.en(q[k][0], q[k][1], d), c, [P.nx, 0, P.nz]); };
  const palo = (x: number, z: number, h: number, g = 0.06, c = GRIS, y0 = -0.3) => { m.con(MAT.metal, () => poste(m, x, z, suelo(x, z) + y0, suelo(x, z) + h, g, c)); segs.push([x - 0.08, z, x + 0.08, z], [x, z - 0.08, x, z + 0.08]); };

  // ---- suelos ----
  limpia('detalles');
  for (const q of PELDAÑOS) for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) plano('detalles', q[i], q[j], q[k], 0.5, MAT.losa, '#7f7d74');
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  /** Suelo recortado por un contorno cualquiera, en triángulos pequeños que siguen el terreno. */
  const firme = (r: P2[], sobre: number, mat: number, c: string, C = 2, remate = true) => m.con(mat, () => {
    if (sobre > 0.03) ACERAS.push({ q: r.flat(), sobre });
    // Los firmes a ras de calle van en la lámina común (lamina.ts). La hierba y las aceras se dibujan aquí, y la lámina las respeta.
    const suelto = [MAT.asfalto, MAT.hormigon, MAT.tierra].includes(mat as never) && sobre > 0.05 && sobre < 0.181 && r.every(([x, z]) => enRejilla(d, x, z)), quieta = r.every(([x, z]) => SEBASTIANAS(x, z));
    if (suelto || (mat === MAT.hierba && sobre > 0.03)) for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) plano('detalles', r[t[0]], r[t[1]], r[t[2]], sobre, mat, c, suelto && quieta);
    if (suelto && !quieta) return;
    // Remate: arcén que baja al terreno en los firmes, canto macizo en las aceras; los parches van a ras.
    if (remate && sobre > 0.075 && sobre <= FIRME + 0.005) faldonCerrado(m, r, suelo, sobre, c, mat, false, undefined, mat === MAT.tierra ? undefined : (x, z) => enCalle(x, z, 0.05, true)); else if (sobre > FIRME + 0.05) faldonCerrado(m, r, suelo, sobre, c, mat, true);
    for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
      for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
        for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const q = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false); for (let k = 1; k + 1 < q.length; k++) m.tri(...([q[0], q[k], q[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), c, ARRIBA); } } }
  });
  /** Calzada de una calle: ahí no crece hierba. */
  const enCalle = (x: number, z: number, o = 0.35, dura = false) => d.calles.some((c) => { if (dura && firmeCalle(c).mat === MAT.tierra) return false; for (let k = 0; k + 3 < c.p.length; k += 3) { const ax = c.p[k], az = c.p[k + 2], ux = c.p[k + 3] - ax, uz = c.p[k + 5] - az, w = c.ancho / 2 + o; if (Math.min(ax, ax + ux) - w > x || Math.max(ax, ax + ux) + w < x || Math.min(az, az + uz) - w > z || Math.max(az, az + uz) + w < z) continue; const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(ax + ux * t - x, az + uz * t - z) < w) return true; } return false; });
  const parte = (l: P2[], paso: number) => { const o: { p: P2; u: P2; s: number }[] = []; let s = 0; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / paso)), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let i = 0; i < n + (k + 2 === l.length ? 1 : 0); i++) o.push({ p: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], u, s: s + (d * i) / n }); s += d; } return o; };
  const cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso = 1.5, v = 0.04) => m.con(mat, () => { const f = parte(l, paso).map(({ p, u }) => [-1, -0.5, 0, 0.5, 1].map((t): V3 => { const x = p[0] - u[1] * t * w * 0.5, z = p[1] + u[0] * t * w * 0.5; return [x, suelo(x, z) + sobre, z]; })); if (w > 2 && mat === MAT.hormigon && f.every((q) => enRejilla(d, q[0][0], q[0][2]))) { const e = (v: V3): P2 => [v[0], v[2]]; for (let k = 0; k + 1 < f.length; k++) { plano('detalles', e(f[k][0]), e(f[k][4]), e(f[k + 1][4]), sobre, mat, c); plano('detalles', e(f[k][0]), e(f[k + 1][4]), e(f[k + 1][0]), sobre, mat, c); } return; } for (let k = 0; k + 1 < f.length; k++) for (let i = 0; i < 4; i++) m.quad(f[k][i], f[k][i + 1], f[k + 1][i + 1], f[k + 1][i], matiz(c, azar(k + l[0][0]), v), ARRIBA); });
  const raya = (a: P2, b: P2, w: number) => cinta([a, b], w, PINTURA, MAT.enfoscado, '#d9d6cc', 0.8, 0.03);
  /** Curva suave por los puntos dados, para que las líneas pintadas no hagan quiebros. */
  const suave = (l: P2[]): P2[] => l.length < 3 ? l : l.slice(0, -1).flatMap((_, k) => { const [a, b, c, d] = [l[Math.max(0, k - 1)], l[k], l[k + 1], l[Math.min(l.length - 1, k + 2)]]; return Array.from({ length: 8 }, (_, i): P2 => { const t = i / 8, f = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); return [f(0), f(1)]; }); }).concat([l[l.length - 1]]);
  const trazos = (l: P2[], w: number, on: number, off: number) => { const q = parte(suave(l), 0.12); let ini = -1; q.forEach((e, k) => { const den = e.s % (on + off) < on && k + 1 < q.length; if (den && ini < 0) ini = k; if (!den && ini >= 0) { raya(q[ini].p, e.p, w); ini = -1; } }); };
  /** Paso de cebra: cruza de a a b, con bandas de largo `lar`. */
  const cebra = (a: P2, b: P2, lar: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let s = 0.25; s + 0.5 < d; s += 1) { const c: P2 = [a[0] + u[0] * (s + 0.25), a[1] + u[1] * (s + 0.25)]; raya([c[0] - u[1] * lar * 0.5, c[1] + u[0] * lar * 0.5], [c[0] + u[1] * lar * 0.5, c[1] - u[0] * lar * 0.5], 0.5); } };
  const ALTO = 0.13;
  // Zanja al pie de las fachadas: el firme acababa a un ancho fijo y la pared queda algo más atrás. Las piezas las calcula scripts/pie_firmes.py.
  for (const q of RELLENOS as { m: keyof typeof MAT; c: string; s: number; p: number[]; l: number[][] }[]) {
    const r = q.p.flatMap((v, k): P2[] => (k % 2 ? [] : [[v, q.p[k + 1]]])), sg = area2(r.map((p) => new Vector2(...p))) > 0 ? 1 : -1;
    firme(r, q.s, MAT[q.m], q.c, 2, false);
    for (const l of q.l) { const f = l.flatMap((v, k): P2[] => (k % 2 ? [] : [[v, l[k + 1]]])); if (f.length < 2 || !f.every(([x, z]) => SEBASTIANAS(x, z))) continue;
      // Un borde corto y curvo no admite faldón (se plegaba en pico): canto recto de hormigón hasta el suelo.
      if (f.slice(1).reduce((t, b, k) => t + Math.hypot(b[0] - f[k][0], b[1] - f[k][1]), 0) < 1.2) { m.con(MAT[q.m], () => { for (let k = 0; k + 1 < f.length; k++) { const [a, b] = [f[k], f[k + 1]], ya = suelo(...a) + q.s, yb = suelo(...b) + q.s; for (const g of [1, -1]) m.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb - q.s - 0.1, b[1]], [a[0], ya - q.s - 0.1, a[1]], q.c, [(b[1] - a[1]) * g, 0, (a[0] - b[0]) * g]); } }); continue; }
      faldon(m, f.map(([x, z]): V3 => [x, suelo(x, z) + q.s, z]), (k) => { const a = f[Math.max(0, k - 1)], b = f[Math.min(f.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [((b[1] - a[1]) / L) * sg, (-(b[0] - a[0]) / L) * sg]; }, suelo, q.c, MAT[q.m], Math.round(f[0][0] * 3)); }
  }
  /** Acera de losas u hormigón con bordillo por el lado de la calle. borde: línea exterior; muro: línea de fachada en el mismo sentido. */
  const acera = (borde: P2[], muro: P2[], c = '#8f8a80', mat: number = MAT.hormigon, cb = '#a9a294') => {
    firme([...borde, ...[...muro].reverse()], FIRME + ALTO, mat, c, 1.2);
    // El lado de la calle sale del sentido del contorno: en una acera que dobla, el centro cae del lado malo y el bordillo se torcía.
    const lazo = [...borde, ...[...muro].reverse()], sg = lazo.reduce((s, p, k) => { const q = lazo[(k + 1) % lazo.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
    m.con(MAT.piedra, () => {
      const f = parte(borde, 1), nor = (k: number): P2 => [f[k].u[1] * sg, -f[k].u[0] * sg], fin = f.length - 1;
      // Normal compartida en cada vértice, alargada en la esquina para que el bordillo conserve su ancho.
      const une = f.map((_, k): P2 => { const a = nor(Math.max(0, Math.min(fin - 1, k - 1))), b = nor(Math.min(fin - 1, k)), l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, x = (a[0] + b[0]) / l, z = (a[1] + b[1]) / l, e = 1 / Math.max(0.6, x * b[0] + z * b[1]); return [x * e, z * e]; });
      for (let k = 0; k < fin; k++) {
        const a = f[k].p, b = f[k + 1].p, u = f[k].u, n = nor(k), j = 0.012, A: P2 = [a[0] + u[0] * j, a[1] + u[1] * j], B: P2 = [b[0] - u[0] * j, b[1] - u[1] * j], v = (p: P2, q: P2, o: number, h: number): V3 => [p[0] + q[0] * o, suelo(...p) + FIRME + h, p[1] + q[1] * o], t = matiz(cb, azar(k * 3 + a[0]), 0.1), na = une[k], nb = une[k + 1];
        m.quad(v(A, na, 0, ALTO + 0.01), v(B, nb, 0, ALTO + 0.01), v(B, nb, 0.17, ALTO), v(A, na, 0.17, ALTO), t, ARRIBA); m.quad(v(A, na, 0.17, ALTO), v(B, nb, 0.17, ALTO), v(B, nb, 0.19, -0.1), v(A, na, 0.19, -0.1), t, [n[0], 0, n[1]]);
        // Testeros del primer y del último bordillo.
        if (k === 0) m.quad(v(A, na, 0, ALTO + 0.01), v(A, na, 0.17, ALTO), v(A, na, 0.19, -0.1), v(A, na, 0, -0.1), t, [-u[0], 0, -u[1]]);
        if (k === fin - 1) m.quad(v(B, nb, 0, ALTO + 0.01), v(B, nb, 0.17, ALTO), v(B, nb, 0.19, -0.1), v(B, nb, 0, -0.1), t, [u[0], 0, u[1]]);
      }
    });
  };
  const tapa = (x: number, z: number, r = 0.34) => m.con(MAT.metal, () => { const y = suelo(x, z) + PINTURA; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, e = (t: number, q: number, h = 0): V3 => [x + Math.cos(t) * q, y + h, z + Math.sin(t) * q]; m.quad(e(a, r), e(b, r), e(b, r - 0.05), e(a, r - 0.05), '#6d6a66', ARRIBA); m.tri(e(a, r - 0.05), e(b, r - 0.05), [x, y, z], k % 2 ? '#47474a' : '#525256', ARRIBA); } });

  // ---- mobiliario ----
  /** Señal de dirección blanca en flecha: borde y punta negros, kilómetros junto a la punta y emblema en la cola. */
  const direccion = (x: number, z: number, cam: P2, y: number, l1: string, l2: string, km: string, izq: boolean, via = '', w = 1.45, emblema = true) => {
    const P = hacia(x, z, cam), b = suelo(x, z) + y, H = via ? 0.6 : 0.44, a = w / 2, k = izq ? -1 : 1, h0 = via ? 0 : 0;
    const f = (e: number, t: number): P2[] => [[(-a + e) * k, b + e], [(a - 0.21 - e * 0.5) * k, b + e], [(a - t) * k, b + H / 2], [(a - 0.21 - e * 0.5) * k, b + H - e], [(-a + e) * k, b + H - e]];
    m.con(MAT.plastico, () => { poli(P, f(0, 0), 0.03, NEGRO); poli(P, f(0.016, 0.06), 0.036, '#f3f2ee'); });
    m.con(MAT.metal, () => { const q = f(0, 0); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; m.quad(P.en(p[0], p[1], 0.03), P.en(n[0], n[1], 0.03), P.en(n[0], n[1], 0), P.en(p[0], p[1], 0), '#8d9296'); }); const Q = new Pared(P.x, P.z, P.ux, P.uz, 1); Q.nx = -P.nx; Q.nz = -P.nz; poli(Q, q, 0, '#a5a9ab'); });
    // Zona útil, medida desde la cola; en las flechas a la izquierda va en espejo y el texto se alinea a la cola.
    const q0 = -a + (emblema ? 0.3 : 0.12), q1 = a - 0.2 - (km ? 0.2 : 0.02), max = q1 - q0, linea = (t: string, yy: number, h: number) => { const n = anchoTexto(t, h, max); texto(P, t, izq ? (emblema ? -q0 - n : -(q0 + q1 + n) / 2) : q0, yy, h, 0.041, NEGRO, false, max); };
    if (emblema) { const s = (-a + 0.17) * k, c = b + h0 + (via ? 0.2 : H / 2); m.con(MAT.plastico, () => { const e = (r: number): P2[] => [[s - 0.055 * r, c + 0.05 * r], [s - 0.055 * r, c - 0.03 * r], [s, c - 0.085 * r], [s + 0.055 * r, c - 0.03 * r], [s + 0.055 * r, c + 0.05 * r]]; poli(P, e(1), 0.04, '#7c3a2a'); poli(P, e(0.8), 0.043, '#d9a45a'); P.plano(m, s - 0.022, s + 0.022, c - 0.035, c + 0.025, 0.046, '#a8402f'); poli(P, [[s - 0.045, c + 0.06], [s + 0.045, c + 0.06], [s + 0.055, c + 0.1], [s + 0.02, c + 0.08], [s, c + 0.105], [s - 0.02, c + 0.08], [s - 0.055, c + 0.1]], 0.04, '#c98a3a'); }); }
    if (l2) { linea(l1, b + 0.225, 0.13); linea(l2, b + 0.085, 0.085); } else linea(l1, b + H / 2 - 0.065, 0.13);
    if (via) { const c = ((q0 + q1) / 2) * k; P.plano(m, c - 0.29, c + 0.29, b + 0.42, b + 0.54, 0.038, '#e6b422'); texto(P, via, c, b + 0.445, 0.07, 0.041, NEGRO); }
    if (km) texto(P, km, (a - 0.29) * k, b + (via ? 0.2 : H / 2) - 0.065, 0.13, 0.041, NEGRO);
  };
  const patas = (x: number, z: number, cam: P2, h: number, s = 0.45) => { const P = hacia(x, z, cam); for (const q of [-s, s]) { const [a, , b] = P.en(q, 0, -0.075); palo(a, b, h, 0.07); } };
  /** Contorno con las esquinas redondeadas. */
  const romo = (q: P2[], r: number, n = 5): P2[] => q.flatMap((v, k) => { const a = q[(k + q.length - 1) % q.length], b = q[(k + 1) % q.length], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), A: P2 = [v[0] + ((a[0] - v[0]) / la) * r, v[1] + ((a[1] - v[1]) / la) * r], B: P2 = [v[0] + ((b[0] - v[0]) / lb) * r, v[1] + ((b[1] - v[1]) / lb) * r]; return Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n, u = 1 - t; return [u * u * A[0] + 2 * u * t * v[0] + t * t * B[0], u * u * A[1] + 2 * u * t * v[1] + t * t * B[1]]; }); });
  /** Chapa de señal: dorso gris, canto doblado y dos abrazaderas al poste. */
  const chapa = (P: Pared, q: P2[], y0: number, y1: number) => { dorso(P, q, 0.034); m.con(MAT.metal, () => { q.forEach((a, k) => { const b = q[(k + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l, v = -(b[0] - a[0]) / l; m.quad(P.en(a[0], a[1], 0.034), P.en(b[0], b[1], 0.034), P.en(b[0], b[1], 0.05), P.en(a[0], a[1], 0.05), '#b9bdbf', [P.ux * u, v, P.uz * u]); }); for (const y of [y0, y1]) { P.caja(m, -0.055, 0.055, y - 0.018, y + 0.018, -0.045, 0.034, '#8b9093'); for (const s of [-0.045, 0.045]) P.caja(m, s - 0.007, s + 0.007, y - 0.007, y + 0.007, -0.055, -0.045, '#5f6467'); } }); };
  /** Señal azul de paso de peatones (S-13), copiada de la de la esquina del 17: borde blanco, triángulo, peatón, cebra y franja azul. */
  const paso = (x: number, z: number, cam: P2, h = 2.3) => { palo(x, z, h + 0.27); const P = hacia(x, z, cam), y = suelo(x, z) + h, f = (l: P2[]): P2[] => l.map(([a, b]) => [(a - 298) * 0.00138, y + (333 - b) * 0.00138]), cu = (r: number): P2[] => [[-r, y - r], [r, y - r], [r, y + r], [-r, y + r]], T = '#17171a';
    chapa(P, romo(cu(0.3), 0.035), y - 0.17, y + 0.17);
    m.con(MAT.plastico, () => { poli(P, romo(cu(0.3), 0.035), 0.05, '#eeeeea'); poli(P, romo(cu(0.275), 0.022), 0.054, '#1f4fb4'); poli(P, [[-0.275, y - 0.2], [0.275, y - 0.2], [0.275, y - 0.186], [0.012, y + 0.29], [-0.012, y + 0.29], [-0.275, y - 0.186]], 0.058, '#eeeeea');
      disco(P, 0.002, y + 0.177, 0.027, 0.062, T, 16);
      // Peatón de una pieza: brazo atrás, brazo adelante y zancada abierta.
      poli(P, romo(f([[286, 236], [318, 236], [342, 258], [361, 284], [360, 319], [346, 319], [343, 293], [324, 278], [322, 325], [336, 362], [352, 418], [332, 422], [316, 380], [300, 350], [284, 384], [262, 424], [242, 416], [262, 376], [280, 330], [282, 284], [240, 326], [228, 316], [262, 272]]), 0.006, 2), 0.062, T);
      for (const [a, b, w] of [[177, 152, 12], [213, 197, 13], [262, 240, 16], [287, 275, 14], [318, 324, 14], [343, 358, 16], [391, 404, 13], [427, 449, 12]]) poli(P, f([[a - w / 2, 394], [a + w / 2, 394], [b + w / 2, 460], [b - w / 2, 460]]), 0.062, T); }); };
  /** Triángulo de peligro: chapa de puntas redondeadas, orla roja y fondo blanco. */
  const peligro = (P: Pared, y: number, a: number) => { const H = a * 1.732, t = (e: number): P2[] => [[-a + e * 1.732, y + e], [a - e * 1.732, y + e], [0, y + H - 2 * e]]; chapa(P, romo(t(0), 0.06), y + 0.1, y + H * 0.55); m.con(MAT.plastico, () => { poli(P, romo(t(0), 0.06), 0.05, '#eeeeea'); poli(P, romo(t(0.008), 0.055), 0.054, '#c8202e'); poli(P, romo(t(0.075), 0.02), 0.058, '#f1f1ed'); }); };
  /** Reverso gris de chapa: se ve por detrás en cualquier señal. */
  const dorso = (P: Pared, q: P2[], d = 0.036) => m.con(MAT.metal, () => { const Q = { ...P, nx: -P.nx, nz: -P.nz, en: (a: number, b: number, e: number) => P.en(a, b, e) } as Pared; poli(Q, q, d, '#a5a9ab'); });
  const redonda = (P: Pared, y: number, r: number, fondo: string) => m.con(MAT.plastico, () => { dorso(P, Array.from({ length: 24 }, (_, k): P2 => [Math.cos((k / 24) * Math.PI * 2) * r, y + Math.sin((k / 24) * Math.PI * 2) * r])); disco(P, 0, y, r, 0.05, '#c9242c'); disco(P, 0, y, r * 0.8, 0.054, fondo); });
  /** Barandilla de barrotes con pilastras de hormigón. */
  const barandilla = (l: P2[], c: string, h = 1, pil = 0, pasoB = 0.13) => { for (let k = 0; k + 1 < l.length; k++) { const P = frente(l[k], l[k + 1]), g = (s: number) => { const [x, , z] = P.en(s, 0, 0); return suelo(x, z) + FIRME + (pil ? 0.18 : 0); }, n = Math.max(1, Math.round(P.L / 2.6));
    segs.push([...l[k], ...l[k + 1]]);
    for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n, q = (s: number, y: number, d: number) => P.en(s, g(a) + ((g(b) - g(a)) * (s - a)) / (b - a) + y, d); m.con(MAT.metal, () => { for (const [y0, y1] of [[0.08, 0.12], [h - 0.05, h]]) { m.quad(q(a, y0, 0.02), q(b, y0, 0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, [P.nx, 0, P.nz]); m.quad(q(a, y0, -0.02), q(b, y0, -0.02), q(b, y1, -0.02), q(a, y1, -0.02), c, [-P.nx, 0, -P.nz]); m.quad(q(a, y1, -0.02), q(b, y1, -0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, ARRIBA); }
      for (let s = a + pasoB / 2; s < b; s += pasoB) for (const v of [-1, 1]) { m.quad(q(s - 0.01, 0.1, 0), q(s + 0.01, 0.1, 0), q(s + 0.01, h - 0.04, 0), q(s - 0.01, h - 0.04, 0), c, [P.nx * v, 0, P.nz * v]); m.quad(q(s, 0.1, -0.01), q(s, 0.1, 0.01), q(s, h - 0.04, 0.01), q(s, h - 0.04, -0.01), c, [P.ux * v, 0, P.uz * v]); } }); }
    for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; if (pil) m.con(MAT.hormigon, () => { P.caja(m, s - pil / 2, s + pil / 2, g(s) - 1.2, g(s) + h + 0.06, -pil / 2, pil / 2, '#a8a49a'); P.caja(m, s - pil / 2 - 0.04, s + pil / 2 + 0.04, g(s) + h + 0.06, g(s) + h + 0.13, -pil / 2 - 0.04, pil / 2 + 0.04, '#b5b1a6'); }); else m.con(MAT.metal, () => P.caja(m, s - 0.025, s + 0.025, g(s) - 0.2, g(s) + h + 0.04, -0.025, 0.025, c)); }
    if (pil) m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n; P.caja(m, a, b, Math.min(g(a), g(b)) - 1.2, (g(a) + g(b)) / 2 + 0.05, -0.17, 0.17, '#9d998f'); } }); } };
  const cable = (a: V3, b: V3, flecha: number, g = 0.018) => m.con(MAT.plastico, () => { anotaCable(a, b, flecha); const n = 14, p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * flecha * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) { const q = p(k / n), r = p((k + 1) / n), s = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]]; for (const v of [-1, 1]) m.quad(s(q, -g), s(r, -g), s(r, g), s(q, g), '#1c1c1e', [v * (b[2] - a[2]), 0, -v * (b[0] - a[0])]); const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (-(b[2] - a[2]) / l) * g, nz = ((b[0] - a[0]) / l) * g; for (const v of [-1, 1]) m.quad([q[0] - nx, q[1], q[2] - nz], [q[0] + nx, q[1], q[2] + nz], [r[0] + nx, r[1], r[2] + nz], [r[0] - nx, r[1], r[2] - nz], '#1c1c1e', [0, v, 0]); } });
  /** Farola alta con brazo hacia un punto; de madera o de metal. */
  const farola = (x: number, z: number, cam: P2, h: number, madera: boolean) => { const P = hacia(x, z, cam), y = suelo(x, z), c = madera ? '#6d5643' : '#a3a8ab'; m.con(madera ? MAT.madera : MAT.metal, () => poste(m, x, z, y - 0.4, y + h, madera ? 0.2 : 0.13, c)); m.con(MAT.metal, () => { P.caja(m, -0.03, 0.03, y + h - 0.45, y + h - 0.39, 0, 1.1, GRIS); P.caja(m, -0.13, 0.13, y + h - 0.44, y + h - 0.37, 0.95, 1.5, '#5b6064'); P.caja(m, -0.1, 0.1, y + h - 0.45, y + h - 0.44, 1, 1.45, '#f4efda'); }); segs.push([x - 0.12, z, x + 0.12, z], [x, z - 0.12, x, z + 0.12]); };
  /** Linterna fernandina: cuerpo de vidrio que se abre hacia arriba y sombrerete. */
  const fernandina = (x: number, y: number, z: number, e = 1) => { const an = (y0: number, y1: number, r0: number, r1: number, c: string, mat: number) => m.con(mat, () => { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, b = a + Math.PI / 2, v = (t: number, r: number, h: number): V3 => [x + Math.cos(t) * r * e, y + h * e, z + Math.sin(t) * r * e]; m.quad(v(a, r0, y0), v(b, r0, y0), v(b, r1, y1), v(a, r1, y1), c, [Math.cos((a + b) / 2), 0.2, Math.sin((a + b) / 2)]); if (mat === MAT.vidrio) m.con(MAT.metal, () => { const w = 0.05; m.quad(v(a - w, r0 + 0.004, y0), v(a + w, r0 + 0.004, y0), v(a + w, r1 + 0.004, y1), v(a - w, r1 + 0.004, y1), NEGRO, [Math.cos(a), 0, Math.sin(a)]); }); } }); an(0, 0.06, 0.08, 0.17, NEGRO, MAT.metal); an(0.06, 0.5, 0.17, 0.29, '#e9e4d2', MAT.vidrio); an(0.5, 0.54, 0.33, 0.33, NEGRO, MAT.metal); an(0.54, 0.72, 0.33, 0.1, NEGRO, MAT.metal); an(0.72, 0.86, 0.05, 0.02, NEGRO, MAT.metal); };
  const caja = (P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number) => m.con(mat, () => P.caja(m, a, b, y0, y1, d0, d1, c));

  /** Farol fernandino en brazo de forja, anclado a la pared (b: lo que sobresale el muro en ese punto). */
  const farol = (P: Pared, s: number, y: number, b = 0) => { caja(P, s - 0.03, s + 0.03, y - 0.05, y + 0.65, b - 0.06, b + 0.05, NEGRO, MAT.metal); caja(P, s - 0.02, s + 0.02, y + 0.25, y + 0.3, b, b + 0.75, NEGRO, MAT.metal); m.con(MAT.metal, () => { for (let k = 0; k < 6; k++) { const v = (t: number, o: number): V3 => P.en(s, y + Math.sin((t * Math.PI) / 12) * (0.25 + o), b + 0.6 - Math.cos((t * Math.PI) / 12) * (0.55 + o)); m.quad(v(k, 0), v(k + 1, 0), v(k + 1, 0.03), v(k, 0.03), NEGRO); } }); const [x, , z] = P.en(s, 0, b + 0.72); fernandina(x, y + 0.31, z, 1.1); };
  /** Luminaria de brazo gris anclada a la pared. */
  const brazo = (P: Pared, s: number, y: number) => { caja(P, s - 0.05, s + 0.05, y - 0.15, y + 0.15, -0.04, 0.04, GRIS, MAT.metal); caja(P, s - 0.025, s + 0.025, y - 0.025, y + 0.025, 0, 0.8, GRIS, MAT.metal); caja(P, s - 0.12, s + 0.12, y - 0.04, y + 0.05, 0.65, 1.2, '#6b7074', MAT.metal); caja(P, s - 0.09, s + 0.09, y - 0.05, y - 0.04, 0.7, 1.15, '#f4efda', MAT.plastico); };
  /** Placa azul de calle, en una o dos líneas. */
  const placaCalle = (P: Pared, s: number, y: number, l1: string, l2: string, d: number, w: number) => { caja(P, s - w / 2, s + w / 2, y - 0.2, y + 0.2, d - 0.02, d + 0.02, '#e9eaea', MAT.plastico); caja(P, s - w / 2 + 0.015, s + w / 2 - 0.015, y - 0.185, y + 0.185, d - 0.02, d + 0.024, '#1c4a98', MAT.plastico); texto(P, l1, s, y + 0.03, 0.1, d + 0.028, '#f4f4f0'); const h = Math.min(0.1, (w - 0.08) / (l2.length * 0.9)); texto(P, l2, s, y - 0.08 - h / 2, h, d + 0.028, '#f4f4f0'); };

  // ---- naturaleza ----
  /** Canto irregular de veinte caras. */
  /** Canto rodado: bola achatada con normales suaves y bultos bajos. Solo la mitad que asoma; los pequeños, con menos lados. */
  const canto = (x: number, y: number, z: number, r: number, c: string) => m.con(MAT.piedra, () => {
    const h = (k: number) => azar(x * 17 + z * 5 + k), g = h(1) * 6.28, A = r * (1.05 + 0.45 * h(2)), B = r * (0.8 + 0.3 * h(3)), C = r * (0.5 + 0.25 * h(4)), n = r < 0.2 ? 7 : 10, F = r < 0.2 ? [-0.35, 0.45, 0.95] : [-0.35, 0.2, 0.65, 1.1], cg = Math.cos(g), sg = Math.sin(g), t = matiz(c, h(5), 0.12);
    const v = (j: number, f: number): [V3, V3] => { const a = (j / n) * Math.PI * 2, b = 1 + 0.09 * Math.sin(a * 2 + h(6) * 6) + 0.05 * Math.sin(a * 3 + h(7) * 6), l = Math.cos(f) * b, u = Math.cos(a) * l, w = Math.sin(a) * l, k = Math.sin(f), nu = u / A, nw = w / B; return [[x + u * A * cg - w * B * sg, y + k * C, z + u * A * sg + w * B * cg], [nu * cg - nw * sg, k / C, nu * sg + nw * cg]]; };
    const cima: [V3, V3] = [[x, y + C, z], [0, 1, 0]];
    for (let j = 0; j < n; j++) { for (let i = 0; i + 1 < F.length; i++) { const [a, b, d, e] = [v(j, F[i]), v((j + 1) % n, F[i]), v((j + 1) % n, F[i + 1]), v(j, F[i + 1])]; m.triS(a[0], b[0], d[0], a[1], b[1], d[1], t); m.triS(a[0], d[0], e[0], a[1], d[1], e[1], t); } const a = v(j, F[F.length - 1]), b = v((j + 1) % n, F[F.length - 1]); m.triS(a[0], b[0], cima[0], a[1], b[1], cima[1], t); }
  });
  /** Bloque de escollera: sillar tosco de aristas matadas, ladeado y medio hundido en el talud. Solo lleva las caras que se ven (20 triángulos). u: a lo largo; n: hacia el monte. */
  const bloque = (x: number, y: number, z: number, u: P2, n: P2, r: number, c: string, sem: number) => m.con(MAT.piedra, () => {
    const a = (q: number) => azar(sem * 17 + q), g = (a(1) - 0.5) * 0.5, cg = Math.cos(g), sg = Math.sin(g), la = (a(2) - 0.5) * 0.22, ca = (a(3) - 0.5) * 0.24, W = r * (0.8 + 0.34 * a(4)), H = r * (0.76 + 0.24 * a(5)), D = r * 0.95, b = r * (0.16 + 0.1 * a(6));
    // s: a lo largo; h: altura; f: hacia fuera del talud. Cada esquina se mueve un poco para que ninguna cara salga a escuadra.
    const v = (s: number, h: number, f: number, k: number): V3 => { const S = s + (a(k) - 0.5) * r * 0.2, T = h + (a(k + 40) - 0.5) * r * 0.18 + s * la, F = f + (a(k + 80) - 0.5) * r * 0.18 + h * ca, p = S * cg - F * sg, q = S * sg + F * cg; return [x + u[0] * p - n[0] * q, y + T, z + u[1] * p - n[1] * q]; };
    const F = [v(-W + b, -H, D, 10), v(W - b, -H, D, 11), v(W - b, H - b, D, 12), v(-W + b, H - b, D, 13)], T = [v(-W + b, H, D - b, 14), v(W - b, H, D - b, 15), v(W - b, H * 0.9, -D, 16), v(-W + b, H * 0.9, -D, 17)], L = [v(-W, -H, -D, 18), v(-W, -H, D - b, 19), v(-W, H - b, D - b, 20), v(-W, H - b, -D, 21)], R = [v(W, -H, D - b, 22), v(W, -H, -D, 23), v(W, H - b, -D, 24), v(W, H - b, D - b, 25)];
    const cara = (p: V3[], k: number) => { const e: V3 = [0, 1, 2].map((q) => p.reduce((s, w) => s + w[q], 0) / p.length - [x, y - H * 0.4, z][q]) as V3, t = matiz(c, a(k), 0.1); m.tri(p[0], p[1], p[2], t, e); if (p[3]) m.tri(p[0], p[2], p[3], t, e); };
    [F, T, L, R, [F[3], F[2], T[1], T[0]], [L[1], F[0], F[3], L[2]], [F[1], R[0], R[3], F[2]], [T[0], T[3], L[3], L[2]], [T[1], T[2], R[2], R[3]], [F[3], T[0], L[2]], [F[2], T[1], R[3]]].forEach((p, k) => cara(p, 50 + k));
  });
  /** Mata de monte: hojas sobre un volumen irregular pegado al suelo. */
  /** Hierba alta y juncos: briznas en abanico. */
  const junco = (x: number, z: number, h: number, c: string, y = suelo(x, z)) => m.con(MAT.hoja, () => { for (let k = 0; k < 7; k++) { const a = azar(x * 9 + k) * 6.283, d = 0.1 + 0.28 * azar(z * 5 + k), e = h * (0.6 + 0.6 * azar(k + x + z)), w = 0.022; m.tri([x - Math.sin(a) * w, y - 0.05, z + Math.cos(a) * w], [x + Math.sin(a) * w, y - 0.05, z - Math.cos(a) * w], [x + Math.cos(a) * d, y + e, z + Math.sin(a) * d], matiz(c, azar(k * 3 + x), 0.18), [Math.cos(a), 0.6, Math.sin(a)]); } });
  /** Hiedra echada sobre una tapia: hojas por las dos caras y un lomo irregular por encima. `p`: trazado; `h`: alto de la tapia; `cae`: cuánto baja por la cara. */
  const hiedra = (p: P2[], h: number, cae: number, lomo: number, grueso = 0.28) => m.con(MAT.hoja, () => p.slice(0, -1).forEach((a, k) => {
    const b = p[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    hojas(m, Math.round(L * 330), a[0] * 13 + a[1] * 7, 0.12, ['#3d5a2c', '#4b6b35', '#2f4824', '#5a7a3f'], (r, q) => {
      const s = r * L, bulto = 0.6 + 0.5 * Math.sin((s + a[0]) * 1.9) * Math.sin((s + a[1]) * 0.8 + 1), t = q * 2 - 1, g = t * 2.1, x = a[0] + ux * s, z = a[1] + uz * s;
      // Sección en herradura: sube por una cara, pasa sobre el remate y baja por la otra.
      const f = Math.max(-1, Math.min(1, Math.sin(g) * 1.25)) * (0.2 + grueso * bulto), y = Math.abs(t) < 0.45 ? h + lomo * bulto * Math.cos(t * 3) : h - (Math.abs(t) - 0.45) / 0.55 * cae * (0.55 + 0.6 * bulto);
      return { p: [x - uz * f, suelo(x, z) + y, z + ux * f], n: [-uz * Math.sin(g), Math.max(0.15, Math.cos(g)), ux * Math.sin(g)] };
    });
  }));
  /** Los abetos se dibujan con el resto del arbolado (Arboles.tsx); aquí solo va el tronco con el que se choca. */
  const abeto = (x: number, z: number) => { segs.push([x - 0.25, z, x + 0.25, z], [x, z - 0.25, x, z + 0.25]); };
  const ribera = () => {
    const E: P2[] = []; for (let k = 0; k < R0.eje.length; k += 2) E.push([R0.eje[k], R0.eje[k + 1]]);
    const VERDES = ['#5b7038', '#6d8244', '#4c5f30', '#83904f'], enCruce = (x: number, z: number) => x > -53 && x < -36 && z > 83.5 && z < 97, casa = (x: number, z: number) => (x > -61 && x < -44.5 && z < 85.5) || dentroDe(x, z, PARADA);
    parte(E, 0.5).forEach(({ p, u }, k) => { const [x, z] = p; if (x < -100 || x > 20 || enCruce(x, z)) return; const n: P2 = [-u[1], u[0]], a = (q: number) => azar(k * 11 + q), en = (d: number): P2 => [x + n[0] * d, z + n[1] * d];
      for (const l of [-1, 1]) { if (casa(...en(l * (2.3 + 1.1 * a(4 + l))))) continue; for (let i = 0; i < 3; i++) { const g = en(l * (2.1 + 2.6 * a(12 + l * 3 + i))); if (!casa(...g)) junco(g[0], g[1], 0.28 + 0.4 * a(20 + i), VERDES[(k + i) % 4]); } }
      // Zarzas y sauces: masa continua en la orilla este, como en la foto; al oeste solo aguas arriba.
      // Las zarzas y los sauces de la ribera van con las matas de follaje: `arbustosRio`, en rio.ts.
    });
    for (const [x, z, r, t, w] of piedrasRio()) if (w || !casa(x, z)) canto(x, w ? agua(x, z) + 0.01 : suelo(x, z) + 0.02, z, r, w ? ['#625f55', '#726b5f', '#55534b', '#696458'][t] : ['#857d6d', '#7b7566', '#8d8576', '#787060'][t]);
    // Muro de hormigón que protege la casa de la escalera.
    { const l: P2[] = [[-46.4, 84.9], [-51.3, 84.9], [-55.9, 82.9], [-60.4, 80.9]], i: P2[] = [[-46.4, 84.2], [-51.1, 83.3], [-55.3, 81.4], [-60, 79.4]]; for (let k = 0; k + 1 < l.length; k++) { { const h = (p: P2): V3 => [p[0], cotaRellano(...i[k]) + 0.1, p[1]]; m.con(MAT.hormigon, () => m.quad(h(i[k]), h(i[k + 1]), h(l[k + 1]), h(l[k]), '#9d968a', ARRIBA)); } const P = frente(l[k], l[k + 1]), y = cotaRellano(...i[k]); caja(P, 0, P.L, y - 2.2, y + 0.16, -0.14, 0.14, '#98917f', MAT.hormigon); segs.push([...l[k], ...l[k + 1]]); } }
    // Hierba del borde de la carretera y del prado.
    for (let k = 0; k < 420; k++) { const x = -74 + 56 * azar(k * 3 + 1), z = 84 + 38 * azar(k * 7 + 2); if (suelo(x, z) > agua(x, z) + 0.3 && !dentroDe(x, z, CRUCE) && !casa(x, z) && !enCalle(x, z)) junco(x, z, 0.12 + 0.2 * azar(k), VERDES[k % 4]); }
  };
  const dentroDe = (x: number, z: number, r: P2[]) => { let k = false; r.forEach(([ax, az], i) => { const [bx, bz] = r[(i + r.length - 1) % r.length]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) k = !k; }); return k; };

  // ================= 1. Cruce de la carretera, calle Sebastianas y Puente Jarrín =================
  {
    const cam: P2 = [-40.5, 85.4], ASF = '#726f6a';
    // En el lado de la carretera y en el del cauce el remate va aparte: ahí el faldón corriente dejaba una ranura y cuñas sueltas.
    const JUNTA: [P2, P2] = [[-31, 89.6], [-19, 96.8]], VERA: P2[] = [[-59.5, 98.25], [-57.5, 98], [-50, 97], [-44.5, 95.7]];
    const cercaDe = (l: P2[], x: number, z: number) => l.some((a, k) => { const b = l[k + 1]; if (!b) return false; const ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z) < 0.75; });
    firme(CRUCE, FIRME, MAT.asfalto, ASF, 1.5, false); faldonCerrado(m, CRUCE, suelo, FIRME, ASF, MAT.asfalto, false, (x, z) => enRejilla(d, x, z) || cercaDe(JUNTA, x, z) || cercaDe(VERA, x, z) || enCalle(x, z, -0.2, true));
    // El asfalto del cruce muere en rampa sobre el de la carretera, sin escalón ni hierba en medio.
    { const [a, b] = JUNTA, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, n = Math.ceil(L / 0.8), v = (i: number, o: number, e: number): V3 => { const x = a[0] + ((b[0] - a[0]) * i) / n + nx * o, z = a[1] + ((b[1] - a[1]) * i) / n + nz * o; return [x, suelo(x, z) + e, z]; };
      m.con(MAT.asfalto, () => { for (let i = 0; i < n; i++) m.quad(v(i, -0.02, FIRME), v(i + 1, -0.02, FIRME), v(i + 1, 0.5, 0.13), v(i, 0.5, 0.13), ASF, ARRIBA); }); }
    /** Terraplén de tierra: arcén llano de `arcen` metros al borde del firme y talud que baja hasta enterrarse en el terreno, sin huecos debajo. `an` es el vuelo del talud en cada vértice. */
    /** Color del terreno en un punto, como en terreno.ts: así el pie del talud se funde con lo que pisa. */
    const colorSuelo = (x: number, z: number) => {
      const r = d.casco, oc = d.colorCasco, o = new Color('#80766a'); if (!oc) return o;
      const u = Math.max(0, Math.min(r.nx - 1.001, (x - r.x0) / r.paso)), v = Math.max(0, Math.min(r.nz - 1.001, (z - r.z0) / r.paso)), i = Math.floor(u), j = Math.floor(v), c = [0, 0, 0], h = { h: 0, s: 0, l: 0 };
      for (const [a, b, w] of [[i, j, (1 - u + i) * (1 - v + j)], [i + 1, j, (u - i) * (1 - v + j)], [i, j + 1, (1 - u + i) * (v - j)], [i + 1, j + 1, (u - i) * (v - j)]]) for (let q = 0; q < 3; q++) c[q] += (oc[(b * r.nx + a) * 3 + q] / 255) * w;
      const f = new Color().setRGB(c[0], c[1], c[2], SRGBColorSpace); f.getHSL(h); f.setHSL(h.h, Math.min(1, h.s * 1.35), h.l * 0.97); return o.set('#b59a72').lerp(f, 0.8);
    };
    const terraplen = (l: P2[], an: number[], arcen: number, sobre: number, lado: 1 | -1, cota = cotaOriginal) => {
      const f: V3[][] = [], n = l.map((_, k): P2 => { const a = l[Math.max(0, k - 1)], b = l[k], c = l[Math.min(l.length - 1, k + 1)], u = (p: P2, q: P2): P2 => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return L ? [(-(q[1] - p[1]) / L) * lado, ((q[0] - p[0]) / L) * lado] : [0, 0]; }, s = u(a, b), t = u(b, c), x = s[0] + t[0], z = s[1] + t[1], L = Math.hypot(x, z) || 1; return [x / L, z / L]; });
      for (let k = 0; k + 1 < l.length; k++) { const c = Math.ceil(Math.hypot(l[k + 1][0] - l[k][0], l[k + 1][1] - l[k][1]) / 0.7); for (let i = k ? 1 : 0; i <= c; i++) {
        const t = i / c, x = l[k][0] + (l[k + 1][0] - l[k][0]) * t, z = l[k][1] + (l[k + 1][1] - l[k][1]) * t, nx = n[k][0] * (1 - t) + n[k + 1][0] * t, nz = n[k][1] * (1 - t) + n[k + 1][1] * t, w = an[k] * (1 - t) + an[k + 1] * t, y = cota(x, z) + sobre, g = azar(k * 31 + i * 7), en = (o: number, h: number): V3 => [x + nx * o, h, z + nz * o];
        const pie = alturaTerreno(d, x + nx * (arcen + w), z + nz * (arcen + w)) - 0.15, h1 = Math.min(y - 0.04, y), fin = Math.min(h1 - 0.05, pie);
        const om = arcen + w * (0.4 + 0.08 * g), ym = Math.max(h1 + (fin - h1) * (0.42 + 0.1 * g), Math.min(h1, alturaTerreno(d, x + nx * om, z + nz * om) + 0.05)); // por encima del terreno: asomaba en picos
        f.push([en(-0.03, y), en(arcen, h1), en(om, ym), en(arcen + w, fin)]);
      } }
      m.con(MAT.tierra, () => { for (let k = 0; k + 1 < f.length; k++) for (let q = 0; q < 3; q++) {
        const p = [f[k][q], f[k + 1][q], f[k + 1][q + 1], f[k][q + 1]], c = p.map((v, n) => new Color('#80766a').lerp(colorSuelo(v[0], v[2]), [0, 0.25, 0.8, 1][q + (n > 1 ? 1 : 0)]));
        m.triC(p[0], p[1], p[2], [c[0], c[1], c[2]], ARRIBA); m.triC(p[0], p[2], p[3], [c[0], c[2], c[3]], ARRIBA);
      } });
    };
    // Margen de la carretera junto al cartel del Tejero: tierra a la altura del firme y talud hasta el cauce.
    firme(MARGEN, 0.03, MAT.tierra, '#80766a', 1, false); terraplen(MARGEN.slice(2).reverse(), [0.2, 0.3, 0.7, 1.4, 0.5], 0.05, 0.03, 1);
    terraplen([[-51.4, 89.9], [-53.4, 90.6], [-60, 91.3], [-66, 92.4], [-72, 93.6]], [0.4, 0.9, 1.3, 1.3, 0.5], 0.8, 0.02, 1);
    cebra([-50.6, 71.7], [-46.4, 68.45], 4); raya([-51.3, 68.6], [-49.5, 67.4], 0.35); raya([-45.7, 72], [-44.2, 70.9], 0.35); cebra([-53.6, 92.2], [-52, 97.2], 4.2); raya([-51.2, 90.9], [-49.8, 96], 0.35); raya([-56, 96], [-55.4, 97.6], 0.3);
    trazos([[-45.6, 77], [-44.8, 80.4], [-44.5, 83.4], [-44.9, 85.6]], 0.1, 1.2, 1.5);
    tapa(-35.2, 79.8); tapa(-40.9, 77.4, 0.3);
    // En la garganta no hay acera a la derecha: solo un bordillo corto junto a la señal.
    acera([[-29.55, 70.4], [-29.95, 71.6], [-30.5, 74.2], [-31.4, 76.9]], [[-28.65, 70.4], [-28.75, 71.6], [-28.95, 74.2], [-29.1, 76.3]]); // arranca a escuadra: en punta parecía una cuña suelta
    // Isleta de hierba junto a la cochera y franja de hormigón ante su portón.
    const ISLETA: P2[] = [[-31.4, 76.9], [-31.9, 77.8], [-29.3, 80.2], [-27.2, 79.4], [-27.3, 79], [-28.6, 77.8], [-29.3, 76.4]];
    firme(ISLETA, FIRME + 0.06, MAT.hierba, '#666c47', 1, false); faldonCerrado(m, ISLETA, suelo, FIRME + 0.06, '#a39d8f', MAT.hormigon, true);
    // El asfalto llega hasta el pie del bordillo.
    firme([[-29.6, 81], [-32.6, 78.2], [-30.9, 73.4], [-30.5, 70.4], [-28.8, 70.4], [-29.5, 71.6], [-30.2, 74.2], [-31, 76.9], [-31.4, 77.8], [-29, 80]], FIRME, MAT.asfalto, ASF, 1.5, false);
    for (let k = 0; k < 60; k++) { const x = -31.4 + 4 * azar(k * 3 + 2), z = 77 + 2.8 * azar(k * 7 + 5); if (dentroDe(x, z, [[-31.4, 77.2], [-29.4, 79.8], [-27.7, 79.1], [-29.3, 76.6]])) junco(x, z, 0.1 + 0.14 * azar(k), ['#5b7038', '#83904f'][k % 2], suelo(x, z) + FIRME + 0.05); }
    firme([[-29.3, 80.2], [-26, 83.2], [-25.4, 82.7], [-27.2, 79.4]], FIRME + 0.02, MAT.hormigon, '#a8a194', 1);
    // Acera de cemento oscuro al pie del medianil del 47, con su bordillo.
    firme([[-45.7, 58.1], [-51.55, 60.4], [-51.9, 60.6], [-50.75, 61.95], [-50.1, 61.9], [-46.1, 59.78], [-41.9, 57.6], [-38, 55.6], [-38, 54.25], [-41.7, 56.15]], FIRME + 0.006, MAT.hormigon, '#6f6b62', 1, false); // callejón abierto entre la tapia y la casa rosada
    firme([[-51.5, 62.8], [-52, 63.2], [-46.6, 71.3], [-45.4, 71.2], [-43.2, 70.5], [-43.6, 70.25], [-44.2, 69.85]], FIRME, MAT.asfalto, ASF, 1.5, false); // asfalto hasta el bordillo de la esquina del 17
    acera([[-62.2, 51.05], [-57, 56.6], [-51.55, 62.85], [-44.2, 69.9], [-43.6, 70.3]], [[-61.0, 49.95], [-55.8, 55.65], [-50.1, 61.9], [-42.83, 69.12], [-42.75, 69.08]], '#77736b');
    // Una sola acera que dobla la esquina del 21 sin cortarse.
    acera([[-43.6, 70.3], [-43, 70.1], [-40.3, 68.4], [-36.7, 66.3], [-30.8, 63.3], [-30.3, 62.98], [-30.17, 62.68], [-35.91, 54.16], [-35.86, 54.1], [-31.2, 51.8]], [[-42.83, 69.12], [-42.7, 69.05], [-39.9, 67.6], [-36.4, 65.6], [-31.2, 62.95], [-31.11, 62.9], [-31.13, 62.85], [-36.6, 54.8], [-37.3, 53.85], [-31.6, 51]]);
    // Puente sobre el Tejero.
    for (const [a, b] of [[[-50.9, 89.7], [-45.5, 84.9]], [[-38.5, 91.6], [-44.3, 95.4]]] as [P2, P2][]) {
      barandilla([a, b], '#a4acb0', 1, 0, 0.13);
      for (const e of [a, b]) m.con(MAT.metal, () => poste(m, e[0], e[1], cotaOriginal(...e) - 0.2, cotaOriginal(...e) + FIRME + 1.08, 0.24, '#8f979b'));
      // Canto del tablero, estribos y vano por donde pasa el Tejero.
      const P = frente(a, b), y = cotaOriginal((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if ((P.nx * (a[0] + 45) + P.nz * (a[1] - 90)) < 0) { P.nx = -P.nx; P.nz = -P.nz; }
      caja(P, -0.3, P.L + 0.3, y - 0.35, y + 0.2, 0.05, 0.3, '#a39d90', MAT.hormigon); if (a[0] > -40) caja(P, 0.1, P.L - 0.1, y - 0.2, y + 0.32, -0.34, -0.14, '#8d897f', MAT.hormigon); caja(P, -1.6, 0.9, y - 3, y - 0.3, -0.6, 0.12, '#8b8474', MAT.piedra); caja(P, P.L - 0.9, P.L + 1.6, y - 3, y - 0.3, -0.6, 0.12, '#8b8474', MAT.piedra); m.con(MAT.liso, () => P.plano(m, 0.9, P.L - 0.9, y - 3, y - 0.3, 0, '#15171a')); }
    // Canto de la losa de la marquesina, hasta enterrarse en el talud. Es su único borde: la losa y la hierba van sin faldón propio, que salía en cuñas por las esquinas.
    PARADA.forEach((a, k) => { const b = PARADA[(k + 1) % PARADA.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4), v = (i: number, h: number): V3 => { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; return [x, cotaOriginal(x, z) + h, z]; }; m.con(MAT.enfoscado, () => { for (let i = 0; i < n; i++) for (const q of [1, -1]) m.quad(v(i, 0.1), v(i + 1, 0.1), v(i + 1, -2.2), v(i, -2.2), '#98917f', [q * (b[1] - a[1]), 0, -q * (b[0] - a[0])]); }); });
    // Faldón alrededor del cruce: tapa el escalón donde el terreno baja hacia el cauce.
    // Va a tramos cortos: con una sola pieza por lado, el canto recto asomaba entre los firmes, que siguen la curva del terreno.
    CRUCE.forEach((a, k) => { const b = CRUCE[(k + 1) % CRUCE.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5), v = (i: number, h: number): V3 => { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; return [x, cotaOriginal(x, z) + h, z]; };
      // Donde el cruce sigue en la calzada, el canto es del propio asfalto: el de tierra se leía como una tira clara en mitad de la carretera.
      for (let i = 0; i < n; i++) { const p = v(i + 0.5, 0), dura = enCalle(p[0], p[2], 0.7, true); m.con(dura ? MAT.asfalto : MAT.tierra, () => { for (const q of [1, -1]) m.quad(v(i, FIRME - (dura ? 0 : 0.015)), v(i + 1, FIRME - (dura ? 0 : 0.015)), v(i + 1, -2.2), v(i, -2.2), dura ? '#726f6a' : '#6f6a4c', [q * (b[1] - a[1]), 0, -q * (b[0] - a[0])]); }); } });
    firme([[-36.9, 91], [-36, 89.3], [-31, 89.3], [-29.6, 91.6], [-32.4, 95.6], [-35.4, 94.2]], 0.1, MAT.hormigon, '#a39d8f', 1.2, false); firme([[-38.6, 91.6], [-36.9, 91], [-35.4, 94.2], [-38.2, 94.6]], 0.09, MAT.hierba, '#6d7a45', 1.2, false);
    // La explanada se apoya en su talud por el lado del prado: antes quedaba como una lámina en el aire.
    firme(RELLANO, 0.09, MAT.hierba, '#6d7a45', 1.2, false); terraplen([[-60.45, 80.95], [-60.1, 79.7], [-61, 76], [-56, 71], [-47.4, 74]], [0.4, 0.8, 2, 1.6, 0.4], 0.05, 0.085, -1, cotaRellano);
    firme([[-60, 79.7], [-58.8, 78.6], [-51, 82.3], [-49.7, 81.7], [-50.3, 83.1], [-51.2, 83.6], [-55.4, 81.7]], 0.12, MAT.hormigon, '#a29a8a', 1.2);
    ribera();
    for (const [x, z, cam] of [[-45.7, 84.1, [-36, 85]], [-46.4, 96.5, [-62, 95]]] as [number, number, P2][]) { const P = hacia(x, z, cam), y = suelo(x, z) + 1.25, W = 0.56, H = 0.4; const [px, , pz] = P.en(0, 0, -0.09); palo(px, pz, 1.6, 0.085);
      m.con(MAT.metal, () => { P.caja(m, -W, W, y, y + H, 0, 0.025, '#a5a9ab'); for (const h of [0.07, 0.27]) P.caja(m, -W, W, y + h, y + h + 0.05, -0.035, 0, '#83898c'); /* costillas del dorso */ }); m.con(MAT.plastico, () => { P.plano(m, -W, W, y, y + H, 0.03, '#f1eee6'); P.plano(m, -W + 0.022, W - 0.022, y + 0.022, y + H - 0.022, 0.034, '#6e2f24'); P.plano(m, -0.47, -0.21, y + 0.07, y + 0.33, 0.038, '#f1eee6');
        // Pictograma de río: tres ondas.
        for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) { const s0 = -0.445 + k * 0.0175, s1 = s0 + 0.0175, g = (s: number) => y + 0.125 + r * 0.06 + 0.012 * Math.sin((s + 0.445) * 60), e = 0.011; m.quad(P.en(s0, g(s0) - e, 0.042), P.en(s1, g(s1) - e, 0.042), P.en(s1, g(s1) + e, 0.042), P.en(s0, g(s0) + e, 0.042), '#6e2f24', [P.nx, 0, P.nz]); } });
      texto(P, 'Tejero', 0.165, y + 0.13, 0.155, 0.038, '#f1eee6', true, 0.6); }
    patas(-46.1, 78.95, cam, 1.86, 0.4); direccion(-46.1, 78.95, cam, 1.42, 'TOLBAÑOS', 'DE ARRIBA', '4', true); direccion(-46.1, 78.95, cam, 0.95, 'TOLBAÑOS', 'DE ABAJO', '7', true);
    patas(-37.7, 92.9, cam, 1.86, 0.4); direccion(-37.7, 92.9, cam, 1.42, 'TOLBAÑOS', 'DE ARRIBA', '4', false); direccion(-37.7, 92.9, cam, 0.95, 'TOLBAÑOS', 'DE ABAJO', '7', false);
    { const P = hacia(-36.35, 93.1, cam), [x, , z] = P.en(0, 0, -0.09); palo(x, z, 1.84, 0.085); } direccion(-36.35, 93.1, cam, 1.42, 'NEILA', '', '', true, '', 0.98);
    paso(-43.35, 69.9, [-41, 84]); paso(-51.6, 90, [-46, 91]); paso(-56.2, 100.3, cam);
    // Flecha a Huerta de Abajo pegada a la esquina del 47, resalto, y panel visto solo por detrás.
    patas(-44.9, 68.5, [-54.4, 74.9], 1.95); direccion(-44.9, 68.5, [-54.4, 74.9], 1.5, 'HUERTA', 'DE ABAJO', '', true);
    // Resalto (P-15a) al fondo de la fachada del 17.
    { const x = -56.1, z = 55.85, P = hacia(x, z, [-51, 66]), y = suelo(x, z) + 1.95; palo(x, z, 2.6); peligro(P, y, 0.42); m.con(MAT.plastico, () => poli(P, [[-0.19, y + 0.122], [0.19, y + 0.122], [0.19, y + 0.178], [0.105, y + 0.178], ...Array.from({ length: 11 }, (_, k): P2 => { const t = ((k + 1) / 12) * Math.PI; return [0.105 * Math.cos(t), y + 0.178 + 0.062 * Math.sin(t)]; }), [-0.105, y + 0.178], [-0.19, y + 0.178]], 0.062, '#17171a')); }
    { const x = -54.6, z = 71.4, P = hacia(x, z, [-44, 78]), y = suelo(x, z) + 1.85; palo(x, z, 2.5, 0.08); caja(P, -0.3, 0.3, y, y + 0.6, -0.09, -0.05, '#a9adaf', MAT.metal); for (const h of [0.15, 0.42]) caja(P, -0.3, 0.3, y + h, y + h + 0.04, -0.05, -0.03, '#8e9396', MAT.metal); }
    jardin58(m, suelo, segs, FIRME); entorno58(m, suelo, segs, FIRME);
    brazo(frente([-50.1, 61.9], [-42.83, 69.12]), 0.5, suelo(-51, 62.6) + 5.35);
    { const x = -36.2, z = 90.1, P = hacia(x, z, [-44, 92.2]), y = suelo(x, z) + 2.15; palo(x, z, 2.5); m.con(MAT.plastico, () => { const o = (e: number): P2[] => Array.from({ length: 8 }, (_, k) => [Math.cos((k + 0.5) * Math.PI / 4) * e, y + Math.sin((k + 0.5) * Math.PI / 4) * e]); dorso(P, o(0.34)); poli(P, o(0.34), 0.045, '#f1efea'); poli(P, o(0.31), 0.05, '#c3242b'); }); texto(P, 'STOP', 0, y - 0.09, 0.18, 0.055, '#f4f2ee'); }
    { const x = -30.95, z = 76.45; palo(x, z, 3.1); const P = hacia(x, z, cam), y = suelo(x, z); peligro(P, y + 2.35, 0.45); m.con(MAT.plastico, () => { for (const k of [-1, 1]) poli(P, [[k * 0.13, y + 2.48], [k * 0.09, y + 2.48], [k * 0.05, y + 2.62], [k * 0.05, y + 2.76], [k * 0.08, y + 2.76], [k * 0.08, y + 2.63]], 0.062, NEGRO); });
      redonda(P, y + 1.98, 0.31, '#f3f2ee'); m.con(MAT.plastico, () => { P.plano(m, -0.17, 0.05, y + 1.94, y + 2.07, 0.058, NEGRO); P.plano(m, 0.07, 0.15, y + 1.94, y + 2.03, 0.058, NEGRO); disco(P, -0.1, y + 1.92, 0.028, 0.06, NEGRO, 10); disco(P, 0.1, y + 1.92, 0.028, 0.06, NEGRO, 10); }); }
    // En la isleta de hierba, a la izquierda de la cochera: poste de flechas viejas y pilar con los contadores.
    { const G = FIRME + 0.06;
      const Q = hacia(-28.1, 79.35, [-38, 86]), g = suelo(-28.1, 79.35) + G; caja(Q, -0.3, 0.3, g - 0.35, g + 1.3, -0.42, 0, '#b3a58c', MAT.enfoscado); caja(Q, -0.36, 0.36, g + 1.3, g + 1.36, -0.48, 0.06, '#9b4a36', MAT.barro); caja(Q, -0.31, 0.31, g + 1.36, g + 1.42, -0.4, 0, '#a85540', MAT.barro); for (const [a, b, h] of [[-0.02, 0.24, 0.85], [-0.2, 0.16, 0.45]]) { caja(Q, a, b, g + h, g + h + 0.27, 0, 0.045, '#d6d7d3', MAT.plastico); caja(Q, a + 0.05, b - 0.05, g + h + 0.1, g + h + 0.2, 0.045, 0.05, '#868c90', MAT.plastico); } { const e = [Q.en(-0.32, 0, 0), Q.en(0.32, 0, 0), Q.en(0.32, 0, -0.44), Q.en(-0.32, 0, -0.44)]; e.forEach((v, k) => { const n = e[(k + 1) % 4]; segs.push([v[0], v[2], n[0], n[2]]); }); }
      const px = -30.1, pz = 78.1, h = suelo(px, pz) + G, F = hacia(px, pz, cam); m.con(MAT.madera, () => { poste(m, px, pz, h - 0.4, h + 2, 0.15, '#5d4a3a'); for (const [q, l, c] of [[1.72, 0.85, '#6a5644'], [1.42, 0.95, '#735e4a'], [1.12, 0.8, '#66523f']] as [number, number, string][]) { F.caja(m, -0.25, l - 0.15, h + q, h + q + 0.17, 0.08, 0.12, c); poli(F, [[l - 0.15, h + q], [l, h + q + 0.085], [l - 0.15, h + q + 0.17]], 0.12, c); } }); texto(F, 'NEILA', 0.28, h + 1.455, 0.1, 0.123, '#e6dcc6'); segs.push([px - 0.1, pz, px + 0.1, pz], [px, pz - 0.1, px, pz + 0.1]); }
    farola(-8.9, 92.4, [-14, 88], 8, false); farola(-51.2, 99.7, [-49, 93], 7.5, true); farola(-70.4, 102.8, [-68, 97], 7, false); farola(-3.4, 95.6, [-8, 92], 7.5, true);
    // Tendidos vistos en Street View: entre los dos postes, del poste a la casa blanca y de la casa de la escalera a la del 47.
    { const W: V3 = [-51.2, suelo(-51.2, 99.7) + 7.2, 99.7], E: V3 = [-8.9, suelo(-8.9, 92.4) + 7.7, 92.4], y1 = suelo(-40.5, 69), y2 = cotaOriginal(-47.4, 80.8) + 6.15, y3 = suelo(-51, 62.6);
      cable(W, E, 1.1); for (const k of [0, 1]) cable([E[0], E[1] - k * 0.25, E[2]], [-39.92, y1 + 5.2 - k * 0.2, 67.62], 0.7 + k * 0.15); const F = frente([-50.1, 61.9], [-42.83, 69.12]);
      for (const k of [0, 1, 2]) cable([-48.44, y2 - k * 0.12, 78.42], F.en(1.7 + k * 0.1, y3 + 5.75 - k * 0.1, 0.03), 0.22 + k * 0.05, 0.013); }
    // Frontón verde: frontis y pared izquierda. Situado con la foto aérea; la altura es estimada.
    { const y = suelo(-62, 138); for (const [a, b] of [[[-69.5, 133.5], [-63.2, 125.4]], [[-52, 151.6], [-69.5, 133.5]]] as [P2, P2][]) { const P = frente(a, b); m.con(MAT.enfoscado, () => { P.caja(m, 0, P.L, y - 1.5, y + 8, -0.5, 0, '#3f7a52'); P.caja(m, -0.05, P.L + 0.05, y + 8, y + 8.12, -0.55, 0.05, '#8d9a8c'); }); segs.push([...a, ...b]); } }
    // Valla de madera con aspas por la orilla oeste, muro bajo del prado, puerta verde y aparatos de ejercicio.
    { const f = parte([[-46.6, 99.2], [-42.6, 101.4], [-38.6, 107], [-34.4, 114.4], [-29, 123], [-19, 133.5]], 2.2); f.forEach(({ p }) => m.con(MAT.madera, () => poste(m, p[0], p[1], suelo(...p) - 0.3, suelo(...p) + 1.1, 0.12, '#5f4a38')));
      for (let k = 0; k + 1 < f.length; k++) { const P = frente(f[k].p, f[k + 1].p), y0 = suelo(...f[k].p), y1 = suelo(...f[k + 1].p), liston = (h0: number, h1: number) => { for (const v of [-1, 1]) m.quad(P.en(0, y0 + h0, 0.035 * v), P.en(P.L, y1 + h1, 0.035 * v), P.en(P.L, y1 + h1 + 0.09, 0.035 * v), P.en(0, y0 + h0 + 0.09, 0.035 * v), '#6f5742', [P.nx * v, 0, P.nz * v]); }; m.con(MAT.madera, () => { liston(0.98, 0.98); liston(0.15, 0.15); liston(0.2, 0.92); liston(0.92, 0.2); }); segs.push([...f[k].p, ...f[k + 1].p]); } }
    { const T: [P2, P2][] = [[[-52.6, 100.2], [-56.4, 101.6]], [[-57.8, 102.1], [-63.6, 104.8]], [[-63.6, 104.8], [-67.4, 113]], [[-67.4, 113], [-71.4, 122]]]; for (const [a, b] of T) { const f = parte([a, b], 1.6); for (let k = 0; k + 1 < f.length; k++) { const P = frente(f[k].p, f[k + 1].p), ya = suelo(...f[k].p), yb = suelo(...f[k + 1].p);
      // Muro y albardilla siguen la pendiente: a tramos nivelados hacían escalones.
      const murete = (h0: number, h1: number, w: number, c: string, mat: number) => m.con(mat, () => { for (const v of [-w, w]) m.quad(P.en(0, ya + h0, v), P.en(P.L, yb + h0, v), P.en(P.L, yb + h1, v), P.en(0, ya + h1, v), c, [P.nx * v, 0, P.nz * v]);
        m.quad(P.en(0, ya + h1, w), P.en(P.L, yb + h1, w), P.en(P.L, yb + h1, -w), P.en(0, ya + h1, -w), c, ARRIBA);
        for (const [q, y, g] of [[0, ya, -1], [P.L, yb, 1]]) m.quad(P.en(q, y + h0, w), P.en(q, y + h0, -w), P.en(q, y + h1, -w), P.en(q, y + h1, w), c, [P.ux * g, 0, P.uz * g]); });
      murete(-0.6, 0.95, 0.2, '#8c8272', MAT.piedra); murete(0.95, 1.03, 0.25, '#a19a8b', MAT.hormigon); } segs.push([...a, ...b]); }
      const P = frente([-56.4, 101.6], [-57.8, 102.1]), y = suelo(-57, 101.9); for (const q of [0, P.L]) caja(P, q - 0.05, q + 0.05, y, y + 2.3, -0.05, 0.05, '#23513a', MAT.metal); caja(P, 0, P.L, y + 2.22, y + 2.3, -0.05, 0.05, '#23513a', MAT.metal); caja(P, 0.05, P.L - 0.05, y + 0.08, y + 1.05, -0.02, 0.02, '#1f4a36', MAT.metal); segs.push([-56.4, 101.6, -57.8, 102.1]); }
    for (const [x, z] of [[-45.2, 106], [-43.4, 109.4], [-41.4, 112.8], [-39.4, 116.2], [-37.2, 119.6]] as P2[]) { const y = suelo(x, z), P = hacia(x, z, [-50, 100]); palo(x, z, 1.75, 0.11, '#3f6fa0'); m.con(MAT.metal, () => { P.caja(m, -0.45, 0.45, y + 1.25, y + 1.3, -0.03, 0.03, '#c9ced0'); P.caja(m, -0.32, -0.12, y + 0.4, y + 0.45, -0.18, 0.18, '#3f6fa0'); P.caja(m, 0.12, 0.32, y + 0.4, y + 0.45, -0.18, 0.18, '#3f6fa0'); }); }
  }

  // ================= Calle Sebastianas: patio pavimentado y casa del escudo =================
  {
    firme([[-30.9, 62.6], [-35.5, 56.2], [-40.1, 58.7], [-42, 57.6], [-45.6, 58], [-41.7, 56.1], [-38, 54.2], [-31.6, 51], [-26.7, 48.5], [-31.4, 38.4], [-28.6, 37], [-23.4, 48], [-25.6, 54], [-28, 62.4]], 0.135, MAT.asfalto, '#64615c', 1.2);
    acera([[-36.4, 54.4], [-31.2, 51.9]], [[-36.8, 53.6], [-31.6, 51]], '#8c8a85', MAT.losa);
    const N = frente([-26.7, 48.5], [-31.4, 38.4]), g = suelo(-27, 44.6), PI = '#b59c74'; placaCalle(N, 0.42, g + 2.95, 'CALLE', 'SEBASTIANAS', 0.045, 0.8);
    // Escudo de piedra junto al ventanuco: el dibujo del campo no se distingue en la foto, queda en relieve sin figuras.
    { const s = 9.05, y = g + 4.3; caja(N, s - 0.27, s + 0.27, y + 0.42, y + 0.52, -0.02, 0.13, PI, MAT.piedra); caja(N, s - 0.22, s + 0.22, y - 0.3, y + 0.42, -0.02, 0.05, '#a58d68', MAT.piedra); m.con(MAT.piedra, () => { const e = (k: number): P2[] => [[s - 0.17 * k, y + 0.05 + 0.27 * k], [s - 0.17 * k, y - 0.05], [s - 0.1 * k, y + 0.03 - 0.24 * k], [s, y + 0.03 - 0.3 * k], [s + 0.1 * k, y + 0.03 - 0.24 * k], [s + 0.17 * k, y - 0.05], [s + 0.17 * k, y + 0.05 + 0.27 * k]]; poli(N, e(1), 0.075, '#8d7755'); poli(N, e(0.82), 0.09, '#bfa67c'); }); }
    caja(N, 2.2, 2.3, g + 0.1, g + 5.6, 0.02, 0.12, '#8f979b', MAT.metal);
    // Cerco de piedra de la ventana alta del costado blanco.
    // Sillares desiguales de verdad (foto del Catastro de 2015): jambas a hiladas, dintel de una pieza, alféizar y el antepecho de piedra de abajo.
    { const y = suelo(-29, 50.6), S = new Plano([-31.6, 51], [-26.7, 48.5], y, y), c = (a: number, b: number, h0: number, h1: number, k: number, v = 0.03) => S.caja(m, a, b, h0, h1, -0.06, v, tono(['#a08a66', '#b09a74', '#94805f', '#a7946f'][k % 4], azar(k * 5.3), 0.1), 0.012);
      S.con(m, LABRADA, () => { [0.34, 0.3, 0.32, 0.29].reduce((h, t, k) => { const u = [0.24, 0.17, 0.25, 0.19][k], w = [0.17, 0.25, 0.18, 0.24][k]; c(3.02 - u, 3.02, h, h + t - 0.008, k); c(3.58, 3.58 + w, h, h + t - 0.008, k + 5); return h + t; }, 3.75); c(2.76, 3.86, 5.0, 5.24, 11, 0.035); c(2.74, 3.88, 3.55, 3.742, 12, 0.07); c(2.86, 3.27, 3.2, 3.542, 13); c(3.278, 3.76, 3.2, 3.542, 14); c(2.92, 3.5, 2.86, 3.192, 15); c(3.508, 3.72, 2.86, 3.192, 16); }); }
    { const P = frente([-106.6, -49.1], [-110.2, -49.4]), y = suelo(-109.8, -50.2); brazo(P, P.L - 0.35, y + 5); caja(P, P.L - 0.38, P.L - 0.32, y + 2.95, y + 3.01, 0, 0.22, GRIS, MAT.metal); m.con(MAT.plastico, () => { disco({ ...P, en: (s: number, h: number, d: number) => P.en(s + P.L - 0.35, h, d) } as Pared, 0, y + 3, 0.32, 0.22, '#c4402f'); disco({ ...P, en: (s: number, h: number, d: number) => P.en(s + P.L - 0.35, h, d) } as Pared, 0, y + 3, 0.28, 0.225, '#b9c6cc'); }); }
    // Sebastianas 38 a 46, la hilera frente a la iglesia (foto aérea libre de Commons): farol de forja y bajantes.
    { const A = frente([-29.9, 24.5], [-34.3, 15.1]), B = frente([-34.3, 15.1], [-36.1, 11.2]), C = frente([-37.8, 7.8], [-39.6, 3.9]), S = frente([-37.7, 27.8], [-29.9, 24.5]);
      farol(B, 0.32, suelo(-34.1, 14.4) + 4.35); bajante(m, A, A.L - 0.12, suelo(-33.7, 15) + 0.1, 3.2, '#e6e6e2'); bajante(m, B, 0.1, suelo(-34, 14.8) + 0.1, 3.2, '#2b2b2b');
      bajante(m, C, C.L - 0.1, suelo(-39, 3.8) + 0.1, 4.05, '#ddd3b4'); bajante(m, S, S.L - 0.14, suelo(-29.7, 25.1) + 0.1, 3.2, '#e6e6e2'); }
    brazo(frente([-43.3, 35.7], [-54.8, 41.8]), 7.6, suelo(-50.5, 38.6) + 6); farol(frente([-6.4, 16.4], [0.7, 28.1]), 0.45, suelo(-7, 16.9) + 5);
    farola(-132.6, -92, [-128.6, -89.3], 7, false); { const x = -73.2, z = 31.7, y = suelo(x, z); palo(x, z, 3.3, 0.09, GRIS); palo(x, z, 0.4, 0.2, GRIS); fernandina(x, y + 3.3, z, 1.15); }
    // Hasta el bordillo del 47: asfalto y la misma rigola clara (aéreas de 2020 y vigente).
    firme([[-65.5, 46.6], [-62.6, 50.4], [-57, 56.6], [-51.6, 62.8], [-47.7, 68.7], [-50.5, 69], [-58.5, 60], [-67, 48.5]], FIRME - 0.012, MAT.asfalto, '#726f6a', 1, false);
    firme([[-62.75, 50.5], [-57.05, 56.7], [-51.65, 62.95], [-48.6, 67.6], [-48.95, 67.85], [-52, 63.2], [-57.4, 57], [-63.1, 50.8]], FIRME + 0.012, MAT.hormigon, '#b0aba0', 1, false);
    // Curva alta, lado de la ermita: el hormigón llega hasta la maleza (aéreas de 2020 y vigente).
    firme([[-87.9, -286.1], [-84.9, -290.5], [-83.1, -293.1], [-78.5, -296.8], [-78, -297.4], [-71, -299.8], [-69.2, -299], [-76.7, -296], [-79.4, -294], [-82.7, -290], [-85.6, -286.1]], FIRME - 0.012, MAT.hormigon, '#b3ada0', 1, false);
    // Cuña del cruce de la nave larga: pavimento gris hasta el pie de la finca, no tierra (mismas aéreas).
    firme([[-187.2, -153.5], [-180.7, -153.4], [-181.9, -151.9], [-183.5, -149.6], [-182, -146.6], [-179.4, -143], [-177.5, -141], [-180.5, -143], [-184, -148.5]], FIRME - 0.012, MAT.hormigon, '#a8a194', 1, false);
    // Rincón entre tres calles, junto a 3229502: quedaba una isla de tierra de bordes rectos.
    firme([[-56.6, -41.2], [-52.95, -41], [-52.55, -37.5], [-54, -38.2], [-55.6, -40]], FIRME - 0.012, MAT.hormigon, '#a8a194', 1, false);
    // Las dos bocas de calle que cortan esa acera: el firme llega hasta ella.
    firme([[-130.49, -36.42], [-128.46, -34.14], [-125.86, -36.16], [-126.06, -39.85]], FIRME - 0.012, MAT.hormigon, '#a8a194', 1, false);
    // Boca de la rampa del parque: la rigola pasa de largo, asfalto a un lado y el cemento de la rampa al otro (aéreas de 2020 y 2023). Antes la punta de la rampa asomaba suelta en la calzada.
    firme([[-73.4, 41.3], [-65.4, 52.4], [-63.1, 50.8], [-71.25, 39.5]], FIRME - 0.006, MAT.asfalto, '#6f6d6a', 1, false);
    firme([[-70.84, 39.18], [-62.75, 50.5], [-61.5, 49.4], [-64.05, 46.75], [-60.8, 45], [-64.2, 42.9], [-65.1, 41], [-68.68, 37.5]], FIRME - 0.006, MAT.hormigon, '#807b71', 1, false);
    firme([[-71.25, 39.5], [-63.1, 50.8], [-62.75, 50.5], [-70.84, 39.18]], FIRME + 0.012, MAT.hormigon, '#b0aba0', 1, false);
    // Carretera junto a la residencia y las escuelas: rigola clara al borde del asfalto y acera de cemento hasta las verjas (fotos del Catastro de 3229201 a 3229203 y aéreas del IGN de 2020 y 2023).
    for (const r of [[[-128.4, -34.25], [-108.92, -9.11], [-89.93, 15.39], [-71.25, 39.5], [-70.84, 39.18], [-89.52, 15.07], [-108.51, -9.43], [-127.99, -34.57]], [[-153.73, -68.3], [-145.39, -57.06], [-131.57, -38.42], [-131.16, -38.73], [-144.97, -57.37], [-153.31, -68.61]]] as P2[][]) firme(r, FIRME + 0.012, MAT.hormigon, '#b0aba0', 1, false);
    acera([[-128.02, -34.54], [-108.54, -9.41], [-89.55, 15.1], [-71.15, 38.84], [-70.62, 38.98], [-68.8, 37.58]], [[-127.07, -35.28], [-122.42, -29.52], [-120.4, -28.55], [-115.26, -22.16], [-112.53, -18.72], [-110.74, -16.81], [-105.53, -10.09], [-99.17, 0.16], [-92.42, 8.46], [-87.69, 14.16], [-76.81, 27.62], [-68.66, 37.49]]);
    acera([[-141.55, -52.68], [-131.19, -38.7]], [[-139.95, -53.87], [-133.95, -45.87], [-129.42, -40.02]]);
    // Haz de cables grapado bajo el alero de 3130704.
    cables(m, frente([-124.4, -67.2], [-129.8, -83.6]), suelo(-126.4, -75.8) + 4.2, suelo(-126.4, -75.8) + 4.2, 3);
  }

  // ================= 2. Calle Real: Ayuntamiento, iglesia y número 11 =================
  {
    const cam: P2 = [-10.9, -16.2], borde: P2[] = [[-13.6, -25.3], [-14.2, -24.2], [-14.1, -22.8], [-13.2, -21.7], [-12.4, -20.9], [-10.7, -20.6], [-8.6, -20.4], [-5.4, -20.3], [-0.2, -21.3], [5.6, -23]], oeste: P2[] = [[-16.2, -11.8], [-15.6, -13.3], [-16.7, -15.9], [-18, -18.6], [-21.4, -22.9], [-24.3, -26.1]];
    firme([[-24.3, -26.1], [-21.4, -22.9], [-18, -18.6], [-16.7, -15.9], [-15.6, -13.3], [-16, -12], [-6.6, -15.75], [-4.8, -14.95], [-3.4, -12.3], [3.2, -15.4], [8.6, -18.2], [11.4, -22.4], [8.2, -26.2], [5.6, -23], [-0.2, -21.3], [-5.4, -20.3], [-10.7, -20.6], [-12.4, -20.9], [-14.1, -22.8], [-14.2, -24.2], [-13.6, -25.3], [-21.4, -29.4]], FIRME, MAT.asfalto, '#66645f', 1.5);
    acera(borde, [[-12.6, -25.2], [-12.55, -24.6], [-12.3, -23.8], [-9, -22.8], [-5.6, -21.7], [-5, -23.8], [-4.4, -26.1], [0.4, -24.8], [5.1, -23.5]], '#706d66', MAT.hormigon, '#75736d');
    // Plazoleta asfaltada ante los números 5 y 7, abierta a la calle, y acera estrecha alrededor del número 3 (Street View, marzo de 2025).
    firme([[-21.4, -29.4], [-13.6, -25.3], [-12.4, -24.6], [-9.6, -26], [-9.4, -34.7], [-15.3, -36.4], [-19.5, -37.6], [-21.9, -30.6]], FIRME - 0.01, MAT.asfalto, '#5f5d59', 1.2);
    acera([[-30.4, -33.3], [-22.2, -29.3], [-21.15, -29.15], [-20.45, -29.8], [-18.07, -36.3]], [[-29.9, -34.3], [-21.9, -30.5], [-21.8, -30.55], [-21.7, -30.7], [-21.0, -32.7], [-20.93, -32.9], [-20.05, -35.4], [-19.95, -35.7], [-19.55, -36.9]]);
    trazos([[-14.6, -24.3], [-20.8, -28.3], [-22.4, -28.9], [-30.2, -32.6]], 0.1, 1, 1);
    acera(oeste, [[-17.4, -11], [-18.6, -13.9], [-19.8, -16.9], [-21, -19.8], [-23.1, -22.5], [-25.2, -25.2]], '#8f897d', MAT.hormigon);
    trazos(borde.map(([x, z]): P2 => [x + 0.15, z + 0.5]), 0.1, 1, 1); trazos(oeste.slice(1).map(([x, z]): P2 => [x + 0.5, z - 0.1]), 0.1, 1, 1);
    cebra([65.8, 143.3], [63.8, 147], 3); cebra([5, -22.4], [8.6, -18.8], 3.4); tapa(-6.9, -17.9);
    // Número 11: poyo corrido a los lados de la puerta y rampa central.
    { const P = frente([-12.3, -23.8], [-5.6, -21.7]), y = suelo(-9, -22.4) + FIRME + ALTO, c = P.L / 2; for (const [a, b] of [[0.1, c - 0.85], [c + 0.85, P.L - 0.1]]) { caja(P, a, b, y - 0.4, y + 0.36, 0, 0.42, '#857a68', MAT.piedra); const n = Math.max(2, Math.round((b - a) / 1.1)); for (let k = 0; k < n; k++) caja(P, a - 0.03 + ((b - a + 0.06) * k) / n + 0.006, a - 0.03 + ((b - a + 0.06) * (k + 1)) / n - 0.006, y + 0.36, y + 0.48, 0, 0.47, k % 2 ? '#77715c' : '#827a66', MAT.piedra); }
      m.con(MAT.hormigon, () => { const h = (s: number, d: number, e: number): V3 => { const [x, , z] = P.en(s, 0, d); return [x, suelo(x, z) + FIRME + e, z]; }; m.quad(h(c - 0.7, 0.05, ALTO + 0.14), h(c + 0.7, 0.05, ALTO + 0.14), h(c + 0.85, 1.75, ALTO + 0.02), h(c - 0.85, 1.75, ALTO + 0.02), '#a5a197', ARRIBA); for (const k of [-1, 1]) m.tri(h(c + 0.7 * k, 0.05, ALTO + 0.14), h(c + 0.7 * k, 0.05, 0), h(c + 0.85 * k, 1.75, ALTO + 0.02), '#959187', [P.ux * k, 0, P.uz * k]); }); }
    // Señales y papelera junto a la iglesia.
    patas(-17.2, -13.4, cam, 1.3); direccion(-17.2, -13.4, cam, 0.8, 'HUERTA', 'DE ABAJO', '6', false, 'BU-V-8210', 1.45, false);
    { const x = -16.6, z = -11.9, P = hacia(x, z, cam), y = suelo(x, z) + 1.95; palo(x, z, 2.3); redonda(P, y, 0.3, '#2456a4'); m.con(MAT.plastico, () => poli(P, [[-0.19, y + 0.13], [-0.13, y + 0.19], [0.19, y - 0.13], [0.13, y - 0.19]], 0.058, '#c9242c')); m.con(MAT.plastico, () => { poli(P, [[-0.15, y - 0.145], [-0.09, y - 0.19], [-0.09, y - 0.1]], 0.062, '#f2f2ee'); P.plano(m, -0.09, 0.05, y - 0.16, y - 0.13, 0.062, '#f2f2ee'); }); const Q = hacia(-17, -12.3, cam); palo(-17, -12.3, 1.05, 0.05, '#5a4b40'); caja(Q, -0.17, 0.17, suelo(-17, -12.3) + 0.5, suelo(-17, -12.3) + 1.02, 0.03, 0.3, '#5e463a', MAT.metal); }
    paso(-3.35, -12.2, cam);
    // Muro este de la iglesia: farol y placa (el musgo del zócalo, en mon/iglesia.ts).
    { const P = frente([-17.4, -11], [-21, -19.8]), y = suelo(-19.4, -15.6), s = 4.75; P.nx = Math.abs(P.nx); P.nz = -Math.abs(P.nz); farol(P, s, y + 5.7);
      caja(P, 0.55, 1.15, y + 2.3, y + 2.9, 0, 0.03, '#d8d4c8', MAT.piedra); for (const [t, h] of [['SALIDA', 0.42], ['HUERTA', 0.25], ['DE ABAJO', 0.08]] as [string, number][]) texto(P, t, 0.85, y + 2.3 + h, 0.1, 0.038, '#6b6259', true, 0.5);
}
    // Lado norte de la iglesia: placa de la calle, faroles de las esquinas y paso de peatones.
    { const y = suelo(-34, -28.6), c = frente([-31.39, -25.17], [-34.33, -23.75]), N = frente([-34.83, -26.95], [-44.97, -22.26]); placaCalle(c, 1.6, y + 2.65, 'CALLE', 'REAL', 0.03, 0.62); farol(N, 0.45, y + 5.7, 0.32); farol(N, N.L - 0.5, suelo(-45.6, -23.4) + 5.7, 0.32); }
    // Acera estrecha con bordillo que rodea la cabecera de la iglesia, y la de la casa 32, donde está la señal de 3 m.
    acera([[-24.3, -26.1], [-30, -27.6], [-34.9, -28.75], [-45.5, -23.9], [-46.35, -23.2], [-46.4, -22.2], [-45.4, -19.9]], [[-25.2, -25], [-30.3, -22.8], [-31.2, -24.9], [-34.5, -23.6], [-34.6, -26.5], [-44.7, -22], [-44.1, -20.3]]);
    // Una sola acera de cemento con bordillo: dobla la esquina de la 26, entra en el callejón de la 28 y sigue por la leñera, la verja y la 32 (fotos del Catastro de 2015 y Street View de marzo de 2025).
    acera([[-62.99, -38.45], [-54.0, -34.15], [-53.55, -33.9], [-53.45, -33.3], [-53.6, -32.85], [-55.95, -28.1], [-56.35, -27.2], [-56.4, -26.45], [-56.15, -25.9], [-52.35, -20.55], [-51.9, -19.85], [-50.36, -18.2], [-48.75, -16.6], [-48.2, -15.9]],
      [[-63.32, -37.83], [-54.4, -33.5], [-57.9, -26.4], [-60.05, -22.55], [-58.95, -22.7], [-56.7, -24.85], [-52.8, -19.38], [-49, -16.05], [-48.85, -15.8]], '#8f8b81', MAT.hormigon, '#8b867b');
    // Señal de la esquina de la 26: poste galvanizado y panel con pliegue, visto por detrás en Street View (marzo de 2025). La cara delantera no sale en ninguna foto y va lisa, sin texto.
    { const x = -53.98, z = -33.12, P = hacia(x, z, [-63, -37.4]), y = suelo(x, z) + 0.3 + 1.98; palo(x, z, 2.8, 0.05, '#a7adb0');
      m.con(MAT.metal, () => { P.caja(m, -0.03, 0.57, y, y + 0.5, 0.035, 0.05, '#c3c8c8'); });
      m.con(MAT.metal, () => { P.caja(m, -0.03, 0.57, y, y + 0.03, 0.01, 0.035, '#b2b8ba'); P.caja(m, -0.03, 0.57, y + 0.47, y + 0.5, 0.01, 0.035, '#b2b8ba'); P.caja(m, -0.03, 0, y + 0.03, y + 0.47, 0.01, 0.035, '#b2b8ba'); P.caja(m, 0.54, 0.57, y + 0.03, y + 0.47, 0.01, 0.035, '#b2b8ba'); }); }
    // Calzada del ensanche: asfalto gastado hasta el bordillo. Antes era una explanada de tierra con hierba.
    firme([[-53.9, -34.1], [-53.6, -32.9], [-55.95, -28.1], [-56.4, -26.8], [-56.2, -25.95], [-52.4, -20.6], [-51.9, -19.9], [-50.36, -18.25], [-48.3, -16.3], [-46.6, -19], [-46.2, -22.4], [-47.6, -22.5], [-49, -26.5], [-49.5, -33.5], [-51.4, -36.4]], FIRME, MAT.asfalto, '#6d6a64', 1.5);
    // Franja de cemento pegada al bordillo de la 26 y tapa de registro del ensanche.
    firme([[-53.55, -32.95], [-55.93, -28.1], [-56.36, -26.8], [-56.18, -26.0], [-55.62, -26.35], [-55.45, -27.9], [-53.1, -32.72]], FIRME + 0.014, MAT.hormigon, '#a39d91', 1.2); tapa(-51.8, -27.6);
    // Asfalto del cruce delante de la iglesia: tapa el triángulo de tierra que quedaba entre las dos calles.
    firme([[-49.5, -33.5], [-49, -26.5], [-47.6, -22.5], [-46.2, -22.4], [-45.4, -24], [-34.9, -28.8], [-30, -27.6], [-24.3, -26.1], [-21.4, -29.4], [-22.2, -29.5], [-30.4, -33.3], [-40, -34.5]], FIRME, MAT.asfalto, '#66645f', 1.5);
    cebra([-43, -25.8], [-43, -34], 3.6); raya([-47, -33.5], [-47, -27], 0.35);
    { const x = -48.1, z = -16.05, P = hacia(x, z, [-44.6, -26.3]), y = suelo(x, z) + 2; palo(x, z, 2.35); redonda(P, y, 0.3, '#f3f2ee'); texto(P, '3 m', 0, y - 0.06, 0.13, 0.058, NEGRO); m.con(MAT.plastico, () => { for (const q of [-1, 1]) m.tri(P.en(q * 0.15, y, 0.058), P.en(q * 0.22, y + 0.055, 0.058), P.en(q * 0.22, y - 0.055, 0.058), NEGRO, [P.nx, 0, P.nz]); }); }
    // Cables vistos en Street View: de la iglesia al número 11 y de ahí hacia el este.
    cable([-20.9, suelo(-20.2, -18.5) + 7, -19.7], [-5.7, suelo(-5.7, -21.8) + 6, -21.8], 0.35); cable([-5.7, suelo(-5.7, -21.8) + 6, -21.8], [9.8, suelo(9.8, -18) + 6.6, -18.1], 0.5);
    // Tendidos que cruzan la calle Real: de la esquina de la iglesia al alero del número 1, y de ahí a la casa de enfrente (Street View, marzo de 2025).
    { const g = suelo(-48, -35.5), Q: V3 = [-48.05, g + 5.75, -36.36], ig = suelo(-43, -23), op = suelo(-54, -33);
      for (const k of [0, 1]) cable([-42.9 - k * 0.1, ig + 6.3 - k * 0.2, -23.3], [Q[0] + k * 0.1, Q[1] - k * 0.15, Q[2]], 0.3 + k * 0.08, 0.014);
      for (const k of [0, 1, 2]) cable([Q[0] - 0.1, Q[1] - k * 0.09, Q[2]], [-54.35, op + 5.1 - k * 0.09, -33.4], 0.18 + k * 0.03, 0.012); }
    // Blasón de piedra del número 1: panel de franjas con volutas, columnilla y cornisa.
    { const P = frente([-52.5, -37.2], [-40.9, -35.3]), y = suelo(-41.3, -34.8), s = P.L - 0.5, C1 = '#b3a88f', C2 = '#9a8f78';
      caja(P, s - 0.36, s + 0.36, y + 3.12, y + 3.22, -0.02, 0.16, C1, MAT.piedra); caja(P, s - 0.28, s + 0.28, y + 3.22, y + 3.98, -0.02, 0.08, C2, MAT.piedra);
      for (let k = 0; k < 6; k++) caja(P, s - 0.24, s + 0.24, y + 3.26 + k * 0.12, y + 3.33 + k * 0.12, 0.06, 0.12, k % 2 ? '#c2b79d' : C1, MAT.piedra);
      m.con(MAT.piedra, () => { for (const g of [-1, 1]) for (const h of [3.36, 3.82]) disco({ ...P, en: (a: number, b: number, d: number) => P.en(s + g * 0.33 + a, b, d) } as Pared, 0, y + h, 0.09, 0.09, C1, 12); });
      caja(P, s - 0.33, s + 0.33, y + 3.98, y + 4.08, -0.02, 0.17, C1, MAT.piedra); caja(P, s - 0.09, s + 0.09, y + 4.08, y + 4.75, -0.02, 0.13, C2, MAT.piedra); for (const h of [4.3, 4.55]) caja(P, s - 0.13, s + 0.13, y + h, y + h + 0.1, -0.02, 0.17, C1, MAT.piedra);
      caja(P, s - 0.3, s + 0.3, y + 4.75, y + 4.87, -0.02, 0.2, C1, MAT.piedra); }
    // Espejo de tráfico en la esquina noreste de la iglesia.
    { const P = frente([-31.39, -25.17], [-34.33, -23.75]), y = suelo(-31.6, -26) + 3, R = { ...P, en: (a: number, b: number, d: number) => P.en(0.45 + a, b, d) } as Pared; caja(P, 0.42, 0.48, y - 0.03, y + 0.03, 0, 0.3, GRIS, MAT.metal); m.con(MAT.plastico, () => { disco(R, 0, y, 0.32, 0.3, '#c4402f'); disco(R, 0, y, 0.28, 0.305, '#b9c6cc'); }); }
    // Número 17: terraza de hormigón impreso y tres peldaños, con el ancho que se ve en la foto aérea.
    { const P = frente([23.7, -17.3], [28.2, -5.2]), top = Math.max(suelo(23.4, -16.5), suelo(26.2, -9.4)) + FIRME + 0.39; const fin = RAMPA17.a; ACERAS.push({ q: [P.en(0, 0, -0.3), P.en(fin, 0, -0.3), P.en(fin, 0, 1.12), P.en(0, 0, 1.12)].flatMap((q) => [q[0], q[2]]), sobre: 0.39 });
    // Remates de suelo vistos en la revisión: tierra que se colaba en el callejón, en el cruce y al pie del muro, y borde recto de la bocacalle con la carretera.
    firme([[-64.8, -131.2], [-62.8, -131.2], [-62.8, -128.4], [-64.8, -128.4]], FIRME, MAT.hormigon, '#aca79c', 1.5);
    firme([[-70.1, -122.4], [-67.8, -122.4], [-67.8, -119.5], [-70.1, -119.5]], FIRME, MAT.asfalto, '#676562', 1.5);
    firme([[-14.8, -90.1], [-11.4, -91.3], [-10.6, -93.1], [-12.2, -94.3], [-15.7, -91.8]], FIRME, MAT.asfalto, '#676563', 1.5);
    firme([[-131.4, -38.95], [-127.9, -34.35], [-129.6, -33.1], [-133, -37.6]], FIRME, MAT.asfalto, '#676562', 1.5);
      firme([[14.6, -20.2], [21.3, -21.6], [23.7, -17.3], [28.2, -5.2], [27, -2], [23.4, 0.6], [21.2, -0.6], [15.4, -10.3], [10.1, -18.4], [8.6, -18.2], [11.4, -22.4], [9.9, -24.2], [13.3, -26.4]], FIRME, MAT.asfalto, '#66645f', 1.5);
      for (let s = 8; s < fin - 0.1; s += 0.6) { const e = Math.min(fin, s + 0.62), q = P.en((s + e) / 2, 0, 1.2), h = Math.max(top, suelo(q[0], q[2]) + FIRME + 0.07); caja(P, s, e, h - 1, h, 0, 1.12, '#77716a', MAT.hormigon); caja(P, s, e, h - 0.09, h + 0.004, 1.03, 1.13, '#c9c3b4', MAT.piedra); }
      for (let k = 0; k < 3; k++) { const f = 1.75 - k * 0.3, h = top - (2 - k) * 0.13; caja(P, 0.05, fin, top - 2, h, 0, f, '#77716a', MAT.hormigon); caja(P, 0.05, fin, h - 0.09, h + 0.004, f - 0.09, f + 0.01, '#c9c3b4', MAT.piedra); }
      rampa17(m, ACERAS, P, suelo, FIRME, top); }
    // Placa de la calle en el número 8 y señal de Logroño ante el 15.
    { const P = frente([27, 8.4], [21.6, 0.1]); placaCalle(P, P.L - 0.55, suelo(21.9, -0.2) + 2.9, 'CALLE', 'REAL', 0.05, 0.62); }
    // Las otras siete placas de calle que se ven en las fotos de fachada del Catastro (26-2-2015). Medidas estimadas.
    for (const [izq, der, sv, alto, l1, l2, w] of [
      [[-62.8, -144.7], [-61, -133.8], 0.45, 2.9, 'CALLE', 'HUERTAS', 0.62],
      [[-54.3, -64.6], [-48.7, -65], 5.3, 3.2, 'CALLE', 'SAN PEDRO', 0.62],
      [[-79.3, -90.4], [-72.2, -93.1], 0.42, 3, 'CALLE', 'SAN JUAN', 0.62],
      [[58.6, 49.1], [61.1, 53.3], 4.5, 3.1, 'CALLE', 'REAL', 0.62],
      [[22.6, -34], [12.5, -31.7], 9.75, 2.75, 'CALLE', 'SAN PEDRO', 0.62],
      [[-94.9, -133.1], [-92.5, -127], 0.4, 4.1, 'CALLE', 'CALLEJA', 0.62],
      [[101.1, 155.2], [109.6, 161.1], 9.75, 3.3, 'CARRETERA', 'NEILA', 0.82],
    ] as [P2, P2, number, number, string, string, number][]) { const P = frente(izq, der), [x, , z] = P.en(sv, 0, 0.6); placaCalle(P, sv, suelo(x, z) + alto, l1, l2, 0.03, w); }
    { const c: P2 = [3.2, -20.7]; patas(13.1, -22.8, c, 1.35); direccion(13.1, -22.8, c, 0.95, 'LOGROÑO', '', '', true, '', 1.45, false); }
  }

  // ================= Carretera a Canales: rampa de la nave y terraza de la casa crema =================
  {
    // Rampa de hormigón a la nave blanca: trazado de la foto aérea.
    firme([[24.1, -94.2], [31, -94.1], [39.4, -94.3], [39.2, -90.6], [31, -90.9], [24, -91]], FIRME, MAT.hormigon, '#b5b0a4', 1.2);
    barandilla([[24.6, -94.3], [31, -94.3], [38.6, -94.4]], NEGRO, 1);
    // Arbusto grande y redondo tras el murete, y farola parda de brazo curvo delante del muro de enfrente (Street View, marzo de 2025; sitio y alto estimados).
    m.con(MAT.hoja, () => { for (const [dx, dz, y, r] of [[0, 0, 1.3, 1.35], [0.5, 0.4, 2.1, 1.05], [-0.5, -0.3, 2, 1]]) arbusto(m, 34.6 + dx, suelo(34.6, -80.6) + y, -80.6 + dz, r, ['#4a5a2c', '#5f6b34', '#3c4a26', '#76723c'], 0.8); }); segs.push([34, -80.6, 35.2, -80.6]);
    { const x = 41.35, z = -77.2, y = suelo(x, z), c = '#7d4a38', u: P2 = [-0.96, -0.28], p = (s: number, h: number): V3 => [x + u[0] * s, y + h, z + u[1] * s]; m.con(MAT.metal, () => { tubo(m, [p(0, -0.3), p(0, 6.6), p(0.12, 7.05), p(0.45, 7.35), p(0.9, 7.42), p(1.7, 7.3)], 0.055, c, 7); const a = p(1.65, 7.24), b = p(2.2, 7.16); tubo(m, [a, b], 0.085, '#8b8f92', 6); }); segs.push([x - 0.1, z, x + 0.1, z], [x, z - 0.1, x, z + 0.1]); }
    // La pradera de la ermita de Santa María, verde en la foto del Catastro, va pintada en la foto aérea del terreno (scripts/prado_campo.py): como manto aparte hacía cortes rectos.
    // Seto recortado de 3328912, por dentro de la malla de la carretera (foto del Catastro y fotos aéreas).
    { const A: P2 = [25.6, 116.9], B: P2 = [48.6, 131.9], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], W = 0.42, T = ['#4c6430', '#587238', '#3f5528', '#68803f'];
      const en = (s: number, t: number, h: number): V3 => { const x = A[0] + u[0] * s - u[1] * t, z = A[1] + u[1] * s + u[0] * t; return [x, suelo(x, z) + h, z]; };
      m.con(MAT.hoja, () => {
        for (let s = 0; s < L; s += 1.5) { const e = Math.min(L, s + 1.5), c = '#33452a'; for (const t of [-1, 1]) m.quad(en(s, t * W * 0.8, 0), en(e, t * W * 0.8, 0), en(e, t * W * 0.8, 1.55), en(s, t * W * 0.8, 1.55), c, [-u[1] * t, 0, u[0] * t]); m.quad(en(s, -W * 0.8, 1.55), en(e, -W * 0.8, 1.55), en(e, W * 0.8, 1.55), en(s, W * 0.8, 1.55), c, ARRIBA); }
        hojas(m, Math.round(L * 380), 77, 0.17, T, (r, q) => { const v = q * 4.1, s = r * L, o = 0.07 * Math.sin(s * 2.3) + 0.05 * Math.sin(s * 5.1), n: V3 = v < 1.65 ? [u[1], 0.15, -u[0]] : v > 2.45 ? [-u[1], 0.15, u[0]] : [0, 1, 0]; return { p: v < 1.65 ? en(s, -W - o, v) : v > 2.45 ? en(s, W + o, v - 2.45) : en(s, (v - 2.05) / 0.4 * W, 1.62 + o), n }; });
      }); segs.push([A[0], A[1], B[0], B[1]]); }
    // Hiedra de 3330210: sobre los dos tramos de muro de la portada y en arco sobre la cancela (foto del Catastro), y seguida por la tapia de La Fuente (fotos aéreas de 2020 y 2023).
    hiedra([[-41.3, -101], [-39, -95.5], [-38.25, -94.3]], 1.3, 0.55, 0.4); hiedra([[-36.15, -89.45], [-36, -88.7], [-35.3, -86.9]], 1.3, 0.5, 0.42); casaFlores(m, suelo);
    { const A: P2 = [-36.6, -91.05], B: P2 = [-36.1, -89.3], y = suelo(-36.9, -90.2), l = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P2 = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
      m.con(MAT.hoja, () => hojas(m, 1100, 31, 0.13, ['#3d5a2c', '#4b6b35', '#2f4824', '#5a7a3f'], (r, q) => { const g = r * Math.PI, c = q * 6.283, G = 0.3 + 0.14 * Math.sin(g * 5), R = l * 0.5 + 0.05 + Math.cos(c) * G, s = l * 0.5 - Math.cos(g) * R, w = Math.sin(c) * G; return { p: [A[0] + u[0] * s - u[1] * w, y + 1.55 + Math.sin(g) * (R - 0.1), A[1] + u[1] * s + u[0] * w], n: [-Math.cos(g) * u[0] * Math.cos(c) - u[1] * Math.sin(c), Math.sin(g) * Math.cos(c) + 0.2, -Math.cos(g) * u[1] * Math.cos(c) + u[0] * Math.sin(c)] }; })); }
    // Terraza de baldosa roja en L, con la planta del Catastro.
    { const T: P2[] = [[114.7, -147.2], [110.8, -153.3], [108.2, -151.5], [110.1, -148.5], [102.5, -143.6], [104.4, -140.5]], y = Math.max(suelo(110.1, -148.5), suelo(108.2, -151.5), suelo(103.4, -144.2)) + 0.12, cx = 110, cz = -146.8;
      m.con(MAT.losa, () => { const q = (a: P2, b: P2, c: P2, d: P2) => m.quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], '#a4553f', ARRIBA); q(T[0], T[1], T[2], T[3]); q(T[3], T[4], T[5], T[0]); });
      for (const [a, b] of [[T[5], T[0]], [T[0], T[1]]] as [P2, P2][]) { const f = frente(a, b), P = (cx - a[0]) * f.nx + (cz - a[1]) * f.nz > 0 ? frente(b, a) : f; caja(P, 0, P.L, y - 2.2, y + 0.02, -0.3, 0, '#a8917a', MAT.piedra); caja(P, 0, P.L, y + 0.02, y + 0.08, -0.34, 0.05, '#b5795c', MAT.piedra);
        segs.push([...a, ...b]); caja(P, 0, P.L, y + 0.94, y + 0.99, -0.17, -0.13, NEGRO, MAT.metal); caja(P, 0, P.L, y + 0.16, y + 0.19, -0.165, -0.135, NEGRO, MAT.metal); for (let s = 0.02; s < P.L; s += 0.14) caja(P, s, s + 0.018, y + 0.08, y + 0.94, -0.16, -0.14, NEGRO, MAT.metal); } }
  }

  // ================= 3. Subida a la ermita de Santa María =================
  {
    const eje: P2[] = SANTA_MARIA;
    cinta(eje, 4.6, FIRME, MAT.hormigon, '#bdb5a3', 1.5, 0.05);
    // Juntas de las losas de hormigón.
    parte(eje, 4.5).forEach(({ p, u }) => cinta([[p[0] - u[1] * 2.28, p[1] + u[0] * 2.28], [p[0] + u[1] * 2.28, p[1] - u[0] * 2.28]], 0.025, FIRME + 0.012, MAT.liso, '#6f695e', 1));
    firme([[-91.4, -289.6], [-86.6, -296], [-83.6, -298.8], [-86.5, -300.4], [-93, -299.4], [-98.6, -298.4], [-98.6, -296.8], [-94, -294.6]], FIRME - 0.05, MAT.tierra, '#a58d6c', 1.5);
    for (const r of [[[-98.2, -297.2], [-104, -295.4], [-110, -293.6]], [[-98.2, -295.6], [-103.6, -293.8], [-109, -292]]] as P2[][]) cinta(r, 0.42, 0.05, MAT.tierra, '#8f8260', 1.2, 0.05);
  }

  parque(suelo, m, segs);
  entradaPueblo(suelo, m, segs, { hacia, frente, texto, disco, poli, dorso, palo, cable, canto });

  // ================= 4. Plaza La Fuente =================
  {
    // El firme va de pared a pared, como en las fotos aéreas del IGN de 2009 a 2023; las juntas con las tres calles que salen son rectas.
    firme([[-53, -103.2], [-48, -103.4], [-43.4, -107.6], [-41.2, -103.9], [-41.1, -101], [-38.8, -95.5], [-36.5, -91.6], [-36, -88.7], [-35.2, -86.6], [-33.4, -87.1], [-29.3, -88.4], [-27.1, -89.1], [-23.8, -90.2], [-24.7, -85.2], [-32.4, -80.2], [-41.6, -80.5], [-43.2, -83], [-46.3, -85.5], [-51.9, -87.2], [-54.9, -89.2], [-59, -89.7], [-65.6, -90.2], [-72.4, -89.4], [-72.2, -92.9], [-73, -95.9], [-65.3, -98.7], [-66.4, -107.5], [-53.6, -108.9]], FIRME, MAT.asfalto, '#8b867d', 1.5, false);
    acera([[-53, -102.1], [-47.5, -102.6], [-42.9, -106.9]], [[-52.8, -103.1], [-47.9, -103.6], [-43.3, -107.9]], '#99938a');
    fuente(m, suelo(-46, -99.4) + FIRME, segs);
    // Fachada del antiguo bar: parra sobre la puerta, armario del contador y rótulo apagado.
    const F = frente([-47.9, -103.6], [-43.3, -107.9]), g = suelo(-45.6, -105.4);
    m.con(MAT.madera, () => { F.caja(m, 0.2, 0.27, g, g + 3, 0.02, 0.09, '#5d4a38'); F.caja(m, 0.2, F.L - 0.2, g + 2.98, g + 3.04, 0.08, 0.14, '#5d4a38'); });
    m.con(MAT.hoja, () => { for (let k = 0; k < 15; k++) { const s = 0.35 + (k * (F.L - 0.7)) / 14, v = F.en(s, g + 3 + 0.22 * Math.sin(k * 1.7), 0.24); arbusto(m, v[0], v[1], v[2], 0.34 + 0.12 * azar(k), ['#3f5c2a', '#4c6a32', '#35502a', '#5c7638']); } });
    caja(F, 0.7, 1.2, g + 1.25, g + 1.85, 0, 0.09, '#d3d2cc', MAT.plastico); for (const s of [0.78, 1]) F.plano(m, s, s + 0.12, g + 1.62, g + 1.74, 0.093, '#3a3f44');
  }

  // ================= 5. Campo de fútbol de hierba (posterior a la foto aérea oficial) =================
  {
    const A: P2 = [-316.2, 161.6], B: P2 = [-231.8, 142], C: P2 = [-219, 199.6], D: P2 = [-314.2, 225], en = (s: number, t: number): P2 => { const p: P2 = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s], q: P2 = [D[0] + (C[0] - D[0]) * s, D[1] + (C[1] - D[1]) * s]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }, y = 7;
    // Césped segado a bandas.
    const NS = 40, NT = 30, h: V3[][] = Array.from({ length: NT + 1 }, (_, j) => Array.from({ length: NS + 1 }, (_, i): V3 => { const p = en(i / NS, j / NT); return [p[0], Math.max(y, suelo(...p)) + 0.07, p[1]]; }));
    m.con(MAT.hierba, () => { for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) m.quad(h[j][i], h[j][i + 1], h[j + 1][i + 1], h[j + 1][i], matiz(Math.floor(j / 2) % 2 ? '#4c6a36' : '#56763f', azar(i * 5 + j), 0.05), ARRIBA); });
    for (let k = 0; k < 900; k++) { const p = en(azar(k * 3), azar(k * 5 + 1)); junco(p[0], p[1], 0.07 + 0.06 * azar(k), '#62783c', y + 0.07); }
    // Los taludes van en campo.ts. Aquí, la escollera del lado sur: bloques encajados desde el pie hasta la berma.
    const escollera = (a: P2, b: P2, filas: number, min: number, col: string[], pie = 0.45) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
      for (let k = 0; k * 0.95 < L; k++) for (let f = 0; f < filas; f++) { const r = azar(k * 31 + f * 7), u = k * 0.95 + 0.35 * azar(k * 3 + f) + (f % 2) * 0.48, d = pie + f * 0.8 + 0.25 * r, x = a[0] + ux * u + nx * d, z = a[1] + uz * u + nz * d, g = suelo(x, z), pe = Math.abs(suelo(x + nx * 0.6, z + nz * 0.6) - suelo(x - nx * 0.6, z - nz * 0.6)) / 1.2; if (Math.abs(g - y) < 0.12 || pe < min) continue; bloque(x, g, z, [ux, uz], [nx, nz], 0.62 + 0.3 * azar(k * 13 + f), col[Math.floor(r * col.length)], k * 31 + f * 7); } };
    // La barandilla va en esta misma línea: el pie se retira para que ningún bloque la atraviese.
    escollera([-313.6, 224.9], [-219, 199.9], 13, 0.45, ['#857866', '#94866f', '#6f675a', '#a08d72'], 1.5);
    for (let k = 0; k < 420; k++) { const t = azar(k * 3 + 7), d = 1 + 8 * azar(k * 5 + 2), x = -300 + 68 * t - 0.23 * d, z = 156.6 - 16 * t - 0.97 * d; if (!enCalle(x, z)) junco(x, z, 0.14 + 0.2 * azar(k), ['#6d8244', '#83904f', '#8d8a52'][k % 3]); }
    // Porterías con su red, y red alta detrás.
    // Líneas del campo: las reglamentarias, centradas en el mayor rectángulo que cabe (81 x 56 m). No hay foto del campo terminado: el trazado es estimado.
    const EJE: P2 = [Math.cos(-0.24435), Math.sin(-0.24435)], CEN: P2 = [-268.5, 181.5], LG = 40.5, AN = 28, enC = (u: number, v: number): P2 => [CEN[0] + EJE[0] * u - EJE[1] * v, CEN[1] + EJE[1] * u + EJE[0] * v];
    m.con(MAT.liso, () => {
      const alto = ([x, z]: P2): V3 => [x, Math.max(y, suelo(x, z)) + 0.088, z], G = 0.06, cal = (l: P2[]) => { for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.max(1, Math.round(L / 2)); for (let i = 0; i < n; i++) { const q = (t: number, w: number) => alto(enC(a[0] + ux * t - uz * w, a[1] + uz * t + ux * w)), t0 = (L * i) / n - (i ? 0 : G * 0.6), t1 = (L * (i + 1)) / n + (i + 1 < n ? 0 : G * 0.6); m.quad(q(t0, -G), q(t1, -G), q(t1, G), q(t0, G), '#dfe3da', ARRIBA); } } };
      const arco = (cu: number, cv: number, r: number, a0: number, a1: number): P2[] => { const n = Math.max(4, Math.ceil(((a1 - a0) * r) / 0.7)); return Array.from({ length: n + 1 }, (_, k): P2 => { const t = a0 + ((a1 - a0) * k) / n; return [cu + r * Math.cos(t), cv + r * Math.sin(t)]; }); };
      cal([[-LG, -AN], [LG, -AN], [LG, AN], [-LG, AN], [-LG, -AN]]); cal([[0, -AN], [0, AN]]); cal(arco(0, 0, 9.15, 0, Math.PI * 2)); cal([[-0.12, 0], [0.12, 0]]);
      for (const e of [-1, 1]) { const g = e * LG; for (const [w, f] of [[20.16, 16.5], [9.16, 5.5]]) cal([[g, -w], [g - e * f, -w], [g - e * f, w], [g, w]]); cal([[g - e * 11.12, 0], [g - e * 10.88, 0]]);
        const c = Math.acos(5.5 / 9.15), b = e > 0 ? Math.PI : 0; cal(arco(g - e * 11, 0, 9.15, b - c, b + c));
        for (const v of [-1, 1]) { const t = e > 0 ? (v > 0 ? Math.PI : Math.PI / 2) : v > 0 ? -Math.PI / 2 : 0; cal(arco(g, v * AN, 1, t, t + Math.PI / 2)); } }
    });
    for (const [s, l] of [[-LG, -1], [LG, 1]]) { const g = enC(s, 0), P = hacia(g[0], g[1], CEN), W = 3.66, H = 2.44, z0 = y + 0.07; m.con(MAT.metal, () => { for (const q of [-W, W]) { P.caja(m, q - 0.06, q + 0.06, z0, z0 + H, -0.06, 0.06, '#f1f1ee'); P.caja(m, q - 0.025, q + 0.025, z0 + H - 0.05, z0 + H, -1, 0, '#dcdcd8'); P.caja(m, q - 0.025, q + 0.025, z0, z0 + 0.05, -1.9, 0, '#dcdcd8'); } P.caja(m, -W, W, z0 + H, z0 + H + 0.12, -0.06, 0.06, '#f1f1ee'); P.caja(m, -W, W, z0, z0 + 0.05, -1.92, -1.87, '#dcdcd8'); });
      m.con(MAT.tela, () => { const w = 0.006, c = '#e4e4e0'; for (let q = -W; q <= W + 0.01; q += 0.24) { m.quad(P.en(q - w, z0 + H, -1), P.en(q + w, z0 + H, -1), P.en(q + w, z0, -1.9), P.en(q - w, z0, -1.9), c, [P.nx, 0.4, P.nz]); m.quad(P.en(q - w, z0 + H, 0), P.en(q + w, z0 + H, 0), P.en(q + w, z0 + H, -1), P.en(q - w, z0 + H, -1), c, ARRIBA); } for (let k = 0; k <= 10; k++) { const t = k / 10, a = z0 + H * (1 - t), e = -1 - 0.9 * t; m.quad(P.en(-W, a, e), P.en(W, a, e), P.en(W, a + 0.012, e), P.en(-W, a + 0.012, e), c, [P.nx, 0.4, P.nz]); } });
      const [a, , b] = P.en(-W, 0, 0), [c, , e] = P.en(W, 0, 0); segs.push([a, b, a, b], [c, e, c, e]);
      const r = enC(s + l * 2.7, 0), R = hacia(r[0], r[1], CEN); m.con(MAT.metal, () => { for (let q = -9; q <= 9; q += 6) R.caja(m, q - 0.05, q + 0.05, y - 0.3, y + 6, -0.05, 0.05, '#c3c8ca'); for (const k of [6, 4, 2.1]) R.caja(m, -9, 9, y + k - 0.02, y + k, -0.01, 0.01, '#a9afb1', false); for (let q = -9; q < 9; q += 0.5) for (const k of [1, -1]) m.quad(R.en(q, y + 2.1, 0), R.en(q + 0.012, y + 2.1, 0), R.en(q + 0.012, y + 6, 0), R.en(q, y + 6, 0), '#b9bfc0', [R.nx * k, 0, R.nz * k]); for (let k = 2.6; k < 6; k += 0.5) R.caja(m, -9, 9, y + k, y + k + 0.012, -0.004, 0.004, '#b9bfc0', false); }); }
    // Escollera del relleno hacia la carretera, como en la foto aérea.
    escollera([-231, 140.7], [-300, 157], 6, 0.4, ['#7b7466', '#8d8472', '#6a665c']);
    // Entrada de hormigón desde la carretera, con sus juntas, y aparcamiento de zahorra.
    firme([[-316, 149], [-297, 148.6], [-303.5, 151], [-305.6, 158.6], [-312.6, 160.3], [-314.6, 158], [-314.9, 154], [-315.1, 151]], 0.12, MAT.hormigon, '#b9b1a1', 1.5); for (const [a, b] of [[[-306.8, 149], [-309, 159.4]], [[-315.6, 152.6], [-303.6, 151.4]]] as [P2, P2][]) cinta([a, b], 0.03, 0.135, MAT.liso, '#6d675d', 1);
    firme([[-333, 165], [-318, 161.2], [-315.8, 200], [-327, 202]], 0.08, MAT.tierra, '#a39d92', 2);
    // Puerta de dos hojas con marco de tubo.
    { const P = frente([-312.6, 160.4], [-305.6, 158.7]), z = suelo(-309, 159.6) + 0.12, c = '#aebcc6'; segs.push([-312.6, 160.4, -305.6, 158.7]); m.con(MAT.metal, () => { for (const q of [0, P.L]) P.caja(m, q - 0.08, q + 0.08, z, z + 2.15, -0.08, 0.08, c); for (const [a, b] of [[0.12, P.L / 2 - 0.02], [P.L / 2 + 0.02, P.L - 0.12]]) { for (const k of [0.1, 0.42, 1.95]) P.caja(m, a, b, z + k, z + k + 0.06, -0.03, 0.03, c); for (const q of [a, b - 0.06]) P.caja(m, q, q + 0.06, z + 0.1, z + 2, -0.03, 0.03, c); P.caja(m, a, b, z + 0.12, z + 0.42, -0.01, 0.01, '#9dacb7'); for (let q = a + 0.12; q < b; q += 0.12) for (const k of [1, -1]) m.quad(P.en(q, z + 0.48, 0), P.en(q + 0.008, z + 0.48, 0), P.en(q + 0.008, z + 1.95, 0), P.en(q, z + 1.95, 0), c, [P.nx * k, 0, P.nz * k]); } }); }
    { const x = -299.6, z = 148.6, P = hacia(x, z, [-310, 140]), g = suelo(x, z) + 2.1; palo(x, z, 2.4); m.con(MAT.plastico, () => { const o = (e: number): P2[] => Array.from({ length: 8 }, (_, k) => [Math.cos((k + 0.5) * Math.PI / 4) * e, g + Math.sin((k + 0.5) * Math.PI / 4) * e]); dorso(P, o(0.34)); poli(P, o(0.34), 0.045, '#f1efea'); poli(P, o(0.31), 0.05, '#c3242b'); }); texto(P, 'STOP', 0, g - 0.09, 0.18, 0.055, '#f4f2ee'); }
    // Depósito blanco cilíndrico del extremo este.
    { const x = -216.3, z = 163, g = suelo(x, z), n = 24, v = (k: number, a: number): V3 => [x + Math.cos((k / n) * 6.2832) * 1.7, g + a, z + Math.sin((k / n) * 6.2832) * 1.7]; m.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { m.quad(v(k, -0.8), v(k + 1, -0.8), v(k + 1, 2.4), v(k, 2.4), '#e3e4e1', [Math.cos((k / n) * 6.2832), 0, Math.sin((k / n) * 6.2832)]); m.tri(v(k, 2.4), v(k + 1, 2.4), [x, g + 2.6, z], '#d7d8d5', ARRIBA); } }); segs.push([x - 1.7, z, x + 1.7, z], [x, z - 1.7, x, z + 1.7]); }
  }

  // ================= Calles que llegan hasta las casas (contorno de la foto aérea del IGN; el asfalto, de Street View) =================
  {
    const HOR = '#a8a398', AS = '#6f6d6a';
    firme([[33.4, 8.6], [37.2, 5.9], [44.1, 11.4], [48.2, 13.3], [52.6, 19.4], [52, 21.2], [45.7, 27], [47.6, 32], [51.4, 37.4], [56, 42.6], [54.6, 43.4], [50, 44.5], [48.4, 42.5], [42.5, 35.2], [37.8, 29], [35.2, 28], [42.4, 23.5], [37.9, 16.8]], 0.165, MAT.asfalto, AS, 1.6);
    firme([[82, 41.4], [85.5, 41.6], [92.2, 45.8], [95.4, 47.6], [95.2, 50.9], [94.4, 56.4], [93.5, 61.6], [93.2, 68], [89.8, 68], [89.3, 61], [88.3, 57.4], [86.1, 50], [83.5, 44.9]], 0.155, MAT.hormigon, HOR, 1.6);
    firme([[-1.5, -106.6], [6, -110.2], [13.8, -111.3], [17.6, -102.5], [20.5, -107.4], [18.1, -109.2], [12.9, -116], [9.5, -119.5], [1.5, -112.5]], 0.165, MAT.asfalto, AS, 1.6);
    firme([[-76, -217.4], [-70.5, -216], [-66.9, -215.4], [-65.9, -216.6], [-65.8, -223.6], [-61.5, -223.6], [-61, -218.4], [-60, -216.4], [-57.5, -215.4], [-52, -215.45], [-52, -210.45], [-57.6, -210], [-58.6, -209], [-58.4, -205.6], [-56.2, -196.6], [-60.6, -197.6], [-64, -204], [-68, -209.2], [-75, -212]], 0.155, MAT.hormigon, HOR, 1.6);
    // Encuentro del camino de detrás de San Pedro 22 con la calle, y bifurcación de la carretera: rellenan las puntas que dejaban las cintas de cada calle. La nariz de la isleta, redondeada a ojo.
    { const R: P2[] = [[-1.5, -64.95], [1.5, -64.7], [4, -65], [6.2, -64.8], [6.7, -62.4], [9.2, -60], [8.5, -57.2], [1.4, -60.6], [0, -61.9], [-1.5, -62.5]]; firme(R, 0.15, MAT.hormigon, '#b3aea3', 1.6, false); }
    firme([[-233, -186.2], [-230.95, -183.4], [-228.7, -179.8], [-224, -177], [-219.5, -173], [-216.9, -170.6], [-215.7, -170.3], [-215, -170.9], [-215.1, -172.1], [-219, -176], [-221, -183.4], [-226, -187.3], [-228.4, -189.9]], 0.168, MAT.asfalto, '#7a797b', 1.6, false);
    // Pie de fachada en la calle: la aérea vigente enseña el firme hasta la pared, y quedaban islas de tierra con esquinas.
    firme([[53.6, 18.8], [59.5, 22.9], [66, 21.2], [66.4, 23.8], [59.8, 25.6], [53, 20.8]], 0.165, MAT.hormigon, '#b3aea3', 1.5, false);
    firme([[68.4, 130.4], [73.9, 135.5], [70, 139.9], [66.3, 137], [66.6, 131]], 0.165, MAT.hormigon, '#b3aea3', 1.5, false);
    suelosDiez({ firme, acera, cinta });
    // Delante del portón azul, solera a escuadra (fondo estimado: la aérea lo tiene en sombra).
    firme([[-50.6, -186.6], [-45.4, -189.2], [-46.1, -190.6], [-51.3, -188.1]], 0.165, MAT.hormigon, HOR, 1.5, false);
    // Ensanche de hormigón entre 3230206 y 3230901, hasta la tapia del huerto (foto aérea).
    firme([[-97.5, -134.5], [-95, -133.2], [-92.6, -127.3], [-95.6, -127.9], [-99.7, -126.7], [-98, -130]], FIRME - 0.008, MAT.hormigon, HOR, 1.5);
    firme([[-96, -147], [-85.2, -145.4], [-82.4, -143.2], [-83, -141], [-95.6, -136.2]], 0.165, MAT.tierra, '#a39a83', 1.6);
  }

  // ================= 6. Cementerio =================
  {
    cementerio(m, suelo, segs, firme, junco); abeto(...ARBOL_CEMENTERIO);
    // Badén de hormigón que cruza el camino al salir de las casas (Street View, marzo de 2025).
    firme([[-89.52, 141.92], [-86.08, 143.26], [-86.48, 144.28], [-89.92, 142.94]], 0.185, MAT.hormigon, '#a09b91', 1, false);
    // Las matas de alrededor van con las de follaje: MATAS_FIJAS, en Matas.tsx.
    for (let k = 0; k < 260; k++) { const x = -166 + 48 * azar(k * 3 + 5), z = 238 + 52 * azar(k * 7 + 3); if ((x < -141 || x > -127) && !(x > -158.2 && z > 265.6 && z < 286.6 && x < -140) && !enCalle(x, z)) junco(x, z, 0.12 + 0.18 * azar(k), ['#6d8244', '#83904f', '#5b7038'][k % 3]); }
  }
  // Praderas: tapan las sombras y los blancos de la foto aérea junto al río y al cementerio.
  // La hierba invade un palmo el firme, con el borde irregular.
  orilla(d, m, suelo);
  // Las praderas del río, el cementerio y la ermita las pinta el propio terreno (aparejo.ts) según la foto aérea, sin mantos de borde recto.
}
