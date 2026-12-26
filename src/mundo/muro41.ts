/** Carretera 41: muro del jardín a la carretera y cubierta curva de la piscina, que asoma por detrás (Street View y foto aérea del IGN, 2025).
 *  El trazado sale de la foto aérea: va metro y medio por delante de la línea del Catastro, a paño con la escalera de la casa. Alturas estimadas. */
import type { Segmento } from './edificios';
import { MAT, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import { prisma, type Suelo } from './piezas';

/** Coronación de la franja blanca: la misma cota que la terraza de la escalera del 41. */
const YT = 3.85;
type P2 = [number, number];

export function mallaMuro41(m: Malla, segs: Segmento[], suelo: Suelo) {
  const A: P2 = [74.6, 142.6], B: P2 = [88.58, 150.0], L = Math.hypot(B[0] - A[0], B[1] - A[1]), P = new Pared(B[0], B[1], (A[0] - B[0]) / L, (A[1] - B[1]) / L, L);
  const e = (u: number, y: number, v: number): V3 => P.en(L - u, y, v), J = 8.6, G = 0.24, yb = YT - 0.75, alto = YT + 0.85, n: V3 = [P.nx, 0, P.nz], r: V3 = [-P.nx, 0, -P.nz], ARRIBA: V3 = [0, 1, 0];
  const pie = (u: number, v: number) => { const q = e(u, 0, v); return suelo(q[0], q[2]) - 0.5; }, CAL = '#f1f1ec', BLOQUE = '#d3d3cc', PIEDRA = '#77736a', antes = m.marco;
  // Mampostería abajo, siguiendo el terreno, y la franja clara encima.
  const N = 10;
  m.marco = { ox: A[0], oz: A[1], ux: -P.ux, uz: -P.uz, tipo: 2, L };
  for (let i = 0; i < N; i++) { const a = (L * i) / N, b = (L * (i + 1)) / N; m.quad(e(a, pie(a, 0), 0), e(b, pie(b, 0), 0), e(b, yb, 0), e(a, yb, 0), PIEDRA, n); m.quad(e(a, pie(a, -G), -G), e(b, pie(b, -G), -G), e(b, yb, -G), e(a, yb, -G), PIEDRA, r); }
  m.quad(e(0, pie(0, 0), 0), e(0, pie(0, -G), -G), e(0, yb, -G), e(0, yb, 0), PIEDRA, [P.ux, 0, P.uz]);
  m.marco = { ox: A[0], oz: A[1], ux: -P.ux, uz: -P.uz, tipo: 51, L };
  // Tramo alto de bloque encalado, con sus dos juntas verticales.
  m.quad(e(0, yb, 0.012), e(J, yb, 0.012), e(J, alto, 0.012), e(0, alto, 0.012), BLOQUE, n); m.quad(e(0, yb, -G), e(J, yb, -G), e(J, alto, -G), e(0, alto, -G), BLOQUE, r);
  m.marco = antes;
  m.con(MAT.enfoscado, () => {
    m.quad(e(0, alto, 0.012), e(J, alto, 0.012), e(J, alto, -G), e(0, alto, -G), '#a9a9a0', ARRIBA); m.quad(e(J, YT, 0.012), e(J, YT, -G), e(J, alto, -G), e(J, alto, 0.012), CAL, [-P.ux, 0, -P.uz]);
    m.quad(e(0, yb, 0.012), e(0, yb, -G), e(0, alto, -G), e(0, alto, 0.012), CAL, [P.ux, 0, P.uz]);
    for (const u of [2.7, 5.6]) P.plano(m, L - u - 0.008, L - u + 0.008, yb, alto, 0.02, '#6f6f69');
    P.plano(m, L - J, L, alto - 0.07, alto, 0.019, '#9b9b92'); // chorretón oscuro de la coronación
    // Tramo bajo: franja encalada con la barandilla encima.
    m.quad(e(J, yb, 0.012), e(L, yb, 0.012), e(L, YT, 0.012), e(J, YT, 0.012), CAL, n); m.quad(e(J, yb, -G), e(L, yb, -G), e(L, YT, -G), e(J, YT, -G), CAL, r); m.quad(e(J, YT, 0.012), e(L, YT, 0.012), e(L, YT, -G), e(J, YT, -G), CAL, ARRIBA);
  });
  m.con(MAT.metal, () => {
    const v = -0.1, c = '#e4e4e0'; for (const [h, g] of [[0.08, 0.014], [0.85, 0.022]]) P.caja(m, 0.02, L - J - 0.02, YT + h - g, YT + h + g, v - g, v + g, c);
    const k = Math.round((L - J) / 0.14); for (let i = 0; i <= k; i++) { const u = J + 0.03 + ((L - J - 0.06) * i) / k, q = e(u, 0, v), g = i % 12 ? 0.018 : 0.04; prisma(m, q[0], q[2], P.ux, P.uz, g, g, YT - 0.02, YT + 0.85, c); }
  });
  // Vuelta del muro hacia la casa, encalada, hasta la tapia que ya había.
  { const C: P2 = [77.1, 139.5], l = Math.hypot(C[0] - A[0], C[1] - A[1]), Q = new Pared(A[0], A[1], (C[0] - A[0]) / l, (C[1] - A[1]) / l, l), y = Math.min(suelo(...A), suelo(...C)) - 0.5; m.con(MAT.piedra, () => Q.caja(m, 0.06, l, y, yb, -0.09, 0.09, PIEDRA)); m.con(MAT.enfoscado, () => Q.caja(m, 0.06, l, yb, alto, -0.1, 0.1, CAL)); segs.push([...A, ...C]); }
  segs.push([...A, ...B]);
  // Cubierta de la piscina: tres módulos curvos translúcidos que encajan uno en otro, con costillas oscuras. Mira de testero a la carretera.
  { const c = 11.3, D = [0.6, 2.7, 4.8, 6.9], K = 12, H = YT + 1.2; let yg = 1e9; for (const u of [c - 2.5, c, c + 2.5]) for (const v of [-0.6, -6.9]) yg = Math.min(yg, pie(u, v) + 0.45);
    const pt = (i: number, R: number, h: number, v: number): V3 => { const a = (Math.PI * i) / K; return e(c - Math.cos(a) * R, yg + Math.sin(a) ** 0.8 * (h - yg), v); }, PANEL = '#ccd6da', COST = '#4d565b';
    D.slice(0, 3).forEach((d0, k) => { const R = 2.55 - k * 0.07, h = H - k * 0.06, d1 = D[k + 1];
      for (let i = 0; i < K; i++) { const a = (Math.PI * (i + 0.5)) / K, no: V3 = [P.ux * Math.cos(a), Math.sin(a), P.uz * Math.cos(a)];
        m.con(MAT.plastico, () => m.quad(pt(i, R, h, -d0), pt(i + 1, R, h, -d0), pt(i + 1, R, h, -d1), pt(i, R, h, -d1), PANEL, no));
        m.con(MAT.metal, () => { for (const d of k === 2 ? [d0, (d0 + d1) / 2, d1 - 0.06] : [d0, (d0 + d1) / 2]) m.quad(pt(i, R + 0.025, h + 0.025, -d), pt(i + 1, R + 0.025, h + 0.025, -d), pt(i + 1, R + 0.025, h + 0.025, -d - 0.06), pt(i, R + 0.025, h + 0.025, -d - 0.06), COST, no); }); } });
    for (const [v, R, h, s] of [[-D[0], 2.55, H, 1], [-D[3], 2.41, H - 0.12, -1]] as const) { const w: V3 = [n[0] * s, 0, n[2] * s], z = v + 0.012 * s;
      m.con(MAT.plastico, () => { for (let i = 0; i < K; i++) m.tri(e(c, yg, v), pt(i, R, h, v), pt(i + 1, R, h, v), PANEL, w); });
      m.con(MAT.metal, () => { for (let i = 0; i < K; i++) m.quad(pt(i, R, h, z), pt(i + 1, R, h, z), pt(i + 1, R - 0.06, h - 0.06, z), pt(i, R - 0.06, h - 0.06, z), COST, w);
        for (const u of [-1.5, -0.75, 0, 0.75, 1.5]) { const t = Math.acos(-u / R), y = yg + Math.sin(t) ** 0.8 * (h - yg); m.quad(e(c + u - 0.025, yg, z), e(c + u + 0.025, yg, z), e(c + u + 0.025, y - 0.02, z), e(c + u - 0.025, y - 0.02, z), COST, w); } }); }
    const q = (u: number, v: number): P2 => { const p = e(u, 0, v); return [p[0], p[2]]; }, R4 = [q(c - 2.55, -D[0]), q(c + 2.55, -D[0]), q(c + 2.55, -D[3]), q(c - 2.55, -D[3])]; R4.forEach((p, i) => segs.push([...p, ...R4[(i + 1) % 4]])); }
}
