/** Lo que rodea la ermita de Santa María: poste con farol, postes de la valla del campo de levante, albardilla blanca con barra negra y afloramiento de roca.
 *  Todo sale de la foto de dron de Wikimedia Commons (julio de 2025, CC BY-SA 4.0); los sitios se han calculado desde esa foto y la ortofoto, con uno o dos metros de margen. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { poste } from '../piezas';
import { al, Plano, tono, tubo } from './obra';

type Suelo = (x: number, z: number) => number;
/** Muro bajo del campo: del rincón de arriba a la esquina y, por la calle, hasta el final. */
export const MURO: [number, number][] = [[-86.4, -308.4], [-84.7, -302], [-62.3, -305.9]];

export function entornoErmita(m: Malla, suelo: Suelo, segs: Segmento[]) {
  // Poste de madera con farol blanco, dentro del campo.
  { const x = -70, z = -335, y = suelo(x, z); m.con(MAT.madera, () => tubo(m, [[x, y - 0.4, z], [x + 0.03, y + 3, z], [x + 0.1, y + 6.1, z + 0.03]], 0.1, '#5a4433', 9, 0.075)); m.con(MAT.metal, () => { tubo(m, [[x + 0.1, y + 5.7, z], [x - 0.12, y + 5.95, z + 0.2], [x - 0.2, y + 5.95, z + 0.36]], 0.022, '#3a3b3c', 6); poste(m, x - 0.2, z + 0.4, y + 5.72, y + 6.2, 0.24, '#e6e8e8'); poste(m, x - 0.2, z + 0.4, y + 6.2, y + 6.25, 0.3, '#4a4d4f'); }); segs.push([x - 0.1, z, x + 0.1, z]); }
  // Postes de la valla, con tubo blanco, al pie de la línea de árboles.
  for (const [z, h, blanco] of [[-322, 1.25, 1], [-325.7, 1.3, 1], [-329.6, 1.2, 1], [-335.8, 1.15, 1], [-339, 1.35, 1], [-342.5, 1.1, 1], [-347, 1.4, 0]]) { const x = -64.8 + 0.4 * (al(z) - 0.5), y = suelo(x, z), i = 0.06 * (al(z * 3) - 0.5); m.con(blanco ? MAT.plastico : MAT.madera, () => tubo(m, [[x, y - 0.3, z], [x + i, y + h, z + i]], blanco ? 0.055 : 0.045, blanco ? '#d5dadb' : '#8a7c68', 7)); if (blanco) m.con(MAT.madera, () => tubo(m, [[x + i * 0.9, y + h - 0.05, z + i * 0.9], [x + i, y + h + 0.09, z + i]], 0.035, '#8a7c68', 6)); }
  // Albardilla de hormigón blanco sobre el muro de piedra; en el lado de la calle, barra negra sobre pies derechos.
  for (let k = 0; k + 1 < MURO.length; k++) {
    const P = new Plano(MURO[k], MURO[k + 1], 0, -99), n = Math.max(2, Math.round(P.L / 2.2)), y = (s: number) => { const p = P.en(s, 0, 0); return suelo(p[0], p[2]) + 0.8; };
    m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) { const a = (P.L * i) / n - (i ? 0 : 0.2), b = (P.L * (i + 1)) / n + (i + 1 < n ? 0 : 0.2), q = (s: number, h: number, v: number): V3 => P.en(s, y(s) + h, v), c = tono('#d6d3ca', al(i * 3.1 + k), 0.07); m.quad(q(a, 0.12, -0.23), q(b, 0.12, -0.23), q(b, 0.12, 0.23), q(a, 0.12, 0.23), c, [0, 1, 0]); for (const g of [-1, 1]) m.quad(q(a, -0.03, 0.23 * g), q(b, -0.03, 0.23 * g), q(b, 0.12, 0.23 * g), q(a, 0.12, 0.23 * g), '#c6c3ba', P.dir(0, 0, g)); for (const [s, g] of [[a, -1], [b, 1]]) m.quad(q(s, -0.03, -0.23), q(s, -0.03, 0.23), q(s, 0.12, 0.23), q(s, 0.12, -0.23), '#c6c3ba', P.dir(g, 0, 0)); } });
    if (k === 1) m.con(MAT.metal, () => { const N = 9, s0 = 1.7, e = (P.L - s0 - 0.4) / N, p = (i: number, h: number): V3 => P.en(s0 + e * i, y(s0 + e * i) + 0.12 + h, 0); for (let i = 0; i <= N; i++) tubo(m, [p(i, -0.02), p(i, 0.5)], 0.045, '#232425', 7); for (let i = 0; i < N; i++) tubo(m, [p(i, 0.34), p(i + 1, 0.34)], 0.022, '#232425', 6); });
  }
  // Afloramiento de roca al noroeste, como en la foto: corro de bloques angulosos y grises, muy juntos y medio enterrados. Cada bloque sale de cortar una bola con planos y limarle las aristas.
  const N3 = (x: number, y: number, z: number) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (t: number) => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), c = s(z - k), h = (p: number, q: number, r: number) => al((i + p) * 12.99 + (j + q) * 78.23 + (k + r) * 37.72), l = (p: number, q: number, t: number) => p + (q - p) * t; return l(l(l(h(0, 0, 0), h(1, 0, 0), a), l(h(0, 1, 0), h(1, 1, 0), a), b), l(l(h(0, 0, 1), h(1, 0, 1), a), l(h(0, 1, 1), h(1, 1, 1), a), b), c) - 0.5; };
  const TONOS = ['#6d6f6d', '#797a75', '#626460'];
  new Plano([-141, -320], [-136, -320], 0, -99).con(m, 55, () => { [[-139.2, -320.7, 0.95, 0.62, 0.5, 0.3], [-137.9, -320.9, 0.8, 0.5, 0.56, 1.0], [-138.5, -319.8, 0.7, 0.5, 0.34, 2.2], [-139.9, -319.9, 0.72, 0.46, 0.3, 0.7], [-137.3, -320, 0.55, 0.42, 0.36, 1.9], [-139.1, -319.2, 0.5, 0.32, 0.2, 0.2], [-140.6, -320.6, 0.46, 0.34, 0.22, 1.3], [-138, -319, 0.36, 0.26, 0.17, 2.7]].forEach(([x, z, a, b, h, g], sem) => {
    const y = suelo(x, z), NA = a > 0.6 ? 26 : 18, NF = a > 0.6 ? 11 : 8, cg = Math.cos(g), sg = Math.sin(g), r = (k: number) => al(sem * 31.7 + k * 5.3);
    // Planos de corte: cinco costados de rumbo y desplome propios, la cara de arriba ladeada y un chaflán.
    const C: [number, number, number, number][] = []; for (let k = 0; k < 5; k++) { const t = k * 1.2566 + (r(k) - 0.5) * 0.9, e = 0.1 + 0.34 * r(k + 9), c = Math.cos(e); C.push([Math.cos(t) * c, Math.sin(e), Math.sin(t) * c, 0.72 + 0.2 * r(k + 20)]); } C.push([(r(30) - 0.5) * 0.55, 0.92, (r(31) - 0.5) * 0.55, 0.66 + 0.16 * r(32)]); { const t = r(33) * 6.28; C.push([Math.cos(t) * 0.68, 0.73, Math.sin(t) * 0.68, 0.76]); }
    const v = (i: number, j: number): V3 => { const t = ((i % NA) * 6.28319) / NA, f = j === NF ? 1.5708 : (j / NF) * 1.62 - 0.12, D = [Math.cos(t) * Math.max(0, Math.cos(f)), Math.sin(f), Math.sin(t) * Math.max(0, Math.cos(f))]; let s = 1.02; for (const p of C) { const q = p[0] * D[0] + p[1] * D[1] + p[2] * D[2]; if (q > 0.05) s = Math.min(s, p[3] / q); }
      const X = D[0] * s, Y = D[1] * s, Z = D[2] * s, k = sem * 7.7, G = 1 + 0.16 * N3(X * 2.4 + k, Y * 2.4, Z * 2.4) + 0.09 * N3(X * 6 + k, Y * 7, Z * 6) + 0.045 * N3(X * 14 + k, Y * 16, Z * 14), px = X * a * G, pz = Z * b * G; return [x + px * cg - pz * sg, y + (Y * G * 1.3 - 0.12) * h, z + px * sg + pz * cg]; };
    const Q = Array.from({ length: NF + 1 }, (_, j) => Array.from({ length: NA }, (_, i) => v(i, j))), en = (i: number, j: number) => Q[Math.max(0, Math.min(NF, j))][(i + NA) % NA];
    const NO = Q.map((l, j) => l.map((c, i): V3 => { if (j === NF) return [0, 1, 0]; const p = en(i - 1, j), q = en(i + 1, j), u = en(i, j - 1), t = en(i, j + 1), A = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], B = [t[0] - u[0], t[1] - u[1], t[2] - u[2]], n: V3 = [A[2] * B[1] - A[1] * B[2], A[0] * B[2] - A[2] * B[0], A[1] * B[0] - A[0] * B[1]], s = (n[0] * (c[0] - x) + n[1] * 0.3 + n[2] * (c[2] - z) < 0 ? -1 : 1) / (Math.hypot(n[0], n[1], n[2]) || 1); return [n[0] * s, n[1] * s, n[2] * s]; }));
    const K = tono(TONOS[sem % 3], r(40), 0.12);
    for (let j = 0; j < NF; j++) for (let i = 0; i < NA; i++) { const k = (i + 1) % NA; m.triS(Q[j][i], Q[j][k], Q[j + 1][k], NO[j][i], NO[j][k], NO[j + 1][k], K); if (j + 1 < NF) m.triS(Q[j][i], Q[j + 1][k], Q[j + 1][i], NO[j][i], NO[j + 1][k], NO[j + 1][i], K); }
  }); });
}
