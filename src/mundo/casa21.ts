/** Carretera de Neila 21 tras la obra: revoco crema, zócalo de mampostería y cercos de arenisca rojiza. Huecos medidos sobre las fotos de la familia (2020 y 2021); el fondo de la cubierta es estimado. */
import { MAT, type Malla, type V3 } from './malla';
import { cuadro, esfera, LABRADA, obra, type P2, Plano, al as azar, tono, tubo } from './mon/obra';

export const CUMBRE = 4.02, ALTO = 6.75;
const ROJA = '#6c5650', REV = '#e6dfcd', MAMP = '#7a7064', OSC = '#3a2722', F1 = 2.1, AL = 5.5;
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
  const v0: H = { a: 0.84, b: 1.24, h0: 0.88, h1: 2.02 }, pu: H = { a: 1.48, b: 2.3, h0: 0.06, h1: 2.02 }, v1: H = { a: 3.4, b: 4.4, h0: 0.9, h1: 2.0, per: 0.35 }, a0: H = { a: 0.62, b: 1.68, h0: 3.5, h1: 4.6, per: 0.5 }, a1: H = { a: 3.27, b: 4.33, h0: 3.5, h1: 4.6, per: 0.5 };
  paño(F, [v0, pu, v1], [a0, a1], [[L, AL], [0, AL]]);
  F.con(m, LABRADA, () => { const c = (a: number, b: number, h0: number, h1: number, k: number, v = 0.05) => F.caja(m, a, b, h0, h1, -0.25, v, tono(ROJA, azar(k), 0.08), 0.008); c(0.6, 0.852, 0.78, 2.02, 1); c(1.228, 1.492, 0.06, 2.02, 2); c(2.288, 2.52, 0.06, 2.02, 3); c(0.56, 2.56, 2.008, 2.26, 4, 0.06); c(0.56, 1.32, 0.78, 0.892, 5, 0.1); F.caja(m, 1.4, 2.38, -0.2, 0.06, -0.26, 0.12, '#a59d90'); });
  for (const h of [v1, a0, a1]) cerco(F, h); for (const h of [v0, v1, a0, a1]) ventana(F, h);
  m.con(MAT.madera, () => { F.rect(m, pu.a, pu.b, pu.h0, pu.h1, -0.22, '#1f1411'); for (let k = 0; k < 5; k++) { const w = (pu.b - pu.a - 0.12) / 5, s = pu.a + 0.06 + k * w; F.caja(m, s + 0.004, s + w - 0.004, pu.h0 + 0.02, pu.h1 - 0.06, -0.22, -0.19, tono('#38251f', azar(k), 0.05)); } for (const [a, b, u, v] of [[pu.a, pu.a + 0.06, pu.h0, pu.h1], [pu.b - 0.06, pu.b, pu.h0, pu.h1], [pu.a, pu.b, pu.h1 - 0.06, pu.h1]]) F.caja(m, a, b, u, v, -0.22, -0.16, OSC); });
  d.con(MAT.metal, () => { F.caja(d, 2.17, 2.2, 1.0, 1.16, -0.19, -0.17, '#1d1c1b'); F.caja(d, 2.08, 2.2, 1.1, 1.12, -0.17, -0.14, '#1d1c1b'); });
  // Placa azul con el 21, pintado a trazos.
  d.con(MAT.plastico, () => { F.caja(d, 1.77, 1.97, 2.262, 2.402, 0, 0.012, '#2447a0'); const t = (a: number, b: number, u: number, v: number) => F.rect(d, a, b, u, v, 0.014, '#f2f2ee'); t(1.810, 1.870, 2.367, 2.380); t(1.858, 1.870, 2.332, 2.372); t(1.810, 1.870, 2.326, 2.338); t(1.810, 1.822, 2.287, 2.332); t(1.810, 1.870, 2.282, 2.295); t(1.910, 1.923, 2.282, 2.380); });
  // Lateral del callejón: dos ventanas abajo, dos en la planta alta y la del desván junto a la cumbrera.
  const b0: H = { a: 2.67, b: 3.6, h0: 1.05, h1: 2.05, per: 1.2 }, b1: H = { a: 5.78, b: 6.76, h0: 1.05, h1: 2.05, per: 1.2 }, c0: H = { a: 2.92, b: 3.63, h0: 3.47, h1: 4.41 }, c1: H = { a: 5.74, b: 6.72, h0: 3.5, h1: 4.48 }, e: H = { a: 4.3, b: 4.98, h0: 5.3, h1: 6.08 };
  paño(G, [b0, b1], [c0, c1, e], [[l, AL], [CUMBRE, ALTO], [0, AL]]); for (const h of [b0, b1, c0, c1, e]) { cerco(G, h, h === e ? 0.15 : 0.2); ventana(G, h); }
  // Imposta de arenisca y cadenas de esquina, solo sobre el zócalo.
  const imp = (P: Plano, H: H[]) => { let s = 0; for (const h of [...H].sort((p, r) => p.a - r.a)) { P.caja(m, s, h.a - 0.24, F1 - 0.03, F1 + 0.04, 0, 0.035, ROJA); s = h.b + 0.24; } P.caja(m, s, P.L, F1 - 0.03, F1 + 0.04, 0, 0.035, ROJA); };
  F.con(m, LABRADA, () => imp(F, [{ a: 0.8, b: 2.32, h0: 0, h1: 0 }, v1])); G.con(m, LABRADA, () => imp(G, [b0, b1]));
  for (let k = 0; F1 + 0.04 + k * 0.31 < AL - 0.12; k++) { const h = F1 + 0.04 + k * 0.31, t = Math.min(AL - 0.08, h + 0.302), w = k % 2 ? 0.2 : 0.36, x = k % 2 ? 0.36 : 0.2, c = tono(ROJA, azar(k * 3), 0.1);
    F.con(m, LABRADA, () => F.caja(m, L - w, L + 0.03, h, t, 0, 0.032, c, 0.006)); G.con(m, LABRADA, () => { G.caja(m, -0.03, x, h, t, 0, 0.032, c, 0.006); G.caja(m, l - w, l, h, t, 0, 0.032, c, 0.006); }); }
  // Alero del hastial: tres filas de bocas de teja claras y remate de teja roja.
  const top = (s: number) => (s < CUMBRE ? AL + ((ALTO - AL) * s) / CUMBRE : ALTO - ((ALTO - AL) * (s - CUMBRE)) / (l - CUMBRE));
  d.con(MAT.barro, () => { for (let f = 0; f < 3; f++) for (let s = 0.05 + (f % 2) * 0.09, i = 0; s < l - 0.15; s += 0.18, i++) { const h = top(s + 0.08) - 0.04 - f * 0.085, v = 0.27 - f * 0.08; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI, b = ((k + 1) / 5) * Math.PI, p = (g: number, z: number) => G.en(s + 0.08 - 0.08 * Math.cos(g), h - 0.07 + 0.07 * Math.sin(g), z); d.quad(p(a, 0), p(b, 0), p(b, v), p(a, v), tono('#cbbda2', azar(i + f * 40), 0.1), [0, 1, 0]); d.quad(p(a, v), p(b, v), G.en(s + 0.08, h - 0.07, v - 0.02), G.en(s + 0.08, h - 0.07, v - 0.02), '#8d7f68', G.n); } } });
  m.con(MAT.barro, () => { for (let s = -0.1, i = 0; s < l - 0.05; s += 0.36, i++) { const a = s, b = Math.min(l + 0.05, s + 0.37), c = i % 5 === 3 ? '#4a2f2a' : tono('#8c493c', azar(i), 0.12), t = (x: number) => top(Math.max(0, Math.min(l, x))) + 0.02; m.quad(G.en(a, t(a), 0.31), G.en(b, t(b), 0.31), G.en(b, t(b) + 0.17, 0.31), G.en(a, t(a) + 0.17, 0.31), c, G.n); m.quad(G.en(a, t(a) + 0.17, 0.31), G.en(b, t(b) + 0.17, 0.31), G.en(b, t(b) + 0.17, -0.12), G.en(a, t(a) + 0.17, -0.12), c, [0, 1, 0]); m.quad(G.en(a, t(a), 0), G.en(b, t(b), 0), G.en(b, t(b), 0.31), G.en(a, t(a), 0.31), '#8d7f68', [0, -1, 0]); } });
  // Salida de humos, bajante y canalón negros.
  m.con(MAT.metal, () => { esfera(m, G.en(1.65, 2.3, 0.0), 0.06, '#2a2826', 8); tubo(m, [F.en(0.08, AL - 0.25, 0.36), F.en(0.08, AL - 0.6, 0.1), F.en(0.08, 0.05, 0.08)], 0.045, '#26272a', 8); tubo(m, [F.en(-0.12, AL - 0.06, 0.46), F.en(L + 0.12, AL - 0.06, 0.46)], 0.06, '#26272a', 8); });
  /** Buhardilla según la foto de la familia y acabada como hoy (Street View de 2025): toda pintada en el crema de la fachada, por indicación del usuario; solo la ventana es oscura. pt: punto (a lo largo, alto, fondo) de la fachada. */
  return (pt: (s: number, h: number, v: number) => V3, c: number, al: number, prof: number, te: string) => {
    const w = 1.04, V = -0.55, b0 = al + 0.02, v0 = al + 0.3, v1 = al + 1.02, b1 = al + 1.2, b2 = al + 1.62, MO = REV, X = 0.46, FV = 0.02, cae = (b2 - b1) / w, n = F.n, u = F.dir(1, 0, 0), op = (q: V3): V3 => [-q[0], -q[1], -q[2]], UP: V3 = [0, 1, 0], teja_ = (g: number) => b2 - cae * g;
    const caja = (M: Malla, s0: number, s1: number, h0: number, h1: number, d0: number, d1: number, col: string, hh0 = h0, hh1 = h1) => { const P = (s: number, h: number, v: number) => pt(c + s, h, v);
      M.quad(P(s0, h0, d1), P(s1, hh0, d1), P(s1, hh1, d1), P(s0, h1, d1), col, n); M.quad(P(s0, h0, d0), P(s1, hh0, d0), P(s1, hh0, d1), P(s0, h0, d1), col, op(UP)); M.quad(P(s0, h1, d0), P(s1, hh1, d0), P(s1, hh1, d1), P(s0, h1, d1), col, UP); M.quad(P(s0, h0, d0), P(s0, h0, d1), P(s0, h1, d1), P(s0, h1, d0), col, op(u)); M.quad(P(s1, hh0, d0), P(s1, hh0, d1), P(s1, hh1, d1), P(s1, hh1, d0), col, u); };
    // Paños de revoco: triángulo de arriba y costados.
    F.con(m, 3, () => { m.tri(pt(c - w, b1, V), pt(c + w, b1, V), pt(c, b2, V), REV, n); m.quad(pt(c - w, v1, V), pt(c + w, v1, V), pt(c + w, b1, V), pt(c - w, b1, V), REV, n); });
    for (const g of [-1, 1]) { const K = new Plano([pt(c + g * w, 0, V)[0], pt(c + g * w, 0, V)[2]], [pt(c + g * w, 0, prof)[0], pt(c + g * w, 0, prof)[2]], y, y); K.con(m, 3, () => m.quad(pt(c + g * w, b0 - 0.3, V), pt(c + g * w, b0 - 0.3, prof), pt(c + g * w, b1, prof), pt(c + g * w, b1, V), REV, g < 0 ? op(u) : u)); }
    m.con(MAT.enfoscado, () => {
      for (const g of [-1, 1]) caja(m, g < 0 ? -w - 0.02 : w - 0.2, g < 0 ? -w + 0.2 : w + 0.02, b0 - 0.3, v1 + 0.02, V - 0.2, V + 0.04, MO); // postes
      caja(m, -w - 0.02, w + 0.02, v1, v1 + 0.17, V - 0.1, V + 0.05, MO); caja(m, -w + 0.2, w - 0.2, b0 - 0.3, v0, V - 0.1, V + 0.03, MO); caja(m, -0.06, 0.06, v1 + 0.17, b2 - 0.04, V - 0.05, V + 0.04, MO);
      for (const [a, b, h, k] of [[-w + 0.2, -w + 0.26, v0, v1], [w - 0.26, w - 0.2, v0, v1], [-w + 0.2, w - 0.2, v0, v0 + 0.05], [-w + 0.2, w - 0.2, v1 - 0.06, v1], [-0.035, 0.035, v0, v1]]) caja(m, a, b, h, k, V - 0.16, V - 0.09, OSC);
      // Aleros: tablero inclinado, viguetas a los lados y tres correas que asoman al frente.
      for (const g of [-1, 1]) { const e = g * (w + X), q = (s: number, v: number, h = 0) => pt(c + s, teja_(Math.abs(s)) + h, v); m.quad(q(0, V + 0.55), q(e, V + 0.55), q(e, prof), q(0, prof), REV, op(UP)); m.quad(q(0, V + 0.55), q(e, V + 0.55), q(e, V + 0.55, 0.07), q(0, V + 0.55, 0.07), MO, n); m.quad(q(e, V + 0.55), q(e, prof), q(e, prof, 0.07), q(e, V + 0.55, 0.07), MO, g < 0 ? op(u) : u);
        for (let v = V + 0.42; v > prof + 0.2; v -= 0.5) { const a = g * w, h = -0.1; caja(m, Math.min(a, e * 0.96), Math.max(a, e * 0.96), (g < 0 ? q(e * 0.96, v)[1] - y : q(a, v)[1] - y) + h, (g < 0 ? q(e * 0.96, v)[1] : q(a, v)[1]) - y, v - 0.045, v + 0.045, MO, (g < 0 ? q(a, v)[1] - y : q(e * 0.96, v)[1] - y) + h, (g < 0 ? q(a, v)[1] : q(e * 0.96, v)[1]) - y); } }
      for (const s of [-w + 0.06, 0, w - 0.06]) caja(m, s - 0.06, s + 0.06, teja_(Math.abs(s)) - 0.15, teja_(Math.abs(s)) - 0.015, V, V + 0.46, MO);
    });
    m.con(MAT.vidrio, () => m.quad(pt(c - w + 0.2, v0, V - 0.15), pt(c + w - 0.2, v0, V - 0.15), pt(c + w - 0.2, v1, V - 0.15), pt(c - w + 0.2, v1, V - 0.15), '#2a2f34', n));
    // Teja con su remate de piezas al frente.
    m.con(MAT.teja, () => { for (const g of [-1, 1]) { const e = g * (w + X + 0.04), q = (s: number, v: number) => pt(c + s, teja_(Math.abs(s)) + 0.12, v); m.quad(q(0, V + FV + 0.55), q(e, V + FV + 0.55), q(e, prof - 0.2), q(0, prof - 0.2), te, UP); } });
    m.con(MAT.barro, () => { for (const g of [-1, 1]) for (let k = 0; k < 5; k++) { const a = (g * (w + X + 0.04) * k) / 5, b = (g * (w + X + 0.04) * (k + 1)) / 5, q = (s: number, h: number, v: number) => pt(c + s, teja_(Math.abs(s)) + h, v), t = tono('#8c493c', azar(k * 3 + g), 0.12), f = V + 0.6; m.quad(q(a, 0.05, f), q(b, 0.05, f), q(b, 0.2, f), q(a, 0.2, f), t, n); m.quad(q(a, 0.2, f), q(b, 0.2, f), q(b, 0.17, f - 0.22), q(a, 0.17, f - 0.22), t, UP); } });
  };
}
