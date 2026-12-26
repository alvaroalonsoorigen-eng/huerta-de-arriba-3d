/** Parcelas sin edificio: suelo según la foto aérea (scripts/suelos.json), invernaderos y cancelas vistas (scripts/cierres.json). */
import { Color, ShapeUtils, Vector2 } from 'three';
import { azar, caja, dentro, pares, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import { limpiaPanos, pano } from './rejilla';
import { prisma } from './piezas';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
export type Parcelas = {
  /** prado: hierba; seco: hierba agostada; huerto: hierba con caballones plantados; labrado: tierra con caballones; solar: tierra y grava clara; tierra: suelo de tierra parda o rojiza; patio: solera de hormigón. `sobre`: altura del manto cuando pisa el firme de la calle. */
  suelos: { t: 'prado' | 'seco' | 'huerto' | 'labrado' | 'solar' | 'tierra' | 'patio'; p: number[]; eje?: P2; sobre?: number; roto?: number }[];
  /** Vaso de cuatro esquinas (`p`, borde del agua) con andén claro alrededor. */
  piscinas?: { p: number[]; anden: number }[];
  invernaderos: { p: number[]; alero: number; cumbrera: number }[];
  /** Tejavana abierta: cuatro esquinas y el alto del tejado en el primer lado y en el de enfrente. */
  cobertizos?: { p: number[]; altos: [number, number]; color: string }[];
  cancelas: { a: P2; b: P2; alto: number; hojas?: number; color?: string; pilares?: number; malla?: number; tela?: string; chapa?: number; dintel?: number }[];
};
/** Distancia de un punto al borde de un contorno. */
const borde = (x: number, z: number, p: number[]) => { let m = Infinity; for (let k = 0; k < p.length; k += 2) { const ax = p[k], az = p[k + 1], ux = p[(k + 2) % p.length] - ax, uz = p[(k + 3) % p.length] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(ax + ux * t - x, az + uz * t - z)); } return m; };
/** Contorno con el borde mordido hasta 35 cm, para que la hierba no acabe en corte de alfombra. `vecino` da el sentido: 1 hacia dentro, -1 hacia fuera (se come la tierra de labor de al lado) y 0 recto. */
function deshilacha(r: P2[], vecino: (x: number, z: number) => number): P2[] {
  let area = 0; r.forEach((a, k) => { const b = r[(k + 1) % r.length]; area += a[0] * b[1] - b[0] * a[1]; });
  const g = area > 0 ? 1 : -1;
  const ola = (x: number, z: number) => 0.17 + 0.09 * Math.sin(x * 1.9 + z * 1.3) + 0.06 * Math.sin(x * 4.1 - z * 3.3 + 1);
  return r.flatMap((a, k) => {
    const b = r[(k + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.6)), nx = (-(b[1] - a[1]) / (L || 1)) * g, nz = ((b[0] - a[0]) / (L || 1)) * g;
    return Array.from({ length: n }, (_, i): P2[] => {
      const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, v = vecino(x, z);
      if (n > 3 ? v > 0 && Math.min(t, 1 - t) * L < 0.7 : !i && n > 1 && v > 0) return []; // la esquina se redondea: entera, quedaba en púa
      const o = i ? ola(x, z) * v : 0; return [[x + nx * o, z + nz * o]];
    }).flat();
  });
}
/** Redondea las esquinas que no están contra una casa ni una tapia: un huerto en punta sobre la tierra parecía un retal. */
function redondea(r: P2[], pared: (x: number, z: number) => boolean): P2[] {
  return r.flatMap((b, k): P2[] => {
    const a = r[(k + r.length - 1) % r.length], c = r[(k + 1) % r.length], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), co = ((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) / (la * lc || 1);
    if (co < -0.6 || Math.min(la, lc) < 1.5 || pared(...b)) return [b];
    const t = Math.min(1.8, Math.min(la, lc) * 0.4), p: P2 = [b[0] + ((a[0] - b[0]) / la) * t, b[1] + ((a[1] - b[1]) / la) * t], q: P2 = [b[0] + ((c[0] - b[0]) / lc) * t, b[1] + ((c[1] - b[1]) / lc) * t];
    return [0, 0.25, 0.5, 0.75, 1].map((e): P2 => [0, 1].map((i) => (1 - e) ** 2 * p[i] + 2 * e * (1 - e) * b[i] + e * e * q[i]) as P2);
  });
}
const MANTO = { prado: ['#4d5638', MAT.hierba], seco: ['#706c4c', MAT.hierba], huerto: ['#6b5b48', MAT.labor], labrado: ['#73654f', MAT.labor], solar: ['#a89f8c', MAT.barro], tierra: ['#84705a', MAT.tierra], patio: ['#a29e95', MAT.hormigon] } as const;
/** Suelos que la hierba invade por el linde. */
const BLANDO = new Set(['huerto', 'labrado', 'tierra', 'solar']);
const ARRIBA: V3 = [0, 1, 0], SOBRE = 0.035, NEGRO = '#262626';

/** Recorta un polígono por el semiplano a·x + b·z <= c. */
function corta(q: P2[], a: number, b: number, c: number): P2[] {
  const o: P2[] = [], f = (p: P2) => c - a * p[0] - b * p[1];
  q.forEach((p, k) => { const n = q[(k + 1) % q.length], fp = f(p), fn = f(n); if (fp >= 0) o.push(p); if (fp * fn < 0) { const t = fp / (fp - fn); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } });
  return o;
}

/** Planta de huerta: 0 lechuga, 1 col, 2 cebolla o puerro, 3 mata baja y tupida. Hojas de punta roma con la luz repartida, no picos sueltos. */
function planta(m: Malla, [x, y, z]: V3, tipo: number, t: number, k: number) {
  const hoja = (g: number, r0: number, r1: number, w: number, h0: number, h1: number, color: Color) => {
    const C = Math.cos(g), S = Math.sin(g), P = (r: number, o: number, h: number): V3 => [x + C * r - S * o, y + h, z + S * r + C * o], rm = r0 + (r1 - r0) * 0.55, hm = h0 + (h1 - h0) * 0.72;
    const b = P(r0, 0, h0), i = P(rm, w, hm), d = P(rm, -w, hm), pi = P(r1, w * 0.42, h1), pd = P(r1, -w * 0.42, h1), nb: V3 = [0, 1, 0], nm: V3 = [C * 0.35, 1, S * 0.35], np: V3 = [C * 0.6, 1, S * 0.6];
    m.triS(b, i, d, nb, nm, nm, color); m.triS(i, pi, pd, nm, np, np, color); m.triS(i, pd, d, nm, np, nm, color);
  };
  const G = t * 6.283, corona = (n: number, r: number, w: number, h: number, c: string, d = 0) => { for (let q = 0; q < n; q++) hoja(G + d + (q * 6.283) / n, 0.01, r * k * (0.88 + 0.24 * azar(q + t * 90)), w * k, 0.01, h * k, matiz(c, azar(q * 3 + t * 50), 0.16)); };
  if (tipo === 0) { corona(6, 0.17, 0.075, 0.07, '#567232'); corona(4, 0.1, 0.055, 0.13, '#6f8c3e', 0.5); }
  else if (tipo === 1) { corona(6, 0.25, 0.1, 0.12, '#46603a'); corona(4, 0.13, 0.085, 0.19, '#5f7a46', 0.4); }
  else if (tipo === 2) for (let q = 0; q < 8; q++) { const g = G + q * 0.785, C = Math.cos(g), S = Math.sin(g), r = 0.05 + 0.06 * azar(q + t * 30), h = (0.24 + 0.12 * azar(q * 7 + t * 20)) * k; m.triS([x - S * 0.014, y, z + C * 0.014], [x + S * 0.014, y, z - C * 0.014], [x + C * r, y + h, z + S * r], [C, 1, S], [C, 1, S], [C, 1, S], matiz('#4d6a3c', azar(q + t * 9), 0.16)); }
  else { corona(5, 0.2, 0.08, 0.1, '#4f6b34'); corona(5, 0.15, 0.075, 0.2, '#5f7c3f', 0.6); corona(3, 0.07, 0.06, 0.27, '#6c8a48', 0.2); }
}

export function mallaParcelas(d: Datos, suelo: Suelo) {
  const manto = new Malla(), piezas = new Malla(), segmentos: [number, number, number, number][] = [], q = d.parcelas;
  if (!q) return { manto, piezas, segmentos };
  const { x0, z0, paso } = d.casco;
  const junto = (x: number, z: number) => [...d.edificios.map((e) => e.p)].some((p) => { const b = caja(p); return x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1 && borde(x, z, p) < 0.8; }) || (d.tapias ?? []).some((t) => { for (let k = 0; k + 3 < t.length; k += 2) if (borde(x, z, [t[k], t[k + 1], t[k + 2], t[k + 3]]) < 0.8) return true; return false; });
  q.suelos.forEach((s, n) => {
    // El borde de la hierba se deshilacha hacia dentro; los mantos que pisan firme (`sobre`) van contra un cierre y siguen rectos.
    const r = (s.t === 'prado' || s.t === 'seco') && (!s.sobre || s.roto) ? deshilacha(pares(s.p), (x, z) => { const o = q.suelos.find((o) => o !== s && Math.abs(borde(x, z, o.p)) < 0.35); return !o ? (junto(x, z) ? 0.3 : 1) : BLANDO.has(o.t) ? -1 : 0; }) : s.t === 'huerto' || s.t === 'labrado' ? redondea(pares(s.p), (x, z) => junto(x, z) || q.suelos.some((o) => o !== s && borde(x, z, o.p) < 0.5)) : pares(s.p), b = caja(s.p);
    {
      // Se corta por los mismos triángulos que el terreno: así apoya entero, sin hundirse ni flotar.
      const [color, mat] = MANTO[s.t], tris = ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), []).map((t) => t.map((i) => r[i]));
      manto.con(mat, () => {
        for (let i = Math.floor((b.x0 - x0) / paso); x0 + i * paso < b.x1; i++) for (let j = Math.floor((b.z0 - z0) / paso); z0 + j * paso < b.z1; j++) {
          const X = x0 + i * paso, Z = z0 + j * paso, D = X + Z + paso;
          for (const t of tris) {
            const c = corta(corta(corta(corta(t, -1, 0, -X), 1, 0, X + paso), 0, -1, -Z), 0, 1, Z + paso);
            for (const g of [1, -1]) {
              const v = corta(c, g, g, g * D).map(([x, z]): V3 => [x, suelo(x, z) + (s.sobre ?? (BLANDO.has(s.t) ? SOBRE : SOBRE + 0.012)), z]);
              for (let k = 1; k + 1 < v.length; k++) manto.tri(v[0], v[k], v[k + 1], matiz(color, azar(n * 7 + i * 31 + j), 0.05), ARRIBA);
            }
          }
        }
      });
    }
    if (s.t !== 'labrado' && s.t !== 'huerto') return;
    // Caballones cada metro: lomo redondo de la misma tierra que el manto, que nace y muere a ras. Las plantas y su reparto por filas son orientativos: la aérea solo da los surcos.
    const [ux, uz] = (() => { const e = s.eje ?? [1, 0], l = Math.hypot(...e); return [e[0] / l, e[1] / l]; })(), vx = -uz, vz = ux, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
    const verde = s.t === 'huerto', PASO = 0.25, base = new Color(verde ? '#6b5b48' : '#73654f'), hondo = base.clone().multiplyScalar(0.72), lomo = base.clone().multiplyScalar(1.12);
    // Perfil del lomo: distancia al eje, altura (0 a 1) e inclinación de la normal.
    const PERFIL = [[-0.42, 0, 0.12], [-0.24, 0.5, 0.75], [0, 1, 0], [0.24, 0.5, -0.75], [0.42, 0, -0.12]];
    const onda = (a: number, f: number) => { const k = Math.floor(a), t = a - k, e = t * t * (3 - 2 * t); return azar(k * 5 + f) * (1 - e) + azar((k + 1) * 5 + f) * e; };
    for (let v = -R; v <= R; v += 1) {
      const e = (a: number, o: number): P2 => [cx + ux * a + vx * (v + o), cz + uz * a + vz * (v + o)], cabe = (a: number) => [-0.46, 0.46].every((o) => { const q = e(a, o); return dentro(...q, s.p) && borde(...q, s.p) > 0.12; });
      const f = Math.round(v * 9), alto = (verde ? 0.17 : 0.11) * (0.85 + 0.3 * azar(n + f));
      for (let u = -R; u < R; u += PASO) {
        if (!cabe(u)) continue;
        let fin = u; while (fin < R && cabe(fin + PASO)) fin += PASO;
        const ini = u; u = fin; if (fin - ini < 1) continue;
        const sube = (a: number) => { const t = Math.max(0, Math.min(1, Math.min(a - ini, fin - a) / 0.7)); return t * t * (3 - 2 * t); }, h = (a: number) => alto * sube(a) * (0.82 + 0.36 * onda(a * 1.3, f));
        const N = Math.max(2, Math.round((fin - ini) / 0.55)), filas = Array.from({ length: N + 1 }, (_, k) => {
          const a = ini + ((fin - ini) * k) / N, q = sube(a), giro = (onda(a * 0.8, f + 40) - 0.5) * 0.09;
          return PERFIL.map(([o, y, i]) => { const p = e(a, o * (0.6 + 0.4 * q) + giro * q); return { p: [p[0], suelo(...p) + (y ? SOBRE + 0.004 + y * h(a) : SOBRE - 0.012), p[1]] as V3, n: [vx * -i * q, 1, vz * -i * q] as V3, c: base.clone().lerp(y === 1 ? lomo : y ? base : hondo, q) }; });
        });
        manto.con(MAT.labor, () => { for (let k = 0; k < N; k++) for (let j = 0; j < 4; j++) { const [A, B, C, D] = [filas[k][j], filas[k + 1][j], filas[k + 1][j + 1], filas[k][j + 1]]; manto.triSC(A.p, B.p, C.p, [A.n, B.n, C.n], [A.c, B.c, C.c]); manto.triSC(A.p, C.p, D.p, [A.n, C.n, D.n], [A.c, C.c, D.c]); } });
        if (!verde) continue;
        // Cada dos o tres filas cambia el cultivo; alguna queda sin plantar.
        const cultivo = Math.floor(azar(Math.floor((v + R + n) / 2.5) * 7 + n * 3 + 2) * 4.2), sep = [0.38, 0.52, 0.2, 0.46][cultivo]; if (!sep) continue;
        piezas.con(MAT.hoja, () => { for (let a = ini + 0.5; a < fin - 0.4; a += sep) { const t = azar(a * 7 + f); if (t < 0.1) continue; const c = e(a + (t - 0.5) * 0.12, (azar(a + f * 3) - 0.5) * 0.12); planta(piezas, [c[0], suelo(...c) + SOBRE + h(a) - 0.015, c[1]], cultivo, t, 0.75 + 0.5 * azar(a * 3 + f)); } });
      }
    }
  });
  // Piscinas: andén a nivel, con su canto hasta el terreno, y la lámina de agua un poco más baja.
  for (const { p, anden } of q.piscinas ?? []) {
    const r = pares(p), c: P2 = [r.reduce((t, a) => t + a[0], 0) / 4, r.reduce((t, a) => t + a[1], 0) / 4];
    const f = r.map(([x, z]): P2 => { const l = Math.hypot(x - c[0], z - c[1]), k = 1 + (anden * Math.SQRT2) / l; return [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k]; });
    const y = Math.max(...f.map((a) => suelo(...a))) + 0.08, P = (a: P2, h: number): V3 => [a[0], h, a[1]];
    r.forEach((a, k) => {
      const k1 = (k + 1) % 4, b = r[k1], A = f[k], B = f[k1], n: V3 = [(A[0] + B[0]) / 2 - c[0], 0, (A[1] + B[1]) / 2 - c[1]];
      piezas.con(MAT.piedra, () => { piezas.quad(P(a, y), P(b, y), P(B, y), P(A, y), '#d9d6cc', ARRIBA); piezas.quad(P(A, y - 0.12), P(B, y - 0.12), P(B, y), P(A, y), '#c4c0b4', n); });
      { const o = (q: P2): P2 => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]), t = 1 + Math.max(0.15, (y - suelo(...q)) * 1.3) / l; return [c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t]; }, oa = o(A), ob = o(B); piezas.con(MAT.hierba, () => piezas.quad(P(oa, suelo(...oa) - 0.05), P(ob, suelo(...ob) - 0.05), P(B, y - 0.1), P(A, y - 0.1), '#4d5638', [n[0], 2, n[2]])); }
      piezas.con(MAT.liso, () => piezas.quad(P(a, y - 0.16), P(b, y - 0.16), P(b, y), P(a, y), '#8fb6cc', [-n[0], 0, -n[2]]));
      segmentos.push([...a, ...b]);
    });
    piezas.con(MAT.liso, () => piezas.quad(P(r[0], y - 0.15), P(r[1], y - 0.15), P(r[2], y - 0.15), P(r[3], y - 0.15), '#4f86b4', ARRIBA));
  }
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
  // Tejavanas abiertas: chapa de seis centímetros con sus cuatro cantos, sobre postes que nacen del suelo.
  for (const { p, altos, color } of q.cobertizos ?? []) piezas.con(MAT.metal, () => {
    const r = pares(p), yb = Math.max(...r.map((a) => suelo(...a))), h = [altos[0], altos[0], altos[1], altos[1]].map((v) => yb + v), P = (k: number, b: number): V3 => [r[k][0], h[k] - b, r[k][1]];
    const c: P2 = [r.reduce((t, a) => t + a[0], 0) / 4, r.reduce((t, a) => t + a[1], 0) / 4];
    piezas.quad(P(0, 0), P(1, 0), P(2, 0), P(3, 0), color, ARRIBA); piezas.quad(P(0, 0.06), P(1, 0.06), P(2, 0.06), P(3, 0.06), color, [0, -1, 0]);
    r.forEach((a, k) => { const b = r[(k + 1) % 4]; piezas.quad(P(k, 0.06), P((k + 1) % 4, 0.06), P((k + 1) % 4, 0), P(k, 0), color, [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1]]); });
    r.forEach((a, k) => {
      const l = Math.hypot(a[0] - c[0], a[1] - c[1]), t = 1 - 0.25 / l, x = c[0] + (a[0] - c[0]) * t, z = c[1] + (a[1] - c[1]) * t;
      prisma(piezas, x, z, 1, 0, 0.1, 0.1, suelo(x, z) - 0.3, h[k] - 0.05, '#cfcdc6'); segmentos.push([x - 0.08, z, x + 0.08, z], [x, z - 0.08, x, z + 0.08]);
    });
  });
  // Cancelas de barrotes, de una o dos hojas, por encima del punto más alto del paso.
  limpiaPanos('cancelas');
  for (const { a, b, alto, hojas = 2, color = NEGRO, pilares, malla, tela, chapa, dintel } of q.cancelas) piezas.con(MAT.metal, () => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, en = (t: number): P2 => [a[0] + ux * t, a[1] + uz * t];
    const y = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => suelo(...en(t * L)))) + 0.06;
    for (const t of [0.05, L - 0.05]) { const p = en(t); prisma(piezas, ...p, ux, uz, 0.1, 0.1, suelo(...p) - 0.2, y + alto + 0.05, color); }
    if (pilares) piezas.con(MAT.piedra, () => { for (const t of [-0.17, L + 0.17]) { const p = en(t); prisma(piezas, ...p, ux, uz, 0.36, 0.5, suelo(...p) - 0.3, y + alto + 0.1, '#9a917f'); prisma(piezas, ...p, ux, uz, 0.46, 0.6, y + alto + 0.1, y + alto + 0.2, '#b3aa98'); } });
    for (const [t0, t1] of hojas === 1 ? [[0.12, L - 0.12]] : [[0.12, L / 2 - 0.015], [L / 2 + 0.015, L - 0.12]]) {
      const m = en((t0 + t1) / 2), l = t1 - t0, n = Math.max(2, Math.round(l / 0.13));
      for (const [h, g] of [[0, 0.05], ...(malla ? [[alto * (chapa ?? 0), 0.045]] : [[0.35, 0.03]]), [alto - 0.05, 0.05]]) prisma(piezas, ...m, ux, uz, l, 0.04, y + h, y + h + g, color);
      if (chapa) prisma(piezas, ...m, ux, uz, l, 0.012, y + 0.03, y + alto * chapa, color);
      if (tela) { prisma(piezas, ...m, ux, uz, l, 0.012, y + 0.05, y + alto * 0.45, color); piezas.con(MAT.tela, () => prisma(piezas, ...m, ux, uz, l - 0.04, 0.025, y + alto * 0.45, y + alto - 0.03, tela)); }
      if (malla) { const p = en(t0), o = en(t1), h = alto * (chapa ?? 0); pano('cancelas', [p[0], y + h, p[1], o[0], y + h, o[1], alto - h - 0.03, color]); }
      for (let k = 0; k <= n; k += malla ? n : 1) prisma(piezas, ...en(t0 + (l * k) / n), ux, uz, k % n ? 0.018 : 0.04, k % n ? 0.018 : 0.04, y, y + alto, color);
    }
    // Hueco de tapia con cerco de cemento: jambas, dintel hasta la altura del muro y su teja.
    if (dintel) {
      const top = suelo(...en(L / 2)) + dintel;
      piezas.con(MAT.enfoscado, () => { for (const t of [0.06, L - 0.06]) prisma(piezas, ...en(t), ux, uz, 0.14, 0.54, suelo(...en(t)) - 0.3, top, '#9d998e'); prisma(piezas, ...en(L / 2), ux, uz, L, 0.54, top - 0.28, top, '#9d998e'); });
      piezas.con(MAT.barro, () => { for (const [w, h] of [[0.66, 0], [0.4, 0.08], [0.16, 0.15]]) prisma(piezas, ...en(L / 2), ux, uz, L, w, top + h - 0.04, top + h + 0.06, '#9a5c46'); });
    }
    segmentos.push([...a, ...b]);
  });
  return { manto, piezas, segmentos };
}
