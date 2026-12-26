/** Ermita de Santa María (románica, en lo alto); la de San Vitores está en ../sanvitores.ts.
 *  Planta, alzado sur y sección a escala de la ficha de Románico Digital (Fundación Santa María la Real); colores, bancos, poyos y tejado, de la foto de dron
 *  de Wikimedia Commons (julio de 2025, CC BY-SA 4.0). Giro y sitio, del Catastro y la ortofoto. El orden de los canecillos y las tallas menudas son estimados. */
import type { Color } from 'three';
import { MAT, type Malla, type V3 } from '../malla';
import type { Segmento } from '../edificios';
import { teja } from '../carpinteria';
import { corre } from './cantera';
import { entornoErmita } from './entorno';
import { al, arco, cuadro, esfera, LABRADA, obra, type P2, Plano, tono, torno, tubo, vano } from './obra';

type Suelo = (x: number, z: number) => number;
type C = Color | string;
/** Sillería vieja de aparejo.ts: hiladas y piezas desiguales, cada una con su color. */
const VIEJA = 54, HUECO = '#1d1a18', ARR: V3 = [0, 1, 0];
const SUR = '#a19184', NORTE = '#8b816f', OESTE = '#969084', PIEZAS = ['#a89678', '#a4907a', '#ad986f', '#9a958b', '#a6846c', '#b0a389'], CONTRA = ['#8f8b7e', '#827f78', '#989181', '#8a887e'];

/** Tabla entre dos puntos: `w` es medio ancho (vector) y `g` medio grueso (vector). */
function tabla(m: Malla, a: V3, b: V3, w: V3, g: V3, c: C) {
  const q = (o: V3, i: number, j: number): V3 => [o[0] + w[0] * i + g[0] * j, o[1] + w[1] * i + g[1] * j, o[2] + w[2] * i + g[2] * j], x: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  for (const j of [-1, 1]) m.quad(q(a, -1, j), q(b, -1, j), q(b, 1, j), q(a, 1, j), c, [g[0] * j, g[1] * j, g[2] * j]);
  for (const i of [-1, 1]) m.quad(q(a, i, -1), q(b, i, -1), q(b, i, 1), q(a, i, 1), c, [w[0] * i, w[1] * i, w[2] * i]);
  m.quad(q(a, -1, -1), q(a, 1, -1), q(a, 1, 1), q(a, -1, 1), c, [-x[0], -x[1], -x[2]]); m.quad(q(b, -1, -1), q(b, 1, -1), q(b, 1, 1), q(b, -1, 1), c, x);
}

type Modelo = { asiento: number; respaldo: number; tabla: number; c: string; pata: string; r: number; medias: number; placa?: [number, number, number] };
/** Banco de tubo curvado: P mira hacia donde mira quien se sienta, `s` es el centro y `v` el pie trasero. Cada pata baja hasta su suelo. */
function banco(m: Malla, P: Plano, s: number, w: number, v: number, suelo: Suelo, o: Modelo) {
  const x0 = s - w / 2 + 0.07, x1 = s + w / 2 - 0.07, g = (a: number, b: number) => { const p = P.en(a, 0, b); return suelo(p[0], p[2]); };
  const y = (g(x0, v) + g(x1, v) + g(x0, v + 0.55) + g(x1, v + 0.55)) / 4, q = (a: number, h: number, b: number): V3 => { const p = P.en(a, 0, v + b); return [p[0], y + h, p[2]]; }, U = P.u, N = P.n;
  const slat = (h: number, b: number, inc: number, an: number, k: number) => {
    const W: V3 = [N[0] * Math.cos(inc) * an, Math.sin(inc) * an, N[2] * Math.cos(inc) * an], G: V3 = [-N[0] * Math.sin(inc) * 0.014, Math.cos(inc) * 0.014, -N[2] * Math.sin(inc) * 0.014];
    tabla(m, q(s - w / 2, h, b), q(s + w / 2, h, b), W, G, tono(o.c, al(k * 3.7 + s), 0.16));
    // Tornillos, uno por apoyo, en la cara que se toca.
    const lado = inc > 1 ? -1 : 1;
    for (const e of [x0, x1]) { const p = q(e, h, b), r = 0.011, f = (i: number, j: number): V3 => [0, 1, 2].map((n) => p[n] + G[n] * 1.25 * lado + U[n] * r * i + (W[n] / an) * r * j) as V3; m.quad(f(-1, 0), f(0, -1), f(1, 0), f(0, 1), '#c9ccca', [G[0] * lado, G[1] * lado, G[2] * lado]); }
  };
  m.con(o.tabla > 0.1 ? MAT.madera : MAT.metal, () => {
    for (let k = 0; k < o.asiento; k++) slat(0.435 - 0.02 * Math.sin((k / (o.asiento - 1)) * Math.PI), 0.1 + ((k + 0.5) * 0.43) / o.asiento, 0.04, o.tabla / 2, k);
    for (let k = 0; k < o.respaldo; k++) { const f = (k + 0.5) / o.respaldo; slat(0.53 + 0.36 * f, 0.055 - 0.13 * f, Math.PI / 2 + 0.34, o.tabla / 2, k + 9); }
  });
  m.con(MAT.metal, () => {
    for (const e of [x0, x1]) {
      const A = g(e, v + 0.6) - y, D = g(e, v - 0.14) - y;
      tubo(m, [q(e, A - 0.05, 0.6), q(e, 0.36, 0.54), q(e, 0.55, 0.51), q(e, 0.635, 0.44), q(e, 0.665, 0.33), q(e, 0.655, 0.16), q(e, 0.61, 0.03)], o.r, o.pata, 7);
      tubo(m, [q(e, D - 0.05, -0.14), q(e, 0.24, -0.02), q(e, 0.4, 0.05), q(e, 0.52, 0.045), q(e, 0.92, -0.1)], o.r, o.pata, 7); tubo(m, [q(e, 0.4, 0.05), q(e, 0.405, 0.3), q(e, 0.41, 0.53)], o.r * 0.8, o.pata, 6);
      for (const [h, b] of [[A, 0.6], [D, -0.14]]) tabla(m, q(e - 0.035, h + 0.006, b), q(e + 0.035, h + 0.006, b), [N[0] * 0.035, 0, N[2] * 0.035], [0, 0.006, 0], o.pata);
    }
    // Escuadras curvas intermedias que unen asiento y respaldo.
    for (let k = 1; k <= o.medias; k++) { const e = x0 + ((x1 - x0) * k) / (o.medias + 1); tubo(m, [q(e, 0.41, 0.5), q(e, 0.4, 0.14), q(e, 0.42, 0.05), q(e, 0.5, 0.035), q(e, 0.88, -0.09)], o.r * 0.7, o.pata, 6); }
  });
  if (o.placa) { const [a, l, h] = o.placa; m.con(MAT.plastico, () => { const f = (k: number, t: number): V3 => q(a + k * l, 0.8 + t * h, -0.012 - t * h * 0.36); m.quad(f(-0.5, -0.5), f(0.5, -0.5), f(0.5, 0.5), f(-0.5, 0.5), '#dfe1dc', N); }); }
}

export function santaMaria(m: Malla, d: Malla, suelo: Suelo, segs: Segmento[]) {
  // Origen en la esquina suroeste, sobre la línea del cuerpo de la portada. s crece hacia el este y v hacia el sur.
  const A: P2 = [-121.98, -296.68], B: P2 = [-97.1, -304.24], Z = new Plano(A, B, 0), O = obra(m, d), c = 10.1, y = (() => { const p = Z.en(c, 0, 0.8); return suelo(p[0], p[2]) + 0.03; })();
  const P = new Plano(A, B, y, y - 0.1), L = P.L, LE = 8.05, RE = -0.25, AL = 4.28, AC = 4.52, CU = 6.25, w = (s: number, v: number): P2 => { const p = P.en(s, 0, v); return [p[0], p[2]]; };
  const F: P2[] = [w(0, RE), w(LE, RE), w(LE, 0), w(L, 0), w(L, -7.55), w(18, -7.55), w(18, -8.97), w(0.1, -9.35)];
  const plano = (a: P2, b: P2) => new Plano(w(...a), w(...b), y, y - 0.1), OE = plano([0.1, -9.35], [0, RE]), NN = plano([18, -8.97], [0.1, -9.35]), QU = plano([18, -7.55], [18, -8.97]), NC = plano([L, -7.55], [18, -7.55]), ES = plano([L, 0], [L, -7.55]);
  const seg = (a: P2, b: P2) => { segs.push([...w(...a), ...w(...b)]); }, cajaSeg = (s0: number, s1: number, v0: number, v1: number) => { seg([s0, v0], [s1, v0]); seg([s1, v0], [s1, v1]); seg([s1, v1], [s0, v1]); seg([s0, v1], [s0, v0]); };
  const R = [1.7, 1.435, 1.17, 0.745], HO = [0, -0.27, -0.54, -0.81], PU = -1.05, HA = 1.58; // radios y honduras de cada escalón de la portada
  seg([0, RE], [LE, RE]); seg([LE, RE], [LE, 0]); seg([LE, 0], [c - R[0], 0]); seg([c - R[0], 0], [c - R[3], HO[3]]); seg([c - R[3], HO[3]], [c + R[3], HO[3]]); seg([c + R[3], HO[3]], [c + R[0], 0]); seg([c + R[0], 0], [L, 0]); for (let k = 3; k < 8; k++) segs.push([...F[k], ...F[(k + 1) % 8]]);

  // ---------- muros ----------
  const W1 = [5.35, 6.35, 2.66, 4.02], W2 = [14.3, 15.3, 2.46, 3.82], W3 = [23.05, 23.85, 1.8, 3.35], r4 = (q: number[]) => cuadro(q[0], q[1], q[2], q[3]);
  P.con(m, VIEJA, () => {
    P.pano(m, cuadro(0, LE, -3, AL), [r4(W1)], RE, SUR); P.pano(m, cuadro(LE, 17.95, -3, AL), [vano(c, R[0] * 2, -2.9, HA + R[0], 30), r4(W2)], 0, SUR); P.pano(m, cuadro(17.95, L, -3, AL), [r4(W3)], 0, '#a0988c');
    m.quad(P.en(LE, -3, RE), P.en(LE, -3, 0), P.en(LE, AL, 0), P.en(LE, AL, RE), SUR, P.dir(-1, 0, 0));
  });
  { const v = cuadro(4.33, 4.67, 1.2, 1.8); OE.con(m, VIEJA, () => OE.pano(m, cuadro(0, OE.L, -3, AL), [v], 0, OESTE, 0.3)); OE.con(m, MAT.vidrio, () => OE.fondo(m, v, -0.28, HUECO)); O.reja(OE, 4.36, 4.64, 1.22, 1.78, -0.16, 0.12, [1.5], '#2b2826', 0.008);
    OE.con(m, LABRADA, () => { for (const [e, f, g, h] of [[4.1, 4.9, 1.8, 2.02], [4.14, 4.86, 1.02, 1.2], [4.12, 4.33, 1.2, 1.8], [4.67, 4.86, 1.2, 1.8]]) OE.caja(m, e, f, g, h, -0.02, 0.012, '#aba89f', 0.01); }); }
  for (const Q of [NN, QU, NC]) Q.con(m, VIEJA, () => Q.rect(m, 0, Q.L, -3, AL, 0, NORTE));
  const PI = 3.85; ES.con(m, VIEJA, () => ES.fondo(m, [[0, -3], [ES.L, -3], [ES.L, AC], [PI, CU - 0.1], [0, AC]], 0, '#a29680'));
  // Ventanas abocinadas del sur: dintel plano, derrame inclinado y reja al fondo.
  for (const [q, z, luz, h] of [[W1, RE, 0.66, 0.42], [W2, 0, 0.6, 0.42], [W3, 0, 0.24, 0.38]] as [number[], number, number, number][]) {
    const [a, b, h0, h1] = q, k = (a + b) / 2, i0 = k - luz / 2, i1 = k + luz / 2, g0 = h0 + 0.2, z1 = z - h;
    P.con(m, LABRADA, () => {
      m.quad(P.en(a, h1, z), P.en(b, h1, z), P.en(i1, h1, z1), P.en(i0, h1, z1), '#8f8470', [0, -1, 0]); m.quad(P.en(a, h0, z), P.en(b, h0, z), P.en(i1, g0, z1), P.en(i0, g0, z1), '#a59a86', ARR);
      m.quad(P.en(a, h0, z), P.en(i0, g0, z1), P.en(i0, h1, z1), P.en(a, h1, z), '#ab9c84', P.dir(1, 0, 0.3)); m.quad(P.en(b, h0, z), P.en(i1, g0, z1), P.en(i1, h1, z1), P.en(b, h1, z), '#a3967f', P.dir(-1, 0, 0.3));
      // Dintel, alféizar y jambas de piezas grandes, apenas despegadas del muro.
      P.caja(m, a - 0.22, b + 0.26, h1, h1 + 0.23, z - 0.02, z + 0.012, '#b9ac93', 0.012); P.caja(m, a - 0.16, b + 0.12, h0 - 0.2, h0, z - 0.02, z + 0.016, '#a69a86', 0.012);
      for (const [e, D] of [[a, -1], [b, 1]]) { let t = h0; for (let n = 0; t < h1 - 0.05; n++) { let u = Math.min(h1, t + 0.34 + 0.16 * al(n * 3 + e)); if (h1 - u < 0.12) u = h1; const l = 0.2 + 0.24 * al(n * 7.1 + e); P.caja(m, D < 0 ? e - l : e, D < 0 ? e : e + l, t + 0.006, u - 0.006, z - 0.02, z + 0.01, tono(PIEZAS[(n + (D > 0 ? 2 : 0)) % 6], al(n + e), 0.12), 0.01); t = u; } }
    });
    P.con(m, MAT.vidrio, () => P.rect(m, i0, i1, g0, h1, z1 - 0.03, HUECO)); O.reja(P, i0 + 0.03, i1 - 0.03, g0, h1, z1 + 0.05, 0.11, [g0 + (h1 - g0) / 3, g0 + ((h1 - g0) * 2) / 3], '#2b2826', 0.008);
  }
  // Hornacina cegada con su arquillo, a la derecha de la nave.
  { const s = 19.05, h = 2.28, r = 0.3; P.con(m, LABRADA, () => { P.fondo(m, vano(s, r * 2, 1.86, h + r, 10), 0.004, '#8b8273'); for (const g of [-1, 1]) for (const k of [0, 1]) P.caja(m, g < 0 ? s - r - 0.2 : s + r, g < 0 ? s - r : s + r + 0.2, 1.86 + k * 0.21, 2.06 + k * 0.21, -0.02, 0.012, PIEZAS[(k + g + 2) % 6], 0.008); }); O.rosca(P, s, h, r, 0.15, 0.014, 5, PIEZAS, { junta: 0.012, bisel: 0.006 }); }

  // ---------- cornisas: de gola en la nave y achaflanada sobre canecillos en la cabecera norte ----------
  corre(m, F, [[0, 0], [0.03, 0], [0.05, 0.03], [0.1, 0.07], [0.15, 0.13], [0.165, 0.15], [0.165, 0.23], [0, 0.24]], y + AL, '#a9a292', LABRADA, y - 1, [3, 4, 5]); corre(m, F, [[0, 0], [0.06, 0], [0.24, 0.13], [0.24, 0.23], [0, 0.24]], y + AL, '#9f9a8b', LABRADA, y - 1, [0, 1, 2, 3, 6, 7]);
  ES.con(m, LABRADA, () => ES.moldura(m, [[-0.17, AC - 0.02], [PI, CU - 0.04], [ES.L + 0.24, AC - 0.02]], [[0, -0.2], [0.05, -0.2], [0.17, -0.09], [0.17, 0.03], [0, 0.03]], '#bbb5a6', { tapas: true }));
  // Canecillos románicos de la cabecera: las tallas que describe la ficha, en orden estimado.
  NC.con(m, LABRADA, () => {
    const n = 11, K = '#9d907a', K2 = '#8b806d', an = 0.1, base = AL - 0.31, e = (s: number, h: number, v: number) => NC.en(s, base + h, v);
    const perfil = (s: number, q: P2[]) => { for (let i = 0; i + 1 < q.length; i++) { const [v0, h0] = q[i], [v1, h1] = q[i + 1]; m.quad(e(s - an, h0, v0), e(s + an, h0, v0), e(s + an, h1, v1), e(s - an, h1, v1), K, NC.dir(0, -(v1 - v0), h1 - h0)); } for (const g of [-1, 1]) for (let i = 0; i + 1 < q.length; i++) m.tri(e(s + an * g, 0.31, 0), e(s + an * g, q[i][1], q[i][0]), e(s + an * g, q[i + 1][1], q[i + 1][0]), K2, NC.dir(g, 0, 0)); };
    const nacela: P2[] = [[0, 0], [0.05, 0.02], [0.08, 0.09], [0.14, 0.17], [0.23, 0.22], [0.25, 0.26], [0.25, 0.31]], corto: P2[] = [[0, 0], [0.09, 0.03], [0.11, 0.15], [0.2, 0.24], [0.22, 0.31]];
    const cara = (s: number, barba: number, lengua: boolean) => { const r = 0.092, h = 0.165, v = 0.15, H = base + h; esfera(m, e(s, h, v), r, K, 9); for (const g of [-1, 1]) { esfera(m, e(s + g * r * 0.38, h + r * 0.25, v + r * 0.86), r * 0.17, K2, 5); NC.caja(m, s + (g < 0 ? -r * 0.75 : r * 0.1), s + (g < 0 ? -r * 0.1 : r * 0.75), H + r * 0.42, H + r * 0.62, v + r * 0.4, v + r * 0.96, K); } NC.caja(m, s - r * 0.15, s + r * 0.15, H - r * 0.2, H + r * 0.4, v + r * 0.6, v + r * 1.14, K, 0.004); NC.caja(m, s - r * 0.4, s + r * 0.4, H - r * 0.52, H - r * 0.36, v + r * 0.5, v + r * 0.93, '#4d463b'); if (barba) for (let i = -2; i <= 2; i++) tubo(m, [e(s + i * r * 0.3, h - r * 0.55, v + r * 0.72), e(s + i * r * 0.36, h - r * 0.55 - barba, v + r * 0.42)], r * 0.2, K, 5, r * 0.07); if (lengua) NC.caja(m, s - r * 0.16, s + r * 0.16, H - r * 0.95, H - r * 0.42, v + r * 0.75, v + r * 1.02, K2, 0.004); };
    const animal = (s: number, bola: boolean) => { esfera(m, e(s, 0.17, 0.16), 0.085, K, 9); tubo(m, [e(s, 0.16, 0.2), e(s, 0.11, 0.33)], 0.055, K, 7, 0.036); for (const g of [-1, 1]) { tubo(m, [e(s + g * 0.055, 0.22, 0.14), e(s + g * 0.075, 0.31, 0.12)], 0.026, K, 5, 0.006); esfera(m, e(s + g * 0.04, 0.2, 0.235), 0.013, K2, 5); } if (bola) esfera(m, e(s, 0.075, 0.34), 0.04, K2, 8); };
    for (let k = 0; k < n; k++) {
      const s = 0.42 + ((NC.L - 0.72) * k) / (n - 1); perfil(s, k % 10 ? corto : nacela);
      if (k === 1) animal(s, false); if (k === 3) animal(s, true); if (k === 2) cara(s, 0.11, false); if (k === 8) cara(s, 0, true); if (k === 9) cara(s, 0.14, false);
      if (k === 5) { cara(s, 0, false); for (const g of [-1, 1]) tubo(m, [e(s, 0.12, 0.24), e(s + g * 0.04, 0.05, 0.26), e(s + g * 0.085, 0.07, 0.25)], 0.012, K, 5, 0.004); }
      if (k === 4) for (const [a, h] of [[-0.045, 0.17], [0.045, 0.17], [0, 0.08]]) esfera(m, e(s + a, h, 0.17), 0.045, K, 8);
      if (k === 6) for (const h of [0.08, 0.19]) tubo(m, [e(s - an, h, 0.15 + h * 0.3), e(s + an, h, 0.15 + h * 0.3)], 0.052, K, 9);
      if (k === 7) { const q: P2[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; q.forEach((a, i) => { const b = q[(i + 1) % 4]; m.tri(e(s + a[0] * 0.08, 0.15 + a[1] * 0.08, 0.12), e(s + b[0] * 0.08, 0.15 + b[1] * 0.08, 0.12), e(s, 0.12, 0.3), K, NC.dir(a[0] + b[0], a[1] + b[1], 1)); }); }
    }
  });

  // ---------- contrafuertes góticos de sillares grandes, con remate en talud ----------
  const contra = (Q: Plano, s0: number, s1: number, v: number, hf: number, hm: number, sem: number) => Q.con(m, LABRADA, () => {
    let h = -1.5; for (let k = 0; h < hf - 0.02; k++) {
      let t = h < -0.1 ? Math.min(0.1, h + 0.5) : h + 0.3 + 0.16 * al(k * 3.1 + sem); if (t > hf - 0.2) t = hf;
      const co = k % 2 ? [s0, s1] : [s0, s0 + (s1 - s0) * (0.38 + 0.26 * al(k + sem)), s1], z = h < -0.05 ? 0.05 : 0;
      for (let i = 0; i + 1 < co.length; i++) Q.caja(m, co[i] - (i ? 0 : z), co[i + 1] + (i + 2 < co.length ? 0 : z), h + 0.005, t - 0.005, -0.1, v + z - 0.012 * al(k * 5 + i + sem), tono(CONTRA[Math.floor(al(k * 7.3 + i * 3 + sem) * 4)], al(k + i * 9 + sem), 0.16), 0.018);
      h = t;
    }
    // Dos losas inclinadas con goterón.
    const K = '#8f938a', losa = (h0: number, v0: number, h1: number, v1: number) => { const q = (s: number, f: number, e: number) => Q.en(s, h0 + (h1 - h0) * f + e, v0 + (v1 - v0) * f), a = s0 - 0.04, b = s1 + 0.04; m.quad(q(a, 0, 0.09), q(b, 0, 0.09), q(b, 1, 0.09), q(a, 1, 0.09), K, Q.dir(0, 1, 0.6)); m.quad(q(a, 0, 0), q(b, 0, 0), q(b, 0, 0.09), q(a, 0, 0.09), K, Q.n); m.quad(q(a, 0, 0), q(b, 0, 0), Q.en(b, h0, v0 - 0.12), Q.en(a, h0, v0 - 0.12), K, [0, -1, 0]); for (const [s, g] of [[a, -1], [b, 1]]) m.quad(q(s, 0, 0), q(s, 0, 0.09), q(s, 1, 0.09), Q.en(s, h0, v1), K, Q.dir(g, 0, 0)); };
    const mh = (hf + hm) / 2; losa(hf, v + 0.05, mh, v * 0.48); losa(mh - 0.04, v * 0.56, hm, -0.02);
  });
  contra(P, L - 0.62, L + 0.01, 0.64, 3.68, 4.2, 3); cajaSeg(L - 0.62, L, 0, 0.64); contra(NC, -0.01, 0.62, 0.6, 3.5, 3.88, 11); cajaSeg(L - 0.62, L, -7.55, -8.15); contra(NC, L - 21.96, L - 21.36, 0.62, 2.95, 3.55, 23); cajaSeg(21.36, 21.96, -7.55, -8.17);
  // Falta un sillar en el encuentro del contrafuerte sureste con el muro.
  P.con(m, MAT.vidrio, () => m.quad(P.en(L - 0.626, 2.82, 0.03), P.en(L - 0.626, 2.86, 0.24), P.en(L - 0.626, 3.2, 0.2), P.en(L - 0.626, 3.22, 0.02), '#2a2822', P.dir(-1, 0, 0)));

  // ---------- portada: tres arquivoltas sobre columnas, arco de la puerta y chambrana de puntas de diamante ----------
  const dov = (sem: number, por = 3) => (k: number): C => { const q = Math.floor(k / por); return tono(['#b9ad96', '#b3a48b', '#bda98a', '#a9a08f', '#c1b49c'][Math.floor(al(q * 3.7 + sem) * 5)], al(q * 1.9 + sem), 0.14); };
  const medio = (r: number, n = 39) => arco(c, HA, r, Math.PI, 0, n), giro = (v: number, w0: number, r: number, a0: number, a1: number, n = 5): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [v + Math.cos(a) * r, w0 - Math.sin(a) * r]; }), Q2 = Math.PI / 2, f = 0.265;
  P.con(m, LABRADA, () => {
    // Externa: un baquetón grueso en la arista.
    P.moldura(m, medio(R[1]), [[-0.27, 0], [-0.15, 0], [-0.145, -0.015], ...giro(-0.065, 0.055, 0.075, Math.PI * 0.95, -Q2 * 0.9, 7), [-0.012, 0.15], [0, 0.155], [0, f + 0.01]], dov(1), { suave: true });
    // Interiores: haces de tres boceles.
    for (const k of [1, 2]) { const v = HO[k]; P.moldura(m, medio(k === 2 ? R[2] - f : R[2]), [[v - 0.27, 0], [v - 0.225, 0], ...giro(v - 0.175, 0.02, 0.045, Math.PI, 0.2, 4), ...giro(v - 0.06, 0.06, 0.055, Math.PI * 0.9, -0.5, 6), ...giro(v - 0.02, 0.175, 0.045, Q2, -Q2, 5), [v, 0.225], [v, f + 0.01]], dov(k * 5 + 2), { suave: true }); }
    // Arco de la puerta, con un bocel en la arista.
    P.moldura(m, medio(R[3]), [[PU - 0.05, 0], [HO[3] - 0.09, 0], ...giro(HO[3] - 0.05, 0.045, 0.042, Math.PI, -Q2, 6), [HO[3], 0.1], [HO[3], 0.18]], dov(17), { suave: true });
    // Chambrana: listel, caveto y la fila de puntas.
    P.moldura(m, medio(1.7, 44), [[0, -0.005], [0.045, 0], [0.05, 0.03], [0.03, 0.05], [0.035, 0.125], [0.055, 0.135], [0.05, 0.165], [0, 0.175]], dov(29, 4), { suave: true, tapas: true });
    const n = 62; for (let k = 0; k < n; k++) { const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n), am = (a0 + a1) / 2, e = (a: number, r: number, v: number) => P.en(c + Math.cos(a) * r, HA + Math.sin(a) * r, v), q = [e(a0, 1.752, 0.034), e(a1, 1.752, 0.034), e(a1, 1.828, 0.036), e(a0, 1.828, 0.036)], t = e(am, 1.798, 0.102), K = k % 7 === 3 ? '#8d897e' : '#a39a88', ds = [[-Math.cos(am), -Math.sin(am)], [-Math.sin(am), Math.cos(am)], [Math.cos(am), Math.sin(am)], [Math.sin(am), -Math.cos(am)]]; q.forEach((p, i) => m.tri(p, q[(i + 1) % 4], t, K, P.dir(ds[i][0], ds[i][1], 0.8))); }
    for (const g of [-1, 1]) {
      const S = (p: number) => c + g * p, pl: P2[] = [[R[0], 0], [R[0], HO[1]], [R[1], HO[1]], [R[1], HO[2]], [R[2], HO[2]], [R[2], HO[3]], [R[3], HO[3]], [R[3], PU - 0.05]];
      // Jambas escalonadas, sillar a sillar, con la arista abocelada.
      let h = -0.4; for (let j = 0; h < HA - 0.17; j++) { let t = j ? h + 0.26 + 0.16 * al(j * 3.3 + g) : 0.02; if (t > HA - 0.3) t = HA - 0.16; for (let i = 0; i + 1 < pl.length; i++) { const [a, v0] = pl[i], [b, v1] = pl[i + 1], nn = a === b ? P.dir(-g, 0, 0) : P.n, dv = a === b ? 0 : 0.002; m.quad(P.en(S(a), h, v0), P.en(S(b), h, v1), P.en(S(b), t, v1), P.en(S(a), t, v0), tono(['#b7a98f', '#c0a67c', '#aaa296', '#b59a80', '#bfb29b'][Math.floor(al(j * 5.7 + Math.floor((i + 1) / 2) * 3.1 + g) * 5)], al(j + i * 7 + g), 0.12), nn); if (j) m.quad(P.en(S(a - g * 0), t - 0.007, v0 + dv), P.en(S(b), t - 0.007, v1 + dv), P.en(S(b), t + 0.005, v1 + dv), P.en(S(a), t + 0.005, v0 + dv), '#7d7464', nn); } h = t; }
      for (let k = 1; k < 4; k++) tubo(m, [P.en(S(R[k] + 0.012), 0.24, HO[k] - 0.012), P.en(S(R[k] + 0.012), HA - 0.16, HO[k] - 0.012)], 0.034, '#b5a78f', 8);
      // Zócalo escalonado bajo las basas.
      for (let k = 0; k < 3; k++) { const a = S(R[k + 1] - 0.05), b = S(R[k] + (k ? 0 : 0.2)); P.caja(m, Math.min(a, b), Math.max(a, b), -0.4, 0.16, HO[k + 1] - 0.02, HO[k] + 0.03, '#98907f', 0.018); }
    }
    P.caja(m, c - R[3] - 0.05, c + R[3] + 0.05, -0.4, 0.06, PU - 0.1, HO[3] + 0.1, '#8d8577', 0.012);
  });
  // Columnas acodilladas: plinto, basa ática con garras, fuste de una pieza y capitel de mascarón entre palmetas.
  for (const g of [-1, 1]) for (let k = 0; k < 3; k++) P.con(m, LABRADA, () => {
    const s = c + g * (R[k] - 0.133), v = HO[k] - 0.13, o = P.en(s, 0, v), T = ['#aeb0ac', '#c3b08c', '#b9a78d'][(k + (g > 0 ? 0 : 1)) % 3], K = ['#a99c84', '#9e937f'][k % 2], D = P.dir(-g * 0.7, 0, 0.7), lado = P.dir(0.7 * g, 0, 0.7), e = (q: number, l: number, h: number): V3 => [o[0] + D[0] * q + lado[0] * l, o[1] + h, o[2] + D[2] * q + lado[2] * l];
    P.caja(m, s - 0.135, s + 0.135, 0.14, 0.26, v - 0.13, v + 0.135, '#a59c8b', 0.016);
    torno(m, o, [[0.132, 0.26], [0.142, 0.29], [0.136, 0.33], [0.108, 0.35], [0.094, 0.375], [0.098, 0.395], [0.112, 0.41], [0.108, 0.435], [0.086, 0.45]], 14, T); for (const [a, b] of [[-1, 1], [1, 1], [-g, -1]]) esfera(m, P.en(s + a * 0.108, 0.275, v + b * 0.108), 0.026, '#a59c8b', 6);
    torno(m, o, [[0.084, 0.45], [0.081, 0.8], [0.08, 1.09], [0.1, 1.1], [0.103, 1.12], [0.098, 1.135], [0.084, 1.14]], 14, T);
    torno(m, o, [[0.086, 1.14], [0.092, 1.22], [0.112, 1.3], [0.138, 1.37], [0.15, 1.4]], 8, K, Math.PI / 8); P.caja(m, s - 0.135, s + 0.135, 1.37, HA - 0.15, v - 0.13, v + 0.135, K, 0.012);
    // Mascarón en la esquina.
    esfera(m, e(0.115, 0, 1.285), 0.056, K, 9); m.tri(e(0.165, -0.012, 1.3), e(0.165, 0.012, 1.3), e(0.188, 0, 1.262), K, D); m.tri(e(0.165, -0.014, 1.262), e(0.165, 0.014, 1.262), e(0.188, 0, 1.262), K, [D[0], -1, D[2]]); m.quad(e(0.17, -0.024, 1.243), e(0.17, 0.024, 1.243), e(0.166, 0.02, 1.234), e(0.166, -0.02, 1.234), '#5f5748', D);
    for (const q of [-1, 1]) {
      m.tri(e(0.165, q * 0.012, 1.3), e(0.188, 0, 1.262), e(0.162, q * 0.016, 1.262), K, [lado[0] * q, 0, lado[2] * q]); esfera(m, e(0.16, q * 0.024, 1.3), 0.009, '#5f5748', 5);
      // Palmetas de nervio grueso con su poma, a los dos lados.
      const h = (a: number, l: number, z: number) => e(a, q * l, z); m.quad(h(0.085, 0.045, 1.15), h(0.05, 0.1, 1.15), h(0.05, 0.175, 1.35), h(0.12, 0.105, 1.36), '#ada089', [D[0] + lado[0] * q, 0.2, D[2] + lado[2] * q]); tubo(m, [h(0.072, 0.075, 1.15), h(0.092, 0.112, 1.26), h(0.1, 0.155, 1.35)], 0.013, K, 5, 0.007); esfera(m, h(0.105, 0.155, 1.35), 0.026, K, 7);
    }
  });
  // Cimacios a modo de imposta corrida, con cuatro filas de tacos.
  P.con(m, LABRADA, () => { for (const g of [-1, 1]) {
    const pts: P2[] = [[1.98, 0], [R[1], 0], [R[1], HO[1]], [R[2], HO[1]], [R[2], HO[2]], [0.905, HO[2]], [0.905, HO[3]], [R[3], HO[3]], [R[3], PU]], l = (g < 0 ? pts : [...pts].reverse()).map(([a, v]): P2 => [c + g * a, v]), hb = HA - 0.165, vue: P2[] = [[0.004, 0], [0.01, 0.015], [0.055, 0.115], [0.065, 0.118], [0.065, 0.165], [0, 0.17]];
    // El taller recorta las impostas a la cara del muro; esta entra en los codillos, así que va a mano, a inglete.
    const nor = (k: number): P2 => { const a = l[k], b = l[k + 1], t = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / t, (b[0] - a[0]) / t]; }, ing = l.map((_, k): P2 => { const a = nor(Math.max(0, k - 1)), b = nor(Math.min(l.length - 2, k)), t = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / t, (a[1] + b[1]) / t]; }), pt = (k: number, [a, h]: P2) => P.en(l[k][0] + ing[k][0] * a, hb + h, l[k][1] + ing[k][1] * a);
    for (let k = 0; k + 1 < l.length; k++) { const q = nor(k); for (let i = 0; i + 1 < vue.length; i++) { const a = vue[i], b = vue[i + 1]; m.quad(pt(k, a), pt(k + 1, a), pt(k + 1, b), pt(k, b), '#aea48f', P.dir(q[0] * (b[1] - a[1]), a[0] - b[0], q[1] * (b[1] - a[1]))); } }
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, v0] = l[i], [b, v1] = l[i + 1], T = Math.hypot(b - a, v1 - v0), ux = (b - a) / T, uv = (v1 - v0) / T, N = Math.max(2, Math.round((T + 0.03) / 0.052)), q = (t: number, h: number, z: number): V3 => P.en(a + ux * t - uv * z, h, v0 + uv * t + ux * z), K = '#b6ac97';
      for (let r = 0; r < 4; r++) for (let k = r % 2; k < N; k += 2) { const t0 = -0.015 + ((T + 0.03) * k) / N, t1 = -0.015 + ((T + 0.03) * (k + 1)) / N, h0 = hb + 0.017 + r * 0.0245, h1 = h0 + 0.022, z = 0.011 + r * 0.0112, z0 = z + 0.015, z1 = z + 0.023; m.quad(q(t0, h0, z0), q(t1, h0, z0), q(t1, h1, z1), q(t0, h1, z1), K, P.dir(-uv, -0.2, ux)); m.quad(q(t0, h1, z), q(t1, h1, z), q(t1, h1, z1), q(t0, h1, z1), K, ARR); for (const [t, e] of [[t0, -1], [t1, 1]]) m.quad(q(t, h0, z - 0.004), q(t, h0, z0), q(t, h1, z1), q(t, h1, z), '#8b826f', P.dir(ux * e, 0, uv * e)); }
    }
  } });
  // Fondo de piedra detrás de arquivoltas y columnas: de cerca no se ve y de lejos, sin las piezas menudas, tapa el hueco.
  P.con(m, LABRADA, () => { const v = HO[3] - 0.006, r0 = R[3] + 0.002, r1 = R[0] + 0.01, N = 12, e = (a: number, r: number) => P.en(c + Math.cos(a) * r, HA + Math.sin(a) * r, v); for (let k = 0; k < N; k++) { const a0 = (Math.PI * k) / N, a1 = (Math.PI * (k + 1)) / N; m.quad(e(a0, r0), e(a1, r0), e(a1, r1), e(a0, r1), '#a59a86', P.n); } for (const g of [-1, 1]) m.quad(P.en(c + g * r0, -0.3, v), P.en(c + g * r1, -0.3, v), P.en(c + g * r1, HA, v), P.en(c + g * r0, HA, v), '#9d927f', P.n); });
  // Puerta de dos hojas rojas con cuarterones moldurados.
  {
    const v = PU, r = R[3] - 0.004, cab = (s: number) => HA + Math.sqrt(Math.max(0, r * r - (s - c) ** 2)), RJ = '#5e1215', RO = '#4a0e11', RC = '#681619', filas: [number, number, number][] = []; { let h = 0.1; for (let i = 0; h < 2.3; i++) { const t = i % 2 ? 0.25 : 0.17; filas.push([h, h + t, i]); h += t + 0.03; } }
    P.con(m, MAT.madera, () => { for (const g of [-1, 1]) {
      const N = 9, x = (i: number) => c + g * (0.006 + ((r - 0.006) * i) / N); for (let i = 0; i < N; i++) m.quad(P.en(x(i), 0.05, v), P.en(x(i + 1), 0.05, v), P.en(x(i + 1), cab(x(i + 1)), v), P.en(x(i), cab(x(i)), v), RJ, P.n);
      for (const [h0, h1, i] of filas) for (const [a0, b0] of i % 2 ? [[0.05, 0.24], [0.27, 0.69]] : [[0.05, 0.335], [0.375, 0.69]]) {
        const b = Math.min(b0, Math.sqrt(Math.max(0, (r - 0.035) ** 2 - Math.max(0, h1 - HA) ** 2))); if (b - a0 < 0.09) continue;
        const s0 = Math.min(c + g * a0, c + g * b), s1 = Math.max(c + g * a0, c + g * b);
        // Cuarterón: marco levantado, rehundido y tablero en punta.
        const an = (e0: number, z0: number, e1: number, z1: number, K: string) => { const q = (e: number, z: number) => [P.en(s0 + e, h0 + e, z), P.en(s1 - e, h0 + e, z), P.en(s1 - e, h1 - e, z), P.en(s0 + e, h1 - e, z)], X = q(e0, z0), Y = q(e1, z1), D = z1 > z0 ? 1 : -1, nn = [P.dir(0, -D, 0.6), P.dir(D, 0, 0.6), P.dir(0, D, 0.6), P.dir(-D, 0, 0.6)]; for (let k = 0; k < 4; k++) m.quad(X[k], X[(k + 1) % 4], Y[(k + 1) % 4], Y[k], K, nn[k]); };
        an(0, v, 0.008, v + 0.022, RC); an(0.008, v + 0.022, 0.024, v + 0.004, RO); an(0.024, v + 0.004, 0.044, v + 0.016, RC); P.rect(m, s0 + 0.044, s1 - 0.044, h0 + 0.044, h1 - 0.044, v + 0.016, RJ);
      }
    } });
    P.con(m, MAT.liso, () => P.rect(m, c - 0.005, c + 0.005, 0.05, HA + r - 0.01, v + 0.003, '#2a0d0c')); P.con(m, MAT.metal, () => { P.caja(m, c + 0.05, c + 0.1, 0.98, 1.2, v, v + 0.012, '#201d1b', 0.003); tubo(m, [P.en(c + 0.075, 1.16, v + 0.01), P.en(c + 0.075, 1.14, v + 0.055), P.en(c + 0.075, 1.05, v + 0.055), P.en(c + 0.075, 1.03, v + 0.01)], 0.008, '#201d1b', 5); esfera(m, P.en(c + 0.075, 0.95, v + 0.012), 0.014, '#201d1b', 6); });
  }

  // ---------- cubierta: faldón al oeste, hastial al este, teja vieja con líquenes ----------
  {
    const T0 = AC + 0.02, a1 = 5.1, V1 = (s: number) => -4.45 + ((Math.max(s, a1) - a1) / (L - a1)) * 0.6, E = L + 0.2, vS = (s: number) => (s < LE ? RE : 0) + 0.32, vN = (s: number) => (s < 18.3 ? -9.35 + (s / 18) * 0.38 : -7.55) - 0.34, W0 = -0.33, TE = '#8b4637';
    const cum = (s: number): V3 => P.en(s, CU, V1(s)), so = P.en(W0, T0, vS(0)), no = P.en(W0, T0, vN(0)), mo = cum(a1), al0 = (s: number, v: number): V3 => P.en(s, T0, v);
    m.con(MAT.teja, () => { m.tri(so, al0(a1, vS(0)), mo, TE, ARR); m.quad(al0(a1, vS(0)), al0(LE, vS(0)), cum(LE), mo, TE, ARR); m.quad(al0(LE, vS(LE)), al0(E, vS(E)), cum(E), cum(LE), TE, ARR); m.tri(no, so, mo, TE, ARR); m.tri(no, al0(a1, vN(a1)), mo, TE, ARR); m.quad(al0(a1, vN(a1)), al0(18.3, vN(18.2)), cum(18.3), mo, TE, ARR); m.quad(al0(18.3, vN(19)), al0(E, vN(19)), cum(E), cum(18.3), TE, ARR); });
    m.con(MAT.barro, () => { for (const [a, b] of [[so, al0(LE, vS(0))], [al0(LE, vS(0)), al0(LE, vS(LE))], [al0(LE, vS(LE)), al0(E, vS(E))], [no, al0(18.3, vN(18.2))], [al0(18.3, vN(18.2)), al0(18.3, vN(19))], [al0(18.3, vN(19)), al0(E, vN(19))], [so, no]] as [V3, V3][]) for (const g of [-1, 1]) m.quad([a[0], a[1] - 0.05, a[2]], [b[0], b[1] - 0.05, b[2]], b, a, '#6d4336', [(a[2] - b[2]) * g, 0, (b[0] - a[0]) * g]); });
    const ROJA = ['#b2513e', '#a84a3b', '#bd6350', '#9c4a3e', '#b96f58'], LIQ = ['#7b7f66', '#6f7067', '#878a72', '#62645c', '#826c5c', '#7f887c'];
    /** Tejas una a una: `e` da el alero, `k` la cumbre y `qm` hasta dónde sube cada canal. `liq` es la parte con líquenes: mucha en el sur, poca a poniente. */
    const pon = (e: (t: number) => V3, k: (t: number) => V3, qm: (t: number) => number, largo: number, alto: number, liq: number, filas: number, sem: number) => m.con(MAT.barro, () => { const n = Math.round(largo / 0.215), Fi = Math.round(alto / 0.4); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = e(t), b = k(t), top = qm(t); for (let j = 0; j < Math.min(Fi, filas); j++) { const f0 = j / Fi, f1 = Math.min(top, (j + 1.14) / Fi); if (f0 > top - 0.03) break; const r = al(i * 13.7 + j * 5.3 + sem), r2 = al(i * 3.1 + j * 7.7 + sem), hum = al(Math.floor(i / 9) * 3 + Math.floor(j / 3) * 7 + sem), q = (u: number, h: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h, a[2] + (b[2] - a[2]) * u], P0 = q(f0 - (j ? 0.02 * r : 0.012), 0.045), P1 = q(f1, 0.014), S = r2 < liq * (0.55 + 0.9 * hum) ? LIQ : ROJA; P0[0] += (r - 0.5) * 0.022; P0[2] += (r2 - 0.5) * 0.022; teja(m, P0, P1, 0.094 + 0.006 * r, tono(S[Math.floor(al(i * 5.9 + j * 2.3 + sem) * S.length)], r, 0.26), 4, j === 0); } } });
    const len = Math.hypot(CU - T0, 4.4), ts = (t: number) => W0 + t * (E - W0), sube = (t: number) => Math.min(1, (ts(t) - W0) / (a1 - W0));
    pon((t) => al0(ts(t), vS(ts(t))), (t) => cum(ts(t)), sube, E - W0, len, 0.5, 99, 3); pon((t) => al0(ts(t), vN(ts(t))), (t) => cum(ts(t)), sube, E - W0, len + 0.4, 0.6, 3, 41);
    { const v0 = vS(0), D = vN(0) - v0, m0 = V1(a1); pon((t) => al0(W0, v0 + D * t), (t) => P.en(a1, CU, v0 + D * t), (t) => { const v = v0 + D * t; return v > m0 ? (v - v0) / (m0 - v0) : (vN(0) - v) / (vN(0) - m0); }, Math.abs(D), Math.hypot(a1 - W0, CU - T0), 0.12, 99, 77); }
    // Limas y caballete tomados con mortero claro.
    const lima = (a: V3, b: V3, cs: string[], sem: number) => { const T = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(T / 0.38), p = (u: number, h: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + h, a[2] + (b[2] - a[2]) * u]; m.con(MAT.enfoscado, () => tubo(m, [p(0, 0.01), p(1, 0.01)], 0.13, '#a9a598', 6)); m.con(MAT.barro, () => { for (let k = 0; k < n; k++) teja(m, p(k / n, 0.1), p((k + 1.12) / n, 0.07), 0.125, tono(cs[Math.floor(al(k * 3.3 + sem) * cs.length)], al(k * 1.7 + sem), 0.2), 5); }); };
    lima(mo, cum(E), ['#98917f', '#8c8475', '#96604f', '#a39d8e', '#857d70'], 5); lima(so, mo, ['#b4604c', '#bb7561', '#a65546'], 9); lima(no, mo, ['#a2705f', '#a59d90', '#9b5a4b'], 13);
  }

  // ---------- alrededor: poyos de losa al oeste, resto de acera, losa de la puerta y los tres bancos de 2025 ----------
  OE.con(m, LABRADA, () => { for (const [a, b] of [[0.75, 3.65], [4.85, 7.55]]) {
    const p = OE.en((a + b) / 2, 0, 0.3), g = suelo(p[0], p[2]) - y, h = g + 0.27; OE.caja(m, a, b, g - 0.6, h - 0.02, -0.05, 0.56, '#8d8a80', 0.02);
    let s = a; for (let k = 0; s < b - 0.05; k++) { let e = s + 0.42 + 0.4 * al(k * 3.7 + a); if (b - e < 0.22) e = b; OE.caja(m, s + 0.012, e - 0.012, h - 0.15, h + 0.012 * al(k), 0.27, 0.6, tono(['#8a8b86', '#9b978c', '#7f7d77'][k % 3], al(k * 5 + a), 0.18), 0.025); s = e; }
    s = a + 0.05; for (let k = 0; s < b - 0.1; k++) { const e = Math.min(b - 0.02, s + 0.17 + 0.17 * al(k * 2.9 + a)); OE.caja(m, s + 0.015, e - 0.015, h - 0.15, h + 0.006 + 0.014 * al(k + 3), 0.02, 0.255, tono(['#6f6e6a', '#86837b', '#787169'][k % 3], al(k * 7 + a), 0.2), 0.02); s = e; }
  } });
  const pie = (s: number, v: number, h: number): V3 => { const p = P.en(s, 0, v); return [p[0], suelo(p[0], p[2]) + h, p[2]]; };
  // La acera vieja solo asoma como una tira a 60 u 80 cm del muro; dobla la esquina de poniente.
  { const l: P2[] = [[-0.62, -1.5], [-0.6, 0.1], [-0.25, 0.5]]; for (let s = 0.4; s <= 25.2; s += 0.62) l.push([s, 0.56 + 0.14 * Math.sin(s * 0.31) + 0.05 * (al(s * 7) - 0.5)]); const an = (k: number) => ((k < 16 ? 0.44 : 0.26) + 0.12 * (al(k * 3.7) - 0.5)) / 2;
    m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < l.length; k++) { const [a, v0] = l[k], [b, v1] = l[k + 1], T = Math.hypot(b - a, v1 - v0), nx = -(v1 - v0) / T, nv = (b - a) / T, q = (e: number, g: number, h: number) => (e ? pie(b + nx * an(k + 1) * g, v1 + nv * an(k + 1) * g, h) : pie(a + nx * an(k) * g, v0 + nv * an(k) * g, h)); m.quad(q(0, -1, 0.045), q(1, -1, 0.045), q(1, 1, 0.045), q(0, 1, 0.045), tono('#a39c8c', al(k * 3.1), 0.12), ARR); for (const g of [-1, 1]) m.quad(q(0, g, 0.045), q(1, g, 0.045), q(1, g, -0.12), q(0, g, -0.12), '#8d877a', P.dir(nx * g, 0, nv * g)); } }); }
  m.con(MAT.hormigon, () => { const h = (s: number, v: number): V3 => { const p = pie(s, v, 0.055); return [p[0], Math.max(p[1], y + 0.02), p[2]]; }, q = ([[c - 1.15, HO[3]], [c + 1.15, HO[3]], [c + 1.72, 0.05], [c + 1.6, 0.5], [c - 1.6, 0.5], [c - 1.72, 0.05]] as P2[]).map((k) => h(...k)); m.quad(q[0], q[1], q[2], q[5], '#8f897d', ARR); m.quad(q[5], q[2], q[3], q[4], '#989285', ARR); });
  const VERDE: Modelo = { asiento: 5, respaldo: 4, tabla: 0.066, c: '#1f8068', pata: '#1d7561', r: 0.019, medias: 2 };
  banco(m, P, 6.95, 1.98, 0.02, suelo, { ...VERDE, placa: [6.85, 0.4, 0.1] }); seg([6, 0.45], [7.9, 0.45]);
  banco(m, P, c + 0.35, 1.9, 0.02, suelo, { asiento: 3, respaldo: 2, tabla: 0.128, c: '#41201a', pata: '#a9adaf', r: 0.022, medias: 0, placa: [c + 1.12, 0.12, 0.11] }); seg([c - 0.6, 0.45], [c + 1.3, 0.45]);
  { const o = w(-3.4, 0), e = P.dir(0.5, 0, -0.87), a: P2 = [o[0] + e[0], o[1] + e[2]], b: P2 = [o[0] - e[0], o[1] - e[2]], Q = new Plano(b, a, 0), G = Q.n[0] * P.u[0] + Q.n[2] * P.u[2] > 0 ? Q : new Plano(a, b, 0); banco(m, G, 1, 1.98, -0.25, suelo, { ...VERDE, placa: [1.1, 0.3, 0.09] }); segs.push([...a, ...b]); }
  entornoErmita(m, suelo, segs);
}
