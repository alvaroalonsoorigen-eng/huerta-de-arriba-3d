/** Parcelas sin edificio: suelo según la foto aérea (scripts/suelos.json), invernaderos y cancelas vistas (scripts/cierres.json). */
import { ShapeUtils, Vector2 } from 'three';
import { azar, caja, dentro, pares, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import { prisma } from './piezas';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
export type Parcelas = {
  /** prado: hierba; seco: hierba agostada; huerto: hierba con caballones plantados; labrado: tierra con caballones; solar: tierra y grava clara; tierra: suelo de tierra parda o rojiza. */
  suelos: { t: 'prado' | 'seco' | 'huerto' | 'labrado' | 'solar' | 'tierra'; p: number[]; eje?: P2 }[];
  invernaderos: { p: number[]; alero: number; cumbrera: number }[];
  cancelas: { a: P2; b: P2; alto: number; hojas?: number; color?: string; pilares?: number; malla?: number; tela?: string }[];
};
const MANTO = { prado: ['#4d5638', MAT.hierba], seco: ['#706c4c', MAT.hierba], huerto: ['#5d513c', MAT.barro], labrado: ['#5b4e3a', MAT.tierra], solar: ['#a89f8c', MAT.barro], tierra: ['#84705a', MAT.tierra] } as const;
const ARRIBA: V3 = [0, 1, 0], SOBRE = 0.035, NEGRO = '#262626';

/** Recorta un polígono por el semiplano a·x + b·z <= c. */
function corta(q: P2[], a: number, b: number, c: number): P2[] {
  const o: P2[] = [], f = (p: P2) => c - a * p[0] - b * p[1];
  q.forEach((p, k) => { const n = q[(k + 1) % q.length], fp = f(p), fn = f(n); if (fp >= 0) o.push(p); if (fp * fn < 0) { const t = fp / (fp - fn); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } });
  return o;
}

export function mallaParcelas(d: Datos, suelo: Suelo) {
  const manto = new Malla(), piezas = new Malla(), segmentos: [number, number, number, number][] = [], q = d.parcelas;
  if (!q) return { manto, piezas, segmentos };
  const { x0, z0, paso } = d.casco;
  q.suelos.forEach((s, n) => {
    const r = pares(s.p), b = caja(s.p);
    {
      // Se corta por los mismos triángulos que el terreno: así apoya entero, sin hundirse ni flotar.
      const [color, mat] = MANTO[s.t], tris = ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), []).map((t) => t.map((i) => r[i]));
      manto.con(mat, () => {
        for (let i = Math.floor((b.x0 - x0) / paso); x0 + i * paso < b.x1; i++) for (let j = Math.floor((b.z0 - z0) / paso); z0 + j * paso < b.z1; j++) {
          const X = x0 + i * paso, Z = z0 + j * paso, D = X + Z + paso;
          for (const t of tris) {
            const c = corta(corta(corta(corta(t, -1, 0, -X), 1, 0, X + paso), 0, -1, -Z), 0, 1, Z + paso);
            for (const g of [1, -1]) {
              const v = corta(c, g, g, g * D).map(([x, z]): V3 => [x, suelo(x, z) + SOBRE, z]);
              for (let k = 1; k + 1 < v.length; k++) manto.tri(v[0], v[k], v[k + 1], matiz(color, azar(n * 7 + i * 31 + j), 0.05), ARRIBA);
            }
          }
        }
      });
    }
    if (s.t !== 'labrado' && s.t !== 'huerto') return;
    // Caballones: lomos bajos siguiendo la labor, cada metro.
    const [ux, uz] = (() => { const e = s.eje ?? [1, 0], l = Math.hypot(...e); return [e[0] / l, e[1] / l]; })(), vx = -uz, vz = ux, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
    const verde = s.t === 'huerto', alto = verde ? 0.16 : 0.11, semi = verde ? 0.2 : 0.34, L = 2;
    manto.con(verde ? MAT.hierba : MAT.tierra, () => {
      for (let v = -R; v <= R; v += 1) for (let u = -R; u < R; u += L) {
        const e = (a: number, o: number): P2 => [cx + ux * a + vx * (v + o), cz + uz * a + vz * (v + o)];
        if (![e(u, -semi), e(u, semi), e(u + L, -semi), e(u + L, semi)].every(([x, z]) => dentro(x, z, s.p))) continue;
        const y = (p: P2, h: number): V3 => [p[0], suelo(...p) + h, p[1]], h = alto * (0.8 + 0.4 * azar(n + Math.round(v * 9)));
        const col = verde ? matiz('#46542f', azar(Math.round(u * 3 + v * 17)), 0.16) : matiz('#54472f', azar(Math.round(v * 17)), 0.12);
        for (const g of [semi, -semi]) manto.quad(y(e(u, g), 0), y(e(u + L, g), 0), y(e(u + L, 0), h), y(e(u, 0), h), col, [vx * Math.sign(g), 1, vz * Math.sign(g)]);
      }
    });
  });
  for (const s of q.invernaderos) {
    const [A, B, C, D] = pares(s.p), yb = Math.max(...[A, B, C, D].map((p) => suelo(...p))), pie = (p: P2) => suelo(...p) - 0.15;
    const me = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], M = me(A, D), N = me(B, C), P = (p: P2, y: number): V3 => [p[0], y, p[1]], ya = yb + s.alero, yc = yb + s.cumbrera, c = me(M, N), tono = '#cfd3cb';
    const f = (a: P2, b: P2): V3 => { const m = me(a, b); return [m[0] - c[0], 0, m[1] - c[1]]; };
    piezas.con(MAT.plastico, () => {
      for (const [a, b] of [[A, B], [B, C], [C, D], [D, A]] as [P2, P2][]) { piezas.quad(P(a, pie(a)), P(b, pie(b)), P(b, ya), P(a, ya), tono, f(a, b)); segmentos.push([...a, ...b]); }
      piezas.tri(P(D, ya), P(A, ya), P(M, yc), tono, f(D, A)); piezas.tri(P(B, ya), P(C, ya), P(N, yc), tono, f(B, C));
      piezas.quad(P(A, ya), P(B, ya), P(N, yc), P(M, yc), '#b9bfba', ARRIBA); piezas.quad(P(D, ya), P(C, ya), P(N, yc), P(M, yc), '#dfe2dc', ARRIBA);
    });
    // Armadura: arcos cada 1,5 m por fuera del plástico.
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / 1.5), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, en = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    piezas.con(MAT.metal, () => { for (let k = 0; k <= n; k++) for (const [a, b] of [[A, B], [D, C]] as [P2, P2][]) {
      const p = en(a, b, k / n), o = en(M, N, k / n), t = (w: P2, g: number, y: number): V3 => [w[0] + ux * g, y, w[1] + uz * g];
      prisma(piezas, p[0], p[1], ux, uz, 0.04, 0.06, pie(p), ya, '#8d9296'); piezas.quad(t(p, -0.02, ya + 0.02), t(p, 0.02, ya + 0.02), t(o, 0.02, yc + 0.02), t(o, -0.02, yc + 0.02), '#8d9296', ARRIBA);
    } });
  }
  // Cancelas de barrotes, de una o dos hojas, por encima del punto más alto del paso.
  for (const { a, b, alto, hojas = 2, color = NEGRO, pilares, malla, tela } of q.cancelas) piezas.con(MAT.metal, () => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, en = (t: number): P2 => [a[0] + ux * t, a[1] + uz * t];
    const y = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => suelo(...en(t * L)))) + 0.06;
    for (const t of [0.05, L - 0.05]) { const p = en(t); prisma(piezas, ...p, ux, uz, 0.1, 0.1, suelo(...p) - 0.2, y + alto + 0.05, color); }
    if (pilares) piezas.con(MAT.piedra, () => { for (const t of [-0.17, L + 0.17]) { const p = en(t); prisma(piezas, ...p, ux, uz, 0.36, 0.5, suelo(...p) - 0.3, y + alto + 0.1, '#9a917f'); prisma(piezas, ...p, ux, uz, 0.46, 0.6, y + alto + 0.1, y + alto + 0.2, '#b3aa98'); } });
    for (const [t0, t1] of hojas === 1 ? [[0.12, L - 0.12]] : [[0.12, L / 2 - 0.015], [L / 2 + 0.015, L - 0.12]]) {
      const m = en((t0 + t1) / 2), l = t1 - t0, n = Math.max(2, Math.round(l / 0.13));
      for (const [h, g] of [[0, 0.05], ...(malla ? Array.from({ length: 6 }, (_, i) => [(alto * (i + 1)) / 7, 0.012]) : [[0.35, 0.03]]), [alto - 0.05, 0.05]]) prisma(piezas, ...m, ux, uz, l, 0.04, y + h, y + h + g, color);
      if (tela) { prisma(piezas, ...m, ux, uz, l, 0.012, y + 0.05, y + alto * 0.45, color); piezas.con(MAT.tela, () => prisma(piezas, ...m, ux, uz, l - 0.04, 0.025, y + alto * 0.45, y + alto - 0.03, tela)); }
      for (let k = 0; k <= n; k++) prisma(piezas, ...en(t0 + (l * k) / n), ux, uz, k % n ? 0.018 : 0.04, k % n ? 0.018 : 0.04, y, y + alto, color);
    }
    segmentos.push([...a, ...b]);
  });
  return { manto, piezas, segmentos };
}
