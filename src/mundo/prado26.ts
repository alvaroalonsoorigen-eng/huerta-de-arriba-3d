/** Prado de la ermita de Santa María: césped corto en rodales verdes, espigas secas en corros y zarzas donde las enseñan la foto de dron (julio de 2025) y la ortofoto del IGN. */
import { manchas, siembra } from './verde/cesped';

const PRADO = [-150, -300, -146, -318, -132, -331, -121, -326, -121, -314, -104, -318, -90, -314, -88, -308, -87.2, -300.6, -85, -296, -89, -288.4, -95.4, -278.8, -101.2, -270, -116, -274, -128, -270, -146, -277];
/** Planta de la ermita con un palmo de holgura, losa de la puerta y rodadas de tierra. */
/** Eje del camino de cemento, con su medio ancho y un palmo de tierra. */
const CAMINO = [[-101.2, -270], [-95.4, -278.8], [-89, -288.4], [-84.4, -294.6], [-78.6, -299.4]];
const A = [-121.98, -296.68], U = [0.9568, -0.2907], libre = (x: number, z: number) => {
  const s = (x - A[0]) * U[0] + (z - A[1]) * U[1], v = -(x - A[0]) * U[1] + (z - A[1]) * U[0];
  if (s > -0.2 && s < 26.3 && v < 0.22 && v > (s > 18.2 ? -7.8 : -9.6)) return false;
  if (s > 8.2 && s < 12 && v < 0.9 && v > -1) return false; if (s > -0.8 && s < 0 && v < -1.3 && v > -9) return false;
  for (const [a, b, c, d, w] of [[-90, -295.6, -98.5, -297.2, 1.2], [-98.5, -297.2, -110, -293.6, 0.28], [-98.5, -295.6, -109, -292, 0.28]]) { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a - dx * t, z - b - dz * t) < w) return false; }
  for (let k = 0; k + 1 < CAMINO.length; k++) { const [a, b] = CAMINO[k], dx = CAMINO[k + 1][0] - a, dz = CAMINO[k + 1][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a - dx * t, z - b - dz * t) < 2.75) return false; }
  return true;
};
const az = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return s - Math.floor(s); };
/** Césped de brizna fina: matitas de un palmo, verdes o a medio secar por rodales, con calvas pequeñas. Se siembra en el momento (PradoErmita.tsx). */
export const CESPED_ERMITA = () => { const S = 0.5, o: number[][] = [], n = PRADO.length / 2, X = PRADO.filter((_, k) => k % 2 === 0), Z = PRADO.filter((_, k) => k % 2);
  const dentro = (x: number, z: number) => { let s = false; for (let i = 0, j = n - 1; i < n; j = i++) if (Z[i] > z !== Z[j] > z && x < ((X[j] - X[i]) * (z - Z[i])) / (Z[j] - Z[i]) + X[i]) s = !s; return s; };
  for (let z = Math.min(...Z); z < Math.max(...Z); z += S) for (let x = Math.min(...X); x < Math.max(...X); x += S) {
    const a = x + (az(x, z) - 0.5) * S * 1.5, b = z + (az(z, x) - 0.5) * S * 1.5; if (!dentro(a, b) || !libre(a, b)) continue;
    const m = manchas(a + 40, b, 7), q = manchas(a * 2.3, b * 2.3 + 60, 3); if (q < 0.2 || az(a, b) > 0.55 + 0.75 * q) continue;
    o.push([a, b, 0.7 + (m < 0.4 + 0.2 * (az(b, a) - 0.5) ? 0.1 : 0) + 0.05 * (az(a * 3, b) < 0.12 ? 1 : 0)]);
  }
  return o; };
/** Espigas altas sueltas, pocas, en los corros secos. */
const alto = siembra(PRADO, 'prado', libre).filter(([x, z]) => manchas(x + 40, z, 7) < 0.4 && az(x, z) < 0.16).map(([x, z]) => [x, z, 0.9]);
/** Hierba que crece entre el muro y la tira de acera, sobre todo en la mitad de levante. */
const pie: number[][] = []; for (let s = 0.4; s < 25.2; s += 0.34) { if ((s > 7.6 && s < 12.2) || az(s, 3) > (s > 13 ? 0.8 : 0.35)) continue; const v = 0.3 + 0.12 * az(s, 9); pie.push([A[0] + U[0] * s - U[1] * v, A[1] + U[1] * s + U[0] * v, az(s, 5) < 0.3 ? 0.9 : 0.75]); }
/** Zarzas y matorral: [x, z, talla]. La cortina de detrás empieza a unos cuatro metros del muro norte. */
const zarzas = [[-129, -315.5, 1.9], [-130.4, -314.6, 1.5], [-127.4, -315.2, 1.6], [-125.8, -317.2, 1.3], [-122.6, -318.6, 2.2], [-121.2, -319.5, 2.0], [-123.7, -319.9, 2.14], [-119.6, -319.4, 2.2], [-118.2, -320.3, 2.05], [-120.7, -320.7, 1.9], [-116.8, -318.8, 2.2], [-115.4, -319.7, 2.1], [-117.9, -320.1, 1.96], [-113.8, -318.4, 2.2], [-112.4, -319.3, 2.15], [-114.9, -319.7, 2.02], [-110.6, -317.8, 2.2], [-109.2, -318.7, 2.0], [-111.7, -319.1, 2.08], [-107.4, -317.6, 2.2], [-106.0, -318.5, 2.05], [-108.5, -318.9, 2.14], [-104.4, -317.2, 2.2], [-103.0, -318.1, 2.1], [-105.5, -318.5, 1.9], [-101.2, -317.4, 2.2], [-99.8, -318.3, 2.15], [-102.3, -318.7, 1.96], [-98, -316.6, 2.2], [-96.6, -317.5, 2.0], [-99.1, -317.9, 2.02], [-95, -315.8, 2.2], [-93.6, -316.7, 2.05], [-96.1, -317.1, 2.08], [-92, -316.6, 2.2], [-90.6, -317.5, 2.1], [-93.1, -317.9, 2.14], [-89.6, -311.6, 2.2], [-88.2, -312.5, 2.15], [-90.7, -312.9, 1.9], [-91.2, -310.4, 1.9], [-88.6, -309.6, 1.8], [-93, -312.4, 2.1], [-121, -323.4, 2.2], [-119.6, -324.3, 2.15], [-122.1, -324.7, 2.14], [-114.6, -322.6, 2.2], [-113.2, -323.5, 2.0], [-115.7, -323.9, 1.9], [-108.6, -321.8, 2.2], [-107.2, -322.7, 2.05], [-109.7, -323.1, 1.96], [-102.6, -321.6, 2.2], [-101.2, -322.5, 2.1], [-103.7, -322.9, 2.02], [-97, -320.8, 2.2], [-95.6, -321.7, 2.15], [-98.1, -322.1, 2.08], [-91.4, -320.6, 2.2], [-90.0, -321.5, 2.0], [-92.5, -321.9, 2.14], [-118, -327, 2.2], [-116.6, -327.9, 2.05], [-119.1, -328.3, 1.9], [-105.6, -326.4, 2.2], [-104.2, -327.3, 2.1], [-106.7, -327.7, 1.96], [-94, -326, 2.2], [-92.6, -326.9, 2.15], [-95.1, -327.3, 2.02], [-144.2, -283.2, 2], [-143.4, -284.4, 1.7], [-142.4, -290.4, 1.8], [-141.2, -288.4, 1.4], [-137.6, -286.6, 1.4], [-136.4, -285.6, 1.2], [-149, -296.6, 1.4], [-145.6, -323.4, 1.8], [-143, -324.6, 1.7], [-139.8, -331.6, 2.1], [-133, -320, 1.3], [-122.8, -278.8, 2.2], [-121.4, -279.7, 2.15], [-123.9, -280.1, 2.14], [-121, -279.2, 1.9]];
/** Hierba seca entre los bloques de la roca. */
const roca = [[-138.6, -320.4, 0], [-138.9, -320.2, 0.9], [-138.1, -320.3, 0], [-137.7, -320.4, 0.9], [-139.4, -319.6, 0], [-138.9, -319.4, 0.9], [-138.1, -319.4, 0], [-139.9, -320.5, 0], [-140.2, -320.3, 0.9], [-137.6, -319.5, 0], [-139.6, -318.9, 0], [-137.1, -320.7, 0.9]];
export const MATAS_ERMITA: number[][] = [...alto, ...roca, ...pie, ...zarzas];
