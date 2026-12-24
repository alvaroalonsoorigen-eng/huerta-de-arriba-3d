/** Ermitas de Santa María (románica, en lo alto) y de San Vitores (junto a la carretera). Plantas del Catastro; medidas de las fotos de fachada del
 *  Catastro (2015) y, en Santa María, de las de dron de Wikimedia Commons (julio de 2025, CC BY-SA 4.0). Alturas contrastadas con el láser del IGN. */
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { teja } from '../carpinteria';
import { ancho, corre, lados } from './cantera';
import { al, arco, cuadro, LABRADA, obra, type P2, Plano, SILLAR_LISO, tono, torno, tubo, vano } from './obra';

type Suelo = (x: number, z: number) => number;
const HUECO = '#211f1d';
/** Banco de lamas con patas de tubo curvado. `c` y `u` dan el centro y la dirección; el respaldo queda hacia -n. */
function banco(m: Malla, d: Malla, P: Plano, s: number, w: number, v: number, y: number, c: string, pata: string) {
  const tabla = (h: number, z: number, b: number, inc: number) => m.con(MAT.madera, () => { const q = (a: number, k: number): V3 => P.en(s + a, y + h + inc * k, z + b * k); const g = (e: number) => m.quad(q(-w / 2, -0.5), q(w / 2, -0.5), q(w / 2, 0.5), q(-w / 2, 0.5), c, [P.n[0] * e * (inc ? 1 : 0), inc ? 0.3 * e : e, P.n[2] * e * (inc ? 1 : 0)]); g(1); g(-1); });
  for (let k = 0; k < 4; k++) tabla(0.42 + 0.005 * k, v + 0.08 + k * 0.105, 0.09, 0); for (let k = 0; k < 3; k++) tabla(0.55 + k * 0.125, v - 0.04 - k * 0.035, -0.02, 0.1);
  m.con(MAT.metal, () => { for (const g of [-1, 1]) { const x = s + g * (w / 2 - 0.12), q = (h: number, z: number) => P.en(x, y + h, v + z); tubo(m, [q(0, 0.48), q(0.4, 0.44), q(0.62, 0.36), q(0.64, 0.1), q(0.6, -0.06)], 0.02, pata, 6); tubo(m, [q(0, -0.12), q(0.4, 0.02), q(0.86, -0.14)], 0.02, pata, 6); tubo(d, [q(0.39, 0), q(0.39, 0.45)], 0.016, pata, 5); } });
}

export function santaMaria(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[]) {
  const O = obra(m, d), A: P2 = [-122, -296.6], B: P2 = [-97, -303.9], C: P2 = [-99.5, -312.2], D: P2 = [-124.6, -305.5], R: P2[] = [A, B, C, D], c = 9.9;
  const Z = new Plano(A, B, 0), y = suelo(Z.en(c, 0, 1)[0], Z.en(c, 0, 1)[2]) + 0.03, P = new Plano(A, B, y, y - 0.1), L = P.L, AL = 4.35, CU = 6.35, LE = 8.15, RE = -0.13;
  const PI = '#978a7a', LAB = '#a19480', LAB2 = '#938671', OSC = '#80776a', TEJA = '#8f5344', TEJAS = ['#9c4f3e', '#a85a47', '#8a4a3c', '#7d6d60', '#8c8a72', '#a9705a', '#93493a', '#6d655c', '#b06350'];
  const at = (s: number, v: number) => { const p = P.en(s, 0, v); return suelo(p[0], p[2]) - y; };
  R.forEach((a, k) => { const b = R[(k + 1) % 4]; if (k) segs.push([a[0], a[1], b[0], b[1]]); }); { const p = (s: number, v: number): P2 => { const e = P.en(s, 0, v); return [e[0], e[2]]; }; segs.push([...A, ...p(c - 1.45, 0)], [...p(c - 1.45, 0), ...p(c - 0.7, -0.85)], [...p(c - 0.7, -0.85), ...p(c + 0.7, -0.85)], [...p(c + 0.7, -0.85), ...p(c + 1.45, 0)], [...p(c + 1.45, 0), ...B]); }
  // ---------- muros: el tramo de la izquierda queda unos centímetros atrás del de la portada ----------
  const v1 = cuadro(5.33, 5.87, 2.75, 3.68), v2 = cuadro(14.7, 15.2, 2.55, 3.5), v3 = cuadro(23.62, 23.92, 1.85, 3.1), RR = 1.45, HA = 1.5;
  P.con(m, SILLAR_LISO, () => { P.pano(m, cuadro(0, LE, -3, AL), [v1], RE, PI, 0.4); P.pano(m, cuadro(LE, L, -3, AL), [vano(c, RR * 2, -2.9, HA + RR, 26), v2, v3], 0, PI, [0.22, 0.4, 0.5]); m.quad(P.en(LE, -3, RE), P.en(LE, -3, 0), P.en(LE, AL, 0), P.en(LE, AL, RE), PI, P.dir(-1, 0, 0)); });
  lados(R, y, y - 0.3).forEach((Q, k) => { if (k) Q.con(m, SILLAR_LISO, () => Q.rect(m, 0, Q.L, -3, AL, 0, PI)); });
  for (const [v, z] of [[v1, RE], [v2, 0], [v3, 0]] as [P2[], number][]) { const [a, h0] = v[0], [b, h1] = v[2]; P.con(m, MAT.vidrio, () => P.fondo(m, v, z - 0.38, HUECO)); O.reja(P, a + 0.05, b - 0.05, h0, h1, z - 0.2, 0.11, [h0 + (h1 - h0) / 3, h0 + ((h1 - h0) * 2) / 3], '#2b2826', 0.008); P.con(m, LABRADA, () => { for (const [e, f, g, h] of [[a - 0.24, b + 0.24, h1, h1 + 0.2], [a - 0.2, b + 0.2, h0 - 0.18, h0], [a - 0.2, a, h0, h1], [b, b + 0.2, h0, h1]]) P.caja(m, e, f, g, h, z, z + 0.018, LAB, 0.006); }); }
  { const Q = lados(R, y, y)[3], s = 6; Q.con(m, MAT.vidrio, () => Q.rect(m, s - 0.17, s + 0.17, 1.35, 1.8, 0.012, HUECO)); Q.con(m, LABRADA, () => { for (const [e, f, g, h] of [[s - 0.3, s + 0.3, 1.8, 1.95], [s - 0.3, s + 0.3, 1.2, 1.35], [s - 0.3, s - 0.17, 1.35, 1.8], [s + 0.17, s + 0.3, 1.35, 1.8]]) Q.caja(m, e, f, g, h, 0, 0.03, LAB2, 0.006); // dos poyos de losa junto al pie
    for (const [a, b] of [[0.8, 3.7], [4.9, 7.6]]) for (let k = 0; k < 3; k++) { const p = Q.en(a + ((b - a) * k) / 3 + 0.4, 0, 0.3), g = suelo(p[0], p[2]) - y; Q.caja(m, a + ((b - a) * k) / 3 + 0.01, a + ((b - a) * (k + 1)) / 3 - 0.01, g - 0.4, g + 0.24, 0, 0.56, tono(OSC, al(k + a), 0.14), 0.03); } }); }
  // Cornisa de nacela clara bajo las tejas.
  const COR: P2[] = [[0, 0], [0.04, 0.02], [0.16, 0.12], [0.18, 0.14], [0.18, 0.26], [0, 0.28]]; corre(m, R, COR, y + AL - 0.24, '#b5ad9c', LABRADA, y - 1);
  // Contrafuerte de la esquina, con el remate en dos losas inclinadas.
  { const a = L - 1, V = 0.8, h = 3.35; P.con(m, SILLAR_LISO, () => { P.caja(m, a, L + 0.02, -3, h, -0.1, V, '#9c927f', 0.01); P.caja(m, a - 0.03, L + 0.06, -3, 0.25, -0.1, V + 0.08, OSC, 0.02); }); P.con(m, LABRADA, () => { const losa = (h0: number, v0: number, h1: number, w: number) => { const q = (s: number, k: number, e: number) => P.en(s, h0 + (h1 - h0) * k + e, v0 + (w - v0) * k); m.quad(q(a - 0.05, 0, 0.1), q(L + 0.07, 0, 0.1), q(L + 0.07, 1, 0.1), q(a - 0.05, 1, 0.1), '#8f938a', [0, 1, 0]); m.quad(q(a - 0.05, 0, 0), q(L + 0.07, 0, 0), q(L + 0.07, 0, 0.1), q(a - 0.05, 0, 0.1), '#8f938a', P.n); for (const s of [a - 0.05, L + 0.07]) m.quad(q(s, 0, -0.1), q(s, 1, -0.6), q(s, 1, 0.1), q(s, 0, 0.1), '#9c927f', P.dir(s - L + 0.4, 0, 0)); }; losa(h, V + 0.08, h + 0.42, 0.42); losa(h + 0.38, 0.46, h + 0.8, 0); }); segs.push([...([P.en(a, 0, 0), P.en(a, 0, V)].flatMap((p) => [p[0], p[2]]) as [number, number, number, number])], [...([P.en(a, 0, V), P.en(L, 0, V)].flatMap((p) => [p[0], p[2]]) as [number, number, number, number])], [...([P.en(L, 0, V), P.en(L, 0, 0)].flatMap((p) => [p[0], p[2]]) as [number, number, number, number])]); }

  // ---------- portada: cuatro arquivoltas que se van metiendo, columnillas en los codillos y chambrana ajedrezada ----------
  const paso = 0.2, r = [1.45, 1.2, 0.95, 0.7];
  P.con(m, LABRADA, () => {
    for (let k = 1; k < 4; k++) { P.pano(m, vano(c, r[k - 1] * 2 + 0.02, -0.5, HA + r[k - 1] + 0.01, 26), [vano(c, r[k] * 2, -0.49, HA + r[k], 26)], -paso * k, k % 2 ? LAB : LAB2, k === 3 ? 0.3 : paso); }
    // Bocel en la arista de cada rosca.
    for (let k = 0; k < 4; k++) { const v = -paso * k, q = r[k]; P.moldura(m, arco(c, HA, q, Math.PI, 0, 34), [[v - 0.1, 0.0], [v - 0.075, -0.045], [v - 0.02, -0.055], [v + 0.03, -0.03], [v + 0.045, 0.02], [v + 0.02, 0.07], [v, 0.085]], k % 2 ? LAB2 : LAB, { suave: true }); }
    P.moldura(m, arco(c, HA, 1.58, Math.PI, 0, 34), [[0, -0.02], [0.05, 0], [0.05, 0.2], [0, 0.22]], LAB2, { suave: true, tapas: true });
    for (const g of [-1, 1]) { const u = (p: number, q: number, h0: number, h1: number, v0: number, v1: number, col = LAB, b = 0.01) => P.caja(m, Math.min(c + g * p, c + g * q), Math.max(c + g * p, c + g * q), h0, h1, v0, v1, col, b);
      // Imposta corrida, quebrada en cada codillo, y zócalo escalonado.
      for (let k = 0; k < 4; k++) { const a = r[k] - 0.05, b = k ? r[k - 1] + 0.02 : 1.86, v = -paso * k; u(a, b, HA - 0.1, HA - 0.02, v - paso - 0.1, v + 0.05, LAB2); u(a - 0.03, b, HA - 0.02, HA + 0.06, v - paso - 0.1, v + 0.09, LAB2); u(a - 0.01, b, -0.5, 0.2, v - paso - 0.1, v + 0.07, OSC, 0.02); } }
  });
  // Ajedrezado de la chambrana: tacos alternos en dos filas.
  P.con(d, LABRADA, () => { const n = 46; for (let f = 0; f < 2; f++) for (let k = f; k < n; k += 2) { const a0 = Math.PI - (Math.PI * k) / n, a1 = Math.PI - (Math.PI * (k + 1)) / n; P.moldura(d, arco(c, HA, 1.6 + f * 0.09, a0, a1, 1), [[0.05, 0], [0.105, 0.008], [0.105, 0.082], [0.05, 0.09]], '#a99d86', { tapas: true }); } });
  for (let k = 0; k < 3; k++) for (const g of [-1, 1]) { const o = P.en(c + g * (r[k] - 0.115), 0, -paso * k - 0.105); m.con(MAT.piedra, () => torno(m, o, [[0.12, 0.18], [0.12, 0.25], [0.1, 0.28], [0.115, 0.31], [0.075, 0.36], [0.07, 1.08], [0.088, 1.1], [0.088, 1.13], [0.07, 1.15], [0.085, 1.26], [0.12, 1.36], [0.125, 1.41]], 12, k % 2 ? '#aea088' : '#b8ab92')); }
  // Puerta de dos hojas rojas con cuarterones.
  { const v = -paso * 3 - 0.22, cab = (s: number) => HA + Math.sqrt(Math.max(0, 0.49 - (s - c) ** 2)), RJ = '#7d2620'; for (const g of [-1, 1]) { const a = Math.min(c, c + g * 0.7), b = a + 0.7; O.hojaTablas(P, a + 0.006, b - 0.006, 0.03, cab, v, 3, [RJ, '#862b24', '#74231d']); P.con(m, MAT.madera, () => { for (const h of [0.06, 0.62, 1.18]) P.caja(m, a + 0.03, b - 0.03, h, h + 0.09, v, v + 0.028, RJ, 0.008); for (const x of [a + 0.03, b - 0.11]) P.caja(m, x, x + 0.08, 0.06, 1.5, v, v + 0.022, RJ, 0.008); }); } P.con(d, MAT.metal, () => P.caja(d, c + 0.08, c + 0.13, 0.95, 1.12, v, v + 0.04, '#26211e')); P.con(m, LABRADA, () => P.caja(m, c - 0.8, c + 0.8, -0.5, 0.03, -1.1, -0.35, OSC, 0.015)); }

  // ---------- cubierta: faldón al oeste, hastial al este, tejas viejas con líquenes ----------
  { const e = ancho(R, 0.36), v = (p: P2, h: number): V3 => [p[0], y + h, p[1]], me: P2 = [(B[0] + C[0]) / 2 + 0.3, (B[1] + C[1]) / 2 - 0.09], mo: P2 = [(A[0] + D[0]) / 2 + 4.3, (A[1] + D[1]) / 2 - 1.22], H0 = AL + 0.1;
    m.con(MAT.teja, () => { m.quad(v(e[0], H0), v(e[1], H0), v(me, CU), v(mo, CU), TEJA, [0, 1, 0]); m.quad(v(e[2], H0), v(e[3], H0), v(mo, CU), v(me, CU), TEJA, [0, 1, 0]); m.tri(v(e[3], H0), v(e[0], H0), v(mo, CU), TEJA, [0, 1, 0]); });
    const Q = lados(R, y, y)[1], cb = Q.L / 2; Q.con(m, SILLAR_LISO, () => Q.fondo(m, [[0, AL], [Q.L, AL], [cb, CU - 0.06]], 0, PI));
    // Tejas una a una en el faldón del sur, que es el que se pisa de cerca; en los demás, la fila del alero.
    const S = new Plano(e[0], e[1], y), lad = Math.hypot(me[0] - (e[1][0] + 0), me[1] - e[1][1]), alto = CU - H0, prof = (() => { const p = me[0] - S.a[0], q = me[1] - S.a[1]; return Math.abs(p * S.n[0] + q * S.n[2]); })(), so = (() => { const p = mo[0] - S.a[0], q = mo[1] - S.a[1]; return p * S.u[0] + q * S.u[2]; })(); void lad;
    const n = Math.round(S.L / 0.235), F0 = 9; d.con(MAT.barro, () => { for (let k = 0; k < n; k++) for (let i = 0; i < F0; i++) { const s = ((k + 0.5) * S.L) / n, f0 = i / F0, f1 = (i + 1.12) / F0; if (s < so * f1 + 0.05) continue; const q = al(k * 13.7 + i * 5.3), P0 = S.en(s + 0.03 * (q - 0.5), H0 + alto * f0 + 0.03, -prof * f0 + (i ? 0 : 0.05)), P1 = S.en(s, H0 + alto * Math.min(1, f1) + 0.01, -prof * Math.min(1, f1)); teja(d, P0, P1, 0.1, tono(TEJAS[Math.floor(al(k * 3.1 + i * 7.7) * TEJAS.length)], q, 0.24), 4, i === 0); } });
    const W = lados(e, y), oeste = W[3], norte = W[2]; O.tejas(oeste, 0.05, oeste.L - 0.05, H0, 0.04, 0.4, TEJAS, 0.1); O.tejas(norte, 0.05, norte.L - 0.05, H0, 0.04, 0.42, TEJAS, 0.1);
    m.con(MAT.barro, () => W.forEach((T, k) => { if (k !== 1) T.rect(m, 0, T.L, H0 - 0.05, H0, 0, '#7a4a3e'); }));
    const lima = (a: V3, b: V3) => d.con(MAT.barro, () => { const T = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k1 = Math.round(T / 0.4), p = (f: number, h: number): V3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + h, a[2] + (b[2] - a[2]) * f]; for (let k = 0; k < k1; k++) teja(d, p(k / k1, 0.05), p((k + 1.1) / k1, 0.03), 0.13, tono(['#a08c78', '#94604f', '#8b8371'][k % 3], al(k * 3.3 + a[0]), 0.2), 5); }); lima(v(mo, CU), v(me, CU)); lima(v(e[0], H0), v(mo, CU)); lima(v(e[3], H0), v(mo, CU)); }

  // ---------- alrededor: acera estrecha al pie, y los tres bancos donde estaban en 2025 ----------
  m.con(MAT.hormigon, () => { const n = 26; for (let k = 0; k < n; k++) { const s0 = (L * k) / n, s1 = (L * (k + 1)) / n, q = (s: number, v: number, h: number) => P.en(s, at(s, v) + h, v); m.quad(q(s0, -0.15, 0.09), q(s1, -0.15, 0.09), q(s1, 0.62, 0.07), q(s0, 0.62, 0.07), '#9a9384', [0, 1, 0]); m.quad(q(s0, 0.62, 0.07), q(s1, 0.62, 0.07), q(s1, 0.66, -0.15), q(s0, 0.66, -0.15), '#8a8374', P.n); } });
  banco(m, d, P, 6.95, 2, 0.35, at(6.95, 0.5) + 0.07, '#2f7f62', '#2b7259'); banco(m, d, P, c + 0.45, 1.75, 0.62, at(c + 0.4, 0.8) + 0.05, '#5a2622', '#a9adaf');
  { const a = P.en(-2.7, 0, 0.4), b = P.en(-2.7, 0, 2.4), Q = new Plano([b[0], b[2]], [a[0], a[2]], 0); banco(m, d, Q, 1, 1.9, 0, suelo((a[0] + b[0]) / 2, (a[2] + b[2]) / 2), '#2f7f62', '#2b7259'); }
}

export function sanVitores(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[]) {
  // La fachada es la del noroeste, ante la explanada; hasta ahora estaba puesta en el extremo contrario.
  const O = obra(m, d), A: P2 = [-197.4, -156.7], B: P2 = [-203.9, -152], C: P2 = [-191.7, -135.4], D: P2 = [-185.2, -140.2], R: P2[] = [A, B, C, D];
  const Z = new Plano(A, B, 0), y = suelo(Z.en(3.7, 0, 0.6)[0], Z.en(3.7, 0, 0.6)[2]) + 0.06, P = new Plano(A, B, y, y), L = P.L, AL = 4.7, CU = 6.2, c = 3.7, GR = '#7b7468', LAB = '#7d766a', CLARA = '#c2ab88';
  R.forEach((a, k) => { const b = R[(k + 1) % 4]; segs.push([a[0], a[1], b[0], b[1]]); });
  const puerta = vano(c, 1.15, -0.4, 2.1, 20), v1 = cuadro(1.27, 1.77, 1.2, 1.9), v2 = cuadro(5.78, 6.34, 1.3, 2.05), v3 = cuadro(3.3, 4.12, 4, 5.05);
  O.paño(P, SILLAR_LISO, [[0, -3], [L, -3], [L, AL], [c + 0.35, CU], [c - 0.35, CU], [0, AL]], [puerta, v1, v2, v3], GR, [0.28, 0.3, 0.22, 0.2]);
  lados(R, y, y - 0.1).forEach((Q, k) => { if (!k) return; if (k === 1) O.comun(Q, 3, cuadro(0, Q.L, -3, AL), [], '#8d8980'); else Q.con(m, SILLAR_LISO, () => { Q.rect(m, 0, Q.L, -3, AL, 0, GR); if (k === 2) Q.fondo(m, [[0, AL], [Q.L, AL], [Q.L / 2, CU]], 0, GR); }); });
  // Dovelas de la puerta, hojas de madera y los tres huecos altos.
  O.rosca(P, c, 2.1 - 0.575, 0.575, 0.46, 0.015, 9, [LAB, '#857d6f', '#756e62'], { junta: 0.012 }); const cab = (s: number) => 1.525 + Math.sqrt(Math.max(0, 0.575 ** 2 - (s - c) ** 2)); O.hojaTablas(P, c - 0.57, c + 0.57, 0.03, cab, -0.24, 7, ['#532a22', '#5c2f26', '#48251e']); P.con(m, LABRADA, () => P.caja(m, c - 0.62, c + 0.62, -0.4, 0.03, -0.3, 0.04, '#77705f', 0.01)); P.con(d, MAT.metal, () => P.caja(d, c + 0.3, c + 0.36, 0.95, 1.12, -0.24, -0.2, '#1f1c19'));
  P.con(m, MAT.vidrio, () => P.fondo(m, v1, -0.28, HUECO)); O.reja(P, 1.52, 1.52, 1.2, 1.9, -0.12, 0.2, [], '#3a332c'); P.con(m, SILLAR_LISO, () => P.fondo(m, v2, -0.2, '#8d6f5a'));
  P.con(m, MAT.vidrio, () => P.fondo(m, v3, -0.18, '#aab4b6')); P.con(m, MAT.enfoscado, () => { P.caja(m, 3.685, 3.735, 4, 5.05, -0.18, -0.13, '#b9b6ad'); P.caja(m, 3.3, 4.12, 4.52, 4.57, -0.18, -0.13, '#b9b6ad'); });
  P.con(m, LABRADA, () => { for (const [a, b, h0, h1] of [[1.0, 2.05, 1.9, 2.15], [0.92, 1.27, 1.2, 1.9], [1.77, 2.12, 1.2, 1.9], [5.55, 6.6, 2.05, 2.3], [5.35, 5.78, 1.3, 2.05], [6.34, 6.75, 1.3, 2.05], [5.74, 6.4, 1.14, 1.3], [3.12, 4.3, 5.05, 5.33]]) P.caja(m, a + 0.004, b - 0.004, h0 + 0.004, h1 - 0.004, 0, 0.012, tono(LAB, al(a * 7 + h0), 0.14)); });
  // Remate del hastial con su cruz.
  P.con(m, LABRADA, () => { P.moldura(m, [[-0.05, AL], [c - 0.35, CU]], [[-0.3, 0], [0.08, 0], [0.1, 0.1], [-0.3, 0.12]], '#7d776b', { tapas: true }); P.moldura(m, [[c + 0.35, CU], [L + 0.05, AL]], [[-0.3, 0], [0.08, 0], [0.1, 0.1], [-0.3, 0.12]], '#7d776b', { tapas: true }); P.caja(m, c - 0.38, c + 0.38, CU, CU + 0.16, -0.3, 0.08, '#7d776b', 0.03); P.caja(m, c - 0.18, c + 0.18, CU + 0.16, CU + 0.34, -0.22, 0.02, '#7d776b', 0.04); });
  for (const Q of [P, new Plano(B, A, y, y)]) { const s = Q === P ? c : L - c, v = Q === P ? -0.02 : 0.18; Q.con(m, LABRADA, () => { Q.caja(m, s - 0.085, s + 0.085, CU + 0.3, CU + 1.06, v - 0.09, v, '#7d776b', 0.03); Q.caja(m, s - 0.23, s + 0.23, CU + 0.72, CU + 0.89, v - 0.09, v, '#7d776b', 0.03); }); }
  // Cubierta clara a dos aguas, como en la foto aérea; el láser da el interior cubierto.
  { const g: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], g2: P2 = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2], v = (p: P2, h: number): V3 => [p[0], y + h, p[1]], e = ancho(R, 0.22), dn = (p: P2, k: number): P2 => [p[0] - P.n[0] * k, p[1] - P.n[2] * k];
    m.con(MAT.teja, () => { m.quad(v(dn(e[1], 0.5), AL + 0.02), v(e[2], AL + 0.02), v(g2, CU + 0.02), v(dn(g, 0.28), CU + 0.02), CLARA, [0, 1, 0]); m.quad(v(dn(e[0], 0.5), AL + 0.02), v(e[3], AL + 0.02), v(g2, CU + 0.02), v(dn(g, 0.28), CU + 0.02), CLARA, [0, 1, 0]); }); lados(e, y).forEach((Q, k) => { if (k % 2) m.con(MAT.piedra, () => Q.rect(m, 0, Q.L, AL - 0.14, AL + 0.02, 0, '#9a8f7c')); }); }
  // Explanada de hormigón y murete con albardilla de losas hacia la carretera; la acequia no está excavada.
  { const r: P2[] = [[-197.4, -156.8], [-199.4, -161.2], [-203.2, -165], [-208.6, -169.6], [-213.4, -167.4], [-206, -157.2], [-203.95, -152.1]], O0 = r[5]; m.con(MAT.hormigon, () => { for (let k = 0; k < r.length; k++) { const a = r[k], b = r[(k + 1) % r.length]; if (k === 4 || k === 5) continue; const n = 5; for (let i = 0; i < n; i++) for (const [p, q, s] of i ? [[a, b, i], [b, a, -i]] as [P2, P2, number][] : [[a, b, 0]] as [P2, P2, number][]) { const f = (x: P2, t: number): V3 => { const X = O0[0] + (x[0] - O0[0]) * t, W = O0[1] + (x[1] - O0[1]) * t; return [X, suelo(X, W) + 0.09, W]; }, i0 = Math.abs(s); if (!i) m.tri(f(p, 0), f(p, 1 / n), f(q, 1 / n), '#a7a094', [0, 1, 0]); else if (s > 0) m.quad(f(p, i0 / n), f(q, i0 / n), f(q, (i0 + 1) / n), f(p, (i0 + 1) / n), '#a7a094', [0, 1, 0]); } } });
    for (const [a, b] of [[r[4], r[5]], [r[5], r[6]]] as [P2, P2][]) { const T = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(T / 0.62); segs.push([...a, ...b]); for (let k = 0; k < n; k++) { const f = (t: number): P2 => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n], p = f(k), q = f(k + 1), g = Math.max(suelo(...p), suelo(...q)); for (const Q of [new Plano(p, q, g, g - 0.2), new Plano(q, p, g, g - 0.2)]) { Q.con(m, 2, () => Q.rect(m, 0, Q.L, -0.8, 0.2, 0.17, '#8d8473')); Q.con(m, LABRADA, () => Q.caja(m, 0.005, Q.L - 0.005, 0.2, 0.29, 0, 0.23, tono('#8a857a', al(k * 3), 0.12), 0.012)); } } } }
}
