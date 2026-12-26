/** Cierre de Carretera 45: portón corredero, puerta de paso, murete con reja, patio con escalones y muro alto de la terraza.
 *  Trazado de la foto aérea del IGN y de Street View (marzo de 2025); alturas estimadas en esa foto. */
import { azar } from '../datos';
import type { Segmento } from './edificios';
import type { Util } from './entradapueblo';
import { MURO45 } from './entradasuelo';
import { plano } from './lamina';
import { MAT, type Malla, matiz, type V3 } from './malla';
import { Plano } from './mon/taller';
import type { Pared } from './pared';
import { arbusto } from './piezas';
import { ShapeUtils, Vector2 } from 'three';

type P2 = [number, number];
const NEGRO = '#1d1f23', PIEDRA = '#7c7f7f', LOSA = '#8c6a55';

export function carretera45(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[], { frente, hacia }: Util) {
  const firme = (l: P2[], h: number, mat: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(l.map((p) => new Vector2(...p)), [])) plano('detalles', l[i], l[j], l[k], h, mat, c); };
  // Rampa de hormigón hasta el asfalto, con el borde quebrado, y solera del patio.
  firme([[113.1, 164.2], [118.6, 167.1], [123.9, 169.8], [123.6, 170.6], [121.2, 169.6], [120.2, 169.9], [119.4, 169.3], [118, 169.4], [116.6, 168.6], [115.2, 168.2], [113.6, 167.6], [112.2, 166.8], [112.1, 165.2]], 0.115, MAT.hormigon, '#a69984');
  firme([[113, 163], [116.9, 164.7], [117.9, 165.2], [122.6, 167.3], [123.9, 169.8], [118.6, 167.1], [113.3, 164.4]], 0.12, MAT.baldosa, '#9c7a64');

  const A: P2 = [113.85, 164.7], B: P2 = MURO45[0], F = frente(A, B), y = (s: number) => { const p = F.en(s, 0, 0); return suelo(p[0], p[2] + 0.35); };
  /** Pieza que sigue la pendiente: base y alto medidos desde el suelo de cada extremo. */
  const tira = (P: Pared, s0: number, s1: number, a0: number, a1: number, b0: number, b1: number, v0: number, v1: number, c: string) => {
    const e = P.en.bind(P), N: V3 = [P.nx, 0, P.nz];
    for (const [v, k] of [[v1, 1], [v0, -1]]) m.quad(e(s0, a0, v), e(s1, b0, v), e(s1, b1, v), e(s0, a1, v), c, [N[0] * k, 0, N[2] * k]);
    m.quad(e(s0, a1, v0), e(s1, b1, v0), e(s1, b1, v1), e(s0, a1, v1), c, [0, 1, 0]); m.quad(e(s0, a0, v0), e(s1, b0, v0), e(s1, b0, v1), e(s0, a0, v1), c, [0, -1, 0]);
    m.quad(e(s0, a0, v0), e(s0, a0, v1), e(s0, a1, v1), e(s0, a1, v0), c, [-P.ux, 0, -P.uz]); m.quad(e(s1, b0, v1), e(s1, b0, v0), e(s1, b1, v0), e(s1, b1, v1), c, [P.ux, 0, P.uz]);
  };
  const obra = (P: Pared, f: () => void) => { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; f(); m.marco = null; };
  /** Pilar de piedra, cara a cara: con un solo aparejo los costados salían a rayas. */
  const fuste = (s: number, w: number, g: number, h: number) => { const e = (a: number, v: number): P2 => { const p = F.en(s + a, 0, v); return [p[0], p[2]]; }, r = [e(-w / 2, w / 2), e(w / 2, w / 2), e(w / 2, -w / 2), e(-w / 2, -w / 2)]; r.forEach((a, k) => { const Q = new Plano(a, r[(k + 1) % 4], g); Q.con(m, 2, () => Q.rect(m, 0, Q.L, -0.4, h, 0, PIEDRA)); }); };
  const pilar = (s: number, h: number, w = 0.42) => { const g = y(s); fuste(s, w, g, h); m.con(MAT.losa, () => F.caja(m, s - w / 2 - 0.04, s + w / 2 + 0.04, g + h, g + h + 0.05, -w / 2 - 0.04, w / 2 + 0.04, LOSA)); };
  /** Hoja de reja negra; `chapa` es la parte ciega de abajo, de lamas verticales. */
  const hoja = (P: Pared, s0: number, s1: number, g0: number, g1: number, h: number, chapa: number, paso = 0.125) => m.con(MAT.metal, () => {
    const g = (s: number) => g0 + ((g1 - g0) * (s - s0)) / (s1 - s0), t = (a: number, b: number, v: number) => tira(P, s0, s1, g0 + a, g0 + b, g1 + a, g1 + b, -v, v, NEGRO);
    t(0.04, 0.09, 0.025); t(h - 0.05, h, 0.025); if (chapa) { t(0.09, chapa, 0.008); t(chapa, chapa + 0.04, 0.025); }
    const n = Math.max(2, Math.round((s1 - s0) / paso)); for (let k = 0; k <= n; k++) { const s = s0 + ((s1 - s0) * k) / n, w = k % n ? 0.009 : 0.025; P.caja(m, s - w, s + w, g(s) + 0.04, g(s) + h, -w, w, NEGRO); }
  });
  const S2 = 5.35, S3 = 7.4, SF = F.L;
  pilar(0, 2.05); pilar(S2, 2.0); pilar(S3, 2.0, 0.36);
  hoja(F, 0.24, S2 - 0.24, y(0.24), y(S2 - 0.24), 1.85, 0.95); hoja(F, S2 + 0.26, S3 - 0.22, y(S2 + 0.3), y(S3 - 0.3), 1.8, 0.8);
  // Buzón verde junto a la puerta de paso.
  m.con(MAT.metal, () => F.caja(m, S3 - 0.12, S3 + 0.14, y(S3) + 1.2, y(S3) + 1.58, 0.18, 0.3, '#4f8a63'));
  // Murete con albardilla y reja, y pilar alto donde empieza la terraza.
  { const a = S3 + 0.18, b = SF - 0.2, ga = y(a), gb = y(b); obra(F, () => tira(F, a, b, ga - 0.4, ga + 0.85, gb - 0.4, gb + 0.6, -0.14, 0.14, PIEDRA)); m.con(MAT.losa, () => tira(F, a, b, ga + 0.85, ga + 0.91, gb + 0.6, gb + 0.66, -0.18, 0.18, LOSA)); hoja(F, a, b, ga + 0.87, gb + 0.62, 0.95, 0); }
  const cima = suelo(B[0] + 0.6, B[1] - 0.6); { const g = y(SF); fuste(SF, 0.46, g, cima + 1.05 - g); m.con(MAT.losa, () => F.caja(m, SF - 0.26, SF + 0.26, cima + 1.05, cima + 1.1, -0.26, 0.26, '#8b8a84')); }
  // Muro de contención de la terraza, a plomo sobre la cuneta; encima, postes finos con alambre y hiedra al principio.
  { const G = frente(...MURO45), N = 9, g = (s: number) => { const p = G.en(s, 0, 0.35); return suelo(p[0], p[2]); }, c = (s: number) => cima + 0.12 + (0.5 * s) / G.L;
    obra(G, () => { for (let k = 0; k < N; k++) { const a = (G.L * k) / N, b = (G.L * (k + 1)) / N; tira(G, a, b, g(a) - 0.5, c(a), g(b) - 0.5, c(b), -0.3, 0, PIEDRA); } });
    m.con(MAT.losa, () => tira(G, 0, G.L, c(0), c(0) + 0.06, c(G.L), c(G.L) + 0.06, -0.33, 0.03, '#8b8a84'));
    m.con(MAT.metal, () => { for (let k = 1; k <= 8; k++) { const s = (G.L * k) / 8; G.caja(m, s - 0.02, s + 0.02, c(s), c(s) + 1, -0.17, -0.13, '#4a4d50'); } for (const h of [0.5, 0.95]) tira(G, 0.2, G.L, c(0) + h, c(0) + h + 0.008, c(G.L) + h, c(G.L) + h + 0.008, -0.154, -0.146, '#6d7072'); });
    for (let k = 0; k < 8; k++) { const s = 0.5 + k * 0.62, p = G.en(s, 0, -0.12 + 0.12 * azar(k * 3)); arbusto(m, p[0], c(s) + 0.22 + 0.2 * azar(k * 7), p[2], 0.34 + 0.12 * azar(k * 5), ['#33482a', '#42592f', '#2b3d25']); }
    segs.push([...MURO45[0], ...MURO45[1]]); }
  // Cierre del fondo del patio: puerta negra junto a la casa y muro con reja hasta el pilar alto.
  { const C: P2 = [122.65, 167.35], Q = frente([C[0], C[1]], [B[0] - 0.05, B[1] - 0.2]), g = suelo(122.4, 168.4) + 0.1; hoja(Q, 0.05, 0.95, g, g, 1.65, 0.6); obra(Q, () => Q.caja(m, 1, Q.L, g - 0.6, cima - 0.7, -0.15, 0.15, PIEDRA)); hoja(Q, 1.02, Q.L - 0.05, cima - 0.72, cima - 0.72, 1.35, 0); segs.push([...C, ...B]); }
  // Escalones de baldosa del patio, que suben hacia esa puerta, y macetón de barrica con su conífera.
  { const P = frente([118.7, 166.35], [122.5, 168.2]), n = 5, a = suelo(118.7, 166.35) + 0.12, b = suelo(122.5, 168.2) + 0.12; for (let k = 0; k < n; k++) { const h = a + ((b - a) * (k + 1)) / n, s = (P.L * k) / n; m.con(MAT.baldosa, () => P.caja(m, s, P.L, h - (b - a) / n - 0.05, h, -0.55, 0.55, matiz('#96624a', azar(k), 0.06).getStyle())); } }
  { const [x, z] = [117.15, 165.75], g = suelo(x, z) + 0.12, P = hacia(x, z, [110, 170]); m.con(MAT.madera, () => { for (let k = 0; k < 10; k++) { const t = (k / 10) * 6.2832, u = ((k + 1) / 10) * 6.2832, q = (w: number, r: number, h: number): V3 => [x + Math.cos(w) * r, g + h, z + Math.sin(w) * r], N: V3 = [Math.cos((t + u) / 2), 0, Math.sin((t + u) / 2)]; m.quad(q(t, 0.27, 0), q(u, 0.27, 0), q(u, 0.33, 0.42), q(t, 0.33, 0.42), k % 2 ? '#6b4c38' : '#75553f', N); m.tri(q(t, 0.31, 0.38), q(u, 0.31, 0.38), [x, g + 0.38, z], '#4a3b2c', [0, 1, 0]); } }); void P;
    for (const [h, r] of [[0.62, 0.27], [0.88, 0.22], [1.1, 0.14]]) arbusto(m, x, g + h, z, r, ['#4d5f2c', '#66773a', '#3d4f27']); segs.push([x - 0.3, z, x + 0.3, z], [x, z - 0.3, x, z + 0.3]); }
  segs.push([...A, ...B]);
}
