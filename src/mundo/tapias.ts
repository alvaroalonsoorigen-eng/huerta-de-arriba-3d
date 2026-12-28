import { Color } from 'three';
import { azar, caja, dentro, type Datos, type TipoTapia } from '../datos';
import { prisma } from './piezas';
import { Malla, MAT, matiz, type V3 } from './malla';
import { remateMusgo, telaVerde } from './tanda2';
import { limpiaPanos, pano } from './rejilla';

const PIEDRAS = ['#b49a72', '#a89070', '#b8a07a', '#a8957a', '#b09670'];
const ENCALADO = '#ebe6dc', TEJA = '#9a5c46', MADERA = '#6a4a32';
const GRUESO = 0.5;

export function mallaTapias(d: Datos, suelo: (x: number, z: number) => number) {
  const m = new Malla();
  const segmentos: [number, number, number, number][] = []; limpiaPanos('tapias');
  // Esquina entre dos tapias distintas: la más alta se alarga medio grueso y cierra el rincón.
  const todas = d.tapias ?? [], talla = (n: number) => { const t = d.tapiaTipos?.[n] ?? {}; return (t.murete ?? t.alto ?? 0) + n * 1e-5; };
  const cierra = (n: number, x: number, z: number) => { const o = todas.flatMap((t, k) => (k !== n && [[t[0], t[1]], [t[t.length - 2], t[t.length - 1]]].some(([a, b]) => Math.hypot(a - x, b - z) < 0.25) ? [k] : [])); return o.length > 0 && o.every((k) => talla(k) < talla(n)); };
  (d.tapias ?? []).forEach((t, n) => {
    const pts: [number, number][] = [];
    for (let k = 0; k < t.length; k += 2) pts.push([t[k], t[k + 1]]);
    const tt = d.tapiaTipos?.[n] ?? {};
    tapia(m, suelo, tt.porton_en ? simplificar(pts, 0.3) : pts, tt, 'tapia' + n, segmentos, [cierra(n, t[0], t[1]), cierra(n, t[t.length - 2], t[t.length - 1])]);
  });
  if (!d.soloVistos) contencion(d, suelo, m, segmentos);
  return { malla: m, segmentos };
}

type Seg = [number, number, number, number];

function simplificar(pts: [number, number][], tol: number): [number, number][] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let peor = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const dd = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / L;
    if (dd > peor) { peor = dd; k = i; }
  }
  if (peor <= tol) return [a, b];
  return [...simplificar(pts.slice(0, k + 1), tol).slice(0, -1), ...simplificar(pts.slice(k), tol)];
}
const SILLAR = '#c2aa7c', HIERRO = '#2b2b2b', VERDE_TUBO = '#3f6b45', GRIS = '#8a8d8f';
const PORTONES = { madera: MADERA, verde: '#3f6e3e', gris: '#8f9497', arco: '#5a3a26' } as const;

function tapia(m: Malla, suelo: (x: number, z: number) => number, pts: [number, number][], tt: TipoTapia, id: string, segs: Seg[], cierra: boolean[] = []) {
  const tipo = tt.tipo ?? (azar(id) < 0.25 ? 'encalada' : 'piedra');
  const largos = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  const total = largos.reduce((a, b) => a + b, 0);
  const cMuro = new Color(), cRem = new Color();
  const muroAlto = ['piedra', 'encalada', 'sillar', 'tapial', 'terraza'].includes(tipo);
  let alto = tt.alto ?? (muroAlto ? 1.9 + azar(id + 'h') * 0.5 : 0), grueso = GRUESO, marco = 2;
  let remate: 'teja' | 'losa' | 'piedras' | 'musgo' | 'nada' = 'teja';
  let reja: null | { h: number; color: string; paso: number; tablas?: boolean; malla?: boolean } = null;
  switch (tipo) {
    case 'encalada': matiz(tt.color ?? ENCALADO, azar(id + 'c'), 0.03, cMuro); marco = 3; break;
    case 'sillar': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; break;
    case 'tapial': matiz(tt.color ?? '#b39b76', azar(id + 'c'), 0.03, cMuro); marco = 3; remate = 'piedras'; break;
    case 'terraza': matiz(tt.color ?? '#a8977c', azar(id + 'c'), 0.04, cMuro); remate = 'losa'; reja = { h: 1.0, color: HIERRO, paso: 0.14 }; break;
    case 'poyete': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; alto = tt.alto ?? 0.55; grueso = 0.4; break;
    case 'verja': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; alto = tt.murete ?? 0.45; grueso = 0.35; reja = { h: 0.9, color: HIERRO, paso: 0.13 }; break;
    case 'barandilla': matiz(tt.color ?? '#b8a888', azar(id + 'c'), 0.03, cMuro); remate = 'losa'; alto = tt.murete ?? 0.35; grueso = 0.35; reja = { h: 0.95, color: VERDE_TUBO, paso: 0.16 }; break;
    case 'jardin': matiz(tt.color ?? '#cdbb98', azar(id + 'c'), 0.03, cMuro); marco = 5; remate = 'losa'; alto = tt.murete ?? 0.7; grueso = 0.3; reja = { h: 0.85, color: '#7a5a3c', paso: 0, tablas: true }; break;
    case 'malla': cMuro.set(tt.color ?? '#b9b3a8'); marco = tt.murete ? 2 : 0; remate = 'losa'; alto = tt.murete ?? 0.25; grueso = 0.2; reja = { h: 1.65, color: GRIS, paso: 0, malla: true }; break;
    default: matiz(tt.color ?? PIEDRAS[Math.floor(azar(id + 'c') * PIEDRAS.length)], azar(id + 'm'), 0.05, cMuro);
  }
  if (reja && tt.tubos) reja.tablas = false;
  if (reja && tt.reja_color) reja.color = tt.reja_color;
  if (reja && tt.reja_h) reja.h = tt.reja_h;
  if (tt.brezo !== undefined) reja = { h: tt.reja_h ?? 1.1, color: GRIS, paso: 0, malla: true };
  if (tt.teja === false && remate === 'teja') remate = 'losa';
  if (tt.marco) marco = tt.marco;
  if (tt.remate) remate = tt.remate;
  if (remate === 'teja') matiz(TEJA, azar(id + 't'), 0.08, cRem);
  else if (remate === 'piedras') matiz('#8f8068', azar(id + 't'), 0.05, cRem);
  else cRem.copy(cMuro).offsetHSL(0, -0.03, 0.06);
  if (tt.cr) cRem.set(tt.cr); // color propio de la losa, visto en foto
  let porton = -1;
  const pc = tt.porton && tt.porton !== 'no' ? PORTONES[tt.porton] : MADERA;
  if (tt.porton && tt.porton !== 'no' && total > 2.2) {
    porton = total / 2;
    if (tt.porton_en) {
      let mejor = 1e9, acc = 0;
      for (let k = 0; k + 1 < pts.length; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = largos[k];
        const u = Math.max(0, Math.min(L, ((tt.porton_en[0] - ax) * (bx - ax) + (tt.porton_en[1] - az) * (bz - az)) / (L || 1)));
        const dd = Math.hypot(ax + ((bx - ax) * u) / (L || 1) - tt.porton_en[0], az + ((bz - az) * u) / (L || 1) - tt.porton_en[1]);
        if (dd < mejor) { mejor = dd; porton = acc + u; }
        acc += L;
      }
    }
    const mw = (tt.porton_w ?? 2.3) / 2;
    porton = Math.max(mw + 0.15, Math.min(total - mw - 0.15, porton)) - mw;
  } else if (!tt.porton && !tt.tipo && total > 7 && azar(id + 'p') < 0.5) porton = 1.5 + azar(id + 'pp') * (total - 4.5);

  // Codo a inglete: muro y remate de los dos tramos acaban en las mismas esquinas. Antes se montaba uno sobre otro y la albardilla enseñaba una muesca.
  const inglete = (k: number): [number, number] | null => {
    if (remate === 'piedras' || k <= 0 || k >= pts.length - 1 || largos[k - 1] < grueso || largos[k] < grueso) return null;
    const [x, z] = pts[k], ax = (x - pts[k - 1][0]) / largos[k - 1], az = (z - pts[k - 1][1]) / largos[k - 1], bx = (pts[k + 1][0] - x) / largos[k], bz = (pts[k + 1][1] - z) / largos[k];
    const c = 1 + ax * bx + az * bz;
    return c < 0.5 ? null : [(az + bz) / c, -(ax + bx) / c];
  };
  let acum = 0;
  /** Brezo atado por dentro de la malla: haces verticales de tono y alto desiguales, y tornapuntas en el poste del medio. */
  const brezo = (L: number, hasta: number, b0: number, b1: number, H: number, sem: string, en: (a: number, g: number, y: number) => V3) => {
    const n = Math.max(1, Math.round(L / 0.05)), y = (a: number) => b0 + ((b1 - b0) * a) / L;
    m.con(MAT.liso, () => { for (let i = 0; i < n; i++) {
      const a = (L * i) / n, b = Math.min(L, a + L / n + 0.004), r = azar(sem + 'b' + i), q = azar(sem + 'c' + i), h = H * (r > 0.93 ? 0.88 : 0.96 + 0.05 * r); if (a > hasta) break;
      const c = ['#877d70', '#7b7165', '#958b7e', '#6f665b', '#a29a8f'][Math.floor(q * 5)], g = -0.05 - 0.015 * (i % 2);
      for (const s of [1, -1]) m.quad(en(a, g + 0.004 * s, y(a) + 0.03), en(b, g + 0.004 * s, y(b) + 0.03), en(b, g + 0.004 * s, y(b) + h), en(a, g + 0.004 * s, y(a) + h), c, [en(0, s, 0)[0] - en(0, 0, 0)[0], 0, en(0, s, 0)[2] - en(0, 0, 0)[2]]);
    } });
    // Tornapuntas a los dos lados del poste central, vistos en la foto.
    if (L > 5) { const u = L / Math.ceil(L / 2.5), c = u * Math.floor(Math.ceil(L / 2.5) / 2); for (const w of [-1, 1]) { const a = c + w * 1.15, p = (x: number, g: number, h: number) => en(x, g, y(x) + h); m.con(MAT.metal, () => { for (const g of [0.05, 0.09]) m.quad(p(a - 0.03, g, 0), p(a + 0.03, g, 0), p(c + 0.03, g, H - 0.15), p(c - 0.03, g, H - 0.15), GRIS, [en(0, g, 0)[0] - en(0, 0, 0)[0], 0, en(0, g, 0)[2] - en(0, 0, 0)[2]]); }); } }
  };
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = largos[k];
    if (L < 1e-3) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux, h = grueso / 2;
    const e0 = k === 0 && !cierra[0] ? 0 : h, e1 = k === pts.length - 2 && !cierra[1] ? 0 : h;
    const p0: [number, number] = [ax - ux * e0, az - uz * e0], p1: [number, number] = [bx + ux * e1, bz + uz * e1];
    const g0 = suelo(ax, az), g1 = suelo(bx, bz); // cota del vértice: los dos tramos casan sin escalón
    const ya = g0 + alto, yb = g1 + alto;
    const i0 = inglete(k), i1 = inglete(k + 1);
    const P = (p: [number, number], s: number, y: number): V3 => p === p0 && i0 ? [ax + i0[0] * s, y, az + i0[1] * s] : p === p1 && i1 ? [bx + i1[0] * s, y, bz + i1[1] * s] : [p[0] + nx * s, y, p[1] + nz * s];
    /** Muro con huecos que lo atraviesan: el paño se parte alrededor, con sus jambas; el primero lleva dos tablas cruzadas y los demás, un fondo oscuro. */
    const conHuecos = (H: [number, number, number, number][]) => {
      const en = (a: number, s: number, y: number): V3 => a <= 0 ? P(p0, s, y) : a >= L ? P(p1, s, y) : [ax + ux * a + nx * s, y, az + uz * a + nz * s], xs = [...new Set([0, L, ...H.flatMap((q) => [q[0], q[1]])])].sort((a, b) => a - b), g = Math.min(g0, g1), pie = (a: number) => g0 + ((g1 - g0) * a) / L;
      for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], c = (a + b) / 2, q = H.filter((o) => c > o[0] && c < o[1]).sort((o, w) => o[2] - w[2]), ys: [number, number][] = [[-0.6, -0.6], ...q.flatMap((o): [number, number][] => [[g + o[2] - pie(a), g + o[2] - pie(b)], [g + o[3] - pie(a), g + o[3] - pie(b)]]), [alto, alto]];
        for (let k = 0; k + 1 < ys.length; k += 2) for (const s of [h, -h]) m.quad(en(a, s, pie(a) + ys[k][0]), en(b, s, pie(b) + ys[k][1]), en(b, s, pie(b) + ys[k + 1][1]), en(a, s, pie(a) + ys[k + 1][0]), cMuro, [nx * s, 0, nz * s]); }
      const w = m.marco; m.marco = null;
      H.forEach(([a, b, y0, y1], k) => { const c = '#a59d8a', e = (x: number, s: number, y: number) => en(x, s, g + y);
        m.con(MAT.enfoscado, () => { m.quad(e(a, h, y0), e(a, -h, y0), e(a, -h, y1), e(a, h, y1), c, [ux, 0, uz]); m.quad(e(b, h, y0), e(b, -h, y0), e(b, -h, y1), e(b, h, y1), c, [-ux, 0, -uz]); m.quad(e(a, h, y0), e(b, h, y0), e(b, -h, y0), e(a, -h, y0), c, [0, 1, 0]); m.quad(e(a, h, y1), e(b, h, y1), e(b, -h, y1), e(a, -h, y1), c, [0, -1, 0]); });
        m.con(MAT.madera, () => { if (k) { for (const s of [1, -1]) m.quad(e(a, 0, y0), e(b, 0, y0), e(b, 0, y1), e(a, 0, y1), '#3a2f28', [nx * s, 0, nz * s]); return; }
          const tabla = (x0: number, z0: number, x1: number, z1: number, f: number) => { const l = Math.hypot(x1 - x0, z1 - z0), px = (-(z1 - z0) / l) * 0.03, py = ((x1 - x0) / l) * 0.03; for (const s of [1, -1]) m.quad(e(x0 - px, f + s * 0.01, z0 - py), e(x1 - px, f + s * 0.01, z1 - py), e(x1 + px, f + s * 0.01, z1 + py), e(x0 + px, f + s * 0.01, z0 + py), '#5b4638', [nx * s, 0, nz * s]); };
          tabla(a, y1 - 0.05, b, y1 - 0.03, 0); tabla(a, y0 + 0.03, b, y0 + 0.03, 0); tabla(a + 0.03, y1 - 0.08, (a + b) / 2, y0 + 0.05, 0.03); tabla(b - 0.03, y1 - 0.08, (a + b) / 2, y0 + 0.05, -0.03); });
      });
      m.marco = w;
    };
    if (alto > 0.05) {
      m.marco = marco ? { ox: ax, oz: az, ux, uz, tipo: marco, L } : null;
      if (tt.huecos) conHuecos(tt.huecos);
      else for (const s of [h, -h]) m.quad(P(p0, s, g0 - 0.6), P(p1, s, g1 - 0.6), P(p1, s, yb), P(p0, s, ya), cMuro, [nx * s, 0, nz * s]);
      // Los testeros llevan el mismo aparejo: antes acababan en un canto liso.
      if (m.marco) m.marco = { ...m.marco, ux: nx, uz: nz, L: grueso };
      if (k === 0) m.quad(P(p0, h, g0 - 0.6), P(p0, -h, g0 - 0.6), P(p0, -h, ya), P(p0, h, ya), cMuro, [-ux, 0, -uz]);
      if (k === pts.length - 2) m.quad(P(p1, -h, g1 - 0.6), P(p1, h, g1 - 0.6), P(p1, h, yb), P(p1, -h, yb), cMuro, [ux, 0, uz]);
      m.marco = null;
      if (tt.zoc) m.con(MAT.hormigon, () => { for (const s of [h + 0.02, -h - 0.02]) { const z = Math.sign(s); m.quad(P(p0, s, g0 - 0.6), P(p1, s, g1 - 0.6), P(p1, s, g1 + tt.zoc!), P(p0, s, g0 + tt.zoc!), '#a5a5a2', [nx * z, 0, nz * z]); m.quad(P(p0, s, g0 + tt.zoc!), P(p1, s, g1 + tt.zoc!), P(p1, z * h, g1 + tt.zoc!), P(p0, z * h, g0 + tt.zoc!), '#a5a5a2', [0, 1, 0]); } });
      if (remate === 'teja') {
        const v = h + 0.1, c = 0.22;
        for (const s of [1, -1]) m.quad(P(p0, s * v, ya - 0.06), P(p1, s * v, yb - 0.06), P(p1, 0, yb + c), P(p0, 0, ya + c), cRem, [nx * s, 1, nz * s]);
      } else if (remate === 'losa') {
        const v = h + 0.05;
        m.quad(P(p0, v, ya + 0.08), P(p0, -v, ya + 0.08), P(p1, -v, yb + 0.08), P(p1, v, yb + 0.08), cRem, [0, 1, 0]);
        for (const s of [v, -v]) m.quad(P(p0, s, ya - 0.02), P(p1, s, yb - 0.02), P(p1, s, yb + 0.08), P(p0, s, ya + 0.08), cRem, [nx * Math.sign(s), 0, nz * Math.sign(s)]);
        if (k === 0) m.quad(P(p0, v, ya - 0.02), P(p0, -v, ya - 0.02), P(p0, -v, ya + 0.08), P(p0, v, ya + 0.08), cRem, [-ux, 0, -uz]);
        if (k === pts.length - 2) m.quad(P(p1, -v, yb - 0.02), P(p1, v, yb - 0.02), P(p1, v, yb + 0.08), P(p1, -v, yb + 0.08), cRem, [ux, 0, uz]);
      } else if (remate === 'musgo') remateMusgo(m, L, ya, yb, grueso, id + k, (a, g, y) => P([ax + ux * a, az + uz * a], g, y));
      else if (remate === 'piedras') {
        const nP = Math.max(1, Math.round(L / 0.45));
        for (let i = 0; i < nP; i++) {
          const f0 = i / nP, f1 = (i + 1) / nP, r = azar(id + k + 'r' + i), hh = 0.12 + r * 0.14;
          const q0: [number, number] = [p0[0] + (p1[0] - p0[0]) * f0, p0[1] + (p1[1] - p0[1]) * f0], q1: [number, number] = [p0[0] + (p1[0] - p0[0]) * f1, p0[1] + (p1[1] - p0[1]) * f1];
          const y0 = ya + (yb - ya) * f0, y1 = ya + (yb - ya) * f1;
          for (const s of [h, -h]) m.quad(P(q0, s * 0.9, y0), P(q1, s * 0.9, y1), P(q1, s * 0.7, y1 + hh), P(q0, s * 0.7, y0 + hh), cRem, [nx * Math.sign(s), 0.6, nz * Math.sign(s)]);
          m.quad(P(q0, h * 0.7, y0 + hh), P(q0, -h * 0.7, y0 + hh), P(q1, -h * 0.7, y1 + hh), P(q1, h * 0.7, y1 + hh), cRem, [0, 1, 0]);
          // Las piedras no son igual de altas: sin sus testas se veía el cielo por debajo.
          for (const [q, y, g] of [[q0, y0, -1], [q1, y1, 1]] as [[number, number], number, number][]) m.quad(P(q, h * 0.9, y), P(q, -h * 0.9, y), P(q, -h * 0.7, y + hh), P(q, h * 0.7, y + hh), cRem, [ux * g, 0, uz * g]);
        }
      }
    }
    if (reja) {
      const base0 = ya + (remate === 'losa' ? 0.08 : 0), base1 = yb + (remate === 'losa' ? 0.08 : 0), H = reja.h;
      const nPost = Math.max(1, Math.ceil(L / (reja.malla ? 2.5 : 2)));
      for (let i = 0; i <= nPost; i++) {
        if (i === 0 && k > 0) continue;
        const f = i / nPost, x = ax + ux * L * f, z = az + uz * L * f, y = base0 + (base1 - base0) * f;
        prisma(m, x, z, ux, uz, reja.tablas ? 0.09 : 0.05, reja.tablas ? 0.09 : 0.05, y - (reja.malla ? 0.2 : 0), y + H + (reja.malla ? 0.2 : 0), reja.color);
      }
      // Los largueros siguen la pendiente del tramo: con piezas horizontales la valla hacía escalones.
      const larguero = (s: number, h0: number, h1: number, c: string) => {
        const E = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]], p = (g: number, fin: boolean) => P(fin ? [bx, bz] : [ax, az], g, fin ? base1 : base0), g = s / 2;
        for (const w of [g, -g]) m.quad(E(p(w, false), h0), E(p(w, true), h0), E(p(w, true), h1), E(p(w, false), h1), c, [nx * w, 0, nz * w]);
        m.quad(E(p(g, false), h1), E(p(-g, false), h1), E(p(-g, true), h1), E(p(g, true), h1), c, [0, 1, 0]);
        // Cara de abajo: en una cuesta el pasamanos se ve desde más abajo y quedaba abierto.
        m.quad(E(p(g, false), h0), E(p(-g, false), h0), E(p(-g, true), h0), E(p(g, true), h0), c, [0, -1, 0]);
      };
      if (reja.tablas) {
        const q = H / 0.95; for (const hh of [0.12, 0.42, 0.72]) larguero(0.03, hh * q, (hh + 0.2) * q, reja.color); // las tablas caben en el alto de la valla: antes volaban por encima de postes y pilares
      } else if (tt.tubos) {
        for (const hh of [0.16, reja.h - 0.06]) larguero(0.05, hh, hh + 0.05, reja.color);
      } else if (reja.malla) {
        if (tt.floja || tt.opaca || tt.brezo !== undefined) larguero(0.05, H + 0.15, H + 0.2, GRIS); else larguero(0.02, H + 0.17, H + 0.19, reja.color);
        if (tt.brezo !== undefined) brezo(L, L - Math.max(0, tt.brezo - (total - acum - L)), base0, base1, H, id + k, (a, g, y) => P([ax + ux * a, az + uz * a], g, y));
        if (tt.floja) telaVerde(m, L, base0, base1, H, reja.color, (a, g, y) => P([ax + ux * a, az + uz * a], g, y));
        else if (tt.opaca) m.con(MAT.tela, () => larguero(0.02, 0.05, H + 0.1, reja.color === GRIS ? '#2f5a3c' : reja.color));
        else { // tela de rombos (Rejillas.tsx) y sus dos alambres tensores
          pano('tapias', [ax, base0 + 0.03, az, bx, base1 + 0.03, bz, H + 0.14, reja.color === GRIS ? '#b4babd' : reja.color]);
          for (const hh of [0.06, H * 0.55]) larguero(0.008, hh, hh + 0.008, reja.color === GRIS ? '#9ea5a9' : reja.color);
        }
      } else {
        larguero(0.05, H - 0.05, H, reja.color);
        larguero(0.03, 0.08, 0.11, reja.color);
        if (tt.tela) m.con(MAT.tela, () => larguero(0.012, 0.11, H - 0.06, tt.tela!));
        const nb = Math.max(1, Math.round(L / reja.paso));
        for (let i = 1; i < nb; i++) {
          const f = i / nb;
          prisma(m, ax + ux * L * f, az + uz * L * f, ux, uz, 0.018, 0.018, base0 + (base1 - base0) * f, base0 + (base1 - base0) * f + H, reja.color);
        }
      }
    }
    if (porton >= acum && porton < acum + L - 1.4 && alto > 1.5) {
      const s0 = Math.max(0.2, porton - acum), w = Math.min(tt.porton_w ?? (tt.porton ? 2.3 : 2.6), L - s0 - 0.2);
      if (w > 1.6) {
        const q0: [number, number] = [ax + ux * s0, az + uz * s0], q1: [number, number] = [ax + ux * (s0 + w), az + uz * (s0 + w)];
        const gq = Math.min(suelo(...q0), suelo(...q1)), hp = Math.min(alto - 0.3, tt.porton_h ?? (tt.porton === 'arco' ? 2.6 : 2.3));
        const qm: [number, number] = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2];
        for (const s of [h + 0.03, -h - 0.03]) {
          const sg = Math.sign(s), N: V3 = [nx * sg, 0, nz * sg];
          if (tt.porton === 'arco') {
            const r = w / 2, yr = gq + hp - r;
            m.quad(P(q0, s, gq), P(q1, s, gq), P(q1, s, yr), P(q0, s, yr), pc, N);
            for (let i = 0; i < 8; i++) {
              const a0 = (Math.PI * i) / 8, a1 = (Math.PI * (i + 1)) / 8;
              const A0: [number, number] = [qm[0] + ux * r * Math.cos(a0), qm[1] + uz * r * Math.cos(a0)], A1: [number, number] = [qm[0] + ux * r * Math.cos(a1), qm[1] + uz * r * Math.cos(a1)];
              m.quad(P(qm, s, yr), P(A0, s, yr + r * Math.sin(a0)), P(A1, s, yr + r * Math.sin(a1)), P(qm, s, yr), pc, N);
              const B0: [number, number] = [qm[0] + ux * (r + 0.3) * Math.cos(a0), qm[1] + uz * (r + 0.3) * Math.cos(a0)], B1: [number, number] = [qm[0] + ux * (r + 0.3) * Math.cos(a1), qm[1] + uz * (r + 0.3) * Math.cos(a1)];
              m.quad(P(A0, s * 1.01, yr + r * Math.sin(a0)), P(B0, s * 1.01, yr + (r + 0.3) * Math.sin(a0)), P(B1, s * 1.01, yr + (r + 0.3) * Math.sin(a1)), P(A1, s * 1.01, yr + r * Math.sin(a1)), '#d4c29c', N);
            }
          } else {
            m.quad(P(q0, s, gq), P(q1, s, gq), P(q1, s, gq + hp), P(q0, s, gq + hp), pc, N);
            const oscuro = tt.porton === 'gris' ? '#6d7275' : tt.porton === 'verde' ? '#2f5a33' : '#4a3424';
            m.quad(P([qm[0] - ux * 0.03, qm[1] - uz * 0.03], s * 1.02, gq), P([qm[0] + ux * 0.03, qm[1] + uz * 0.03], s * 1.02, gq),
              P([qm[0] + ux * 0.03, qm[1] + uz * 0.03], s * 1.02, gq + hp), P([qm[0] - ux * 0.03, qm[1] - uz * 0.03], s * 1.02, gq + hp), oscuro, N);
            if (tt.porton === 'gris' || tt.porton === 'verde') for (let i = 1; i < (tt.porton === 'verde' ? 16 : 8); i++) {
              const nn = tt.porton === 'verde' ? 16 : 8;
              const f = i / nn, c: [number, number] = [q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f];
              m.quad(P([c[0] - ux * 0.015, c[1] - uz * 0.015], s * 1.015, gq), P([c[0] + ux * 0.015, c[1] + uz * 0.015], s * 1.015, gq),
                P([c[0] + ux * 0.015, c[1] + uz * 0.015], s * 1.015, gq + hp), P([c[0] - ux * 0.015, c[1] - uz * 0.015], s * 1.015, gq + hp), oscuro, N);
            }
          }
        }
      }
    }
    acum += L;
    for (const s of [h, -h]) segs.push([ax + nx * s, az + nz * s, bx + nx * s, bz + nz * s]);
  }
}

const URBANAS = new Set(['residential', 'living_street', 'unclassified', 'tertiary', 'pedestrian', 'service']);
function contencion(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segmentos: [number, number, number, number][]) {
  const plantas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const centros = plantas.map((q) => [(q.b.x0 + q.b.x1) / 2, (q.b.z0 + q.b.z1) / 2]);
  const C = 10, celda = (x: number, z: number) => Math.floor(x / C) * 100003 + Math.floor(z / C);
  const indice = <T,>(items: T[], caja_: (t: T) => [number, number, number, number]) => {
    const r = new Map<number, T[]>();
    for (const it of items) {
      const [x0, z0, x1, z1] = caja_(it);
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
        const k = i * 100003 + j, l = r.get(k);
        if (l) l.push(it); else r.set(k, [it]);
      }
    }
    return r;
  };
  const iPlantas = indice(plantas, (q) => [q.b.x0 - 0.6, q.b.z0 - 0.6, q.b.x1 + 0.6, q.b.z1 + 0.6]);
  const enCasa = (x: number, z: number) => (iPlantas.get(celda(x, z)) ?? []).some((q) => x >= q.b.x0 - 0.6 && x <= q.b.x1 + 0.6 && z >= q.b.z0 - 0.6 && z <= q.b.z1 + 0.6 && dentro(x, z, q.p));
  const quitado = (x: number, z: number) => (d.sinContencion ?? []).some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
  const C35 = new Map<number, number[][]>();
  for (const c of centros) { const k = Math.floor(c[0] / 35) * 100003 + Math.floor(c[1] / 35), l = C35.get(k); if (l) l.push(c); else C35.set(k, [c]); }
  const cerca = (x: number, z: number) => {
    if (quitado(x, z)) return false;
    const i = Math.floor(x / 35), j = Math.floor(z / 35);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
      if ((C35.get(a * 100003 + b) ?? []).some(([cx, cz]) => Math.abs(cx - x) < 35 && Math.abs(cz - z) < 35)) return true;
    return false;
  };
  const tap: [number, number, number, number][] = [];
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) tap.push([t[k], t[k + 1], t[k + 2], t[k + 3]]);
  const iTap = indice(tap, ([ax, az, bx, bz]) => [Math.min(ax, bx) - 1.5, Math.min(az, bz) - 1.5, Math.max(ax, bx) + 1.5, Math.max(az, bz) + 1.5]);
  const junto = (x: number, z: number) => (iTap.get(celda(x, z)) ?? []).some(([ax, az, bx, bz]) => {
    const l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
    return Math.hypot(ax + (bx - ax) * u - x, az + (bz - az) * u - z) < 1.5;
  });
  const cMuro = new Color(), cRem = new Color();
  for (const [ci, c] of d.calles.entries()) {
    if (!URBANAS.has(c.tipo)) continue;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5], L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / 2));
      for (const sg of [1, -1]) {
        const nx = uz * sg, nz = -ux * sg, borde = c.ancho / 2 + 0.3;
        const perfil = Array.from({ length: n + 1 }, (_, i) => {
          const sx = ax + (ux * L * i) / n, sz = az + (uz * L * i) / n, ex = sx + nx * borde, ez = sz + nz * borde, base = suelo(ex, ez);
          let top = base, malo = enCasa(ex, ez) || junto(ex, ez) || !cerca(ex, ez);
          for (let o = 0.5; o <= 6 && !malo; o += 0.5) {
            const px = ex + nx * o, pz = ez + nz * o;
            if (enCasa(px, pz)) malo = true;
            top = Math.max(top, suelo(px, pz));
          }
          return { ex, ez, base, top, ok: !malo && top - base > 0.95 };
        });
        const id = `${ci}:${k}:${sg}`, horm = azar(id + 'h') < 0.2;
        matiz(horm ? '#b4ada2' : '#9c8668', azar(id), 0.06, cMuro);
        matiz(horm ? '#c4beb4' : '#b2a084', azar(id + 'r'), 0.05, cRem);
        for (let i = 0; i < n; i++) {
          const a = perfil[i], b = perfil[i + 1];
          if (!a.ok || !b.ok) continue;
          const ya = a.top + 0.15, yb = b.top + 0.15, G = 0.5;
          const A = (y: number, o = 0): V3 => [a.ex + nx * o, y, a.ez + nz * o], B = (y: number, o = 0): V3 => [b.ex + nx * o, y, b.ez + nz * o];
          m.marco = { ox: a.ex, oz: a.ez, ux, uz, tipo: horm ? 3 : 2, L: 2 };
          m.quad(B(b.base - 0.4), A(a.base - 0.4), A(ya), B(yb), cMuro, [-nx, 0, -nz]);
          m.marco = null;
          m.quad(A(ya), A(ya, G), B(yb, G), B(yb), cRem, [0, 1, 0]);
          m.quad(A(Math.min(a.base, ya - 1)), B(Math.min(b.base, yb - 1)), B(yb, G), A(ya, G), cMuro, [nx, 0, nz]);
          m.quad(B(yb - 0.12, -0.06), A(ya - 0.12, -0.06), A(ya, -0.06), B(yb, -0.06), cRem, [-nx, 0, -nz]);
          if (!perfil[i - 1]?.ok) m.quad(A(a.base - 0.4), A(a.base - 0.4, G), A(ya, G), A(ya), cMuro, [-ux, 0, -uz]);
          if (!perfil[i + 2]?.ok) m.quad(B(b.base - 0.4, G), B(b.base - 0.4), B(yb), B(yb, G), cMuro, [ux, 0, uz]);
          if (Math.min(a.top - a.base, b.top - b.base) > 1.4 && azar(id + 'v') < 0.6) {
            const pc = (P: (y: number, o?: number) => V3, y: number) => {
              const [x, , z] = P(0, 0.25);
              m.quad([x - 0.03, y, z], [x + 0.03, y, z], [x + 0.03, y + 1.3, z], [x - 0.03, y + 1.3, z], '#8d9296', [-nx, 0, -nz]);
              m.quad([x, y, z - 0.03], [x, y, z + 0.03], [x, y + 1.3, z + 0.03], [x, y + 1.3, z - 0.03], '#8d9296', [-ux, 0, -uz]);
            };
            pc(A, ya);
            m.quad(B(yb + 1.24, 0.25), A(ya + 1.24, 0.25), A(ya + 1.3, 0.25), B(yb + 1.3, 0.25), '#8d9296', [-nx, 0, -nz]);
            for (const h of [0.15, 0.55, 0.9]) m.quad(B(yb + h, 0.25), A(ya + h, 0.25), A(ya + h + 0.025, 0.25), B(yb + h + 0.025, 0.25), '#9aa1a6', [-nx, 0, -nz]);
          }
          segmentos.push([a.ex, a.ez, b.ex, b.ez]);
        }
      }
    }
  }
}
