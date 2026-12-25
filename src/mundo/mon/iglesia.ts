/** Iglesia de San Martín Obispo. Planta del Catastro; fachada con la foto del Catastro (2015) y las de dron de Wikimedia Commons (julio de 2025,
 *  CC BY-SA 4.0); alturas del láser del IGN (alero de la nave, 8,7 m; cumbrera, 11,5; torre, 16). El lado norte sigue lo ya comprobado en Street View.
 *  Ejes propios: s a lo largo de la fachada, de oeste a este, y t hacia el fondo. Las alturas `H…` son cotas del pueblo. */
import { Color } from 'three';
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { teja } from '../carpinteria';
import { kit } from '../kit';
import { ancho, corre, lados } from './cantera';
import { al, arco, cuadro, esfera, LABRADA, obra, type P2, Plano, SILLAR, SILLAREJO, TABLON, tono, torno, tubo, vano, voluta } from './obra';

const OCRE = '#917b5b', LABRA = '#958365', LABRA2 = '#89785a', GRIS = '#837b6a', CORNISA = '#8b7d63', TEJA = '#5c443b', TEJAS = ['#63483b', '#5b4037', '#6b5144', '#553c33', '#6e5548'];
const PUERTA = ['#3a2a24', '#433029', '#33251f'], HUECO = '#23211f', CINC = '#66797f', RECERCO = '#b3a584', NEGRO = '#1c1d1f', ROJO = '#a2473c';
const ORIGEN: P2 = [-32.8, 7.1];
export const F = (s: number, t: number): P2 => [ORIGEN[0] + 0.935 * s - 0.355 * t, ORIGEN[1] - 0.355 * s - 0.935 * t];
/** Cota del umbral de la puerta. */
export const UMBRAL = -1.36;

export function iglesia(m: Malla, d: Malla, suelo: (x: number, z: number) => number, segs: Segmento[]) {
  const O = obra(m, d), K = kit(m, d, segs), y = UMBRAL, HONDO = -6, HN = 8.75, HB = 8.42, S = (x: number, h: number, z: number): V3 => [F(x, z)[0], h, F(x, z)[1]];
  const choca = (r: P2[], salvo: number[] = []) => r.forEach((a, k) => { const b = r[(k + 1) % r.length]; if (!salvo.includes(k)) segs.push([a[0], a[1], b[0], b[1]]); });
  const muro = (r: P2[], h0: number, h1: number | ((k: number) => [number, number]), tipo: number, cota: number, salvo: number[] = [], c = OCRE) => lados(r, 0, cota).forEach((P, k) => { if (salvo.includes(k)) return; const [a, b] = typeof h1 === 'number' ? [h1, h1] : h1(k); P.con(m, tipo, () => m.quad(P.en(0, h0, 0), P.en(P.L, h0, 0), P.en(P.L, b, 0), P.en(0, a, 0), c, P.n)); });
  const COR: P2[] = [[0, 0], [0.07, 0.03], [0.07, 0.17], [0.13, 0.2], [0.13, 0.4], [0.2, 0.44], [0.3, 0.54], [0.34, 0.56], [0.34, 0.64], [0, 0.66]];
  const ZOC = (v: number, h: number): P2[] => [[v, -4], [v, h], [0, h + 0.3]];
  const faldon = (p: V3[], c = TEJA) => m.con(MAT.teja, () => { for (let k = 1; k + 1 < p.length; k++) m.tri(p[0], p[k], p[k + 1], c, [0, 1, 0]); });
  /** Lima o cumbrera: fila de tejas tomadas con mortero claro. */
  const lima = (a: V3, b: V3, r = 0.13) => d.con(MAT.barro, () => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(L / 0.42), p = (f: number, h: number): V3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + h, a[2] + (b[2] - a[2]) * f]; for (let k = 0; k < n; k++) teja(d, p(k / n, 0.03), p((k + 1.12) / n, 0.01), r, tono(['#8a6a58', '#7a5a4b', '#977a66'][k % 3], al(k * 3.3 + a[0]), 0.2), 5); });
  /** Remate abalaustrado de piedra, sobre su dado. */
  const pinaculo = (c: V3, k: number, M = m) => M.con(MAT.piedra, () => torno(M, c, ([[0.17, 0], [0.17, 0.14], [0.1, 0.17], [0.09, 0.24], [0.17, 0.34], [0.18, 0.42], [0.1, 0.52], [0.09, 0.57], [0.15, 0.66], [0.15, 0.73], [0.08, 0.82], [0.075, 0.87], [0.12, 0.95], [0.11, 1.02], [0.04, 1.1], [0.01, 1.14]] as P2[]).map(([r, h]) => [r * k, h * k]), 10, '#8b8474'));

  // ---------- nave: muros, zócalo y cornisa ----------
  const nave: P2[] = [F(0, 0), F(11.75, 0), F(11.82, 2.67), F(15.2, 2.57), F(14.5, 11), F(14, 21), F(13.6, 27.5), [-31.39, -25.17], [-34.33, -23.75], [-35.12, -25.59], [-34.43, -26.09], [-34.83, -26.95], [-44.97, -22.26], [-44.34, -20.53], [-43.44, -20.83], [-42.78, -18.86], [-45.17, -17.77], [-44.55, -16.22], [-43.56, -16.51], [-39.84, -8.23], F(-0.4, 10.7), F(-0.3, 8.6), F(-1.2, 8.5), F(-1.2, 6.9), F(-0.1, 6.8)];
  choca(nave, [0]); segs.push([...F(0, 0), ...F(4.12, 0.1)] as Segmento); muro(nave, HONDO, HN, SILLAREJO, -1.7, [0, 1]);
  corre(m, nave, COR, HN - 0.62, CORNISA, LABRADA, HONDO, [0, 1]); corre(m, nave, ZOC(0.13, 0.35), 0, GRIS, SILLAR, -1.6, [0, 1, ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]]);

  // ---------- alas de la fachada, a los lados del cuerpo de la portada ----------
  { const I = new Plano(F(0, 0), F(4.05, 0.05), y, -1.9), D = new Plano(F(11.8, 2.67), F(15.2, 2.57), y, -1.15), E = new Plano(F(15.2, 2.57), F(14.5, 11), y, -1);
    const top = HN - y, vi = cuadro(2.75, 3.4, 5.9, 7.1), vd = cuadro(0.7, 1.42, 5.85, 7.2);
    O.paño(I, SILLAREJO, cuadro(0, I.L, -4.5, top), [vi], OCRE, 0.35); O.paño(D, SILLAREJO, cuadro(0, D.L, -4.5, top), [vd], OCRE, 0.35, 0.004);
    const cor = (P: Plano, a: number, b: number) => P.con(m, LABRADA, () => P.imposta(m, [[a, 0], [b, 0]], COR, top - 0.62, CORNISA, false)); cor(I, -0.3, I.L); cor(D, 0, D.L + 0.3);
    I.con(m, SILLAR, () => { I.caja(m, -0.12, 1.35, -4.5, top - 0.6, 0, 0.12, OCRE, 0.01); }); const oeste = lados(nave, y, -1.9)[24]; oeste.con(m, SILLAR, () => oeste.caja(m, oeste.L - 1.1, oeste.L + 0.12, -4.5, top - 0.6, 0, 0.12, OCRE, 0.01));
    D.con(m, SILLAR, () => D.caja(m, D.L - 1.1, D.L + 0.12, -4.5, top - 0.6, 0, 0.12, OCRE, 0.01)); E.con(m, SILLAR, () => E.caja(m, -0.12, 1, -4.5, top - 0.6, 0, 0.12, OCRE, 0.01));
    const zoc = (P: Plano, a: number, b: number, v: number, h: number) => P.con(m, SILLAR, () => P.imposta(m, [[a, 0], [b, 0]], ZOC(v, h), 0, GRIS, false)); zoc(I, -0.2, I.L, 0.2, 1.55); zoc(D, 0, D.L + 0.2, 0.2, 1.6);
    for (const [P, v] of [[I, vi], [D, vd]] as [Plano, P2[]][]) { const [s0, h0] = v[0], [s1, h1] = v[2]; P.con(m, MAT.vidrio, () => P.fondo(m, v, -0.34, HUECO)); O.reja(P, s0 + 0.06, s1 - 0.06, h0, h1, -0.16, 0.14, [(h0 + h1) / 2]);
      P.con(m, LABRADA, () => { P.caja(m, s0 - 0.2, s1 + 0.2, h1, h1 + 0.24, 0, 0.03, LABRA, 0.01); P.caja(m, s0 - 0.16, s1 + 0.16, h0 - 0.2, h0, 0, 0.06, RECERCO, 0.01); }); }
    // Bajante de cinc en el rincón y proyector pequeño con su cable junto a la pilastra (dron, 2025).
    m.con(MAT.metal, () => { tubo(m, [D.en(0.12, top - 0.7, 0.4), D.en(0.12, top - 0.95, 0.12), D.en(0.12, 1.9, 0.12), D.en(0.12, 1.6, 0.3), D.en(0.12, 0.35, 0.3)], 0.05, CINC, 8); }); d.con(MAT.metal, () => { for (const h of [2.6, 4.6, 6.6, 8.4]) D.caja(d, 0.05, 0.19, h, h + 0.05, 0, 0.18, CINC); tubo(d, [D.en(2.25, 0.5, 0.02), D.en(2.25, 2.35, 0.02)], 0.012, NEGRO, 4); });
    d.con(MAT.plastico, () => D.caja(d, 2.13, 2.36, 2.35, 2.55, 0.02, 0.16, '#c9ccca', 0.01)); d.con(MAT.metal, () => { torno(d, D.en(2.0, 0.55, 0.36), [[0.13, 0], [0.16, 0.05], [0.16, 0.5], [0.17, 0.52], [0.13, 0.55], [0.01, 0.56]], 12, NEGRO); tubo(d, [D.en(2.0, 0.2, 0.36), D.en(2.0, 0.56, 0.36)], 0.03, NEGRO, 5); });
  }

  // ---------- cuerpo de la portada: gran arco con el retablo de piedra metido 1,25 m ----------
  { const a = F(4.12, -0.7), b = F(11.75, -0.7), P = new Plano(a, b, y, -1.55), L = P.L, c = L / 2, top = HB - y, R = 2.4, HA = 6.05, HO = 1.25;
    const planta = (s0: number, s1: number): P2[] => [F(4.12 + s0, -0.7), F(4.12 + s1, -0.7), F(4.12 + s1, 2.75), F(4.12 + s0, 2.75)], cuerpo = planta(0, L);
    O.paño(P, SILLAR, cuadro(0, L, -4.5, top), [vano(c, R * 2, -4.4, HA + R, 32)], OCRE, HO);
    const Q = lados(cuerpo, y, -1.4); for (const k of [1, 3]) Q[k].con(m, SILLAR, () => { const f = k === 1 ? [top, top + 1] : [top + 1, top]; m.quad(Q[k].en(0, -4.5, 0), Q[k].en(Q[k].L, -4.5, 0), Q[k].en(Q[k].L, f[1], 0), Q[k].en(0, f[0], 0), OCRE, Q[k].n); });
    corre(m, cuerpo, COR, y + top - 0.62, CORNISA, LABRADA, HONDO, [2]);
    for (const [s0, s1] of [[0, c - R], [c + R, L]]) corre(m, planta(s0, s1), ZOC(0.24, 1.72), y, GRIS, SILLAR, -1.55, [2]);
    segs.push([...a, ...F(4.12 + c - R, -0.7)], [...F(4.12 + c - R, -0.7), ...F(4.12 + c - R, 0.55)], [...F(4.12 + c - R, 0.55), ...F(4.12 + c + R, 0.55)], [...F(4.12 + c + R, 0.55), ...F(4.12 + c + R, -0.7)], [...F(4.12 + c + R, -0.7), ...b], [...a, ...F(4.12, 0.1)], [...b, ...F(11.75, 2.7)]);
    // Rosca con su bocel y la fila de dentículos; impostas que dan la vuelta hacia dentro.
    P.con(m, LABRADA, () => { P.moldura(m, arco(c, HA, R, Math.PI, 0, 36), [[-0.3, 0], [0.05, 0], [0.07, 0.03], [0.05, 0.07], [0.05, 0.14]], LABRA, { suave: true }); P.moldura(m, arco(c, HA, R + 0.26, Math.PI, 0, 36), [[0.04, -0.02], [0.13, 0], [0.13, 0.06], [0, 0.09]], LABRA, { suave: true }); });
    O.rosca(P, c, HA, R + 0.13, 0.13, 0.1, 28, [LABRA, LABRA2], { junta: 0.13 });
    P.con(m, LABRADA, () => { for (const g of [-1, 1]) { const u = (p: number, q: number, h0: number, h1: number, v: number) => P.caja(m, Math.min(c + g * p, c + g * q), Math.max(c + g * p, c + g * q), h0, h1, -HO, v, LABRA2, 0.012); u(R - 0.06, R + 0.42, 5.68, 5.78, 0.07); u(R - 0.12, R + 0.48, 5.78, 5.92, 0.13); u(R - 0.18, R + 0.54, 5.92, HA, 0.19); } });

    // Fondo del nicho con la puerta y la hornacina abiertas de verdad.
    const N = new Plano(F(4.12, 0.55), F(11.75, 0.55), y, y), D = O, puerta = vano(c, 2, -0.3, 3.4, 26), hornacina = vano(c, 1.33, 5.05, 6.7, 20);
    D.paño(N, SILLAR, cuadro(c - R - 0.05, c + R + 0.05, -0.6, HA + R + 0.1), [puerta, hornacina], LABRA, [0.32, 0.55]);
    N.con(m, LABRADA, () => {
      for (const g of [-1, 1]) { const u = (p: number, q: number, h0: number, h1: number, v0: number, v1: number, col = LABRA, bi = 0.012, M = m) => N.caja(M, Math.min(c + g * p, c + g * q), Math.max(c + g * p, c + g * q), h0, h1, v0, v1, col, bi);
        // Pilastra sobre pedestal, con los colgantes tallados arriba y el capitel.
        u(1.62, 2.38, -0.5, 0.16, 0, 0.38, LABRA2); u(1.66, 2.34, 0.16, 0.82, 0, 0.32); u(1.62, 2.38, 0.82, 0.92, 0, 0.38); u(1.7, 2.3, 0.92, 1.06, 0, 0.28); u(1.74, 2.26, 1.06, 3.78, 0, 0.18); for (const [p, q] of [[1.74, 1.84], [2.16, 2.26]]) u(p, q, 1.06, 3.78, 0.18, 0.225, LABRA, 0.008); u(1.84, 2.16, 1.06, 1.16, 0.18, 0.225); u(1.84, 2.16, 3.68, 3.78, 0.18, 0.225);
        u(1.7, 2.3, 3.78, 3.86, 0, 0.26); u(1.72, 2.28, 3.86, 3.98, 0, 0.23); u(1.66, 2.34, 3.98, 4.1, 0, 0.31);
        for (let k = 0; k < 6; k++) { const o = N.en(c + g * 2, 3.55 - k * 0.16, 0.19); if (k % 2) N.caja(d, c + g * 2 - 0.055, c + g * 2 + 0.055, 3.5 - k * 0.16, 3.6 - k * 0.16, 0.18, 0.23, LABRA2, 0.02); else esfera(d, o, 0.06 - k * 0.004, LABRA2, 8); }
        // Jambas de la puerta con su basa y su imposta.
        u(1, 1.58, -0.5, 0.2, 0, 0.24, LABRA2); u(1, 1.16, 0.2, 2.3, 0, 0.1); u(1.16, 1.36, 0.2, 2.3, 0, 0.17); u(1.36, 1.54, 0.2, 2.3, 0, 0.1); u(0.96, 1.6, 2.3, 2.34, 0, 0.18); u(0.94, 1.64, 2.34, 2.42, 0, 0.25);
        // Rosetón tallado en la enjuta.
        const q = c + g * 1.36; for (const [r, v] of [[0.23, 0.05], [0.14, 0.06]]) N.moldura(r > 0.2 ? m : d, arco(q, 3.86, r, Math.PI * 2, 0.32, 16), [[0, -0.05], [v, -0.03], [v, 0.01], [0, 0.03]], LABRA2, { cerrado: true, suave: true }); esfera(d, N.en(q, 3.86, 0.01), 0.06, LABRA2, 8);
        // Cuerpo alto: pilastrillas de la hornacina, aletón con su voluta y pináculo.
        u(0.72, 1.12, 5.05, 5.2, 0, 0.24); u(0.75, 1.09, 5.2, 6.82, 0, 0.15); for (const [p, r] of [[0.75, 0.82], [1.02, 1.09]]) u(p, r, 5.2, 6.82, 0.15, 0.185, LABRA, 0.006, d); u(0.71, 1.13, 6.82, 6.9, 0, 0.21); u(0.74, 1.1, 6.9, 7, 0, 0.18); u(0.7, 1.14, 7, 7.08, 0, 0.24);
        u(1.75, 2.15, 4.98, 5.1, 0, 0.3); pinaculo(N.en(c + g * 1.95, 5.1, 0.15), 0.92, m);
        const cur: P2[] = Array.from({ length: 9 }, (_, k): P2 => { const f = k / 8, w = 1.12 + 0.62 * f * f, h = 6.25 - 0.95 * Math.sin((f * Math.PI) / 2); return [c + g * w, h]; }); N.fondo(m, [...cur, [c + g * 1.12, 5.3]], 0.08, LABRA); N.moldura(m, g > 0 ? cur : [...cur].reverse(), [[0, -0.07], [0.14, -0.05], [0.14, 0.03], [0, 0.05]], LABRA2, { suave: true, tapas: true });
        for (const [s, r] of [[1.62, 0.15], [1.24, 0.1]]) N.moldura(d, voluta(c + g * s, 5.12 + r, 0.02, r, g > 0 ? 0 : Math.PI, 1.6 * g, 20), [[0.06, -0.025], [0.15, -0.015], [0.15, 0.015], [0.06, 0.025]], LABRA2, { suave: true });
      }
      // Arquivoltas, clave, entablamento quebrado sobre las pilastras y placa blanca sin texto legible.
      N.moldura(m, arco(c, 2.42, 1, Math.PI, 0, 36), [[-0.32, 0], [0.05, 0], [0.09, 0.03], [0.09, 0.11], [0.05, 0.15], [0.05, 0.2], [0.13, 0.24], [0.16, 0.3], [0.13, 0.36], [0.07, 0.39], [0.07, 0.44], [0.19, 0.5], [0.19, 0.56], [0, 0.58]], LABRA, { suave: true });
      N.caja(m, c - 0.13, c + 0.13, 3.36, 3.98, 0, 0.27, LABRA2, 0.03); N.caja(m, c - 0.17, c + 0.17, 3.98, 4.08, 0, 0.33, LABRA2, 0.02);
      N.imposta(m, [[c - 2.37, 0], [c - 2.37, 0.2], [c - 1.63, 0.2], [c - 1.63, 0.06], [c + 1.63, 0.06], [c + 1.63, 0.2], [c + 2.37, 0.2], [c + 2.37, 0]], [[0, 0], [0.04, 0.02], [0.04, 0.14], [0.09, 0.18], [0.09, 0.26], [0.02, 0.3], [0.02, 0.58], [0.08, 0.62], [0.16, 0.7], [0.24, 0.76], [0.24, 0.88], [0, 0.9]], 4.1, LABRA2);
      N.moldura(m, [[c - 0.665, 5.05], ...arco(c, 6.035, 0.665, Math.PI, 0, 22), [c + 0.665, 5.05]], [[-0.1, 0], [0.05, 0], [0.09, 0.03], [0.09, 0.06], [0, 0.08]], LABRA2, { suave: true });
      N.caja(m, c - 1.18, c + 1.18, 7.08, 7.3, 0, 0.16, LABRA); N.imposta(m, [[c - 1.18, 0], [c - 1.18, 0.14], [c + 1.18, 0.14], [c + 1.18, 0]], [[0, 0], [0.05, 0.03], [0.12, 0.1], [0.16, 0.12], [0.16, 0.2]], 7.3, LABRA2);
      const fr: P2[] = arco(c, 6.62, 1.52, Math.PI * 0.79, Math.PI * 0.21, 14); N.fondo(m, [...fr], 0.07, LABRA); N.moldura(m, fr, [[0, -0.12], [0.18, -0.1], [0.24, -0.02], [0.24, 0.05], [0, 0.07]], LABRA2, { suave: true });
    });
    N.con(m, MAT.enfoscado, () => N.caja(m, c - 0.235, c + 0.235, 4.09, 4.67, 0.28, 0.37, '#dbd8cf', 0.008));
    // Hornacina: reja al fondo, imagen de piedra y copa, tal como se ven desde el dron; la imagen, solo en silueta.
    N.con(m, MAT.liso, () => N.fondo(m, hornacina, -0.54, HUECO)); O.reja(N, c - 0.62, c + 0.62, 5.05, 6.66, -0.48, 0.17, [5.6, 6.15]);
    d.con(MAT.piedra, () => { torno(d, N.en(c - 0.12, 5.05, -0.2), [[0.17, 0], [0.17, 0.1], [0.13, 0.12], [0.16, 0.3], [0.13, 0.62], [0.17, 0.82], [0.14, 0.93], [0.05, 0.98]], 12, '#a99c84'); esfera(d, N.en(c - 0.12, 6.13, -0.2), 0.09, '#a99c84', 10); torno(d, N.en(c + 0.02, 5.05, 0.02), [[0.11, 0], [0.09, 0.05], [0.05, 0.09], [0.06, 0.14], [0.19, 0.24], [0.22, 0.32], [0.2, 0.32], [0.02, 0.26]], 14, LABRA2); });
    // Puerta de dos hojas de tablas, con peinazo a media altura y clavos.
    const cab = (s: number) => 2.42 + Math.sqrt(Math.max(0, 1 - (s - c) ** 2));
    for (const g of [-1, 1]) { const s0 = Math.min(c, c + g), s1 = s0 + 1; O.hojaTablas(N, s0 + 0.01, s1 - 0.01, 0.04, cab, -0.24, 5, PUERTA); N.con(m, TABLON, () => { for (const h of [0.06, 1.72]) N.caja(m, s0 + 0.03, s1 - 0.03, h, h + 0.15, -0.24, -0.205, PUERTA[2], 0.01); }); for (const h of [0.5, 0.95, 1.4, 2.1]) for (let k = 0; k < 5; k++) O.clavo(N, s0 + 0.1 + k * 0.2, h, -0.235, 0.7, '#1b1614'); }
    N.con(m, LABRADA, () => N.caja(m, c - 1.05, c + 1.05, -0.5, 0.04, -0.32, 0.2, GRIS, 0.015));
    m.con(MAT.losa, () => m.quad(N.en(c - R, 0.012, 0), N.en(c + R, 0.012, 0), N.en(c + R, 0.012, HO), N.en(c - R, 0.012, HO), '#8d8779', [0, 1, 0]));
    // Canalón y bajante de cinc del alero.
    m.con(MAT.metal, () => { P.caja(m, -0.42, L + 0.42, top + 0.02, top + 0.13, 0.42, 0.54, CINC, 0.02); });
  }

  // ---------- cubierta: un solo faldón al sur, otro grande al este que baja hasta el crucero ----------
  const CUM: V3 = S(6.86, 11.5, 8.2), CUN: V3 = S(4.7, 11.4, 25.6), al1 = HN + 0.1;
  const LO = S(-0.55, al1, -0.5), P1 = S(3.68, al1, -0.5), P2_ = S(3.68, HB + 0.08, -1.25), P3 = S(12.2, HB + 0.08, -1.25), P4 = S(12.2, al1 + 0.25, 2.12), RE = S(15.75, al1, 2.05), E1 = S(15.25, al1 - 0.1, 9.65), E2 = S(15.05, al1 - 0.15, 10.95), T1 = S(21.4, 6.5, 10.95), T2 = S(21.15, 6.4, 21.5), T3 = S(14.4, al1 - 0.35, 21.5), N1 = S(14.1, al1 - 0.2, 28), N2 = S(10.95, al1, 32.4), N3 = S(-1.75, al1, 32.45), W1 = S(-1.95, al1, 16.6), W2 = S(-0.95, al1, 10.4);
  faldon([CUM, LO, P1, P2_, P3, P4, RE]); faldon([CUM, RE, E1, E2, T1, T2, CUN]); faldon([CUN, T2, T3, N1, N2]); faldon([CUN, N2, N3]); faldon([CUN, N3, W1, CUM]); faldon([CUM, W1, W2, LO]);
  for (const [a, b] of [[CUM, CUN], [CUM, LO], [CUM, RE], [CUN, N2], [CUN, N3]] as [V3, V3][]) lima(a, b);
  { const f = (a: V3, b: V3, v = 0.05) => { const P = new Plano([a[0], a[2]], [b[0], b[2]], 0); m.con(MAT.barro, () => m.quad([a[0], a[1] - 0.12, a[2]], [b[0], b[1] - 0.12, b[2]], b, a, '#6b4a3e', P.n)); O.tejas(P, 0.05, P.L - 0.05, (s) => a[1] + ((b[1] - a[1]) * s) / P.L - 0.03, v, 0.33, TEJAS, 0.1); };
    f(LO, P1); f(P2_, P3); f(P4, RE); f(RE, E1); f(T1, T2); f(N2, N3); f(N3, W1); f(E2, T1); }
  // Remates sobre el alero de la portada: dos pináculos y la cruz, tomados con mortero rojo.
  for (const g of [-1, 0, 1]) { const s = 7.93 + g * 2.72, h = HB + 0.08 + 0.33 * 0.75, c = S(s, h, -0.55), P = new Plano(F(s - 1, -0.55), F(s + 1, -0.55), h); P.con(m, MAT.enfoscado, () => P.caja(m, 0.72, 1.28, -0.35, 0.12, -0.28, 0.28, ROJO, 0.03)); P.con(m, LABRADA, () => { P.caja(m, 0.8, 1.2, 0.1, 0.28, -0.2, 0.2, '#8b8474', 0.015); P.caja(m, 0.8, 1.2, 0.1, 0.28, -0.2, -0.19, '#8b8474'); });
    if (g) pinaculo([c[0], c[1] + 0.28, c[2]], 1); else for (const Q of [P, new Plano(F(s + 1, -0.55), F(s - 1, -0.55), h)]) Q.con(m, LABRADA, () => { Q.caja(m, 0.88, 1.12, 0.28, 1.4, 0, 0.1, '#8b8474', 0.025); Q.caja(m, 0.62, 1.38, 0.85, 1.09, 0, 0.1, '#8b8474', 0.025); }); }
  // Contrafuertes del este, con su tejadillo propio.
  for (const [s0, s1, t0, t1, h] of [[14.3, 15.75, 9.65, 11.05, 8.3], [14, 15.1, 20.9, 22.1, 8.1]]) { const r = [F(s0, t0), F(s1, t0), F(s1, t1), F(s0, t1)]; muro(r, HONDO, h, SILLAR, -0.9, [3]); choca(r, [3]); corre(m, r, COR.slice(0, 7), h - 0.5, CORNISA, LABRADA, HONDO, [3]); corre(m, r, ZOC(0.12, 0.3), 0, GRIS, SILLAR, -0.9, [3]); const e = [F(s0 - 0.6, t0 - 0.35), F(s1 + 0.4, t0 - 0.35), F(s1 + 0.4, t1 + 0.35), F(s0 - 0.6, t1 + 0.35)], hh = [h + 0.62, h + 0.16, h + 0.16, h + 0.62]; m.con(MAT.teja, () => { const v = e.map((p, k): V3 => [p[0], hh[k], p[1]]); m.quad(v[0], v[1], v[2], v[3], '#86645a', [0, 1, 0]); }); const P = new Plano(e[1], e[2], 0); O.tejas(P, 0, P.L, h + 0.1, 0.05, 0.25, ['#9a7a6c', '#86645a', '#a58a7a'], 0.1, 0.9); }
  // Tapas de los resaltes del oeste, que asoman bajo el alero.
  for (const r of [[F(-1.3, 6.8), F(-1.3, 8.6), F(0, 8.6), F(0, 6.8)], [[-42.6, -18.7], [-45.4, -17.65], [-44.7, -16], [-42, -17]]] as P2[][]) K.inclinado(ancho(r, 0.18), [HN + 0.02, HN + 0.02, HN + 0.3, HN + 0.3], TEJA);

  // ---------- crucero del este ----------
  { const r: P2[] = [F(14.3, 11.3), F(20.8, 11.4), F(20.6, 21), F(14, 21)], HE = 6.28, HI = 8.55; choca(r); const Q = lados(r, 0, -0.85);
    for (const k of [0, 2]) Q[k].con(m, SILLAREJO, () => { const [a, b] = k ? [HE, HI - 0.1] : [HI, HE]; m.quad(Q[k].en(0, HONDO, 0), Q[k].en(Q[k].L, HONDO, 0), Q[k].en(Q[k].L, b, 0), Q[k].en(0, a, 0), OCRE, Q[k].n); });
    Q[1].con(m, SILLAREJO, () => Q[1].rect(m, 0, Q[1].L, HONDO, HE, 0, OCRE)); corre(m, r, COR.map(([v, h]): P2 => [v * 0.8, h * 0.7]), HE - 0.44, CORNISA, LABRADA, HONDO, [0, 2, 3]); corre(m, r, ZOC(0.12, 0.05), 0, GRIS, SILLAR, -0.85, [3]);
    // Musgo del zócalo del muro este: banda verde casi negra al pie, de borde irregular, que se aclara hacia arriba (Street View, marzo de 2025).
    Q[1].con(m, SILLAR, () => { const P = Q[1], H = [-1.6, -0.7, -0.5, -0.35, -0.2, -0.07, 0.05, 0.2, 0.34], n = Math.round(P.L / 0.2), g = (i: number, q: number) => al(Math.floor(i / q) * 3.1 + q) * (1 - (i / q) % 1) + al((Math.floor(i / q) + 1) * 3.1 + q) * ((i / q) % 1);
      const c = (i: number, j: number) => new Color(GRIS).lerp(new Color(al(i * 1.7 + j * 5.3) > 0.45 ? '#23270f' : '#34361a'), j > 7 ? 0 : Math.max(0, Math.min(0.96, 1.3 - j * 0.15 + 0.7 * (g(i, 7) - 0.5) + 0.45 * (al(i * 2.3 + j) - 0.5))));
      for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const e = (a: number, b: number) => P.en((P.L * a) / n, H[b], 0.128 - Math.max(0, H[b] - 0.05) * 0.4), k = [c(i, j), c(i + 1, j), c(i + 1, j + 1), c(i, j + 1)]; m.triC(e(i, j), e(i + 1, j), e(i + 1, j + 1), [k[0], k[1], k[2]], P.n); m.triC(e(i, j), e(i + 1, j + 1), e(i, j + 1), [k[0], k[2], k[3]], P.n); } });
    // Resto de revoco gris en lo alto del paño sur y verdugada que sigue el faldón.
    Q[0].con(m, 3, () => Q[0].fondo(m, [[1.5, 6], [2.6, 5.7], [3.6, 5.95], [4.6, 5.9], [5.4, 6.2], [5.6, 6.55], [1.5, 7.95]], 0.012, '#8f8a7c')); Q[0].con(m, LABRADA, () => Q[0].moldura(m, [[1.4, HI - 0.62], [Q[0].L, HE - 0.14]], [[0, -0.06], [0.12, -0.04], [0.14, 0.06], [0, 0.1]], CORNISA));
    for (const [P, s] of [[Q[0], Q[0].L - 0.8], [Q[1], 0], [Q[1], Q[1].L - 0.8]] as [Plano, number][]) P.con(m, SILLAR, () => P.caja(m, s, s + 0.8, HONDO, HE - 0.3, 0, 0.05, OCRE, 0.008));
  }

  // ---------- torre ----------
  { const T: P2[] = [F(-4.85, 10.62), F(-0.4, 10.6), F(-1.2, 16.58), F(-4.85, 16.58)], TA = 15.75, Q = lados(T, 0, -2.2), HI = 10.4; choca(T);
    const huecos: P2[][][] = Q.map((P, k) => k === 0 ? [vano(2.35, 1.16, 12, 14.95, 18)] : k === 1 ? [vano(2.3, 0.5, 12.7, 14.55, 12), vano(3.75, 0.5, 12.7, 14.55, 12)] : [vano(P.L / 2, 1.16, 12, 14.95, 18)]);
    Q.forEach((P, k) => { O.paño(P, SILLAR, cuadro(0, P.L, HONDO, TA), huecos[k], OCRE, 0.75); for (const v of huecos[k]) { P.con(m, MAT.liso, () => P.fondo(m, v, -1.3, '#191715')); P.con(m, MAT.liso, () => P.derrame(m, v, -0.75, -1.3, '#2a2622')); const w = v[1][0] - v[0][0], c = (v[0][0] + v[1][0]) / 2, h1 = Math.max(...v.map((p) => p[1])); O.rosca(P, c, h1 - w / 2, w / 2, w > 1 ? 0.42 : 0.24, 0.02, w > 1 ? 9 : 7, [LABRA, OCRE, LABRA2], { junta: 0.014 }); P.con(m, LABRADA, () => P.caja(m, c - w / 2 - 0.1, c + w / 2 + 0.1, v[0][1] - 0.16, v[0][1], -0.4, 0.09, LABRA2, 0.01));
        if (k !== 1) { // Campana de bronce con el yugo de madera y sus herrajes.
          const o = P.en(c, 12.25, -0.35), b = 1.0; m.con(MAT.metal, () => torno(m, o, ([[0.4, 0], [0.42, 0.03], [0.38, 0.1], [0.31, 0.3], [0.28, 0.55], [0.26, 0.74], [0.18, 0.86], [0.03, 0.9]] as P2[]).map(([r, h]) => [r * b, h * b]), 18, '#5d675f')); P.con(m, TABLON, () => { P.caja(m, c - 0.24, c + 0.24, 13.2, 13.75, -0.5, -0.2, '#33241c', 0.03); P.caja(m, c - 0.58, c + 0.58, 13.3, 13.44, -0.42, -0.28, '#33241c', 0.02); }); m.con(MAT.metal, () => { for (const s of [-0.12, 0.12]) P.caja(m, c + s - 0.02, c + s + 0.02, 12.95, 13.8, -0.2, -0.18, NEGRO); esfera(d, P.en(c, 12.2, -0.35), 0.07, NEGRO, 8); }); } } });
    corre(m, T, [[0, 0], [0.05, 0.02], [0.12, 0.1], [0.14, 0.14], [0.14, 0.24], [0, 0.32]], HI, GRIS, LABRADA, HONDO); corre(m, T, COR.map(([v, h]): P2 => [v * 0.9, h * 0.8]), TA - 0.5, CORNISA, LABRADA, HONDO); corre(m, T, ZOC(0.14, -0.9), 0, GRIS, SILLAR, -2.2);
    { const e = ancho(T, 0.42), c: V3 = [(T[0][0] + T[2][0]) / 2, 17.2, (T[0][1] + T[2][1]) / 2], v = e.map((p): V3 => [p[0], TA + 0.08, p[1]]); v.forEach((p, k) => { faldon([c, p, v[(k + 1) % 4]]); lima(c, p, 0.12); }); lados(e, 0).forEach((P) => { m.con(MAT.barro, () => P.rect(m, 0, P.L, TA - 0.04, TA + 0.08, 0, '#6b4a3e')); O.tejas(P, 0.05, P.L - 0.05, TA + 0.05, 0.05, 0.4, TEJAS, 0.1); });
      for (const p of ancho(T, 0.05)) { m.con(MAT.enfoscado, () => torno(m, [p[0], TA + 0.05, p[1]], [[0.3, 0], [0.28, 0.2], [0.18, 0.26]], 8, ROJO)); m.con(MAT.piedra, () => { torno(m, [p[0], TA + 0.28, p[1]], [[0.19, 0], [0.19, 0.16], [0.1, 0.2], [0.09, 0.32], [0.15, 0.36]], 10, '#8b8474'); esfera(m, [p[0], TA + 0.84, p[1]], 0.22, '#8b8474', 12); }); }
      // Armazón de forja con la cruz.
      m.con(MAT.metal, () => { const f = (a: number, b: number, h: number): V3 => [c[0] + a, h, c[2] + b]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tubo(m, [f(a * 0.42, b * 0.42, 16.7), f(a * 0.4, b * 0.4, 18.3), f(a * 0.25, b * 0.25, 18.75), f(0, 0, 18.95)], 0.024, NEGRO, 5); for (const h of [17.6, 18.3]) for (const [a, b, e2, g] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) tubo(m, [f(a * 0.41, b * 0.41, h), f(e2 * 0.41, g * 0.41, h)], 0.016, NEGRO, 4); }); O.cruz([c[0], 18.93, c[2]], [0.935, 0, -0.355], 1, 0.6, false, 0.02); }
    { const P = Q[0]; P.con(m, LABRADA, () => { P.caja(m, 2.05, 2.95, 4.7, 4.86, 0, 0.05, RECERCO, 0.01); P.caja(m, 2.05, 2.95, 6.3, 6.5, 0, 0.03, RECERCO, 0.01); for (const s of [2.05, 2.8]) P.caja(m, s, s + 0.15, 4.86, 6.3, 0, 0.03, RECERCO, 0.01); }); P.con(m, MAT.vidrio, () => P.rect(m, 2.2, 2.8, 4.86, 6.3, 0.012, HUECO)); O.reja(P, 2.22, 2.78, 4.86, 6.3, 0.03, 0.14); }
  }

  // ---------- cuerpo bajo del noreste ----------
  { const G: P2[] = [[-22.6, -19.1], [-25.2, -25.2], [-30.4, -23.2], F(13.9, 21)], ya = suelo(-22, -23.5), HA2 = ya + 3.6; choca(G); muro(G, HONDO, HA2, SILLAREJO, ya); corre(m, G, COR.map(([v, h]): P2 => [v * 0.7, h * 0.6]), HA2 - 0.38, CORNISA, LABRADA, HONDO); corre(m, G, ZOC(0.1, 0.55), ya, GRIS, SILLAR, ya, [3]);
    K.aPunta(G, HA2 + 0.05, [(G[0][0] + G[1][0] + G[2][0] + G[3][0]) / 4, ya + 5.2, (G[0][1] + G[1][1] + G[2][1] + G[3][1]) / 4], TEJA, 0.4); lados(G, 0).forEach((P, k) => { if (k !== 3) O.tejas(P, -0.3, P.L + 0.3, HA2 + 0.04, 0.42, 0.25, TEJAS, 0.1); });
    const Q = lados(G, ya, ya), ven = (P: Plano, s0: number, s1: number, h0: number, h1: number, reja: boolean) => { P.con(m, LABRADA, () => { P.caja(m, s0 - 0.18, s1 + 0.18, h1, h1 + 0.2, 0, 0.04, RECERCO, 0.01); P.caja(m, s0 - 0.18, s1 + 0.18, h0 - 0.16, h0, 0, 0.08, RECERCO, 0.01); for (const s of [s0 - 0.18, s1]) P.caja(m, s, s + 0.18, h0, h1, 0, 0.04, RECERCO, 0.01); }); P.con(m, MAT.vidrio, () => P.rect(m, s0, s1, h0, h1, 0.012, HUECO)); if (reja) O.reja(P, s0 + 0.03, s1 - 0.03, h0, h1, 0.05, 0.13); };
    const este = new Plano(G[0][1] > G[1][1] ? G[0] : G[1], G[0][1] > G[1][1] ? G[1] : G[0], ya, ya), norte = new Plano(G[1], G[2], ya, ya); void Q; ven(este, 2.63, 3.07, 1.68, 2.42, false); ven(norte, 2.08, 3.52, 1.78, 2.84, true); m.con(MAT.metal, () => tubo(m, [este.en(5.95, 0.1, 0.1), este.en(5.95, 3.4, 0.1)], 0.045, '#9a9da0', 7));
    // Contrafuertes y cabecera del norte, con las medidas de Street View que ya tenía el modelo.
    const yn = suelo(-34, -28.6), h = 8.15 - yn, c1 = new Plano([-31.39, -25.17], [-34.33, -23.75], yn, yn), re = new Plano([-34.33, -23.75], [-35.12, -25.59], yn, yn), N = new Plano([-34.83, -26.95], [-44.97, -22.26], yn, yn);
    const pil = (P: Plano, a: number, b: number, v: number) => P.con(m, SILLAR, () => P.caja(m, a, b, -2, h, 0, v, OCRE, 0.01)), zo = (P: Plano, a: number, b: number, hz: number, v: number) => P.con(m, SILLAR, () => P.imposta(m, [[a, 0], [a, 0.001], [b, 0.001], [b, 0]], [[v, -2], [v, hz], [0, hz + 0.25]], 0, GRIS, false));
    pil(c1, 0, 0.6, 0.1); pil(c1, c1.L - 0.6, c1.L, 0.1); zo(c1, 0, c1.L, 1.65, 0.24); zo(re, 0, re.L, 1.5, 0.12); ven(re, 0.5, 1, 3.95, 5.35, true); pil(N, 0, 0.95, 0.3); pil(N, N.L - 1.05, N.L, 0.3); zo(N, 0, N.L, 1.65, 0.36);
    for (const [s0, s1, h0, h1, v] of [[N.L - 2.35, N.L - 1.45, 2.1, 2.75, 0.22], [N.L - 2.4, N.L - 1.5, 0.95, 1.6, 0.42]]) N.con(m, MAT.plastico, () => N.caja(m, s0, s1, h0, h1, 0, v, '#c0c3c2', 0.012)); N.con(d, MAT.plastico, () => { for (let k = 0; k < 3; k++) N.rect(d, N.L - 2.25 + k * 0.27, N.L - 2.05 + k * 0.27, 2.48, 2.64, 0.225, '#6d7377'); }); m.con(MAT.metal, () => { for (const s of [2.2, 1.95, 1.7]) tubo(m, [N.en(N.L - s, 2.75, 0.04), N.en(N.L - s, h - 1, 0.04)], 0.022, '#8d9194', 6); });
  }
}
