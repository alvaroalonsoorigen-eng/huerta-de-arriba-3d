/** Casa de los balcones con flores, detrás de la fuente (San Pedro 3): tiestos en la barandilla y los dos aligustres del patio. Fotos del Catastro (2015) y de la familia (agosto de 2021). */
import { MAT, type Malla } from './malla';
import { arbusto, type Suelo } from './piezas';
import { al, type P2, Plano, tubo } from './mon/obra';
export function casaFlores(m: Malla, suelo: Suelo) {
  const A: P2 = [-36, -95.6], B: P2 = [-33.4, -88.1], g = Math.max(suelo(-36.6, -94.6), suelo(-34.4, -88.4)), P = new Plano(A, B, g), H = 3.2;
  for (let k = 0; k < 11; k++) { const s = 1.85 + k * 0.47 + 0.08 * al(k), v = 0.93, q = P.en(s, H + 0.3, v); m.con(MAT.barro, () => P.caja(m, s - 0.1, s + 0.1, H, H + 0.18, v - 0.1, v + 0.1, '#b0603f', 0.02)); m.con(MAT.hoja, () => arbusto(m, q[0], q[1], q[2], 0.17 + 0.05 * al(k + 4), k % 3 === 1 ? ['#e9e4ea', '#cfa3cf', '#587a3e'] : k % 3 ? ['#c4243a', '#d8405a', '#4f7337'] : ['#c4243a', '#4a6d34', '#5d8242'])); }
  for (const [x, z, r] of [[-38.1, -96.6, 1.35], [-35, -87.9, 1.15]]) { const y = suelo(x, z); m.con(MAT.madera, () => { tubo(m, [[x, y - 0.1, z], [x + 0.06, y + 1.1, z], [x, y + 2.1, z + 0.05]], 0.09, '#6d6252', 7); });
    m.con(MAT.hoja, () => { for (let k = 0; k < 9; k++) { const a = k * 2.4, f = k ? 0.55 : 0; arbusto(m, x + Math.cos(a) * r * f, y + 2.1 + (k / 8) * r * 1.6, z + Math.sin(a) * r * f, r * (0.72 - 0.03 * k), ['#4c6b35', '#5f7f41', '#3d592c', '#6d8a4b']); } }); }
}
