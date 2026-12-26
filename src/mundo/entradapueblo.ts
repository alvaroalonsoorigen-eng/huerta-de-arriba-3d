/** Entrada de Huerta por la carretera del sudeste, casita de madera frente a Carretera 9 y alambrada del muro de la calle de Canales.
 *  Planta de la foto aérea del IGN (PNOA); formas, colores y textos de Street View (marzo de 2025). Alturas estimadas en esas fotos.
 *  Lo que no se lee en la foto no se dibuja: el texto de los tres carteles del muro de piedra queda en blanco. */
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import type { Segmento } from './edificios';
import { carretera45 } from './carretera45';
import { PIE } from './entradasuelo';
import { plano } from './lamina';
import { MAT, type Malla, matiz, type V3 } from './malla';
import { Plano, SILLAREJO, tubo } from './mon/taller';
import type { Pared } from './pared';

type P2 = [number, number];
/** Piezas de detalles.ts que se reutilizan aquí. */
export type Util = {
  hacia: (x: number, z: number, h: P2) => Pared; frente: (izq: P2, der: P2) => Pared;
  texto: (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string, centro?: boolean, max?: number) => void;
  disco: (P: Pared, s: number, y: number, r: number, d: number, c: string, n?: number) => void;
  poli: (P: Pared, q: P2[], d: number, c: string) => void; dorso: (P: Pared, q: P2[], d?: number) => void;
  palo: (x: number, z: number, h: number, g?: number, c?: string, y0?: number) => void;
  cable: (a: V3, b: V3, flecha: number, g?: number) => void; canto: (x: number, y: number, z: number, r: number, c: string) => void;
};
const ARRIBA: V3 = [0, 1, 0], NEGRO = '#1f2226', GRIS = '#a3a8ab', ROJO = '#b8302c', BLANCO = '#f1f0ea', PARDO = '#a69984';

export function entradaPueblo(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[], u: Util) {
  const { hacia, frente, texto, disco, poli, dorso, palo, cable } = u;
  const T = (l: V3[], r: number, c: string, n = 6) => m.con(MAT.metal, () => tubo(m, l, r, c, n));
  const cruz = (x: number, z: number, r = 0.12) => segs.push([x - r, z, x + r, z], [x, z - r, x, z + r]);

  // ---- Explanada de hormigón y asfalto viejo delante del portón: van en la lámina común, por debajo de la calzada ----
  const firme = (l: P2[], h: number, mat: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(l.map((p) => new Vector2(...p)), [])) plano('detalles', l[i], l[j], l[k], h, mat, c); };
  firme([[199.8, 217], ...PIE.slice(4), [209.4, 214.8], [212.7, 216.2], [217.6, 216.2], [216.6, 222.2], [216.4, 225], [215.4, 229.8], [214.6, 232.6], [213.7, 236], [213.5, 239], [211.4, 236.4], [207, 228], [203.4, 222.6]], 0.12, MAT.hormigon, PARDO);
  // Delante del portón queda un trozo de firme viejo de grava: el lado de la junta es recto; los otros dos se deshacen en picos y piedrecillas.
  { const e: P2[] = [[209.3, 214.8], [206.9, 216.7], [209.8, 219.6], [212.8, 216.2]], r: P2[] = []; e.forEach((a, k) => { const b = e[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = k === 2 ? 1 : Math.round(L / 0.16), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; for (let i = 0; i < n; i++) { const t = i / n, d = i ? (azar(k * 71 + i * 3.7) - 0.5) * 0.5 + 0.2 * Math.sin(i * 0.95 + k * 2 + Math.sin(i * 0.4)) : 0; r.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + nz * d]); } });
    firme(r, 0.135, MAT.asfalto, '#736a5c');
    m.con(MAT.piedra, () => { for (let k = 0; k < 220; k++) { const [a, b] = k % 3 ? [e[1], e[2]] : [e[0], e[1]], t = azar(k * 1.7), q = (azar(k * 5.3) + azar(k * 9.1) - 1) * 0.55, L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) / L) * q, z = a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) / L) * q, w = 0.012 + 0.02 * azar(k * 2.9), y = suelo(x, z) + 0.13, g = azar(k) * 6; const v = [0, 1, 2].map((i): V3 => [x + Math.cos(g + i * 2.1) * w, y, z + Math.sin(g + i * 2.1) * w]), T: V3 = [x, y + w * 1.1, z], tn = matiz('#8d8373', azar(k * 4.4), 0.12); for (let i = 0; i < 3; i++) m.tri(v[i], v[(i + 1) % 3], T, tn, [Math.cos(g + i * 2.1 + 1), 1, Math.sin(g + i * 2.1 + 1)]); } }); }

  // ---- Muro de piedra del cruce: frontón de sillarejo, repisa delante y tres carteles ----
  {
    const L: P2 = [215.9, 225.8], R: P2 = [214.9, 228.5], g = suelo(215.4, 227.1) - 0.05, P = new Plano(L, R, g), W = P.L, C = '#c2a78c';
    const borde: P2[] = [[0, -0.4], [W, -0.4], [W, 1.52], [W * 0.6, 1.9], [W * 0.44, 1.9], [0, 1.52]];
    P.con(m, SILLAREJO, () => { P.pano(m, borde, [], 0, C); for (const [s, d] of [[0, -1], [W, 1]] as P2[]) m.quad(P.en(s, -0.4, -0.35), P.en(s, -0.4, 0), P.en(s, 1.52, 0), P.en(s, 1.52, -0.35), C, P.dir(d, 0, 0)); });
    { const Q = new Plano(R, L, g); Q.a = [Q.a[0] + P.n[0] * -0.35, Q.a[1] + P.n[2] * -0.35]; Q.con(m, SILLAREJO, () => Q.pano(m, borde.map(([s, h]): P2 => [W - s, h]), [], 0, C)); }
    // Losa de remate, a dos aguas.
    m.con(MAT.losa, () => { const l: P2[] = [[-0.06, 1.5], [W * 0.44, 1.9], [W * 0.6, 1.9], [W + 0.06, 1.5]], c = '#b59c80'; for (let k = 0; k < 3; k++) { const [a, b] = [l[k], l[k + 1]], q = (p: P2, h: number, v: number) => P.en(p[0], p[1] + h, v); m.quad(q(a, 0.08, -0.4), q(b, 0.08, -0.4), q(b, 0.08, 0.06), q(a, 0.08, 0.06), c, ARRIBA); m.quad(q(a, 0, 0.06), q(b, 0, 0.06), q(b, 0.08, 0.06), q(a, 0.08, 0.06), c, P.n); m.quad(q(a, 0, -0.4), q(b, 0, -0.4), q(b, 0.08, -0.4), q(a, 0.08, -0.4), c, P.dir(0, 0, -1)); if (k !== 1) { const e = k ? b : a; m.quad(q(e, 0, -0.4), q(e, 0, 0.06), q(e, 0.08, 0.06), q(e, 0.08, -0.4), c, P.dir(k ? 1 : -1, 0, 0)); } } });
    // Cuerpo bajo con su losa.
    P.con(m, SILLAREJO, () => P.caja(m, 0.02, W + 0.2, -0.4, 0.5, 0, 0.5, '#a98d75')); P.con(m, MAT.losa, () => P.caja(m, 0, W + 0.24, 0.5, 0.58, 0, 0.56, '#b59c80', 0.01));
    // Carteles: se leen la franja roja y los círculos azules, no las letras.
    m.con(MAT.plastico, () => { P.caja(m, W * 0.49 - 0.12, W * 0.49 + 0.12, 1.5, 1.83, 0, 0.015, BLANCO); P.rect(m, W * 0.49 - 0.12, W * 0.49 + 0.12, 1.69, 1.74, 0.018, ROJO);
      for (const f of [0.2, 0.81]) { P.caja(m, W * f - 0.1, W * f + 0.1, 1.22, 1.5, 0, 0.015, BLANCO); for (let k = 0; k < 14; k++) { const a = (k / 7) * Math.PI, b = ((k + 1) / 7) * Math.PI; m.tri(P.en(W * f, 1.44, 0.018), P.en(W * f + Math.cos(a) * 0.036, 1.44 + Math.sin(a) * 0.036, 0.018), P.en(W * f + Math.cos(b) * 0.036, 1.44 + Math.sin(b) * 0.036, 0.018), '#27468f', P.n); } } });
    segs.push([...L, ...R]);
    // Verja de barrotes con punta que lo rodea.
    const reja = (l: P2[]) => { for (let k = 0; k + 1 < l.length; k++) { const F = frente(l[k], l[k + 1]), y0 = suelo(...l[k]) + 0.12, y1 = suelo(...l[k + 1]) + 0.12, y = (s: number) => y0 + ((y1 - y0) * s) / F.L, n = Math.max(1, Math.round(F.L / 0.125));
      segs.push([...l[k], ...l[k + 1]]);
      m.con(MAT.metal, () => { for (const h of [0.1, 0.9]) for (const v of [-1, 1]) { m.quad(F.en(0, y0 + h, v * 0.012), F.en(F.L, y1 + h, v * 0.012), F.en(F.L, y1 + h + 0.035, v * 0.012), F.en(0, y0 + h + 0.035, v * 0.012), NEGRO, [F.nx * v, 0, F.nz * v]); m.quad(F.en(0, y0 + h + 0.035, -0.012), F.en(F.L, y1 + h + 0.035, -0.012), F.en(F.L, y1 + h + 0.035, 0.012), F.en(0, y0 + h + 0.035, 0.012), NEGRO, ARRIBA); }
        for (let i = 1; i < n; i++) { const s = (F.L * i) / n, b = y(s); for (const v of [-1, 1]) { m.quad(F.en(s - 0.009, b + 0.02, 0), F.en(s + 0.009, b + 0.02, 0), F.en(s + 0.009, b + 0.97, 0), F.en(s - 0.009, b + 0.97, 0), NEGRO, [F.nx * v, 0, F.nz * v]); m.quad(F.en(s, b + 0.02, -0.009), F.en(s, b + 0.02, 0.009), F.en(s, b + 0.97, 0.009), F.en(s, b + 0.97, -0.009), NEGRO, [F.ux * v, 0, F.uz * v]); m.tri(F.en(s - 0.024, b + 0.99, 0), F.en(s + 0.024, b + 0.99, 0), F.en(s, b + 1.08, 0), NEGRO, [F.nx * v, 0, F.nz * v]); m.tri(F.en(s, b + 0.94, 0), F.en(s + 0.024, b + 0.99, 0), F.en(s - 0.024, b + 0.99, 0), NEGRO, [F.nx * v, 0, F.nz * v]); } }
        for (const s of [0, F.L]) F.caja(m, s - 0.03, s + 0.03, y(s) - 0.35, y(s) + 0.99, -0.03, 0.03, NEGRO); }); } };
    reja([[216.6, 224.4], [215.1, 225.7], [214.3, 225.5], [213.5, 228], [214.2, 228.4], [213.7, 229.7], [215.3, 230]]);
  }
  // Banco de listones oscuros con patas metálicas.
  { const x = 214.2, z = 231.6, P = hacia(x, z, [203.7, 222.7]), g = suelo(x, z) + 0.12, c = '#4a3a30'; m.con(MAT.madera, () => { for (let k = 0; k < 4; k++) P.caja(m, -0.88, 0.88, g + 0.42, g + 0.455, -0.22 + k * 0.115, -0.13 + k * 0.115, c); for (let k = 0; k < 3; k++) P.caja(m, -0.88, 0.88, g + 0.53 + k * 0.12, g + 0.62 + k * 0.12, -0.29 - k * 0.025, -0.255 - k * 0.025, c); });
    for (const s of [-0.7, 0.7]) { T([P.en(s, g - 0.1, 0.2), P.en(s, g + 0.42, 0.18), P.en(s, g + 0.42, -0.24), P.en(s, g + 0.86, -0.34)], 0.022, '#2a2c30'); T([P.en(s, g - 0.1, -0.26), P.en(s, g + 0.42, -0.22)], 0.022, '#2a2c30'); } const a = P.en(-0.88, 0, 0), b = P.en(0.88, 0, 0); segs.push([a[0], a[2], b[0], b[2]]); }

  // ---- Carteles de entrada y de salida, y señales ----
  const cartel = (x: number, z: number, h: P2, bajo: number, marco: string, postes: number[], fin: boolean) => {
    const P = hacia(x, z, h), g = suelo(x, z) + bajo, a = 0.65, H = 0.56; for (const s of postes) { const p = P.en(s, 0, -0.07); palo(p[0], p[2], bajo + H - 0.05, 0.07); }
    m.con(MAT.plastico, () => { const q: P2[] = [[-a, g], [a, g], [a, g + H], [-a, g + H]]; dorso(P, q, -0.005); P.caja(m, -a, a, g, g + H, 0, 0.03, marco); P.caja(m, -a + 0.035, a - 0.035, g + 0.035, g + H - 0.035, 0.02, 0.034, BLANCO); });
    const s = fin ? 0 : 0.09; texto(P, 'HUERTA', s, g + 0.3, 0.155, 0.04, NEGRO); texto(P, 'DE ARRIBA', s, g + 0.105, 0.115, 0.04, NEGRO);
    // Escudo municipal, muy pequeño: silueta oscura con corona.
    if (!fin) m.con(MAT.plastico, () => { poli(P, [[-0.55, g + 0.33], [-0.55, g + 0.22], [-0.49, g + 0.17], [-0.43, g + 0.22], [-0.43, g + 0.33]], 0.04, '#33402f'); poli(P, [[-0.55, g + 0.345], [-0.43, g + 0.345], [-0.42, g + 0.42], [-0.49, g + 0.395], [-0.56, g + 0.42]], 0.04, '#a5683a'); });
    else m.con(MAT.plastico, () => poli(P, [[-a + 0.04, g + 0.04], [-a + 0.16, g + 0.04], [a - 0.04, g + H - 0.12], [a - 0.04, g + H - 0.04], [a - 0.16, g + H - 0.04], [-a + 0.04, g + 0.12]], 0.046, ROJO));
  };
  cartel(205.55, 215.35, [203.4, 223.5], 1.5, ROJO, [-0.42, 0.42], false);
  cartel(208.7, 241.4, [204.3, 224], 1.2, NEGRO, [0.02], true);
  /** Triángulo de peligro. Solo lleva dibujo cuando se lee en la foto. */
  const triangulo = (x: number, z: number, h: P2, alto: number, peaton: boolean) => {
    palo(x, z, alto + 0.55); const P = hacia(x, z, h), g = suelo(x, z) + alto, t = (r: number): P2[] => [[-0.39 * r, g + 0.225 - 0.225 * r], [0.39 * r, g + 0.225 - 0.225 * r], [0, g + 0.225 + 0.45 * r]];
    m.con(MAT.plastico, () => { dorso(P, t(1)); poli(P, t(1), 0.05, ROJO); poli(P, t(0.76), 0.054, BLANCO); if (!peaton) return;
      disco(P, 0.01, g + 0.4, 0.028, 0.058, NEGRO, 10); for (const q of [[[-0.03, 0.365], [0.04, 0.365], [0.03, 0.24], [-0.03, 0.24]], [[-0.03, 0.25], [0.005, 0.25], [-0.07, 0.1], [-0.105, 0.1]], [[0, 0.25], [0.03, 0.25], [0.1, 0.1], [0.065, 0.1]], [[0.03, 0.36], [0.1, 0.27], [0.085, 0.255], [0.02, 0.32]], [[-0.03, 0.36], [-0.1, 0.28], [-0.085, 0.265], [-0.02, 0.32]]] as P2[][]) poli(P, q.map(([a, b]): P2 => [a, g + b]), 0.058, NEGRO); });
  };
  triangulo(195.1, 209.3, [203.7, 224], 1.45, true); triangulo(154.0, 192.6, [109.1, 167], 1.35, false);
  // Hito amarillo y negro de la cuneta.
  { const x = 185.4, z = 199.2, y = suelo(x, z); m.con(MAT.plastico, () => { for (const [a, b, c] of [[-0.2, 0.5, '#d9a62c'], [0.5, 0.68, NEGRO], [0.68, 0.85, '#d9a62c']] as [number, number, string][]) tubo(m, [[x, y + a, z], [x, y + b, z]], 0.055, c, 8); }); cruz(x, z, 0.06); }

  // ---- Postes de luz y sus cables ----
  const poste = (x: number, z: number, h: number, r: number, madera: boolean) => { const y = suelo(x, z); m.con(madera ? MAT.madera : MAT.hormigon, () => tubo(m, [[x, y - 0.4, z], [x, y + h, z]], r, madera ? '#5f5347' : '#a7a49c', 8, r * 0.72)); cruz(x, z); return y + h; };
  const luz = (x: number, z: number, y: number, h: P2) => { const P = hacia(x, z, h); T([P.en(0, y - 0.5, 0), P.en(0, y - 0.25, 0.5), P.en(0, y - 0.18, 1.1)], 0.025, GRIS); m.con(MAT.metal, () => P.caja(m, -0.1, 0.1, y - 0.24, y - 0.14, 1.05, 1.5, '#8d9296')); };
  { const a = poste(192.2, 197.4, 8.2, 0.13, false), b = poste(192.9, 197.9, 8, 0.11, true), c = poste(159.9, 177.2, 8.6, 0.14, false), d = poste(159.1, 176.8, 7.2, 0.11, true), e = poste(140.6, 159.2, 7.6, 0.11, true);
    luz(192.2, 197.4, a, [188, 204]); luz(159.9, 177.2, c, [157, 184]); cable([192.9, b - 0.2, 197.9], [159.9, c - 0.2, 177.2], 0.7); cable([159.1, d - 0.15, 176.8], [140.6, e - 0.15, 159.2], 0.5); cable([159.9, c - 0.35, 177.2], [140.6, e - 0.3, 159.2], 0.55); }

  // Montón de grava junto a la cuneta: cono bajo de contorno desigual.
  { const X = 150.9, Z = 190.9, n = 18, p = (k: number, f: number): V3 => { const a = (k / n) * 6.2832, r = (1.75 + 0.45 * azar((k % n) * 3.1)) * f, x = X + Math.cos(a) * r * 1.25, z = Z + Math.sin(a) * r; return [x, suelo(x, z) - 0.05 + 0.8 * (1 - f) ** 1.15 * (0.92 + 0.16 * azar((k % n) * 7 + f)), z]; };
    m.con(MAT.tierra, () => { for (const [a, b] of [[1, 0.66], [0.66, 0.33], [0.33, 0.02]]) for (let k = 0; k < n; k++) m.quad(p(k, a), p(k + 1, a), p(k + 1, b), p(k, b), matiz('#a9a69e', azar(k * 5 + a), 0.06), ARRIBA); }); segs.push([X - 1.5, Z, X + 1.5, Z]); }

  // ---- Delante de la casa 002400300: ribazo de piedra, mesa del jardín y asfalto viejo ante el portón ----
  ribazo(suelo, m);
  { const x = 205, z = 210.6, y = suelo(x, z); m.con(MAT.piedra, () => { tubo(m, [[x, y - 0.1, z], [x, y + 0.62, z]], 0.15, '#a89c84', 8, 0.13); const P = frente([x - 0.7, z - 0.5], [x + 0.7, z + 0.5]); P.caja(m, 0, P.L, y + 0.62, y + 0.7, -0.32, 0.32, '#9f9582'); }); segs.push([x - 0.6, z - 0.4, x + 0.6, z + 0.4]); }
  // Caja blanca del contador, en la esquina del camino.
  { const P = hacia(198.7, 208.3, [203.7, 222.7]), y = suelo(198.7, 208.3); m.con(MAT.hormigon, () => P.caja(m, -0.24, 0.24, y - 0.2, y + 1.15, -0.14, 0.14, '#c9c7c0')); m.con(MAT.plastico, () => P.caja(m, -0.17, 0.17, y + 0.65, y + 1.05, 0.14, 0.155, '#e4e3dc')); cruz(198.7, 208.3, 0.2); }
  // Contraventanas granates de sus tres ventanas.
  { const F = frente([198.5, 202], [206, 207.8]), y = suelo(202.2, 204.9) + 0.5, c = '#5c2a2c'; for (const [s, w] of [[3.1, 0.75], [5.6, 0.95], [8.05, 1.1]]) for (const v of [-1, 1]) { const a = s + v * (w / 2 + 0.27); m.con(MAT.madera, () => { F.caja(m, a - 0.22, a + 0.22, y + 0.98, y + 2.07, 0.02, 0.065, c); for (const h of [1.12, 1.86]) F.caja(m, a - 0.22, a + 0.22, y + h, y + h + 0.07, 0.06, 0.08, '#4c2023'); }); } }

  // Escalones de la puerta: cuatro peldaños pardos que se abren hacia el jardín.
  { const F = frente([198.5, 202], [206, 207.8]), y = suelo(199.6, 203.6); for (let k = 0; k < 4; k++) { const q = 3 - k, h = 0.15 * (k + 1); m.con(MAT.barro, () => F.caja(m, Math.max(-0.35, 0.2 - q * 0.18), 1.6 + q * 0.26, y - 0.8, y + h, 0.01, 0.5 + q * 0.33, matiz('#80695a', azar(k * 3), 0.08).getStyle())); } const a = F.en(-0.4, 0, 0.6), b = F.en(2.2, 0, 0.6); segs.push([a[0], a[2], b[0], b[2]]); }

  casita(suelo, m, segs, u, T);
  carretera45(suelo, m, segs, u);
  // ---- Calle de Canales: postes finos y dos alambres sobre el muro de piedra seca, y poste de madera en la esquina ----
  { const l: P2[] = [[40.72, -71.4], [40.5, -66], [40.35, -61], [40.2, -55.8]], H = 1.3, pts: V3[] = []; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], n = 2; for (let i = k ? 1 : 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n + 0.16, z = a[1] + ((b[1] - a[1]) * i) / n; pts.push([x, suelo(x - 0.16, z) + H, z]); } }
    pts.forEach(([x, y, z], k) => T([[x, y - 0.3, z], [x + (azar(k * 9) - 0.5) * 0.08, y + 0.95, z]], 0.018, '#5b4a40', 4)); for (const h of [0.45, 0.85]) for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1]; T([[a[0], a[1] + h, a[2]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h - 0.04, (a[2] + b[2]) / 2], [b[0], b[1] + h, b[2]]], 0.005, '#6d6a66', 3); }
    const x = 40.95, z = -71.9, y = suelo(x, z); m.con(MAT.madera, () => { tubo(m, [[x, y + 0.6, z], [x + 0.08, y + 3, z - 0.05]], 0.06, '#8a8072', 7, 0.045); tubo(m, [[x + 0.1, y - 0.1, z + 1.47], [x + 0.1, y + 3.1, z + 0.1]], 0.035, '#7d7466', 6); }); }
}

/** Cabaña de troncos frente a Carretera 9: zócalo de hormigón, teja a dos aguas y porche blanco en la esquina de la calle. Cubierta medida en la foto aérea, con 0,45 m de vuelo supuestos. */
function casita(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[], { frente }: Util, T: (l: V3[], r: number, c: string, n?: number) => void) {
  // Paredes: O (oeste), N (norte, la esquina del porche), E (este), S (sur).
  const O: P2 = [-122.05, 4], N: P2 = [-116.8, -0.35], E: P2 = [-113.7, 3.15], S: P2 = [-118.95, 7.5], g = Math.max(...[O, N, E, S].map((p) => suelo(...p))), y0 = g + 0.62, al = y0 + 2.2, TR = '#3b2320', BL = '#eceae3';
  const largo = Math.hypot(N[0] - O[0], N[1] - O[1]), corto = Math.hypot(E[0] - N[0], E[1] - N[1]), cum = al + 1.15, PO = 2.2, PF = 1.5; // porche: 2,2 m a lo largo y 1,5 m de fondo
  // Reparto: s a lo largo del costado noroeste, desde O; t hacia el fondo.
  const U: P2 = [(N[0] - O[0]) / largo, (N[1] - O[1]) / largo], V: P2 = [(E[0] - N[0]) / corto, (E[1] - N[1]) / corto], q = (s: number, t: number): P2 => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t], a3 = (s: number, t: number, y: number): V3 => { const p = q(s, t); return [p[0], y, p[1]]; };
  const pared = (a: P2, b: P2) => frente(a, b); // de izquierda a derecha vista desde fuera
  m.con(MAT.hormigon, () => { const r = [O, S, E, N]; r.forEach((a, k) => { const F = pared(a, r[(k + 1) % 4]); F.plano(m, 0, F.L, g - 0.8, y0, 0, '#b1ada3'); }); m.quad(a3(0, 0, y0), a3(largo, 0, y0), a3(largo, corto, y0), a3(0, corto, y0), '#77604c', ARRIBA); });
  // Troncos: hiladas de 15 cm con la junta metida.
  const tronco = (a: P2, b: P2, alto = al) => { const F = pared(a, b); m.con(MAT.madera, () => { for (let y = y0, k = 0; y < alto - 0.01; y += 0.15, k++) { const t = Math.min(alto, y + 0.15), c = matiz(TR, azar(k * 3 + F.L), 0.1), d = (h: number, v: number) => [F.en(0, h, v), F.en(F.L, h, v)] as [V3, V3], [p0, p1] = d(y, 0), [r0, r1] = d(y + 0.035, 0.035), [s0, s1] = d(t - 0.03, 0.035), [w0, w1] = d(t, 0); m.quad(p0, p1, r1, r0, c, [F.nx, -0.8, F.nz]); m.quad(r0, r1, s1, s0, c, [F.nx, 0, F.nz]); m.quad(s0, s1, w1, w0, c, [F.nx, 0.8, F.nz]); } }); return F; };
  const ventana = (F: ReturnType<typeof pared>, s: number, w: number, b: number, h: number, cruz: boolean) => { m.con(MAT.madera, () => { F.caja(m, s - w / 2 - 0.08, s + w / 2 + 0.08, y0 + b - 0.08, y0 + b + h + 0.08, 0, 0.055, BL); }); m.con(MAT.vidrio, () => F.plano(m, s - w / 2, s + w / 2, y0 + b, y0 + b + h, 0.058, '#8d979b')); if (cruz) m.con(MAT.madera, () => { F.caja(m, s - 0.02, s + 0.02, y0 + b, y0 + b + h, 0.058, 0.07, BL); F.caja(m, s - w / 2, s + w / 2, y0 + b + h * 0.5 - 0.02, y0 + b + h * 0.5 + 0.02, 0.058, 0.07, BL); }); };
  // El costado visto desde la calle va de N (izquierda) a O (derecha); el porche ocupa sus primeros 2,2 m.
  const A = tronco(q(largo - PO, 0), O); ventana(A, 1.25, 0.62, 1.2, 0.5, false); ventana(A, 2.8, 0.62, 0.95, 0.95, true);
  tronco(O, S); tronco(S, E); const B = tronco(E, q(largo, PF)); ventana(B, B.L * 0.5, 0.6, 0.85, 1, true); tronco(q(largo, PF), q(largo - PO, PF)); tronco(q(largo - PO, PF), q(largo - PO, 0));
  // Porche: postes, barandilla de dos tablas y dintel blancos; tres peldaños de madera por el frente.
  m.con(MAT.madera, () => { for (const [s, t] of [[largo - PO + 0.06, 0.06], [largo - 0.06, 0.06], [largo - 0.06, PF - 0.06]]) { const F = pared(q(s + 0.06, t), q(s - 0.06, t)); F.caja(m, 0, F.L, y0, al, -0.06, 0.06, BL); }
    const F = pared(q(largo, 0.05), q(largo - PO, 0.05)); for (const h of [0.42, 0.85]) F.caja(m, 0.08, F.L - 0.08, y0 + h, y0 + h + 0.12, -0.02, 0.02, BL); F.caja(m, 0, F.L, al - 0.14, al, -0.05, 0.05, TR);
    const G = pared(q(largo - 0.05, PF), q(largo - 0.05, 0)); G.caja(m, 0, G.L, al - 0.14, al, -0.05, 0.05, TR); for (let k = 0; k < 3; k++) G.caja(m, 0.2, G.L - 0.15, y0 - 0.2 * (k + 1) - 0.05, y0 - 0.2 * (k + 1), 0.05 + k * 0.28, 0.35 + k * 0.28, '#6d4b36'); });
  // Hastiales y cubierta.
  for (const [a, b] of [[O, S], [E, N]] as [P2, P2][]) { const F = pared(a, b); m.con(MAT.madera, () => { const n = 7; for (let k = 0; k < n; k++) { const h = (f: number) => (F.L / 2) * f, f0 = k / n, f1 = (k + 1) / n, y = (f: number) => al + (cum - al) * f, c = matiz(TR, azar(k * 11 + F.x), 0.1); m.quad(F.en(h(f0), y(f0), 0.02), F.en(F.L - h(f0), y(f0), 0.02), F.en(F.L - h(f1), y(f1), 0.02), F.en(h(f1), y(f1), 0.02), c, [F.nx, 0, F.nz]); } }); }
  { const v = 0.45, pte = (cum - al) / (corto / 2), ya = al - v * pte, c = '#8a6856', M = corto / 2, faldon = (t0: number, d: number) => { const R = (s: number, t: number, y: number) => a3(s, t, y), n = V, h: V3 = [-d * n[0] * 0.4, 1, -d * n[1] * 0.4];
      m.con(MAT.teja, () => m.quad(R(-v, t0, ya + 0.09), R(largo + v, t0, ya + 0.09), R(largo + v, M, cum + 0.09), R(-v, M, cum + 0.09), c, h));
      m.con(MAT.madera, () => { m.quad(R(-v, t0, ya), R(largo + v, t0, ya), R(largo + v, M, cum), R(-v, M, cum), '#4a322a', [0, -1, 0]); m.quad(R(-v, t0, ya), R(largo + v, t0, ya), R(largo + v, t0, ya + 0.09), R(-v, t0, ya + 0.09), '#5a3a2e', [-d * n[0], 0, -d * n[1]]); for (const [s, w] of [[-v, -1], [largo + v, 1]]) m.quad(R(s, t0, ya - 0.03), R(s, M, cum - 0.03), R(s, M, cum + 0.09), R(s, t0, ya + 0.09), '#4a2e28', [U[0] * w, 0, U[1] * w]); }); };
    faldon(-v, 1); faldon(corto + v, -1); m.con(MAT.barro, () => tubo(m, [a3(-v, M, cum + 0.1), a3(largo + v, M, cum + 0.1)], 0.085, '#93705d', 8)); T([a3(0.02, -0.05, ya - 0.02), a3(0.02, -0.05, g)], 0.03, '#55504c'); }
  [O, S, E, N].forEach((a, k, r) => segs.push([...a, ...r[(k + 1) % 4]]));

  // Cancela negra: pilar de hormigón a la izquierda y pilar de piedra con musgo a la derecha (las hojas van en cierres.json).
  { const F = frente([-121.35, -12.95], [-120.95, -12.75]), y = suelo(-121.1, -12.8); m.con(MAT.hormigon, () => F.caja(m, 0, 0.42, y - 0.4, y + 1.6, -0.2, 0.2, '#a7a295')); segs.push([-121.35, -12.95, -120.95, -12.75]); }
  { const x = -123.5, z = -17.4, y = suelo(x, z), r: P2[] = [[x + 0.42, z - 0.1], [x - 0.1, z - 0.42], [x - 0.42, z + 0.1], [x + 0.1, z + 0.42]]; r.forEach((a, k) => { const Q = new Plano(a, r[(k + 1) % 4], y); Q.con(m, 2, () => Q.rect(m, 0, Q.L, -0.4, 1.46, 0, '#8d8673')); }); canto2(m, x, y + 1.43, z); segs.push([x - 0.32, z - 0.25, x + 0.32, z + 0.25]); }
  // Umbral de hormigón y farola parda de brazo curvo hacia la calle.
  { const l: P2[] = [[-123.3, -17.1], [-121.2, -13.1], [-120.4, -13.5], [-122.5, -17.5]], v = l.map(([x, z]): V3 => [x, suelo(x, z) + 0.09, z]); m.con(MAT.hormigon, () => { for (const [i, j, k] of ShapeUtils.triangulateShape(l.map((p) => new Vector2(...p)), [])) m.tri(v[i], v[j], v[k], '#b5b1a6', ARRIBA); }); }
  { const x = -116.9, z = -10.2, y = suelo(x, z), d: P2 = [0.78, -0.62], c = '#5a4638', L: V3[] = [[x, y - 0.3, z], [x, y + 5.6, z]]; for (let k = 1; k <= 7; k++) { const a = (k / 7) * 1.45; L.push([x + d[0] * 1.7 * (1 - Math.cos(a)), y + 5.6 + 1.5 * Math.sin(a), z + d[1] * 1.7 * (1 - Math.cos(a))]); } T(L, 0.065, c, 8); T([[x, y - 0.1, z], [x, y + 0.9, z]], 0.1, c, 8); const e = L[L.length - 1], F = frente([e[0] - d[0] * 0.1, e[2] - d[1] * 0.1], [e[0] + d[0] * 0.5, e[2] + d[1] * 0.5]); m.con(MAT.metal, () => F.caja(m, 0, F.L, e[1] - 0.09, e[1] + 0.05, -0.12, 0.12, c)); m.con(MAT.plastico, () => F.plano(m, 0.08, F.L - 0.06, e[1] - 0.12, e[1] - 0.09, 0.1, '#e8e2cc')); segs.push([x - 0.1, z, x + 0.1, z], [x, z - 0.1, x, z + 0.1]); }
}

/** Cabeza musgosa del pilar de piedra. */
function canto2(m: Malla, x: number, y: number, z: number) {
  const n = 9, p = (k: number, r: number, h: number): V3 => { const a = (k / n) * 6.2832, w = r * (0.88 + 0.24 * azar((k % n) * 5.3)); return [x + Math.cos(a) * w * 1.1, y + h, z + Math.sin(a) * w]; };
  m.con(MAT.barro, () => { for (const [r0, h0, r1, h1] of [[0.42, -0.04, 0.4, 0.04], [0.4, 0.04, 0.27, 0.1], [0.27, 0.1, 0.01, 0.12]]) for (let k = 0; k < n; k++) m.quad(p(k, r0, h0), p(k + 1, r0, h0), p(k + 1, r1, h1), p(k, r1, h1), matiz(k % 3 ? '#66683f' : '#7d7762', azar(k * 3 + r0), 0.1), [Math.cos(((k + 0.5) / n) * 6.2832) * (h1 > 0.1 ? 0.3 : 1), h1 > 0.1 ? 1 : 0.2, Math.sin(((k + 0.5) / n) * 6.2832) * (h1 > 0.1 ? 0.3 : 1)]); });
}

/** Peñas del ribazo: bloques facetados y desiguales, medio enterrados y agrupados en afloramientos, con musgo arriba. */
function ribazo(suelo: (x: number, z: number) => number, m: Malla) {
  const L = PIE.slice(1).map((b, k) => Math.hypot(b[0] - PIE[k][0], b[1] - PIE[k][1])), total = L.reduce((a, b) => a + b, 0);
  const en = (u: number, d: number): P2 => { let k = 0; while (k < L.length - 1 && u > L[k]) u -= L[k++]; const [a, b] = [PIE[k], PIE[k + 1]], ux = (b[0] - a[0]) / L[k], uz = (b[1] - a[1]) / L[k]; return [a[0] + ux * u + uz * d, a[1] + uz * u - ux * d]; };
  const pena = (x: number, z: number, r: number, n: number) => {
    const A = 8, giro = azar(n * 3.1) * 6.28, lx = r * (1.05 + 0.6 * azar(n * 5.7)), lz = r * (0.7 + 0.35 * azar(n * 2.3)), H = r * (0.45 + 0.7 * azar(n * 8.9)), y = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => suelo(x + 0.4 * Math.cos(k * 0.7854), z + 0.4 * Math.sin(k * 0.7854))), suelo(x, z)) - 0.24 * r - 0.03, ix = (azar(n * 1.9) - 0.5) * 0.5, iz = (azar(n * 4.7) - 0.5) * 0.5, base = matiz(['#5a5346', '#665d4d', '#4f4a3f', '#6e6553'][n % 4], azar(n * 6.1), 0.08), musgo = matiz(['#5a622c', '#4b5729', '#6a6a33'][n % 3], azar(n * 7.3), 0.1);
    const p = (k: number, f: number, h: number, a: number): V3 => { const q = ((k % A) / A) * 6.2832, w = f * (0.72 + 0.5 * azar(n * 11 + (k % A) * 3 + a)), dx = Math.cos(q) * lx * w, dz = Math.sin(q) * lz * w, X = dx * Math.cos(giro) - dz * Math.sin(giro), Z = dx * Math.sin(giro) + dz * Math.cos(giro); return [x + X, y + h * (0.8 + 0.4 * azar(n * 13 + (k % A) * 7 + a)) + X * ix + Z * iz, z + Z]; };
    const cara = (a: V3, b: V3, c: V3, col: typeof base, mt: number) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let N: V3 = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...N) || 1; const fuera = N[0] * ((a[0] + b[0] + c[0]) / 3 - x) + N[2] * ((a[2] + b[2] + c[2]) / 3 - z) + N[1] * 0.3 * r; N = N.map((v) => (v / l) * (fuera < 0 ? -1 : 1)) as V3; { const rx = (a[0] + b[0] + c[0]) / 3 - x, rz = (a[2] + b[2] + c[2]) / 3 - z, q = Math.hypot(rx, rz) || 1; N = [N[0] + (0.7 * rx) / q, N[1], N[2] + (0.7 * rz) / q]; } m.con(mt, () => m.tri(a, b, c, col, N)); };
    const verde = azar(n * 9.7) < 0.86, T: V3 = [x, y + H, z];
    for (let k = 0; k < A; k++) { const a0 = p(k, 1, -0.45 * r, 0), b0 = p(k + 1, 1, -0.45 * r, 0), a1 = p(k, 0.92, H * 0.55, 1), b1 = p(k + 1, 0.92, H * 0.55, 1), a2 = p(k, 0.5, H * 0.95, 2), b2 = p(k + 1, 0.5, H * 0.95, 2), g = verde && azar(n * 17 + k) < 0.85;
      cara(a0, b0, b1, base, MAT.piedra); cara(a0, b1, a1, base, MAT.piedra); cara(a1, b1, b2, g ? musgo : base, g ? MAT.barro : MAT.piedra); cara(a1, b2, a2, g ? musgo : base, g ? MAT.barro : MAT.piedra); cara(a2, b2, T, verde ? musgo : base, verde ? MAT.barro : MAT.piedra); }
  };
  // Afloramientos: centro a lo largo del ribazo, anchura, altura en el talud (metros desde el pie) y número de piedras.
  let n = 0; for (const [c, w, d, k] of [[0.38, 2, 1.3, 26], [0.52, 2.4, 1.45, 40], [0.64, 1.5, 1.6, 20], [0.55, 2.4, 0.75, 16], [0.8, 0.9, 1.25, 13], [0.93, 0.8, 0.9, 12]]) for (let i = 0; i < k; i++, n++) { const g = (azar(n * 1.31) + azar(n * 2.17) + azar(n * 3.77)) / 1.5 - 1, [x, z] = en(Math.max(0.2, Math.min(total - 0.2, c * total + g * w)), Math.max(0.15, d + (azar(n * 4.9) - 0.5) * 0.75)); pena(x, z, 0.09 + 0.21 * azar(n * 6.7) ** 1.7, n); }
}
