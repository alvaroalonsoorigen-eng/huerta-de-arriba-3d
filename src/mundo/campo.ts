/** Taludes del campo de fútbol: malla fina (1,25 m) sobre el relieve del IGN, calculada en scripts/terreno_detalle.py. */
import { Color } from 'three';
import { registrarSuelo, type Datos } from '../datos';
import { Malla, MAT, type V3 } from './malla';
import C from './campo.json';

const V = C.v as (number | null)[], cota = (i: number, j: number) => (i < 0 || j < 0 || i >= C.nx || j >= C.nz ? null : V[j * C.nx + i]);
function altura(x: number, z: number): number | null {
  const u = (x - C.x0) / C.paso, w = (z - C.z0) / C.paso, i = Math.min(Math.floor(u), C.nx - 2), j = Math.min(Math.floor(w), C.nz - 2), fx = u - i, fz = w - j, nodo = Number.isInteger(u) && Number.isInteger(w) ? cota(u, w) : null; if (nodo !== null) return nodo / 100; const a = cota(i, j), b = cota(i + 1, j), c = cota(i, j + 1), e = cota(i + 1, j + 1);
  if (a === null || b === null || c === null || e === null) return null;
  return ((a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + e * fx) * fz) / 100;
}
export function sueloCampo(d: Datos) {
  registrarSuelo(d, { x0: C.x0, z0: C.z0, x1: C.x0 + (C.nx - 1) * C.paso, z1: C.z0 + (C.nz - 1) * C.paso, dentro: (x, z) => altura(x, z) !== null, y: (x, z) => altura(x, z) ?? 0, paso: C.paso });
}
/** Hormigón de la entrada (detalles.ts): debajo, la malla se hunde un palmo para no asomar en dientes por el borde. */
const ENTRADA: [number, number][] = [[-316, 149], [-297, 148.6], [-303.5, 151], [-305.6, 158.6], [-312.6, 160.3], [-314.6, 158], [-314.9, 154], [-315.1, 151]];
const enEntrada = (x: number, z: number) => { let c = false; for (let i = 0, j = ENTRADA.length - 1; i < ENTRADA.length; j = i++) { const [a, b] = ENTRADA[i], [e, f] = ENTRADA[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) c = !c; } return c; };
export function mallaCampo(): Malla {
  const m = new Malla(), P = (i: number, j: number): V3 => { const x = C.x0 + i * C.paso, z = C.z0 + j * C.paso; return [x, cota(i, j)! / 100 - (enEntrada(x, z) ? 0.2 : [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => enEntrada(x + a * 1.5, z + b * 1.5)) ? 0.08 : 0), z]; };
  const N = (i: number, j: number): V3 => { const h = (a: number, b: number) => cota(i + a, j + b) ?? cota(i, j)!; return [(h(-1, 0) - h(1, 0)) / 200 / C.paso, 1, (h(0, -1) - h(0, 1)) / 200 / C.paso].map((q, _, l) => q / Math.hypot(...l)) as V3; };
  // Cuánto se parece cada punto al prado de fuera: del todo en el borde de la malla y en lo llano, nada en el talud. Lo lee el sombreador en el azul del color.
  const TALUD = new Color('#8d7358'), PRADO = new Color('#80766a'), ANCHO = 7, s01 = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
  const tono = (i: number, j: number): Color => { let e = ANCHO; for (let a = -ANCHO; a <= ANCHO; a++) for (let b = -ANCHO; b <= ANCHO; b++) if (cota(i + a, j + b) === null) e = Math.min(e, Math.hypot(a, b) - 1); const n = N(i, j)[1]; return TALUD.clone().lerp(PRADO, 1 - s01(e / (ANCHO - 1)) * s01((0.985 - n) / 0.07)); };
  const tonos = new Map<number, Color>(), T = (i: number, j: number) => tonos.get(j * C.nx + i) ?? tonos.set(j * C.nx + i, tono(i, j)).get(j * C.nx + i)!;
  m.con(MAT.terron, () => { for (let j = 0; j + 1 < C.nz; j++) for (let i = 0; i + 1 < C.nx; i++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], h = q.map(([a, b]) => cota(a, b)); if (h.some((v) => v === null)) continue;
    const n = q.map(([a, b]) => N(a, b)), s = [0, 1, 2, 3].reduce((t, k): V3 => [t[0] + n[k][0], t[1] + n[k][1], t[2] + n[k][2]], [0, 0, 0] as V3), p = q.map(([a, b]) => P(a, b));
    const k = q.map(([a, b]) => T(a, b)); m.triC(p[0], p[3], p[2], [k[0], k[3], k[2]], s); m.triC(p[0], p[2], p[1], [k[0], k[2], k[1]], s);
  } });
  return m;
}
