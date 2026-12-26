/** Suelos levantados de la entrada: el jardín de la casa 002400300, llano y sostenido por un ribazo, y la terraza de hierba tras el muro de Carretera 45.
 *  Contornos de la foto aérea del IGN; alturas estimadas en Street View (marzo de 2025). El relieve del IGN, con un punto cada 5 m, no llega a dibujarlos. */
import { alturaTerreno, azar, dentro, registrarSuelo, type Datos } from '../datos';

type P2 = [number, number];
/** Pie del ribazo, de la esquina del camino al portón. */
export const PIE: P2[] = [[197.5, 202.2], [197.4, 205.2], [198.1, 207.6], [198.7, 208.9], [199.5, 211], [200.9, 213.2], [202.8, 214.9], [205, 215.9], [206.9, 216.5], [208.3, 215.8], [209.2, 214.6]];
const JARDIN = [...PIE.flat(), 211, 209.5, 211.4, 203, 206, 207.8, 198.5, 202, 198.1, 201.7], LLANO = 8.4;
/** Distancia al pie del ribazo y posición a lo largo de él. */
export function alPie(x: number, z: number): [number, number] {
  let m = 1e9, u = 0, acc = 0;
  for (let k = 0; k + 1 < PIE.length; k++) { const [a, b] = [PIE[k], PIE[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (L * L))), d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z); if (d < m) { m = d; u = acc + t * L; } acc += L; }
  return [m, u];
}
const bache = (x: number, z: number) => { const i = Math.floor(x / 0.7), j = Math.floor(z / 0.7), f = x / 0.7 - i, g = z / 0.7 - j, q = (a: number, b: number) => azar((i + a) * 57 + (j + b) * 131), s = (t: number) => t * t * (3 - 2 * t); return (q(0, 0) * (1 - s(f)) + q(1, 0) * s(f)) * (1 - s(g)) + (q(0, 1) * (1 - s(f)) + q(1, 1) * s(f)) * s(g); };
/** Terraza de hierba: contra el muro va de 6,1 a 6,6 m y muere en la ladera. */
export const MURO45: [P2, P2] = [[123.9, 169.85], [143, 179.8]];
const TERRAZA = [123.75, 169.7, 122.75, 167.3, 125.4, 163.7, 129, 159.4, 131.5, 161, 134.8, 165, 138.8, 170, 142, 174, 143.4, 177.5, 143.1, 179.7];

export function sueloEntrada(d: Datos) {
  const pon = (p: number[], y: (x: number, z: number) => number) => { const xs = p.filter((_, k) => k % 2 === 0), zs = p.filter((_, k) => k % 2 === 1); registrarSuelo(d, { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), dentro: (x, z) => dentro(x, z, p), y: (x, z) => Math.max(alturaTerreno(d, x, z), y(x, z)) }); };
  pon(JARDIN, (x, z) => { const [e] = alPie(x, z), t = Math.max(0, Math.min(1, (e - 0.3) / 1.6)), s = t < 0.5 ? 1.5 * t : 0.75 + 0.25 * Math.sin((t - 0.5) * Math.PI), g = alturaTerreno(d, x, z); return g + (LLANO - g) * s + (bache(x, z) - 0.5) * 0.22 * Math.sin(Math.PI * t); });
  const [a, b] = MURO45, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  pon(TERRAZA, (x, z) => 6.1 + (0.5 * ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1]))) / (L * L));
}
