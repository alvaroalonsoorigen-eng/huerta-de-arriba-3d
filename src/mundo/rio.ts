// Lámina de agua del río sobre el trazado de OpenStreetMap, corregido junto al puente con la foto aérea. Fuera de ahí la anchura es orientativa.
import { alturaTerreno, azar, dentro, registrarSuelo, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import R0 from './rio.json';
import { sueloTerraza } from './terrazas';
import { sueloAyuntamiento } from './mon/ayuntamiento';
import { sueloPlaza } from './mon/plaza';

/** Relieve anterior a excavar el cauce: es la cota de la carretera y del tablero del puente. */
export const enZonaRio = (x: number, z: number) => x > R0.x0 && z > R0.z0 && x < R0.x0 + (R0.nx - 1) * R0.paso && z < R0.z0 + (R0.nz - 1) * R0.paso;
export function cotaOriginal(x: number, z: number) {
  const u = (x - R0.x0) / R0.paso, w = (z - R0.z0) / R0.paso, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, h = (p: number, q: number) => R0.v[q * R0.nx + p] / 10;
  return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b;
}
/** Calzada del cruce y tablero del puente. */
export const CRUCE: [number, number][] = [[-49.8, 68.6], [-46.9, 76], [-45.4, 81], [-45.2, 84.6], [-51, 89.9], [-53.4, 90.6], [-60, 91.3], [-72, 93.6], [-72, 98.8], [-66.5, 98.9], [-57.5, 98], [-50, 97], [-44.5, 95.7], [-38.2, 91.9], [-36, 89.6], [-31, 89.6], [-19, 96.8], [-15.6, 91.8], [-24, 85.6], [-29.6, 81], [-32.6, 78.2], [-30.9, 73.4], [-29.8, 64.6], [-31.4, 62.4], [-36.9, 65], [-40.6, 67.1], [-45.1, 70.1], [-46.2, 68.9]];
/** Explanada de la casa de la escalera, sostenida por el muro de hormigón del río. */
export const RELLANO: [number, number][] = [[-47.4, 74], [-45.2, 81], [-45, 84.9], [-46.6, 84.5], [-51.2, 83.6], [-55.4, 81.7], [-60, 79.7], [-61, 76], [-56, 71]];
/** Losa de la marquesina y pie de las señales, a la cota de la carretera. */
export const PARADA: [number, number][] = [[-38.6, 91.6], [-36, 89.3], [-31, 89.3], [-29.6, 91.6], [-32.4, 95.6], [-35.4, 94.2], [-38.2, 94.6]];
/** Margen sur de la carretera junto al puente: la calzada y su arcén van a su cota, no a la del cauce excavado. */
export const MARGEN: [number, number][] = [[-55, 96], [-44.5, 95.2], [-44.2, 96], [-47.6, 97.95], [-51.3, 99.3], [-55, 100]];
/** A menos de `m` metros del contorno: así el canto de una losa no cae a trozos al cauce. */
const junto = (r: [number, number][], x: number, z: number, m: number) => r.some((a, k) => { const b = r[(k + 1) % r.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z) < m; });
/** Se registra antes que nada, para que carretera, aceras y jugador pasen por encima del cauce. */
export function suelosPropios(d: Datos) {
  sueloTerraza(d); sueloPlaza(d); sueloAyuntamiento(d);
  const p = CRUCE.flat(), xs = CRUCE.map((q) => q[0]), zs = CRUCE.map((q) => q[1]);
  registrarSuelo(d, { x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, z0: Math.min(...zs) - 1, z1: Math.max(...zs) + 1, dentro: (x, z) => dentro(x, z, p) || junto(CRUCE, x, z, 0.75), y: cotaOriginal }, true);
  registrarSuelo(d, { x0: -55, x1: -44, z0: 95, z1: 100, dentro: (x, z) => dentro(x, z, MARGEN.flat()) || junto(MARGEN, x, z, 0.1), y: cotaOriginal });
  registrarSuelo(d, { x0: -39, x1: -29, z0: 89, z1: 96, dentro: (x, z) => dentro(x, z, PARADA.flat()) || junto(PARADA, x, z, 0.1), y: cotaOriginal });
  registrarSuelo(d, { x0: -62, x1: -44, z0: 70, z1: 86, dentro: (x, z) => dentro(x, z, RELLANO.flat()), y: cotaOriginal });
}
/** Nivel del agua: baja con el terreno, sin escalones. */
export function agua(x: number, z: number) { let s = 0, n = 0; for (let i = -6; i <= 6; i += 3) for (let j = -6; j <= 6; j += 3) if (enZonaRio(x + i, z + j)) { s += cotaOriginal(x + i, z + j); n++; } return n ? s / n - 1.72 : -999; }

export function mallaRio(d: Datos): Malla {
  const m = new Malla(), c = d.casco;
  const x1 = c.x0 + (c.nx - 1) * c.paso, z1 = c.z0 + (c.nz - 1) * c.paso;
  const dentroCasco = (x: number, z: number) => x > c.x0 + 1 && x < x1 - 1 && z > c.z0 + 1 && z < z1 - 1;
  for (const r of d.cauces) {
    if (r.tipo !== 'river') continue;
    const pts: [number, number][] = [];
    for (let k = 0; k + 3 < r.p.length; k += 3) {
      const [ax, az, bx, bz] = [r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5]], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5));
      for (let i = 0; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
    }
    // Cuánto manda el cauce excavado (1) frente a la lámina sobre el terreno (0).
    const peso = (x: number, z: number) => (enZonaRio(x, z) ? Math.max(0, Math.min(1, (x + 122) / 25, (54 - x) / 25)) : 0);
    const tira = (w: number, sobre: number, color: string, orilla: boolean) => {
      const filas = pts.map(([x, z], k): V3[] => {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = peso(x, z);
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = (w + q * 1.5) * (0.85 + 0.3 * azar(Math.round(k / 4))), nivel = q > 0 ? agua(x, z) : 0;
        return [-1, -0.5, 0, 0.5, 1].map((f): V3 => { const px = x + nx * s * f, pz = z + nz * s * f, t = alturaTerreno(d, px, pz) + sobre; return [px, orilla ? t : t + (Math.max(nivel, t - 1.5) - t) * (q > 0.6 ? 1 : 0), pz]; });
      });
      for (let k = 0; k + 1 < filas.length; k++) {
        if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1])) continue;
        // Donde el cauce está excavado, la orilla es el propio terreno: la tira parda salía en picos entre la hierba.
        if (orilla && Math.max(peso(...pts[k]), peso(...pts[k + 1])) > 0.6) continue;
        for (let f = 0; f < 4; f++) m.quad(filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f], matiz(color, azar(k * 5 + f), 0.07), [0, 1, 0]);
      }
    };
    tira(2.5, 0.05, '#6f6a52', true);
    m.mat = MAT.agua; tira(1.4, 0.09, '#2c3029', false); m.mat = MAT.liso;
  }
  return m;
}

/** Puntos cada medio metro por el borde del cruce: las matas guardan distancia con el asfalto. */
const CRUCE_P = CRUCE.flatMap((a, k) => { const b = CRUCE[(k + 1) % CRUCE.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); return Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); });
/** Zarzas y sauces de la ribera, [x, z, talla]: masa continua en la orilla este, como en la foto; al oeste, solo aguas arriba. */
export function arbustosRio(): number[][] {
  const out: number[][] = []; let k = 0;
  for (let e = 0; e + 3 < R0.eje.length; e += 2) {
    const ax = R0.eje[e], az = R0.eje[e + 1], bx = R0.eje[e + 2], bz = R0.eje[e + 3], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let s = 0; s < L; s += 0.7, k++) {
      const x = ax + ux * s, z = az + uz * s, a = (q: number) => azar(k * 11 + q), este = x > -40;
      if (x < -100 || x > 20 || (x > -53 && x < -36 && z > 83.5 && z < 97) || (este && z < 97.5)) continue;
      const l = este ? (-uz > 0 ? 1 : -1) : k % 2 ? 1 : -1, d = l * (este ? 5.2 + 2.8 * a(40) : 4.6 + 3 * a(40)), px = x - uz * d, pz = z + ux * d;
      if ((px > -62 && px < -44 && pz < 85.5) || (px > -62 && px < -44 && pz > 83) || dentro(px, pz, PARADA.flat()) || CRUCE_P.some(([qx, qz]) => Math.hypot(px - qx, pz - qz) < 1.5) || dentro(px, pz, CRUCE.flat())) continue;
      out.push([px, pz, 1.55 + 0.75 * a(41)]);
    }
  }
  return out;
}
