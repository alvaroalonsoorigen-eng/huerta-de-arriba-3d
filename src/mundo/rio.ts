import { Color } from 'three';
// Lámina de agua del río sobre el trazado de OpenStreetMap, corregido junto al puente con la foto aérea. Fuera de ahí la anchura es orientativa.
import { alturaTerreno, azar, dentro, registrarSuelo, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import R0 from './rio.json';
import { sueloTerraza } from './terrazas';
import { sueloEntrada } from './entradasuelo';
import { sueloAyuntamiento } from './mon/ayuntamiento';
import { sueloPlaza } from './mon/plaza';

/** Relieve anterior a excavar el cauce: es la cota de la carretera y del tablero del puente. */
export const enZonaRio = (x: number, z: number) => x > R0.x0 && z > R0.z0 && x < R0.x0 + (R0.nx - 1) * R0.paso && z < R0.z0 + (R0.nz - 1) * R0.paso;
export function cotaOriginal(x: number, z: number) {
  const u = (x - R0.x0) / R0.paso, w = (z - R0.z0) / R0.paso, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, h = (p: number, q: number) => R0.v[q * R0.nx + p] / 10;
  return h(i, j) * (1 - a) * (1 - b) + h(i + 1, j) * a * (1 - b) + h(i, j + 1) * (1 - a) * b + h(i + 1, j + 1) * a * b;
}
/** Calzada del cruce y tablero del puente. */
export const CRUCE: [number, number][] = [[-49.8, 68.6], [-46.9, 76], [-45.4, 81], [-45.2, 84.6], [-51, 89.9], [-53.4, 90.6], [-60, 91.3], [-72, 93.6], [-72, 98.8], [-66.5, 98.9], [-57.5, 98], [-50, 97], [-44.5, 95.7], [-38.2, 91.9], [-36, 89.6], [-31, 89.6], [-19, 96.8], [-15.6, 91.8], [-24, 85.6], [-29.6, 81], [-32.6, 78.2], [-30.9, 73.4], [-29.8, 64.6], [-31.4, 62.4], [-36.9, 65], [-40.6, 67.1], [-43.4, 69.75], [-45.4, 68.1]];
/** Explanada de la casa de la escalera, sostenida por el muro de hormigón del río. */
export const RELLANO: [number, number][] = [[-47.4, 74], [-45.2, 81], [-45, 84.9], [-46.6, 84.5], [-51.2, 83.6], [-55.4, 81.7], [-60, 79.7], [-61, 76], [-56, 71]];
/** Cota de esa explanada: a ras de la carretera en el borde y, junto a la casa, al nivel de la cochera, 1,2 m más abajo (medido en Street View, marzo de 2025). */
export function cotaRellano(x: number, z: number) {
  const y = cotaOriginal(x, z), v = (x + 48.5) * 0.538 - (z - 78.4) * 0.843; let l = 1e9;
  CRUCE.forEach((a, k) => { const b = CRUCE[(k + 1) % CRUCE.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); l = Math.min(l, Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z)); });
  const r = Math.max(0, Math.min(1, (2.7 - v) / 2.4, (l - 0.5) / 2.2)), k = r * r * (3 - 2 * r); return y + (Math.min(y, -7.24) - y) * k;
}
/** Losa de la marquesina y pie de las señales, a la cota de la carretera. */
export const PARADA: [number, number][] = [[-38.6, 91.6], [-36, 89.3], [-31, 89.3], [-29.6, 91.6], [-32.4, 95.6], [-35.4, 94.2], [-38.2, 94.6]];
/** Margen sur de la carretera junto al puente, hasta la valla del parque: a su cota, no a la del cauce excavado (quedaba una zanja en V). */
export const MARGEN: [number, number][] = [[-55, 96], [-44.5, 95.2], [-44.2, 96], [-45.4, 98.2], [-46, 100.4], [-50, 100.7], [-55, 100]];
/** A menos de `m` metros del contorno: así el canto de una losa no cae a trozos al cauce. */
const junto = (r: [number, number][], x: number, z: number, m: number) => r.some((a, k) => { const b = r[(k + 1) % r.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z) < m; });
/** Se registra antes que nada, para que carretera, aceras y jugador pasen por encima del cauce. */
export function suelosPropios(d: Datos) {
  cauce(d); sueloTerraza(d); sueloPlaza(d); sueloAyuntamiento(d); sueloEntrada(d);
  const p = CRUCE.flat(), xs = CRUCE.map((q) => q[0]), zs = CRUCE.map((q) => q[1]);
  registrarSuelo(d, { x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, z0: Math.min(...zs) - 1, z1: Math.max(...zs) + 1, dentro: (x, z) => dentro(x, z, p) || junto(CRUCE, x, z, 0.75), y: cotaOriginal }, true);
  registrarSuelo(d, { x0: -55, x1: -44, z0: 95, z1: 101, dentro: (x, z) => dentro(x, z, MARGEN.flat()) || junto(MARGEN, x, z, 0.1), y: cotaOriginal });
  registrarSuelo(d, { x0: -39, x1: -29, z0: 89, z1: 96, dentro: (x, z) => dentro(x, z, PARADA.flat()) || junto(PARADA, x, z, 0.1), y: cotaOriginal });
  registrarSuelo(d, { x0: -62, x1: -44, z0: 70, z1: 86, dentro: (x, z) => dentro(x, z, RELLANO.flat()), y: cotaRellano });
}
/** Nivel del agua: baja con el terreno, sin escalones. */
const aguaBruta = (x: number, z: number) => { let s = 0, n = 0; for (let i = -6; i <= 6; i += 3) for (let j = -6; j <= 6; j += 3) if (enZonaRio(x + i, z + j)) { s += cotaOriginal(x + i, z + j); n++; } return n ? s / n - 1.72 : -999; };
let PASOS: Paso[][] | null = null;
export function agua(x: number, z: number) { let m = 64, n = -1e9; for (const f of PASOS ?? []) for (const q of f) { const l = (q.x - x) ** 2 + (q.z - z) ** 2; if (l < m) { m = l; n = q.n; } } return n > -1e8 ? n : aguaBruta(x, z); }

/** Tramo con el cauce excavado, cada 60 cm: nivel del agua y a qué distancia del eje toca la orilla por cada lado. */
type Paso = { x: number; z: number; nx: number; nz: number; n: number; e: [number, number] };
function cauce(d: Datos): Paso[][] {
  if (PASOS) return PASOS;
  return PASOS = d.cauces.filter((r) => r.tipo === 'river').map((r) => {
    const f: Paso[] = [];
    for (let k = 0; k + 3 < r.p.length; k += 3) {
      const [ax, az, bx, bz] = [r.p[k], r.p[k + 2], r.p[k + 3], r.p[k + 5]], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.6);
      for (let i = 0; i < n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; if (x > -107 && x < 39 && enZonaRio(x, z)) f.push({ x, z, nx: -(bz - az) / L, nz: (bx - ax) / L, n: aguaBruta(x, z), e: [0, 0] }); }
    }
    const media = (v: number[], w: number) => v.map((_, k) => { let s = 0, c = 0; for (let i = Math.max(0, k - w); i <= Math.min(v.length - 1, k + w); i++) { s += v[i]; c++; } return s / c; });
    // Normal suave en los quiebros del eje.
    const nx = media(f.map((q) => q.nx), 5), nz = media(f.map((q) => q.nz), 5); f.forEach((q, k) => { const l = Math.hypot(nx[k], nz[k]) || 1; q.nx = nx[k] / l; q.nz = nz[k] / l; });
    const alto = (q: Paso, o: number) => alturaTerreno(d, q.x + q.nx * o, q.z + q.nz * o), fondo = f.map((q) => { let m = 0, h = 1e9; for (let o = -3; o <= 3; o += 0.25) { const t = alto(q, o); if (t < h) { h = t; m = o; } } return [m, h]; });
    // El agua nunca sube aguas abajo (corre hacia el oeste), y donde el relieve hace un alto en el cauce se remansa un poco por detrás.
    const oeste = f.length > 1 && f[0].x > f[f.length - 1].x ? 1 : -1, n = f.map((q) => q.n), M = n.length;
    for (let k = oeste > 0 ? 1 : M - 2; k >= 0 && k < M; k += oeste) n[k] = Math.min(n[k], n[k - oeste]);
    for (let k = 0; k < M; k++) n[k] = Math.max(n[k], Math.min(n[k] + 0.6, fondo[k][1] + 0.12));
    for (let k = oeste > 0 ? M - 2 : 1; k >= 0 && k < M; k -= oeste) n[k] = Math.max(n[k], n[k + oeste]);
    const N = media(n, 4); f.forEach((q, k) => { q.n = N[k]; });
    for (const l of [0, 1]) { const e = media(f.map((q, k) => { let o = fondo[k][0]; while (Math.abs(o) < 4.2 && alto(q, o) < q.n) o += l ? 0.1 : -0.1; return Math.abs(o - 0) * (Math.sign(o) === (l ? 1 : -1) ? 1 : -1); }), 4); f.forEach((q, k) => { q.e[l] = e[k]; }); }
    return f;
  });
}
/** Cantos del Tejero: [x, z, radio, tono, en el agua (1) u orilla (0)]. Muchos pequeños y pocos grandes. Sitio y tamaño, orientativos. */
export function piedrasRio(): number[][] {
  const o: number[][] = [], E: [number, number][] = []; for (let k = 0; k < R0.eje.length; k += 2) E.push([R0.eje[k], R0.eje[k + 1]]);
  let n = 0;
  for (let k = 0; k + 1 < E.length; k++) { const [ax, az] = E[k], [bx, bz] = E[k + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let s = 0; s < L; s += 0.5, n++) {
      const x = ax + ux * s, z = az + uz * s, a = (q: number) => azar(n * 11 + q); if (x < -100 || x > 20 || (x > -53 && x < -36 && z > 83.5 && z < 97)) continue;
      const talla = (q: number) => 0.09 + 0.12 * a(q) + 0.27 * a(q) ** 5, pon = (d: number, r: number, w: number) => o.push([x - uz * d, z + ux * d, r, n % 4, w]);
      // Van en grupos: hay trechos de cantos y trechos de agua limpia.
      if (a(1) < 0.2 + 0.55 * onda(n / 7)) pon((a(2) - 0.5) * 3.6, talla(3), 1);
      for (const l of [-1, 1]) if (a(6 + l) < 0.42) pon(l * (2.3 + 1.1 * a(4 + l)), talla(8 + l) * 1.15, 0);
    } }
  return o;
}
const onda = (t: number) => { const i = Math.floor(t), f = t - i, e = f * f * (3 - 2 * f); return azar(i) * (1 - e) + azar(i + 1) * e; };
/** Playa de cantos y limo a los dos lados: tapa el corte dentado del agua con los triángulos del terreno. */
export function mallaOrilla(d: Datos): Malla {
  const m = new Malla(), no = [CRUCE.flat(), RELLANO.flat(), PARADA.flat(), MARGEN.flat()];
  // Lámina de orilla a orilla. El color se aclara junto a las piedras: el sombreador lo lee como rizo y espuma fina.
  const rocas = piedrasRio().filter((q) => q[4]), base = new Color('#2c3029'), espuma = new Color('#87938d');
  const claro = (x: number, z: number, ux: number, uz: number) => { let v = 0; for (const [px, pz, r] of rocas) { const dx = x - px, dz = z - pz; if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue; const a = dx * ux + dz * uz, b = dz * ux - dx * uz, e = Math.hypot(a > 0 ? a / 2.6 : a, b); v = Math.max(v, (1 - e / (r + 0.42)) * Math.min(1, r * 4)); } return Math.max(0, v); };
  m.con(MAT.agua, () => { for (const f of cauce(d)) {
    const N = 10, filas: V3[][] = [], cs: number[][] = [], bajo = f.length > 1 && f[0].x > f[f.length - 1].x ? 1 : -1;
    f.forEach((q) => { const h = (l: 0 | 1) => Math.min(q.e[l] + 0.1, q.x > -64 && q.x < -34 ? 9 : 2.7), a = -h(0), b = h(1); const fila = Array.from({ length: N + 1 }, (_, i): V3 => { const o = a + ((b - a) * i) / N; return [q.x + q.nx * o, q.n, q.z + q.nz * o]; }); filas.push(fila); cs.push(fila.map((v) => claro(v[0], v[2], q.nz * bajo, -q.nx * bajo))); });
    for (let k = 0; k + 1 < f.length; k++) { if (Math.hypot(f[k].x - f[k + 1].x, f[k].z - f[k + 1].z) > 2) continue;
      for (let i = 0; i < N; i++) { const p = [filas[k][i], filas[k][i + 1], filas[k + 1][i + 1], filas[k + 1][i]], c = [cs[k][i], cs[k][i + 1], cs[k + 1][i + 1], cs[k + 1][i]].map((v) => base.clone().lerp(espuma, v)); m.triC(p[0], p[1], p[2], [c[0], c[1], c[2]], [0, 1, 0]); m.triC(p[0], p[2], p[3], [c[0], c[2], c[3]], [0, 1, 0]); } }
  } });
  for (const f of cauce(d)) for (const l of [0, 1]) {
    const g = l ? 1 : -1, filas = f.map((q, k) => {
      const w = Math.min(q.e[l] - 0.35, 1.25 + 0.9 * onda(k / 9 + 50 * l)) + 0.12 * (azar(k * 31 + l) - 0.5), a = q.e[l] - w + 0.45 + 0.45 * azar(k * 17 + l);
      return [0, 0.15, 0.45, 0.75, 1].map((t): V3 => { const o = g * (w + a * t), x = q.x + q.nx * o, z = q.z + q.nz * o, h = alturaTerreno(d, x, z); return [x, t === 0 ? q.n - 0.03 : t === 1 ? h - 0.05 : Math.max(h + 0.05, q.n + 0.015 + 0.05 * t), z]; });
    });
    m.con(MAT.tierra, () => { for (let k = 0; k + 1 < filas.length; k++) {
      if (Math.hypot(f[k].x - f[k + 1].x, f[k].z - f[k + 1].z) > 2 || [...filas[k], ...filas[k + 1]].some((v) => no.some((r) => dentro(v[0], v[2], r)))) continue;
      for (let i = 0; i < 4; i++) { const v: [V3, V3, V3, V3] = [filas[k][i], filas[k][i + 1], filas[k + 1][i + 1], filas[k + 1][i]]; m.quad(...(l ? v : ([v[3], v[2], v[1], v[0]] as typeof v)), matiz(['#57523f', '#7c7562', '#817a64', '#6d6a49'][i], azar(k * 5 + i), 0.12), [0, 1, 0]); }
    } });
  }
  return m;
}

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
    /** Anchura que cambia poco a poco: a saltos, la orilla salía dentada. */
    const vaiven = (t: number, q = 0) => { const i = Math.floor(t), f = t - i, e = f * f * (3 - 2 * f); return 0.85 + 0.3 * (azar(i + q) * (1 - e) + azar(i + 1 + q) * e); };
    const tira = (w: number, sobre: number, color: string, orilla: boolean) => {
      const filas = pts.map(([x, z], k): V3[] => {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = peso(x, z);
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, s = (w + q * 1.5) * vaiven(k / 4), nivel = q > 0 ? agua(x, z) : 0;
        return [-1, -0.5, 0, 0.5, 1].map((f): V3 => { const px = x + nx * s * f, pz = z + nz * s * f, t = alturaTerreno(d, px, pz) + sobre; return [px, orilla ? t : t + (Math.max(nivel, t - 1.5) - t) * (q > 0.6 ? 1 : 0), pz]; });
      });
      for (let k = 0; k + 1 < filas.length; k++) {
        if (!dentroCasco(...pts[k]) || !dentroCasco(...pts[k + 1])) continue;
        // Donde el cauce está excavado, la orilla es el propio terreno: la tira parda salía en picos entre la hierba.
        if (!orilla && Math.min(peso(...pts[k]), peso(...pts[k + 1])) > 0.6 && Math.min(pts[k][0], pts[k + 1][0]) > -107 && Math.max(pts[k][0], pts[k + 1][0]) < 39) continue;   // ahí va la lámina ancha
        if (orilla && Math.max(peso(...pts[k]), peso(...pts[k + 1])) > 0.6) continue;
        for (let f = 0; f < 4; f++) m.quad(filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f], matiz(color, azar(k * 5 + f), 0.07), [0, 1, 0]);
      }
    };
    tira(2.5, 0.05, '#6f6a52', true);
    m.mat = MAT.agua; tira(1.4, 0.09, '#2c3029', false); 
    m.mat = MAT.liso;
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
