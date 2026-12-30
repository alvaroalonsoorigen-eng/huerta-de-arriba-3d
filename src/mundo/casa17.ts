/** Carretera de Neila 17 y 19: piedra vista de la esquina, bajante, contador, cable y placas. Medidas tomadas de la foto del Catastro (2015), la de la familia y Street View (marzo de 2025). */
import { MAT, type Malla } from './malla';
import { LABRADA, type P2, Plano, al as azar, tono, tubo } from './mon/obra';
import { placa } from './carpinteria';
import { Pared } from './pared';

const ARENISCA = ['#8f8472', '#857762', '#9a8f7e', '#7a6f5f', '#947f66'];
const numero = (d: Malla, P: Plano, n: number, s: number, h: number, sale = 0) => placa(d, new Pared(P.en(P.L, 0, 0)[0], P.en(P.L, 0, 0)[2], -P.u[0], -P.u[2], P.L), [], n, P.y, undefined, 0, { en: 'pared', a: s, b: h, sale } as Parameters<typeof placa>[7]);

export function casa17(m: Malla, d: Malla, suelo: (x: number, z: number) => number) {
  const A: P2 = [-43.1, 69.26], B: P2 = [-39.9, 67.6], w = new Plano(A, B, 0), g = (s: number) => { const q = w.en(s, 0, 0.5); return suelo(q[0], q[2]); }, y = g(1.9), F = new Plano(A, B, y, y), L = F.L;
  // Cadena de sillares que asoma entre el revoco, desigual y a trozos.
  F.con(m, LABRADA, () => {
    let h = g(0.3) - y - 0.15; for (let k = 0; h < 3.85; k++) { const al = 0.27 + 0.2 * azar(k * 3.7 + 1), an = k % 2 ? 0.34 + 0.12 * azar(k) : 0.52 + 0.18 * azar(k + 5); F.caja(m, 0.004, an, h + 0.008, h + al - 0.008, -0.03, 0.022 + 0.012 * azar(k * 5), tono(ARENISCA[k % 5], azar(k * 9), 0.14), 0.01); h += al; }
    // Sillares del bajo a los dos lados de la puerta.
    for (const [a, b, n] of [[0.66, 1.32, 2], [2.5, 3.12, 2]]) for (let f = 0, h0 = -0.15; f < 4; f++) { const al = [0.5, 0.42, 0.38, 0.3][f]; for (let k = 0, s = a; k < n && s < b - 0.05; k++) { const an = Math.min(b - s, k === n - 1 ? 9 : (b - a) / n * (0.75 + 0.5 * azar(k * 3 + f * 7 + a))); if (azar(k * 11 + f * 5 + a) > 0.22 || h0 < 0) F.caja(m, s + 0.008, s + an - 0.008, h0 + 0.008, h0 + al - 0.008, -0.03, 0.016 + 0.014 * azar(k + f), tono(ARENISCA[(k + f * 2) % 5], azar(k * 7 + f), 0.16), 0.01); s += an; } h0 += al; }
    // Cerco desgastado del ventanuco.
    for (const [a, b, u, v] of [[1.85, 1.955, 2.5, 3.24], [2.525, 2.63, 2.5, 3.24], [1.83, 2.65, 3.215, 3.32], [1.83, 2.65, 2.42, 2.525]]) F.caja(m, a, b, u, v, -0.05, 0.02, tono('#a39a89', azar(a * 9), 0.1), 0.008);
  });
  // Moldura corrida sobre la puerta y fisuras del revoco.
  m.con(MAT.hormigon, () => { F.caja(m, 1.2, 3.12, 1.68, 1.74, -0.02, 0.05, '#aaa392', 0.01); F.caja(m, 1.36, 2.48, 1.47, 1.68, -0.02, 0.02, '#b3aa97'); });
  d.con(MAT.liso, () => { F.caja(d, 1.22, 2.6, 2.1, 2.106, 0, 0.003, '#7d7668'); F.caja(d, 1.22, 1.226, 1.74, 2.1, 0, 0.003, '#7d7668'); });
  // Contador, caja de registro y cable grapado que baja del alero.
  d.con(MAT.plastico, () => { F.caja(d, 2.68, 2.91, 2.12, 2.47, 0, 0.13, '#e3e5e3', 0.015); F.caja(d, 2.74, 2.85, 2.24, 2.35, 0.13, 0.133, '#4f86b5'); F.caja(d, 3.02, 3.12, 2.32, 2.43, 0, 0.05, '#6e5a45'); });
  d.con(MAT.liso, () => { let a = F.en(3.02, 5.3, 0.03); for (let k = 1; k <= 11; k++) { const b = F.en(3.02 + (azar(k * 3) - 0.5) * 0.04, 5.3 - k * 0.295, 0.03); tubo(d, [a, b], 0.011, '#3a332c', 4); a = b; } tubo(d, [a, F.en(2.97, 2.02, 0.04), F.en(2.82, 2.02, 0.05), F.en(2.8, 2.14, 0.05)], 0.011, '#3a332c', 4); });
  // El ventanuco está cegado con tablas rojizas; la puerta, gris abajo por la humedad.
  m.con(MAT.madera, () => { for (let k = 0; k < 4; k++) F.caja(m, 1.965 + k * 0.139, 2.098 + k * 0.139, 2.53, 3.21, -0.16, -0.1, tono('#7a4630', azar(k * 5), 0.2)); });
  // Canalón y bajante blancos en la esquina de la carretera.
  m.con(MAT.plastico, () => { const b0 = g(0.05) - y + 0.05; tubo(m, [F.en(0.06, 5.36, 0.66), F.en(0.06, 5.2, 0.64), F.en(0.06, 5.0, 0.12), F.en(0.06, 4.85, 0.085), F.en(0.06, b0, 0.085)], 0.045, '#e4e4df', 8); tubo(m, [F.en(-0.1, 5.38, 0.67), F.en(L + 0.1, 5.38, 0.67)], 0.065, '#e4e4df', 8); });
  numero(d, F, 17, 1.92, 1.575, 0.02);
}

/** La 19 es la tapia con el portón de tablas: losa de cemento encima, tejas sueltas y su número. `P` es la tapia y `S` su altura. */
export function tapia19(m: Malla, d: Malla, P: Plano, S: number) {
  m.con(MAT.hormigon, () => P.caja(m, 0.05, 2.75, S - 0.01, S + 0.13, -0.5, 0.06, '#958c7c', 0.015));
  P.con(m, LABRADA, () => { for (let k = 0, s = 2.8; s < P.L - 0.1; k++) { const an = 0.22 + 0.2 * azar(k * 3), al = 0.1 + 0.16 * azar(k * 7) + 0.12 * (s / P.L); P.caja(m, s, Math.min(P.L, s + an - 0.015), S - 0.03, S + al, -0.42, 0.01 + 0.03 * azar(k), tono(ARENISCA[k % 5], azar(k), 0.2), 0.025); s += an; } });
  m.con(MAT.barro, () => { for (let k = 0; k < 12; k++) { const s = 2.75 + k * 0.17, h = S + 0.24 + 0.07 * azar(k * 5) + 0.04 * k / 12, t = (azar(k * 3) - 0.5) * 0.12; tubo(m, [P.en(s, h, 0.1), P.en(s + t, h + 0.07, -0.34)], 0.07, tono('#7a4434', azar(k), 0.22), 6); } });
  numero(d, P, 19, 2.58, 1.62, 0.02);
}
