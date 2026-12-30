/** Carretera de Neila 17 y 19: piedra vista de la esquina, bajante, contador, cable y placas. Medidas tomadas de la foto del Catastro (2015), la de la familia y Street View (marzo de 2025). */
import { MAT, type Malla } from './malla';
import { LABRADA, type P2, Plano, al as azar, tono, tubo } from './mon/obra';
import { placa } from './carpinteria';
import { Pared } from './pared';

const ARENISCA = ['#8f8472', '#857762', '#9a8f7e', '#7a6f5f', '#947f66'];
const numero = (d: Malla, P: Plano, n: number, s: number, h: number, sale = 0) => placa(d, new Pared(P.en(P.L, 0, 0)[0], P.en(P.L, 0, 0)[2], -P.u[0], -P.u[2], P.L), [], n, P.y, undefined, 0, { en: 'pared', a: s, b: h, sale } as Parameters<typeof placa>[7]);

export function casa17(m: Malla, d: Malla, suelo: (x: number, z: number) => number) {
  const A: P2 = [-42.83, 69.12], B: P2 = [-39.9, 67.6], w = new Plano(A, B, 0), g = (s: number) => { const q = w.en(s, 0, 0.5); return suelo(q[0], q[2]); }, y = g(2), F = new Plano(A, B, y, y), L = F.L;
  // Sillares que asoman entre el revoco, uno a uno como en las fotos: [desde, hasta, abajo, arriba, color].
  const PIEDRAS: [number, number, number, number, string][] = [
    [0.02, 0.33, -0.20, 0.51, '#5c5247'], [0.4, 0.94, -0.20, 0.51, '#6f5641'], [0.02, 0.94, 0.55, 1.12, '#8a7e6b'], [0.02, 0.27, 1.18, 1.61, '#5a544c'], [0.33, 0.61, 1.21, 1.47, '#8c7a5e'], [0.73, 0.94, 1.15, 1.41, '#7d6547'], [0.02, 0.64, 1.65, 2.18, '#6f685e'], [0.04, 0.36, 2.23, 2.50, '#766a59'], 
    [0.7, 1.42, 1.43, 1.86, '#918470'], [1.04, 1.42, 1.08, 1.41, '#aaa08d'], [0.98, 1.42, -0.20, 1.05, '#8d7c5f'], [2.58, 3.12, 1.45, 1.86, '#8f8370'], [2.58, 2.96, 1.12, 1.42, '#93866f'], [2.58, 2.99, -0.20, 1.09, '#88775a'], 
    [0.02, 0.36, 2.54, 2.76, '#938671'], [0.02, 0.56, 2.80, 3.14, '#7d715f'], [0.02, 0.34, 3.18, 3.40, '#8d806c'], [0.02, 0.5, 3.44, 3.78, '#877a66'], [0.02, 0.3, 3.82, 4.02, '#8f836f']];
  F.con(m, LABRADA, () => { PIEDRAS.forEach(([a, b, u, v, c], k) => F.caja(m, a, b, u, v, -0.03, 0.012 + 0.01 * azar(k * 5), tono(c, azar(k * 9), 0.1), 0.012));
    // Jambas y dintel hondos: la puerta va metida en el grueso del muro.
    F.caja(m, 1.4, 1.47, -0.1, 1.91, -0.32, 0.004, '#85765c'); F.caja(m, 2.53, 2.6, -0.1, 1.91, -0.32, 0.004, '#6f6049'); F.caja(m, 1.38, 2.62, 1.88, 2.13, -0.32, 0.006, '#958d7d');
    // Cerco desgastado del ventanuco.
    for (const [a, b, u, v] of [[1.66, 1.765, 2.5, 3.24], [2.335, 2.44, 2.5, 3.24], [1.64, 2.46, 3.215, 3.32], [1.64, 2.46, 2.42, 2.525]]) F.caja(m, a, b, u, v, -0.05, 0.02, tono('#a39a89', azar(a * 9), 0.1), 0.008); });
  // El revoco termina en escalones por encima de la piedra y deja una sombra fina.
  F.con(m, 3, () => { for (const [a, b, u, v] of [[1.37, 2.88, 2.12, 2.18], [0.66, 1.37, 1.89, 1.95], [2.88, L - 0.01, 1.88, 1.94], [1.33, 1.39, 1.89, 2.18], [2.86, 2.92, 1.88, 2.18], [0.64, 0.7, 1.89, 2.21]]) F.caja(m, a, b, u, v, -0.02, 0.035, '#c0b8a6', 0.008); });
  // Puerta de tablas viejas: marrón rojiza arriba y gris desde media altura, con remiendos bajos y gatera.
  m.con(MAT.madera, () => { F.rect(m, 1.44, 2.56, -0.05, 1.91, -0.3, '#15110e');
    const T = [1.47, 1.64, 1.83, 2.03, 2.21, 2.38, 2.49], CO = ['#6c6862', '#676058', '#5c5046', '#4e3b2e', '#4a3326', '#3a281e'], H = [0.05, 0.6, 0.88, 1.06, 1.26, 1.56, 1.81];
    for (let k = 0; k + 1 < T.length; k++) for (let h = 0; h + 1 < H.length; h++) { const l = (azar(k * 5.3) - 0.5) * 0.1, u = h ? H[h] + (h < 5 ? l : 0) : H[0], v = h < 5 ? H[h + 1] + (h < 4 ? l : 0) : H[6] + 0.02 * azar(k); F.caja(m, T[k] + 0.004, T[k + 1] - 0.004, u, v, -0.26, -0.215, tono(CO[h], azar(k * 7), 0.12)); }
    for (const [a, b, v, c] of [[1.47, 1.555, 1.02, '#7f8482'], [1.56, 1.67, 0.93, '#4a443e'], [1.675, 1.78, 0.96, '#554e46']] as [number, number, number, string][]) F.caja(m, a, b, 0.05, v, -0.215, -0.19, c); });
  d.con(MAT.liso, () => { for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, b = ((k + 1) / 9) * Math.PI * 2, r = 0.055; d.tri(F.en(1.7, 0.17, -0.187), F.en(1.7 + r * Math.cos(a), 0.17 + r * Math.sin(a), -0.187), F.en(1.7 + r * Math.cos(b), 0.17 + r * Math.sin(b), -0.187), '#0c0b0a', F.n); } });
  d.con(MAT.metal, () => { for (const s of [2.14, 2.27, 2.42]) F.caja(d, s - 0.012, s + 0.012, 0.85, 0.874, -0.215, -0.2, '#2a2522'); tubo(d, [F.en(1.46, 1.25, -0.02), F.en(1.32, 1.37, 0.05), F.en(1.2, 1.41, 0.07)], 0.014, '#5a3b2a', 5); });
  m.con(MAT.hormigon, () => F.caja(m, 1.44, 2.58, -0.2, 0.05, -0.3, 0.03, '#a59d8d', 0.015));
  // Contador, caja de registro y cable grapado que baja del alero.
  d.con(MAT.plastico, () => { F.caja(d, 2.46, 2.69, 2.12, 2.47, 0, 0.13, '#e3e5e3', 0.015); F.caja(d, 2.52, 2.63, 2.24, 2.35, 0.13, 0.133, '#4f86b5'); F.caja(d, 2.77, 2.87, 2.32, 2.43, 0, 0.05, '#6e5a45'); });
  d.con(MAT.liso, () => { let a = F.en(2.77, 5.3, 0.03); for (let k = 1; k <= 11; k++) { const b = F.en(2.77 + (azar(k * 3) - 0.5) * 0.04, 5.3 - k * 0.295, 0.03); tubo(d, [a, b], 0.011, '#3a332c', 4); a = b; } tubo(d, [a, F.en(2.73, 2.02, 0.04), F.en(2.6, 2.02, 0.05), F.en(2.58, 2.14, 0.05)], 0.011, '#3a332c', 4); });
  // El ventanuco está cegado con tablas rojizas.
  m.con(MAT.madera, () => { for (let k = 0; k < 4; k++) F.caja(m, 1.775 + k * 0.139, 1.908 + k * 0.139, 2.53, 3.21, -0.16, -0.1, tono('#46302a', azar(k * 5), 0.18)); });
  // Canalón y bajante blancos en la esquina de la carretera.
  m.con(MAT.plastico, () => { const b0 = g(0.05) - y + 0.05; tubo(m, [F.en(0.06, 5.36, 0.66), F.en(0.06, 5.2, 0.64), F.en(0.06, 5.0, 0.12), F.en(0.06, 4.85, 0.085), F.en(0.06, b0, 0.085)], 0.045, '#e4e4df', 8); for (const h of [4.6, 3.1, 1.6, 0.35]) { F.caja(m, 0.005, 0.115, h - 0.02, h + 0.02, 0.03, 0.137, '#c9c9c4'); F.caja(m, -0.005, 0.125, h - 0.012, h + 0.012, 0, 0.05, '#b4b4af'); } for (const h of [2.9, 4.88]) tubo(m, [F.en(0.06, h - 0.05, 0.085), F.en(0.06, h + 0.05, 0.085)], 0.053, '#dcdcd6', 8); tubo(m, [F.en(-0.1, 5.38, 0.67), F.en(L + 0.1, 5.38, 0.67)], 0.065, '#e4e4df', 8); });
  numero(d, F, 17, 2.1, 2.01, 0.02);
}

/** La 19 es la tapia con el portón de tablas: losa de cemento encima, tejas sueltas y su número. `P` es la tapia y `S` su altura. */
export function tapia19(m: Malla, d: Malla, P: Plano, S: number) {
  m.con(MAT.hormigon, () => P.caja(m, 0.05, 2.75, S - 0.01, S + 0.13, -0.5, 0.06, '#958c7c', 0.015));
  P.con(m, LABRADA, () => { for (let k = 0, s = 2.8; s < P.L - 0.1; k++) { const an = 0.22 + 0.2 * azar(k * 3), al = 0.1 + 0.16 * azar(k * 7) + 0.12 * (s / P.L); P.caja(m, s, Math.min(P.L, s + an - 0.015), S - 0.03, S + al, -0.42, 0.01 + 0.03 * azar(k), tono(ARENISCA[k % 5], azar(k), 0.2), 0.025); s += an; } });
  m.con(MAT.barro, () => { for (let k = 0; k < 12; k++) { const s = 2.75 + k * 0.17, h = S + 0.24 + 0.07 * azar(k * 5) + 0.04 * k / 12, t = (azar(k * 3) - 0.5) * 0.12; tubo(m, [P.en(s, h, 0.1), P.en(s + t, h + 0.07, -0.34)], 0.07, tono('#7a4434', azar(k), 0.22), 6); } });
  numero(d, P, 19, 2.58, 1.62, 0.02);
}
