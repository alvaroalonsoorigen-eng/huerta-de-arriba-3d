import { ShapeUtils, Vector2 } from 'three';
import { alturaSuelo, alturaTerreno, azar, pares, type Calle, type Datos } from '../datos';
import { PUEBLO } from '../pueblo';
import { faldon } from './bordes';
import { enRejilla, Lamina, limpia, plano } from './lamina';
import { Malla, MAT, matiz, type V3 } from './malla';

/** Contornos de los suelos y aceras hechos a mano (detalles.ts) y su altura: las puertas los miran para que el umbral quede encima. */
export const ACERAS: { q: number[]; sobre: number }[] = [];

export function firme(c: Calle): { color: string; sobre: number; mat: number } {
  const n = c.nombre ?? '', f = PUEBLO.firmes.find(([r]) => r.test(n));
  if (f) return { ...f[1], mat: MAT[f[1].mat] };
  // El asfalto de las calles menores pasa por debajo del hormigón: la junta sigue el borde de la calle que cruza y no queda un corte recto encima.
  if (c.firme === 'concrete') return { color: '#a69984', sobre: 0.12, mat: MAT.hormigon };
  if (c.firme === 'asphalt') return { color: '#6f6d6a', sobre: 0.1, mat: MAT.asfalto };
  if (c.tipo === 'primary' || c.tipo === 'tertiary') return { color: '#6f6d6a', sobre: 0.15, mat: MAT.asfalto };
  if (c.tipo === 'residential' || c.tipo === 'living_street' || c.tipo === 'pedestrian' || c.tipo === 'unclassified') return { color: '#b3aea3', sobre: 0.13, mat: MAT.hormigon };
  // Caminos con losa de hormigón vista en la foto aérea: por debajo de la calzada, para que la junta siga el borde del asfalto.
  if (c.tipo === 'service') return { color: '#a39985', sobre: 0.11, mat: MAT.hormigon };
  return { color: '#bfa780', sobre: 0.09, mat: MAT.tierra };
}

const ENLOSADA = /^$x/;

/** Eje del camino de hormigón de Santa María (detalles.ts): el camino de tierra que OSM pone debajo no se dibuja ahí, asomaba por las curvas. */
export const SANTA_MARIA: [number, number][] = [[-99.2, -213.5], [-102.4, -221], [-102.8, -232], [-103.3, -245], [-104, -256], [-104, -263], [-101.2, -270], [-95.4, -278.8], [-89, -288.4], [-84.4, -294.6], [-78.6, -299.4], [-70, -302.2], [-60, -302.9]];
const enSanta = (x: number, z: number, r = 2.4) => SANTA_MARIA.some((a, k) => { const b = SANTA_MARIA[k + 1]; if (!b) return false; const ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z) < r; });

/** Calles que el usuario ya dio por buenas: se dibujan como siempre y la lámina pasa por debajo. */
export const INTACTAS = [26780076];
const AEREA: [number, number][][] = [
  // Esquina de la calle: el borde redondeado se comía 40 cm de calzada.
  [[3.6, -64], [5.7, -64.7], [6.6, -64.6], [7.6, -63.4], [6.4, -62.8]],
  // Calle trasera entre las casas 3329601 a 3329702 y los prados: unía dos calles ya dibujadas y faltaba entera.
  [[41.4, -30], [41.6, -25.1], [42.6, -19.5], [44.5, -13.4], [47, -11.6], [54.4, 0.7], [56.3, 3.4], [57.2, 7], [60.7, 13.9], [66.5, 25], [66.5, 28.4], [76.6, 34], [82.2, 33.9], [76.6, 27.4], [71.7, 23], [68.1, 18.5], [64.4, 13.7], [61.6, 9.6], [60.4, 4.8], [58, 1.1], [54.3, -3.3], [50.7, -12.6], [48.2, -17.9], [47.6, -25.1], [46.5, -31]],
  // Pie de la casa 3431101 hasta su esquina: el firme acababa a media fachada y dejaba un hueco (el último metro y medio es estimado).
  [[65.2, -172.1], [67.7, -169.1], [67.2, -168.5], [66.4, -168.9], [64.6, -170.8]],
  // Explanada del cruce del noreste.
  [[110.9, -223], [117.1, -212.8], [123.4, -207.9], [128.8, -200.7], [131.4, -196.2], [137.7, -190], [150.2, -188.2], [152.5, -185.5], [152, -182.4], [146.6, -178.4], [141.3, -171.2], [135, -162.3], [128.8, -155.1], [123.8, -148.4], [122.5, -152.4], [120.6, -159.6], [122, -165.8], [121.9, -169.4], [124.3, -176.6], [124.7, -181.9], [124.3, -191.8], [122.5, -199.8], [117.1, -206.1], [112.2, -215.9]],
  // Lado norte de la calle del este: el eje del mapa va dos metros al sur del firme real.
  [[85, 37.1], [93.5, 44.6], [110, 51], [121.2, 55.7], [130.7, 58.4], [147.8, 64.3], [162.7, 69], [175.4, 73.8], [184.5, 73.3], [185, 82.3], [175.4, 78], [161.6, 72.2], [146.7, 68], [131.8, 62.7], [120, 57], [109, 53.1], [94.6, 47.2], [85, 42]],
];
/** Remates hechos a mano en San Juan y en La Fuente: ahí la lámina no cierra huecos por su cuenta. */
const VEDA = (d: Datos) => { const c = d.calles.find((q) => q.id === 309075196); return (x: number, z: number) => (x > -59 && x < -38 && z > -107 && z < -90) || (!!c && cercaDe(c, x, z, c.ancho / 2 + 1.5)); };

let LAMINA: Lamina;
/** El pavimento sin dibujar, para que las puertas sepan a qué altura queda delante de ellas. */
export function laminaPrevia(d: Datos): Lamina { mallaCalles(d, true); return LAMINA; }

export function mallaCalles(d: Datos, previa = false): Malla {
  const m = new Malla(); limpia('calles'); limpia('parcelas');
  // Firmes que se ven en la aérea del PNOA y que no están en el mapa de calles.
  for (const r of AEREA) for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) plano('calles', r[t[0]], r[t[1]], r[t[2]], 0.12, MAT.hormigon, '#b3aea3');
  // La hierba y la tierra de las parcelas mandan en su sitio: la lámina no cierra huecos encima de ellas.
  for (const s of d.parcelas?.suelos ?? []) if (s.t !== 'patio') { const r = pares(s.p) as [number, number][]; for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) plano('parcelas', r[t[0]], r[t[1]], r[t[2]], s.sobre ?? 0.04, MAT.hierba, '#4d5638'); }
  const rayas: ((l: Lamina) => void)[] = [];
  const carreteras = d.calles.filter((c) => c.tipo === 'primary' || c.tipo === 'tertiary');
  const cruces: [number, number][] = [];
  for (const c of carreteras) for (const k of [0, c.p.length - 3]) {
    const x = c.p[k], z = c.p[k + 2];
    if (carreteras.some((o) => o !== c && cercaDe(o, x, z, o.ancho / 2 + 3))) cruces.push([x, z]);
  }
  // Tramos en rejilla, para no rematar el borde que cae dentro de otra calle.
  const C = 12, tramos = new Map<string, [Calle, number][]>();
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) for (let i = Math.floor((Math.min(c.p[k], c.p[k + 3]) - 6) / C); i <= Math.floor((Math.max(c.p[k], c.p[k + 3]) + 6) / C); i++) for (let j = Math.floor((Math.min(c.p[k + 2], c.p[k + 5]) - 6) / C); j <= Math.floor((Math.max(c.p[k + 2], c.p[k + 5]) + 6) / C); j++) { const q = i + ',' + j; (tramos.get(q) ?? tramos.set(q, []).get(q)!).push([c, k]); }
  const puntas = new Map(d.calles.map((c): [Calle, [number, number, number][]] => [c, [0, c.p.length - 3].flatMap((k): [number, number, number][] => { const x = c.p[k], z = c.p[k + 2], w = Math.min(c.ancho, ...d.calles.filter((o) => o !== c && o.id === c.id && [0, o.p.length - 3].some((j) => Math.hypot(o.p[j] - x, o.p[j + 2] - z) < 0.05)).map((o) => o.ancho)); return w < c.ancho ? [[x, z, w]] : []; })]));
  const medio = (c: Calle, x: number, z: number) => Math.min(c.ancho, ...puntas.get(c)!.map(([a, b, w]) => w + Math.hypot(x - a, z - b) / 0.9)) / 2;
  const enOtra = (yo: Calle, x: number, z: number, mas = -0.3, vale?: (o: Calle) => boolean) => (tramos.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? []).some(([o, k]) => { if (o === yo || (vale && !vale(o))) return false; const ax = o.p[k], az = o.p[k + 2], ex = o.p[k + 3] - ax, ez = o.p[k + 5] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(ax + ex * t - x, az + ez * t - z) < medio(o, ax + ex * t, az + ez * t) + mas; });
  const juntas = (c: Calle) => firme(c).mat === MAT.hormigon && c.tipo !== 'service', turno = new Map(d.calles.map((c, k) => [c, k]));
  // Cuando el eje sigue en otro tramo más estrecho, el firme se abre poco a poco: sin esto quedaba un hombro cuadrado en la junta.
  let orden = 0;
  for (const c of d.calles) {
    const losas = ENLOSADA.test(c.nombre ?? '');
    const ancho = losas ? [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1] : [-1, -0.5, 0, 0.5, 1];
    const pts: [number, number][] = [];
    for (let k = 0; k < c.p.length; k += 3) pts.push([c.p[k], c.p[k + 2]]);
    const muestras: [number, number][] = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[k + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (losas ? 1.2 : 2.5)));
      for (let s = 0; s < n; s++) muestras.push([ax + ((bx - ax) * s) / n, az + ((bz - az) * s) / n]);
    }
    muestras.push(pts[pts.length - 1]);
    if (muestras.length < 2) continue;
    const { color, sobre: base, mat } = firme(c);
    m.mat = losas ? MAT.adoquin : mat;
    // Unos milímetros por calle: donde se cruzan dos firmes no parpadean ni hacen escalón.
    const sobre = base + (losas ? 0.03 : 0) + (orden++ % 5) * 0.0025;
    const semi = c.ancho / 2, media = (q: [number, number]) => medio(c, ...q);
    const filas: V3[][] = muestras.map((p, k) => {
      const a = muestras[Math.max(0, k - 1)], b = muestras[Math.min(muestras.length - 1, k + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
      const w = media(p);
      return ancho.map((f): V3 => {
        const x = p[0] + nx * w * f, z = p[1] + nz * w * f;
        // Bajo el enlosado de la plaza la calle sigue el terreno, no los peldaños: si no, asoma entre las losas.
        return [x, (c.nombre === 'Plaza San Vitores' ? alturaTerreno : alturaSuelo)(d, x, z) + sobre, z];
      });
    });
    // Dentro de la rejilla fina el firme va en la lámina común (lamina.ts); fuera, en su cinta.
    const quieta = INTACTAS.includes(c.id), lam = filas.map((q) => !losas && enRejilla(d, q[2][0], q[2][2])), sola = (k: number) => !quieta && lam[k];
    const tapada = c.tipo === 'track' ? filas.map((q) => enSanta(q[2][0], q[2][2])) : [];
    for (let k = 0; k + 1 < filas.length; k++) {
      if (tapada[k] && tapada[k + 1]) continue;
      for (let f = 0; f + 1 < ancho.length; f++) {
        const col = losas ? (k % 9 === 4 ? matiz('#b27f6c', azar(k * 7 + f), 0.06) : matiz('#a29b92', azar(c.id * 131 + k * 17 + f * 3), 0.05))
          : matiz(color, azar(c.id * 131 + Math.floor(k / 2) * 5), 0.045);
        if (lam[k] && lam[k + 1] && f === 0) { const e = (v: V3): [number, number] => [v[0], v[2]], a = e(filas[k][0]), b = e(filas[k][ancho.length - 1]), g = e(filas[k + 1][ancho.length - 1]), h = e(filas[k + 1][0]), t = '#' + col.getHexString(); plano('calles', a, b, g, sobre, mat, t, quieta); plano('calles', a, g, h, sobre, mat, t, quieta); }
        if (!sola(k) || !sola(k + 1)) m.quad(filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f], col, [0, 1, 0]);
      }
    }
    // Bordes y testeros: el firme se deshace en un arcén que baja al terreno, sin canto de lámina.
    { const u = ancho.length - 1, dir = (k: number, g: number): [number, number] => { const a = filas[k][0], b = filas[k][u], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [((b[0] - a[0]) / l) * g, ((b[2] - a[2]) / l) * g]; };
      const y = (x: number, z: number) => alturaSuelo(d, x, z), no = (x: number, z: number) => (!quieta && !losas && enRejilla(d, x, z)) || enOtra(c, x, z) || (c.tipo === 'track' && enSanta(x, z, 3.4)), tr = mat === MAT.tierra ? matizado(color) : '#80766a';
      // Entre dos calles pavimentadas que se tocan no hay arcén: la tira de tierra quedaba pintada encima del asfalto.
      const junto = mat === MAT.tierra ? undefined : (x: number, z: number) => enOtra(c, x, z, 0.05, (o) => firme(o).mat !== MAT.tierra);
      faldon(m, filas.map((q) => q[0]), (k) => dir(k, -1), y, color, m.mat, c.id % 997, no, tr, junto); faldon(m, filas.map((q) => q[u]), (k) => dir(k, 1), y, color, m.mat, (c.id % 997) + 1, no, tr, junto);
      for (const [k, h] of [[0, 1], [filas.length - 1, filas.length - 2]]) { const a = filas[k][Math.floor(u / 2)], b = filas[h][Math.floor(u / 2)], l = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1, e: [number, number] = [(a[0] - b[0]) / l, (a[2] - b[2]) / l]; faldon(m, filas[k], () => e, y, color, m.mat, c.id % 991, no, tr, junto); } }
    // Juntas de retracción del hormigón y su línea central, como en las calles reales del pueblo.
    if (mat === MAT.hormigon && !losas && c.tipo !== 'service') m.con(MAT.liso, () => {
      const J = '#6d675d', e = 0.012, sube = (v: V3): V3 => [v[0], v[1] + 0.006, v[2]];
      // Donde se cruzan dos calles de hormigón manda la más ancha: las rayas de la otra quedaban sueltas en mitad del cruce.
      const ajena = (p: V3, q: V3) => enOtra(c, (p[0] + q[0]) / 2, (p[2] + q[2]) / 2, 0, (o) => juntas(o) && (o.ancho > c.ancho || (o.ancho === c.ancho && turno.get(o)! < turno.get(c)!)));
      for (let k = 1; k + 1 < filas.length; k++) {
        const A = filas[k], B = filas[k + 1], l = Math.hypot(B[2][0] - A[2][0], B[2][2] - A[2][2]) || 1;
        const w = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
        if (sola(k) && sola(k + 1)) {
          const E = (v: V3): [number, number] => [v[0], v[2]], par = k % 2 === 0 && !A.some((p, f) => f > 0 && ajena(A[f - 1], p)), eje = !ajena(A[2], B[2]);
          rayas.push((L) => { const dura = (v: V3) => { const q = L.clase(v[0], v[2]); return q >= 0 && L.clases[q].mat === MAT.hormigon; }; const Y = A[ancho.length - 1], en = (t: number): V3 => [A[0][0] + (Y[0] - A[0][0]) * t, 0, A[0][2] + (Y[2] - A[0][2]) * t]; if (par && [0.05, 0.3, 0.5, 0.7, 0.95].every((t) => dura(en(t)))) L.tira(m, E(en(0.012)), E(en(0.988)), 0.024, J, 0.005); if (eje && dura(A[2]) && dura(B[2])) L.tira(m, E(A[2]), E(B[2]), 0.024, J, 0.005); });
          continue;
        }
        if (k % 2 === 0 && !A.some((p, f) => f > 0 && ajena(A[f - 1], p))) for (let f = 0; f + 1 < ancho.length; f++) m.quad(sube(A[f]), sube(A[f + 1]), sube(w(A[f + 1], B[f + 1], (e * 2) / l)), sube(w(A[f], B[f], (e * 2) / l)), J, [0, 1, 0]);
        const tr = e / Math.max(0.5, media(muestras[k]));
        if (!ajena(A[2], B[2])) m.quad(sube(w(A[2], A[1], tr)), sube(w(A[2], A[3], tr)), sube(w(B[2], B[3], tr)), sube(w(B[2], B[1], tr)), J, [0, 1, 0]);
      }
    });
    // Dentro del pueblo la carretera no lleva líneas pintadas (comprobado en Street View); 1089721912 es la entrada junto a las casas y no trae nombre.
    if ((c.tipo === 'primary' || c.tipo === 'tertiary') && !c.nombre && c.id !== 1089721912) {
      let acc = 0;
      // Los trazos discontinuos van enteros: si un cruce corta uno, no se pinta el trozo que sobra.
      const cortados = new Set<number>();
      { let t = 0; for (let k = 0; k + 1 < muestras.length; k++) { const [ax, az] = muestras[k], [bx, bz] = muestras[k + 1], t0 = t; t += Math.hypot(bx - ax, bz - az); if (cruces.some(([x, z]) => Math.hypot(ax - x, az - z) <= c.ancho + 4 || Math.hypot(bx - x, bz - z) <= c.ancho + 4)) for (let n = Math.floor(t0 / 7.5); n * 7.5 < t; n++) if (n * 7.5 + 3.5 > t0) cortados.add(n); } cortados.add(Math.floor(t / 7.5)); }
      for (let k = 0; k + 1 < muestras.length; k++) {
        const [ax, az] = muestras[k], [bx, bz] = muestras[k + 1], l = Math.hypot(bx - ax, bz - az);
        const libre = cruces.every(([x, z]) => Math.hypot(ax - x, az - z) > c.ancho + 4 && Math.hypot(bx - x, bz - z) > c.ancho + 4);
        const antes = acc;
        acc += l;
        if (!libre || l < 0.05) continue;
        const nx = -(bz - az) / l, nz = (bx - ax) / l;
        // La raya sigue el mismo sesgo que el borde del firme: en las curvas cada tramo iba por su lado y se cortaba.
        const u = ancho.length - 1, sesgo = (q: V3[]): [number, number] => { const L = Math.hypot(q[u][0] - q[0][0], q[u][2] - q[0][2]) || 1; return [(q[u][0] - q[0][0]) / L, (q[u][2] - q[0][2]) / L]; }, na = sesgo(filas[k]), nb = sesgo(filas[k + 1]);
        const tira = (o: number, w: number) => {
          if (sola(k) && sola(k + 1)) { rayas.push((L) => L.tira(m, [ax + na[0] * o, az + na[1] * o], [bx + nb[0] * o, bz + nb[1] * o], w, '#d5d2c8', 0.012, MAT.liso, na, nb)); return; }
          const p = (x: number, z: number, f: number): V3 => { const n = x === ax && z === az ? na : nb, px = x + n[0] * (o + f * w), pz = z + n[1] * (o + f * w); return [px, alturaSuelo(d, px, pz) + sobre + 0.015, pz]; };
          m.quad(p(ax, az, -0.5), p(ax, az, 0.5), p(bx, bz, 0.5), p(bx, bz, -0.5), '#d5d2c8', [0, 1, 0]);
        };
        // En la entrada del cruce por el oeste la línea de borde está gastada (Street View, marzo de 2025): no se pinta el quiebro.
        if (c.id !== 132540977 || ax < -78) { tira(semi - 0.35, 0.12); tira(-(semi - 0.35), 0.12); }
        for (let n = Math.floor(antes / 7.5); n * 7.5 < acc; n++) {
          const a = Math.max(antes, n * 7.5), b = Math.min(acc, n * 7.5 + 3.5);
          if (b - a < 0.01 || cortados.has(n)) continue;
          if (sola(k) && sola(k + 1)) { const e = (t: number): [number, number] => [ax + (bx - ax) * ((t - antes) / l), az + (bz - az) * ((t - antes) / l)]; rayas.push((L) => L.tira(m, e(a), e(b), 0.12, '#d5d2c8', 0.012)); continue; }
          const q = (t: number, f: number): V3 => { const e = (t - antes) / l, x = ax + (bx - ax) * e + nx * f * 0.12, z = az + (bz - az) * e + nz * f * 0.12; return [x, alturaSuelo(d, x, z) + sobre + 0.015, z]; };
          m.quad(q(a, -0.5), q(a, 0.5), q(b, 0.5), q(b, -0.5), '#d5d2c8', [0, 1, 0]);
        }
      }
    }
  }
  LAMINA = new Lamina(d, { veda: VEDA(d) }); if (previa) return m;
  const L = LAMINA; L.pinta(m); for (const f of rayas) f(L);
  return m;
}

const matizado = (c: string) => '#' + matiz(c, 0, 0.14).getHexString();

function cercaDe(c: Calle, x: number, z: number, r: number) {
  for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5];
    const l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
    if (Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) < r) return true;
  }
  return false;
}
