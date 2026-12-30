/** Carretera de Neila 21 tras la obra: revoco crema, zócalo de mampostería y cercos de arenisca rojiza. Huecos medidos sobre las fotos de la familia (2020 y 2021); el fondo de la cubierta es estimado. */
import { MAT, type Malla } from './malla';
import { cuadro, esfera, LABRADA, obra, type P2, Plano, al as azar, tono, tubo } from './mon/obra';

export const CUMBRE = 4.95, ALTO = 6.65;
const ROJA = '#73564b', REV = '#e6e1d4', MAMP = '#8f7f6a', OSC = '#3a2722', F1 = 2.1, AL = 5.25;
type H = { a: number; b: number; h0: number; h1: number; per?: number };
export function casa21(m: Malla, d: Malla, A: P2, B: P2, C: P2, y: number) {
  const O = obra(m, d), F = new Plano(A, B, y, y), G = new Plano(B, C, y, y), L = F.L, l = G.L;
  const q = (h: H) => cuadro(h.a, h.b, h.h0, h.h1), dib = (P: Plano, f: (h0: number, h1: number, a: number, b: number, k: number) => void, h: H) => P.con(m, LABRADA, () => f(h.h0, h.h1, h.a, h.b, h.a * 7));
  const cerco = (P: Plano, h: H, g = 0.2) => dib(P, (h0, h1, a, b, k) => {
    P.caja(m, a - g, a + 0.012, h0, h1, -0.25, 0.05, tono(ROJA, azar(k), 0.08), 0.008); P.caja(m, b - 0.012, b + g, h0, h1, -0.25, 0.05, tono(ROJA, azar(k + 1), 0.08), 0.008);
    P.caja(m, a - g - 0.04, b + g + 0.04, h1 - 0.012, h1 + 0.23, -0.25, 0.06, tono(ROJA, azar(k + 2), 0.08), 0.008); if (h0 > 0.3) P.caja(m, a - g - 0.05, b + g + 0.05, h0 - 0.1, h0 + 0.012, -0.25, 0.1, tono(ROJA, azar(k + 3), 0.08), 0.008); }, h);
  const ventana = (P: Plano, h: H) => { const V = -0.24, unica = h.b - h.a < 0.6; /* La estrecha es de una sola hoja, con el mismo cristal oscuro que las demás. */ m.con(MAT.vidrio, () => P.rect(m, h.a, h.b, h.h0, h.h1, V - 0.02, '#2a2f34'));
    m.con(MAT.madera, () => { for (const [a, b, u, v] of [[h.a, h.a + 0.06, h.h0, h.h1], [h.b - 0.06, h.b, h.h0, h.h1], [h.a, h.b, h.h0, h.h0 + 0.06], [h.a, h.b, h.h1 - 0.06, h.h1], ...(unica ? [] : [[(h.a + h.b) / 2 - 0.035, (h.a + h.b) / 2 + 0.035, h.h0, h.h1]])]) P.caja(m, a, b, u, v, V - 0.02, V + 0.04, OSC); });
    if (h.per) d.con(MAT.plastico, () => { for (let t = h.h1 - 0.06; t > h.h1 - h.per!; t -= 0.05) P.caja(d, h.a + 0.03, h.b - 0.03, t - 0.045, t, V + 0.04, V + 0.06, '#432d26'); }); };
  const paño = (P: Plano, bajos: H[], altos: H[], arriba: P2[]) => { O.comun(P, 2, [[0, -2], [P.L, -2], [P.L, F1], [0, F1]], bajos.map(q), MAMP, 0.26); O.comun(P, 3, [[0, F1], [P.L, F1], ...arriba], altos.map(q), REV, 0.26); };
  // Fachada: ventana estrecha y puerta con dintel común, ventana a la derecha y dos arriba.
  const v0: H = { a: 0.65, b: 1.1, h0: 0.88, h1: 2.02 }, pu: H = { a: 1.33, b: 2.21, h0: 0.06, h1: 2.02 }, v1: H = { a: 3.55, b: 4.85, h0: 0.78, h1: 1.95, per: 0.35 }, a0: H = { a: 0.78, b: 1.82, h0: 3.28, h1: 4.32, per: 0.5 }, a1: H = { a: 3.7, b: 4.95, h0: 3.28, h1: 4.32, per: 0.5 };
  paño(F, [v0, pu, v1], [a0, a1], [[L, AL], [0, AL]]);
  F.con(m, LABRADA, () => { const c = (a: number, b: number, h0: number, h1: number, k: number, v = 0.05) => F.caja(m, a, b, h0, h1, -0.25, v, tono(ROJA, azar(k), 0.08), 0.008); c(0.42, 0.662, 0.78, 2.02, 1); c(1.088, 1.342, 0.06, 2.02, 2); c(2.198, 2.44, 0.06, 2.02, 3); c(0.39, 2.47, 2.008, 2.26, 4, 0.06); c(0.39, 1.17, 0.78, 0.892, 5, 0.1); F.caja(m, 1.25, 2.29, -0.2, 0.06, -0.26, 0.12, '#a59d90'); });
  for (const h of [v1, a0, a1]) cerco(F, h); for (const h of [v0, v1, a0, a1]) ventana(F, h);
  m.con(MAT.madera, () => { F.rect(m, pu.a, pu.b, pu.h0, pu.h1, -0.22, '#1f1411'); for (let k = 0; k < 5; k++) { const w = (pu.b - pu.a - 0.12) / 5, s = pu.a + 0.06 + k * w; F.caja(m, s + 0.004, s + w - 0.004, pu.h0 + 0.02, pu.h1 - 0.06, -0.22, -0.19, tono('#38251f', azar(k), 0.05)); } for (const [a, b, u, v] of [[pu.a, pu.a + 0.06, pu.h0, pu.h1], [pu.b - 0.06, pu.b, pu.h0, pu.h1], [pu.a, pu.b, pu.h1 - 0.06, pu.h1]]) F.caja(m, a, b, u, v, -0.22, -0.16, OSC); });
  d.con(MAT.metal, () => { F.caja(d, 2.08, 2.11, 1.0, 1.16, -0.19, -0.17, '#1d1c1b'); F.caja(d, 1.99, 2.11, 1.1, 1.12, -0.17, -0.14, '#1d1c1b'); });
  // Placa azul con el 21, pintado a trazos.
  d.con(MAT.plastico, () => { F.caja(d, 1.66, 1.86, 2.262, 2.402, 0, 0.012, '#2447a0'); const t = (a: number, b: number, u: number, v: number) => F.rect(d, a, b, u, v, 0.014, '#f2f2ee'); t(1.700, 1.760, 2.367, 2.380); t(1.748, 1.760, 2.332, 2.372); t(1.700, 1.760, 2.326, 2.338); t(1.700, 1.712, 2.287, 2.332); t(1.700, 1.760, 2.282, 2.295); t(1.800, 1.813, 2.282, 2.380); });
  // Lateral del callejón: dos ventanas abajo, dos en la planta alta y la del desván junto a la cumbrera.
  const b0: H = { a: 3.22, b: 4.52, h0: 0.7, h1: 1.95, per: 1.2 }, b1: H = { a: 7.05, b: 8.3, h0: 0.7, h1: 1.95, per: 1.2 }, c0: H = { a: 3.5, b: 4.5, h0: 3.2, h1: 4.28 }, c1: H = { a: 6.95, b: 8.1, h0: 3.15, h1: 4.22 }, e: H = { a: 5.3, b: 6.1, h0: 5.05, h1: 5.85 };
  paño(G, [b0, b1], [c0, c1, e], [[l, AL], [CUMBRE, ALTO], [0, AL]]); for (const h of [b0, b1, c0, c1, e]) { cerco(G, h, h === e ? 0.15 : 0.2); ventana(G, h); }
  // Imposta de arenisca y cadenas de esquina, solo sobre el zócalo.
  const imp = (P: Plano, H: H[]) => { let s = 0; for (const h of [...H].sort((p, r) => p.a - r.a)) { P.caja(m, s, h.a - 0.24, F1 - 0.03, F1 + 0.04, 0, 0.035, ROJA); s = h.b + 0.24; } P.caja(m, s, P.L, F1 - 0.03, F1 + 0.04, 0, 0.035, ROJA); };
  F.con(m, LABRADA, () => imp(F, [{ a: 0.63, b: 2.23, h0: 0, h1: 0 }, v1])); G.con(m, LABRADA, () => imp(G, [b0, b1]));
  for (let k = 0; F1 + 0.04 + k * 0.31 < AL - 0.12; k++) { const h = F1 + 0.04 + k * 0.31, t = Math.min(AL - 0.08, h + 0.302), w = k % 2 ? 0.2 : 0.36, x = k % 2 ? 0.36 : 0.2, c = tono(ROJA, azar(k * 3), 0.1);
    F.con(m, LABRADA, () => F.caja(m, L - w, L + 0.03, h, t, 0, 0.032, c, 0.006)); G.con(m, LABRADA, () => { G.caja(m, -0.03, x, h, t, 0, 0.032, c, 0.006); G.caja(m, l - w, l, h, t, 0, 0.032, c, 0.006); }); }
  // Alero del hastial: tres filas de bocas de teja claras y remate de teja roja.
  const top = (s: number) => (s < CUMBRE ? AL + ((ALTO - AL) * s) / CUMBRE : ALTO - ((ALTO - AL) * (s - CUMBRE)) / (l - CUMBRE));
  d.con(MAT.barro, () => { for (let f = 0; f < 3; f++) for (let s = 0.05 + (f % 2) * 0.09, i = 0; s < l - 0.15; s += 0.18, i++) { const h = top(s + 0.08) - 0.04 - f * 0.085, v = 0.27 - f * 0.08; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI, b = ((k + 1) / 5) * Math.PI, p = (g: number, z: number) => G.en(s + 0.08 - 0.08 * Math.cos(g), h - 0.07 + 0.07 * Math.sin(g), z); d.quad(p(a, 0), p(b, 0), p(b, v), p(a, v), tono('#cbbda2', azar(i + f * 40), 0.1), [0, 1, 0]); d.quad(p(a, v), p(b, v), G.en(s + 0.08, h - 0.07, v - 0.02), G.en(s + 0.08, h - 0.07, v - 0.02), '#8d7f68', G.n); } } });
  m.con(MAT.barro, () => { for (let s = -0.1, i = 0; s < l - 0.05; s += 0.36, i++) { const a = s, b = Math.min(l + 0.05, s + 0.37), c = i % 5 === 3 ? '#4a2f2a' : tono('#8c493c', azar(i), 0.12), t = (x: number) => top(Math.max(0, Math.min(l, x))) + 0.02; m.quad(G.en(a, t(a), 0.31), G.en(b, t(b), 0.31), G.en(b, t(b) + 0.17, 0.31), G.en(a, t(a) + 0.17, 0.31), c, G.n); m.quad(G.en(a, t(a) + 0.17, 0.31), G.en(b, t(b) + 0.17, 0.31), G.en(b, t(b) + 0.17, -0.12), G.en(a, t(a) + 0.17, -0.12), c, [0, 1, 0]); m.quad(G.en(a, t(a), 0), G.en(b, t(b), 0), G.en(b, t(b), 0.31), G.en(a, t(a), 0.31), '#8d7f68', [0, -1, 0]); } });
  // Salida de humos, bajante y canalón negros.
  m.con(MAT.metal, () => { esfera(m, G.en(2.0, 2.32, 0.0), 0.06, '#2a2826', 8); tubo(m, [F.en(0.08, AL - 0.25, 0.36), F.en(0.08, AL - 0.6, 0.1), F.en(0.08, 0.05, 0.08)], 0.045, '#26272a', 8); tubo(m, [F.en(-0.12, AL - 0.06, 0.46), F.en(L + 0.12, AL - 0.06, 0.46)], 0.06, '#26272a', 8); });
  /** Buhardilla con el mismo revoco, cerco y ventana que la casa (indicado por la familia). a, b: frente; c, e: fondo por la derecha y por la izquierda. */
  return (a: P2, b: P2, c: P2, e: P2, b0: number, b1: number, b2: number) => {
    const Q = new Plano(a, b, y, y), h: H = { a: Q.L / 2 - 0.5, b: Q.L / 2 + 0.5, h0: b0 + 0.45, h1: b1 - 0.32, per: 0.35 };
    O.comun(Q, 3, [[0, b0 - 0.3], [Q.L, b0 - 0.3], [Q.L, b1], [Q.L / 2, b2], [0, b1]], [q(h)], REV, 0.26); cerco(Q, h, 0.16); ventana(Q, h);
    for (const [i, j] of [[b, c], [e, a]] as [P2, P2][]) { const K = new Plano(i, j, y, y); O.comun(K, 3, cuadro(0, K.L, b0 - 0.3, b1), [], REV); }
  };
}
