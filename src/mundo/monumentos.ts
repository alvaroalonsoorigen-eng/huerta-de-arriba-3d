/** Edificios singulares de Huerta de Arriba. Planta del Catastro, alturas láser del IGN y fotos de fachada del Catastro (2015). Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { cotaOriginal } from './rio';
import { ARRIBA, MAMPOSTERIA, ENLUCIDO, DE_LADRILLO, MANCHADO, HUECO, FORJA, MADERA, kit, type P2 } from './kit';
import { Pared } from './pared';
import { ayuntamiento } from './mon/ayuntamiento';
import { santaMaria, sanVitores } from './mon/ermitas';
import { iglesia } from './mon/iglesia';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['3329201VM9632N', '3329305VM9632N', '001800400VM96C', '001900900VM96C', '002401800VM96C', '3328919VM9632N_part2', '3328303VM9632N', '3328302VM9632N', '002401500VM96C_part2']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const DORADA = '#b0946a', DORADA_CLARA = '#a98d62', DORADA_OSCURA = '#8a7049', CALIZA = '#d6cdb9', CALIZA_OSC = '#bdb19a', GRANITO = '#8f8778';

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [DORADA, DORADA_CLARA, DORADA_OSCURA, CALIZA, CALIZA_OSC, GRANITO]);
  const { muro, haciaFuera, ensanchar, plano } = K;
  const piedra = (f: () => void) => { m.con(MAT.piedra, f); };
  // Los cuatro monumentos con ficha propia, cada uno en su módulo.
  iglesia(m, d, suelo, seg); ayuntamiento(m, d, seg); santaMaria(m, d, suelo, seg); sanVitores(m, d, suelo, seg);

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
