/** Edificios singulares de Huerta de Arriba. Planta del Catastro, alturas láser del IGN y fotos de fachada del Catastro (2015). Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { cotaOriginal } from './rio';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, DE_LADRILLO, HUECO, FORJA, MADERA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['3329201VM9632N', '3329305VM9632N', '001800400VM96C', '001900900VM96C', '002401800VM96C', '3328303VM9632N', '3328302VM9632N', '002401500VM96C_part2']);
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
  // Bola sobre pedestal, remate de las esquinas.
  const bola = (x: number, z: number, y: number, e = 1) => { m.mat = MAT.piedra; for (const [r0, r1, a, b] of [[0.3, 0.3, 0, 0.45], [0.16, 0.12, 0.45, 0.8], [0.12, 0.27, 0.8, 1], [0.27, 0.12, 1, 1.25], [0.12, 0.02, 1.25, 1.6]]) K.tronco(x, z, r0 * e, r1 * e, y + a * e, y + b * e, 8, 0.4, DORADA_OSCURA); m.mat = MAT.liso; };

  // ---------- iglesia de San Martín Obispo ----------
  {
    const O: P2 = [-32.8, 7.1], F = (s: number, t: number): P2 => [O[0] + 0.935 * s - 0.355 * t, O[1] - 0.355 * s - 0.935 * t];
    const y = suelo(...F(6, -2)), hondo = y - 5, al = 10.6;
    const nave: P2[] = ([[0, 0], [11.7, 0], [11.8, 2.7], [15.2, 2.6], [14.4, 11], [14, 21], [13.6, 27.5], [13, 27.5], [13, 29.9], [9.8, 29.8], [-1.2, 29.8], [-0.4, 28.1], [-3, 27.9], [-3, 25.7], [-1.9, 25.7], [-1.4, 16.8], [-0.4, 10.7], [-0.3, 8.6], [-1.2, 8.5], [-1.2, 6.9], [-0.1, 6.8]] as P2[]).map((q) => F(...q));
    lados(nave, hondo, y + al, DORADA, SILLERIA, [0]);
    K.cornisa(nave, y + al, DORADA_CLARA); banda(nave, y - 0.3, y + 0.9, 0.12, '#75694a'); banda(nave, y + 0.9, y + 1.02, 0.17, DORADA_CLARA);
    // pilastras del muro este y ventanas altas del mismo lado
    for (const t of [3.4, 10.6, 16, 21, 26.6]) { const w = plano(F(15.2, 2.6), F(13.6, 27.5), y); w.caja(t - 0.4, t + 0.4, 0.9, al - 0.6, 0.14, DORADA_CLARA); w.caja(t - 0.5, t + 0.5, 0.9, 1.35, 0.2, DORADA_OSCURA); }
    dosAguas([F(-0.6, 2.8), F(-0.6, 28.6), F(13.4, 28.2), F(14.8, 2.8)], y + al, F(6, 8), F(6, 23.5), y + 13.2, TEJA_H, 0.5);
    dosAguas([F(0, 0.4), F(0, 6), F(11.7, 6), F(11.7, 0.4)], y + al + 0.3, F(5.9, 3), F(5.9, 5.8), y + 12.4, TEJA_H, 0);
    // portada: gran arco con el retablo de piedra metido hacia dentro
    const A = F(0, 0), B = F(11.7, 0);
    arcada(A, B, y, -4, 11.6, [[5.85, 7.1, 0, 10.4]], 1.7, DORADA, SILLERIA);
    const q = plano(A, B, y), fondo = plano(F(0, 1.7), F(11.7, 1.7), y), e = 5.85;
    piedra(() => muro(F(2.2, 1.7), F(9.5, 1.7), y - 1, y - 1, y + 10.5, y + 10.5, DORADA_CLARA, SILLERIA, [0.355, 0, 0.935]));
    for (const s0 of [0, 9.8]) { const c = ([[s0, -0.45], [s0 + 1.9, -0.45], [s0 + 1.9, 0], [s0, 0]] as P2[]).map((p) => F(...p)); lados(c, hondo, y + 11.3, DORADA, SILLERIA); } q.caja(-0.15, 11.85, 11.2, 11.6, 0.62, DORADA_CLARA);
    q.caja(0, 1.9, 0, 0.9, 0.58, DORADA_OSCURA); q.caja(9.8, 11.7, 0, 0.9, 0.58, DORADA_OSCURA);
    for (let k = 0; k < 14; k++) { const a = (Math.PI * (k + 0.5)) / 14, r = 3.72; q.caja(e + Math.cos(a) * r - 0.2, e + Math.cos(a) * r + 0.2, 6.85 + Math.sin(a) * r - 0.2, 6.85 + Math.sin(a) * r + 0.2, 0.12, k % 2 ? DORADA_CLARA : DORADA_OSCURA); }
    fondo.arco(e, 3.9, 0, 4.4, 0.08, DORADA_OSCURA); fondo.arco(e, 3.3, 0, 4.05, 0.14, DORADA_CLARA); fondo.arco(e, 2.5, 0.1, 3.6, 0.18, PUERTA);
    fondo.rect(e - 0.02, e + 0.02, 0.1, 3.5, 0.2, '#2b1512'); for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) fondo.rect(e - 0.98 + k * 0.62, e - 0.9 + k * 0.62, 0.5 + j * 0.5, 0.58 + j * 0.5, 0.2, '#2b1512');
    for (const s of [-2.9, -2.35, 1.95, 2.5]) { fondo.caja(e + s, e + s + 0.4, 0, 4.7, 0.4, DORADA_CLARA); fondo.caja(e + s - 0.06, e + s + 0.46, 0, 0.7, 0.48, DORADA_OSCURA); fondo.caja(e + s - 0.06, e + s + 0.46, 4.4, 4.7, 0.48, DORADA_OSCURA); }
    fondo.caja(e - 3.2, e + 3.2, 4.7, 5.35, 0.6, DORADA_CLARA); fondo.caja(e - 0.4, e + 0.4, 4.5, 5.1, 0.7, CALIZA);
    for (const s of [-2, 1.55]) fondo.caja(e + s, e + s + 0.42, 5.35, 8.2, 0.35, DORADA_CLARA);
    fondo.caja(e - 2.3, e + 2.3, 8.2, 8.6, 0.5, DORADA_CLARA); fondo.arco(e, 2.1, 5.9, 8, 0.1, DORADA_OSCURA); fondo.arco(e, 1.5, 6.1, 7.7, 0.14, HUECO); fondo.reja(e - 0.6, e + 0.6, 6.2, 7.3, 0.16, 0.2);
    // ventanas a los lados y remates
    const der = plano(F(11.8, 2.7), F(15.2, 2.6), y); der.rect(0.7, 1.9, 6, 7.9, 0.04, DORADA_CLARA); der.rect(0.9, 1.7, 6.2, 7.7, 0.06, HUECO);
    for (const s of [0.9, 10.8]) { const p = F(s, 0.1); bola(p[0], p[1], y + 11.6, 1.15); }
    const c = F(e, 0.1), cz = plano(F(e - 0.6, 0), F(e + 0.6, 0), y); cz.caja(0.3, 0.9, 11.6, 12.1, 0.2, DORADA_CLARA); cz.caja(0.5, 0.7, 12.1, 13.6, 0.12, DORADA_CLARA); cz.caja(0.2, 1, 12.8, 13.05, 0.12, DORADA_CLARA); void c;
    // torre
    const T = ([[-5.4, 10.4], [-0.4, 10.6], [-1.2, 16.8], [-5.4, 16.8]] as P2[]).map((p) => F(...p));
    lados(T, hondo, y + 17, DORADA, SILLERIA);
    banda(T, y + 12.4, y + 12.7, 0.18, DORADA_CLARA); banda(T, y + 16.8, y + 17.2, 0.35, DORADA_CLARA); banda(T, y - 0.3, y + 1, 0.15, DORADA_OSCURA);
    aPunta(T, y + 17.2, [(T[0][0] + T[2][0]) / 2, y + 18.2, (T[0][1] + T[2][1]) / 2], TEJA_H, 0.2);
    for (const [a, b] of [[T[0], T[1]], [T[1], T[2]], [T[2], T[3]], [T[3], T[0]]] as [P2, P2][]) { const w = plano(a, b, y); w.arco(w.L / 2, 1.9, 13.2, 16.1, 0.04, DORADA_CLARA); w.arco(w.L / 2, 1.4, 13.3, 15.8, 0.07, HUECO); w.rect(w.L / 2 - 0.35, w.L / 2 + 0.35, 13.9, 14.7, 0.09, '#6b5a34'); }
    { const w = plano(T[0], T[1], y); w.rect(2, 3, 6.3, 8, 0.04, DORADA_CLARA); w.rect(2.2, 2.8, 6.5, 7.8, 0.06, HUECO); }
    // armazón de hierro del campanillo
    const tx = (T[0][0] + T[2][0]) / 2, tz = (T[0][1] + T[2][1]) / 2; m.mat = MAT.metal; for (const [i, j] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) K.tronco(tx + i * 0.6, tz + j * 0.6, 0.04, 0.03, y + 17.5, y + 20, 5, 0, FORJA); K.tronco(tx, tz, 0.03, 0.02, y + 19.9, y + 21.3, 5, 0, FORJA); m.mat = MAT.liso;
    banda([[tx - 0.4, tz - 0.4], [tx + 0.4, tz - 0.4], [tx + 0.4, tz + 0.4], [tx - 0.4, tz + 0.4]], y + 19.9, y + 20, 0.03, FORJA);
    // sacristía
    const S = ([[14.3, 11], [20.8, 11.4], [20.6, 21], [14, 21]] as P2[]).map((p) => F(...p));
    lados(S, hondo, y + 6.6, DORADA, MAMPOSTERIA); banda(S, y + 6.4, y + 6.7, 0.25, DORADA_CLARA);
    inclinado(ensanchar(S, 0.35), [y + 9, y + 6.7, y + 6.7, y + 9], TEJA_H);
    piedra(() => { muro(S[0], S[1], y + 6.6, y + 6.6, y + 8.95, y + 6.65, DORADA, MAMPOSTERIA, [0.355, 0, 0.935]); muro(S[3], S[2], y + 6.6, y + 6.6, y + 8.95, y + 6.65, DORADA, MAMPOSTERIA, [-0.355, 0, -0.935]); });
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

  // ---------- ermita junto a la carretera: fachada de sillar con espadaña baja y muros sin cubierta ----------
  {
    const R: P2[] = [[-191.7, -135.4], [-185.2, -140.2], [-197.4, -156.7], [-203.9, -152]], y = suelo(-187.6, -136.8), L = Math.hypot(6.5, -4.8), q = plano(R[0], R[1], y), al = 4.9;
    lados(R, y - 4, y + al, GRANITO, SILLERIA);
    const g: P2 = [(R[0][0] + R[1][0]) / 2, (R[0][1] + R[1][1]) / 2], fr = haciaFuera(R, 0);
    piedra(() => { muro(R[0], g, y + al, y + al, y + al, y + al + 1.35, GRANITO, SILLERIA, fr); muro(g, R[1], y + al, y + al, y + al + 1.35, y + al, GRANITO, SILLERIA, fr); });
    q.arco(L / 2, 1.75, 0, 2.55, 0.05, DORADA_OSCURA); q.arco(L / 2, 1.25, 0, 2.2, 0.08, PUERTA);
    for (const s of [L / 2 - 2.35, L / 2 + 2.35]) { q.rect(s - 0.4, s + 0.4, 1.2, 1.95, 0.04, DORADA_OSCURA); q.rect(s - 0.25, s + 0.25, 1.35, 1.8, 0.06, HUECO); }
    q.rect(L / 2 - 0.45, L / 2 + 0.45, 3.9, 5, 0.04, CALIZA); q.rect(L / 2 - 0.32, L / 2 + 0.32, 4.02, 4.88, 0.06, '#9fb0b8');
    q.caja(L / 2 - 0.2, L / 2 + 0.2, al + 1.3, al + 1.6, 0.2, GRANITO); q.caja(L / 2 - 0.07, L / 2 + 0.07, al + 1.6, al + 2.4, 0.12, GRANITO); q.caja(L / 2 - 0.3, L / 2 + 0.3, al + 1.95, al + 2.1, 0.12, GRANITO);
    // Remate de los muros: grueso visto desde arriba.
    const I = ensanchar(R, -0.6); piedra(() => R.forEach((a, k) => { const j = (k + 1) % 4, b = R[j]; m.quad([a[0], y + al, a[1]], [b[0], y + al, b[1]], [I[j][0], y + al, I[j][1]], [I[k][0], y + al, I[k][1]], GRANITO, ARRIBA); const f = haciaFuera(R, k); muro(I[k], I[j], y - 2, y - 2, y + al, y + al, GRANITO, MAMPOSTERIA, [-f[0], 0, -f[2]]); }));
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
    R.forEach((a, k) => { const b = R[(k + 1) % 4], n = haciaFuera(R, k); seg.push([a[0], a[1], b[0], b[1]]); piedra(() => { if (k === 0) { muro(a, b, y - 2, y - 2, y + f1, y + f1, '#d9d3c6', MAMPOSTERIA, n); muro(a, b, y + f1, y + f1, y + al, y + al, BL, ENLUCIDO, n); } else muro(a, b, y - 2, y - 2, y + al, y + al, k === 3 ? '#9b7260' : '#cfc7b8', ENLUCIDO, n); }); });
    // hastiales y tejado a dos aguas, con la cumbrera paralela a la calle
    const mi: P2 = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], md: P2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
    piedra(() => { for (const [a, b, c, t] of [[D, A, mi, '#9b7260'], [B, C, md, '#cfc7b8']] as [P2, P2, P2, string][]) { const n: V3 = a === D ? haciaFuera(R, 3) : haciaFuera(R, 1); muro(a, c, y + al, y + al, y + al, y + cu, t, ENLUCIDO, n); muro(c, b, y + al, y + al, y + cu, y + al, t, ENLUCIDO, n); } });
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
    // buhardilla de madera oscura con su tejadillo
    { const c = L * 0.43, w = 1.12, v = -0.55, b0 = al + 0.12, b1 = 6.95, b2 = 7.45, prof = -hondo / 2; const pt = (s: number, h: number, t: number) => v3(s, h, t), OS = '#4b3222';
      m.con(MAT.madera, () => { m.quad(pt(c - w, b0, v), pt(c + w, b0, v), pt(c + w, b1, v), pt(c - w, b1, v), OS, fr); m.tri(pt(c - w, b1, v), pt(c + w, b1, v), pt(c, b2, v), OS, fr); for (const g of [-1, 1]) m.quad(pt(c + g * w, b0, v), pt(c + g * w, b0, prof), pt(c + g * w, b1, prof), pt(c + g * w, b1, v), OS, [w0.en(1, 0, 0)[0] * 0 + g * (B[0] - A[0]), 0, g * (B[1] - A[1])]); for (let s = -w; s < w; s += 0.13) m.quad(pt(c + s, b0, v + 0.01), pt(c + s + 0.012, b0, v + 0.01), pt(c + s + 0.012, b1, v + 0.01), pt(c + s, b1, v + 0.01), '#2c1c12', fr); });
      m.con(MAT.teja, () => { for (const g of [-1, 1]) m.quad(pt(c + g * (w + 0.28), b1 - 0.1, v + 0.4), pt(c, b2 + 0.1, v + 0.4), pt(c, b2 + 0.1, prof - 0.2), pt(c + g * (w + 0.28), b1 - 0.1, prof - 0.2), te, ARRIBA); });
      m.con(MAT.madera, () => { for (const g of [-1, 1]) m.quad(pt(c + g * (w + 0.28), b1 - 0.22, v + 0.4), pt(c, b2 - 0.02, v + 0.4), pt(c, b2 + 0.1, v + 0.4), pt(c + g * (w + 0.28), b1 - 0.1, v + 0.4), '#3d2a1e', fr); });
      m.con(MAT.persiana, () => m.quad(pt(c - 0.6, b0 + 0.35, v + 0.03), pt(c + 0.6, b0 + 0.35, v + 0.03), pt(c + 0.6, b1 - 0.12, v + 0.03), pt(c - 0.6, b1 - 0.12, v + 0.03), '#7a5038', fr)); }
    // patio de la izquierda: muros de piedra y portón de tablas viejas
    { const T: P2[] = [[-39.9, 67.6], [-36.4, 65.6], [-42, 57.6], [-46.1, 59.8]], p = plano(T[0], T[1], y), n = haciaFuera(T, 0), S = 2.7; void n;
      T.forEach((a, k) => { const b = T[(k + 1) % 4]; seg.push([a[0], a[1], b[0], b[1]]); if (k !== 1) piedra(() => muro(a, b, y - 2, y - 2, y + S, y + S, '#8d816c', MAMPOSTERIA, haciaFuera(T, k))); });
      const I = ensanchar(T, -0.45); piedra(() => T.forEach((a, k) => { const j = (k + 1) % 4, b = T[j], f = haciaFuera(T, k); m.quad([a[0], y + S, a[1]], [b[0], y + S, b[1]], [I[j][0], y + S, I[j][1]], [I[k][0], y + S, I[k][1]], '#7a705e', ARRIBA); muro(I[k], I[j], y - 2, y - 2, y + S, y + S, '#8d816c', MAMPOSTERIA, [-f[0], 0, -f[2]]); }));
      p.rect(0.55, 3.45, 0.02, 2.35, 0.03, '#3b3128'); for (let k = 0; k < 17; k++) { const s = 0.57 + k * 0.17; p.caja(s, s + 0.155, 0.04 + ((k * 7) % 5) * 0.015, 2.3 - ((k * 3) % 4) * 0.03, 0.06, k % 3 ? '#6b4a32' : '#4b3222'); } for (const h of [0.45, 1.75]) p.caja(0.57, 3.43, h, h + 0.12, 0.09, '#4b3222'); p.caja(0.45, 3.55, 2.35, 2.6, 0.08, '#5b4a3a');
      m.con(MAT.teja, () => { const a = p.en(3.3, S, 0.15), b = p.en(p.L, S, 0.15), c = p.en(p.L, S + 0.18, -0.25), e = p.en(3.3, S + 0.18, -0.25); m.quad(a, b, c, e, te, ARRIBA); }); }
  }

  // ---------- casa de la escalera, junto al puente ----------
  {
    const A: P2 = [-51, 82.3], B: P2 = [-48.5, 78.4], C: P2 = [-55.7, 73.8], D: P2 = [-58.8, 78.6], R: P2[] = [A, B, C, D], y = cotaOriginal(-47.4, 80.8), al = 6.5, cu = 7.7, BL = '#e6e1d5', GR = '#a8a6a2', q = plano(A, B, y), fr = haciaFuera(R, 0), sc = 2.1;
    seg.push([...A, ...B], [...B, ...C], [...C, ...D], [...D, ...A]);
    const p = (s: number): P2 => { const e = q.en(s, 0, 0); return [e[0], e[2]]; };
    piedra(() => { muro(p(1), B, y - 3, y - 3, y + al, y + al, BL, ENLUCIDO, fr); muro(A, p(1), y + 1.75, y + 1.75, y + al, y + al, BL, ENLUCIDO, fr); muro(A, p(sc), y + al, y + al, y + al, y + cu, BL, ENLUCIDO, fr); muro(p(sc), B, y + al, y + al, y + cu, y + al, BL, ENLUCIDO, fr); muro(B, C, y - 3, y - 3, y + al, y + al, GR, ENLUCIDO, haciaFuera(R, 1)); muro(C, D, y - 3, y - 3, y + al, y + al, GR, ENLUCIDO, haciaFuera(R, 2)); muro(D, A, y + 1.75, y + 1.75, y + al, y + al, '#a39c90', ENLUCIDO, haciaFuera(R, 3)); });
    // bajo la parte volada: muro retranqueado, forjado y postes
    const den = (s: number, t: number): P2 => { const a = p(s); return [a[0] + (D[0] - A[0]) * t, a[1] + (D[1] - A[1]) * t]; };
    piedra(() => { muro(den(1, 0), den(1, 1), y - 3, y - 3, y + 1.75, y + 1.75, '#c9c4b8', ENLUCIDO, haciaFuera(R, 3)); m.quad([A[0], y + 1.75, A[1]], [p(1)[0], y + 1.75, p(1)[1]], [den(1, 1)[0], y + 1.75, den(1, 1)[1]], [D[0], y + 1.75, D[1]], '#8f8b82', [0, -1, 0]); m.quad([A[0], y - 0.5, A[1]], [p(1)[0], y - 0.5, p(1)[1]], [den(1, 1)[0], y - 0.5, den(1, 1)[1]], [D[0], y - 0.5, D[1]], '#a39d90', ARRIBA); });
    m.con(MAT.metal, () => { for (let k = 0; k < 5; k++) { const a = den(0.08, 0.02 + k * 0.24); K.tronco(a[0], a[1], 0.045, 0.045, y - 2.4, y + 1.75, 7, 0, k % 2 ? '#8a4a34' : '#7f8a90'); } });
    // cubierta a dos aguas, cumbrera hacia el oeste
    const e = ensanchar(R, 0.4), c0 = q.en(sc, 0, 0.4), c1: P2 = [(C[0] * 2.1 + D[0] * 2.5) / 4.6 - 0.35, (C[1] * 2.1 + D[1] * 2.5) / 4.6 - 0.2], v = (a: P2, h: number): V3 => [a[0], y + h, a[1]], cc: P2 = [c0[0], c0[2]];
    m.con(MAT.teja, () => { m.quad(v(e[1], al - 0.05), v(e[2], al - 0.05), v(c1, cu + 0.12), v(cc, cu + 0.12), '#9a5a45', ARRIBA); m.quad(v(e[3], al - 0.05), v(e[0], al - 0.05), v(cc, cu + 0.12), v(c1, cu + 0.12), '#9a5a45', ARRIBA); });
    piedra(() => { const f = haciaFuera(R, 2), m2: P2 = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2]; muro(C, m2, y + al, y + al, y + al, y + cu, GR, ENLUCIDO, f); muro(m2, D, y + al, y + al, y + cu, y + al, GR, ENLUCIDO, f); });
    q.caja(1.5, 4, 0.1, 1.75, 0.04, '#aeb3b5'); q.rect(2.74, 2.76, 0.1, 1.75, 0.05, '#5d6163'); for (let s = 1.58; s < 3.95; s += 0.11) q.rect(s, s + 0.02, 0.14, 1.7, 0.055, '#8f9496');
    // puerta alta, ventanas, rellano y escalera
    q.rect(0.15, 1, 4.1, 6.2, 0.03, '#4b3222'); q.rect(0.3, 0.85, 5.1, 6, 0.045, HUECO);
    for (const [a, b, h0, h1] of [[2, 3.2, 5.2, 6.2], [2.4, 3.6, 2.7, 3.7]]) { q.rect(a, b, h0, h1, 0.03, HUECO); q.rect(a, b, h0 + 0.35, h1, 0.045, '#d9cdb2'); for (let h = h0 + 0.4; h < h1; h += 0.08) q.rect(a, b, h, h + 0.012, 0.05, '#b3a582'); q.caja(a - 0.08, b + 0.08, h0 - 0.08, h0, 0.12, '#cfc9bb'); }
    q.caja(0, 1.8, 3.85, 4, 1.05, '#b9b3a6'); q.reja(0.02, 1.8, 4, 5, 1.02, 0.12);
    for (let k = 0; k < 15; k++) { const s = 1.8 + (2.6 * k) / 15, h = 4 - (2.85 * (k + 1)) / 15; q.caja(s, s + 0.2, h - 0.2, h, 1.02, k % 2 ? '#aaa497' : '#b9b3a6'); q.rect(s + 0.08, s + 0.1, h, h + 0.98, 1, FORJA); }
    m.con(MAT.metal, () => { const a = q.en(1.8, 5, 1), b = q.en(4.4, 2.15, 1); m.quad(a, b, [b[0], b[1] + 0.05, b[2]], [a[0], a[1] + 0.05, a[2]], FORJA, fr); });
    q.caja(-0.02, 0.07, 1.75, al, 0.12, '#7d4536');
    { const a = q.en(3.9, 0, -2); m.con(MAT.piedra, () => K.tronco(a[0], a[2], 0.32, 0.32, y + 6.3, y + 8.3, 4, 0.6, '#a5644c', DE_LADRILLO)); const b = q.en(sc, 0, -1.2); m.con(MAT.metal, () => K.tronco(b[0], b[2], 0.02, 0.015, y + 7.6, y + 9.6, 5, 0, FORJA)); }
    // lado norte gris
    const n = plano(B, C, y); for (const [s, w, h0, h1] of [[2.7, 0.9, 4.9, 5.9], [5.8, 0.9, 4.9, 5.9], [4.1, 0.5, 2.4, 3], [6.4, 0.9, 2.1, 3.1]]) { n.rect(s - w / 2, s + w / 2, h0, h1, 0.03, HUECO); n.caja(s - w / 2 - 0.05, s + w / 2 + 0.05, h0 - 0.07, h0, 0.1, '#bdb8ac'); n.rect(s - 0.02, s + 0.02, h0, h1, 0.045, '#4a3a34'); } n.rect(1.95, 2.85, 1.15, 3.2, 0.03, '#4b3222');
  }
  return seg;
}
