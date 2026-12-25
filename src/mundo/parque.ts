/** Parque infantil de calle Carretera. Planta de la foto aérea del IGN (PNOA); aparatos y colores de Street View (marzo de 2025). Alturas estimadas. */
import { ShapeUtils, Vector2 } from 'three';
import { MAT, type Malla, type V3 } from './malla';
import { tubo } from './mon/taller';
import type { Segmento } from './edificios';

type P2 = [number, number];
const GRIS = '#8d9296', AMARILLO = '#d9b23a', ROJO = '#b3302b', MORADO = '#5c4377', ARRIBA: V3 = [0, 1, 0];
/** Pavimento de caucho: contorno en la foto aérea. */
const CAUCHO: P2[] = [[-75.4, 28.6], [-65.3, 21.4], [-60.6, 24.6], [-56.4, 30.4], [-67.6, 35.8]];

export function parque(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  const S = (x: number, z: number) => suelo(x, z) + 0.07, corta = (q: P2[], e: 0 | 1, v: number, may: boolean) => { const o: P2[] = []; q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = may ? p[e] - v : v - p[e], b = may ? n[e] - v : v - n[e]; if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  // Manto en trozos de 1,5 m para que siga el terreno.
  const manto = (r: P2[], h: number, c: string) => m.con(MAT.asfalto, () => {
    const C = 1.5, xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) {
      const q = corta(corta(corta(corta(r, 0, i * C, true), 0, (i + 1) * C, false), 1, j * C, true), 1, (j + 1) * C, false); if (q.length < 3) continue;
      const v = q.map(([x, z]): V3 => [x, S(x, z) + h, z]); for (const [a, b, e] of ShapeUtils.triangulateShape(q.map((p) => new Vector2(...p)), [])) m.tri(v[a], v[b], v[e], c, ARRIBA);
    }
  });
  manto(CAUCHO, 0, '#3b3d44');
  CAUCHO.forEach((a, k) => { const b = CAUCHO[(k + 1) % CAUCHO.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5), p = (t: number, h: number): V3 => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, S(x, z) + h, z]; }; m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) m.quad(p(i / n, -0.3), p((i + 1) / n, -0.3), p((i + 1) / n, 0), p(i / n, 0), '#7d7b75', [b[1] - a[1], 0, a[0] - b[0]]); }); });
  const mancha = (x: number, z: number, rx: number, rz: number, g: number, c: string, h: number, on = 0) => manto(Array.from({ length: 22 }, (_, k): P2 => { const t = (k / 22) * Math.PI * 2, r = 1 + on * Math.sin(t * 3 + x), a = Math.cos(t) * rx * r, b = Math.sin(t) * rz * r; return [x + a * Math.cos(g) - b * Math.sin(g), z + a * Math.sin(g) + b * Math.cos(g)]; }), h, c);
  mancha(-67.8, 33.2, 2.1, 1.3, -0.5, '#54405f', 0.008, 0.16); mancha(-68.6, 24.6, 1.5, 1, 0.3, '#54405f', 0.008, 0.14); mancha(-62.6, 25.6, 1.9, 1.2, 0.6, '#5a3038', 0.008, 0.15); mancha(-59.8, 30.4, 1.5, 1, 0.2, '#5a3038', 0.008, 0.15);
  mancha(-71, 30, 1.95, 1.95, 0, '#bfa457', 0.012); mancha(-65.9, 30.8, 0.95, 0.95, 0, '#bfa457', 0.012);
  const T = (l: V3[], r: number, c: string) => m.con(MAT.metal, () => tubo(m, l, r, c, 6));
  const en = (x: number, z: number, y: number): V3 => [x, S(x, z) + y, z];
  const cruz = (x: number, z: number, r: number) => segs.push([x - r, z, x + r, z], [x, z - r, x, z + r]);
  // Columpio de dos plazas: caballetes grises con cabeza amarilla.
  { const u: P2 = [0.85, -0.527], o: P2 = [-71, 30], A = 1.45, y = 2.25, p = (s: number, t: number): P2 => [o[0] + u[0] * s - u[1] * t, o[1] + u[1] * s + u[0] * t], g = S(...o);
    for (const s of [-A, A]) { const c = p(s, 0); for (const t of [-0.75, 0.75]) { const q = p(s * 1.12, t); T([en(q[0], q[1], -0.2), [c[0], g + y, c[1]]], 0.045, GRIS); cruz(q[0], q[1], 0.08); } m.con(MAT.plastico, () => tubo(m, [[c[0] - u[0] * 0.13, g + y, c[1] - u[1] * 0.13], [c[0] + u[0] * 0.13, g + y, c[1] + u[1] * 0.13]], 0.15, AMARILLO, 8)); }
    const a = p(-A, 0), b = p(A, 0); T([[a[0], g + y, a[1]], [b[0], g + y, b[1]]], 0.05, GRIS);
    for (const s of [-0.7, 0.7]) { for (const e of [-0.2, 0.2]) { const q = p(s + e, 0); T([[q[0], g + y, q[1]], [q[0], g + 0.5, q[1]]], 0.008, '#6c7175'); } const q = [p(s - 0.23, -0.09), p(s + 0.23, -0.09), p(s + 0.23, 0.09), p(s - 0.23, 0.09)]; m.con(MAT.plastico, () => { m.quad(...(q.map(([x, z]): V3 => [x, g + 0.52, z]) as [V3, V3, V3, V3]), '#26272a', ARRIBA); q.forEach((v, k) => { const n = q[(k + 1) % 4]; m.quad([v[0], g + 0.47, v[1]], [n[0], g + 0.47, n[1]], [n[0], g + 0.52, n[1]], [v[0], g + 0.52, v[1]], '#26272a', [n[1] - v[1], 0, v[0] - n[0]]); }); }); } }
  // Tobogán pequeño: escalerilla, techo amarillo y rampa roja con bordes.
  { const o: P2 = [-64, 27.6], u: P2 = [-0.75, 0.66], g = S(...o), p = (s: number, t: number, y: number): V3 => [o[0] + u[0] * s - u[1] * t, g + y, o[1] + u[1] * s + u[0] * t], n: V3 = [u[0] * 0.5, 0.86, u[1] * 0.5];
    for (const s of [-0.6, 0]) for (const t of [-0.32, 0.32]) T([p(s, t, -0.2), p(s, t, 1.95)], 0.035, GRIS);
    m.con(MAT.plastico, () => { m.quad(p(-0.62, -0.34, 1.1), p(0.02, -0.34, 1.1), p(0.02, 0.34, 1.1), p(-0.62, 0.34, 1.1), '#3c4046', ARRIBA);
      m.quad(p(0, -0.25, 1.12), p(1.9, -0.25, 0.25), p(1.9, 0.25, 0.25), p(0, 0.25, 1.12), ROJO, n); m.quad(p(0, 0.25, 1.08), p(1.9, 0.25, 0.21), p(1.9, -0.25, 0.21), p(0, -0.25, 1.08), '#8d2622', [-n[0], -n[1], -n[2]]); m.quad(p(1.9, -0.25, 0.25), p(2.35, -0.25, 0.2), p(2.35, 0.25, 0.2), p(1.9, 0.25, 0.25), ROJO, ARRIBA);
      for (const t of [-0.27, 0.27]) for (const w of [-1, 1]) m.quad(p(0, t, 1.05), p(2.3, t, 0.15), p(2.3, t, 0.34), p(0, t, 1.32), ROJO, [-u[1] * w, 0, u[0] * w]);
      for (const w of [-1, 1]) { m.quad(p(-0.7, 0.42 * w, 1.9), p(0.1, 0.42 * w, 1.9), p(0.1, 0, 2.25), p(-0.7, 0, 2.25), AMARILLO, [-u[1] * w, 0.8, u[0] * w]); m.quad(p(0.1, 0.42 * w, 1.89), p(-0.7, 0.42 * w, 1.89), p(-0.7, 0, 2.24), p(0.1, 0, 2.24), '#a98828', [u[1] * w, -0.8, -u[0] * w]); } });
    for (let k = 1; k < 5; k++) T([p(-0.62, -0.3, k * 0.24), p(-0.62, 0.3, k * 0.24)], 0.018, GRIS); T([p(2.1, -0.2, -0.1), p(2.1, -0.2, 0.2)], 0.03, GRIS); T([p(2.1, 0.2, -0.1), p(2.1, 0.2, 0.2)], 0.03, GRIS);
    const a = p(-0.6, 0, 0), b = p(2.3, 0, 0); segs.push([a[0], a[2], b[0], b[2]]); }
  // Balancines de muelle: morado, rosa y rojo.
  for (const [x, z, c, a] of [[-68.7, 24.3, MORADO, 0.4], [-65.9, 23.5, '#a5718c', 1.3], [-65.9, 30.8, ROJO, 2.2]] as [number, number, string, number][]) {
    const g = S(x, z), u: P2 = [Math.cos(a), Math.sin(a)], p = (s: number, t: number, y: number): V3 => [x + u[0] * s - u[1] * t, g + y, z + u[1] * s + u[0] * t];
    T(Array.from({ length: 25 }, (_, k): V3 => [x + Math.cos(k * 1.05) * 0.075, g + 0.02 + k * 0.014, z + Math.sin(k * 1.05) * 0.075]), 0.014, '#33363a');
    m.con(MAT.plastico, () => { for (const t of [-0.05, 0.05]) { const q: P2[] = [[-0.42, 0.42], [0.3, 0.36], [0.44, 0.5], [0.4, 0.86], [0.24, 0.9], [0.14, 0.62], [-0.2, 0.6], [-0.38, 0.72]]; for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) for (const w of [1]) m.tri(p(q[i][0], t, q[i][1]), p(q[j][0], t, q[j][1]), p(q[k][0], t, q[k][1]), c, [-u[1] * Math.sign(t) * w, 0, u[0] * Math.sign(t) * w]); if (t > 0) q.forEach((v, k) => { const e = q[(k + 1) % q.length]; m.quad(p(v[0], -0.05, v[1]), p(e[0], -0.05, e[1]), p(e[0], 0.05, e[1]), p(v[0], 0.05, v[1]), c, [u[0] * (e[1] - v[1]), -(e[0] - v[0]), u[1] * (e[1] - v[1])]); }); } });
    T([p(0.26, -0.2, 0.74), p(0.26, 0.2, 0.74)], 0.016, '#33363a'); cruz(x, z, 0.3);
  }
  // Sube y baja.
  { const o: P2 = [-61.6, 31.2], u: P2 = [0.9, -0.436], g = S(...o), p = (s: number, y: number): V3 => [o[0] + u[0] * s, g + y, o[1] + u[1] * s]; T([p(0, -0.1), p(0, 0.45)], 0.07, GRIS); T([p(-1.35, 0.25), p(0, 0.48), p(1.35, 0.71)], 0.05, MORADO); for (const s of [-1.2, 1.2]) { const y = 0.48 + s * 0.17, q = p(s * 0.82, y + 0.28), v: P2 = [-u[1], u[0]]; T([p(s * 0.82, y), q], 0.018, GRIS); T([[q[0] - v[0] * 0.18, q[1], q[2] - v[1] * 0.18], [q[0] + v[0] * 0.18, q[1], q[2] + v[1] * 0.18]], 0.016, GRIS); } const a = p(-1.35, 0), b = p(1.35, 0); segs.push([a[0], a[2], b[0], b[2]]); }
  // Mesas de merienda y bancos al este, sobre la hierba.
  const tabla = (x: number, z: number, u: P2, l: number, w: number, y: number, t: number) => { const g = suelo(x, z), p = (s: number, f: number, h: number): V3 => [x + u[0] * s - u[1] * f, g + h, z + u[1] * s + u[0] * f], c = '#8a6a48', a = l / 2, b = w / 2; m.con(MAT.madera, () => { m.quad(p(-a, -b, y), p(a, -b, y), p(a, b, y), p(-a, b, y), c, ARRIBA); m.quad(p(-a, b, y - t), p(a, b, y - t), p(a, -b, y - t), p(-a, -b, y - t), '#5d4730', [0, -1, 0]); for (const w2 of [-1, 1]) { m.quad(p(-a, b * w2, y - t), p(a, b * w2, y - t), p(a, b * w2, y), p(-a, b * w2, y), c, [-u[1] * w2, 0, u[0] * w2]); m.quad(p(a * w2, -b, y - t), p(a * w2, b, y - t), p(a * w2, b, y), p(a * w2, -b, y), c, [u[0] * w2, 0, u[1] * w2]); } }); return p; };
  for (const [x, z] of [[-58.4, 26.6], [-55.6, 31.7]] as P2[]) { const u: P2 = [0.55, 0.835], p = tabla(x, z, u, 1.8, 0.75, 0.75, 0.05); for (const f of [-0.72, 0.72]) tabla(x - u[1] * f, z + u[0] * f, u, 1.8, 0.27, 0.45, 0.045); for (const s of [-0.6, 0.6]) { m.con(MAT.madera, () => { tubo(m, [p(s, -0.72, -0.1), p(s, 0.25, 0.72)], 0.04, '#6f5438', 4); tubo(m, [p(s, 0.72, -0.1), p(s, -0.25, 0.72)], 0.04, '#6f5438', 4); tubo(m, [p(s, -0.75, 0.4), p(s, 0.75, 0.4)], 0.035, '#6f5438', 4); }); } const a = p(-0.9, 0, 0), b = p(0.9, 0, 0), e = p(0, -0.8, 0), f = p(0, 0.8, 0); segs.push([a[0], a[2], b[0], b[2]], [e[0], e[2], f[0], f[2]]); }
  for (const [x, z] of [[-61.8, 21.4], [-58.9, 23.6]] as P2[]) { const u: P2 = [0.72, 0.69], p = tabla(x, z, u, 1.6, 0.4, 0.44, 0.05); for (const s of [-0.6, 0.6]) T([p(s, 0, -0.1), p(s, 0, 0.4)], 0.04, '#3d4246'); const a = p(-0.8, 0, 0), b = p(0.8, 0, 0); segs.push([a[0], a[2], b[0], b[2]]); }
}
