/** Taludes del campo de fútbol: malla fina (1,25 m) sobre el relieve del IGN, calculada en scripts/terreno_detalle.py. */
import { registrarSuelo, type Datos } from '../datos';
import { Malla, MAT, type V3 } from './malla';
import C from './campo.json';

const V = C.v as (number | null)[], cota = (i: number, j: number) => (i < 0 || j < 0 || i >= C.nx || j >= C.nz ? null : V[j * C.nx + i]);
function altura(x: number, z: number): number | null {
  const u = (x - C.x0) / C.paso, w = (z - C.z0) / C.paso, i = Math.floor(u), j = Math.floor(w), fx = u - i, fz = w - j, a = cota(i, j), b = cota(i + 1, j), c = cota(i, j + 1), e = cota(i + 1, j + 1);
  if (a === null || b === null || c === null || e === null) return null;
  return ((a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + e * fx) * fz) / 100;
}
export function sueloCampo(d: Datos) {
  const lim = 0.01; registrarSuelo(d, { x0: C.x0 + lim, z0: C.z0 + lim, x1: C.x0 + (C.nx - 1) * C.paso - lim, z1: C.z0 + (C.nz - 1) * C.paso - lim, dentro: (x, z) => altura(x, z) !== null, y: (x, z) => altura(x, z) ?? 0, paso: 1 });
}
export function mallaCampo(): Malla {
  const m = new Malla(), P = (i: number, j: number): V3 => [C.x0 + i * C.paso, cota(i, j)! / 100, C.z0 + j * C.paso];
  const N = (i: number, j: number): V3 => { const h = (a: number, b: number) => cota(i + a, j + b) ?? cota(i, j)!; return [(h(-1, 0) - h(1, 0)) / 200 / C.paso, 1, (h(0, -1) - h(0, 1)) / 200 / C.paso].map((q, _, l) => q / Math.hypot(...l)) as V3; };
  m.con(MAT.terron, () => { for (let j = 0; j + 1 < C.nz; j++) for (let i = 0; i + 1 < C.nx; i++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], h = q.map(([a, b]) => cota(a, b)); if (h.some((v) => v === null)) continue;
    const n = q.map(([a, b]) => N(a, b)), s = [0, 1, 2, 3].reduce((t, k): V3 => [t[0] + n[k][0], t[1] + n[k][1], t[2] + n[k][2]], [0, 0, 0] as V3), p = q.map(([a, b]) => P(a, b));
    m.quad(p[0], p[3], p[2], p[1], '#8d7358', s);
  } });
  return m;
}
