/** Edificios singulares de Huerta de Arriba. Planta del Catastro, alturas láser del IGN y fotos de fachada del Catastro (2015). Los detalles pequeños están estimados sobre la foto. */
import { azar } from '../datos';
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { cotaOriginal } from './rio';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, DE_LADRILLO, MANCHADO, HUECO, FORJA, MADERA, kit, type P2 } from './kit';
import { Pared } from './pared';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['3329201VM9632N', '3329305VM9632N', '001800400VM96C', '001900900VM96C', '002401800VM96C', '3328919VM9632N_part2', '3328303VM9632N', '3328302VM9632N', '002401500VM96C_part2']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const DORADA = '#b0946a', DORADA_CLARA = '#a98d62', DORADA_OSCURA = '#8a7049', TEJA_H = '#94675a', CALIZA = '#d6cdb9', CALIZA_OSC = '#bdb19a', GRANITO = '#8f8778', PUERTA = '#5a2f28', PERSIANA = '#c9b797', GRANATE = '#6e4038';

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [DORADA, DORADA_CLARA, DORADA_OSCURA, CALIZA, CALIZA_OSC, GRANITO]);
  const { muro, haciaFuera, ensanchar, banda, aPunta, dosAguas, inclinado, plano, arcada } = K;
  const piedra = (f: () => void) => { m.con(MAT.piedra, f); };
  const lados = (r: P2[], y0: number, y1: number, c: string, tipo: number, sin: number[] = []) => r.forEach((a, k) => {
    const b = r[(k + 1) % r.length]; seg.push([a[0], a[1], b[0], b[1]]);
    if (!sin.includes(k)) piedra(() => muro(a, b, y0, y0, y1, y1, c, tipo, haciaFuera(r, k)));
  });
  // Campana de bronce con su yugo de madera, de perfil (tamaño estimado; antes era un cuadrado pardo).
  const campana = (w: ReturnType<typeof plano>, c: number, h: number, v: number) => {
    const f: V3 = [w.en(0, 0, 1)[0] - w.en(0, 0, 0)[0], 0, w.en(0, 0, 1)[2] - w.en(0, 0, 0)[2]], p = [[0, 0.4], [0.05, 0.4], [0.13, 0.34], [0.35, 0.27], [0.6, 0.23], [0.74, 0.17], [0.8, 0.06]];
    d.con(MAT.metal, () => { for (let k = 0; k + 1 < p.length; k++) for (const [t0, t1, col] of [[-1, -0.35, '#4a4230'], [-0.35, 0.4, '#7c6b3f'], [0.4, 1, '#574c33']] as [number, number, string][]) d.quad(w.en(c + p[k][1] * t0, h + p[k][0], v), w.en(c + p[k][1] * t1, h + p[k][0], v), w.en(c + p[k + 1][1] * t1, h + p[k + 1][0], v), w.en(c + p[k + 1][1] * t0, h + p[k + 1][0], v), col, f); });
    w.caja(c - 0.42, c + 0.42, h + 0.8, h + 0.98, v + 0.03, '#4b3222');
  };
  // Bola sobre pedestal, remate de las esquinas.
  const bola = (x: number, z: number, y: number, e = 1) => { m.mat = MAT.piedra; for (const [r0, r1, a, b] of [[0.3, 0.3, 0, 0.45], [0.16, 0.12, 0.45, 0.8], [0.12, 0.27, 0.8, 1], [0.27, 0.12, 1, 1.25], [0.12, 0.02, 1.25, 1.6]]) K.tronco(x, z, r0 * e, r1 * e, y + a * e, y + b * e, 8, 0.4, DORADA_OSCURA); m.mat = MAT.liso; };

  // ---------- iglesia de San Martín Obispo ----------
  {
    const O: P2 = [-32.8, 7.1], F = (s: number, t: number): P2 => [O[0] + 0.935 * s - 0.355 * t, O[1] - 0.355 * s - 0.935 * t];
    const y = suelo(...F(6, -2)), hondo = y - 5, al = 10.6;
    const nave: P2[] = ([[0, 0], [11.7, 0], [11.8, 2.7], [15.2, 2.6], [14.4, 11], [14, 21], [13.6, 27.5], [-1.4, 16.8], [-0.4, 10.7], [-0.3, 8.6], [-1.2, 8.5], [-1.2, 6.9], [-0.1, 6.8]] as P2[]).map((q) => F(...q));
    // Cabecera y contrafuertes del norte: contorno literal del Catastro.
    // Metido 0,26 m: el zócalo y los contrafuertes que sobresalen quedan en el límite de la parcela y no comen calle.
    nave.splice(7, 0, [-31.39, -25.17], [-34.33, -23.75], [-35.12, -25.59], [-34.43, -26.09], [-34.83, -26.95], [-44.97, -22.26], [-44.34, -20.53], [-43.44, -20.83], [-42.78, -18.86], [-45.17, -17.77], [-44.55, -16.22], [-43.56, -16.51]); nave[19] = [-39.84, -8.23];
    lados(nave, hondo, y + al, DORADA, SILLERIA, [0]);
    K.cornisa(nave, y + al, DORADA_CLARA); banda(nave, hondo, y + 0.9, 0.12, '#75694a'); banda(nave, y + 0.9, y + 1.02, 0.17, DORADA_CLARA);
    // pilastras del muro este y ventanas altas del mismo lado
    for (const t of [0.5]) { const w = plano(F(15.2, 2.6), F(13.6, 27.5), y); w.caja(t - 0.4, t + 0.4, 0.9, al - 0.6, 0.14, DORADA_CLARA); w.caja(t - 0.5, t + 0.5, 0.9, 1.35, 0.2, DORADA_OSCURA); }
    dosAguas([F(-0.6, 2.8), F(-1.2, 32.1), F(10.9, 32.4), F(14.8, 2.8)], y + al, F(6, 8), F(5, 27), y + 13.2, TEJA_H, 0.5);
    inclinado(ensanchar([[-30.2, -23.4], [-31.3, -25.5], [-34.2, -24.1], [-33.4, -21.6]], 0.3), [y + al + 0.7, y + al + 0.05, y + al + 0.05, y + al + 0.9], TEJA_H);
    dosAguas([F(0, 0.4), F(0, 6), F(11.7, 6), F(11.7, 0.4)], y + al + 0.3, F(5.9, 3), F(5.9, 5.8), y + 12.4, TEJA_H, 0);
    // portada: gran arco con el retablo de piedra metido hacia dentro
    const A = F(0, 0), B = F(11.7, 0);
    arcada(A, B, y, -4, 11.6, [[5.85, 7.1, 0, 10.4]], 1.7, DORADA, SILLERIA);
    const q = plano(A, B, y), fondo = plano(F(0, 1.7), F(11.7, 1.7), y), e = 5.85;
    piedra(() => muro(F(2.2, 1.7), F(9.5, 1.7), y - 1, y - 1, y + 10.5, y + 10.5, DORADA_CLARA, SILLERIA, [0.355, 0, 0.935]));
    for (const s0 of [0, 9.8]) { const c = ([[s0, -0.45], [s0 + 1.9, -0.45], [s0 + 1.9, 0], [s0, 0]] as P2[]).map((p) => F(...p)); lados(c, hondo, y + 11.3, DORADA, SILLERIA); } q.caja(-0.15, 11.85, 11.2, 11.6, 0.62, DORADA_CLARA);
    q.caja(-0.12, 1.98, -0.6, 0.9, 0.6, '#75694a'); q.caja(9.72, 11.82, -0.6, 0.9, 0.6, '#75694a'); for (const s of [-0.16, 9.68]) q.caja(s, s + 2.18, 0.9, 1.02, 0.65, DORADA_CLARA);
    for (let k = 0; k < 14; k++) { const a = (Math.PI * (k + 0.5)) / 14, r = 3.72; q.caja(e + Math.cos(a) * r - 0.2, e + Math.cos(a) * r + 0.2, 6.85 + Math.sin(a) * r - 0.2, 6.85 + Math.sin(a) * r + 0.2, 0.12, k % 2 ? DORADA_CLARA : DORADA_OSCURA); }
    fondo.arco(e, 3.9, 0, 4.4, 0.08, DORADA_OSCURA); fondo.arco(e, 3.3, 0, 4.05, 0.14, DORADA_CLARA); fondo.arco(e, 2.5, 0.1, 3.6, 0.18, PUERTA);
    fondo.rect(e - 0.02, e + 0.02, 0.1, 3.5, 0.2, '#2b1512'); for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) fondo.rect(e - 0.98 + k * 0.62, e - 0.9 + k * 0.62, 0.5 + j * 0.5, 0.58 + j * 0.5, 0.2, '#2b1512');
    for (const s of [-2.9, -2.35, 1.95, 2.5]) { fondo.caja(e + s, e + s + 0.4, 0, 4.7, 0.4, DORADA_CLARA); fondo.caja(e + s - 0.06, e + s + 0.46, 0, 0.7, 0.48, DORADA_OSCURA); fondo.caja(e + s - 0.06, e + s + 0.46, 4.4, 4.7, 0.48, DORADA_OSCURA); }
    fondo.caja(e - 3.2, e + 3.2, 4.7, 5.35, 0.6, DORADA_CLARA); fondo.caja(e - 0.4, e + 0.4, 4.5, 5.1, 0.7, DORADA_OSCURA);
    for (const s of [-2, 1.55]) fondo.caja(e + s, e + s + 0.42, 5.35, 8.2, 0.35, DORADA_CLARA);
    fondo.caja(e - 2.3, e + 2.3, 8.2, 8.6, 0.5, DORADA_CLARA); fondo.arco(e, 2.1, 5.9, 8, 0.1, DORADA_OSCURA); fondo.arco(e, 1.5, 6.1, 7.7, 0.14, HUECO); fondo.reja(e - 0.6, e + 0.6, 6.2, 7.3, 0.16, 0.2);
    // ventanas a los lados y remates
    const der = plano(F(11.8, 2.7), F(15.2, 2.6), y); der.rect(0.7, 1.9, 6, 7.9, 0.04, DORADA_CLARA); der.rect(0.9, 1.7, 6.2, 7.7, 0.06, HUECO);
    for (const s of [0.9, 10.8]) { const p = F(s, 0.1); bola(p[0], p[1], y + 11.6, 1.15); }
    const c = F(e, 0.1), cz = plano(F(e - 0.6, 0), F(e + 0.6, 0), y); cz.caja(0.3, 0.9, 11.6, 12.1, 0.2, DORADA_CLARA); cz.caja(0.5, 0.7, 12.1, 13.6, 0.12, DORADA_CLARA); cz.caja(0.2, 1, 12.8, 13.05, 0.12, DORADA_CLARA); void c;
    // torre
    const T = ([[-4.85, 10.62], [-0.4, 10.6], [-1.2, 16.58], [-4.85, 16.58]] as P2[]).map((p) => F(...p));
    lados(T, hondo, y + 17, DORADA, SILLERIA);
    banda(T, y + 12.4, y + 12.7, 0.18, DORADA_CLARA); banda(T, y + 16.8, y + 17.2, 0.35, DORADA_CLARA); banda(T, hondo, y + 0.9, 0.15, '#75694a'); banda(T, y + 0.9, y + 1.02, 0.2, DORADA_CLARA);
    aPunta(T, y + 17.2, [(T[0][0] + T[2][0]) / 2, y + 18.2, (T[0][1] + T[2][1]) / 2], TEJA_H, 0.2);
    for (const [a, b] of [[T[0], T[1]], [T[1], T[2]], [T[2], T[3]], [T[3], T[0]]] as [P2, P2][]) { const w = plano(a, b, y); w.arco(w.L / 2, 1.9, 13.2, 16.1, 0.04, DORADA_CLARA); w.arco(w.L / 2, 1.4, 13.3, 15.8, 0.07, HUECO); campana(w, w.L / 2, 13.95, 0.09); }
    { const w = plano(T[0], T[1], y); w.rect(2, 3, 6.3, 8, 0.04, DORADA_CLARA); w.rect(2.2, 2.8, 6.5, 7.8, 0.06, HUECO); }
    // armazón de hierro del campanillo
    const tx = (T[0][0] + T[2][0]) / 2, tz = (T[0][1] + T[2][1]) / 2; m.mat = MAT.metal; for (const [i, j] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) K.tronco(tx + i * 0.6, tz + j * 0.6, 0.04, 0.03, y + 17.5, y + 20, 5, 0, FORJA); K.tronco(tx, tz, 0.03, 0.02, y + 19.9, y + 21.3, 5, 0, FORJA); m.mat = MAT.liso;
    banda([[tx - 0.4, tz - 0.4], [tx + 0.4, tz - 0.4], [tx + 0.4, tz + 0.4], [tx - 0.4, tz + 0.4]], y + 19.9, y + 20, 0.03, FORJA);
    // brazo este, alto y ciego, que da a la calle Real (alero y faldón por láser)
    const MUSGO = '#6a6449', RJ = '#c9b88f', TONOS = [0.9, 1.06, 0.97, 1.12].map((k) => { const n = parseInt(DORADA.slice(1), 16); return '#' + [16, 8, 0].map((b) => Math.min(255, Math.round(((n >> b) & 255) * k)).toString(16).padStart(2, '0')).join(''); }), yc = suelo(...F(22.2, 15)), Y = yc + 7.1;
    const S = ([[14.3, 11], [20.8, 11.4], [20.6, 21], [14, 21]] as P2[]).map((p) => F(...p));
    lados(S, hondo, Y, DORADA, SILLERIA); K.cornisa(S, Y, DORADA_CLARA); banda(S, Y, Y + 0.1, 0.42, DORADA_OSCURA);
    inclinado(ensanchar(S, 0.5), [Y + 2.4, Y + 0.12, Y + 0.12, Y + 2.4], TEJA_H);
    piedra(() => { muro(S[0], S[1], Y, Y, Y + 2.3, Y + 0.05, DORADA, SILLERIA, [0.355, 0, 0.935]); muro(S[3], S[2], Y, Y, Y + 2.3, Y + 0.05, DORADA, SILLERIA, [-0.355, 0, -0.935]); });
    // Sillares sueltos algo salidos, para que el paño no sea liso.
    const sillares = (w: ReturnType<typeof plano>, n: number, h0: number, h1: number, cs: string[], sem: number) => { for (let k = 0; k < n; k++) { const a = azar(sem + k * 3), b = azar(sem + k * 7 + 1), l = 0.28 + 0.4 * azar(sem + k), s = 0.9 + a * (w.L - 2.2), h = h0 + Math.floor((b * (h1 - h0)) / 0.3) * 0.3; w.caja(s, s + l, h, h + 0.27, 0.018 + 0.02 * azar(k + sem * 2), cs[k % cs.length]); } };
    const zocalo = (w: ReturnType<typeof plano>, a: number, b: number, h: number, v: number) => { const n = Math.max(1, Math.round((b - a) / 0.8)); for (let k = 0; k < n; k++) { const s0 = a + ((b - a) * k) / n, s1 = a + ((b - a) * (k + 1)) / n; w.caja(s0, s1 - 0.012, -1.6, h - 0.32 + 0.04 * azar(k * 5 + a), v, k % 2 ? MUSGO : '#6f6a4e'); w.caja(s0, s1 - 0.012, h - 0.3, h, v * 0.6, '#8b8062'); } };
    { const E = plano(S[1], S[2], yc), su = plano(S[0], S[1], yc); zocalo(E, 0, E.L, 0.95, 0.12); zocalo(su, 0, su.L, 0.8, 0.12);
      E.caja(0, 0.72, 0.95, 6.5, 0.13, DORADA_CLARA); E.caja(E.L - 0.72, E.L, 0.95, 6.5, 0.13, DORADA_CLARA); su.caja(su.L - 0.72, su.L, 0.8, 6.5, 0.13, DORADA_CLARA);
      for (let k = 0; k < 13; k++) for (const [w, a] of [[E, 0], [E, E.L - 0.72], [su, su.L - 0.72]] as const) w.caja(a, a + 0.72, 1.36 + k * 0.4, 1.372 + k * 0.4, 0.133, DORADA_OSCURA);
      sillares(E, 46, 5.2, 6.3, TONOS, 11); sillares(E, 60, 1.2, 5.2, TONOS, 53); sillares(su, 22, 1.2, 6, TONOS, 91); }
    // cuerpo bajo del noreste, con ventana enmarcada, bajante y reja al norte
    { const G: P2[] = [[-22.6, -19.1], [-25.2, -25.2], [-30.4, -23.2], F(13.9, 21)], ya = suelo(-22, -23.5), al2 = 3.6;
      lados(G, hondo, ya + al2, DORADA, SILLERIA); K.cornisa(G, ya + al2, DORADA_CLARA); aPunta(G, ya + al2 + 0.05, [(G[0][0] + G[1][0] + G[2][0] + G[3][0]) / 4, ya + 5.2, (G[0][1] + G[1][1] + G[2][1] + G[3][1]) / 4], TEJA_H, 0.5);
      const e2 = plano(G[0], G[1], ya), n2 = plano(G[1], G[2], ya); zocalo(e2, 0, e2.L, 0.6, 0.1); zocalo(n2, 0, n2.L, 1.1, 0.12);
      e2.caja(2.45, 3.25, 1.5, 2.6, 0.05, RJ); e2.rect(2.63, 3.07, 1.68, 2.42, 0.06, HUECO); e2.caja(5.9, 6, 0.1, al2 - 0.3, 0.12, '#9a9da0');
      n2.caja(1.9, 3.7, 1.6, 3, 0.05, RJ); n2.rect(2.08, 3.52, 1.78, 2.84, 0.06, HUECO); n2.reja(2.08, 3.52, 1.78, 2.84, 0.1, 0.13); sillares(e2, 18, 0.9, 2.8, TONOS, 7); }
    // contrafuertes y cabecera del norte
    { const yn = suelo(-34, -28.6), c1 = plano([-31.39, -25.17], [-34.33, -23.75], yn), h = y + al - 0.7 - yn, re = plano([-34.33, -23.75], [-35.12, -25.59], yn), N = plano([-34.83, -26.95], [-44.97, -22.26], yn);
      zocalo(c1, -0.1, c1.L + 0.1, 1.9, 0.26); c1.caja(0, 0.6, 1.9, h, 0.1, DORADA_CLARA); c1.caja(c1.L - 0.6, c1.L, 1.9, h, 0.1, DORADA_CLARA);
      zocalo(re, 0.05, re.L, 1.7, 0.12); re.caja(0.3, 1.2, 3.7, 5.6, 0.05, RJ); re.rect(0.5, 1, 3.95, 5.35, 0.06, HUECO); re.reja(0.5, 1, 3.95, 5.35, 0.09, 0.12);
      zocalo(N, 0, N.L, 1.9, 0.26); N.caja(0, 0.95, 1.9, h, 0.32, DORADA_CLARA); N.caja(N.L - 1.05, N.L, 1.9, h, 0.32, DORADA_CLARA); sillares(N, 70, 2.1, h - 0.6, TONOS, 23);
      for (let k = 0; k < 18; k++) for (const [a, b] of [[0, 0.95], [N.L - 1.05, N.L]]) { const q = 2.3 + k * 0.42; if (q < h) N.caja(a, b, q, q + 0.012, 0.324, DORADA_OSCURA); }
      // cajas de los contadores con sus tubos
      N.caja(N.L - 2.35, N.L - 1.45, 2.1, 2.75, 0.22, '#c3c6c5'); N.caja(N.L - 2.4, N.L - 1.5, 0.95, 1.6, 0.42, '#b9bcba'); for (let k = 0; k < 3; k++) N.rect(N.L - 2.25 + k * 0.27, N.L - 2.05 + k * 0.27, 2.48, 2.64, 0.225, '#6d7377'); for (const s of [2.2, 1.95, 1.7]) N.caja(N.L - s, N.L - s + 0.05, 2.75, h - 1, 0.06, '#8d9194'); }
    // impostas del gran arco y peldaño de la puerta
    for (const s of [e - 3.95, e + 3.35]) q.caja(s, s + 0.6, 6.55, 6.85, 0.16, DORADA_CLARA); q.caja(-0.1, 11.8, 10.85, 11.05, 0.5, DORADA_OSCURA); fondo.caja(e - 1.9, e + 1.9, 0, 0.14, 0.9, GRANITO);
  }

  // ---------- ayuntamiento ----------
  {
    const A: P2 = [-3.6, -28.7], B: P2 = [5.9, -26.1], C: P2 = [9.2, -39.7], D: P2 = [-2.9, -42.9], E: P2 = [-5, -33.8];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: P2 = [-u[1], u[0]];
    const G = (s: number, v: number): P2 => [A[0] + u[0] * s + n[0] * v, A[1] + u[1] * s + n[1] * v], fr: V3 = [n[0], 0, n[1]];
    const y = suelo(...G(L / 2, 3.2)), P = 1.5, R: P2[] = [A, B, C, D, E], hondo = y - 5, al = 10.8;
    lados(R, hondo, y + al, CALIZA, ENLUCIDO, [0]);
    const V = [1.75, 4.93, 8.1].map((s) => s * (L / 9.85));
    arcada(A, B, y, -4, 5.3, V.map((s) => [s, 2.35, P, 4.75]), 0.6, CALIZA, SILLERIA);
    piedra(() => muro(A, B, y + 5.3, y + 5.3, y + al, y + al, CALIZA, ENLUCIDO, fr));
    // soportal: suelo, techo, fondo y puertas
    const f0 = G(0.1, -0.6), f1 = G(L - 0.1, -0.6), g0 = G(0.1, -3), g1 = G(L - 0.1, -3), v3 = (p: P2, h: number): V3 => [p[0], y + h, p[1]];
    piedra(() => m.quad(v3(G(0.1, 0), P), v3(G(L - 0.1, 0), P), v3(g1, P), v3(g0, P), GRANITO, ARRIBA));
    m.con(MAT.enfoscado, () => { m.quad(v3(f0, 4.9), v3(f1, 4.9), v3(g1, 4.9), v3(g0, 4.9), '#d9ceb4', [0, -1, 0]); m.quad(v3(g0, P), v3(g1, P), v3(g1, 4.9), v3(g0, 4.9), '#d8bd86', fr); m.quad(v3(f0, P), v3(g0, P), v3(g0, 4.9), v3(f0, 4.9), '#d8bd86', [u[0], 0, u[1]]); m.quad(v3(f1, P), v3(g1, P), v3(g1, 4.9), v3(f1, 4.9), '#d8bd86', [-u[0], 0, -u[1]]); });
    const dentro = plano(g0, g1, y); for (const s of V) { dentro.rect(s - 0.85, s + 0.75, P, P + 2.35, 0.04, CALIZA_OSC); dentro.rect(s - 0.7, s + 0.6, P, P + 2.2, 0.06, MADERA); dentro.rect(s - 0.06, s - 0.04, P, P + 2.2, 0.07, '#2a1a10'); }
    const q = plano(A, B, y);
    // esquinas de sillar almohadillado, impostas y capiteles
    for (let k = 0; k < 13; k++) { const w = k % 2 ? 0.55 : 0.85, h = 5.3 + k * 0.42; if (h > 10.3) break; q.caja(0, w, h, h + 0.4, 0.05, CALIZA_OSC); q.caja(L - w, L, h, h + 0.4, 0.05, CALIZA_OSC); }
    for (const s of [0.28, (V[0] + V[1]) / 2, (V[1] + V[2]) / 2, L - 0.28]) q.caja(s - 0.42, s + 0.42, 3.42, 3.62, 0.08, CALIZA_OSC);
    // balcón corrido con tres puertas
    q.caja(0.75, L - 0.75, 5.25, 5.5, 0.95, '#7a3f34'); q.reja(0.8, L - 0.8, 5.5, 6.5, 0.92, 0.13);
    const { en } = q; for (const s of [0.8, L - 0.8]) for (let v = 0.06; v < 0.92; v += 0.13) d.con(MAT.metal, () => d.quad(en(s, 5.5, v), en(s, 5.5, v + 0.02), en(s, 6.5, v + 0.02), en(s, 6.5, v), FORJA, [u[0], 0, u[1]]));
    for (const s of V) {
      q.caja(s - 0.85, s + 0.85, 5.5, 7.75, 0.05, CALIZA_OSC); q.rect(s - 0.62, s + 0.62, 5.5, 7.55, 0.07, GRANATE); for (let h = 5.58; h < 7.5; h += 0.075) q.rect(s - 0.58, s + 0.58, h, h + 0.012, 0.078, '#4c2a25');
      if (s !== V[1]) for (let k = 0; k < 6; k++) { const a = Math.PI * (0.22 + (0.56 * (k + 0.5)) / 6), r = 1.3; q.caja(s + Math.cos(a) * r - 0.16, s + Math.cos(a) * r + 0.16, 7.15 + Math.sin(a) * r - 0.06, 7.15 + Math.sin(a) * r + 0.08, 0.14, CALIZA_OSC); }
      q.caja(s - 0.85, s + 0.85, 8.75, 10.15, 0.05, CALIZA_OSC); q.rect(s - 0.62, s + 0.62, 8.9, 9.98, 0.07, PERSIANA); for (let h = 8.97; h < 9.95; h += 0.075) q.rect(s - 0.58, s + 0.58, h, h + 0.012, 0.078, '#a5946f'); q.caja(s - 0.95, s + 0.95, 8.62, 8.75, 0.16, CALIZA_OSC);
    }
    // frontoncillo triangular sobre la puerta central, con el escudo encima, y cadenas de sillar entre huecos
    q.caja(V[1] - 1, V[1] + 1, 7.75, 7.84, 0.2, CALIZA_OSC); piedra(() => { for (const g of [-1, 1]) { const a = q.en(V[1] + g, 7.84, 0.2), b = q.en(V[1], 8.2, 0.2), a0 = q.en(V[1] + g, 7.84, 0), b0 = q.en(V[1], 8.2, 0), a1 = q.en(V[1] + g * 0.86, 7.84, 0.2), b1 = q.en(V[1], 8.1, 0.2); m.quad(a, b, b0, a0, CALIZA_OSC, ARRIBA); m.quad(a, b, b1, a1, CALIZA_OSC, fr); } });
    q.caja(V[1] - 0.3, V[1] + 0.3, 8.2, 8.62, 0.14, '#a8a295'); q.caja(V[1] - 0.22, V[1] + 0.22, 8.12, 8.2, 0.12, '#a8a295'); q.caja(V[1] - 0.2, V[1] + 0.2, 8.28, 8.54, 0.17, '#8f897c');
    for (const s of [(V[0] + V[1]) / 2, (V[1] + V[2]) / 2]) for (let k = 0; k < 11; k++) { const h = 5.5 + k * 0.42, w = k % 2 ? 0.2 : 0.32; q.caja(s - w, s + w, h, h + 0.4, 0.04, CALIZA_OSC); }
    // alero de teja y frontón partido con reloj, ventanucos y campana
    m.con(MAT.teja, () => { m.quad(v3(G(-0.15, 0.55), al), v3(G(L + 0.15, 0.55), al), v3(G(L + 0.15, 0), al + 0.3), v3(G(-0.15, 0), al + 0.3), TEJA_H, ARRIBA); }); q.caja(-0.1, L + 0.1, al - 0.25, al, 0.5, CALIZA_OSC);
    const hf = (s: number) => 12.4 + (Math.min(s, L - s) / (L / 2)) * 1.5; for (const [a, b] of [[0.6, L / 2 - 0.8], [L / 2 + 0.8, L - 0.6]]) q.caja(a, b, 12.4, 12.55, 0.12, CALIZA_OSC);
    piedra(() => { muro(A, G(L / 2, 0), y + al, y + al, y + hf(0), y + hf(L / 2), CALIZA, ENLUCIDO, fr); muro(G(L / 2, 0), B, y + al, y + al, y + hf(L / 2), y + hf(L), CALIZA, ENLUCIDO, fr); });
    for (const [a, b] of [[0, L / 2 - 0.75], [L / 2 + 0.75, L]]) piedra(() => { for (const [v0, v1, h0, h1] of [[0, 0.3, -0.1, 0.18]]) { const p = (s: number, v: number, h: number): V3 => { const g = G(s, v); return [g[0], y + hf(s) + h, g[1]]; }; m.quad(p(a, v1, h0), p(b, v1, h0), p(b, v1, h1), p(a, v1, h1), CALIZA_OSC, fr); m.quad(p(a, v0 - 0.3, h1), p(b, v0 - 0.3, h1), p(b, v1, h1), p(a, v1, h1), CALIZA_OSC, ARRIBA); m.quad(p(a, v0, h0), p(b, v0, h0), p(b, v1, h0), p(a, v1, h0), CALIZA_OSC, [0, -1, 0]); } });
    for (const s of [L * 0.25, L * 0.75]) { q.rect(s - 0.4, s + 0.4, 11.35, 11.75, 0.05, CALIZA_OSC); q.rect(s - 0.28, s + 0.28, 11.42, 11.68, 0.07, HUECO); }
    const disco = (r: number, v: number, c: string) => { d.mat = MAT.enfoscado; for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12, b = ((k + 1) * Math.PI) / 12; d.tri(en(L / 2, 11.9, v), en(L / 2 + Math.cos(a) * r, 11.9 + Math.sin(a) * r, v), en(L / 2 + Math.cos(b) * r, 11.9 + Math.sin(b) * r, v), c, fr); } d.mat = MAT.liso; };
    disco(0.56, 0.06, '#2b2b2c'); disco(0.5, 0.075, '#f0eee7'); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, x = L / 2 + Math.cos(a) * 0.42, h = 11.9 + Math.sin(a) * 0.42; q.rect(x - 0.018, x + 0.018, h - 0.035, h + 0.035, 0.085, '#1d1d1e'); } q.rect(L / 2 - 0.02, L / 2 + 0.02, 11.9, 12.27, 0.095, '#1d1d1e'); q.rect(L / 2, L / 2 + 0.24, 11.88, 11.92, 0.095, '#1d1d1e');
    const c = G(L / 2, -0.15); m.mat = MAT.metal; for (const s of [-0.55, 0.55]) { const p = G(L / 2 + s, -0.15); K.tronco(p[0], p[1], 0.045, 0.045, y + 13.4, y + 15.1, 6, 0, '#2e3f86'); } K.tronco(c[0], c[1], 0.3, 0.16, y + 13.75, y + 14.35, 10, 0, '#6b5a34'); m.mat = MAT.liso; for (const h of [15.05, 14.45]) q.caja(L / 2 - 0.6, L / 2 + 0.6, h, h + 0.08, 0.06, '#2e3f86'); q.caja(L / 2 - 0.03, L / 2 + 0.03, 15.1, 15.95, 0.05, '#2e3f86'); q.caja(L / 2 - 0.2, L / 2 + 0.2, 15.6, 15.66, 0.05, '#2e3f86');
    for (const s of [0.35, L - 0.35]) { const p = G(s, -0.1); bola(p[0], p[1], y + 12.2, 1); }
    // cubierta a dos aguas, con la cumbrera hacia el fondo
    const fin = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2] as P2, med = G(L / 2, -0.02);
    m.con(MAT.teja, () => { m.quad(v3(G(L + 0.35, -0.02), al + 0.7), v3([C[0] + 0.4, C[1]], al), v3(fin, 13), v3(med, 13.4), TEJA_H, ARRIBA); m.quad(v3(G(-0.35, -0.02), al + 0.7), v3([E[0] - 0.4, E[1]], al), v3(fin, 13), v3(med, 13.4), TEJA_H, ARRIBA); m.tri(v3([E[0] - 0.4, E[1]], al), v3([D[0] - 0.3, D[1] - 0.3], al), v3(fin, 13), TEJA_H, ARRIBA); });
    piedra(() => { muro(D, fin, y + al, y + al, y + al, y + 13, CALIZA, ENLUCIDO, [-n[0], 0, -n[1]]); muro(fin, C, y + al, y + al, y + 13, y + al, CALIZA, ENLUCIDO, [-n[0], 0, -n[1]]); });
    banda(R, y + al - 0.2, y + al, 0.3, CALIZA_OSC);
    // escalinata
    const N = 8; for (let k = 0; k < N; k++) q.caja(-0.1, L + 0.1, -1.2, P - (k * P) / N, 0.32 * (k + 1), k % 2 ? GRANITO : '#989080');
    const a = G(-0.1, 0.32 * N), b = G(L + 0.1, 0.32 * N), b0 = G(L + 0.1, 0); seg.push([a[0], a[1], b[0], b[1]], [b[0], b[1], b0[0], b0[1]], [A[0], A[1], a[0], a[1]]);
  }

  // ---------- ermita junto a la carretera: fachada de sillar con espadaña baja y cubierta a dos aguas ----------
  {
    const R: P2[] = [[-191.7, -135.4], [-185.2, -140.2], [-197.4, -156.7], [-203.9, -152]], y = suelo(-187.6, -136.8), L = Math.hypot(6.5, -4.8), q = plano(R[0], R[1], y), al = 4.9;
    lados(R, y - 4, y + al, GRANITO, SILLERIA);
    const g: P2 = [(R[0][0] + R[1][0]) / 2, (R[0][1] + R[1][1]) / 2], fr = haciaFuera(R, 0);
    piedra(() => { muro(R[0], g, y + al, y + al, y + al, y + al + 1.35, GRANITO, SILLERIA, fr); muro(g, R[1], y + al, y + al, y + al + 1.35, y + al, GRANITO, SILLERIA, fr); });
    q.arco(L / 2, 1.75, 0, 2.55, 0.05, DORADA_OSCURA); q.arco(L / 2, 1.25, 0, 2.2, 0.08, PUERTA);
    for (const s of [L / 2 - 2.35, L / 2 + 2.35]) { q.rect(s - 0.4, s + 0.4, 1.2, 1.95, 0.04, DORADA_OSCURA); q.rect(s - 0.25, s + 0.25, 1.35, 1.8, 0.06, HUECO); }
    q.rect(L / 2 - 0.45, L / 2 + 0.45, 3.9, 5, 0.04, CALIZA); q.rect(L / 2 - 0.32, L / 2 + 0.32, 4.02, 4.88, 0.06, '#9fb0b8');
    q.caja(L / 2 - 0.2, L / 2 + 0.2, al + 1.3, al + 1.6, 0.2, GRANITO); q.caja(L / 2 - 0.07, L / 2 + 0.07, al + 1.6, al + 2.4, 0.12, GRANITO); q.caja(L / 2 - 0.3, L / 2 + 0.3, al + 1.95, al + 2.1, 0.12, GRANITO);
    // Cubierta a dos aguas, clara en la foto aérea; alero y cumbrera (6 a 6,3 m) por láser.
    const g2: P2 = [(R[2][0] + R[3][0]) / 2, (R[2][1] + R[3][1]) / 2]; piedra(() => { const f = haciaFuera(R, 2); muro(R[2], g2, y + al, y + al, y + al, y + al + 1.3, GRANITO, SILLERIA, f); muro(g2, R[3], y + al, y + al, y + al + 1.3, y + al, GRANITO, SILLERIA, f); });
    { const u: P2 = [(g2[0] - g[0]) / 20.5, (g2[1] - g[1]) / 20.5], e = (p: P2, k: number): P2 => [p[0] + u[0] * k, p[1] + u[1] * k], w: P2 = [-u[1], u[0]], o = (p: P2, k: number, s: number): P2 => { const v = e(p, k); return [v[0] + w[0] * s, v[1] + w[1] * s]; }, sg = (R[0][0] - g[0]) * w[0] + (R[0][1] - g[1]) * w[1] > 0 ? 1 : -1;
      for (const [p0, p1, s] of [[R[0], R[3], sg], [R[1], R[2], -sg]] as [P2, P2, number][]) { const a = o(p0, 0.35, s * 0.4), b = o(p1, 0.3, s * 0.4), c = e(g2, 0.3), d = e(g, 0.35), h0 = y + al - 0.08, h1 = y + al + 1.38;
        m.con(MAT.teja, () => m.quad([a[0], h0, a[1]], [b[0], h0, b[1]], [c[0], h1, c[1]], [d[0], h1, d[1]], '#c9ad86', ARRIBA)); m.con(MAT.piedra, () => { m.quad([a[0], h0 - 0.16, a[1]], [b[0], h0 - 0.16, b[1]], [b[0], h0, b[1]], [a[0], h0, a[1]], GRANITO, [w[0] * s, 0, w[1] * s]); m.quad([p0[0], h0 - 0.16, p0[1]], [p1[0], h0 - 0.16, p1[1]], [b[0], h0 - 0.16, b[1]], [a[0], h0 - 0.16, a[1]], GRANITO, [0, -1, 0]); m.quad([b[0], h0 - 0.16, b[1]], [c[0], h1 - 0.16, c[1]], [c[0], h1, c[1]], [b[0], h0, b[1]], GRANITO, [u[0], 0, u[1]]); }); } }
  }

  // ---------- ermita de Santa María: portada románica, medidas tomadas de la foto del Catastro ----------
  {
    const A: P2 = [-122, -296.6], B: P2 = [-97, -303.9], C: P2 = [-99.5, -312.2], D: P2 = [-124.6, -305.5], R: P2[] = [A, B, C, D], PI = '#b3a07e', OSC = '#97845f';
    const w0 = plano(A, B, 0), L = w0.L, y = suelo(w0.en(9.6, 0, 1.4)[0], w0.en(9.6, 0, 1.4)[2]), al = 4.3, cu = 6.5, fr = haciaFuera(R, 0), F = (s: number, v: number): P2 => { const p = w0.en(s, 0, v); return [p[0], p[2]]; };
    lados(R, y - 3, y + al, PI, MAMPOSTERIA, [0]);
    // cuatro arquivoltas escalonadas de verdad: cada una se mete en el muro y estrecha el paso
    arcada(A, B, y, -3, al, [[9.6, 3.1, 0, 3.55]], 0.24, PI, MAMPOSTERIA);
    for (let k = 1; k < 4; k++) arcada(F(7.8, -0.24 * k), F(11.4, -0.24 * k), y, -0.4, 3.75, [[1.8, 3.1 - 0.48 * k, 0, 3.55 - 0.24 * k]], 0.24, k % 2 ? '#bda988' : '#cbb08a', SILLERIA);
    const f = plano(F(8.6, -0.96), F(10.6, -0.96), y); f.arco(1, 1.75, 0, 2.7, 0.01, '#8f2a22'); f.rect(0.99, 1.01, 0, 2.6, 0.03, '#4d1511'); for (const h of [0.5, 1.2, 1.9]) f.rect(0.25, 1.75, h, h + 0.04, 0.03, '#4d1511');
    for (let k = 0; k < 3; k++) for (const g of [-1, 1]) { const c = F(9.6 + g * (1.43 - 0.24 * k), -0.24 * k - 0.12); m.con(MAT.piedra, () => { K.tronco(c[0], c[1], 0.075, 0.075, y + 0.35, y + 1.72, 10, 0, '#c9b48d'); K.tronco(c[0], c[1], 0.12, 0.09, y, y + 0.35, 8, 0, OSC); K.tronco(c[0], c[1], 0.075, 0.14, y + 1.72, y + 1.98, 8, 0, '#d8c4a0'); }); }
    const q = plano(A, B, y); for (const s of [5.5, 14.6, 23.7]) { q.caja(s - 0.42, s + 0.42, 1.75, 2.75, 0.04, '#c3ae86'); q.rect(s - 0.25, s + 0.25, 1.92, 2.58, 0.055, HUECO); q.reja(s - 0.25, s + 0.25, 1.92, 2.58, 0.09, 0.1); }
    q.caja(L - 0.95, L, -1, 3.5, 0.8, OSC); q.caja(L - 0.95, L, 3.5, 3.65, 0.9, '#b3a07e'); q.caja(-0.05, L + 0.05, al - 0.22, al - 0.08, 0.2, OSC); q.caja(-0.05, L + 0.05, al - 0.08, al, 0.3, '#a0634a');
    // cubierta: faldón al oeste y hastial al este
    const e = ensanchar(R, 0.4), v = (p: P2, h: number): V3 => [p[0], h, p[1]], me: P2 = [(B[0] + C[0]) / 2 + 0.35, (B[1] + C[1]) / 2 - 0.1], mo: P2 = [(A[0] + D[0]) / 2 + 4.2, (A[1] + D[1]) / 2 - 1.2];
    m.con(MAT.teja, () => { m.quad(v(e[0], y + al), v(e[1], y + al), v(me, y + cu), v(mo, y + cu), TEJA_H, ARRIBA); m.quad(v(e[2], y + al), v(e[3], y + al), v(mo, y + cu), v(me, y + cu), TEJA_H, ARRIBA); m.tri(v(e[3], y + al), v(e[0], y + al), v(mo, y + cu), TEJA_H, ARRIBA); });
    const cb: P2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], fe = haciaFuera(R, 1); piedra(() => { muro(B, cb, y + al, y + al, y + al, y + cu, PI, MAMPOSTERIA, fe); muro(cb, C, y + al, y + al, y + cu, y + al, PI, MAMPOSTERIA, fe); }); void fr;
    // banco verde junto al muro, visible en la foto
    { const g = suelo(...F(3, 0.5)) - y; q.caja(2.1, 3.9, g + 0.42, g + 0.47, 0.5, '#3f6b4a'); q.caja(2.1, 3.9, g + 0.7, g + 0.95, 0.09, '#3f6b4a'); for (const s of [2.25, 3.7]) q.caja(s, s + 0.06, g, g + 0.42, 0.46, '#2c4c35'); }
  }

  // ---------- casa blanca de la calle Sebastianas, con buhardilla de madera ----------
  {
    const A: P2 = [-36.4, 65.6], B: P2 = [-31.1, 62.9], C: P2 = [-36.6, 54.8], D: P2 = [-42, 57.6], R: P2[] = [A, B, C, D], L = Math.hypot(B[0] - A[0], B[1] - A[1]), w0 = plano(A, B, 0), y = suelo(w0.en(L / 2, 0, 1)[0], w0.en(L / 2, 0, 1)[2]);
    const BL = '#e9e5dc', LAD = '#9c5a45', LAD2 = '#8a4c3a', al = 5.25, cu = 7.35, f1 = 2.75, fr = haciaFuera(R, 0), v3 = (s: number, h: number, v: number) => w0.en(s, y + h, v), hondo = 9.7;
    R.forEach((a, k) => { const b = R[(k + 1) % 4], n = haciaFuera(R, k); seg.push([a[0], a[1], b[0], b[1]]); piedra(() => { if (k === 0) { muro(a, b, y - 2, y - 2, y + f1, y + f1, '#d9d3c6', MAMPOSTERIA, n); muro(a, b, y + f1, y + f1, y + al, y + al, BL, ENLUCIDO, n); } else muro(a, b, y - 2, y - 2, y + al, y + al, k === 3 ? '#9b7260' : '#cfc7b8', k === 3 ? MANCHADO : ENLUCIDO, n); }); });
    // hastiales y tejado a dos aguas, con la cumbrera paralela a la calle
    const mi: P2 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], md: P2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
    piedra(() => { for (const [a, b, c, t] of [[D, A, mi, '#9b7260'], [B, C, md, '#cfc7b8']] as [P2, P2, P2, string][]) { const n: V3 = a === D ? haciaFuera(R, 3) : haciaFuera(R, 1); const ti = a === D ? MANCHADO : ENLUCIDO; const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // El piñón comparte origen con la pared de abajo: así las manchas siguen y no se ve la junta.
      m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l, tipo: ti, L: l }; m.tri([a[0], y + al, a[1]], [b[0], y + al, b[1]], [c[0], y + cu, c[1]], t, n); m.marco = null; } });
    const te = '#a4553f', V0 = 0.62, caida = (cu - al) / (hondo / 2), h0 = al - V0 * caida;
    m.con(MAT.teja, () => { m.quad(v3(-0.12, h0 + 0.12, V0), v3(L + 0.12, h0 + 0.12, V0), v3(L + 0.12, cu + 0.12, -hondo / 2), v3(-0.12, cu + 0.12, -hondo / 2), te, ARRIBA); m.quad(v3(-0.12, al - 0.1, -hondo - 0.35), v3(L + 0.12, al - 0.1, -hondo - 0.35), v3(L + 0.12, cu + 0.12, -hondo / 2), v3(-0.12, cu + 0.12, -hondo / 2), te, ARRIBA); });
    m.con(MAT.madera, () => { m.quad(v3(-0.12, h0, V0), v3(L + 0.12, h0, V0), v3(L + 0.12, al, 0), v3(-0.12, al, 0), '#4b3222', [0, -1, 0]); m.quad(v3(-0.12, h0, V0), v3(L + 0.12, h0, V0), v3(L + 0.12, h0 + 0.12, V0), v3(-0.12, h0 + 0.12, V0), '#3d2a1e', fr); for (let s = 0.1; s < L; s += 0.48) { m.quad(v3(s, h0 - 0.1, V0 - 0.05), v3(s + 0.1, h0 - 0.1, V0 - 0.05), v3(s + 0.1, al - 0.12, 0), v3(s, al - 0.12, 0), '#3d2a1e', [0, -1, 0]); m.quad(v3(s, h0 - 0.1, V0 - 0.05), v3(s + 0.1, h0 - 0.1, V0 - 0.05), v3(s + 0.1, h0 + 0.02, V0 - 0.05), v3(s, h0 + 0.02, V0 - 0.05), '#3d2a1e', fr); } });
    const q = plano(A, B, y), recerco = (a: number, b: number, h0: number, h1: number) => { for (let h = h0; h < h1 - 0.02; h += 0.2) { const w = Math.round((h - h0) / 0.2) % 2 ? 0.14 : 0.24, t = Math.min(h1, h + 0.185); q.caja(a - w, a, h, t, 0.045, w > 0.2 ? LAD : LAD2); q.caja(b, b + w, h, t, 0.045, w > 0.2 ? LAD : LAD2); } const n = Math.round((b - a + 0.3) / 0.11); for (let k = 0; k < n; k++) { const s = a - 0.15 + ((b - a + 0.3) * k) / n; q.caja(s, s + 0.095, h1, h1 + 0.24, 0.05, k % 2 ? LAD : LAD2); } };
    const persiana = (a: number, b: number, h0: number, h1: number) => { q.rect(a, b, h0, h1, 0.02, '#6d4632'); for (let h = h0 + 0.05; h < h1; h += 0.07) q.rect(a + 0.03, b - 0.03, h, h + 0.012, 0.028, '#3f271b'); q.caja(a - 0.12, b + 0.12, h0 - 0.09, h0, 0.12, LAD); };
    // cadenas de esquina e imposta
    for (let k = 0; k < 25; k++) { const h = 0.05 + k * 0.205; if (h > al - 0.4) break; const w = k % 2 ? 0.2 : 0.34; q.caja(0, w, h, h + 0.19, 0.04, k % 3 ? LAD : LAD2); q.caja(L - w, L, h, h + 0.19, 0.04, k % 3 ? LAD2 : LAD); }
    // planta baja: ventana estrecha pegada a la puerta y ventana a la derecha
    recerco(1.0, 2.95, 0.1, 2.2); q.rect(1.0, 1.62, 0.95, 2.2, 0.02, HUECO); for (const s of [1.0, 1.28, 1.56]) q.rect(s, s + 0.06, 0.95, 2.2, 0.035, MADERA); q.reja(1.03, 1.6, 0.97, 2.17, 0.07, 0.11); q.caja(1.0, 1.72, 0.1, 0.95, 0.03, LAD); q.caja(1.62, 1.74, 0.1, 2.2, 0.05, LAD2);
    q.rect(1.74, 2.95, 0.1, 2.2, 0.02, MADERA); for (let s = 1.78; s < 2.9; s += 0.14) q.rect(s, s + 0.012, 0.12, 2.18, 0.03, '#3a2618'); q.caja(2.75, 2.8, 1.05, 1.2, 0.07, FORJA); q.caja(1.6, 3.1, -0.05, 0.1, 0.32, '#a39b8b');
    recerco(4.0, 4.85, 1.05, 2.15); persiana(4.0, 4.85, 1.05, 2.15);
    for (const c of [1.55, 4.3]) { recerco(c - 0.45, c + 0.45, 3.45, 4.65); persiana(c - 0.45, c + 0.45, 3.45, 4.65); }
    // bajante negra a la izquierda
    q.caja(0.02, 0.1, 0.1, al - 0.1, 0.11, '#26272a');
    // costado a la calle: piedra abajo, bloque visto arriba, ventana y alero de teja en escalera (foto del Catastro de 2015; hoy no se ve en ninguna imagen)
    { const g = suelo(-33, 58.2), k = plano(B, C, g), l = k.L, z0 = 2.15, top = (t: number) => y - g + al + (cu - al) * (1 - Math.abs(t - l / 2) / (l / 2)), n = haciaFuera(R, 1);
      const e0 = k.en(0, 0, 0.03), e1 = k.en(l, 0, 0.03); piedra(() => muro([e0[0], e0[2]], [e1[0], e1[2]], g - 1, g - 1, g + z0, g + z0, '#b3a27f', MAMPOSTERIA, n));
      k.caja(0, l, z0, z0 + 0.45, 0.035, '#a7a49b'); for (let h = z0 + 0.45, f = 0; h < 7.2; h += 0.2, f++) { let a = 0, b = l; const t = Math.max(0, (h - (y - g + al)) / (cu - al)) * (l / 2); a += t; b -= t; if (b - a < 0.4) break; k.rect(a, b, h, h + 0.012, 0.006, '#a59f91'); for (let q = 0.4 * Math.ceil(a / 0.4) + (f % 2) * 0.2; q < b; q += 0.4) k.rect(q, q + 0.01, h, Math.min(h + 0.2, top(q)), 0.006, '#a8a294'); }
      k.caja(5.6, 6.7, 3.5, 3.6, 0.1, '#b9b3a4'); k.rect(5.7, 6.6, 3.6, 4.75, 0.02, HUECO); k.rect(5.7, 6.6, 3.95, 4.75, 0.03, '#e2e0d8'); for (let h = 4; h < 4.7; h += 0.07) k.rect(5.72, 6.58, h, h + 0.01, 0.034, '#bcb9ae'); for (const q of [5.7, 6.55]) k.rect(q, q + 0.05, 3.6, 4.75, 0.036, '#8b8d8c');
      for (let t = 0.12, i = 0; t < l - 0.1; t += 0.2, i++) for (let f = 0; f < 3; f++) { const h = top(t + 0.08) - 0.12 - f * 0.13; k.caja(t + (f % 2) * 0.1, t + 0.13 + (f % 2) * 0.1, h - 0.1, h, 0.28 - f * 0.09, (i + f) % 3 ? '#a4583f' : '#8c4a36'); }
    }
    // buhardilla de madera oscura con su tejadillo
    { const c = L * 0.43, w = 1.12, v = -0.55, b0 = al + 0.12, b1 = 6.95, b2 = 7.45, prof = -hondo / 2; const pt = (s: number, h: number, t: number) => v3(s, h, t), OS = '#4b3222';
      m.con(MAT.madera, () => { m.quad(pt(c - w, b0, v), pt(c + w, b0, v), pt(c + w, b1, v), pt(c - w, b1, v), OS, fr); m.tri(pt(c - w, b1, v), pt(c + w, b1, v), pt(c, b2, v), OS, fr); for (const g of [-1, 1]) m.quad(pt(c + g * w, b0, v), pt(c + g * w, b0, prof), pt(c + g * w, b1, prof), pt(c + g * w, b1, v), OS, [w0.en(1, 0, 0)[0] * 0 + g * (B[0] - A[0]), 0, g * (B[1] - A[1])]); for (let s = -w; s < w; s += 0.13) m.quad(pt(c + s, b0, v + 0.01), pt(c + s + 0.012, b0, v + 0.01), pt(c + s + 0.012, b1, v + 0.01), pt(c + s, b1, v + 0.01), '#2c1c12', fr); });
      m.con(MAT.teja, () => { for (const g of [-1, 1]) m.quad(pt(c + g * (w + 0.28), b1 - 0.1, v + 0.4), pt(c, b2 + 0.1, v + 0.4), pt(c, b2 + 0.1, prof - 0.2), pt(c + g * (w + 0.28), b1 - 0.1, prof - 0.2), te, ARRIBA); });
      m.con(MAT.madera, () => { for (const g of [-1, 1]) m.quad(pt(c + g * (w + 0.28), b1 - 0.22, v + 0.4), pt(c, b2 - 0.02, v + 0.4), pt(c, b2 + 0.1, v + 0.4), pt(c + g * (w + 0.28), b1 - 0.1, v + 0.4), '#3d2a1e', fr); });
      m.con(MAT.persiana, () => m.quad(pt(c - 0.6, b0 + 0.35, v + 0.03), pt(c + 0.6, b0 + 0.35, v + 0.03), pt(c + 0.6, b1 - 0.12, v + 0.03), pt(c - 0.6, b1 - 0.12, v + 0.03), '#7a5038', fr)); }
    // patio de la izquierda: muros de piedra y portón de tablas viejas
    { const T: P2[] = [[-39.9, 67.6], [-36.4, 65.6], [-42, 57.6], [-46.1, 59.8]], p = plano(T[0], T[1], y), n = haciaFuera(T, 0), S = 2.0; void n;
      T.forEach((a, k) => { const b = T[(k + 1) % 4]; seg.push([a[0], a[1], b[0], b[1]]); if (k !== 1) piedra(() => muro(a, b, y - 2, y - 2, y + S, y + S, '#8d816c', MAMPOSTERIA, haciaFuera(T, k))); });
      const I = ensanchar(T, -0.45); piedra(() => T.forEach((a, k) => { const j = (k + 1) % 4, b = T[j], f = haciaFuera(T, k); m.quad([a[0], y + S, a[1]], [b[0], y + S, b[1]], [I[j][0], y + S, I[j][1]], [I[k][0], y + S, I[k][1]], '#7a705e', ARRIBA); muro(I[k], I[j], y - 2, y - 2, y + S, y + S, '#8d816c', MAMPOSTERIA, [-f[0], 0, -f[2]]); }));
      // Portón pequeño de tablas grises, tan alto como la tapia, con un poste a la izquierda (Street View, marzo de 2025).
      p.rect(0.85, 2.4, 0.02, S, 0.02, '#3b3128'); for (let k = 0; k < 12; k++) { const s = 0.87 + k * 0.127; p.caja(s, s + 0.112, 0.06 + ((k * 7) % 5) * 0.02, 1.86 - ((k * 3) % 4) * 0.035, 0.06, ['#8d8577', '#7d7568', '#978f80'][k % 3]); } for (const h of [0.45, 1.4]) p.caja(0.87, 2.38, h, h + 0.1, 0.085, '#6d6558'); p.caja(0.72, 0.86, -0.1, 2.05, 0.1, '#6b5a48');
      m.con(MAT.teja, () => { const a = p.en(3.3, S, 0.15), b = p.en(p.L, S, 0.15), c = p.en(p.L, S + 0.18, -0.25), e = p.en(3.3, S + 0.18, -0.25); m.quad(a, b, c, e, te, ARRIBA); }); }
  }

  // ---------- cobertizo bajo del cruce: murete de bloque, cubierta a un agua y frente abierto (Street View, marzo de 2025) ----------
  {
    const NO: P2 = [-28.4, 66.6], SO: P2 = [-29.2, 76.4], SE: P2 = [-21.4, 74.3], NE: P2 = [-26.1, 65.5], R: P2[] = [NO, SO, SE, NE], BLQ = '#a7a196', g = (p: P2) => suelo(...p), mez = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const yb = Math.max(g(NO), g(SO)) + 2.15, ya = yb + 1.05, W = plano(NO, SO, g(mez(NO, SO, 0.5))), n1 = haciaFuera(R, 1), y1 = g(mez(SO, SE, 0.5)), S1 = plano(SO, SE, y1);
    for (const [a, b] of [[NO, SO], [SO, SE], [NE, NO]]) seg.push([a[0], a[1], b[0], b[1]]);
    const hiladas = (w: ReturnType<typeof plano>, a: number, b: number, h: number) => { for (let q = 0.05, f = 0; q < h; q += 0.2, f++) { w.rect(a, b, q, q + 0.012, 0.006, '#8f8a80'); for (let s = a + 0.2 + (f % 2) * 0.2; s < b; s += 0.4) w.rect(s, s + 0.011, q, Math.min(h, q + 0.2), 0.006, '#918c82'); } };
    m.con(MAT.hormigon, () => { muro(NO, SO, g(NO) - 1, g(SO) - 1, yb, yb, BLQ, ENLUCIDO, haciaFuera(R, 0)); muro(NE, NO, g(NE) - 1, g(NO) - 1, ya, yb, BLQ, ENLUCIDO, haciaFuera(R, 3)); const q = mez(SO, SE, 0.17), ym = yb + (ya - yb) * 0.17; muro(SO, q, g(SO) - 1, g(q) - 1, yb, ym, BLQ, ENLUCIDO, n1); });
    hiladas(W, 0, W.L, yb - W.en(0, 0, 0)[1]); hiladas(S1, 0, S1.L * 0.17, yb - y1);
    // interior oscuro: fondo, costados y suelo
    { const q = mez(SO, SE, 0.17), D1: P2 = mez(SO, NO, 0.45), D2: P2 = mez(SE, NE, 0.45), osc = '#4a4640', yq = yb + (ya - yb) * 0.17; const nf: V3 = [n1[0], 0, n1[2]];
      m.con(MAT.hormigon, () => { muro(D1, D2, g(D1) - 1, g(D2) - 1, yb, ya, osc, ENLUCIDO, nf); muro(q, mez(D1, D2, 0.17), g(q) - 1, g(D1) - 1, yq, yq, '#6a665e', ENLUCIDO, [S1.en(1, 0, 0)[0] - S1.en(0, 0, 0)[0], 0, S1.en(1, 0, 0)[2] - S1.en(0, 0, 0)[2]]); });
      // poste, viga, malla y trastos detrás
      const b = S1.L; m.con(MAT.madera, () => { // La viga del frente sube con la cubierta: recta dejaba un hueco en cuña contra la casa.
        const hv = (s: number) => yb - y1 + (ya - yb) * (s / b), [s0, s1] = [b * 0.17, b - 0.02], e = S1.en, at: V3 = [-n1[0], 0, -n1[2]];
        m.quad(e(s0, hv(s0) - 0.16, 0.02), e(s1, hv(s1) - 0.16, 0.02), e(s1, hv(s1) + 0.03, 0.02), e(s0, hv(s0) + 0.03, 0.02), '#5b4a3a', n1);
        m.quad(e(s0, hv(s0) - 0.16, -0.12), e(s1, hv(s1) - 0.16, -0.12), e(s1, hv(s1) + 0.03, -0.12), e(s0, hv(s0) + 0.03, -0.12), '#5b4a3a', at);
        m.quad(e(s0, hv(s0) - 0.16, 0.02), e(s1, hv(s1) - 0.16, 0.02), e(s1, hv(s1) - 0.16, -0.12), e(s0, hv(s0) - 0.16, -0.12), '#4a3c2f', [0, -1, 0]);
        for (const q of [0.45, 0.72, 0.98]) S1.caja(b * q + 0.01, b * q + 0.05, 1.7, hv(b * q) - 0.14, 0.03, '#5b4a3a'); });
      for (const s of [0.18, 0.45, 0.72, 0.98]) S1.caja(b * s, b * s + 0.06, -0.3, 1.75, 0.05, '#7d8385'); S1.caja(b * 0.18, b * 0.99, 1.7, 1.75, 0.05, '#7d8385');
      d.con(MAT.metal, () => { for (let s = b * 0.19; s < b * 0.98; s += 0.16) { const [x0, , z0] = S1.en(s, 0, 0.03), [x1, , z1] = S1.en(s + 0.012, 0, 0.03); d.quad([x0, y1 - 0.1, z0], [x1, y1 - 0.1, z1], [x1, y1 + 1.7, z1], [x0, y1 + 1.7, z0], '#8a9092', n1); } for (let h = 0.1; h < 1.7; h += 0.16) { const [x0, , z0] = S1.en(b * 0.18, 0, 0.03), [x1, , z1] = S1.en(b * 0.98, 0, 0.03); d.quad([x0, y1 + h, z0], [x1, y1 + h, z1], [x1, y1 + h + 0.012, z1], [x0, y1 + h + 0.012, z0], '#8a9092', n1); } });
      m.con(MAT.madera, () => { for (const [s, w, h, c] of [[2.6, 1.1, 0.75, '#6b5540'], [4.3, 0.9, 1.05, '#57483a'], [5.7, 1.3, 0.6, '#74604a']] as [number, number, number, string][]) S1.caja(s, s + w, -0.3, h, -0.9, c); }); }
    // cubierta: fibrocemento ondulado hacia la calle y teja vieja en el tramo del sur
    { const e = ensanchar(R, 0.22), P = (a: P2, h: number): V3 => [a[0], h, a[1]], c0 = mez(e[0], e[1], 0.62), c1 = mez(e[3], e[2], 0.62), h0 = yb + 0.02, h1 = ya + 0.05; void n1;
      m.con(MAT.hormigon, () => { m.quad(P(e[0], h0), P(c0, h0), P(c1, h1), P(e[3], h1), '#a39f94', ARRIBA); m.quad(P(e[0], h0), P(c0, h0), P(c0, h0 + 0.05), P(e[0], h0 + 0.05), '#8e8a80', haciaFuera(R, 0)); for (let k = 0; k < 34; k++) { const t0 = k / 34, t1 = t0 + 0.012, a = mez(e[0], c0, t0), b = mez(e[0], c0, t1), c = mez(e[3], c1, t1), f = mez(e[3], c1, t0); m.quad(P(a, h0 + 0.045), P(b, h0 + 0.045), P(c, h1 + 0.045), P(f, h1 + 0.045), k % 3 ? '#b5b1a5' : '#8b877c', ARRIBA); } });
      m.con(MAT.teja, () => { m.quad(P(c0, h0 + 0.05), P(e[1], h0 + 0.05), P(e[2], h1 + 0.08), P(c1, h1 + 0.08), '#8f7362', ARRIBA); });
      // Remate del corte: la teja monta sobre la placa con su canto a la vista en todo el largo.
      m.con(MAT.barro, () => { const w = 0.14 / Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]), b0 = mez(e[0], e[1], 0.62 - w), b1 = mez(e[3], e[2], 0.62 - w), f = haciaFuera([b0, c0, c1, b1], 3); m.quad(P(b0, h0 + 0.13), P(c0, h0 + 0.13), P(c1, h1 + 0.14), P(b1, h1 + 0.14), '#8a6555', ARRIBA); m.quad(P(b0, h0 + 0.02), P(b1, h1 + 0.02), P(b1, h1 + 0.14), P(b0, h0 + 0.13), '#74513f', f); m.quad(P(c0, h0 + 0.04), P(c1, h1 + 0.06), P(c1, h1 + 0.14), P(c0, h0 + 0.13), '#74513f', [-f[0], 0, -f[2]]); }); m.con(MAT.madera, () => { m.quad(P(e[0], h0 - 0.01), P(e[1], h0 - 0.01), P(e[2], h1 - 0.01), P(e[3], h1 - 0.01), '#4e4336', [0, -1, 0]); m.quad(P(e[1], h0 - 0.02), P(e[2], h1 - 0.02), P(e[2], h1 + 0.09), P(e[1], h0 + 0.06), '#5b4a3a', n1); }); }
    // Dos ventanucos de la casa de piedra que asoma por detrás, por encima de la cubierta.
    { const C = plano(NE, [-20.3, 76.8], g(NE)); for (const [q, w, h0, h1] of [[0.9, 0.6, 3.75, 4.6], [6.7, 0.5, 3.95, 4.5]]) { C.rect(q - 0.08, q + w + 0.08, h0 - 0.08, h1 + 0.08, 0.02, '#8c7a60'); C.rect(q, q + w, h0, h1, 0.04, HUECO); C.rect(q + w / 2 - 0.02, q + w / 2 + 0.02, h0, h1, 0.05, '#4a4038'); } }
    // puerta metálica del lado norte
    { const N = plano(NE, NO, g(NO)); N.rect(0.3, 2.2, 0.02, 1.95, 0.02, '#2f6048'); for (let s = 0.4; s < 2.2; s += 0.2) N.rect(s, s + 0.015, 0.05, 1.93, 0.028, '#254c39'); }
  }

  // ---------- casa de la escalera, junto al puente ----------
  {
    const A: P2 = [-51, 82.3], B: P2 = [-48.5, 78.4], C: P2 = [-55.7, 73.8], D: P2 = [-58.8, 78.6], R: P2[] = [A, B, C, D], y = Math.max(cotaOriginal(-49, 81), cotaOriginal(-47.6, 78.9), cotaOriginal(-50, 82.6)) + 0.12, al = 7.4, cu = 8.9, BL = '#e6e1d5', GR = '#a8a6a2', q = plano(A, B, y), fr = haciaFuera(R, 0), sc = 2.1;
    seg.push([...A, ...B], [...B, ...C], [...C, ...D], [...D, ...A]);
    const p = (s: number): P2 => { const e = q.en(s, 0, 0); return [e[0], e[2]]; };
    piedra(() => { muro(p(1), B, y - 3, y - 3, y + al, y + al, BL, ENLUCIDO, fr); muro(A, p(1), y + 1.75, y + 1.75, y + al, y + al, BL, ENLUCIDO, fr); muro(A, p(sc), y + al, y + al, y + al, y + cu, BL, ENLUCIDO, fr); muro(p(sc), B, y + al, y + al, y + cu, y + al, BL, ENLUCIDO, fr); muro(B, C, y - 3, y - 3, y + al, y + al, GR, ENLUCIDO, haciaFuera(R, 1)); muro(C, D, y - 3, y - 3, y + al, y + al, GR, ENLUCIDO, haciaFuera(R, 2)); muro(D, A, y + 1.75, y + 1.75, y + al, y + al, '#9a8d7a', ENLUCIDO, haciaFuera(R, 3)); });
    // bajo la parte volada: muro retranqueado, forjado y postes
    const den = (s: number, t: number): P2 => { const a = p(s); return [a[0] + (D[0] - A[0]) * t, a[1] + (D[1] - A[1]) * t]; };
    piedra(() => { muro(den(1, 0), den(1, 1), y - 3, y - 3, y + 1.75, y + 1.75, '#c9c4b8', ENLUCIDO, haciaFuera(R, 3)); m.quad([A[0], y + 1.75, A[1]], [p(1)[0], y + 1.75, p(1)[1]], [den(1, 1)[0], y + 1.75, den(1, 1)[1]], [D[0], y + 1.75, D[1]], '#8f8b82', [0, -1, 0]); m.quad([A[0], y - 0.5, A[1]], [p(1)[0], y - 0.5, p(1)[1]], [den(1, 1)[0], y - 0.5, den(1, 1)[1]], [D[0], y - 0.5, D[1]], '#a39d90', ARRIBA); });
    m.con(MAT.metal, () => { for (let k = 0; k < 5; k++) { const a = den(0.08, 0.02 + k * 0.24); K.tronco(a[0], a[1], 0.045, 0.045, y - 2.4, y + 1.75, 7, 0, k % 2 ? '#8a4a34' : '#7f8a90'); } });
    // cubierta a dos aguas, cumbrera hacia el oeste
    const e = ensanchar(R, 0.4), c0 = q.en(sc, 0, 0.4), c1: P2 = [(C[0] * 2.1 + D[0] * 2.5) / 4.6 - 0.35, (C[1] * 2.1 + D[1] * 2.5) / 4.6 - 0.2], v = (a: P2, h: number): V3 => [a[0], y + h, a[1]], cc: P2 = [c0[0], c0[2]];
    m.con(MAT.teja, () => { m.quad(v(e[1], al - 0.05), v(e[2], al - 0.05), v(c1, cu + 0.12), v(cc, cu + 0.12), '#9a5a45', ARRIBA); m.quad(v(e[3], al - 0.05), v(e[0], al - 0.05), v(cc, cu + 0.12), v(c1, cu + 0.12), '#9a5a45', ARRIBA); });
    piedra(() => { const f = haciaFuera(R, 2), m2: P2 = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2]; muro(C, m2, y + al, y + al, y + al, y + cu, GR, ENLUCIDO, f); muro(m2, D, y + al, y + al, y + cu, y + al, GR, ENLUCIDO, f); });
    // Cochera de chapa ondulada, entera y a ras de la solera (Street View, marzo de 2025: vista de frente, escala por el ancho del Catastro).
    { const e = [q.en(0.3, 0, 0), q.en(4.66, 0, 0), q.en(4.66, 0, 1.15), q.en(0.3, 0, 1.15)], f2 = Math.min(y, cotaOriginal(e[2][0], e[2][2]) + 0.1), f3 = Math.min(y, cotaOriginal(e[3][0], e[3][2]) + 0.1); m.con(MAT.hormigon, () => { m.quad([e[0][0], y + 0.01, e[0][2]], [e[1][0], y + 0.01, e[1][2]], [e[2][0], f2, e[2][2]], [e[3][0], f3, e[3][2]], '#a79f90', ARRIBA); m.quad([e[3][0], f3 - 0.6, e[3][2]], [e[2][0], f2 - 0.6, e[2][2]], [e[2][0], f2, e[2][2]], [e[3][0], f3, e[3][2]], '#958e80', fr); for (const [i0, i1, h1, g] of [[e[0], e[3], f3, -1], [e[1], e[2], f2, 1]] as [V3, V3, number, number][]) m.quad([i0[0], y - 0.9, i0[2]], [i1[0], y - 0.9, i1[2]], [i1[0], h1, i1[2]], [i0[0], y + 0.01, i0[2]], '#958e80', [(e[1][0] - e[0][0]) * g, 0, (e[1][2] - e[0][2]) * g]); }); }
    q.caja(1.52, 4.36, 0.02, 1.88, 0.03, '#8fa6b4'); q.caja(1.6, 4.28, 0.05, 1.8, 0.045, '#a9b0b3'); q.rect(2.92, 2.95, 0.05, 1.8, 0.065, '#4c5358'); for (let s = 1.64; s < 4.26; s += 0.085) q.rect(s, s + 0.03, 0.08, 1.78, 0.052, '#868e92'); q.caja(2.98, 3.06, 0.85, 0.97, 0.08, '#4a3a30'); q.caja(3.75, 4.2, 0.06, 0.55, 0.06, '#8d9599');
    // puerta alta, buzón y ventanas
    q.rect(0.15, 1.2, 4.87, 7.25, 0.03, '#4b3222'); q.rect(0.24, 1.11, 4.9, 7.15, 0.04, '#33261d'); for (let s = 0.28; s < 0.95; s += 0.07) q.rect(s, s + 0.035, 4.92, 6.3, 0.05, Math.round(s * 100) % 2 ? '#a2502f' : '#7a3a26'); q.caja(1.3, 1.5, 6, 6.38, 0.12, '#26272a');
    for (const [a, b, h0, h1] of [[2.34, 3.44, 5.9, 7.1], [2.7, 3.84, 2.78, 4.35]]) { q.rect(a, b, h0, h1, 0.03, HUECO); q.rect(a + 0.08, b - 0.08, h0 + 0.08, h1 - 0.35, 0.036, '#c9ccc9'); q.rect((a + b) / 2 - 0.03, (a + b) / 2 + 0.03, h0, h1, 0.05, '#6a5038'); for (const [s0, s1, g0, g1] of [[a, a + 0.07, h0, h1], [b - 0.07, b, h0, h1], [a, b, h0, h0 + 0.07]]) q.caja(s0, s1, g0, g1, 0.05, '#6a5038'); q.caja(a, b, h1 - 0.38, h1, 0.06, '#d9cdb2'); for (let h = h1 - 0.34; h < h1; h += 0.06) q.rect(a, b, h, h + 0.01, 0.065, '#a99b78'); q.caja(a - 0.08, b + 0.08, h0 - 0.08, h0, 0.14, '#b9b2a2'); }
    // Escalera volada: rellano, zancas de hierro, peldaños macizos y barandilla hasta el pie. Baja al patio en alto que hay tras el muro de bloque.
    { const PT = 0.95, H0 = 4.85, S0 = 1.05, S1 = 5.55, N = 20, hs = (s: number) => H0 - ((s - S0) / (S1 - S0)) * (H0 - PT), HI = '#2b2d31', e = q.en;
      q.caja(-0.3, S0, H0 - 0.12, H0, 1.02, '#a59f92'); m.con(MAT.metal, () => { q.caja(-0.32, S0 + 0.02, H0 - 0.2, H0 - 0.02, 1.06, HI); });
      m.con(MAT.hormigon, () => q.caja(-0.28, S0, H0 - 0.03, H0 + 0.004, 1.0, '#a59f92'));
      for (let k = 0; k < N; k++) { const s = S0 + ((S1 - S0) * k) / N, a = (S1 - S0) / N, h = H0 - ((H0 - PT) * (k + 1)) / N; m.con(MAT.hormigon, () => q.caja(s, s + a + 0.03, Math.max(PT - 0.02, h - 0.19), h, 1.0, k % 2 ? '#8f8a7c' : '#9c9688')); }
      m.con(MAT.metal, () => {
        for (const v of [0.03, 1.0]) for (const [d0, g] of [[v, -1], [v + 0.05, 1]]) m.quad(e(S0, H0 - 0.32, d0), e(S1, PT - 0.12, d0), e(S1, PT + 0.08, d0), e(S0, H0 - 0.02, d0), HI, [fr[0] * g, 0, fr[2] * g]);
        m.quad(e(S0, H0 - 0.32, 0.03), e(S1, PT - 0.12, 0.03), e(S1, PT - 0.12, 1.05), e(S0, H0 - 0.32, 1.05), '#6d695f', [0, -1, 0]);
        const barra = (s: number, h: number, d: number, alto = 0.95) => q.en(s, h, d) && m.con(MAT.metal, () => { for (const [a, b, n] of [[[s - 0.009, d], [s + 0.009, d], fr], [[s - 0.009, d - 0.018], [s + 0.009, d - 0.018], [-fr[0], 0, -fr[2]]], [[s + 0.009, d - 0.018], [s + 0.009, d], [q.en(1, 0, 0)[0] - q.en(0, 0, 0)[0], 0, q.en(1, 0, 0)[2] - q.en(0, 0, 0)[2]]]] as [P2, P2, V3][]) m.quad(e(a[0], h, a[1]), e(b[0], h, b[1]), e(b[0], h + alto, b[1]), e(a[0], h + alto, a[1]), HI, n); });
        for (let s = -0.28; s < S0; s += 0.12) barra(s, H0, 1.03); for (let d = 0.08; d < 1.0; d += 0.12) barra(-0.29, H0, d);
        for (let k = 0; k <= N; k++) barra(Math.min(S1 - 0.02, S0 + ((S1 - S0) * (k + 0.5)) / N), hs(Math.min(S1, S0 + ((S1 - S0) * (k + 0.5)) / N)) - 0.1, 1.03, 1.03);
        for (const [s0, s1, h0, h1] of [[-0.3, S0, H0 + 0.95, H0 + 0.95], [S0, S1, H0 + 0.95, PT + 0.95]]) { m.quad(e(s0, h0 - 0.04, 1.045), e(s1, h1 - 0.04, 1.045), e(s1, h1, 1.045), e(s0, h0, 1.045), HI, fr); m.quad(e(s0, h0 - 0.04, 1.005), e(s1, h1 - 0.04, 1.005), e(s1, h1, 1.005), e(s0, h0, 1.005), HI, [-fr[0], 0, -fr[2]]); m.quad(e(s0, h0, 1.005), e(s1, h1, 1.005), e(s1, h1, 1.045), e(s0, h0, 1.045), HI, ARRIBA); }
        const p0 = e(-0.3, H0 + 0.95, 0.02), p1 = e(-0.3, H0 + 0.95, 1.045); for (const g of [-1, 1]) m.quad([p0[0], p0[1] - 0.04, p0[2]], [p1[0], p1[1] - 0.04, p1[2]], p1, p0, HI, [(q.en(1, 0, 0)[0] - q.en(0, 0, 0)[0]) * g, 0, (q.en(1, 0, 0)[2] - q.en(0, 0, 0)[2]) * g]);
      });
      for (const h of [4.95, 5.8]) q.caja(1.2, 2.15, h, h + 0.035, 0.07, HI); for (let s = 1.2; s < 2.16; s += 0.118) q.caja(s, s + 0.018, 4.95, 5.8, 0.065, HI);
      // Patio en alto y muro de bloque visto, delante de la esquina.
      const W = ([[4.66, 0], [4.66, 1.16], [6, 1.16], [6.93, 0.1], [6.93, -0.7], [4.66, -0.7]] as P2[]).map(([s, d]): P2 => { const v = q.en(s, 0, d); return [v[0], v[2]]; }), cc: P2 = [W.reduce((s, v) => s + v[0], 0) / 6, W.reduce((s, v) => s + v[1], 0) / 6];
      m.con(MAT.hormigon, () => { for (let k = 0; k < 6; k++) { const a = W[k], b = W[(k + 1) % 6]; m.tri([a[0], y + PT, a[1]], [b[0], y + PT, b[1]], [cc[0], y + PT, cc[1]], '#8d877a', ARRIBA); } });
      const alt = [2.05, 2.05, 1.75, 1.6, 1.6]; for (let k = 0; k < 4; k++) { if (k === 0) { m.con(MAT.hormigon, () => muro(W[0], W[1], y - 1, y - 1, y + PT + 0.02, y + PT + 0.02, '#8f8a7e', 0, haciaFuera(W, 0))); continue; } const a = W[k], b = W[k + 1], n = haciaFuera(W, k), G = 0.18, ia: P2 = [a[0] - n[0] * G, a[1] - n[2] * G], ib: P2 = [b[0] - n[0] * G, b[1] - n[2] * G];
        m.con(MAT.hormigon, () => { muro(a, b, y - 1.2, y - 1.2, y + alt[k], y + alt[k + 1], '#8f8a7e', 0, n); muro(ia, ib, y + PT, y + PT, y + alt[k], y + alt[k + 1], '#878276', 0, [-n[0], 0, -n[2]]); m.quad([a[0], y + alt[k], a[1]], [b[0], y + alt[k + 1], b[1]], [ib[0], y + alt[k + 1], ib[1]], [ia[0], y + alt[k], ia[1]], '#b3ad9f', ARRIBA); if (k === 1) muro(a, ia, y + PT, y + PT, y + alt[1], y + alt[1], '#8f8a7e', 0, haciaFuera(W, 0));
          // Juntas del bloque de 40 x 20.
          const P = new Pared(a[0], a[1], (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]); P.nx = n[0]; P.nz = n[2]; const al = Math.min(alt[k], alt[k + 1]);
          for (let h = -0.35, f = 0; h < al - 0.05; h += 0.2, f++) { P.plano(m, 0, L, y + h, y + h + 0.012, 0.004, '#716d63'); for (let s = f % 2 ? 0.2 : 0.4; s < L; s += 0.4) P.plano(m, s, s + 0.012, y + h, y + Math.min(h + 0.2, al), 0.004, '#716d63'); } }); seg.push([...a, ...b]); }
      seg.push([...W[0], ...W[1]]); }
    q.caja(-0.02, 0.07, 1.75, al, 0.12, '#7d4536');
    { const a = q.en(3.9, 0, -2); m.con(MAT.piedra, () => K.tronco(a[0], a[2], 0.32, 0.32, y + 7.5, y + 9.7, 4, 0.6, '#a5644c', DE_LADRILLO)); const b = q.en(sc, 0, -1.2); m.con(MAT.metal, () => K.tronco(b[0], b[2], 0.02, 0.015, y + 8.8, y + 11.4, 5, 0, FORJA)); for (const h of [9.8, 10.2, 10.6, 11, 11.3]) { const u: P2 = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...u) * (h > 10.5 ? 2.4 : 1.6); m.con(MAT.metal, () => { for (const g of [-1, 1]) m.quad([b[0] - u[0] / l, y + h, b[2] - u[1] / l], [b[0] + u[0] / l, y + h, b[2] + u[1] / l], [b[0] + u[0] / l, y + h + 0.02, b[2] + u[1] / l], [b[0] - u[0] / l, y + h + 0.02, b[2] - u[1] / l], '#a9afb2', [fr[0] * g, 0, fr[2] * g]); }); } }
    // fachada a la carretera: revoco gris, terraza con murete y verja (Street View, marzo de 2025)
    { const n = plano(B, C, y), l = n.L, T = 0.95, P0 = 1.55, OS = '#4a3a30';
      const bloque = (s0: number, s1: number, h0: number, h1: number, v0: number, v1: number, c: string, mat: number) => m.con(mat, () => { const e = n.en, w: [V3, V3, V3, V3, V3][] = [[e(s0, h0, v1), e(s1, h0, v1), e(s1, h1, v1), e(s0, h1, v1), [e(0, 0, 1)[0] - e(0, 0, 0)[0], 0, e(0, 0, 1)[2] - e(0, 0, 0)[2]]], [e(s0, h0, v0), e(s1, h0, v0), e(s1, h1, v0), e(s0, h1, v0), [e(0, 0, 0)[0] - e(0, 0, 1)[0], 0, e(0, 0, 0)[2] - e(0, 0, 1)[2]]], [e(s0, h1, v0), e(s1, h1, v0), e(s1, h1, v1), e(s0, h1, v1), ARRIBA], [e(s0, h0, v0), e(s0, h0, v1), e(s0, h1, v1), e(s0, h1, v0), [e(0, 0, 0)[0] - e(1, 0, 0)[0], 0, e(0, 0, 0)[2] - e(1, 0, 0)[2]]], [e(s1, h0, v0), e(s1, h0, v1), e(s1, h1, v1), e(s1, h1, v0), [e(1, 0, 0)[0] - e(0, 0, 0)[0], 0, e(1, 0, 0)[2] - e(0, 0, 0)[2]]]]; for (const q of w) m.quad(q[0], q[1], q[2], q[3], c, q[4]); });
      const ventana = (a: number, b: number, h0: number, h1: number, hojas: number, per: number) => { n.rect(a, b, h0, h1, 0.02, HUECO); for (let k = 0; k <= hojas; k++) { const q = a + ((b - a - 0.06) * k) / hojas; n.caja(q, q + 0.06, h0, h1, 0.05, OS); } for (const q of [h0, h1 - 0.06]) n.caja(a, b, q, q + 0.06, 0.05, OS); if (per) { n.rect(a + 0.05, b - 0.05, h1 - per, h1 - 0.05, 0.055, '#8d8a83'); for (let h = h1 - per + 0.05; h < h1 - 0.08; h += 0.06) n.rect(a + 0.05, b - 0.05, h, h + 0.01, 0.06, '#6f6c66'); } n.caja(a - 0.06, b + 0.06, h0 - 0.07, h0, 0.1, '#9b978e'); };
      ventana(3.85, 4.6, 5.9, 7, 2, 0.4); ventana(6.4, 7.4, 5.9, 6.9, 2, 0.35); ventana(6.9, 8, 2.6, 3.7, 3, 0); ventana(5.45, 6.05, 2.5, 3.3, 1, 0); for (let h = 2.56; h < 3.25; h += 0.07) n.rect(5.52, 5.98, h, h + 0.05, 0.055, '#7a5a46');
      n.rect(3.2, 4.4, P0, 3.6, 0.03, '#5c4a3a'); for (let q = 3.24; q < 4.38; q += 0.07) n.rect(q, q + 0.045, P0 + 0.03, 3.56, 0.045, Math.round(q * 14) % 2 ? '#8a7a62' : '#6f604c'); for (const q of [3.14, 4.4]) n.caja(q, q + 0.06, P0, 3.66, 0.06, OS); n.caja(3.14, 4.46, 3.6, 3.66, 0.06, OS);
      n.caja(2.72, 3, 2.75, 3.05, 0.11, '#1f1d1b'); for (const q of [0.4, 0.95]) { n.caja(q, q + 0.42, 1.75, 2.1, 0.1, '#dededa'); n.rect(q + 0.09, q + 0.33, 1.85, 2, 0.105, '#5d6163'); }
      n.caja(0.05, 0.14, T, al - 0.1, 0.11, '#5d3a2c'); { const e0 = n.en(0, 0, 0.05), e1 = n.en(l, 0, 0.05); piedra(() => muro([e0[0], e0[2]], [e1[0], e1[2]], y - 1, y - 1, y + 1.5, y + 1.5, '#85786a', MAMPOSTERIA, haciaFuera(R, 1))); }
      for (let k = 0; k < 3; k++) bloque(2.7 - k * 0.1, 4.9 + k * 0.1, T, P0 - 0.02 - k * 0.2, 0.06, 0.5 + k * 0.32, ['#a08a72', '#b4a48c', '#9a8a74'][k], MAT.hormigon);
      // terraza, murete con pilares y verja negra de la entrada
      bloque(0.7, 8.3, -0.7, T, 0.06, 2.1, '#8d877a', MAT.hormigon); bloque(0.7, 8.3, -0.7, T + 0.18, 2.1, 2.3, '#7f7a6c', MAT.hormigon); for (const q of [0.7, 3.2, 5.7, 7.95]) { bloque(q, q + 0.35, -0.7, T + 0.5, 2.05, 2.36, '#8b8574', MAT.hormigon); bloque(q - 0.04, q + 0.39, T + 0.5, T + 0.57, 2.01, 2.4, '#9a9484', MAT.hormigon); }
      { const a = n.en(0.7, 0, 2.2), b = n.en(8.3, 0, 2.2), c = n.en(8.3, 0, 0); seg.push([a[0], a[2], b[0], b[2]], [b[0], b[2], c[0], c[2]]); }
      // costado noroeste forrado de chapa ondulada clara, con zócalo de hormigón y tubo de humos
      const w = plano(C, D, y); for (let q = 0; q < w.L; q += 0.15) w.caja(q, q + 0.08, 1.5, al + Math.max(0, (cu - al) * (1 - Math.abs(q - w.L / 2) / (w.L / 2))) - 0.05, 0.05, '#dfe2e2'); w.caja(-0.04, 0, 1.5, al, 0.08, '#e6e8e8'); w.caja(0, w.L, -1, 1.5, 0.06, '#8f8a7e');
      const t = w.en(0.9, 0, -0.5); m.con(MAT.metal, () => { K.tronco(t[0], t[2], 0.08, 0.08, y + 7.3, y + 8.9, 8, 0, '#a9afb2'); K.tronco(t[0], t[2], 0.15, 0.04, y + 8.95, y + 9.12, 8, 0, '#a9afb2'); });
      // lado del río: dos alturas de ventanas marrones
      const r = plano(D, A, y); for (const [a, b, h0, h1, k] of [[1, 2.9, 5.7, 6.8, 1], [5, 7.4, 5.7, 6.8, 0], [0.3, 1.6, 2.6, 3.5, 0], [5.6, 6.9, 2.6, 3.5, 0]]) { r.rect(a, b, h0, h1, 0.02, HUECO); for (const q of [a, (a + b) / 2 - 0.03, b - 0.06]) r.caja(q, q + 0.06, h0, h1, 0.05, OS); for (const q of [h0, h1 - 0.06]) r.caja(a, b, q, q + 0.06, 0.05, OS); if (k) for (let h = h0 + 0.06; h < h1 - 0.06; h += 0.07) r.rect(a + 0.06, b - 0.06, h, h + 0.055, 0.055, '#4a3a34'); r.caja(a - 0.05, b + 0.05, h0 - 0.07, h0, 0.1, '#a39b8b'); } }
  }
  return seg;
}
