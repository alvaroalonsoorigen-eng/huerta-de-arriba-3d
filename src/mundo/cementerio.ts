/** Cementerio de Huerta de Arriba. Planta del Catastro; reparto de las sepulturas, camino y caseta, de las fotos aéreas del IGN (2017, 2020, 2023 y la actual);
 *  muro, albardilla, puerta y cruz, de la foto del Catastro (26 de febrero de 2015). Las sepulturas son genéricas y sin nombres: desde el aire se ve dónde están, su tamaño y su color, no su forma. */
import { Color, ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import type { Segmento } from './edificios';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
type Firme = (r: P2[], sobre: number, mat: number, c: string, C?: number, remate?: boolean) => void;
const ARRIBA: V3 = [0, 1, 0];
/** Esquinas por fuera: noroeste, noreste, sureste y suroeste. */
const N: P2[] = [[-156.9, 266], [-140.3, 266.7], [-141, 283.2], [-157.5, 282.5]];
const G = 0.55, ALTO = 2.4, PIEDRA = '#9b816d', SILLAR = '#8f8b81';
/** Centro de la puerta, medido desde la esquina noreste, y su ancho. */
const PUERTA = 7.6, HUECO = 1.15;
export const ARBOL_CEMENTERIO: P2 = [-143.4, 278.4];

/** [x, z, largo de este a oeste, ancho, clase, color, cabecera] */
type Tumba = [number, number, number, number, 'losa' | 'alta' | 'vieja' | 'estela' | 'hierro' | 'tierra', string, ('recta' | 'arco' | 'cruz' | 'hombros' | '')?];
const TUMBAS: Tumba[] = [
  [-154.82, 271.62, 2.35, 1.5, 'alta', '#66676d', 'recta'], [-152.33, 272.33, 2.1, 0.85, 'losa', '#c9c6bc', 'cruz'], [-154.95, 273.52, 2.1, 0.95, 'losa', '#b9b7b0', 'arco'],
  [-155.25, 275.86, 1.65, 0.75, 'losa', '#ccc9c0', 'hombros'], [-149.7, 269.8, 2.1, 0.95, 'losa', '#c3c2bd', 'recta'], [-149.72, 271.22, 2, 0.95, 'losa', '#c6c3b9', 'arco'],
  [-147.28, 269.88, 2.2, 1, 'losa', '#c2bfb6', 'cruz'], [-152.5, 273.7, 2.05, 0.8, 'losa', '#b5a797', 'hombros'], [-147.76, 274.02, 2.35, 0.9, 'alta', '#cdcac1', 'cruz'],
  [-144.95, 271.8, 1.5, 1.1, 'losa', '#aaa9b0', 'arco'], [-150.34, 278.32, 1.9, 0.62, 'vieja', '#b3a08c', 'cruz'], [-150.24, 279.24, 2, 0.62, 'vieja', '#a8a294', 'hombros'],
  [-146.74, 277.44, 0.9, 0.9, 'estela', '#bcb8ac', 'cruz'], [-146.63, 278.92, 1, 0.72, 'estela', '#a9a598', 'arco'], [-148.18, 279, 1.35, 0.8, 'vieja', '#a39d8e', 'recta'],
  [-146.1, 280.4, 1.9, 1, 'losa', '#bfbcb2', 'recta'], [-153.4, 280, 1.7, 0.8, 'vieja', '#9aa09a', 'cruz'], [-146.95, 275.5, 2.05, 0.7, 'vieja', '#96917f', 'arco'], [-154.95, 278.1, 1.9, 0.9, 'vieja', '#ad9f8a', ''],
  [-153, 269.5, 0.6, 0.6, 'estela', '#bdb8a9', 'cruz'], [-149.88, 277.2, 0.55, 0.55, 'hierro', '#b0a796'], [-148.57, 277.6, 0.6, 0.6, 'estela', '#b7b1a2', 'cruz'], [-147.78, 276.5, 0.4, 0.5, 'hierro', '#a59d8c'],
  [-149.2, 275.2, 1.5, 0.6, 'tierra', '#6f6047'], [-144.8, 275.5, 1.2, 0.5, 'tierra', '#6f6047'], [-154.7, 268.3, 1.6, 0.7, 'tierra', '#6f6047'],
];
/** Panteón familiar de granito rosado: el único que se reconoce entero en las tres fotos aéreas. */
const PANTEON = { x: -152.75, z: 276.33, l: 3.6, w: 3.7 };
/** Tierra pisada entre la puerta y las sepulturas. */
const PASO: P2[] = [[-140.9, 273.6], [-142.6, 272.9], [-144.2, 272.75], [-146.2, 272.6], [-149, 272.55], [-151, 273], [-151, 273.9], [-149.2, 273.35], [-146.4, 273.4], [-144.4, 274.3], [-142.8, 275.1], [-140.95, 275.15]];
const dentro = (x: number, z: number, r: P2[]) => { let k = false; r.forEach(([ax, az], i) => { const [bx, bz] = r[(i + r.length - 1) % r.length]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) k = !k; }); return k; };

export function cementerio(m: Malla, suelo: Suelo, segs: Segmento[], firme: Firme, junco: (x: number, z: number, h: number, c: string) => void) {
  const caja = (P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: Color | string, mat: number, abajo = false) => m.con(mat, () => { P.caja(m, a, b, y0, y1, d0, d1, c, abajo); m.quad(P.en(a, y0, d0), P.en(b, y0, d0), P.en(b, y1, d0), P.en(a, y1, d0), c, [-P.nx, 0, -P.nz]); });
  /** Pieza recortada por un contorno, con su grueso: cabeceras, cruces y arcos. */
  const pieza = (P: Pared, q: P2[], d0: number, d1: number, c: Color | string, mat: number) => m.con(mat, () => {
    const giro = q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0) > 0 ? 1 : -1;
    for (const t of ShapeUtils.triangulateShape(q.map((p) => new Vector2(...p)), [])) for (const [d, s] of [[d1, 1], [d0, -1]]) m.tri(P.en(...q[t[0]], d), P.en(...q[t[1]], d), P.en(...q[t[2]], d), c, [P.nx * s, 0, P.nz * s]);
    q.forEach((p, i) => { const n = q[(i + 1) % q.length], a = (n[1] - p[1]) * giro, b = -(n[0] - p[0]) * giro; m.quad(P.en(p[0], p[1], d0), P.en(n[0], n[1], d0), P.en(n[0], n[1], d1), P.en(p[0], p[1], d1), c, [P.ux * a, b, P.uz * a]); });
  });
  const cruz = (s: number, y: number, h: number, w: number, g: number): P2[] => { const t = g / 2, b = y + h * 0.66; return [[s - t, y], [s + t, y], [s + t, b - t], [s + w / 2, b - t], [s + w / 2, b + t], [s + t, b + t], [s + t, y + h], [s - t, y + h], [s - t, b + t], [s - w / 2, b + t], [s - w / 2, b - t], [s - t, b - t]]; };
  const recta = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = new Pared(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L); return P; };

  // ---- Suelos: explanada de cemento, separada del muro por una franja de hierba. Dentro, hierba y el paso pisado ----
  const CEM = '#a69984';
  firme([[-139.6, 264.6], [-138.7, 262.6], [-137.3, 260.6], [-136.3, 258.4], [-132.4, 258.4], [-132.6, 262.6], [-131.9, 264], [-130.6, 264.6], [-129.6, 265.6], [-129, 267.2], [-129.75, 277.4], [-132.5, 277.25], [-139.7, 276.35], [-139.3, 266.4]], 0.12, MAT.hormigon, CEM, 1.5);
  firme(N.map(([x, z]): P2 => [x + (x < -149 ? 0.4 : -0.4), z + (z < 275 ? 0.4 : -0.4)]), 0.035, MAT.hierba, '#696d49', 1);
  firme(PASO, 0.05, MAT.tierra, '#8c7f66', 1, false);

  // ---- Muro de mampostería con mortero claro, chorretes oscuros bajo la albardilla y sillares en las esquinas ----
  const cima = N.map((p) => suelo(...p) + ALTO), claro = new Color(), sucio = new Color();
  const lado = (i: number, desde = 0) => {
    const P = recta(N[i], N[(i + 1) % 4]), y0 = cima[i], y1 = cima[(i + 1) % 4], top = (s: number) => y0 + ((y1 - y0) * s) / P.L, pie = (s: number) => { const [x, , z] = P.en(s, 0, 0); return suelo(x, z) - 0.6; };
    const este = i === 1, A = PUERTA - HUECO / 2, B = PUERTA + HUECO / 2, cortes = new Set([desde, P.L]); if (este) { cortes.add(A); cortes.add(B); }
    const n = Math.round(P.L / 0.55); for (let k = 1; k < n; k++) { const s = (P.L * k) / n; if (s > desde + 0.2 && (!este || Math.abs(s - A) > 0.2 && Math.abs(s - B) > 0.2)) cortes.add(s); }
    const S = [...cortes].sort((a, b) => a - b), g = pie(P.L / 2) + 0.6;
    // Cuánto chorrea la albardilla en cada punto: igual a los dos lados de cada corte, para que la mancha no haga escalones.
    const mancha = (s: number) => Math.pow(azar(Math.round(s * 40) + i * 97), 1.3), tono = (s: number) => azar(Math.round(s * 23) + i * 41);
    for (let k = 0; k + 1 < S.length; k++) { const a = S[k], b = S[k + 1], puerta = este && a >= A - 0.01 && b <= B + 0.01;
      for (const [d, q] of [[0, 1], [-G, -1]]) { const nn: V3 = [P.nx * q, 0, P.nz * q], [ox, , oz] = P.en(0, 0, d); m.marco = { ox, oz, ux: P.ux, uz: P.uz, tipo: 2, L: P.L, g };
        m.con(MAT.piedra, () => {
          const c = (s: number, sucia: number) => { matiz(PIEDRA, tono(s), 0.07, claro); return claro.clone().lerp(sucio.set('#2f2b27'), sucia); }, alto = (s: number) => top(s) - (este && q > 0 ? 0.3 : 0);
          if (puerta) { const y = (s: number) => top(s) - 0.36; m.quad(P.en(a, y(a), d), P.en(b, y(b), d), P.en(b, alto(b), d), P.en(a, alto(a), d), c(a, 0.3), nn); return; }
          // De arriba abajo: negro de humedad pegado a la albardilla, chorrete que se aclara y piedra limpia.
          const F: [(s: number) => number, (s: number) => number][] = [[alto, (s) => 0.35 + 0.6 * mancha(s)], [(s) => alto(s) - 0.16 - 0.2 * mancha(s), (s) => 0.15 + 0.65 * mancha(s)], [(s) => alto(s) - 0.45 - 0.75 * mancha(s), (s) => 0.22 * mancha(s)], [(s) => pie(s) + 0.85, () => 0], [pie, () => 0.22]];
          for (let f = 0; f + 1 < F.length; f++) { const [y1, m1] = F[f], [y0, m0] = F[f + 1], X = [P.en(a, y0(a), d), P.en(b, y0(b), d), P.en(b, y1(b), d), P.en(a, y1(a), d)], C = [c(a, m0(a)), c(b, m0(b)), c(b, m1(b)), c(a, m1(a))]; m.triC(X[0], X[1], X[2], [C[0], C[1], C[2]], nn); m.triC(X[0], X[2], X[3], [C[0], C[2], C[3]], nn); }
        }); m.marco = null; }
      // Franja lisa bajo la albardilla: solo se ve en el lado de la puerta.
      if (este) m.con(MAT.enfoscado, () => { const c = matiz('#8b867b', tono(a), 0.09), u = (s: number, h: number, d: number) => P.en(s, top(s) - h, d); m.quad(u(a, 0.3, 0.02), u(b, 0.3, 0.02), u(b, 0, 0.02), u(a, 0, 0.02), c, [P.nx, 0, P.nz]); m.quad(u(a, 0.3, 0), u(b, 0.3, 0), u(b, 0.3, 0.02), u(a, 0.3, 0.02), c, [0, -1, 0]); });
    }
    // Albardilla de losa delgada, en piezas.
    m.con(MAT.piedra, () => { const o = 0.09, h = 0.085, x0 = desde ? desde : -o, x1 = P.L + o, k = Math.round((x1 - x0) / 0.95); for (let j = 0; j < k; j++) { const a = x0 + ((x1 - x0) * j) / k + 0.004, b = x0 + ((x1 - x0) * (j + 1)) / k - 0.004, c = matiz('#a5a192', azar(j * 7 + i), 0.12), e = (s: number, y: number, d: number) => P.en(s, top(s) + y, d);
      m.quad(e(a, h, o), e(b, h, o), e(b, h + 0.02, -G - o), e(a, h + 0.02, -G - o), c, ARRIBA); for (const [d, q] of [[o, 1], [-G - o, -1]]) { m.quad(e(a, 0, d), e(b, 0, d), e(b, h + (q < 0 ? 0.02 : 0), d), e(a, h + (q < 0 ? 0.02 : 0), d), matiz('#77736a', azar(j), 0.1), [P.nx * q, 0, P.nz * q]); m.quad(e(a, 0, d), e(b, 0, d), e(b, 0, d - o * q), e(a, 0, d - o * q), '#5d594f', [0, -1, 0]); }
      if (j === 0 || j === k - 1) { const s = j ? b : a; m.quad(e(s, 0, o), e(s, 0, -G - o), e(s, h + 0.02, -G - o), e(s, h, o), c, [P.ux * (j ? 1 : -1), 0, P.uz * (j ? 1 : -1)]); } } });
    if (este) segs.push([...N[1], P.en(A, 0, 0)[0], P.en(A, 0, 0)[2]], [P.en(A, 0, 0)[0], P.en(A, 0, 0)[2], P.en(A, 0, -G)[0], P.en(A, 0, -G)[2]], [P.en(B, 0, 0)[0], P.en(B, 0, 0)[2], ...N[2]], [P.en(B, 0, 0)[0], P.en(B, 0, 0)[2], P.en(B, 0, -G)[0], P.en(B, 0, -G)[2]]); else segs.push([...N[i], ...N[(i + 1) % 4]]);
    // Por dentro también se choca con la cara del muro, no con su eje.
    const e = (s: number) => { const [x, , z] = P.en(s, 0, -G); return [x, z] as P2; }; if (este) segs.push([...e(G), ...e(A)], [...e(B), ...e(P.L - G)]); else segs.push([...e(G), ...e(P.L - G)]);
    return { P, top };
  };
  lado(0); const { P, top } = lado(1); lado(2); lado(3);
  // Sillares grises que asoman en las esquinas del noroeste, noreste y sureste.
  const esquina = (i: number, sem: number, piezas: number[][]) => { const A = recta(N[i], N[(i + 1) % 4]), B = recta(N[(i + 3) % 4], N[i]), g = suelo(...N[i]); piezas.forEach(([y, h, a, b], k) => { const c = matiz(k ? SILLAR : '#a9997f', azar(k * 5 + sem), 0.1), t = y ? y + 0.012 : -0.4, e = 0.018; caja(A, -e, a, g + t, g + y + h, -0.1, e, c, MAT.piedra, true); caja(B, B.L - b, B.L + e, g + t, g + y + h, -0.1, e, c, MAT.piedra, true); }); };
  esquina(1, 3, [[0, 0.3, 0.42, 0.5], [0.86, 0.5, 0.35, 0.55], [1.37, 0.42, 0.5, 0.8]]); esquina(0, 8, [[0, 0.36, 0.5, 0.42], [0.36, 0.42, 0.36, 0.5], [0.78, 0.4, 0.55, 0.38], [1.18, 0.42, 0.38, 0.55]]); esquina(2, 5, [[0, 0.34, 0.45, 0.4], [0.34, 0.4, 0.36, 0.5], [0.74, 0.42, 0.5, 0.36]]);

  // ---- Puerta: jambas y dintel de sillar con arco rebajado, hoja de chapa abierta hacia dentro, umbral y cruz de piedra sobre su peana ----
  { const [x, , z] = P.en(PUERTA + HUECO / 2, 0, 0), g = suelo(x, z) + 0.06 /* el terreno sube hacia el sur: el umbral se nivela por el lado alto */, w = HUECO / 2, t = top(PUERTA), J = 0.4, y0 = g + 1.64, f = 0.27, e = 0.035;
    caja(P, PUERTA - w - J, PUERTA + w + J, g - 0.6, g + 0.03, -G - 0.05, 0.1, '#8f8a7e', MAT.piedra);
    // Cada jamba, de tres sillares.
    for (const q of [-1, 1]) [[0.03, 0.62], [0.62, 1.2], [1.2, 1.64]].forEach(([a, b], k) => { const c = matiz(SILLAR, azar(k * 3 + q), 0.09), r = k % 2 ? J - 0.07 : J, s = [PUERTA + q * w, PUERTA + q * (w + r)].sort((u, v) => u - v); caja(P, s[0], s[1], g + a + 0.006, g + b, -G - e, e, c, MAT.piedra); });
    const arco: P2[] = Array.from({ length: 15 }, (_, k) => { const a = (Math.PI * k) / 14; return [PUERTA + Math.cos(a) * w, y0 + Math.sin(a) * f]; });
    pieza(P, [[PUERTA + w + J, y0], [PUERTA + w + J, t - 0.004], [PUERTA - w - J, t - 0.004], [PUERTA - w - J, y0], ...arco.slice().reverse()], -G - e, e, SILLAR, MAT.piedra);
    // Hoja única, sujeta en la jamba del sur y recogida contra el muro.
    { const [hx, , hz] = P.en(PUERTA + w - 0.03, 0, -G + 0.06), a = -1.75, ux = P.ux * -1, uz = P.uz * -1, H = new Pared(hx, hz, ux * Math.cos(a) - uz * Math.sin(a), ux * Math.sin(a) + uz * Math.cos(a), HUECO - 0.06), l = HUECO - 0.06, c = '#34383b', b = g + 0.05, h = 1.57;
      const forma: P2[] = [[0, b], [l, b], [l, b + h], ...Array.from({ length: 9 }, (_, k): P2 => { const v = (Math.PI * (k + 1)) / 10; return [l / 2 + (Math.cos(v) * l) / 2, b + h + Math.sin(v) * (f - 0.02)]; }), [0, b + h]]; pieza(H, forma, -0.018, 0.018, c, MAT.metal);
      for (const v of [0.02, 0.8, h - 0.06]) caja(H, 0.02, l - 0.02, b + v, b + v + 0.06, -0.034, 0.034, '#2b2f32', MAT.metal, true); for (const s of [0, l - 0.05]) caja(H, s, s + 0.05, b, b + h, -0.03, 0.03, '#2b2f32', MAT.metal, true);
      for (const v of [0.25, 1.4]) caja(H, -0.05, 0.16, b + v, b + v + 0.05, -0.045, 0.045, '#1f2224', MAT.metal, true); caja(H, l - 0.15, l - 0.05, b + 0.92, b + 1.1, -0.05, 0.05, '#4b4f52', MAT.metal, true); caja(H, l - 0.2, l - 0.08, b + 1, b + 1.025, -0.09, 0.09, '#8b8f92', MAT.metal, true);
      const p = H.en(0, 0, 0), q = H.en(l, 0, 0); segs.push([p[0], p[2], q[0], q[2]]); }
    const c = -G / 2, y = t + 0.1; caja(P, PUERTA - 0.52, PUERTA + 0.52, t + 0.06, y + 0.12, c - 0.24, c + 0.24, '#8f8b80', MAT.piedra); pieza(P, [[PUERTA - 0.27, y + 0.12], [PUERTA + 0.27, y + 0.12], [PUERTA + 0.13, y + 0.42], [PUERTA - 0.13, y + 0.42]], c - 0.15, c + 0.15, '#96928a', MAT.piedra);
    pieza(P, cruz(PUERTA, y + 0.42, 0.62, 0.46, 0.17), c - 0.085, c + 0.085, '#9b978d', MAT.piedra); }

  // ---- Caseta de la esquina suroeste: muros como los del cementerio y tejado de teja a dos aguas, con la cumbrera de este a oeste ----
  { const C: P2[] = [[-157.5, 282.5], [-153.3, 282.7], [-153.5, 286.2], [-157.7, 286.1]], ale = Math.max(cima[3], cima[2] + (cima[3] - cima[2]) * 0.75) + 0.14, pico = ale + 0.5; // en la foto del Catastro solo asoma el tejado por encima del muro
    C.forEach((a, k) => { const b = C[(k + 1) % 4], Q = recta(a, b), pie = Math.min(suelo(...a), suelo(...b)) - 0.6, [ox, , oz] = Q.en(0, 0, 0), q: P2[] = [[0, pie], [Q.L, pie], [Q.L, ale], ...(k % 2 ? [[Q.L / 2, pico - 0.04] as P2] : []), [0, ale]]; m.marco = { ox, oz, ux: Q.ux, uz: Q.uz, tipo: 2, L: Q.L, g: pie + 0.6 };
      m.con(MAT.piedra, () => { for (const t of ShapeUtils.triangulateShape(q.map((p) => new Vector2(...p)), [])) m.tri(Q.en(...q[t[0]], 0), Q.en(...q[t[1]], 0), Q.en(...q[t[2]], 0), matiz(PIEDRA, azar(k), 0.05), [Q.nx, 0, Q.nz]); }); m.marco = null; segs.push([...a, ...b]); });
    const Q = recta(C[0], C[1]), W = 3.55, o = 0.24, cae = (0.5 * o) / (W / 2), e = (s: number, y: number, d: number) => Q.en(s, y, -d), n = 16; // de noroeste a noreste; d: hacia el sur
    for (const [d0, q] of [[-o, 1], [W + o, -1]]) { const nn: V3 = [Q.nx * q * 0.33, 0.94, Q.nz * q * 0.33]; m.con(MAT.teja, () => m.quad(e(-o, ale - cae + 0.09, d0), e(Q.L + o, ale - cae + 0.09, d0), e(Q.L + o, pico + 0.09, W / 2), e(-o, pico + 0.09, W / 2), '#a27c68', nn));
      m.con(MAT.madera, () => m.quad(e(-o, ale - cae, d0), e(Q.L + o, ale - cae, d0), e(Q.L + o, pico, W / 2), e(-o, pico, W / 2), '#5a4838', [0, -1, 0]));
      m.con(MAT.barro, () => { m.quad(e(-o, ale - cae, d0), e(Q.L + o, ale - cae, d0), e(Q.L + o, ale - cae + 0.09, d0), e(-o, ale - cae + 0.09, d0), '#9a6c55', [Q.nx * q, 0, Q.nz * q]); for (const [s, u] of [[-o, -1], [Q.L + o, 1]]) m.quad(e(s, ale - cae, d0), e(s, pico, W / 2), e(s, pico + 0.09, W / 2), e(s, ale - cae + 0.09, d0), '#9a6c55', [Q.ux * u, 0, Q.uz * u]); }); }
    // Tejas de la cumbrera, una a una.
    m.con(MAT.barro, () => { for (let k = 0; k < n; k++) { const a = -o + ((Q.L + 2 * o) * k) / n, b = -o + ((Q.L + 2 * o) * (k + 1)) / n + 0.03, c = matiz('#a8705a', azar(k + 5), 0.14), v = (s: number, t: number, r: number) => e(s, pico + 0.06 + Math.sin(t) * r, W / 2 + Math.cos(t) * r); for (let j = 0; j < 4; j++) { const t0 = (Math.PI * j) / 4, t1 = (Math.PI * (j + 1)) / 4, tm = (t0 + t1) / 2; m.quad(v(a, t0, 0.095), v(b, t0, 0.11), v(b, t1, 0.11), v(a, t1, 0.095), c, [-Q.nx * Math.cos(tm), Math.sin(tm), -Q.nz * Math.cos(tm)]); } } }); }

  // ---- Sepulturas ----
  const EX = Math.cos(0.0422), EZ = Math.sin(0.0422);
  /** Eje de una sepultura: s hacia el sur y d hacia el este, desde el centro de la cabecera, que va al oeste. */
  const eje = (x: number, z: number, l: number, w: number) => { const p = new Pared(x - (EX * l) / 2, z - (EZ * l) / 2, -EZ, EX, w), q = [[-w / 2, 0], [w / 2, 0], [w / 2, l], [-w / 2, l]].map(([s, d]) => { const [a, , b] = p.en(s, 0, d); return suelo(a, b) + 0.05; }); return { p, alto: Math.max(...q), bajo: Math.min(...q) - 0.3 }; };
  const choca = (p: Pared, w: number, l: number) => { const a = Math.max(0.06, w / 2 - 0.12), q = [[-a, 0.05], [a, 0.05], [a, l - 0.1], [-a, l - 0.1]].map(([s, d]) => { const [x, , z] = p.en(s, 0, d); return [x, z] as P2; }); q.forEach((v, k) => segs.push([...v, ...q[(k + 1) % 4]])); };
  /** Losa con el canto matado. */
  const losa = (p: Pared, a: number, b: number, y: number, h: number, d0: number, d1: number, c: Color | string, mat: number) => { const v = 0.018; caja(p, a, b, y, y + h - v, d0, d1, c, mat); m.con(mat, () => { const A = [[a, d0], [b, d0], [b, d1], [a, d1]], B = [[a + v, d0 + v], [b - v, d0 + v], [b - v, d1 - v], [a + v, d1 - v]], e = (q: number[], t: number) => p.en(q[0], y + t, q[1]); m.quad(e(B[0], h), e(B[1], h), e(B[2], h), e(B[3], h), c, ARRIBA); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([s, d], k) => { const j = (k + 1) % 4; m.quad(e(A[k], h - v), e(A[j], h - v), e(B[j], h), e(B[k], h), c, [p.ux * s + p.nx * d, 1, p.uz * s + p.nz * d]); }); }); };
  const cabecera = (p: Pared, w: number, y: number, h: number, d0: number, d1: number, c: Color | string, tipo: Tumba[6], mat: number) => {
    const a = w / 2, arco = (r: number, yy: number, k = 12): P2[] => Array.from({ length: k + 1 }, (_, i) => { const t = (Math.PI * i) / k; return [Math.cos(t) * r, yy + Math.sin(t) * r * 0.55]; });
    if (tipo === 'arco') pieza(p, [[-a, y], [a, y], ...arco(a, y + h - a * 0.55)], d0, d1, c, mat);
    else if (tipo === 'hombros') pieza(p, [[-a, y], [a, y], [a, y + h * 0.62], [a * 0.62, y + h * 0.7], ...arco(a * 0.5, y + h - a * 0.28), [-a * 0.62, y + h * 0.7], [-a, y + h * 0.62]], d0, d1, c, mat);
    else if (tipo === 'cruz') { losa(p, -a, a, y, h * 0.42, d0 - 0.03, d1 + 0.05, c, mat); pieza(p, cruz(0, y + h * 0.42, h * 0.78, Math.min(0.5, w * 0.6), 0.11), d0 + 0.005, d1 - 0.005, c, mat); return; }
    else losa(p, -a, a, y, h, d0, d1, c, mat);
    // Cruz en relieve, sin letras.
    const s = tipo === 'recta' ? -a * 0.62 : 0; pieza(p, cruz(s, y + h * 0.5, h * 0.36, h * 0.22, 0.028), d1, d1 + 0.012, '#8e8c86', MAT.metal);
  };
  const ocupa: number[][] = [];
  TUMBAS.forEach(([x, z, l, w, clase, col, cab], k) => {
    const { p, alto: g, bajo } = eje(x, z, l, w), a = w / 2, c = matiz(col, azar(k * 3), 0.04), base = matiz('#a09b8e', azar(k), 0.08); ocupa.push([x, z, l / 2, a]);
    const pulida = clase === 'alta' && k === 0 ? MAT.liso : MAT.piedra;
    if (clase === 'losa') { caja(p, -a, a, bajo, g + 0.12, 0, l, base, MAT.hormigon); caja(p, -a + 0.05, a - 0.05, g + 0.12, g + 0.27, 0.05, l - 0.05, c, pulida); losa(p, -a + 0.02, a - 0.02, g + 0.27, 0.06, 0.02, l - 0.02, c, pulida); if (cab) cabecera(p, w - 0.14, g + 0.33, 0.62 + 0.16 * azar(k + 2), 0.08, 0.2, c, cab, pulida); choca(p, w, l); }
    else if (clase === 'alta') { caja(p, -a, a, bajo, g + 0.14, 0, l, base, MAT.hormigon); caja(p, -a + 0.07, a - 0.07, g + 0.14, g + 0.52, 0.07, l - 0.07, c, pulida); losa(p, -a + 0.02, a - 0.02, g + 0.52, 0.08, 0.02, l - 0.02, c, pulida); if (cab) cabecera(p, w - 0.2, g + 0.6, 0.72, 0.1, 0.24, c, cab, pulida); choca(p, w, l); }
    else if (clase === 'vieja') { // Cerco de piedra con tierra dentro o losa gastada, y cabecera tosca.
      for (const s of [-1, 1]) caja(p, s < 0 ? -a : a - 0.11, s < 0 ? -a + 0.11 : a, bajo, g + 0.15, 0, l, base, MAT.piedra); for (const d of [0, l - 0.12]) caja(p, -a + 0.11, a - 0.11, bajo, g + 0.14, d, d + 0.12, base, MAT.piedra);
      if (k % 3) losa(p, -a + 0.1, a - 0.1, g + 0.04, 0.09, 0.11, l - 0.11, c, MAT.piedra); else m.con(MAT.tierra, () => m.quad(p.en(-a + 0.1, g + 0.07, 0.1), p.en(a - 0.1, g + 0.07, 0.1), p.en(a - 0.1, g + 0.07, l - 0.1), p.en(-a + 0.1, g + 0.07, l - 0.1), '#7c6f57', ARRIBA));
      if (cab) cabecera(p, w - 0.12, g + 0.12, 0.66 + 0.2 * azar(k), 0.02, 0.15, c, cab, MAT.piedra); choca(p, w, l); }
    else if (clase === 'estela') { losa(p, -a, a, bajo, g + 0.16 - bajo, 0, l, base, MAT.piedra); cabecera(p, w * 0.8, g + 0.16, 0.95, l / 2 - 0.08, l / 2 + 0.06, c, cab, MAT.piedra); choca(p, w, l); }
    else if (clase === 'hierro') { losa(p, -a, a, bajo, g + 0.2 - bajo, 0, l, c, MAT.piedra); const d = l / 2, y = g + 0.2; pieza(p, cruz(0, y, 0.95, 0.5, 0.032), d - 0.012, d + 0.012, '#2c2a29', MAT.metal); for (const [s, v] of [[-0.25, 0.627], [0.25, 0.627], [0, 0.95]]) pieza(p, Array.from({ length: 8 }, (_, i): P2 => [s + Math.cos((i * Math.PI) / 4) * 0.045, y + v + Math.sin((i * Math.PI) / 4) * 0.045]), d - 0.014, d + 0.014, '#2c2a29', MAT.metal); choca(p, w, l); }
    else m.con(MAT.tierra, () => { // Túmulo de tierra: lomo bajo que nace a ras del suelo.
      const u = 14, R = [1, 0.8, 0.5, 0], v = (i: number, q: number): [V3, V3] => { const r = R[q], e = (i / u) * Math.PI * 2, s = Math.cos(e) * a * r, d = Math.sin(e) * (l / 2) * r, [px, , pz] = p.en(s, 0, l / 2 + d), n: V3 = [p.ux * s * 0.5 + p.nx * d * 0.25, 0.7, p.uz * s * 0.5 + p.nz * d * 0.25]; return [[px, suelo(px, pz) + 0.03 + 0.15 * (1 - r * r), pz], n]; };
      for (let i = 0; i < u; i++) for (let q = 0; q < 3; q++) { const A = v(i, q), B = v(i + 1, q), C = v(i + 1, q + 1), D = v(i, q + 1); m.triS(A[0], B[0], C[0], A[1], B[1], C[1], col); if (q < 2) m.triS(A[0], C[0], D[0], A[1], C[1], D[1], col); } });
  });
  // Panteón: base rosada con bordillo, tres losas y una cabecera corrida al oeste, la que da la sombra larga en las fotos.
  { const { x, z, l, w } = PANTEON, { p, alto: g, bajo } = eje(x, z, l, w), R = '#b39a90', a = w / 2; ocupa.push([x, z, l / 2, a]); caja(p, -a, a, bajo, g + 0.16, 0, l, '#b8a69a', MAT.hormigon);
    for (const s of [-1, 1]) losa(p, s < 0 ? -a : a - 0.2, s < 0 ? -a + 0.2 : a, g + 0.16, 0.14, 0, l, '#c3b2a6', MAT.liso); losa(p, -a + 0.2, a - 0.2, g + 0.16, 0.14, l - 0.2, l, '#c3b2a6', MAT.liso);
    for (let k = 0; k < 3; k++) { const s = -1.1 + k * 1.1; caja(p, s - 0.42, s + 0.42, g + 0.16, g + 0.36, 1.05, 3.1, matiz(R, azar(k), 0.05), MAT.liso); losa(p, s - 0.46, s + 0.46, g + 0.36, 0.07, 1, 3.15, matiz(R, azar(k), 0.05), MAT.liso); }
    losa(p, -1.55, 1.55, g + 0.16, 0.3, 0.55, 0.95, R, MAT.liso); losa(p, -1.4, 1.4, g + 0.46, 0.72, 0.65, 0.83, R, MAT.liso); pieza(p, cruz(0, g + 1.18, 0.6, 0.38, 0.11), 0.69, 0.79, R, MAT.liso); for (let k = 0; k < 3; k++) pieza(p, cruz(-1.1 + k * 1.1, g + 0.78, 0.26, 0.16, 0.024), 0.83, 0.842, '#6f635c', MAT.metal); choca(p, w, l); }

  // Hierba alta: rala junto al paso, más espesa contra el muro y entre las sepulturas. Ni en el paso ni encima de las losas.
  const VERDE = ['#6d8244', '#83904f', '#5b7038', '#8f9358'];
  for (let k = 0; k < 760; k++) { const s = 0.045 + 0.91 * azar(k * 3 + 1), t = 0.045 + 0.91 * azar(k * 7 + 4), x = N[0][0] + (N[1][0] - N[0][0]) * s + (N[3][0] - N[0][0]) * t, z = N[0][1] + (N[1][1] - N[0][1]) * s + (N[3][1] - N[0][1]) * t, borde = Math.min(s, t, 1 - s, 1 - t) < 0.09;
    if (dentro(x, z, PASO) || ocupa.some(([a, b, l, w]) => Math.abs(x - a) < l + 0.16 && Math.abs(z - b) < w + 0.2) || Math.hypot(x - ARBOL_CEMENTERIO[0], z - ARBOL_CEMENTERIO[1]) < 0.7) continue; junco(x, z, (borde ? 0.22 : 0.1) + 0.17 * azar(k), VERDE[k % 4]); }
}
