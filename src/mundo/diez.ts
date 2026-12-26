/** Repaso de calle Real, plaza y calle Mayor (25 de diciembre): huerto del 35, callejón del reguero, aleros de teja, bajantes, poyo y aceras estrechas.
 *  Leído en Street View (marzo de 2025) y en las fotos de fachada del Catastro (2015). Medidas estimadas sobre las fotos. */
import { azar } from '../datos';
import { bajante, teja } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { tubo } from './mon/taller';
import { Pared } from './pared';
import type { Suelo } from './piezas';

type P2 = [number, number];
type Obra = { g: (s: number) => number; ale: number; techo?: (s: number) => number };
const ARRIBA: V3 = [0, 1, 0];
const es = (P: Pared, a: P2, b: P2) => { const f = P.en(P.L, 0, 0), q = (x: number, z: number, c: P2) => Math.hypot(x - c[0], z - c[1]) < 0.3; return (q(P.x, P.z, a) && q(f[0], f[2], b)) || (q(P.x, P.z, b) && q(f[0], f[2], a)); };

// ---------------- Aleros de dos hileras de teja ----------------
/** Dos hileras de boca de teja que salen de la pared bajo el tejado. `alto` da la cota del tejado en cada punto: en un piñón sigue la pendiente. */
export function aleroTeja(m: Malla, P: Pared, alto: (s: number) => number, sale = 0.13, sem = 0) {
  const n = Math.max(1, Math.round(P.L / 0.23)), w = P.L / n;
  for (let j = 0; j < 2; j++) {
    const b = 0.36 - j * 0.15, d = sale * (j + 1);
    m.con(MAT.barro, () => { for (let k = 0; k < n; k++) { const s = (k + 0.5) * w, y = alto(s) - b, r = azar(k * 3.1 + j * 7 + sem); teja(m, P.en(s, y, d + 0.02 * r), P.en(s, y, -0.02), w * 0.44, matiz(['#a5714f', '#97664a', '#b08261', '#8b6350'][Math.floor(r * 4)], r, 0.1), 4); } });
    // Mortero que asienta la hilera de encima.
    m.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { const a = k * w, c = a + w, y0 = alto(a) - b, y1 = alto(c) - b, h = w * 0.36, e = (s: number, y: number, v: number) => P.en(s, y, v), t = '#a89a84';
      m.quad(e(a, y0 + h, d - 0.03), e(c, y1 + h, d - 0.03), e(c, y1 + 0.15, d - 0.03), e(a, y0 + 0.15, d - 0.03), t, [P.nx, 0, P.nz]); m.quad(e(a, y0 + h, 0), e(c, y1 + h, 0), e(c, y1 + h, d - 0.03), e(a, y0 + h, d - 0.03), t, [0, -1, 0]); } });
  }
}
/** En el piñón no hay alero que lo ponga: se cuelga aquí de la línea del tejado. */
const pinon = (d: Malla, P: Pared, o: Obra) => { if (o.techo && Math.abs(o.techo(P.L / 2) - o.techo(0.05)) > 0.25) aleroTeja(d, P, o.techo, 0.08, P.x); };
const BLANCO = '#dcdedd', ZINC = '#b9bdbe';

// ---------------- Casas ----------------
function real8(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (es(P, [27, 8.4], [21.6, 0.1])) pinon(d, P, o);
  // Bajante blanca del callejón, pegada a la cadena de la esquina.
  if (es(P, [21.6, 0.1], [10.1, 7.6])) { const s = Math.hypot(P.x - 21.6, P.z - 0.1) < 0.3 ? 0.62 : P.L - 0.62; bajante(d, P, s, o.g(s) + 0.05, o.ale - 0.3, BLANCO); }
}
function real6(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (es(P, [6.6, 2.1], [19.4, -3.6])) {
    pinon(d, P, o);
    // Poyo de piedra entre la puerta y la ventana baja: losa sobre dos apoyos.
    const c = (u0: number, u1: number, y0: number, y1: number, v: number, t: string) => { const g = Math.min(o.g(P.L - u0), o.g(P.L - u1)); m.con(MAT.piedra, () => P.caja(m, P.L - u1, P.L - u0, g + y0 + (y0 ? 0.17 : 0), g + y1 + 0.17, 0, v, t)); };
    c(4.35, 5.75, 0, 0.4, 0.42, '#94876f'); c(4.25, 5.85, 0.4, 0.54, 0.5, '#aa9f8a');
  }
  if (es(P, [19.4, -3.6], [15.2, -10.1])) { const s = Math.hypot(P.x - 19.4, P.z + 3.6) < 0.3 ? 0.14 : P.L - 0.14; bajante(d, P, s, o.g(s) + 0.05, o.ale - 0.3, ZINC); }
}
function real22(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [42.5, 35.2], [37.8, 29.1])) return;
  for (const s of [0.42, P.L - 0.12]) bajante(d, P, s, o.g(s) + 0.05, o.ale - 0.3, BLANCO);
  // Zócalo de cemento claro, que sigue la cuesta.
  m.con(MAT.enfoscado, () => { const n = 6; for (let k = 0; k < n; k++) { const a = (P.L * k) / n, b = (P.L * (k + 1)) / n, y = (s: number) => o.g(s) + 0.56; m.quad(P.en(a, y(a) - 0.7, 0.02), P.en(b, y(b) - 0.7, 0.02), P.en(b, y(b), 0.02), P.en(a, y(a), 0.02), '#c9c7be', [P.nx, 0, P.nz]); m.quad(P.en(a, y(a), 0), P.en(b, y(b), 0), P.en(b, y(b), 0.02), P.en(a, y(a), 0.02), '#c9c7be', ARRIBA); } });
}
function real20(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (!es(P, [35.2, 28], [42.4, 23.5])) return;
  const s = Math.hypot(P.x - 42.4, P.z - 23.5) < 0.3 ? 0.12 : P.L - 0.12; bajante(d, P, s, o.g(s) + 0.05, o.ale - 0.35, BLANCO);
}
export const DIEZ: Record<string, (m: Malla, d: Malla, P: Pared, o: Obra) => void> = { '3329801VM9632N_part1': real8, '3329902VM9632N_part1': real6, '3328501VM9632N_part1': real22, '3329804VM9632N_part1': real20 };

// ---------------- Huerto de calle Real, 35 ----------------
/** Tramos del cierre: línea y alto del muro de paneles. El brezo va por dentro de la malla. */
const HUERTO: { l: P2[]; alto: number }[] = [
  { l: [[53, 40.9], [50.2, 36.5], [47.4, 32.3]], alto: 1.7 }, { l: [[47.4, 32.3], [53.07, 27.35]], alto: 1.85 }, { l: [[54.99, 25.76], [55.7, 25.2], [61.8, 30.1], [67.4, 35.4]], alto: 1.7 },
];
export function huerto35(m: Malla, suelo: Suelo) {
  const C: P2 = [57, 33], H = 1.35, G = 0.25, BREZO = ['#70665b', '#7a7064', '#675d53', '#81776b', '#736a5f', '#5f564d'];
  HUERTO.forEach(({ l, alto }, t) => { for (let k = 0; k + 1 < l.length; k++) {
    const [a, b] = [l[k], l[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = new Pared(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L), sem = t * 31 + k * 17;
    if (P.nx * (C[0] - a[0]) + P.nz * (C[1] - a[1]) > 0) { P.nx = -P.nx; P.nz = -P.nz; } // la normal mira a la calle
    const ya = suelo(...a) + alto, yb = suelo(...b) + alto, y = (s: number) => ya + ((yb - ya) * s) / L, N: V3 = [P.nx, 0, P.nz], D: V3 = [-P.nx, 0, -P.nz];
    // Juntas de los paneles y chorretones negros que bajan del borde.
    m.con(MAT.hormigon, () => {
      const n = Math.max(1, Math.round(L / 2.4));
      for (const [v, nn] of [[G + 0.004, N], [-G - 0.004, D]] as [number, V3][]) {
        for (let i = 1; i < n; i++) { const s = (L * i) / n; m.quad(P.en(s - 0.014, y(s) - alto - 0.3, v), P.en(s + 0.014, y(s) - alto - 0.3, v), P.en(s + 0.014, y(s), v), P.en(s - 0.014, y(s), v), '#6a6963', nn); }
        // Cada chorretón son tres capas, de la más ancha y clara a la más estrecha y oscura, con el grano del propio muro.
        m.marco = { ox: a[0], oz: a[1], ux: P.ux, uz: P.uz, tipo: 3, L };
        for (let i = 0, s = 0; s < L - 0.1; i++) { const r = azar(sem + i * 5.3 + v), q = azar(sem + i * 2.9 + v * 3), w = Math.min(L - s, 0.12 + 0.4 * r), h = 0.18 + 0.95 * q * q;
          for (const [e, f, c] of [[1, 1, '#83817b'], [0.66, 0.8, '#7a7872'], [0.34, 0.6, '#706e68']] as [number, number, string][]) { const x = s + w / 2, u = (w / 2) * e, v1 = v + Math.sign(v) * (0.002 + 0.003 * (1 - e)), p = (g: number, y0: number) => P.en(Math.max(0, Math.min(L, x + g)), y(x) - y0, v1); m.quad(p(-u, 0.02), p(u, 0.02), p(u * 0.75, h * f * 0.55), p(-u * 0.75, h * f * 0.55), c, nn); m.quad(p(-u * 0.75, h * f * 0.55), p(u * 0.75, h * f * 0.55), p(u * 0.2, h * f), p(-u * 0.2, h * f), c, nn); }
          s += w * 0.8 + 0.15 * azar(sem + i * 7.7); }
        m.marco = null;
        m.quad(P.en(0, ya - 0.025, v * 1.02), P.en(L, yb - 0.025, v * 1.02), P.en(L, yb + 0.004, v * 1.02), P.en(0, ya + 0.004, v * 1.02), '#75736d', nn);
      }
      m.quad(P.en(0, ya + 0.004, G * 1.02), P.en(L, yb + 0.004, G * 1.02), P.en(L, yb + 0.004, -G * 1.02), P.en(0, ya + 0.004, -G * 1.02), '#85837b', ARRIBA);
    });
    // Brezo: fondo oscuro cerrado y ramas finas y desiguales por las dos caras.
    m.con(MAT.liso, () => {
      for (const [v, nn] of [[-0.05, N], [-0.09, D]] as [number, V3][]) {
        const g = Math.sign(nn[0] * P.nx + nn[2] * P.nz);
        m.quad(P.en(0, ya, v), P.en(L, yb, v), P.en(L, yb + H * 0.955, v), P.en(0, ya + H * 0.955, v), '#5d544b', nn);
        const n = Math.round(L / 0.02); for (let i = 0; i < n; i++) { const r = azar(sem + i * 1.7 + v), q = azar(sem + i * 3.3 + v), s = (L * i) / n, w = 0.012 + 0.014 * r, z = 0.09 * (q - 0.5), h = H * (0.965 + 0.05 * r * r), vv = v + g * (0.006 + 0.014 * q), c = BREZO[Math.floor(q * BREZO.length)];
          m.quad(P.en(s, y(s), vv), P.en(Math.min(L, s + w), y(s), vv), P.en(Math.min(L, Math.max(0, s + w + z)), y(s) + h, vv), P.en(Math.min(L, Math.max(0, s + z)), y(s) + h, vv), c, nn); }
      }
    });
    // Postes redondos galvanizados, alambres y malla de rombo por fuera.
    m.con(MAT.metal, () => {
      const n = Math.max(1, Math.round(L / 2.5));
      for (let i = k ? 1 : 0; i <= n; i++) { const s = (L * i) / n; tubo(m, [P.en(s, y(s) - 0.15, 0.02), P.en(s, y(s) + H + 0.08, 0.02)], 0.028, '#a3a9ac', 8); }
      for (const h of [0.06, H / 2, H]) tubo(m, [P.en(0, ya + h, 0.045), P.en(L, yb + h, 0.045)], 0.005, '#9aa1a4', 3);
      const e = 0.3, w = 0.004; for (let s = -H; s < L; s += e) for (const g of [1, -1]) { const s0 = g > 0 ? s : s + H, s1 = g > 0 ? s + H : s, f = (q: number) => (q - s0) / (s1 - s0), a0 = Math.max(0, Math.min(s0, s1)), b0 = Math.min(L, Math.max(s0, s1)); if (b0 - a0 < 0.05) continue; const u = (q: number, o: number) => P.en(q, y(q) + H * f(q) + o, 0.04); m.quad(u(a0, -w), u(b0, -w), u(b0, w), u(a0, w), '#8e9598', N); }
    });
  } });
}

// ---------------- Suelos ----------------
type Firme = (r: P2[], sobre: number, mat: number, c: string, C?: number, remate?: boolean) => void;
type Acera = (borde: P2[], muro: P2[], c?: string, mat?: number, cb?: string) => void;
type Cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso?: number, v?: number) => void;
/** Línea paralela a `l`, desplazada a la izquierda (positivo) o a la derecha. */
const aparta = (l: P2[], w: number): P2[] => l.map((p, k) => { const n = (a: P2, b: P2): P2 => { const q = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / q, -(b[0] - a[0]) / q]; }, u = n(l[Math.max(0, k - 1)], l[Math.max(1, k)]), v = n(l[Math.min(l.length - 2, k)], l[Math.min(l.length - 1, k + 1)]), q = Math.hypot(u[0] + v[0], u[1] + v[1]), x = (u[0] + v[0]) / q, z = (u[1] + v[1]) / q, e = w / Math.max(0.5, x * u[0] + z * u[1]); return [p[0] + x * e, p[1] + z * e]; });
const GRIS = '#7d7b75', BORDILLO = '#7f7d76';
export function suelosDiez({ firme, acera, cinta }: { firme: Firme; acera: Acera; cinta: Cinta }) {
  // Huerto del 35: el asfalto llega al pie del muro.
  firme([[45.6, 27.1], [52, 21.2], [55.2, 24.9], [53.2, 27.2], [47.3, 32.3]], 0.16, MAT.asfalto, '#6f6d6a', 1.2, false);
  // Callejón: hormigón gris oscuro y reguero de adoquín por el centro.
  firme([[6.7, 2.1], [19.3, -3.5], [21.5, 0.1], [10.2, 7.6], [8.2, 5.4], [7.3, 3.6]], 0.168, MAT.hormigon, '#77756f', 1.2, false);
  cinta([[8.6, 4.2], [11.4, 3.5], [15.2, 1.4], [20.3, -1.7]], 0.42, 0.185, MAT.adoquin, '#66645f', 0.6, 0.02);
  // Aceras estrechas de calle Real, vistas en las fotos.
  const pie = (muro: P2[], w: number, c = GRIS) => acera(aparta(muro, w - 0.17), muro, c, MAT.hormigon, BORDILLO);
  pie([[21.6, 0.1], [27, 8.4]], 0.6); pie([[33, 9.3], [37.9, 16.8], [42.4, 23.5]], 0.5); pie([[37.8, 29.1], [42.5, 35.2]], 0.5);
  // Calle Mayor, entre los huertos y las casas 20 a 24. La calzada se corre 0,4 m al este para que las aceras no le quiten ancho.
  firme(MAYOR.calzada, 0.142, MAT.asfalto, '#737270', 1.2, false);
  pie(MAYOR.oeste, 0.42); pie(MAYOR.casas, 0.5); acera(MAYOR.bordeEste, MAYOR.este, GRIS, MAT.hormigon, BORDILLO);
}
/** Pie interior de cada cierre (ya descontado el medio grueso del muro) y borde de la acera del este. */
export const MAYOR = { este: [[50.48, 89.17], [51.8, 90.66], [53.14, 92.54], [54.48, 94.44], [55.82, 96.34], [57.16, 98.24], [58.5, 100.15], [59.36, 101.21], [60.21, 102.26]] as P2[], bordeEste: [[50.47, 89.18], [51.7, 90.74], [52.97, 92.66], [54.31, 94.56], [55.65, 96.46], [56.99, 98.36], [58.33, 100.28], [59.2, 101.34], [60.05, 102.39]] as P2[], oeste: [[43.6, 88.45], [46.2, 91.85], [48.7, 95.35], [50.81, 98.06], [52.17, 100.63]] as P2[], casas: [[52.7, 102.1], [55.7, 107], [58.2, 111.2], [62.7, 118.4]] as P2[], calzada: [[50.48, 89.17], [51.8, 90.66], [53.14, 92.54], [54.48, 94.44], [55.82, 96.34], [57.16, 98.24], [58.5, 100.15], [59.36, 101.21], [60.21, 102.26], [59.4, 103.2], [57.6, 105], [54.9, 101], [46, 87.7]] as P2[] };
