/** Señales de tráfico en detalle: paso de peatones (S-13) y triángulos de peligro. El dibujo va en piezas encajadas al mismo nivel, sin capas superpuestas, para que no salgan rayas. */
import { ShapeUtils, Vector2 } from 'three';
import { MAT, type Malla } from './malla';
import type { Pared } from './pared';
type P2 = [number, number];
type Util = { m: Malla; suelo: (x: number, z: number) => number; palo: (x: number, z: number, h: number, g?: number) => void; hacia: (x: number, z: number, h: P2) => Pared; dorso: (P: Pared, q: P2[], d?: number) => void; segs?: unknown };
const TINTA = '#17171a', CLARO = '#eeeeea', AZUL = '#1f4fb4', ROJO = '#c8202e', CARA = 0.05, DIBUJO = 0.053;

/** Contorno con las esquinas redondeadas. */
const romo = (q: P2[], r: number, n = 5): P2[] => q.flatMap((v, k) => {
  const a = q[(k + q.length - 1) % q.length], b = q[(k + 1) % q.length], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), A: P2 = [v[0] + ((a[0] - v[0]) / la) * r, v[1] + ((a[1] - v[1]) / la) * r], B: P2 = [v[0] + ((b[0] - v[0]) / lb) * r, v[1] + ((b[1] - v[1]) / lb) * r];
  return Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n, u = 1 - t; return [u * u * A[0] + 2 * u * t * v[0] + t * t * B[0], u * u * A[1] + 2 * u * t * v[1] + t * t * B[1]]; });
});

export function senales({ m, suelo, palo, hacia, dorso }: Util) {
  /** Cara plana, con un hueco si se pide: la pieza de dentro encaja justo en él. */
  const cara = (P: Pared, q: P2[], c: string, d = CARA, hueco?: P2[]) => { const V = (l: P2[]) => l.map((v) => new Vector2(...v)), t = hueco ? [...q, ...hueco] : q; for (const f of ShapeUtils.triangulateShape(V(q), hueco ? [V(hueco)] : [])) { const [a, b, e] = f.map((i) => P.en(t[i][0], t[i][1], d)); m.tri(a, b, e, c, [P.nx, 0, P.nz]); } };
  /** Chapa: dorso gris, canto doblado y dos abrazaderas al poste. */
  const chapa = (P: Pared, q: P2[], y0: number, y1: number) => { dorso(P, q, 0.034); m.con(MAT.metal, () => {
    q.forEach((a, k) => { const b = q[(k + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l, v = -(b[0] - a[0]) / l; m.quad(P.en(a[0], a[1], 0.034), P.en(b[0], b[1], 0.034), P.en(b[0], b[1], CARA), P.en(a[0], a[1], CARA), '#b9bdbf', [P.ux * u, v, P.uz * u]); });
    for (const y of [y0, y1]) { P.caja(m, -0.055, 0.055, y - 0.018, y + 0.018, -0.045, 0.034, '#8b9093'); for (const s of [-0.045, 0.045]) P.caja(m, s - 0.007, s + 0.007, y - 0.007, y + 0.007, -0.055, -0.045, '#5f6467'); } }); };
  /** Peatón caminando, calcado de la señal de la esquina del 17. (cx, cy): centro del dibujo; e: metros por punto. */
  const figura = (P: Pared, cx: number, cy: number, e: number, cebra: boolean) => {
    const f = (l: P2[]): P2[] => l.map(([a, b]) => [cx + (a - 300) * e, cy + (333 - b) * e]);
    cara(P, f(Array.from({ length: 18 }, (_, k): P2 => [300 + 19 * Math.cos((k / 18) * Math.PI * 2), 205 + 19 * Math.sin((k / 18) * Math.PI * 2)])), TINTA, DIBUJO);
    cara(P, romo(f([[286, 236], [318, 236], [342, 258], [361, 284], [360, 319], [346, 319], [343, 293], [324, 278], [322, 325], [336, 362], [352, 418], [332, 422], [316, 380], [300, 350], [284, 384], [262, 424], [242, 416], [262, 376], [280, 330], [282, 284], [240, 326], [228, 316], [262, 272]]), 4.4 * e, 2), TINTA, DIBUJO);
    if (cebra) for (const [a, b, w] of [[177, 152, 12], [213, 197, 13], [262, 240, 16], [287, 275, 14], [318, 324, 14], [343, 358, 16], [391, 404, 13], [427, 449, 12]]) cara(P, f([[a - w / 2, 394], [a + w / 2, 394], [b + w / 2, 460], [b - w / 2, 460]]), TINTA, DIBUJO);
  };
  /** Paso de peatones: borde blanco, fondo azul y triángulo centrado, con el mismo margen azul arriba y a los lados. */
  const paso = (x: number, z: number, cam: P2, h = 2.3) => {
    palo(x, z, h + 0.27); const P = hacia(x, z, cam), y = suelo(x, z) + h, cu = (r: number, e: number) => romo([[-r, y - r], [r, y - r], [r, y + r], [-r, y + r]], e), F = cu(0.3, 0.035), A = cu(0.278, 0.022), T: P2[] = romo([[-0.262, y - 0.19], [0.262, y - 0.19], [0, y + 0.262]], 0.012, 3);
    chapa(P, F, y - 0.17, y + 0.17);
    m.con(MAT.plastico, () => { cara(P, F, CLARO, CARA, A); cara(P, A, AZUL, CARA, T); cara(P, T, CLARO); figura(P, 0, y - 0.018, 0.00122, true); });
  };
  /** Triángulo de peligro: filo blanco, orla roja y fondo blanco. */
  const peligro = (P: Pared, y: number, a: number) => { const H = a * 1.732, t = (e: number): P2[] => [[-a + e * 1.732, y + e], [a - e * 1.732, y + e], [0, y + H - 2 * e]], F = romo(t(0), 0.06), R = romo(t(0.008), 0.055), B = romo(t(0.075), 0.02); chapa(P, F, y + 0.1, y + H * 0.55); m.con(MAT.plastico, () => { cara(P, F, CLARO, CARA, R); cara(P, R, ROJO, CARA, B); cara(P, B, CLARO); }); };
  /** Resalto (P-15a). */
  const resalto = (P: Pared, y: number, a: number) => { peligro(P, y, a); m.con(MAT.plastico, () => cara(P, [[-0.19, y + 0.122], [0.19, y + 0.122], [0.19, y + 0.178], [0.105, y + 0.178], ...Array.from({ length: 11 }, (_, k): P2 => { const t = ((k + 1) / 12) * Math.PI; return [0.105 * Math.cos(t), y + 0.178 + 0.062 * Math.sin(t)]; }), [-0.105, y + 0.178], [-0.19, y + 0.178]], TINTA, DIBUJO)); };
  /** Peligro por peatones (P-20). */
  const peatones = (P: Pared, y: number, a: number) => { peligro(P, y, a); m.con(MAT.plastico, () => figura(P, 0, y + 0.23, 0.00125, false)); };
  return { paso, peligro, resalto, peatones };
}
