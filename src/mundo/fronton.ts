/** Frontón y pista. Planta: pista de OpenStreetMap y foto aérea del IGN; alto (8,2 m) y sitio de cada marca, calculados desde Street View (marzo de 2025). */
import { MAT, type Malla } from './malla';
import type { Pared } from './pared';
type P2 = [number, number];
type Util = { m: Malla; suelo: (x: number, z: number) => number; segs: number[][]; frente: (a: P2, b: P2) => Pared; poli: (P: Pared, q: P2[], d: number, c: string) => void; disco: (P: Pared, s: number, y: number, r: number, d: number, c: string, n?: number) => void; texto: (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string) => void; firme: (r: P2[], sobre: number, mat: number, c: string, C?: number, remate?: boolean) => void };
const VERDE = '#3f6f49', CLARO = '#4d8055', GRIS = '#9b958a', BLANCO = '#dcdcd4', RED = '#2f6a4c', PISO = 0.07;
const E: P2 = [-71.8, 140.8], FIN: P2 = [-47.3, 161.05], CABO: P2 = [-65.7, 133.4];

export function fronton({ m, suelo, segs, frente, poli, disco, texto, firme }: Util) {
  firme([E, [-37.6, 169.1], [-22.9, 151.4], [-56.8, 122.6]], PISO, MAT.hormigon, '#75493f', 2);
  const y0 = suelo(-62, 147) + PISO, H = 8.2, L = frente(FIN, E), F = frente(E, CABO);
  segs.push([...E, ...FIN], [...E, ...CABO]);
  const pie = (P: Pared, s: number) => { const [x, , z] = P.en(s, 0, 0.3); return suelo(x, z) + PISO; };
  // Muros: cara pintada de verde y trasdós de hormigón visto (el de la pared larga no sale en las fotos).
  for (const [P, c, de] of [[L, VERDE, 0.4], [F, CLARO, 0.45]] as [Pared, string, number][]) {
    m.con(MAT.enfoscado, () => { P.caja(m, 0, P.L, y0 - 2, y0 + H, -0.05, 0, c); for (const s of [0, P.L]) P.caja(m, s - 0.03, s + 0.03, y0 - 2, y0 + H, -de, 0.004, c); });
    m.con(MAT.hormigon, () => { P.caja(m, 0, P.L, y0 - 2, y0 + H, -de, -0.05, GRIS); P.caja(m, -0.03, P.L + 0.03, y0 + H, y0 + H + 0.05, -de - 0.02, 0.02, '#77736a'); });
    // Juntas entre placas, cada 2,5 m desde el rincón, por delante y por detrás.
    m.con(MAT.liso, () => { for (let k = 0.5; k < P.L - 0.2; k += 2.5) { const s = P === L ? P.L - k : k; if (k > 0.6) { P.plano(m, s - 0.018, s + 0.018, y0 - 0.4, y0 + H, 0.006, P === L ? '#2f5638' : '#3c6844'); P.caja(m, s - 0.018, s + 0.018, y0 - 1, y0 + H, -de - 0.006, -de, '#77726a'); } } });
    // Red verde sobre los muros, con sus postes.
    const alta = P === F ? 1.5 : 1.1; m.con(MAT.metal, () => {
      for (let s = 0.05; s <= P.L; s += (P.L - 0.1) / Math.round(P.L / 3)) P.caja(m, s - 0.025, s + 0.025, y0 + H, y0 + H + alta, -0.25, -0.2, RED);
      for (let h = 0.1; h <= alta; h += 0.2) P.caja(m, 0, P.L, y0 + H + h - 0.006, y0 + H + h + 0.006, -0.23, -0.218, RED);
      for (let s = 0.3; s < P.L; s += 0.3) P.caja(m, s - 0.005, s + 0.005, y0 + H, y0 + H + alta, -0.23, -0.218, RED); });
  }
  // Marcas de la pared larga, medidas desde el rincón: ocho rayas con disco cada 3,7 m y rayas cortas entre medias.
  m.con(MAT.enfoscado, () => { for (let k = 0; k < 9; k++) {
    const c = L.L - (2.25 + 3.7 * k); if (c > 0.05) L.plano(m, c - 0.055, c + 0.055, pie(L, c) - 0.05, pie(L, c) + 1.15, 0.012, BLANCO);
    if (k > 7) continue; const s = L.L - (4.1 + 3.7 * k), b = pie(L, s); L.plano(m, s - 0.055, s + 0.055, b - 0.05, b + 2.05, 0.012, BLANCO); disco(L, s, b + 2.2, 0.2, 0.014, BLANCO, 22); } });
  for (let k = 0; k < 8; k++) { const s = L.L - (4.1 + 3.7 * k); texto(L, String(k + 1), s, pie(L, s) + 2.09, 0.22, 0.02, '#2b3a2e'); }
  // Panel blanco con el escudo del pueblo, simplificado: corona, campo azul y árbol.
  { const s = L.L - 21.5, h = y0 + 5.7; m.con(MAT.plastico, () => { L.caja(m, s - 0.42, s + 0.42, h - 0.75, h + 0.75, 0, 0.03, '#e9e9e4');
    poli(L, [[s - 0.26, h + 0.34], [s + 0.26, h + 0.34], [s + 0.31, h + 0.6], [s + 0.14, h + 0.5], [s, h + 0.64], [s - 0.14, h + 0.5], [s - 0.31, h + 0.6]], 0.036, '#b8433a'); L.plano(m, s - 0.26, s + 0.26, h + 0.3, h + 0.36, 0.04, '#d3a23c');
    poli(L, [[s - 0.3, h + 0.26], [s - 0.3, h - 0.32], [s - 0.2, h - 0.52], [s, h - 0.64], [s + 0.2, h - 0.52], [s + 0.3, h - 0.32], [s + 0.3, h + 0.26]], 0.036, '#c9ccd2');
    L.plano(m, s - 0.27, s + 0.27, h - 0.04, h + 0.23, 0.04, '#33589b'); disco(L, s, h - 0.24, 0.13, 0.04, '#3f7d3c', 12); L.plano(m, s - 0.03, s + 0.03, h - 0.5, h - 0.32, 0.042, '#6b4a30'); }); }
  // Focos blancos sobre la red.
  m.con(MAT.metal, () => { for (const [P, ss] of [[L, [0.4, 7.4, 14.4, 21.4, 28.4]], [F, [0.4, P2F(F.L)]]] as [Pared, number[]][]) for (const s of ss) { const b = y0 + H + (P === F ? 1.5 : 1.1); P.caja(m, s - 0.03, s + 0.03, y0 + H, b + 0.25, -0.3, -0.24, '#a9adaf'); P.caja(m, s - 0.24, s + 0.24, b + 0.2, b + 0.52, -0.3, 0.05, '#dfe1e0'); P.caja(m, s - 0.2, s + 0.2, b + 0.18, b + 0.2, -0.26, 0.02, '#f4efda'); } });
  // Portería roja y blanca, de 3 x 2 m, a unos 3 m de la pared corta.
  { const G = frente([-62.95, 134.75], [-61.05, 132.45]), b = pie(G, 1.5), P: [number, number, number, number, number, number, number][] = [];
    for (let k = 0; k < 10; k++) for (const s of [0, G.L]) P.push([s - 0.04, s + 0.04, b + k * 0.2, b + k * 0.2 + 0.2, -0.04, 0.04, k]); for (let k = 0; k < 15; k++) P.push([(G.L * k) / 15, (G.L * (k + 1)) / 15, b + 1.96, b + 2.04, -0.04, 0.04, k]);
    m.con(MAT.metal, () => { for (const [a, c, h0, h1, d0, d1, k] of P) G.caja(m, a, c, h0, h1, d0, d1, k % 2 ? '#e4e2dc' : '#b6402f'); for (const s of [0, G.L]) { G.caja(m, s - 0.025, s + 0.025, b, b + 0.05, -1, 0, '#a9adaf'); G.caja(m, s - 0.02, s + 0.02, b + 1.95, b + 1.99, -0.6, 0, '#a9adaf'); G.caja(m, s - 0.02, s + 0.02, b, b + 1.98, -0.64, -0.6, '#a9adaf'); } G.caja(m, 0, G.L, b, b + 0.05, -1.02, -0.97, '#a9adaf'); }); }
}
const P2F = (l: number) => l - 0.5;
