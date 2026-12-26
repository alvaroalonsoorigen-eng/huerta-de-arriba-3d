/** Sebastianas 26 y 32 según Street View (marzo de 2025): alero de teja en escalera y sillares de la esquina del 26; franja sin encalar y celosía del costado del 32.
 *  Una sola cámara: los anchos llevan un margen de unos 40 cm y las alturas, de unos 20 cm. */
import { azar } from '../datos';
import { bajante, caja_ } from './carpinteria';
import { tubo, voluta } from './mon/taller';
import { type Malla, MAT, matiz } from './malla';
import type { Pared } from './pared';
import { blason, type ObraCasa } from './sebastianas';

type P2 = [number, number];
type V = [number, number, number];
type Cuatro = [V, V, V, V];
const cerca = (P: Pared, s: number, q: P2) => { const e = P.en(s, 0, 0); return Math.hypot(e[0] - q[0], e[2] - q[1]) < 0.3; };
const es = (P: Pared, a: P2, b: P2) => (cerca(P, 0, a) && cerca(P, P.L, b)) || (cerca(P, 0, b) && cerca(P, P.L, a));

/** Cable colgado entre dos puntos del mundo. */
export function comba(d: Malla, A: V, B: V, f: number, r: number, c = '#1c1b1a') { const N = 14; tubo(d, Array.from({ length: N + 1 }, (_, i): V => { const t = i / N; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - f * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t]; }), r, c, 5); }

export function aleroTeja(m: Malla, d: Malla, P: Pared, o: ObraCasa, sale0: number, sale1: number) {
  // Alero: tres filas de tejas boca abajo, cada una más salida que la de debajo.
  const R = 0.1, PASO = 0.215, K = 5;
  for (let f = 0; f < 3; f++) { const v = 0.12 * (f + 1), y = o.ale - 0.2 - (2 - f) * 0.115;
    m.con(MAT.enfoscado, () => P.caja(m, -sale0 * v, P.L + sale1 * v, y - 0.012, y + 0.02, 0, v - 0.01, '#6f5f50', true));
    d.con(MAT.barro, () => { for (let s = 0.02 - sale0 * v + (f % 2) * PASO / 2, i = 0; s + 2 * R < P.L + sale1 * v; s += PASO, i++) { const c = matiz(['#7a5a48', '#8a6852', '#694c3e', '#96755e'][Math.floor(azar(i * 3.7 + f * 11) * 4)], azar(i + f * 7), 0.1).getStyle(), q = s + R;
      for (let k = 0; k < K; k++) { const a = (Math.PI * k) / K, b = (Math.PI * (k + 1)) / K, x0 = q - Math.cos(a) * R, x1 = q - Math.cos(b) * R, y0 = y - Math.sin(a) * R, y1 = y - Math.sin(b) * R, w = (a + b) / 2;
        d.quad(P.en(x0, y0, v - 0.14), P.en(x1, y1, v - 0.14), P.en(x1, y1, v), P.en(x0, y0, v), c, [-P.ux * Math.cos(w), -Math.sin(w), -P.uz * Math.cos(w)]);
        d.tri(P.en(q, y, v), P.en(x0, y0, v), P.en(x1, y1, v), '#46342a', [P.nx, 0, P.nz]); } } }); }
}

export function casa26(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  const E: P2 = [-54.4, -33.5], real = es(P, [-57.9, -26.4], E), calle = es(P, E, [-63.3, -37.8]); if (!real && !calle) return;
  aleroTeja(m, d, P, o, cerca(P, 0, E) ? 1 : 0, cerca(P, P.L, E) ? 1 : 0);
  // Sillares gastados de la esquina, solo en la parte baja: arriba los tapa la cal.
  const alFin = cerca(P, P.L, E), S = (u: number) => (alFin ? P.L - u : u), g = o.g(S(0.3));
  m.con(MAT.piedra, () => { for (let k = 0, y = g - 0.2; y < g + 2.1; k++) { const h = 0.3 + 0.12 * azar(k * 3.3), w = ((k + (real ? 1 : 0)) % 2 ? 0.34 : 0.56) + 0.12 * azar(k * 7.7); P.caja(m, Math.min(S(0), S(w)), Math.max(S(0), S(w)), y + 0.008, y + h - 0.008, 0, 0.008, matiz(['#b8a582', '#ab9774', '#c0ae8d', '#a4906d'][k % 4], azar(k * 5.1), 0.08).getStyle()); y += h; } });
  const U = (u: number, y: number, v: number) => P.en(S(u), y, v), CAB = '#1c1b1a';
  const caja = (M: Malla, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, c: string) => P.caja(M, Math.min(S(u0), S(u1)), Math.max(S(u0), S(u1)), y0, y1, v0, v1, c);
  const hilo = (l: [number, number, number][], r = 0.012, c = CAB) => tubo(d, l.map(([u, y, v]) => U(u, y, v)), r, c, 5);
  // Mazo de cables bajo el alero, con sus combas, en las dos calles.
  d.con(MAT.plastico, () => { for (let k = 0; k < 3; k++) hilo(Array.from({ length: 15 }, (_, i): [number, number, number] => [0.03 + ((P.L - 0.06) * i) / 14, o.ale - 0.56 - k * 0.04 - 0.03 * Math.abs(Math.sin(i * 1.7 + k)), 0.03 + 0.012 * (k % 2)])); });
  if (real) {
    // Escudo de piedra entre el balcón y el ventanuco, y tendedero de cuerdas verdes.
    const b = (o.cortes ?? []).filter((q) => q.y0 > o.g(q.a) + 1.6).sort((p, q) => (q.y1 - q.y0) - (p.y1 - p.y0))[0];
    if (b) blason(m, d, (u, h, v) => P.en(P.L - u, h, v), P, P.L - (b.a + b.b) / 2, b.y1 + 0.06, 0, 1.25);
    d.con(MAT.plastico, () => { for (const k of [0, 1]) hilo([[1.12, o.g(S(1.1)) + 3.84 - k * 0.1, 0.19], [3.2, o.g(S(3)) + 3.62 - k * 0.1, 0.17], [5.6, o.g(S(5.6)) + 3.5 - k * 0.1, 0.14]], 0.004, '#4f9a7c'); });
    // Forja de las rejas bajas: dos volutas enfrentadas en forma de corazón, arriba y abajo, y eses en el barrote de la derecha de la grande.
    for (const q of (o.cortes ?? []).filter((q) => q.y0 < o.g(q.a) + 1.6)) { const u0 = Math.min(P.L - q.a, P.L - q.b), u1 = Math.max(P.L - q.a, P.L - q.b), c = (u0 + u1) / 2, h = q.y1 - q.y0, my = (q.y0 + q.y1) / 2, k = Math.min(1, h / 1.3), z = 0.105, N = '#1b1b1a';
      const pieza = (l: P2[], r = 0.007) => tubo(d, l.map(([u, y]) => P.en(P.L - u, y, z)), r, N, 4), riz = (u: number, y: number, r: number, a: number, w: number) => pieza(voluta(u, y, r, 0.012, a, w, 12));
      d.con(MAT.metal, () => { for (const s of [-1, 1]) { pieza([[c, my - 0.36 * k], [c + s * 0.05 * k, my - 0.2 * k], [c + s * 0.11 * k, my + 0.02 * k], [c + s * 0.125 * k, my + 0.16 * k], [c + s * 0.09 * k, my + 0.24 * k]]); riz(c + s * 0.065 * k, my + 0.2 * k, 0.055 * k, s > 0 ? 0.6 : 2.54, s * 1.2); riz(c + s * 0.045 * k, my - 0.3 * k, 0.04 * k, s > 0 ? 3.14 : 0, s * -1.1); }
        if (u1 - u0 > 0.95) for (const s of [-1, 1]) { const u = u1 - 0.1, y = my + s * h * 0.3; pieza([[u + 0.05, y + 0.1], [u - 0.01, y + 0.04], [u + 0.01, y - 0.04], [u - 0.05, y - 0.1]]); riz(u + 0.025, y + 0.1, 0.028, 0, 1.1); riz(u - 0.025, y - 0.1, 0.028, 3.14, 1.1); } }); }
    d.con(MAT.metal, () => hilo([[5.6, o.g(S(5.6)) + 3.42, 0], [5.6, o.g(S(5.6)) + 3.42, 0.16]], 0.013, '#3a3836'));
    // Bajantes pardas: junto a la esquina y en el linde con el 28.
    for (const u of [0.42, P.L - 0.12]) bajante(m, P, S(u), o.g(S(u)) + 0.05, o.ale - 0.4, '#4a3a30');
    // Caja blanca de telecomunicaciones pegada a la esquina, con sus latiguillos, y palomilla de hierro.
    const h = o.g(S(0.25)); d.con(MAT.plastico, () => { caja(d, 0.1, 0.31, h + 3.55, h + 4.15, 0.05, 0.2, '#d9dad6'); caja(d, 0.15, 0.27, h + 3.32, h + 3.52, 0.02, 0.12, '#3b3a38');
      for (const k of [0, 1, 2]) hilo([[0.16 + k * 0.045, h + 3.55, 0.12], [0.14 + k * 0.05, h + 3.4, 0.15], [0.2, h + 3.24 - k * 0.03, 0.08], [0.22, h + 3.34, 0.05]], 0.007); });
    d.con(MAT.metal, () => { hilo([[1.93, h + 4.0, 0], [1.93, h + 4.0, 0.16], [1.1, h + 3.86, 0.2]], 0.013, '#3a3836'); hilo([[1.1, h + 3.86, 0.2], [1.1, h + 3.72, 0.2]], 0.01, '#3a3836'); });
  } else {
    // Acometida: baja del alero a la caja blanca, dobla con una lazada y sigue por la fachada tras el empalme gordo.
    const h = o.g(S(0.8)); d.con(MAT.plastico, () => {
      for (const k of [0, 1, 2]) hilo([[0.34 + k * 0.03, o.ale - 0.58, 0.03], [0.36 + k * 0.03, h + 4.2, 0.03], [0.4 + k * 0.03, h + 2.85 - k * 0.03, 0.035], [0.5 + k * 0.02, h + 2.68 - k * 0.03, 0.04], [1.24, h + 2.55 - k * 0.02, 0.04]], 0.014);
      caja(d, 0.5, 0.78, h + 3.04, h + 3.28, 0, 0.11, '#e3e2dc'); hilo([[0.64, h + 3.04, 0.05], [0.7, h + 2.86, 0.06], [0.62, h + 2.7, 0.05]], 0.008);
      hilo([[1.22, h + 2.55, 0.045], [1.3, h + 2.54, 0.05], [1.9, h + 2.5, 0.05], [1.98, h + 2.49, 0.045]], 0.04);
      hilo(Array.from({ length: 12 }, (_, i): [number, number, number] => [1.96 + ((P.L - 2.0) * i) / 11, h + 2.49 - 0.05 * Math.abs(Math.sin(i * 1.3)), 0.02]), 0.007); });
    // Farola de brazo junto al linde y bajante parda.
    const l = P.L - 1.35, y = o.ale - 0.62; d.con(MAT.metal, () => { caja(d, l - 0.06, l + 0.06, y - 0.16, y + 0.12, 0, 0.05, '#8f9498'); hilo([[l, y, 0.04], [l, y + 0.1, 0.4], [l, y + 0.42, 1.15]], 0.026, '#9a9ea1');
      const e = (a: number, b: number, c: number) => U(l + a, y + 0.42 + b, 1.12 + c); for (const [y0, y1, w, c] of [[0, 0.09, 0.13, '#b9bdbe'], [-0.05, 0, 0.1, '#efe9d2']] as [number, number, number, string][]) { const q = [[-w, 0], [w, 0], [w, 0.62], [-w, 0.62]]; const z = (t: number) => t * 0.3;
        d.quad(...(q.map(([a, c0]) => e(a, y1 + z(c0), c0)) as Cuatro), c, [0, 1, 0]);
        d.quad(...(q.map(([a, c0]) => e(a, y0 + z(c0), c0)) as Cuatro), c, [0, -1, 0]);
        q.forEach((a, k) => { const b = q[(k + 1) % 4], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2 - 0.31, sg = alFin ? -1 : 1; d.quad(e(a[0], y0 + z(a[1]), a[1]), e(b[0], y0 + z(b[1]), b[1]), e(b[0], y1 + z(b[1]), b[1]), e(a[0], y1 + z(a[1]), a[1]), c, [P.ux * mu * sg + P.nx * mv, 0, P.uz * mu * sg + P.nz * mv]); }); } });
    bajante(m, P, S(P.L - 0.3), o.g(S(P.L - 0.3)) + 0.05, o.ale - 0.4, '#4a3a30');
  }
}

/** El 32 va en tres tejados: el de la calle sube hasta un escalón a 4 m de la fachada (foto de calle y aérea de 2020), sigue uno más bajo y, detrás, el ala de teja. */
export function casa32(m: Malla, d: Malla, P: Pared, o: ObraCasa) {
  const A: P2 = [-48.9, -16], B: P2 = [-52.8, -19.4], M: P2 = [-55.7, -16.6], C: P2 = [-59.3, -13.1], n: [number, number, number] = [P.nx, 0, P.nz];
  if (es(P, A, B)) {
    // `u` va de izquierda (A) a derecha (B, la esquina del costado).
    const alFin = cerca(P, P.L, B), S = (u: number) => (alFin ? u : P.L - u), g = o.g(S(4.2));
    const caja = (M_: Malla, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, c: string) => P.caja(M_, Math.min(S(u0), S(u1)), Math.max(S(u0), S(u1)), y0, y1, v0, v1, c);
    const q = (o.cortes ?? []).find((h) => Math.abs((h.a + h.b) / 2 - S(4.2)) < 0.12 && h.y0 < g + 0.5);
    if (q) { // Puerta lisa parda con cerco blanco.
      const u0 = Math.min(alFin ? q.a : P.L - q.b, 9), u1 = alFin ? q.b : P.L - q.a; caja_(m, P, q, 0.1, '#f4f4f1', '#84786d', MAT.plastico, '#9b9488');
      d.con(MAT.plastico, () => { caja(d, u0, u1, q.y0, q.y1, -0.095, -0.06, '#84786d'); for (let k = 1; k < 6; k++) { const u = u0 + ((u1 - u0) * k) / 6; caja(d, u - 0.004, u + 0.004, q.y0 + 0.02, q.y1 - 0.02, -0.06, -0.057, '#786d63'); } });
      d.con(MAT.enfoscado, () => { caja(d, u0 - 0.1, u0, q.y0 - 0.02, q.y1 + 0.09, -0.02, 0.025, '#fbfbf8'); caja(d, u1, u1 + 0.1, q.y0 - 0.02, q.y1 + 0.09, -0.02, 0.025, '#fbfbf8'); caja(d, u0, u1, q.y1, q.y1 + 0.09, -0.02, 0.025, '#fbfbf8'); });
      d.con(MAT.metal, () => caja(d, u0 + 0.05, u0 + 0.08, q.y0 + 0.95, q.y0 + 1.08, -0.06, -0.02, '#4a4844'));
      // Buzón blanco a la derecha.
      d.con(MAT.plastico, () => { caja(d, u1 + 0.12, u1 + 0.36, g + 1.5, g + 1.84, 0, 0.11, '#e8e8e5'); caja(d, u1 + 0.15, u1 + 0.33, g + 1.74, g + 1.755, 0.11, 0.114, '#55534f'); });
    }
    // Chimenea de ladrillo con sombrerete oscuro, junto a la casa vecina y cerca del escalón.
    const u = 0.42, v = -3.55, y = o.ale + 1.35, w = 0.25; m.con(MAT.barro, () => caja(m, u - w, u + w, y - 0.5, y + 1.02, v - w, v + w, '#8a4a3a'));
    d.con(MAT.enfoscado, () => { for (let h = y - 0.4; h < y + 1; h += 0.075) for (const [a, b, c, e] of [[u - w, u + w, v + w, v + w + 0.003], [u - w - 0.003, u - w, v - w, v + w], [u + w, u + w + 0.003, v - w, v + w]]) caja(d, a, b, h, h + 0.01, c, e, '#b08e7e'); });
    m.con(MAT.metal, () => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) caja(m, u + a * 0.2 - 0.03, u + a * 0.2 + 0.03, y + 1.02, y + 1.2, v + b * 0.2 - 0.03, v + b * 0.2 + 0.03, '#2b2b2c'); caja(m, u - 0.31, u + 0.31, y + 1.2, y + 1.26, v - 0.31, v + 0.31, '#2b2b2c'); });
    return;
  }
  const ini = es(P, B, M) ? 0 : es(P, M, C) ? 4.03 : -1; if (ini < 0) return;
  const E = ini ? M : B, alFin = cerca(P, P.L, E), S = (u: number) => (alFin ? P.L - u : u), N = Math.round(P.L * 5), F = 7;
  // Franja baja sin encalar: revoco claro y sucio, más negro bajo el borde de la cal, sin piedra a la vista.
  const top = (s: number) => { const k = s * 4.4; return -0.24 + 0.02 * Math.sin(k * 0.45) + 0.018 * Math.sin(k * 1.9 + 1); }, G = [0.7, 0.82, 0.91, 0.97, 1, 0.98, 0.9];
  m.con(MAT.enfoscado, () => { for (let k = 0; k < N; k++) { const s0 = (P.L * k) / N, s1 = (P.L * (k + 1)) / N, a = S(s0), b = S(s1), pa = o.g(a) - 0.5, pb = o.g(b) - 0.5, ta = top(ini + s0), tb = top(ini + s1), L = [0, 0.05, 0.12, 0.22, 0.42, 0.62, 0.78, 1], ca = 0.93 + 0.12 * azar(Math.floor((ini + s0) * 2.3) * 5.7) ;
    for (let f = 0; f < F; f++) { const t = (x: number, r: number, w: number) => w + (r - w) * L[x]; const c = matiz('#dedacf', azar(k * 3.1 + f * 17 + ini), 0.06).multiplyScalar(Math.min(1.04, G[f] * ca)); m.quad(P.en(a, t(f + 1, pa, ta), 0.014), P.en(b, t(f + 1, pb, tb), 0.014), P.en(b, t(f, pb, tb), 0.014), P.en(a, t(f, pa, ta), 0.014), c, n); } } });
  d.con(MAT.enfoscado, () => { for (let k = 0; k < N; k++) { const s0 = (P.L * k) / N, s1 = (P.L * (k + 1)) / N, a = S(s0), b = S(s1); d.quad(P.en(a, top(ini + s0) - 0.02, 0.018), P.en(b, top(ini + s1) - 0.02, 0.018), P.en(b, top(ini + s1), 0.018), P.en(a, top(ini + s0), 0.018), '#69645b', n); } });
  // Celosía: ocho huecos abiertos al tresbolillo.
  for (const h of o.cortes ?? []) caja_(m, P, h, 0.1, '#807d78', '#1b1a19', MAT.liso);
  // Tubo blanco que recoge el agua del tejado de detrás y baja por la esquina.
  const gB = -2.67, tr = (l: [number, number][]) => m.con(MAT.plastico, () => tubo(m, l.map(([s, h]) => P.en(S(s - ini), gB + h, 0.085)), 0.05, '#e9eae7', 8));
  if (!ini) { tr([[0.12, 0.1], [0.12, 3.75], [0.17, 3.86], [0.3, 3.92], [3.6, 4.66], [P.L, 4.76]]); d.con(MAT.metal, () => { for (const s of [0.9, 2.1, 3.3]) P.caja(d, S(s) - 0.02, S(s) + 0.02, gB + 3.92 + (s - 0.3) * 0.224 - 0.07, gB + 3.92 + (s - 0.3) * 0.224 + 0.07, 0, 0.14, '#b9bab7'); }); }
  else tr([[ini, 4.76], [ini + 0.12, 4.82], [ini + 0.22, 5.02]]);
}
