/** La Calleja 2 (parcela 3230301, partes 1 y 2): casa de una planta de mampostería y su jardín.
 *  Planta y linde oeste, del Catastro. Huecos, cercos, reja y muebles, medidos sobre la foto del jardín de julio de 2023 y la de fachada del Catastro (2015). Sendas y matas grandes, por la foto aérea.
 *  Estimado: el nivel del jardín, el tejado del anejo, los costados y la trasera (sin huecos: no se ven) y el interior de la barbacoa. */
import { Color, ShapeUtils, Vector2 } from 'three';
import { alturaTerreno, azar, dentro, registrarSuelo, type Datos } from '../datos';
import { antena, placa, teja } from './carpinteria';
import type { Segmento } from './edificios';
import { jardinera, maceta, mata } from './maceteros';
import { MAT, type Malla, type V3 } from './malla';
import { type P2, Plano, cuadro, tono, torno, tubo, voluta } from './mon/taller';
import { Pared } from './pared';
import { SOLERAS } from './vertice';

type Suelo = (x: number, z: number) => number;
export const esCalleja2 = (id: string) => id === '3230301VM9633S_part1' || id === '3230301VM9633S_part2';

/** Fachada sur, de oeste a este, y cota de la solera de la puerta. */
const A: P2 = [-122, -160.8], B: P2 = [-111, -158.5], Y = -2.36;
/** Linde oeste del Catastro, de la calle a la esquina noroeste de la casa. */
const LINDE: P2[] = [[-128.32, -152.18], [-127.6, -156.3], [-126.9, -160.5], [-126.7, -161.1], [-126, -163.2], [-125, -164.6], [-124.5, -165.3], [-122.6, -166.7], [-121.5, -167.5], [-120.25, -166.95]];
/** El jardín va casi llano y queda más alto que la calle del oeste: lo aguantan los muros. */
const llano = (x: number, z: number) => -2.37 + 0.028 * (x + 111.5) - 0.075 * (z + 158.4);
const JARDIN: number[] = [-128.26, -152.34, ...LINDE.slice(1, 9).flatMap(([x, z]) => [x + 0.03, z + 0.02]), -120.2, -166.9, -121.6, -160.95, -111.1, -158.75, -111.55, -155, -111.5, -152.1, -115.6, -152.05];
/** Árbol viejo del rincón y el pequeño de junto al muro: [x, z, talla, tipo, estirón]. */
const ARBOLES = [[-127.25, -154.55, 1.85, 4], [-126.05, -159.95, 1.05, 0, 1.3]];

/** Nivel del jardín y sus dos árboles. Se llama al empezar a cocinar, antes de levantar nada. */
export function sueloCalleja2(d: Datos) {
  registrarSuelo(d, { x0: -128.4, x1: -111, z0: -167.7, z1: -152, dentro: (x, z) => dentro(x, z, JARDIN), y: (x, z) => Math.max(llano(x, z), alturaTerreno(d, x, z)) });
  (d.arboles ??= []).push(...ARBOLES);
}

const TEJA = '#7d4a3c', CANAL = '#2c2320', CREMA = '#e2d8b8', VUELO = '#d9cda4', PIEDRA = '#94826b', HIERRO = '#1d1c1c', ZINC = '#a9afb3', SOLERA = '#b2a797', ARRIBA: V3 = [0, 1, 0], ABAJO: V3 = [0, -1, 0];

export function calleja2(m: Malla, segs: Segmento[], suelo: Suelo) {
  const P = new Plano(A, B, Y), L = P.L, w = (s: number, v: number): P2 => { const e = P.en(s, 0, v); return [e[0], e[2]]; };
  /** Eje de un mueble: origen, dirección del largo y cota. */
  const eje = (x: number, z: number, ux: number, uz: number, y = suelo(x, z) + 0.045) => new Plano([x, z], [x + ux, z + uz], y);
  /** Pieza cerrada: perfil convexo [v, h] extruido de s0 a s1. */
  const pieza = (Q: Plano, s0: number, s1: number, r: P2[], c: string) => {
    const cv = r.reduce((t, p) => t + p[0], 0) / r.length, ch = r.reduce((t, p) => t + p[1], 0) / r.length;
    r.forEach((a, k) => { const b = r[(k + 1) % r.length]; m.quad(Q.en(s0, a[1], a[0]), Q.en(s1, a[1], a[0]), Q.en(s1, b[1], b[0]), Q.en(s0, b[1], b[0]), c, Q.dir(0, (a[1] + b[1]) / 2 - ch, (a[0] + b[0]) / 2 - cv)); });
    for (const [s, g] of [[s0, -1], [s1, 1]]) for (let k = 1; k + 1 < r.length; k++) m.tri(Q.en(s, r[0][1], r[0][0]), Q.en(s, r[k][1], r[k][0]), Q.en(s, r[k + 1][1], r[k + 1][0]), c, Q.dir(g, 0, 0));
  };
  const bl = (Q: Plano, s0: number, s1: number, h0: number, h1: number, v0: number, v1: number, c: string) => pieza(Q, s0, s1, [[v0, h0], [v1, h0], [v1, h1], [v0, h1]], c);
  /** Cara plana de puntos cualquiera en el mundo. */
  const lamina = (r: P2[], y: (p: P2) => number, c: string, hacia: V3) => { for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const [a, b, e] = t.map((i): V3 => [r[i][0], y(r[i]), r[i][1]]); m.tri(a, b, e, c, hacia); } };

  // ---------- casa: muros ----------
  const D: P2 = [-120.5, -167.1], C: P2 = [-110, -165.2], loc = ([x, z]: P2): P2 => [(x - A[0]) * P.u[0] + (z - A[1]) * P.u[2], (x - A[0]) * P.n[0] + (z - A[1]) * P.n[2]];
  const CU = -3.35, HC = 3.93, PEN = 0.266, V1 = 0.6, V0 = 2 * CU - V1, S0 = -0.3, S1 = L + 0.3, SOF = 2.54, tej = (v: number) => HC - PEN * Math.abs(v - CU), bajo = (v: number) => tej(v) - 0.12;
  const VEN: P2[] = [[1.79, 2.99], [7.41, 8.61]], AL = 0.87, DI = 2.09, PU: P2 = [4.41, 5.39], HP = 2.1, PIE = -1.3;
  P.con(m, 2, () => P.pano(m, [[0, PIE], [PU[0], PIE], [PU[0], HP], [PU[1], HP], [PU[1], PIE], [L, PIE], [L, SOF + 0.03], [0, SOF + 0.03]], VEN.map(([a, b]) => cuadro(a, b, AL, DI)), 0, PIEDRA));
  for (const [a, b] of [[B, C], [C, D], [D, A]] as [P2, P2][]) {
    const Q = new Plano(a, b, Y), v = (s: number) => loc([a[0] + Q.u[0] * s, a[1] + Q.u[2] * s])[1], va = v(0), vb = v(Q.L), sc = ((CU - va) / (vb - va)) * Q.L;
    Q.con(m, 2, () => Q.pano(m, [[0, PIE], [Q.L, PIE], [Q.L, bajo(vb)], ...(sc > 0 && sc < Q.L ? [[sc, bajo(CU)] as P2] : []), [0, bajo(va)]], [], 0, PIEDRA));
  }
  for (const [a, b] of [[A, B], [B, C], [C, D], [D, A]] as [P2, P2][]) segs.push([...a, ...b]);

  // ---------- tejado a dos aguas, con la cumbrera a lo largo de la fachada ----------
  m.con(MAT.teja, () => { for (const v of [V1, V0]) m.quad(P.en(S0, tej(v), v), P.en(S1, tej(v), v), P.en(S1, HC, CU), P.en(S0, HC, CU), TEJA, ARRIBA); });
  for (const [v, g, k] of [[V1, 1, 0], [V0, -1, -6.62]] as [number, number, number][]) m.con(MAT.enfoscado, () => { // vuelo crema: cielo plano, frente y tapas
    m.quad(P.en(S0, SOF, k), P.en(S1, SOF, k), P.en(S1, SOF, v), P.en(S0, SOF, v), VUELO, ABAJO);
    m.quad(P.en(S0, SOF, v), P.en(S1, SOF, v), P.en(S1, tej(v), v), P.en(S0, tej(v), v), VUELO, P.dir(0, 0, g));
    for (const [s, q] of [[S0, -1], [S1, 1]]) m.quad(P.en(s, SOF, k), P.en(s, SOF, v), P.en(s, tej(v), v), P.en(s, tej(k), k), VUELO, P.dir(q, 0, 0));
    for (const [a, b] of [[S0, 0.25], [L - 0.45, S1]]) m.quad(P.en(a, SOF, k), P.en(b, SOF, k), P.en(b, tej(k), k), P.en(a, tej(k), k), VUELO, P.dir(0, 0, -g));
  });
  m.con(MAT.enfoscado, () => { for (const [s, q, i] of [[S0, -1, 0.25], [S1, 1, L - 0.45]]) for (const v of [0, -6.62]) { // aleros de los hastiales
    m.quad(P.en(s, bajo(v), v), P.en(i, bajo(v), v), P.en(i, bajo(CU), CU), P.en(s, bajo(CU), CU), VUELO, ABAJO);
    m.quad(P.en(s, bajo(v), v), P.en(s, bajo(CU), CU), P.en(s, HC, CU), P.en(s, tej(v), v), VUELO, P.dir(q, 0, 0)); } });
  m.con(MAT.barro, () => {
    const n = Math.round((S1 - S0) / 0.215), p = (S1 - S0) / n, col = (k: number) => tono(['#84503f', '#925a47', '#754236', '#99654f'][Math.floor(azar(k * 3.7) * 4)], azar(k), 0.12);
    for (const [v, g] of [[V1, 1], [V0, -1]]) for (let k = 0; k < n; k++) { const s = S0 + (k + 0.5) * p; teja(m, P.en(s, tej(v) - 0.02, v + 0.07 * g), P.en(s, tej(v - 0.5 * g) + 0.005, v - 0.5 * g), 0.095, col(k + v), 4); }
    for (let k = 0; k < 28; k++) { const a = S0 - 0.03 + ((S1 - S0 + 0.06) * k) / 28, b = S0 - 0.03 + ((S1 - S0 + 0.06) * (k + 1)) / 28 + 0.05; teja(m, P.en(a, HC - 0.02, CU), P.en(b, HC - 0.005, CU), 0.13, col(k + 50), 4); }
    teja(m, P.en(S1 + 0.03, HC - 0.02, CU), P.en(S1 - 0.4, HC - 0.02, CU), 0.13, TEJA, 4); // última: enseña su boca
    for (const s of [S0, S1]) for (const g of [1, -1]) for (let k = 0; k < 9; k++) { const v = (f: number) => CU + g * (3.95 - 0.44 * f), x = v(k), y = v(Math.min(8.95, k + 1.1)); teja(m, P.en(s, tej(x) + 0.0, x), P.en(s, tej(y) + 0.015, y), 0.1, col(k * 7 + s), 4); }
  });
  // Canalón y bajante oscuros. El codo de la esquina oeste se ve en las dos fotos; el lado norte, igual por lógica.
  m.con(MAT.metal, () => {
    for (const [v, g] of [[V1, 1], [V0, -1]]) pieza(P, S0 - 0.04, S1 + 0.04, [[v, 2.7], [v + 0.05 * g, 2.655], [v + 0.11 * g, 2.67], [v + 0.14 * g, 2.73], [v + 0.14 * g, 2.8], [v, 2.8]], CANAL);
    tubo(m, [P.en(-0.2, 2.68, 0.67), P.en(-0.2, 2.5, 0.67), P.en(-0.19, 2.4, 0.58), P.en(-0.14, 2.28, 0.2), P.en(-0.08, 2.2, -0.06), P.en(-0.06, 2.08, -0.14), P.en(0.02, -0.3, -0.16)], 0.04, CANAL, 8);
  });
  // Chimenea de ladrillo con sombrerete de placas y antena detrás.
  { const s = 8.95, v = -3.95, a = 0.25, h0 = tej(v) - 0.25, h1 = HC + 0.72;
    ([[s - a, v + a, s + a, v + a], [s + a, v + a, s + a, v - a], [s + a, v - a, s - a, v - a], [s - a, v - a, s - a, v + a]]).forEach(([p, q, e, f]) => { const Q = new Plano(w(p, q), w(e, f), Y); Q.con(m, 4, () => Q.rect(m, 0, Q.L, h0, h1, 0, '#8f5a49')); });
    m.con(MAT.metal, () => bl(P, s - a - 0.03, s + a + 0.03, tej(v - a) - 0.05, tej(v + a) + 0.06, v - a - 0.03, v + a + 0.03, '#6b5a50'));
    m.con(MAT.hormigon, () => { for (let k = 0; k < 4; k++) bl(P, s - a - 0.02, s + a + 0.02, h1 + k * 0.075, h1 + 0.035 + k * 0.075, v - a - 0.02, v + a + 0.02, '#77706a'); bl(P, s - a - 0.05, s + a + 0.05, h1 + 0.3, h1 + 0.35, v - a - 0.05, v + a + 0.05, '#6d6762'); });
    m.con(MAT.liso, () => bl(P, s - a + 0.06, s + a - 0.06, h1 - 0.02, h1 + 0.31, v - a + 0.06, v + a - 0.06, '#1c1917'));
    const q = P.en(10.05, tej(-3.8), -3.8); antena(m, q[0], q[1], q[2], 0.05); }

  // ---------- fachada: cercos, ventanas, puerta ----------
  m.con(MAT.enfoscado, () => {
    for (const [a, b] of VEN) {
      for (const [q, r] of [[a - 0.19, a], [b, b + 0.19]]) P.caja(m, q, r, AL - 0.02, DI, 0, 0.022, CREMA); P.caja(m, a - 0.28, b + 0.28, DI, DI + 0.25, 0, 0.022, CREMA);
      P.derrame(m, cuadro(a, b, AL, DI), 0.022, -0.16, CREMA);
    }
    for (const [q, r] of [[PU[0] - 0.2, PU[0]], [PU[1], PU[1] + 0.18]]) { P.caja(m, q, r, -0.02, HP - 0.05, 0, 0.022, CREMA); P.caja(m, q + 0.03, r - 0.03, HP - 0.05, HP, 0, 0.022, CREMA); }
    P.derrame(m, cuadro(PU[0], PU[1], -0.02, HP), 0.022, -0.1, CREMA);
  });
  m.con(MAT.barro, () => { for (const [a, b] of VEN) P.caja(m, a - 0.02, b + 0.02, AL - 0.045, AL + 0.006, -0.16, 0.05, '#a4603f', 0.008); });
  for (const [a, b] of VEN) {
    m.con(MAT.plastico, () => {
      P.rect(m, a, b, AL, DI, -0.155, '#e9ebea'); for (const [q, r] of [[a, a + 0.05], [b - 0.05, b]]) P.caja(m, q, r, AL, DI, -0.155, -0.12, '#f1f2f0'); P.caja(m, a, b, AL, AL + 0.06, -0.155, -0.12, '#f1f2f0');
      for (let h = AL + 0.1; h < DI - 0.02; h += 0.05) P.rect(m, a + 0.05, b - 0.05, h, h + 0.007, -0.152, '#b9bdbd');
    });
    // Reja: barrotes, dos travesaños, rombo de volutas en el centro y volutas en las calles de los lados.
    m.con(MAT.metal, () => {
      const v = -0.035, c = (a + b) / 2, h0 = AL + 0.17, h1 = DI - 0.13, md = (h0 + h1) / 2, q = (l: P2[], r = 0.006) => tubo(m, l.map(([s, h]) => P.en(s, h, v + 0.012)), r, HIERRO, 4), n = 7;
      for (let k = 0; k < n; k++) { const s = a + 0.09 + ((b - a - 0.18) * k) / (n - 1); tubo(m, [P.en(s, h0 - 0.1, v), P.en(s, h1 + 0.09, v)], 0.0075, HIERRO, 4); }
      for (const h of [h0, h1]) P.caja(m, a - 0.005, b + 0.005, h - 0.009, h + 0.009, v - 0.01, v + 0.012, HIERRO);
      for (const g of [-1, 1]) for (const e of [-1, 1]) {
        const pt = (x: number, y: number): P2 => [c + g * x, md + e * y];
        q([pt(0.02, 0.31), pt(0.055, 0.34), pt(0.075, 0.31), pt(0.05, 0.285), pt(0.02, 0.29), pt(0.05, 0.23), pt(0.115, 0.13), pt(0.13, 0.08), pt(0.105, 0.03), pt(0.065, 0.035), pt(0.06, 0.07), pt(0.09, 0.075)]);
        const o = c + g * ((b - a) / 2 - 0.045);
        q([...voluta(o + g * 0.005, md + e * 0.36, 0.006, 0.03, 0, 1.2, 12), [o - g * 0.03, md + e * 0.27], [o + g * 0.025, md + e * 0.17], ...voluta(o, md + e * 0.12, 0.03, 0.006, 0.6, 1.2, 12)], 0.005);
      }
    });
  }
  m.con(MAT.metal, () => { // puerta de chapa lisa
    const [a, b] = PU, c = '#4c332c'; P.rect(m, a, b, -0.02, HP, -0.1, c);
    for (const [q, r] of [[a, a + 0.045], [b - 0.045, b]]) P.caja(m, q, r, 0, HP, -0.1, -0.06, '#432c26'); P.caja(m, a, b, HP - 0.045, HP, -0.1, -0.06, '#432c26'); P.caja(m, a + 0.05, b - 0.05, 0.015, HP - 0.05, -0.1, -0.078, c);
    P.caja(m, b - 0.14, b - 0.1, 0.96, 1.12, -0.078, -0.066, '#2a2220'); tubo(m, [P.en(b - 0.12, 1.06, -0.066), P.en(b - 0.12, 1.06, -0.035), P.en(b - 0.23, 1.06, -0.035)], 0.008, '#2a2220', 5); P.caja(m, a + 0.4, a + 0.42, 1.0, 1.12, -0.078, -0.055, '#2a2220');
    for (const h of [0.3, 1.75]) P.caja(m, a + 0.04, a + 0.06, h, h + 0.1, -0.078, -0.055, '#2a2220');
  });
  placa(m, new Pared(B[0], B[1], -P.u[0], -P.u[2], L), [], 2, Y, undefined, 0, { en: 'pared', a: 5.28, b: 2.29 } as Parameters<typeof placa>[7]);
  m.con(MAT.metal, () => tubo(m, [P.en(5.72, SOF, 0.02), P.en(5.48, SOF - 0.06, 0.02), P.en(5.44, SOF - 0.16, 0.02), P.en(5.44, 2.08, 0.02)], 0.008, '#22201f', 4));
  { // farolillo de forja colgado del vuelo
    const c = P.en(4.78, 0, 0.3), e = (h: number): V3 => [c[0], c[1] + h, c[2]];
    m.con(MAT.metal, () => { torno(m, e(0), [[0.045, SOF], [0.04, SOF - 0.03], [0.008, SOF - 0.035], [0.008, 2.36], [0.03, 2.34], [0.06, 2.31], [0.155, 2.25], [0.15, 2.235], [0.07, 2.24]], 8, HIERRO, 0, false); for (let k = 0; k < 4; k++) { const a = 0.785 + k * 1.571, x = Math.cos(a), z = Math.sin(a); tubo(m, [[c[0] + x * 0.085, c[1] + 2.24, c[2] + z * 0.085], [c[0] + x * 0.05, c[1] + 2.05, c[2] + z * 0.05]], 0.006, HIERRO, 4); } torno(m, e(0), [[0.002, 2.025], [0.055, 2.05], [0.05, 2.06]], 8, HIERRO, 0, false); });
    m.con(MAT.vidrio, () => torno(m, e(0), [[0.045, 2.055], [0.078, 2.24]], 8, '#8a6a3e', 0, false));
  }

  // ---------- anejo del este: revoco crema, tejado a un agua y puerta de chapa nervada ----------
  { const R: P2[] = [[-110.7, -160.9], [-106.7, -160.2], [-105.5, -166.5], [-109.3, -166.8], [-109.9, -165.5], C], cae = (p: P2) => 2.5 - 0.13 * (loc(p)[0] - 11), y = (p: P2) => Y + cae(p), c = '#dccfb0';
    R.slice(0, 5).forEach((a, k) => { const b = R[k + 1], Q = new Plano(a, b, Y); Q.con(m, 3, () => Q.pano(m, [[0, PIE], [Q.L, PIE], [Q.L, cae(b) - 0.1], [0, cae(a) - 0.1]], [], 0, c)); segs.push([...a, ...b]); });
    const e = ([s, v]: P2) => w(s, v), T: P2[] = [[10.98, -2.2], [15.4, -2.32], [15.27, -9.22], [10.98, -8.72], [10.7, -7.3], [10.8, -6.5]].map((q) => e(q as P2));
    m.con(MAT.teja, () => lamina(T, y, '#80503f', ARRIBA)); m.con(MAT.enfoscado, () => { lamina(T, (p) => y(p) - 0.12, VUELO, ABAJO); T.forEach((a, k) => { const b = T[(k + 1) % T.length]; m.quad([a[0], y(a) - 0.12, a[1]], [b[0], y(b) - 0.12, b[1]], [b[0], y(b), b[1]], [a[0], y(a), a[1]], VUELO, [b[1] - a[1] ? -(b[1] - a[1]) : 0, 0, b[0] - a[0]]); }); });
    m.con(MAT.barro, () => { for (const [a, b] of [[T[0], T[1]], [T[3], T[2]]] as [P2, P2][]) for (let k = 0; k < 10; k++) { const f = (t: number): V3 => { const p: P2 = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t]; return [p[0], y(p) + 0.01, p[1]]; }; teja(m, f(k / 10), f(Math.min(1, (k + 1.1) / 10)), 0.095, tono(TEJA, azar(k * 5 + a[0]), 0.14), 4); }
      for (let k = 0; k < 31; k++) { const t = (k + 0.5) / 31, p: P2 = [T[1][0] + (T[2][0] - T[1][0]) * t, T[1][1] + (T[2][1] - T[1][1]) * t]; teja(m, [p[0] + P.u[0] * 0.06, y(p) - 0.01, p[1] + P.u[2] * 0.06], [p[0] - P.u[0] * 0.42, y(p) + 0.06, p[1] - P.u[2] * 0.42], 0.095, tono(TEJA, azar(k * 3 + 0.5), 0.14), 4); } });
    const Q = new Plano(R[0], R[1], Y), pg = suelo(-110.2, -160.5) - Y + 0.07; m.con(MAT.metal, () => { Q.caja(m, 0.06, 1.12, pg - 0.3, 1.68, 0, 0.03, '#4a322b'); for (let s = 0.1; s < 1.06; s += 0.085) Q.caja(m, s, s + 0.045, pg, 1.62, 0.03, 0.045, '#553a32'); Q.caja(m, 0.03, 1.15, 1.68, 1.76, 0, 0.06, '#6a4334'); Q.caja(m, 0.98, 1.02, 0.85, 0.97, 0.045, 0.07, '#8c8f90'); }); }

  // ---------- solera y sendas de hormigón ----------
  { const r: P2[] = [[3.9, 0], [6.8, 0], [6.8, 1.38], [3.9, 1.38]], q = r.map(([s, v]) => w(s, v)); SOLERAS.push({ p: q.flat(), y: Y });
    m.con(MAT.hormigon, () => { P.caja(m, 3.9, 6.8, -0.5, 0, 0, 1.38, SOLERA, 0.012); m.quad(P.en(PU[0], 0, -0.1), P.en(PU[1], 0, -0.1), P.en(PU[1], 0, 0), P.en(PU[0], 0, 0), SOLERA, ARRIBA); for (const s of [4.87, 5.84]) P.caja(m, s - 0.006, s + 0.006, -0.002, 0.003, 0.01, 1.36, '#8d8476'); P.caja(m, 3.92, 6.78, -0.002, 0.003, 0.69, 0.702, '#8d8476'); });
    m.con(MAT.tela, () => bl(P, 4.5, 5.25, 0, 0.016, 0.1, 0.52, '#3b3531')); }
  const senda = (l: P2[], an: number) => m.con(MAT.hormigon, () => {
    // Curva suave que pasa por todos los puntos: a tramos rectos, las esquinas salían quebradas.
    const p: P2[] = [], en = (k: number) => l[Math.max(0, Math.min(l.length - 1, k))]; for (let k = 0; k + 1 < l.length; k++) { const [a, b, c, d] = [en(k - 1), en(k), en(k + 1), en(k + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.2), f = (t: number, i: 0 | 1) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t); for (let i = 0; i < n; i++) p.push([f(i / n, 0), f(i / n, 1)]); } p.push(l[l.length - 1]);
    const o = p.map((q, k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)], t = Math.hypot(b[0] - a[0], b[1] - a[1]), g = an / 2; return [1, -1].map((e): V3 => { const x = q[0] - ((b[1] - a[1]) / t) * g * e, z = q[1] + ((b[0] - a[0]) / t) * g * e; return [x, suelo(x, z) + 0.078, z]; }); }), baja = (q: V3): V3 => [q[0], q[1] - 0.15, q[2]];
    for (let k = 0; k + 1 < o.length; k++) { const c = SOLERA; m.quad(o[k][0], o[k + 1][0], o[k + 1][1], o[k][1], c, ARRIBA); for (const e of [0, 1]) m.quad(o[k][e], o[k + 1][e], baja(o[k + 1][e]), baja(o[k][e]), c, [o[k][e][0] - o[k][1 - e][0], 0, o[k][e][2] - o[k][1 - e][2]]); }
  });
  senda([w(5.95, 1.3), w(6.6, 2.0), [-114.75, -156.45], [-113.95, -155.1]], 0.62);
  senda([[-112.75, -155.0], [-111.95, -157], [-111.1, -159.3], [-110.35, -160.75]], 0.6);
  // Losa de la entrada: una sola pieza de muro a muro, con rampa hacia la calle, esquinas redondeadas y canto. Va por encima del arranque de las sendas, que salen limpias de debajo.
  m.con(MAT.hormigon, () => {
    const FIN = -155.5, R = 0.35, X0 = -115.7, X1 = -111.42, N = 10, Z = [-151.45, -151.88, -152.16, -152.5, -152.9, -153.4, -153.9, -154.4, -154.9, -155.15, -155.25, -155.35, -155.43, -155.48, FIN];
    const alto = (z: number) => { const F: P2[] = [[-151.45, 0.14], [-151.88, 0.228], [-152.16, 0.18], [-152.5, 0.115], [-152.9, 0.092], [-160, 0.092]]; for (let k = 0; k + 1 < F.length; k++) if (z >= F[k + 1][0]) { const t = (F[k][0] - z) / (F[k][0] - F[k + 1][0]); return F[k][1] + (F[k + 1][1] - F[k][1]) * t; } return 0.092; };
    const mete = (z: number) => { const d = z - FIN; return d >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - d) * (R - d))); }, pt = (x: number, z: number, e = 0): V3 => [x, suelo(Math.max(-115.5, Math.min(-111.75, x)), z) + alto(z) + e, z]; // la cota se toma dentro del jardín: fuera el terreno cae y hundía la esquina
    const q = (i: number, z: number) => { const a = X0 + mete(z), b = X1 - mete(z); return pt(a + ((b - a) * i) / N, z); }, canto = (a: V3, b: V3, n: V3) => m.quad(a, b, [b[0], b[1] - 0.45, b[2]], [a[0], a[1] - 0.45, a[2]], tono(SOLERA, 0.2, 0.05), n);
    for (let k = 0; k + 1 < Z.length; k++) { for (let i = 0; i < N; i++) m.quad(q(i, Z[k]), q(i + 1, Z[k]), q(i + 1, Z[k + 1]), q(i, Z[k + 1]), SOLERA, ARRIBA); canto(q(0, Z[k]), q(0, Z[k + 1]), [-1, 0, 0]); canto(q(N, Z[k]), q(N, Z[k + 1]), [1, 0, 0]); }
    for (let i = 0; i < N; i++) canto(q(i, FIN), q(i + 1, FIN), [0, 0, -1]);
    const junta = (a: P2, b: P2) => { const n = 10, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ox = (-dz / l) * 0.007, oz = (dx / l) * 0.007, g = (t: number, e: number) => pt(a[0] + dx * t + ox * e, a[1] + dz * t + oz * e, 0.004); for (let i = 0; i < n; i++) m.quad(g(i / n, 1), g((i + 1) / n, 1), g((i + 1) / n, -1), g(i / n, -1), '#857c6f', ARRIBA); };
    junta([X0, -152.5], [X1, -152.5]); junta([X0, -154], [X1, -154]); junta([-113.55, -152.5], [-113.55, FIN]);
  });
  // Calvas del césped: manchas agostadas de borde irregular.
  m.con(MAT.hierba, () => { const orilla = new Color('#4d5638'); for (const [x, z, r, k] of [[-113.6, -157.9, 1.3, 1], [-114.7, -157.3, 0.8, 2], [-119.5, -157.6, 0.6, 3], [-122.2, -155.6, 0.75, 4], [-117.3, -156.3, 0.5, 5], [-112.9, -156.9, 0.7, 6]]) { const n = 12, q = (i: number, t: number): V3 => { const a = ((i % n) / n) * 6.283, f = r * t * (0.7 + 0.4 * azar(k * 17 + (i % n))), X = x + Math.cos(a) * f * 1.2, Z = z + Math.sin(a) * f * 0.8; return [X, suelo(X, Z) + 0.07 - (t > 0.9 ? 0.018 : 0), Z]; }, c: V3 = [x, suelo(x, z) + 0.07, z], seco = new Color(k < 3 || k > 5 ? '#6d6643' : '#605f40'); for (let i = 0; i < n; i++) { m.tri(c, q(i, 0.45), q(i + 1, 0.45), seco, ARRIBA); m.triC(q(i, 0.45), q(i, 1), q(i + 1, 1), [seco, orilla, orilla], ARRIBA); m.triC(q(i, 0.45), q(i + 1, 1), q(i + 1, 0.45), [seco, orilla, seco], ARRIBA); } } });

  // ---------- al pie de la fachada: banco, copa y jardineras ----------
  { const a = 5.62, b = 6.72, pata = (s: number) => { const e = (v: number, h: number) => P.en(s, h, v); tubo(m, [e(0.6, 0), e(0.6, 0.3), e(0.58, 0.44), e(0.5, 0.6), e(0.36, 0.68), e(0.2, 0.69), e(0.1, 0.66)], 0.014, '#3c3b3b', 6); tubo(m, [e(0.16, 0), e(0.13, 0.4), e(0.05, 0.94)], 0.014, '#3c3b3b', 6); tubo(m, [e(0.6, 0.38), e(0.13, 0.38)], 0.012, '#3c3b3b', 6); };
    m.con(MAT.metal, () => { pata(a); pata(b); });
    m.con(MAT.madera, () => { for (let k = 0; k < 5; k++) bl(P, a - 0.03, b + 0.03, 0.392, 0.415, 0.15 + k * 0.09, 0.225 + k * 0.09, '#8a5a30'); for (let k = 0; k < 6; k++) { const h = 0.47 + k * 0.082, v = 0.142 - (h - 0.4) * 0.148; pieza(P, a - 0.03, b + 0.03, [[v, h], [v + 0.022, h], [v + 0.012, h + 0.066], [v - 0.01, h + 0.066]], k > 3 ? '#5f3b22' : '#a4682f'); } });
    m.con(MAT.tela, () => pieza(P, a + 0.01, b - 0.22, [[0.17, 0.415], [0.62, 0.415], [0.655, 0.45], [0.62, 0.49], [0.2, 0.495], [0.165, 0.46]], '#dfe5e8')); }
  { const [x, z] = w(7.42, 0.86), y = suelo(x, z) + 0.04, c = '#b5b1a3'; m.con(MAT.piedra, () => { bl(eje(x, z, 1, 0, y), -0.12, 0.12, 0, 0.035, -0.12, 0.12, c); torno(m, [x, y, z], [[0.11, 0.03], [0.105, 0.06], [0.07, 0.085], [0.065, 0.11], [0.12, 0.15], [0.15, 0.2], [0.14, 0.245], [0.105, 0.27], [0.11, 0.33], [0.13, 0.4], [0.165, 0.455], [0.175, 0.48], [0.165, 0.495], [0.14, 0.495], [0.13, 0.46]], 16, c); for (const g of [-1, 1]) tubo(m, [[x + g * 0.1 * P.n[0], y + 0.27, z + g * 0.1 * P.n[2]], [x + g * 0.165 * P.n[0], y + 0.3, z + g * 0.165 * P.n[2]], [x + g * 0.165 * P.n[0], y + 0.37, z + g * 0.165 * P.n[2]], [x + g * 0.12 * P.n[0], y + 0.4, z + g * 0.12 * P.n[2]]], 0.016, c, 6); });
    m.con(MAT.barro, () => torno(m, [x, y, z], [[0.135, 0.465], [0.001, 0.47]], 12, '#4a3a2c')); mata(m, m, [x, y + 0.465, z], [P.u[0], P.u[2]], 0.09, 0.09, { planta: 'arbusto', porte: 0.13, sem: 4, verde: ['#6f9a45', '#7fae4e', '#5c8438'] }); }
  for (let k = 0; k < 3; k++) { const [x, z] = w(7.32 + k * 0.92, 0.23); jardinera(m, m, [x, suelo(x, z) + 0.03, z], [P.n[0], P.n[2]], { w: 0.9, f: 0.34, h: 0.2, c: '#26282a', mat: 'plastico' }, { planta: k ? 'arbusto' : 'geranio', porte: 0.17, densidad: k ? 0.8 : 0.6, sem: 7 + k, verde: ['#6d9a3e', '#7daa48', '#5a8536'], flor: k ? undefined : ['#e2632a', '#d9481f', '#e88a35'] }); }

  // ---------- linde oeste: murete de piedra, brezo verde oscuro y postes ----------
  { const l = LINDE, n = l.length, g = 0.17, off = (k: number, e: number): P2 => { const a = l[Math.max(0, k - 1)], b = l[k], c = l[Math.min(n - 1, k + 1)], u = (p: P2, q: P2): P2 => { const t = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / t, (q[1] - p[1]) / t]; }, i = k ? u(a, b) : u(b, c), o = k < n - 1 ? u(b, c) : i, h = 1 + i[0] * o[0] + i[1] * o[1]; return [b[0] - ((i[1] + o[1]) / h) * e, b[1] + ((i[0] + o[0]) / h) * e]; };
    // `e` positivo mira al jardín (este).
    const alto = (k: number) => llano(...l[k]) + 0.65, pie = (p: P2) => Math.min(suelo(...p), llano(...p)) - 0.6;
    for (let k = 0; k + 1 < n; k++) {
      const a = l[k], b = l[k + 1], T = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / T, uz = (b[1] - a[1]) / T, N: V3 = [-uz, 0, ux];
      m.marco = { ox: a[0], oz: a[1], ux, uz, tipo: 2, L: T };
      for (const e of [g, -g]) { const p = off(k, e), q = off(k + 1, e); m.quad([p[0], pie(p), p[1]], [q[0], pie(q), q[1]], [q[0], alto(k + 1), q[1]], [p[0], alto(k), p[1]], '#8f8371', [N[0] * e, 0, N[2] * e]); }
      if (!k || k === n - 2) { const i = k ? n - 1 : 0, p = off(i, g), q = off(i, -g); m.marco = { ox: a[0], oz: a[1], ux: N[0], uz: N[2], tipo: 2, L: 2 * g }; m.quad([p[0], pie(p), p[1]], [q[0], pie(q), q[1]], [q[0], alto(i), q[1]], [p[0], alto(i), p[1]], '#8f8371', [k ? ux : -ux, 0, k ? uz : -uz]); }
      m.marco = null;
      m.con(MAT.piedra, () => { const p = off(k, g), q = off(k + 1, g), r = off(k + 1, -g), s = off(k, -g); m.quad([p[0], alto(k), p[1]], [q[0], alto(k + 1), q[1]], [r[0], alto(k + 1), r[1]], [s[0], alto(k), s[1]], '#7e7565', ARRIBA); });
      // Brezo: tiras de tono desigual, con dos caras y canto. Del árbol pequeño en adelante se ve más claro.
      const c = Math.max(1, Math.round(T / 0.13)), claro = k > 2, at = (e: number, f: number): P2 => { const p = off(k, e), q = off(k + 1, e); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }, yb = (f: number) => alto(k) + (alto(k + 1) - alto(k)) * f;
      m.con(MAT.liso, () => { for (let i = 0; i < c; i++) { const f0 = i / c, f1 = (i + 1) / c, h = 1.38 + 0.05 * azar(k * 31 + i), col = tono(claro ? '#2a4433' : '#1d2b20', azar(k * 13 + i * 3), 0.14), A0 = at(0.02, f0), A1 = at(0.02, f1), B0 = at(-0.02, f0), B1 = at(-0.02, f1), v = (p: P2, f: number, y: number): V3 => [p[0], yb(f) + y, p[1]];
        m.quad(v(A0, f0, -0.05), v(A1, f1, -0.05), v(A1, f1, h), v(A0, f0, h), col, N); m.quad(v(B0, f0, -0.05), v(B1, f1, -0.05), v(B1, f1, h), v(B0, f0, h), col, [-N[0], 0, -N[2]]); m.quad(v(A0, f0, h), v(A1, f1, h), v(B1, f1, h), v(B0, f0, h), col, ARRIBA); } });
      m.con(MAT.metal, () => { const np = Math.max(1, Math.round(T / 2.2)); for (let i = 0; i < np; i++) { const f = i / np, p = at(0.055, k || i ? f : 0.03); tubo(m, [[p[0], yb(f) - 0.1, p[1]], [p[0], yb(f) + 1.5, p[1]]], 0.024, ZINC, 6); } for (const h of [0.12, 1.36]) tubo(m, [0, 1].map((f): V3 => { const p = at(0.028, f); return [p[0], yb(f) + h, p[1]]; }), 0.005, '#7b8285', 4); });
      segs.push([...a, ...b]);
    } }

  // ---------- barbacoa de piedra adosada al murete ----------
  { const u: P2 = [0.316, -0.949], o: P2 = [-126.35 + 0.949 * 0.15 - u[0] * 0.65, -162.15 + 0.316 * 0.15 - u[1] * 0.65], Q = eje(o[0], o[1], u[0], u[1]), F = 0.85, W = 1.3, b: P2[] = [[0, -0.5], [W, -0.5], [W, 1.12], [W / 2, 1.58], [0, 1.12]], h: P2[] = [[0.22, 0.68], [W - 0.22, 0.68], [W - 0.22, 1.02], [W / 2, 1.32], [0.22, 1.02]];
    Q.con(m, 2, () => { Q.pano(m, b, [h], F, '#97866f'); for (const [s, g] of [[0, -1], [W, 1]]) { m.marco = { ox: o[0], oz: o[1], ux: Q.n[0], uz: Q.n[2], tipo: 2, L: F }; m.quad(Q.en(s, -0.5, 0), Q.en(s, -0.5, F), Q.en(s, 1.12, F), Q.en(s, 1.12, 0), '#97866f', Q.dir(g, 0, 0)); } const t = [...b].reverse(); for (const [i, j, k] of ShapeUtils.triangulateShape(t.map((p) => new Vector2(...p)), [])) m.tri(Q.en(...t[i], 0), Q.en(...t[j], 0), Q.en(...t[k], 0), '#97866f', Q.dir(0, 0, -1)); });
    m.con(MAT.piedra, () => { Q.derrame(m, h, F, F - 0.62, '#2b2521'); Q.fondo(m, h, F - 0.62, '#1f1b19'); bl(Q, 0.16, W - 0.16, 0.62, 0.68, F - 0.02, F + 0.07, '#8a7c69');
      for (const g of [-1, 1]) { const c = W / 2, e = (x: number, y: number, v: number) => Q.en(c + g * x, y, v), r: P2[] = [[0, 1.58], [0.73, 1.063], [0.73, 1.123], [0, 1.64]]; const cx = 0.365, cy = 1.35; r.forEach((p, k) => { const q = r[(k + 1) % 4]; m.quad(e(p[0], p[1], -0.02), e(q[0], q[1], -0.02), e(q[0], q[1], F + 0.08), e(p[0], p[1], F + 0.08), '#5b554d', Q.dir(g * ((p[0] + q[0]) / 2 - cx), (p[1] + q[1]) / 2 - cy, 0)); }); for (const [v, s] of [[-0.02, -1], [F + 0.08, 1]]) m.quad(e(r[0][0], r[0][1], v), e(r[1][0], r[1][1], v), e(r[2][0], r[2][1], v), e(r[3][0], r[3][1], v), '#5b554d', Q.dir(0, 0, s)); } });
    m.con(MAT.metal, () => { for (let k = 0; k < 9; k++) { const s = 0.28 + k * 0.0925; tubo(m, [Q.en(s, 0.77, 0.3), Q.en(s, 0.77, F - 0.05)], 0.005, '#3a3735', 4); } for (const v of [0.3, F - 0.05]) tubo(m, [Q.en(0.2, 0.77, v), Q.en(W - 0.2, 0.77, v)], 0.007, '#3a3735', 4); });
    const e = (s: number, v: number): P2 => { const q = Q.en(s, 0, v); return [q[0], q[2]]; }; segs.push([...e(0, 0), ...e(0, F)], [...e(0, F), ...e(W, F)], [...e(W, F), ...e(W, 0)]); }

  // ---------- muebles del jardín ----------
  /** Silla de madera: asiento, respaldo de lamas y cuatro patas. El respaldo queda en el lado de v = 0. */
  const silla = (x: number, z: number, ux: number, uz: number, c: string, h = 0.86) => { const Q = eje(x, z, ux, uz), a = 0.22; m.con(MAT.madera, () => { for (const s of [-a, a - 0.035]) { bl(Q, s, s + 0.035, -0.05, h, 0, 0.035, c); bl(Q, s, s + 0.035, -0.05, 0.42, 0.38, 0.415, c); bl(Q, s, s + 0.035, 0.34, 0.38, 0.035, 0.38, c); } for (let k = 0; k < 5; k++) bl(Q, -a, a, 0.42, 0.44, 0.035 + k * 0.078, 0.1 + k * 0.078, c); for (let k = 0; k < 4; k++) bl(Q, -a + 0.035, a - 0.035, 0.52 + k * 0.088, 0.585 + k * 0.088, 0.008, 0.026, c); }); };
  { const r = Math.SQRT1_2, Q = eje(-125.1, -157.35, r, -r), c = '#4c3128';
    m.con(MAT.madera, () => { for (let k = 0; k < 8; k++) bl(Q, -1.15, 1.15, 0.7, 0.73, -0.44 + k * 0.111, -0.336 + k * 0.111, tono(c, azar(k), 0.12).getStyle()); for (const s of [-1, 0.93]) for (const v of [-0.36, 0.29]) bl(Q, s, s + 0.07, -0.05, 0.7, v, v + 0.07, c); for (const v of [-0.36, 0.33]) bl(Q, -0.93, 0.93, 0.62, 0.7, v, v + 0.03, c); });
    const s = (a: number, v: number): P2 => { const e = Q.en(a, 0, v); return [e[0], e[2]]; };
    silla(...s(-0.5, 0.95), -r, r, '#6e3b31'); silla(...s(0.45, -0.95), r, -r, '#6e3b31'); silla(...s(-0.45, -0.95), r, -r, '#6e3b31');
    segs.push([...s(-1.15, -0.44), ...s(1.15, -0.44)], [...s(1.15, -0.44), ...s(1.15, 0.44)], [...s(1.15, 0.44), ...s(-1.15, 0.44)], [...s(-1.15, 0.44), ...s(-1.15, -0.44)]);
    // Sombrilla cerrada, con la lona recogida en pliegues.
    const [x, z] = s(0.05, 0), y = Q.y; m.con(MAT.metal, () => { tubo(m, [[x, y - 0.05, z], [x, y + 2.7, z]], 0.02, '#4a3a30', 7); torno(m, [x, y, z], [[0.24, -0.04], [0.24, 0.05], [0.03, 0.09]], 12, '#5a5753'); });
    m.con(MAT.tela, () => { const H: P2[] = [[0.13, 1.28], [0.22, 1.36], [0.2, 1.5], [0.16, 1.62], [0.24, 1.95], [0.32, 2.35], [0.36, 2.58], [0.22, 2.62], [0.03, 2.55]], n = 20, q = (k: number, i: number): V3 => { const a = (k / n) * 6.283, [R, h] = H[i], f = R * (k % 2 ? 0.62 : 1) * (0.9 + 0.2 * azar((k % n) * 3 + i)); return [x + Math.cos(a) * f, y + h + (i > 5 && !(k % 4) ? 0.06 : 0), z + Math.sin(a) * f]; };
      for (let i = 0; i + 1 < H.length; i++) for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * 6.283; m.quad(q(k, i), q((k + 1) % n, i), q((k + 1) % n, i + 1), q(k, i + 1), tono('#e9e7e2', k % 2 ? 0.35 : 0.8, 0.12), i > 5 ? [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2] : [Math.cos(a), 0, Math.sin(a)]); }
      for (let k = 0; k < n; k++) m.tri([x, y + 1.3, z], q(k, 0), q((k + 1) % n, 0), '#bdbbb5', ABAJO); }); }
  for (let k = 0; k < 4; k++) silla(-127.45 + k * 0.1, -155.2 - k * 0.56, 0.17, -0.985, k === 1 || k === 2 ? '#cfb98f' : '#c3924f', 0.8);
  { // tumbona de plástico verde, con la cabecera al sur
    const Q = eje(-125.35, -159.35, 0.95, 0.3), c = '#2c6650', a = 0.29; m.con(MAT.plastico, () => {
      for (let k = 0; k < 9; k++) bl(Q, -a, a, 0.3, 0.325, -0.72 + k * 0.105, -0.64 + k * 0.105, c); for (let k = 0; k < 6; k++) { const v = 0.24 + k * 0.045, h = 0.34 + k * 0.105; pieza(Q, -a, a, [[v, h], [v + 0.022, h - 0.01], [v + 0.058, h + 0.075], [v + 0.036, h + 0.085]], c); }
      for (const s of [-a - 0.03, a]) { bl(Q, s, s + 0.03, 0.27, 0.33, -0.75, 0.28, c); pieza(Q, s, s + 0.03, [[0.2, 0.3], [0.26, 0.29], [0.54, 0.95], [0.48, 0.97]], c); bl(Q, s, s + 0.03, -0.05, 0.27, -0.66, -0.6, c); bl(Q, s, s + 0.03, -0.05, 0.27, 0.14, 0.2, c); pieza(Q, s, s + 0.03, [[0.4, 0.62], [0.44, 0.66], [-0.08, 0.6], [-0.08, 0.56]], c); bl(Q, s, s + 0.03, 0.3, 0.58, -0.1, -0.05, c); } }); }
  { // mesa blanca del rincón, con su maceta
    const Q = eje(-126.15, -153.75, 0.17, -0.985), c = '#e3e5e4'; m.con(MAT.piedra, () => { bl(Q, -0.65, 0.65, 0.68, 0.74, -0.36, 0.36, c); for (const s of [-0.42, 0.28]) { bl(Q, s, s + 0.14, 0, 0.68, -0.12, 0.12, c); bl(Q, s - 0.05, s + 0.19, -0.05, 0.05, -0.22, 0.22, c); } }); maceta(m, m, Q.en(-0.35, 0.74, 0), { r: 0.09, h: 0.16, c: '#a4503a' }, { planta: 'arbusto', porte: 0.2, sem: 9 }); const e = (s: number, v: number): P2 => { const q = Q.en(s, 0, v); return [q[0], q[2]]; }; segs.push([...e(-0.65, 0), ...e(0.65, 0)]); }

  // ---------- matas que siguen en la foto aérea: yuca junto a la calle y coníferas ----------
  // Yuca: hojas estrechas plegadas por el nervio, erguidas en el centro y abiertas fuera; las secas, solo caídas junto al tronco.
  { const x = -120.1, z = -153.75, y = suelo(x, z) + 0.03; m.con(MAT.hoja, () => { const N = 150; for (let i = 0; i < N; i++) {
    const k = i / N, seca = i > N - 16, f = azar(i * 3.1), a = i * 2.39996 + f * 0.3, el = seca ? 0.08 + 0.12 * f : 1.45 - 1.15 * k + 0.12 * (f - 0.5), l = seca ? 0.5 + 0.2 * f : 0.72 + 0.34 * Math.sin(k * 2.6) + 0.14 * f, C = Math.cos(a), S = Math.sin(a), w = seca ? 0.016 : 0.024, cae = seca ? 0.2 : 0.1 + 0.3 * k * f;
    const p = (t: number, g: number): V3 => { const r = 0.04 + Math.cos(el) * l * t, h = Math.max(-0.17, Math.sin(el) * l * t - cae * t * t * l), b = w * g * (t > 0.95 ? 0 : t < 0.1 ? 0.8 : 1.12 - 0.75 * t * t); return [x + C * r - S * b, y + 0.2 + h + (g ? 0.012 : 0) * (1 - t), z + S * r + C * b]; };
    const base = seca ? '#8d7c57' : ['#4b6540', '#58724a', '#647d52', '#3f5838'][i % 4];
    for (const [t0, t1] of [[0, 0.35], [0.35, 0.72], [0.72, 1]]) for (const g of [-1, 1]) { const c = tono(base, f + g * 0.1 + t1 * 0.25, 0.16); m.quad(p(t0, 0), p(t0, g), p(t1, g), p(t1, 0), c, [C * 0.2 - S * g * 0.5, 1, S * 0.2 + C * g * 0.5]); } } }); }
  // Coníferas: masa cerrada con relieve y ramillas finas pegadas a ella, sin huecos hasta el suelo.
  for (const [x, z, a, h] of [[-116.35, -153.6, 0.5, 1.75], [-111.15, -156.3, 0.42, 1.4]]) { const y = suelo(x, z) - 0.02;
    const R = (t: number, g: number) => a * Math.min(1, 0.72 + t * 2.2) * Math.pow(Math.max(0, 1 - Math.pow(t, 1.75)), 0.8) * (1 + 0.07 * Math.sin(g * 3 + t * 9 + x) + 0.05 * Math.sin(g * 7 - t * 15 + z)), E = (t: number, g: number, k: number): V3 => [x + Math.cos(g) * R(t, g) * k, y + t * h * (0.96 + 0.04 * k), z + Math.sin(g) * R(t, g) * k];
    m.con(MAT.hoja, () => {
      for (let j = 0; j < 14; j++) for (let i = 0; i < 20; i++) { const t0 = j / 14, t1 = (j + 1) / 14, g0 = i * Math.PI / 10, g1 = (i + 1) * Math.PI / 10, g = (g0 + g1) / 2; m.quad(E(t0, g0, 0.93), E(t0, g1, 0.93), E(t1, g1, 0.93), E(t1, g0, 0.93), tono('#2f4a26', azar(j * 31 + i), 0.2), [Math.cos(g), 0.35, Math.sin(g)]); }
      const n = Math.round(5200 * a * h); for (let i = 0; i < n; i++) { const t = 1 - Math.sqrt(1 - azar(i * 1.37 + x) * 0.995), g = i * 2.39996, f = azar(i * 5.3 + z), k = 0.9 + 0.13 * f, q = E(t, g, k), C = Math.cos(g), S = Math.sin(g), l = 0.055 + 0.05 * azar(i * 2.9), w = 0.011 + 0.008 * f, ab = 0.28 + 0.4 * azar(i * 4.1), gi = (azar(i * 6.7) - 0.5) * 0.9, d: V3 = [C * ab - S * gi, 1, S * ab + C * gi], M = Math.hypot(...d), T = (u: number, v: number): V3 => [q[0] + d[0] / M * l * u - S * w * v, q[1] + d[1] / M * l * u, q[2] + d[2] / M * l * u + C * w * v], col = tono(k < 0.96 ? '#3f6130' : ['#557c3c', '#638a45', '#4b7037', '#6f954f'][i % 4], f, 0.16), o: V3 = [C, 0.5, S]; m.quad(T(0, 0), T(0.45, 1), T(1, 0), T(0.45, -1), col, o); }
    });
    segs.push([x - a, z, x + a, z], [x, z - a, x, z + a]); }
}
