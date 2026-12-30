import { Color, ShapeUtils, Vector2, SRGBColorSpace } from 'three';
import { alturaSuelo, azar, caja, dentro, registrarSuelo, type Calle, type Datos, type Edificio, type Fachada } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';
import { PIEZAS, SUELTAS } from './casas';
import { aleroTeja } from './diez';
import { macetas } from './macetas';
import { rincon26 } from './rincon26';
import { caraPlaza, fichasPlaza } from './plazacasas';
import { PIZARRA } from './kit';
import { ACERAS, firme, INTACTAS, laminaPrevia } from './calles';
import { limpia, plano } from './lamina';
import { esMonumento, mallaMonumentos } from './monumentos';
import { esCalleja2 } from './calleja2';
import { SITIOS } from './numeros';
import { antena, arcoRebajado, pintarForja, elegirCochera, balconR, cables, contador, placa, portonR, puertaR, recercado, reja, teja, ventanaR, type Hueco } from './carpinteria';

/** Casas hechas a mano: levantan ellas mismas su fachada principal. */
type Casa = { id: string; fachada: (m: Malla, P: Pared, o: { g: (s: number) => number; ale: number }) => void; alero: (m: Malla, P: Pared, o: { ale: number; vuelo: number; pendiente: number }) => void };
const DECORADA: Record<string, ((m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[], pared: string) => void) | undefined> = {};
const A_MEDIDA: Record<string, Omit<Casa, 'id'>> = {};

/** Casas con piezas hechas a mano (casas.ts): el motor común no las retoca. */
const FIJA = (id: string) => !!PIEZAS[id];

const PLANTA = 2.65, BAJA = 3.0;
const VUELO = 0.45, CANTO_ALERO = 0.18;
const TEJA = '#a8664c';

const hsl = { h: 0, s: 0, l: 0 };
function tejado(foto: string | null, t: number, nave: boolean, out: Color) {
  out.set(foto ?? TEJA);
  out.getHSL(hsl);
  if (nave && hsl.s < 0.1) return matiz(foto!, t, 0.05, out);
  // Teja: la foto aérea del IGN sale lavada. Dice qué tejado es más claro o más rojo; los tonos, pardos y rojo vino, son los de la foto libre de Commons (julio de 2025).
  if (!nave) {
    out.getHSL(hsl, SRGBColorSpace);
    const lejos = !foto || (hsl.h > 70 / 360 && hsl.h < 330 / 360), en = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a))), rojo = lejos ? 0.3 : en(hsl.s, 0.13, 0.46), claro = lejos ? 0.4 : en(hsl.l, 0.46, 0.74);
    return out.setHSL((16 - 7 * rojo + (t - 0.5) * 6) / 360, 0.12 + 0.2 * rojo * rojo + (t - 0.5) * 0.05, 0.27 + 0.12 * claro + (t - 0.5) * 0.04, SRGBColorSpace);
  }
  const deg = hsl.h * 360, lejos = deg > 70 && deg < 330;
  const h = foto && !lejos ? hsl.h + ((18 / 360 - (deg >= 330 ? hsl.h - 1 : hsl.h)) * 0.7) : 18 / 360;
  out.setHSL(h + (t - 0.5) * 0.02, 0.36 + t * 0.12, Math.min(0.5, Math.max(0.3, hsl.l * 0.72)));
  return out;
}

export type Segmento = [number, number, number, number];
type P2 = [number, number];

function alero(e: Edificio): number {
  const n = e.plantas ?? 1;
  if (e.fachada?.at) return e.fachada.at;
  if (e.at) return e.at;
  if (n <= 0) return 2.6;
  return BAJA + (n - 1) * PLANTA;
}

function area(r: P2[]) {
  let s = 0;
  for (let k = 0, l = r.length - 1; k < r.length; l = k++) s += r[l][0] * r[k][1] - r[k][0] * r[l][1];
  return s / 2;
}

function cumbrera(ext: P2[], frente?: [number, number]) {
  if (frente) {
    // En casas entre medianeras el caballete va paralelo a la calle y el agua cae a la fachada.
    const [ux, uz] = frente, vs = ext.map(([x, z]) => -x * uz + z * ux), v0 = Math.min(...vs), v1 = Math.max(...vs);
    return { tx: -uz, tz: ux, centro: (v0 + v1) / 2, semi: Math.max(0.5, (v1 - v0) / 2) };
  }
  let mejor = { area: Infinity, ux: 1, uz: 0, v0: 0, v1: 0, u0: 0, u1: 0 };
  for (let k = 0; k < ext.length; k++) {
    const [ax, az] = ext[k], [bx, bz] = ext[(k + 1) % ext.length];
    const l = Math.hypot(bx - ax, bz - az);
    if (l < 0.5) continue;
    const ux = (bx - ax) / l, uz = (bz - az) / l;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of ext) {
      const u = x * ux + z * uz, v = -x * uz + z * ux;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const a = (u1 - u0) * (v1 - v0);
    if (a < mejor.area) mejor = { area: a, ux, uz, u0, u1, v0, v1 };
  }
  let tx = -mejor.uz, tz = mejor.ux, t0 = mejor.v0, t1 = mejor.v1;
  if (mejor.u1 - mejor.u0 < mejor.v1 - mejor.v0) { tx = mejor.ux; tz = mejor.uz; t0 = mejor.u0; t1 = mejor.u1; }
  return { tx, tz, centro: (t0 + t1) / 2, semi: Math.max(0.5, (t1 - t0) / 2) };
}

/** Lados con vecinos: si un lado entero está pegado, en qué puntos se parte y si algo tapa el alero. */
function medianeras(eds: Edificio[]) {
  const celdas = new Map<string, { b: number; s: Segmento }[]>();
  const todos: { b: number; s: Segmento }[] = [];
  eds.forEach((e, b) => {
    const r = pares(e.p);
    r.forEach((p, k) => {
      const q = r[(k + 1) % r.length];
      const it = { b, s: [p[0], p[1], q[0], q[1]] as Segmento };
      todos.push(it);
      const i0 = Math.floor(Math.min(p[0], q[0]) / 4), i1 = Math.floor(Math.max(p[0], q[0]) / 4);
      const j0 = Math.floor(Math.min(p[1], q[1]) / 4), j1 = Math.floor(Math.max(p[1], q[1]) / 4);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const kk = i + ',' + j;
        (celdas.get(kk) ?? celdas.set(kk, []).get(kk)!).push(it);
      }
    });
  });
  const altos = eds.map((e) => (esMonumento(e.id) ? -1e9 : e.h1 + alero(e)));
  const pegado = (b: number, p: P2, q: P2, desde = -Infinity) => {
    const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
    for (const o of celdas.get(Math.floor(mx / 4) + ',' + Math.floor(mz / 4)) ?? []) {
      if (o.b === b || altos[o.b] < desde) continue;
      const [ax, az, bx, bz] = o.s;
      const ol = Math.hypot(bx - ax, bz - az) || 1, ox = (bx - ax) / ol, oz = (bz - az) / ol;
      if (Math.abs(ux * oz - uz * ox) > 0.18) continue;
      const t = Math.max(0, Math.min(1, ((mx - ax) * ox + (mz - az) * oz) / ol));
      if (Math.hypot(mx - ax - ox * ol * t, mz - az - oz * ol * t) < 0.45) return true;
    }
    return false;
  };
  /** Vecinos cuyas paredes pasan a menos de un metro del lado. */
  const cercanos = (b: number, p: P2, q: P2) => {
    const r = new Set<number>();
    for (let i = Math.floor((Math.min(p[0], q[0]) - 1) / 4); i <= Math.floor((Math.max(p[0], q[0]) + 1) / 4); i++)
      for (let j = Math.floor((Math.min(p[1], q[1]) - 1) / 4); j <= Math.floor((Math.max(p[1], q[1]) + 1) / 4); j++)
        for (const o of celdas.get(i + ',' + j) ?? []) if (o.b !== b) r.add(o.b);
    return r;
  };
  /** Parte el lado p-q donde empieza o acaba un vecino: cada tramo dice si lleva alero (`libre`) o si ahí hay otra casa. */
  const tramos = (b: number, p: P2, q: P2, vuelo: number, ale: number): { u: P2; w: P2; libre: boolean }[] => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, cs = [...cercanos(b, p, q)], ss = [0, l];
    if (l < 0.6) return [{ u: p, w: q, libre: !pegado(b, p, q) }];
    for (const c of cs) for (let k = 0, v = eds[c].p; k < v.length; k += 2) {
      const s = (v[k] - p[0]) * ux + (v[k + 1] - p[1]) * uz, t = (v[k] - p[0]) * uz - (v[k + 1] - p[1]) * ux;
      if (s > 0.3 && s < l - 0.3 && t > -0.45 && t < vuelo + 0.1 && ss.every((x) => Math.abs(x - s) > 0.3)) ss.push(s);
    }
    ss.sort((x, y) => x - y);
    const en = (s: number, t = 0): P2 => [p[0] + ux * s + uz * t, p[1] + uz * s - ux * t], r: { u: P2; w: P2; libre: boolean }[] = [];
    for (let i = 0; i + 1 < ss.length; i++) {
      const u = i ? en(ss[i]) : p, w = i + 2 < ss.length ? en(ss[i + 1]) : q, m = en((ss[i] + ss[i + 1]) / 2, Math.max(0.12, vuelo * 0.8));
      const libre = !pegado(b, u, w) && !cs.some((c) => altos[c] > ale - 0.4 && dentro(m[0], m[1], eds[c].p)), a = r[r.length - 1];
      if (a && a.libre === libre) a.w = w; else r.push({ u, w, libre });
    }
    return r;
  };
  return { pegado, tramos };
}

const SILLAR = '#bfa172', SILLAR_CLARO = '#cdb791', CRISTAL = '#2a2724';
const MADERA = '#5a3d2b', LOSA = '#cfc8ba', ENCALADO = '#f1ede6';
export const TROZO = 64;
export type Detalle = { x: number; z: number; malla: Malla };

const esNave = (e: Edificio) => e.uso === 'industrial' || e.uso === 'agricola';
const centro = (r: P2[]) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);

function fichas(eds: Edificio[]): Fachada[] {
  const cs = eds.map((e) => centro(pares(e.p)));
  const con = eds.map((e, i) => (e.fachada ? i : -1)).filter((i) => i >= 0);
  return eds.map((e, i) => {
    if (e.fachada) return e.fachada;
    let mejor = -1, md = Infinity;
    for (const j of con) {
      if (esNave(eds[j]) !== esNave(e)) continue;
      const d = Math.hypot(cs[j][0] - cs[i][0], cs[j][1] - cs[i][1]);
      if (d < md) { md = d; mejor = j; }
    }
    if (mejor < 0) return esNave(e) ? { m: 'b', c: '#e4e0d6', k: '#9aa0a6' } : { m: 'r', c: '#efe4cc', k: '#6e4a32' };
    const f: Fachada = { ...eds[mejor].fachada! };
    delete f.frente; delete f.h; delete f.b; delete f.arco; delete f.mi; delete f.bc; delete f.te; delete f.e;
    // Lo que se vio en una casa concreta no se copia a la de al lado: ni la planta alta de otro color ni la cubierta de placa.
    delete f.c2; delete f.m2; delete f.cu; delete f.ca; delete f.av; delete f.sol; delete f.otras; delete f.no; delete f.cb; delete f.ac; delete f.at; delete f.pl; delete f.un; delete f.ya;
    return f;
  });
}

const TIPO: Record<string, number> = { v: 57, s: 1, m: 2, r: 3, l: 8, L: 4, p: 6, b: 5, x: 3, q: 51, g: 53 };

type Ctx = {
  e: Edificio; f: Fachada; ale: number; vuelo: number; rnd: (k: string) => number;
  suelo: (x: number, z: number) => number; carp: Color; puerta: Color; piedra: boolean; alfeizar: string;
  hueco: { s0: number; s1: number; y: number; y0?: number } | null;
  /** Puerta en arco: no recorta el muro, así que se apunta aquí para que el número de portal vaya en la clave, como en las fotos. */
  arco?: Hueco;
  mm: Malla; cortes: Hueco[]; cont: [number, number][]; pared: Color; paredAlta: Color; yAlta: number;
  /** Altura del tejado sobre un punto de la pared: tope de los huecos medidos en foto. */
  techo: (x: number, z: number) => number;
};

export type Sala = { p: number[]; y: number; puerta?: [number, number, number, number] };
export const SALAS: Sala[] = [];
export function abrirSala(d: Datos | undefined, segs: Segmento[], sala: [number, number][], y0: number,
  puerta: { u: [number, number]; w: [number, number]; g: number } | null, suelo: (x: number, z: number) => number) {
  const p = sala.flat();
  const nueva = !SALAS.some((q) => q.p.length === p.length && q.p.every((v, i) => Math.abs(v - p[i]) < 1e-6));
  if (nueva) SALAS.push({ p, y: y0, puerta: puerta ? [...puerta.u, ...puerta.w] : undefined });
  let ux = 0, uz = 0, nx = 0, nz = 0, W = 0;
  if (puerta) {
    W = Math.hypot(puerta.w[0] - puerta.u[0], puerta.w[1] - puerta.u[1]);
    ux = (puerta.w[0] - puerta.u[0]) / W; uz = (puerta.w[1] - puerta.u[1]) / W;
    const cx = sala.reduce((t, q) => t + q[0], 0) / sala.length, cz = sala.reduce((t, q) => t + q[1], 0) / sala.length;
    nx = -uz; nz = ux;
    if ((cx - puerta.u[0]) * nx + (cz - puerta.u[1]) * nz < 0) { nx = -nx; nz = -nz; }
  }
  for (let k = 0; k < sala.length; k++) {
    const a = sala[k], b = sala[(k + 1) % sala.length];
    if (puerta) {
      const da = (a[0] - puerta.u[0]) * nx + (a[1] - puerta.u[1]) * nz, db = (b[0] - puerta.u[0]) * nx + (b[1] - puerta.u[1]) * nz;
      if (Math.abs(da) < 0.7 && Math.abs(db) < 0.7) {
        const sa = (a[0] - puerta.u[0]) * ux + (a[1] - puerta.u[1]) * uz, sb = (b[0] - puerta.u[0]) * ux + (b[1] - puerta.u[1]) * uz;
        const at = (sv: number): [number, number] => [a[0] + ((b[0] - a[0]) * (sv - sa)) / (sb - sa || 1), a[1] + ((b[1] - a[1]) * (sv - sa)) / (sb - sa || 1)];
        const lo = Math.min(sa, sb), hi = Math.max(sa, sb);
        if (lo < -0.02) segs.push([...at(lo), ...at(Math.min(hi, 0))] as Segmento);
        if (hi > W + 0.02) segs.push([...at(Math.max(lo, W)), ...at(hi)] as Segmento);
        continue;
      }
    }
    const cp = cortePaso(a, b);
    if (cp) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (sv: number): [number, number] => [a[0] + ((b[0] - a[0]) * sv) / L, a[1] + ((b[1] - a[1]) * sv) / L];
      if (cp.s0 > 0.02) segs.push([a[0], a[1], ...at(cp.s0)] as Segmento);
      if (cp.s1 < L - 0.02) segs.push([...at(cp.s1), b[0], b[1]] as Segmento);
      continue;
    }
    segs.push([a[0], a[1], b[0], b[1]]);
  }
  if (!d || !nueva) return;
  if (puerta) {
    const T0 = -0.5, T1 = 0.4, gOut = suelo(puerta.u[0] + ux * W / 2 - nx * 0.5, puerta.u[1] + uz * W / 2 - nz * 0.5);
    const st = (x: number, z: number) => [(x - puerta.u[0]) * ux + (z - puerta.u[1]) * uz, (x - puerta.u[0]) * nx + (z - puerta.u[1]) * nz];
    const cs = [[0, T0], [W, T0], [W, T1], [0, T1]].map(([sv, t]) => [puerta.u[0] + ux * sv + nx * t, puerta.u[1] + uz * sv + nz * t]);
    const bb = caja(cs.flat());
    if (y0 > gOut + 0.03) registrarSuelo(d, {
      ...bb,
      dentro: (x, z) => { const [sv, t] = st(x, z); return sv >= -0.05 && sv <= W + 0.05 && t >= T0 && t <= T1; },
      y: (x, z) => { const [, t] = st(x, z); return gOut + (y0 - gOut) * Math.max(0, Math.min(1, (t - T0) / (0.15 - T0))); },
    });
  }
  const bb = caja(p);
  registrarSuelo(d, { ...bb, dentro: (x, z) => dentro(x, z, p), y: () => y0 });
}

export function mallaEdificios(eds: Edificio[], suelo: (x: number, z: number) => number, datos?: Datos) {
  limpia('casas'); prepararAlzada(datos); HUECOS.length = 0; fichasPlaza(eds);
  const m = new Malla();
  const segmentos: Segmento[] = [];
  // Donde no hay medida del láser y la foto enseña más de lo que cabe bajo el alero supuesto, el alero sube lo justo (1,3 m como mucho).
  for (const e of eds) {
    const f = e.fachada; if (!f?.frente || !f.h || e.at || f.at || esMonumento(e.id) || FIJA(e.id)) continue;
    const [ax, az, bx, bz] = f.frente, l = Math.hypot(bx - ax, bz - az) || 1, filas = f.h.split('/').map((q) => q.trim().split(/\s+/)).filter((q) => q.some((t) => t !== '_'));
    if (!filas.length) continue;
    let nx = (bz - az) / l * 0.6, nz = -(bx - ax) / l * 0.6; if (dentro((ax + bx) / 2 + nx, (az + bz) / 2 + nz, e.p)) { nx = -nx; nz = -nz; }
    const gs = [0.2, 0.5, 0.8].map((t) => suelo(ax + (bx - ax) * t + nx, az + (bz - az) * t + nz)), altas = filas.slice(1);
    const bajo = filas[0].some((t) => t[0] === 'G') ? (f.gh ?? 2.5) + 0.45 : filas[0].some((t) => 'PA'.includes(t[0])) ? 2.55 : 2.2;
    const falta = Math.max(...gs) + bajo + altas.reduce((s, q) => s + (q.every((t) => t[0] === 'v' || t === '_') ? 0.9 : 1.75), 0) - (e.h1 + alero(e));
    // Huecos medidos en foto («V@centro:ancho:vuelo:abajo:arriba»): cabe hasta el dintel más alto.
    const tope = Math.max(0, ...filas.flat().map((t) => (t[0] === 'L' ? 0 : +(t.split('@')[1]?.split(':')[4] ?? 0))));
    if (tope) { const m = suelo((ax + bx) / 2 + nx, (az + bz) / 2 + nz) + tope + 0.3 - (e.h1 + alero(e)); if (m > 0.05) e.at = alero(e) + Math.min(1.3, m); continue; }
    if (falta > 0.05) e.at = alero(e) + Math.min(1.3, falta);
  }
  const { pegado: esMedianera, tramos: tramosDe } = medianeras(eds);
  const fs = fichas(eds);
  const trozos = new Map<string, Detalle>();
  const detalle = (x: number, z: number) => {
    const i = Math.floor(x / TROZO), j = Math.floor(z / TROZO), k = i + ',' + j;
    if (!trozos.has(k)) trozos.set(k, { x: (i + 0.5) * TROZO, z: (j + 0.5) * TROZO, malla: new Malla() });
    return trozos.get(k)!.malla;
  };
  const cTeja = new Color(), cFach = new Color(), cZoc = new Color(), cCanto = new Color(), cPied = new Color(), cAlta = new Color();
  const pasos = [...pasosDeSalas(eds, suelo), ...puertasEntre(suelo)];
  PASOS.length = 0;
  PASOS.push(...pasos);
  const paso = cortePaso;
  eds.forEach((e, idx) => {
    if (esMonumento(e.id) || esCalleja2(e.id)) return;
    const ext = pares(e.p);
    if (ext.length < 3) return;
    const huecos = (e.huecos ?? []).map(pares).filter((h) => h.length >= 3);
    if (area(ext) < 0) ext.reverse();
    for (const h of huecos) if (area(h) > 0) h.reverse();

    const f = fs[idx];
    pintarForja(f.fj); elegirCochera(f.po);
    const t = azar(e.id);
    const rnd = (k: string) => azar(e.id + k);
    const nave = esNave(e);
    const fija = FIJA(e.id), ref = fija ? e.id : e.id.split('_')[0], ruina = (e.estado === 'ruina' && f.e !== '') || f.e === 'ruina'; // e: '' en la ficha = la foto la muestra entera
    const [cx, cz] = centro(ext);
    const dm = detalle(cx, cz);
    if (e.id === 'aerea-3229611') { rincon26(m, dm, suelo, segmentos); return; } // leñera, murete y verja de Sebastianas, dibujados aparte
    const base = e.h0 - 1.5;
    const ale = e.h1 + alero(e);
    const al = f.al === 'no' || f.pl ? '' : f.al ?? (f.m === 'b' || nave ? '' : rnd('al') < (f.m === 'r' ? 0.45 : 0.25) ? 'ladrillo' : rnd('al') > 0.65 ? 'madera' : '');
    const vuelo = f.vu ?? (nave ? 0.25 : al === 'madera' ? 0.62 : al === 'ladrillo' || al === 'teja' ? 0.32 : VUELO);
    // Canto del tejado: tablero y teja, unos 9 cm. Con 18 parecía una viga lisa.
    const CANTO = fija || nave || f.pl ? CANTO_ALERO : 0.09;
    let principal = -1;
    if (f.frente) {
      const [fx0, fz0, fx1, fz1] = f.frente;
      principal = ext.findIndex((p, a) => {
        const q = ext[(a + 1) % ext.length];
        return (Math.hypot(p[0] - fx0, p[1] - fz0) < 0.3 && Math.hypot(q[0] - fx1, q[1] - fz1) < 0.3)
          || (Math.hypot(p[0] - fx1, p[1] - fz1) < 0.3 && Math.hypot(q[0] - fx0, q[1] - fz0) < 0.3);
      });
    }
    if (principal < 0) {
      let lm = 0;
      ext.forEach((p, a) => {
        const q = ext[(a + 1) % ext.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l > lm && !esMedianera(idx, p, q)) { lm = l; principal = a; }
      });
    }

    const libreP = principal >= 0 && !esMedianera(idx, ext[principal], ext[(principal + 1) % ext.length]);
    let dirP: [number, number] | undefined;
    if (!nave && libreP) { const p = ext[principal], q = ext[(principal + 1) % ext.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 1.5) dirP = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }
    // «ca»: tejado a cuatro aguas sobre el rectángulo de la casa; si el Catastro la parte, todas sus partes llevan el mismo rectángulo.
    const caja = f.ca ? f.ca === 1 ? ext : pares(f.ca) : null;
    const k = cumbrera(caja ?? ext, caja ? (f.cp ? e.eje : undefined) : nave ? (f.ej ? e.eje : undefined) : f.gi ? undefined : e.eje ?? dirP);
    // Ficha `un`: una sola agua, con la cumbre en el borde de ese lado. Ficha `pl`: cubierta plana.
    if (f.un) { k.centro += f.un * k.semi; k.semi *= 2; }
    const pendienteTejado = f.pl ? 0 : f.pd ?? (nave ? 0.2 : 0.32);
    const sube = Math.min(k.semi * pendienteTejado, nave ? 2.5 : 3.2);
    const dist = (x: number, z: number) => x * k.tx + z * k.tz - k.centro;
    const largo = caja?.map(([x, z]) => z * k.tx - x * k.tz) ?? [0], cl = (Math.max(...largo) + Math.min(...largo)) / 2, sl = (Math.max(...largo) - Math.min(...largo)) / 2;
    /** Distancia a cada uno de los cuatro bordes: manda la menor. */
    const lados = (caja ? (caja.length === 4 ? (() => { // Lados del rectángulo tal como son: si la esquina no es recta, el alero sigue la pared.
      const mx = caja.reduce((a, p) => a + p[0], 0) / 4, mz = caja.reduce((a, p) => a + p[1], 0) / 4;
      return caja.map((p, i) => { const q = caja[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; if ((mx - p[0]) * nx + (mz - p[1]) * nz < 0) { nx = -nx; nz = -nz; } const e_ = Math.abs(nx * k.tx + nz * k.tz) < 0.7 ? f.cf ?? 1 : 1; return (x: number, z: number) => ((x - p[0]) * nx + (z - p[1]) * nz) * e_; });
    })() : [1, -1].flatMap((s) => [(x: number, z: number) => k.semi - s * dist(x, z), (x: number, z: number) => (sl - s * (z * k.tx - x * k.tz - cl)) * (f.cf ?? 1)])) : null) ?? null;
    const g0 = f.tp && lados?.[f.tp[0]], [, dc, cc] = f.tp ?? [0, 0, 0];
    // «cp»: lados de «ca» que acaban en piñón, sin faldón. «tp»: la cumbre, a esa distancia del alero; detrás casi no cae.
    const aguas = lados && [...lados.filter((_, i) => !f.cp?.includes(i)), ...(g0 ? [(x: number, z: number) => dc - (g0(x, z) - dc) * cc] : [])];
    const alto = aguas ? (x: number, z: number) => ale + (sube / k.semi) * Math.min(...aguas.map((g) => g(x, z))) : (x: number, z: number) => ale + sube * (1 - Math.abs(dist(x, z)) / k.semi);
    /** Parte un tramo donde el tejado cambia de faldón. */
    const quiebros = (p: P2, q: P2): P2[][] => {
      const ts = [0, 1], en = (s: number): P2 => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
      aguas!.forEach((g, i) => aguas!.slice(i + 1).forEach((o) => { const a = g(...p) - o(...p), b = g(...q) - o(...q); if (a * b < 0) ts.push(a / (a - b)); }));
      ts.sort((a, b) => a - b); return ts.slice(1).map((s, i): P2[] => [i ? en(ts[i]) : p, i === ts.length - 2 ? q : en(s)]);
    };

    // Cubierta de placa ondulada: ni tejas en el borde ni caballete.
    const placa_ = f.cu === 'placa', pizarra = f.cu === 'pizarra', liso = nave || placa_ || pizarra || !!f.pl;
    if (placa_) matiz(f.tj ?? '#8f8d86', t, 0.04, cTeja); else if (pizarra) matiz(PIZARRA, t, 0.04, cTeja); else if (f.tj) cTeja.set(f.tj); else tejado(e.color, t, nave, cTeja);
    matiz(f.c, azar(ref + 'f'), 0.03, cFach); // todas las partes de una parcela, del mismo tono y con el zócalo a la misma altura
    if (ruina) cFach.lerp(new Color('#7a6a56'), 0.35);
    else if (f.e === 'mal') cFach.multiplyScalar(0.95);
    if (f.c2) matiz(f.c2, azar(ref + 'f2'), 0.03, cAlta); else cAlta.copy(cFach);
    matiz(f.qc ?? SILLAR, azar(ref), 0.06, cPied);
    const zoc = f.z || (!fija && f.zc); // un zócalo leído en la foto se pinta siempre; antes, sin «z» se perdía
    const hz = zoc ? (f.zh ? f.zh : f.zc === 'piedra' ? 1.2 : 0.8 + azar(ref + 'z') * 0.35) : 0;
    if (zoc) { if (f.zc === 'piedra') cZoc.copy(cPied); else matiz(f.zc ?? '#b0553c', azar(ref), 0.04, cZoc); }
    const viejo = ruina || f.e === 'mal' || (fija && f.m === 'r' && f.pt === undefined && (e.ano ?? 1990) < 1945 && rnd('vj') < 0.16); // el desconchado solo sale si la foto lo enseña
    const tipo = viejo && (TIPO[f.m] ?? 3) === 3 ? (f.rv ? 57 : ruina || fija ? 7 : 37) : TIPO[f.m] ?? 3, tipo2 = f.m2 ? TIPO[f.m2] ?? 3 : tipo;
    const yPiso = e.h1 + (f.ya ?? BAJA - 0.1);
    const tipoPiedra = f.pb === 2 ? 2 : 1;
    const esquinas = !ruina && (f.q === 1 || f.q === 2 || f.m === 'm' || (!e.fachada && f.m === 'r' && rnd('q') < 0.12));
    const esq = (r: P2[], a: number) => {
      const o = r[(a + r.length - 1) % r.length], p = r[a], q = r[(a + 1) % r.length];
      const u1 = Math.atan2(p[1] - o[1], p[0] - o[0]), u2 = Math.atan2(q[1] - p[1], q[0] - p[0]);
      if (!(Math.abs(Math.sin(u2 - u1)) > 0.42 || Math.cos(u2 - u1) < 0)) return false;
      // Si la pared sigue en la casa de al lado no es una esquina: sin columna de sillares en mitad de la fachada.
      if (f.q !== 1) for (const [t, s] of [[u1, 1], [u2, -1]]) { for (const d of [0, 0.35]) { const x = p[0] + Math.cos(t) * 0.45 * s - Math.sin(t) * d, z = p[1] + Math.sin(t) * 0.45 * s + Math.cos(t) * d; if (eds.some((v) => v !== e && Math.abs(v.p[0] - x) < 60 && Math.abs(v.p[1] - z) < 60 && dentro(x, z, v.p))) return false; } }
      return true;
    };

    const medida = f.frente && !e.id.endsWith('_part4') ? A_MEDIDA[e.id.split('_')[0]] : undefined;
    const decorada = DECORADA[e.id.split('_')[0]];
    const ctx: Ctx = {
      e, f, ale, vuelo, rnd, suelo, carp: new Color(f.k), puerta: new Color(f.kd ?? f.k),
      piedra: f.m === 's' || f.m === 'm' || (f.m === 'x' && f.pb !== 2), alfeizar: '', hueco: null,
      mm: m, cortes: [], cont: [], pared: f.m === 'l' ? cFach : cFach, paredAlta: cAlta, yAlta: f.c2 || f.m2 ? yPiso : 1e9, techo: alto,
    };
    let abierta: { a: number; s0: number; s1: number; y: number; y0?: number } | null = null;
    ctx.alfeizar = ctx.piedra || f.rc === 'piedra' ? SILLAR_CLARO : '#e6e0d4';

    // Vuelo de cada lado: en el piñón la teja apenas asoma; el alero solo vuela donde cae el agua.
    const cae = (p: P2, q: P2) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return Math.abs(((q[0] - p[0]) * k.tx + (q[1] - p[1]) * k.tz) / l) < 0.45; };
    const bordes = ext.map((p, a) => { const q = ext[(a + 1) % ext.length], v = nave || caja || cae(p, q) ? vuelo : Math.min(vuelo, 0.18); return { v, t: tramosDe(idx, p, q, v, ale) }; });

    const f0 = f, hz0 = hz, cZoc0 = cZoc.clone();
    for (const anillo of [ext, ...huecos]) {
      for (let a = 0; a < anillo.length; a++) {
        const p = anillo[a], q = anillo[(a + 1) % anillo.length];
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (L < 1e-3) { segmentos.push([p[0], p[1], q[0], q[1]]); continue; }
        const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L;
        // Una pared con huecos leídos solo es medianera si la tapa de punta a punta una casa casi tan alta: con el centro tapado, o con un anejo bajo delante, se quedaba ciega entera.
        const leida = anillo === ext && [{ frente: f0.frente, h: f0.h }, ...(f0.otras ?? [])].some(({ frente: l, h }) => l && h && /[^_/ ]/.test(h) && Math.min(Math.hypot(l[0] - p[0], l[1] - p[1]) + Math.hypot(l[2] - q[0], l[3] - q[1]), Math.hypot(l[2] - p[0], l[3] - p[1]) + Math.hypot(l[0] - q[0], l[1] - q[1])) < 0.6);
        const en = (t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const medianera = anillo === ext && esMedianera(idx, p, q) && (!leida || (esMedianera(idx, p, en(0.3), ale - 1.5) && esMedianera(idx, en(0.7), q, ale - 1.5)));
        ctx.hueco = null; ctx.arco = undefined; ctx.cortes = []; ctx.cont = [];
        const lado = f0.otras?.find((o) => o.c && ((Math.hypot(p[0] - o.frente[0], p[1] - o.frente[1]) < 0.3 && Math.hypot(q[0] - o.frente[2], q[1] - o.frente[3]) < 0.3) || (Math.hypot(q[0] - o.frente[0], q[1] - o.frente[1]) < 0.3 && Math.hypot(p[0] - o.frente[2], p[1] - o.frente[3]) < 0.3)));
        // Casa con dos fachadas distintas: este lado lleva su propia ficha.
        const f: Fachada = lado?.f ? { ...f0, no: undefined, bc: undefined, ...lado.f } : f0;
        const hz = lado?.f ? (f.zc ? f.zh ?? 0.8 : 0) : hz0;
        if (lado?.f && f.zc) cZoc.set(f.zc === 'piedra' ? SILLAR_CLARO : f.zc); else cZoc.copy(cZoc0);
        const ml = lado?.m ?? f.m;
        ctx.f = f; ctx.carp = new Color(f.k); ctx.puerta = new Color(f.kd ?? f.k); ctx.piedra = ml === 's' || ml === 'm' || (ml === 'x' && f.pb !== 2);
        ctx.alfeizar = ctx.piedra || f.rc === 'piedra' ? SILLAR_CLARO : '#e6e0d4';
        const cF = lado ? new Color(lado.c) : cFach, cA = lado ? (lado.f?.c2 ? new Color(lado.f.c2) : cF) : cAlta, yP = lado?.f?.ya !== undefined ? e.h1 + lado.f.ya : yPiso; ctx.pared = cF; ctx.paredAlta = cA;
        const aMedida = anillo === ext && a === principal ? medida : undefined;
        const conFachada = anillo === ext && (!ruina || !!f.h) && !medianera;
        const P = new Pared(p[0], p[1], ux, uz, L);
        if (aMedida) aMedida.fachada(m, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale });
        else if (conFachada && a === principal && decorada) decorada(m, dm, P, suelo(p[0] + ux * L / 2 + uz * 0.6, p[1] + uz * L / 2 - ux * 0.6), ale, ctx.cortes, f.c);
        // Casas de la plaza San Vitores dibujadas hueco a hueco (plazacasas.ts).
        const gP = (sv: number) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), propia = anillo === ext && !medianera && caraPlaza(e.id, m, dm, P, { g: gP, techo: (sv) => alto(p[0] + ux * sv, p[1] + uz * sv), ale, cortes: ctx.cortes, pisar: (h) => pisar(P, h, gP, ale - 0.12) });
        if (propia) anota(dm, P, ctx, gP);
        else if (!aMedida && conFachada && !(a === principal && decorada)) fachada(dm, P, ctx, a === principal);
        if (anillo === ext) (PIEZAS[e.id] ?? SUELTAS[e.id])?.(m, dm, P, { techo: (sv) => alto(p[0] + ux * sv, p[1] + uz * sv), g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos, cortes: ctx.cortes });
        if (anillo === ext) macetas(e.id, P, m, dm, ctx.cortes, gP, segmentos);
        if (conFachada && !propia && !aMedida && !(decorada && a === principal) && L > 2.2 && !nave) {
          // Placas solares vistas en la foto aérea, apoyadas en el faldón.
    for (const [x0, z0, x1, z1] of f.sol ?? []) dm.con(MAT.placa, () => {
      const nx = Math.max(1, Math.round((x1 - x0) / 1.02)), nz = Math.max(1, Math.round((z1 - z0) / 1.7)), ax = (x1 - x0) / nx, az = (z1 - z0) / nz;
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        const q = [[0.03, 0.03], [ax - 0.03, 0.03], [ax - 0.03, az - 0.03], [0.03, az - 0.03]].map(([a, b]): P2 => [x0 + i * ax + a, z0 + k * az + b]);
        if (!q.every(([x, z]) => dentro(x, z, e.p))) continue;
        const v = q.map(([x, z]): V3 => [x, alto(x, z) + 0.16, z]);
        dm.quad(v[0], v[1], v[2], v[3], '#1d2a44', [0, 1, 0]);
      }
    });
    const gm = suelo(p[0] + ux * L / 2 + uz * 0.6, p[1] + uz * L / 2 - ux * 0.6);
          // El mazo de cables solo va donde se ve en Street View (ficha `cb`).
          if (f.cb && a === principal) {
            const cb = f.cb, ye = (sv: number) => Math.min(suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6) + cb, ale - 0.38), ya = ye(0), yb = ye(L);
            if (!ctx.cortes.some((h) => { const y = ya + ((yb - ya) * (h.a + h.b)) / 2 / L; return h.y0 < y + 0.1 && h.y1 > y - 0.1; })) cables(dm, P, ya, yb, rnd('cb') * 99);
          }
          for (const [s0, y] of ctx.cont) for (const sv of [s0, s0 + 0.5, s0 - 0.5, s0 + 0.9, s0 - 0.9]) {
            if (sv < 0.25 || sv > L - 0.25 || ctx.cortes.some((h) => h.a < sv + 0.22 && h.b > sv - 0.22 && h.y0 < y + 0.5 && h.y1 > y - 0.05)) continue;
            contador(dm, P, sv, y, rnd('ct')); break;
          }
          if (a === principal && f.ac) aire(dm, P, gm + (f.ac === 2 ? ale - gm - 1.95 : (f.cb ?? 3.05) + 0.45));
          const st = SITIOS[e.id];
          if (st === undefined && (a === principal || lado?.f?.no) && f.no) placa(dm, P, ctx.arco ? [...ctx.cortes, ctx.arco] : ctx.cortes, f.no, gm, f.cb ? gm + f.cb : undefined, f.ap || ctx.arco ? 0.05 : 0);
          else if (st && f0.no && anillo === ext && (st.lado ? Math.hypot(p[0] - st.lado[0], p[1] - st.lado[1]) < 0.3 : a === principal)) placa(dm, P, ctx.arco ? [...ctx.cortes, ctx.arco] : ctx.cortes, f0.no, gm, undefined, f.ap || ctx.arco ? 0.05 : 0, st);
        }
        const hq = (ctx.hueco ?? (anillo === ext ? paso(p, q) : null)) as { s0: number; s1: number; y: number; y0?: number } | null;
        if (hq) {
          if (ctx.hueco) abierta = { a, ...hq };
          segmentos.push([p[0], p[1], p[0] + ux * hq.s0, p[1] + uz * hq.s0], [p[0] + ux * hq.s1, p[1] + uz * hq.s1, q[0], q[1]]);
        } else segmentos.push([p[0], p[1], q[0], q[1]]);
        const dp = dist(p[0], p[1]), dq = dist(q[0], q[1]);
        let trozos: P2[][] = [[p, q]];
        if (aguas) trozos = quiebros(p, q);
        else if (dp * dq < 0) {
          const s = dp / (dp - dq);
          const c: P2 = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
          trozos.splice(0, 1, [p, c], [c, q]);
        }
        const enHueco = (u: P2, w: P2) => !!hq && ((u[0] + w[0]) / 2 - p[0]) * ux + ((u[1] + w[1]) / 2 - p[1]) * uz > hq.s0
          && ((u[0] + w[0]) / 2 - p[0]) * ux + ((u[1] + w[1]) / 2 - p[1]) * uz < hq.s1;
        if (hq) {
          const corte = (t: P2[][], sc: number) => t.flatMap(([u, w]) => {
            const su = (u[0] - p[0]) * ux + (u[1] - p[1]) * uz, sw = (w[0] - p[0]) * ux + (w[1] - p[1]) * uz;
            if ((sc - su) * (sc - sw) >= 0) return [[u, w]];
            const c: P2 = [p[0] + ux * sc, p[1] + uz * sc];
            return [[u, c], [c, w]];
          });
          trozos = corte(corte(trozos, hq.s0), hq.s1);
        }
        const fuera: V3 = [uz, 0, -ux];
        const qe = anillo === ext && esquinas && !(lado?.f && f.q === 0) ? (esq(anillo, a) ? 10 : 0) + (esq(anillo, (a + 1) % anillo.length) ? 20 : 0) : 0;
        // Esquinas de otro color («qc» con «q»): van como piezas, porque el dibujo del muro solo conoce el color arena.
        const qq = f.qc && (f.q === 1 || f.q === 2) && !aMedida ? 0 : qe;
        if (qe && !qq && !medianera) {
          m.marco = null;
          for (const fin of [false, true]) if (qe >= 30 || (qe === 20) === fin) {
            const x0 = fin ? q[0] : p[0], z0 = fin ? q[1] : p[1], g = suelo(x0 + uz * 0.6, z0 - ux * 0.6), tope = Math.min(ale, alto(x0, z0)) - 0.02;
            // Junto a un portón pegado a la medianera no hay columna de sillares.
            if (ctx.cortes.some((h) => (fin ? h.b > L - 0.52 : h.a < 0.52))) continue;
            for (let k = 0, y = g - 0.3; y < tope - 0.05; k++, y += 0.34) {
              const w = k % 2 ? 0.28 : 0.5, s0 = fin ? L - w : 0, s1 = fin ? L : w, y1 = Math.min(tope, y + 0.31), A = (s: number, yy: number): V3 => [p[0] + ux * s + uz * 0.012, yy, p[1] + uz * s - ux * 0.012];
              m.quad(A(s0, y), A(s1, y), A(s1, y1), A(s0, y1), cPied.clone().multiplyScalar(0.92 + 0.16 * azar(k * 7 + a)), fuera);
            }
          }
        }
        // Cota de la calle en cada extremo: la suciedad del pie sigue la cuesta y no deja una franja oscura suelta.
        const gPie = suelo(p[0] + ux * 0.2 + uz * 0.6, p[1] + uz * 0.2 - ux * 0.6) + 0.1, gPie1 = suelo(q[0] - ux * 0.2 + uz * 0.6, q[1] - uz * 0.2 - ux * 0.6) + 0.1;
        const banda = (u: P2, w: P2, yu0: number, yw0: number, yu1: number, yw1: number, c: Color, tp: number) => {
          if (yu1 <= yu0 + 1e-3 && yw1 <= yw0 + 1e-3) return;
          m.marco = tp ? { ox: p[0], oz: p[1], ux, uz, tipo: tp, L, g: medianera ? undefined : gPie, g1: gPie1 } : null;
          const su = (u[0] - p[0]) * ux + (u[1] - p[1]) * uz, sw = (w[0] - p[0]) * ux + (w[1] - p[1]) * uz;
          const cortes = ctx.cortes.filter((h) => h.b > su + 1e-3 && h.a < sw - 1e-3);
          const xs = [su, ...cortes.flatMap((h) => [h.a, h.b]).filter((v) => v > su + 1e-3 && v < sw - 1e-3).sort((x, y) => x - y), sw];
          for (let i = 0; i + 1 < xs.length; i++) {
            const sa = xs[i], sb = xs[i + 1];
            if (sb - sa < 1e-4) continue;
            const ta = (sa - su) / (sw - su || 1), tb = (sb - su) / (sw - su || 1), mix = (x: number, y: number, t: number) => x + (y - x) * t;
            const A = (y: number): V3 => [p[0] + ux * sa, y, p[1] + uz * sa], B = (y: number): V3 => [p[0] + ux * sb, y, p[1] + uz * sb];
            let ya = mix(yu0, yw0, ta), yb = mix(yu0, yw0, tb);
            const ta1 = mix(yu1, yw1, ta), tb1 = mix(yu1, yw1, tb), medio = (sa + sb) / 2;
            const tapa = (na: number, nb: number) => { if (na > ya + 1e-3 || nb > yb + 1e-3) m.quad(A(ya), B(yb), B(Math.max(yb, nb)), A(Math.max(ya, na)), c, fuera); };
            for (const h of cortes.filter((q) => medio > q.a && medio < q.b).sort((x, y) => x.y0 - y.y0)) {
              tapa(Math.min(h.y0, ta1), Math.min(h.y0, tb1));
              ya = Math.max(ya, Math.min(h.y1, ta1)); yb = Math.max(yb, Math.min(h.y1, tb1));
            }
            tapa(ta1, tb1);
          }
        };
        const gz = (x: number, z: number) => suelo(x + uz * 0.6, z - ux * 0.6);
        if (!aMedida) for (const [u, w] of trozos) {
          const au = alto(u[0], u[1]), aw = alto(w[0], w[1]);
          let lu = base, lw = base;
          if (hq && enHueco(u, w)) {
            if (hq.y0 !== undefined && hq.y0 > base + 0.05) banda(u, w, base, base, hq.y0, hq.y0, cF, tipo === 1 || tipo === 4 || tipo === 5 ? tipo : tipo);
            banda(u, w, hq.y, hq.y, au, aw, cF, tipo === 1 || tipo === 4 || tipo === 5 ? tipo : tipo);
            continue;
          }
          if (hz && !(f.zf && !leida && !lado) && !(fija && medianera)) { // también en la pared pegada solo en parte a otra: antes el zócalo se cortaba en la esquina
            const zt = ([x, z]: P2) => (f.zn ? Math.max(gz(x, z) + 0.05, f.zn) : gz(x, z) + hz), zu = Math.min(zt(u), au - 0.3), zw = Math.min(zt(w), aw - 0.3);
            banda(u, w, lu, lw, zu, zw, cZoc, f.zc === 'piedra' ? 6 : 3);
            lu = zu; lw = zw;
          }
          if (f.m === 'x') {
            const pu = Math.min(Math.max(yPiso, lu), au), pw = Math.min(Math.max(yPiso, lw), aw);
            if (f.pb === 2) {
              banda(u, w, lu, lw, pu, pw, cF, (f.pj ? 6 : 3) + qq);
              banda(u, w, pu, pw, au, aw, cPied, tipoPiedra);
            } else {
              banda(u, w, lu, lw, pu, pw, cPied, tipoPiedra);
              banda(u, w, pu, pw, au, aw, cF, 3 + qq);
            }
          } else if (f.c2 || f.m2) {
            const pu = Math.min(Math.max(yP, lu), au), pw = Math.min(Math.max(yP, lw), aw);
            const lf = lado?.f?.m2 ? lado.f : undefined; // un segundo lado puede llevar otros dos materiales
            banda(u, w, lu, lw, pu, pw, cF, lf ? TIPO[lf.m ?? ''] ?? tipo : tipo);
            banda(u, w, pu, pw, au, aw, cA, lf ? TIPO[lf.m2 ?? ''] ?? tipo2 : tipo2);
          } else { const tl = lado?.m ? TIPO[lado.m] ?? tipo : tipo; banda(u, w, lu, lw, au, aw, cF, tl === 1 || tl === 4 || tl === 5 || tl >= 7 ? tl : tl + qq); }
        }
        m.marco = null;
        if (aMedida) { aMedida.alero(dm, P, { ale, vuelo, pendiente: sube / k.semi }); continue; }
        // La cornisa va solo en el tramo sin casa delante: nunca se mete en la pared del vecino.
        if (anillo === ext && !ruina && al && (caja || Math.abs(ux * k.tx + uz * k.tz) < 0.4)) for (const { u, w, libre } of bordes[a].t) {
          const l = Math.hypot(w[0] - u[0], w[1] - u[1]);
          if (libre && l > (L > 1.5 ? 0.4 : 1.5) && Math.abs(alto((u[0] + w[0]) / 2, (u[1] + w[1]) / 2) - ale) < 0.3) cornisa(dm, new Pared(u[0], u[1], ux, uz, l), ale, al, vuelo, sube / k.semi, rnd('c' + a));
        }
      }
    }

    if (abierta) interior(m, ext, abierta, e, suelo, undefined, datos, segmentos);

    // Lucernarios, chimeneas y paños de otra teja leídos en foto aérea: van pegados a la pendiente del tejado.
    const caida = (x: number, z: number) => { const gx = (alto(x + 0.1, z) - alto(x - 0.1, z)) / 0.2, gz2 = (alto(x, z + 0.1) - alto(x, z - 0.1)) / 0.2, g = Math.hypot(gx, gz2) || 1; return { bx: gx / g, bz: gz2 / g, g }; };
    for (const [x, z, w, l] of f.lu ?? []) {
      const { bx, bz, g } = caida(x, z), y = alto(x, z), en = (a: number, b: number, h: number): V3 => [x - bz * a + bx * b, y + g * b + h, z + bx * a + bz * b], n: V3 = [-bx * g, 1, -bz * g];
      const W = w / 2, Q = l / 2, E = 0.07;
      dm.con(MAT.metal, () => {
        for (const [a, b, c, d] of [[-W - E, W + E, -Q - E, -Q], [-W - E, W + E, Q, Q + E], [-W - E, -W, -Q, Q], [W, W + E, -Q, Q]]) dm.quad(en(a, c, 0.12), en(b, c, 0.12), en(b, d, 0.12), en(a, d, 0.12), '#3c4044', n);
        for (const [a, c, b, d] of [[-W - E, -Q - E, W + E, -Q - E], [W + E, -Q - E, W + E, Q + E], [W + E, Q + E, -W - E, Q + E], [-W - E, Q + E, -W - E, -Q - E]]) { const u = en(a, c, 0), v = en(b, d, 0), o = en(0, 0, 0); dm.quad(en(a, c, -0.05), en(b, d, -0.05), en(b, d, 0.12), en(a, c, 0.12), '#34383b', [(u[0] + v[0]) / 2 - o[0], 0, (u[2] + v[2]) / 2 - o[2]]); }
      });
      dm.con(MAT.vidrio, () => dm.quad(en(-W, -Q, 0.1), en(W, -Q, 0.1), en(W, Q, 0.1), en(-W, Q, 0.1), '#9fb4c4', n));
    }
    for (const [x, z, tipo] of f.cm ?? []) chimeneaVista(dm, x, z, alto(x, z), k.tx, k.tz, tipo);
    if (f.pa2) { const q = pares(f.pa2.p), n = caida((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2), [a, b, c, d] = q.map(([x, z]): V3 => [x, alto(x, z) + 0.035, z]); m.con(MAT.teja, () => m.quad(a, b, c, d, f.pa2!.c, [-n.bx * n.g, 1, -n.bz * n.g])); }
    if (!nave && !ruina && f.ch && !f.cm && (e.plantas ?? 0) >= 1) {
      const rx = -k.tz, rz = k.tx, sh = (rnd('chs') - 0.5) * 3;
      const px = cx - k.tx * dist(cx, cz) + rx * sh, pz = cz - k.tz * dist(cx, cz) + rz * sh;
      const s = dentro(px, pz, e.p) && enTejado(e.p, px, pz, k.tx, k.tz, 0.6, 0.45); if (s) chimenea(dm, s[0], s[1], alto(s[0], s[1]), rnd('chc') < 0.6 ? ENCALADO : SILLAR_CLARO);
    }

    const { ancho, dentroDe, clase, lado: ladoDe } = contornoTejado(bordes);
    const contorno = ancho.map(([x, z]) => new Vector2(x, z));
    const agujeros = huecos.map((h) => h.map(([x, z]) => new Vector2(x, z)));
    const todos = [...contorno, ...agujeros.flat()];
    for (const [i0, i1, i2] of ShapeUtils.triangulateShape(contorno, agujeros)) {
      const tri = [todos[i0], todos[i1], todos[i2]];
      const faldones = aguas ? aguas.map((g) => aguas.reduce((q, o) => o === g ? q : cortar(q, (v) => o(v.x, v.y) - g(v.x, v.y)), tri)) : [1, -1].map((lado) => cortar(tri, (v) => lado * dist(v.x, v.y)));
      for (const poli of faldones) {
        for (let n = 1; n + 1 < poli.length; n++) {
          const [a, b, c] = [poli[0], poli[n], poli[n + 1]].map((v): V3 => [v.x, alto(v.x, v.y), v.y]);
          m.con(f.pl || pizarra ? MAT.hormigon : placa_ ? MAT.onda : liso ? MAT.metal : MAT.teja, () => m.tri(a, b, c, f.pl ? '#a59c8c' : cTeja, [0, 1, 0]));
        }
      }
    }
    cCanto.copy(cTeja).multiplyScalar(0.72); if (f.pl) cCanto.set('#8f8778');
    for (let a = 0; a < ancho.length; a++) {
      const p = ancho[a], q = ancho[(a + 1) % ancho.length];
      const dp = dist(p[0], p[1]), dq = dist(q[0], q[1]);
      const trozos: P2[][] = aguas ? quiebros(p, q) : [[p, q]];
      if (!aguas && dp * dq < 0) {
        const s = dp / (dp - dq);
        const c: P2 = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
        trozos.splice(0, 1, [p, c], [c, q]);
      }
      const fuera: V3 = [q[1] - p[1], 0, -(q[0] - p[0])];
      // El bajo del alero también se parte en la cumbrera: si no, tapa el piñón con un triángulo pardo.
      const i0 = dentroDe[a], i1 = dentroDe[(a + 1) % ancho.length], e0 = dist(i0[0], i0[1]), e1 = dist(i1[0], i1[1]), si = e0 * e1 < 0 ? e0 / (e0 - e1) : Math.abs(e0) < Math.abs(e1) ? 0 : 1;
      const cima: P2 = [i0[0] + (i1[0] - i0[0]) * si, i0[1] + (i1[1] - i0[1]) * si];
      for (const [u, w] of trozos) {
        const hu = alto(u[0], u[1]), hw = alto(w[0], w[1]);
        if (!(medida && (ladoDe[a] === principal || clase[a] !== 1))) m.quad([u[0], hu - CANTO, u[1]], [w[0], hw - CANTO, w[1]], [w[0], hw, w[1]], [u[0], hu, u[1]], cCanto, fuera);
        // Bajo del alero.
        if (!nave && clase[a] !== 2 && !(medida && ladoDe[a] === principal)) m.quad([u[0], hu - CANTO, u[1]], [w[0], hw - CANTO, w[1]], ...(([x, z]) => [[x[0], alto(x[0], x[1]) - CANTO, x[1]], [z[0], alto(z[0], z[1]) - CANTO, z[1]]] as [V3, V3])([w === q ? i1 : cima, u === p ? i0 : cima] as [P2, P2]), '#8a7a66', [0, -1, 0]);
      }
      if (liso) continue;
      const lon = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (lon < 0.6 || clase[a] !== 1 || (medida && ladoDe[a] === principal)) continue;
      const vx = (q[0] - p[0]) / lon, vz = (q[1] - p[1]) / lon, nx = vz, nz = -vx, cae = (!!caja && !f.cp) || Math.abs(vx * k.tx + vz * k.tz) < 0.45 || (!!f.cp && Math.abs(alto(p[0], p[1]) - alto(q[0], q[1])) < 0.12 * lon);
      const tj = new Color();
      dm.con(MAT.barro, () => {
        // Canal entre cobijas: cierra el hueco por el que se veía el cielo en picos.
        if (cae) { const o = 0.02, h0 = alto(p[0], p[1]), h1 = alto(q[0], q[1]); dm.quad([p[0] - nx * o, h0 - 0.01, p[1] - nz * o], [q[0] - nx * o, h1 - 0.01, q[1] - nz * o], [q[0] - nx * o, h1 + 0.062, q[1] - nz * o], [p[0] - nx * o, h0 + 0.062, p[1] - nz * o], tj.copy(cTeja).multiplyScalar(0.5), [nx, 0, nz]); }
        if (cae) for (let sv = 0.1; sv < lon; sv += 0.2) {
          const x = p[0] + vx * sv, z = p[1] + vz * sv, r = azar(e.id + a + sv), y = alto(x, z), dn = -(alto(x + nx, z + nz) - alto(x, z));
          teja(dm, [x + nx * (0.05 + r * 0.03), y - dn * 0.05 + 0.015, z + nz * (0.05 + r * 0.03)], [x - nx * 0.5, y + dn * 0.5 + 0.03, z - nz * 0.5], 0.085, tj.copy(cTeja).multiplyScalar(0.8 + r * 0.45));
        } else for (let sv = 0.2; sv < lon; sv += 0.38) {
          const x = p[0] + vx * sv, z = p[1] + vz * sv, r = azar(e.id + a + sv), sube_ = alto(x + vx * 0.1, z + vz * 0.1) > alto(x, z) ? 1 : -1;
          const u: P2 = [x - vx * 0.22 * sube_ - nx * 0.06, z - vz * 0.22 * sube_ - nz * 0.06], w: P2 = [x + vx * 0.22 * sube_ - nx * 0.06, z + vz * 0.22 * sube_ - nz * 0.06];
          teja(dm, [u[0], alto(u[0], u[1]) + 0.03, u[1]], [w[0], alto(w[0], w[1]) + 0.02, w[1]], 0.1, tj.copy(cTeja).multiplyScalar(0.8 + r * 0.45));
        }
      });
    }
    if (!liso) {
      // Caballete: una fila de tejas a lo largo de la cumbre.
      const rx = -k.tz, rz = k.tx, px = cx - k.tx * dist(cx, cz), pz = cz - k.tz * dist(cx, cz), anc = ancho.flat(), tj = new Color();
      if (aguas) dm.con(MAT.barro, () => {
        const v = (l: number, d: number): P2 => { const c = d + k.centro, m = l + cl; return [c * k.tx - m * k.tz, c * k.tz + m * k.tx]; }, j = sl - k.semi;
        // Un extremo en piñón no lleva limas: la cumbrera llega hasta el borde.
        const pin = (o: number) => !!f.cp && alto(...v(o * (sl - 0.2), 0)) > ale + sube * 0.9, fin = (o: number) => o * (pin(o) ? sl + vuelo : j);
        for (const [a, b] of [[v(fin(-1), 0), v(fin(1), 0)], ...[1, -1].filter((o) => !pin(o)).flatMap((s) => [1, -1].map((o) => [v(s * (sl + vuelo), o * (k.semi + vuelo)), v(s * j, 0)]))] as [P2, P2][]) {
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.38), en = (s: number): V3 => { const x = a[0] + (b[0] - a[0]) * s, z = a[1] + (b[1] - a[1]) * s; return [x, alto(x, z), z]; };
          for (let i = 0; i < n; i++) { const p = en(i / n), q = en((i + 1.12) / n); if (dentro((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, anc)) teja(dm, p, q, 0.13, tj.copy(cTeja).multiplyScalar(0.85 + azar(e.id + a[0] + i) * 0.35), 5); }
        }
      });
      else dm.con(MAT.barro, () => { for (let sv = -16; sv < 16; sv += 0.38) {
        const x0 = px + rx * sv, z0 = pz + rz * sv, x1 = x0 + rx * 0.44, z1 = z0 + rz * 0.44;
        if (!dentro(x0, z0, anc) || !dentro(x1, z1, anc)) continue;
        teja(dm, [x0, ale + sube + 0.0, z0], [x1, ale + sube - 0.01, z1], 0.13, tj.copy(cTeja).multiplyScalar(0.85 + azar(e.id + sv) * 0.35), 5);
      } });
      if (!ruina && !e.id.startsWith('fincas-') && rnd('ant') < 0.4) { const s = enTejado(e.p, px, pz, k.tx, k.tz, 0.5, 0.05); if (s) { const y = alto(s[0], s[1]); antena(dm, s[0], y < ale + sube - 0.35 ? y : ale + sube, s[1], rnd('an')); } }
    }
  });
  // Los detalles de los monumentos van en la malla general para que la torre se vea desde lejos.
  const ermita = new Malla(); segmentos.push(...mallaMonumentos(m, m, suelo, ermita));
  return { malla: m, segmentos, detalles: [...trozos.values()], ermita };
}

/** Contorno del tejado con el alero de cada tramo. clase: 0 pegado a otra casa, 1 libre, 2 escalón donde el alero se corta contra el vecino. */
function contornoTejado(bordes: { v: number; t: { u: P2; w: P2; libre: boolean }[] }[]) {
  const ts = bordes.flatMap(({ v, t }, a) => t.map(({ u, libre }) => ({ u, a, libre, d: libre ? v : 0.02 }))), n = ts.length;
  const r = ts.map((t) => t.u), ds = ts.map((t) => t.d), fuera = ensancharPor(r, ds);
  const ancho: P2[] = [], dentroDe: P2[] = [], clase: number[] = [], lado: number[] = [];
  ts.forEach((t, k) => {
    const j = (k + n - 1) % n, d0 = ds[j], n1 = normal(r[j], t.u), n2 = normal(t.u, r[(k + 1) % n]);
    if (n1[0] * n2[0] + n1[1] * n2[1] > 0.96 && Math.abs(d0 - t.d) > 0.05) {
      ancho.push([t.u[0] + n1[0] * d0, t.u[1] + n1[1] * d0]); dentroDe.push(t.u); clase.push(2); lado.push(t.a);
      ancho.push([t.u[0] + n2[0] * t.d, t.u[1] + n2[1] * t.d]);
    } else ancho.push(fuera[k]);
    dentroDe.push(t.u); clase.push(t.libre ? 1 : 0); lado.push(t.a);
  });
  return { ancho, dentroDe, clase, lado };
}

function fachada(m: Malla, P: Pared, c: Ctx, principal: boolean) {
  const { f } = c, L = P.L;
  if (L < 0.9) return;
  const g = (s: number) => c.suelo(...(P.en(s, 0, 0.6).filter((_, i) => i !== 1) as [number, number]));

  if (L < 1.4 && !/@/.test((principal && f.h) || (f.otras ?? []).map((o) => o.h).join(' '))) return; // en un chaflán corto solo caben huecos medidos
  if (f.pu === 'ciega') return;
  if (principal && f.h) { compuesta(m, P, c, f.h, g); anota(m, P, c, g); return; }
  for (const o of f.otras ?? []) {
    const [x0, z0, x1, z1] = o.frente, [ex, , ez] = P.en(L, 0, 0);
    const cerca = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz) < 0.3;
    if ((cerca(P.x, P.z, x0, z0) && cerca(ex, ez, x1, z1)) || (cerca(P.x, P.z, x1, z1) && cerca(ex, ez, x0, z0))) {
      compuesta(m, P, c, o.h, g); anota(m, P, c, g);
      return;
    }
  }

  // Sin foto ni Street View que lo confirme, el muro se queda liso: aquí no se inventan huecos.
}

/** Cuánto sube el firme sobre el terreno delante de una puerta. */
let alzada: (x: number, z: number) => number = () => 0;
/** Calle pavimentada a menos de `r` metros de un punto: la entrada de una cochera va con su mismo firme. */
let calleCerca: (x: number, z: number, r: number) => Calle | undefined = () => undefined;
/** Cota real del pavimento en un punto, o nada si allí no lo hay. */
let pavimento: (x: number, z: number) => number = () => -Infinity;
function prepararAlzada(d?: Datos) {
  const tr = (d?.calles ?? []).flatMap((c) => { const o: { c: Calle; q: number[] }[] = []; for (let k = 0; k + 3 < c.p.length; k += 3) o.push({ c, q: [c.p[k], c.p[k + 2], c.p[k + 3], c.p[k + 5]] }); return o; });
  calleCerca = (x, z, r) => { let v = r, o: Calle | undefined; for (const { c, q: [ax, az, bx, bz] } of tr) { if (firme(c).mat === MAT.tierra) continue; const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), D = Math.hypot(ax + ex * t - x, az + ez * t - z) - c.ancho / 2; if (D < v) { v = D; o = c; } } return o; };
  const L = d ? laminaPrevia(d) : null;
  if (d && L) pavimento = (x, z) => L.clase(x, z) >= 0 ? alturaSuelo(d, x, z) + L.alto(x, z) : -Infinity;
  alzada = (x, z) => {
    let y = 0; if (L && L.clase(x, z) >= 0) y = L.alto(x, z); for (const a of ACERAS) if (dentro(x, z, a.q)) y = Math.max(y, a.sobre);
    for (const { c, q: [ax, az, bx, bz] } of tr) {
      if (Math.min(ax, bx) - 7 > x || Math.max(ax, bx) + 7 < x || Math.min(az, bz) - 7 > z || Math.max(az, bz) + 7 < z) continue;
      const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), D = Math.hypot(ax + ex * t - x, az + ez * t - z) - c.ancho / 2;
      // Dentro manda el firme; fuera, su arcén baja al terreno en medio metro.
      if (D < 0.5) y = Math.max(y, (L && firme(c).mat !== MAT.tierra && !INTACTAS.includes(c.id) ? 0 : firme(c).sobre + 0.01) * Math.min(1, 1 - D / 0.5));
    }
    return y;
  };
}
/** El umbral arranca del punto más alto del pavimento que tiene delante: la calle no se come el pie de la puerta. */
function pisar(P: Pared, h: Hueco, g: (s: number) => number, tope: number): Hueco {
  let y = -Infinity; for (const f of [0, 0.5, 1]) for (const d of [0.1, 0.35, 0.6]) { const s = h.a + (h.b - h.a) * f, [x, , z] = P.en(s, 0, d); y = Math.max(y, g(s) + alzada(x, z) + 0.02, d < 0.4 ? pavimento(x, z) + 0.02 : -Infinity); }
  // La cochera junto a una calle lleva delante su trozo de firme (ver `entrada`): el umbral queda a esa altura.
  if (h.b - h.a > 1.7) { const s = (h.a + h.b) / 2, [x, , z] = P.en(s, 0, 1.6), c = calleCerca(x, z, 1); if (c && !INTACTAS.includes(c.id)) y = Math.max(y, g(s) + 0.17); }
  const sube = y - h.y0; if (sube > 0 && sube < 0.6) { h.y0 = y; h.y1 = Math.max(h.y1, Math.min(tope, h.y1 + Math.min(sube, 0.12))); } return h;
}
/** Cocheras con el hormigón de la calle a ras del portón: baja la hoja, sin cuña. */
const A_RAS = ['3231703VM9633S_part1'];
/** En las calles en cuesta un lado del umbral queda en alto: la puerta lleva un peldaño y la cochera, una cuña de hormigón. */
function entrada(m: Malla, P: Pared, h: Hueco, g: (s: number) => number) {
  const w = h.b - h.a, coche = w > 1.7, D = coche ? 0.6 : 0.32;
  const piso = (s: number, dd: number) => { const [x, , z] = P.en(s, 0, dd); return g(s) + alzada(x, z); }, cae = Math.max(h.y0 - piso(h.a, D), h.y0 - piso(h.b, D), h.y0 - piso((h.a + h.b) / 2, D));
  if (cae < 0.12 || cae > 0.6) return;
  // En cuesta, el peldaño sube hasta librar el lado alto: más bajo, la calle le asomaba por encima y quedaba en trozos.
  const alto = Math.max(piso(h.a, D), piso(h.b, D), piso((h.a + h.b) / 2, D));
  h.peldano = true;
  // La rampa de la cochera lleva el firme de la calle, y el trozo que quede de tierra entre la puerta y la calle se pavimenta.
  const [ex, , ez] = P.en((h.a + h.b) / 2, 0, 1.6), via = coche ? calleCerca(ex, ez, 1) : undefined, f0 = via && firme(via), tono = f0?.color ?? '#a59d90';
  if (f0) { const e = (s: number, dd: number): [number, number] => { const [x, , z] = P.en(s, 0, dd); return [x, z]; }, a = e(h.a - 0.4, 0), b = e(h.b + 0.4, 0), c = e(h.b + 0.4, 2.6), g0 = e(h.a - 0.4, 2.6); plano('casas', a, b, c, 0.06, f0.mat, tono); plano('casas', a, c, g0, 0.06, f0.mat, tono); }
  m.con(f0?.mat ?? MAT.hormigon, () => {
    if (!coche) { P.caja(m, Math.max(0, h.a - 0.08), Math.min(P.L, h.b + 0.08), h.y0 - cae - 0.25, Math.min(h.y0 - 0.01, Math.max(h.y0 - Math.min(0.17, cae / 2), alto + 0.03)), -0.02, D, '#a59d90'); return; }
    // Rampa tendida que sigue la caída de cada punto: con un vuelo fijo acababa en pico hacia la calle.
    const N = 6, f = Array.from({ length: N + 1 }, (_, k) => { const s = h.a + (w * k) / N, c = Math.max(0, h.y0 - piso(s, D)), R = Math.min(1.5, Math.max(0.3, c * 3)); return { A: P.en(s, h.y0 - 0.005, 0.01), B: P.en(s, piso(s, R) - 0.015, R), C: P.en(s, g(s) - 0.2, 0.01) }; });
    for (let k = 0; k < N; k++) m.quad(f[k].A, f[k + 1].A, f[k + 1].B, f[k].B, tono, [P.nx * 0.4, 1, P.nz * 0.4]);
    // Los costados caen tendidos hasta el firme: a plomo dejaban una cuña clara en pico.
    for (const [q, s] of [[f[0], Math.max(0, h.a - 0.45)], [f[N], Math.min(P.L, h.b + 0.45)]] as const) m.tri(q.A, q.B, P.en(s, piso(s, 0.05) - 0.015, 0.01), tono, [0, 1, 0]);
  });
}
/** Huecos dibujados, para que scripts/revisar.mjs compruebe umbrales y que nada los tape. */
export const HUECOS: { w: number; x: number; z: number; nx: number; nz: number; y0: number; y1: number; puerta: boolean; peldano: boolean; id: string }[] = [];
function anota(m: Malla, P: Pared, c: Ctx, g: (s: number) => number) {
  if (!FIJA(c.e.id)) for (const q of c.cortes) if (q.paso && q.y0 - g((q.a + q.b) / 2) < 0.6) { if (A_RAS.includes(c.e.id) && q.b - q.a > 1.7) q.y0 = Math.min(g(q.a), g(q.b)) + 0.13; else entrada(m, P, q, g); }
  for (const q of c.cortes) { const s = (q.a + q.b) / 2, [x, , z] = P.en(s, 0, 0); HUECOS.push({ w: q.b - q.a, x, z, nx: P.nx, nz: P.nz, y0: q.y0, y1: q.y1, puerta: !!q.paso && q.y0 - g(s) < 0.6, peldano: !!q.peldano, id: c.e.id }); }
}

/** Ficha «L@centro:ancho::abajo:arriba»: hueco tapiado o paño de ladrillo a ras del muro; nunca pasa del tejado. */
function panoLadrillo(m: Malla, P: Pared, a: number, b: number, y0: number, y1: number, c: Ctx) {
  a = Math.max(0.05, a); b = Math.min(P.L - 0.05, b); if (b - a < 0.2) return;
  const n = Math.max(1, Math.ceil((b - a) / 0.6)), antes = m.marco, color = new Color('#94796a'), [ox, , oz] = P.en(0, 0, 0);
  const cima = (s: number) => { const [x, , z] = P.en(s, 0, 0); return Math.min(y1, c.techo(x, z) - 0.05); };
  m.marco = { ox, oz, ux: P.ux, uz: P.uz, tipo: 4, L: P.L };
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / n, w = a + ((b - a) * (i + 1)) / n, hu = cima(u), hw = cima(w);
    if (hu > y0 && hw > y0) m.quad(P.en(u, y0, 0.015), P.en(w, y0, 0.015), P.en(w, hw, 0.015), P.en(u, hu, 0.015), color, [P.nx, 0, P.nz]);
  }
  m.marco = antes;
}

function compuesta(m: Malla, P: Pared, c: Ctx, h: string, g: (s: number) => number) {
  const { e, f, ale } = c, L = P.L;
  const filas = h.split('/').map((fila) => fila.trim().split(/\s+/));
  // «P@8.1:1.1:2» = puerta con el centro a 8,1 m del extremo izquierdo, 1,1 m de ancho y, si es balcón, 2 m de vuelo.
  const fijo = (t: string) => { const v = t.split('@')[1]?.split(':').map(Number); return v && { s: L - v[0], w: v[1], b: v[2], y: v.length > 4 ? [v[3], v[4]] : undefined, liso: v[5] === 1 }; };
  // Con «:abajo:arriba» detrás («V@1.8:0.9::1.2:2.4») el hueco va a esa altura sobre la acera, sin reparto por plantas.
  // Un sexto valor a 1 quita el recercado de ese hueco. «F» es una ventana hasta el suelo con antepecho de forja a ras del muro.
  const medido = (t: string, q: { s: number; w: number; b: number; y?: number[]; liso?: boolean }) => {
    const [a, b] = q.y!, gs = g(q.s), y0 = gs + a, y1 = gs + b;
    if (t === 'L') panoLadrillo(m, P, q.s - q.w / 2, q.s + q.w / 2, y0, y1, c);
    else if (t === 'P') puertaCasa(m, P, q.s, y0, c, false, false, q.w, true, b - a);
    // «X»: solo el hueco, porque la carpintería va hecha a mano (sebastianas.ts); con el pie en 0 es una puerta. «W»: ventana sin alféizar.
    else if (t === 'X') { const x: Hueco = { a: q.s - q.w / 2, b: q.s + q.w / 2, y0: a === 0 ? y0 + 0.04 : y0, y1 }; if (a === 0) { x.paso = true; pisar(P, x, g, ale - 0.12); } c.cortes.push(x); }
    else if (t !== '_') {
      const v = ventana(m, P, q.s, y0, y1, q.w, c, { reja: t === 'R', persiana: t !== 'v', alfeizar: t !== 'B' && t !== 'v' && t !== 'W', medida: true, balcon: t === 'B', liso: q.liso });
      if (v && t === 'F') reja(m, P, v.a, v.b, v.y0 + 0.05, v.y0 + Math.min(1, (v.y1 - v.y0) * 0.48), 0.07);
      if (v && t === 'B') { const h = q.b ? q.b / 2 - 0.28 : 0.5; balcon(m, P, q.s - h, q.s + h, v.y0, c.mm); }
    }
  };
  const margen = Math.min(0.6, L * 0.12);
  // Donde la calle queda más alta que la rasante del Catastro, la planta de arriba sube con ella: antes la ventana chocaba con el portón y se perdía.
  const yB = FIJA(e.id) ? e.h1 + BAJA : Math.max(e.h1 + BAJA, Math.min(g(L / 2) + 2.75, ale - 0.25 - (filas.length - 1) * 1.5));
  const libre = ale - 0.25 - yB;
  const hp = filas.length > 1 ? Math.min(PLANTA, libre / (filas.length - 1)) : PLANTA;
  const caben = hp >= 1.5 ? filas.length : 1 + Math.max(0, Math.floor(libre / 1.5));
  const hq = filas.length > 1 && caben > 1 ? Math.min(PLANTA, libre / (caben - 1)) : PLANTA, fk = hq / PLANTA;
  const corrido = !!f.bc;
  filas.forEach((fila, k) => {
    for (const t of fila) { const q = fijo(t); if (q?.y) medido(t[0], q); }
    // Fachada estrecha: cada hueco ocupa según lo que mide. A partes iguales, la jamba de la puerta pisaba la ventana de al lado.
    const n = fila.length, igual = (L - 2 * margen) / n, PIDE: Record<string, number> = { P: 1.35, D: 1.35, G: 2.7, A: 2.5, O: 2.4, B: 1.3, V: 1.1, R: 1.15, v: 0.7, _: 0.5 };
    const pide = fila.map((t) => PIDE[t[0]] ?? 1.1), suma = pide.reduce((a, b) => a + b, 0), fija = FIJA(e.id), prop = igual < 1.35 && n > 1 && !fija;
    const anchos = pide.map((v) => (prop ? (v * (L - 2 * margen)) / suma : igual)), previo = (i: number) => anchos.slice(0, i).reduce((a, b) => a + b, 0);
    const sx = (i: number) => L - margen - previo(i) - anchos[i] / 2;
    if (k >= caben) {
      const ultima = k === filas.length - 1 && fila.every((t) => t[0] === 'v' || t === '_');
      // La foto enseña esta planta y el alero medido la deja justa: los huecos van pegados al alero, por encima de los de abajo.
      if (ultima || (k === caben && !fija)) fila.forEach((tt, i) => {
        const q = fijo(tt), t = tt[0], s = q?.s ?? sx(i); if (q?.y || t === '_') return;
        // En un hastial la última fila cabe bajo el pico: se mide el tejado encima del hueco, no el alero.
        const mw = (q?.w ?? 0.8) / 2, pico = fija ? ale : Math.min(...[s - mw, s + mw].map((v) => { const [x, , z] = P.en(v, 0, 0); return c.techo(x, z); }));
        if (pico > ale + 0.35) { const al = t === 'v' ? 0.6 : t === 'B' ? 2.05 : 1.15, y1 = Math.min(pico - 0.3, yB + (k - 1) * PLANTA + 2.05), bajo = Math.max(-1e9, ...c.cortes.filter((o) => o.a < s + mw + 0.2 && o.b > s - mw - 0.2).map((o) => o.y1 + 0.4)); const h = ventana(m, P, s, Math.max(y1 - al, Math.min(bajo, y1 - 0.45)), y1, q?.w ?? (t === 'v' ? 0.55 : 0.85), c, { reja: t === 'R', persiana: t !== 'v', alfeizar: t !== 'B' && t !== 'v', medida: true, balcon: t === 'B' }); if (h && t === 'B') balcon(m, P, h.a - 0.05, h.b + 0.05, h.y0, c.mm); return; }
        if (t === 'v') { if (ale - 0.9 > g(s) + (fija ? 2.9 : 2.6)) ventana(m, P, s, ale - 1.0, ale - 0.45, q?.w ?? 0.55, c, { persiana: false, alfeizar: false }); return; }
        if (ale - 0.9 < g(s) + 2.6) return;
        const h = ventana(m, P, s, t === 'B' ? ale - 2.15 : ale - 1.5, ale - 0.3, q?.w ?? Math.min(0.85, Math.max(0.5, anchos[i] - 0.3)), c, { reja: t === 'R', persiana: true, alfeizar: t !== 'B', balcon: t === 'B' });
        if (h && t === 'B') { const b = q?.b ? q.b / 2 - 0.28 : (h.b - h.a) / 2 + 0.05; balcon(m, P, s - b, s + b, h.y0, c.mm); }
      });
      return;
    }
    const balcones: number[] = [];
    fila.forEach((tt, i) => {
      const q = fijo(tt); if (q?.y) return;
      const t = tt[0], s = q?.s ?? sx(i), hueco = q ? 9 : anchos[i], w = q?.w ?? Math.max(0.5, hueco - (prop ? 0.5 : 0.3));
      if (k === 0) {
        const gs = g(s);
        if (t === 'O') puertaAbierta(m, P, s, gs, Math.min(2.4, hueco - 0.3), Math.min(2.5, ale - gs - 0.5), c);
        else if (t === 'H') porche(m, P, s, gs, Math.min(1.6, hueco - 0.3), Math.min(2.4, ale - gs - 0.5), c);
        else if (t === 'D') puertaEntornada(m, P, s, gs, Math.min(1.05, hueco - 0.3), Math.min(2.2, ale - gs - 0.5), c);
        else if (t === 'P') puertaCasa(m, P, s, gs, c, false, false, q?.w ?? (prop ? Math.max(0.75, Math.min(0.95, anchos[i] - 0.2)) : undefined), !!q || prop);
        else if (t === 'A') puertaCasa(m, P, s, gs, c, true, false, q?.w ?? Math.min(2.5, hueco - 0.2), !!q);
        else if (t === 'G') porton(m, P, s, gs, q?.w ?? Math.min(f.gw ?? (f.m === 'b' ? 3.6 : 2.6), w), Math.min(f.gh ?? (f.m === 'b' ? 3.6 : 2.7), ale - gs - 0.5), f.kg ? new Color(f.kg) : c.carp, f.po === 'metal' || f.m === 'b', c);
        else if (t === 'V' || t === 'R' || t === 'B') ventana(m, P, s, gs + 1.0, gs + 2.2, q?.w ?? Math.min(0.85, w), c, { reja: t === 'R' || (!!f.rj && hueco < 2), persiana: true, alfeizar: true });
        else if (t === 'v') ventana(m, P, s, gs + 1.7, gs + 2.3, Math.min(0.55, w), c, { persiana: false, alfeizar: false });
        else if (t === 'M') mirador_(m, P, s, gs + 0.6, c);
        return;
      }
      // Si arriba hay una fila de ventanucos que no cabe con el reparto normal, la fila de debajo baja para dejarle sitio.
      const ultima = filas[filas.length - 1], alta = caben === filas.length - 1 && k === caben - 1 && t !== 'B' && t !== 'M' && ultima.some((x) => x[0] === 'v') && ultima.every((x) => x[0] === 'v' || x === '_');
      const y0_ = yB + (k - 1) * hq, y = alta ? Math.min(y0_, ale - 1.2 - (t === 'v' ? 1.5 : 2.05) * fk) : y0_;
      // «C@centro:largo»: balcón corrido de varias puertas o de dos paños seguidos; las suyas van como «B@centro:ancho:-1», sin barandilla propia.
      if (t === 'C') balcon(m, P, s - w / 2, s + w / 2, y, c.mm);
      else if (t === 'B' && hq >= 1.7) {
        ventana(m, P, s, y + 0.02, y + 2.1 * fk, q?.w ?? Math.min(0.95, w), c, { persiana: true, alfeizar: false, balcon: true });
        if ((q?.b ?? 0) < 0) return;
        if (corrido && k === 1) balcones.push(s); else { const b = q?.b ? q.b / 2 - 0.28 : 0.5; balcon(m, P, s - b, s + b, y, c.mm); }
      } else if (t === 'M' && hq >= 2.3) mirador_(m, P, s, y, c);
      else if (t === 'v') ventana(m, P, s, y + 0.9 * fk, y + 1.5 * fk, Math.min(0.6, w), c, { persiana: false, alfeizar: false });
      else if (t !== '_') ventana(m, P, s, y + 0.75 * fk, y + 2.05 * fk, q?.w ?? Math.min(0.85, w), c, { reja: t === 'R', persiana: true, alfeizar: true });
    });
    if (balcones.length === 1) balcon(m, P, balcones[0] - 0.5, balcones[0] + 0.5, yB, c.mm);
    else if (balcones.length > 1) balcon(m, P, Math.min(...balcones) - 0.5, Math.max(...balcones) + 0.5, yB, c.mm);
  });
}

type Opciones = { reja?: boolean; persiana?: boolean; alfeizar?: boolean; medida?: boolean; balcon?: boolean; liso?: boolean };

const col = (c: Ctx, y: number) => (y > c.yAlta - 0.3 ? c.paredAlta : c.pared).clone();
const PERS = ['#e4e1d8', '#d8d2c2', '#8a6a4c', '#b9b7b0', '#5c4433'];

function ventana(m: Malla, P: Pared, s: number, y0: number, y1: number, w: number, c: Ctx, o: Opciones): Hueco | undefined {
  const [xa, , za] = P.en(s - w / 2, 0, 0), [xb, , zb] = P.en(s + w / 2, 0, 0), tope = o.medida ? Math.max(c.ale - 0.25, Math.min(c.techo(xa, za), c.techo(xb, zb)) - 0.15) : c.ale - 0.25;
  if (y1 > tope) { const d = y1 - tope; y0 -= d; y1 -= d; }
  if (FIJA(c.e.id)) { if (y1 - y0 < 0.4 || s - w / 2 < 0.15 || s + w / 2 > P.L - 0.15) return; } else {
    if (w > P.L - 0.3) return;
    s = Math.max(w / 2 + 0.15, Math.min(P.L - w / 2 - 0.15, s)); // junto a la esquina se arrima: antes desaparecía
    if (y1 - y0 < 0.42) y0 = y1 - 0.42;
    // Si choca con el hueco de debajo (puerta en cuesta, planta baja alta), se apoya encima en vez de perderse.
    for (const q of c.cortes) if (q.a < s + w / 2 + 0.02 && q.b > s - w / 2 - 0.02 && q.y0 < y0 && q.y1 > y0 - 0.14 && y1 - q.y1 > 0.55) y0 = q.y1 + 0.14;
  }
  const h: Hueco = { a: s - w / 2, b: s + w / 2, y0, y1 };
  if (c.cortes.some((q) => q.a < h.b + 0.02 && q.b > h.a - 0.02 && q.y0 < h.y1 + 0.02 && q.y1 > h.y0 - 0.02)) return;
  c.cortes.push(h);
  const t = c.rnd('vn' + s.toFixed(1) + y0.toFixed(1)), pers = c.f.kp ?? PERS[Math.floor(c.rnd('pc') * PERS.length)];
  const rc = c.f.rc && !o.liso ? (c.f.rc === 'piedra' ? SILLAR_CLARO : c.f.rc) : '';
  if (rc && c.f.ar === 1) arcoRebajado(m, P, h, 0.14, rc);
  if (rc) recercado(m, P, h, 0.14, rc, !o.alfeizar && y1 - y0 > 1.8);
  else if (c.piedra && !c.f.sc) m.con(MAT.piedra, () => P.caja(m, h.a - 0.16, h.b + 0.16, y1, y1 + 0.2, 0, 0.02, SILLAR_CLARO));
  ventanaR(c.mm, m, P, h, {
    reja: o.reja, persiana: o.persiana && !c.f.sp ? c.f.ps ?? (o.balcon && !FIJA(c.e.id) ? (c.f.kp ? 0.98 : 0) : (c.f.e === 'mal' && t < 0.3 ? 0 : t < 0.35 ? 0.98 : t < 0.8 ? 0.25 + t * 0.5 : 0.14)) : 0, colorPersiana: pers,
    alfeizar: o.alfeizar ? c.alfeizar : undefined, carp: c.carp, pared: rc ? new Color(rc) : col(c, y0), prof: c.piedra ? 0.26 : 0.19, sem: P.x * 3 + P.z * 5 + s * 7 + y0,
    metal: c.f.pv === 1 || c.rnd('mt') < 0.35,
  });
  if (c.f.av && y1 - y0 > 1) m.con(MAT.enfoscado, () => {
    // Dintel en arco: dos enjutas del color de la pared sobre las esquinas del hueco.
    const N = 6, f = Math.min(w / 2, 0.45), color = col(c, y1);
    for (let i = 0; i < 2 * N; i++) {
      const a = (Math.PI * i) / (2 * N), b = (Math.PI * (i + 1)) / (2 * N), v = (q: number, y: number): V3 => P.en(s - Math.cos(q) * (w / 2), y, 0.012), ya = y1 - f + Math.sin(a) * f, yb = y1 - f + Math.sin(b) * f;
      m.quad(v(a, ya), v(b, yb), v(b, y1 + 0.03), v(a, y1 + 0.03), color, [P.nx, 0, P.nz]);
    }
  });
  return h;
}

function puertaCasa(m: Malla, P: Pared, s: number, g: number, c: Ctx, arco: boolean, escalinata: boolean, ancho = 2.5, exacto = false, alto = 2.35) {
  if (escalinata) { gradas(m, P, s, g); g += 0.51; }
  const oscuro = c.puerta.clone().multiplyScalar(0.7);
  if (arco) {
    const k = Math.max(0.68, Math.min(1, ancho / 2.5));
    const R = 0.85 * k, T = 1.25 * k, yr = g + 3.0 * (0.3 + 0.7 * k) - R, D = 9;
    c.arco = { a: s - 0.1, b: s + 0.1, y0: g, y1: yr + (R + T) / 2 - 0.26 };
    // Dovelas y jambas de sillar, cada pieza con su tono y su junta, y hoja de tablas de madera con clavos.
    m.con(MAT.piedra, () => {
      for (let i = 0; i < D; i++) { const a = (Math.PI * i) / D + 0.008, b = (Math.PI * (i + 1)) / D - 0.008, t = matiz(c.f.da ?? SILLAR_CLARO, azar(i * 7 + P.x), 0.08).getStyle(); for (let j = 0; j < 3; j++) { const u = a + ((b - a) * j) / 3, w = a + ((b - a) * (j + 1)) / 3, v = (r: number, q: number, d: number) => P.en(s + Math.cos(q) * r, yr + Math.sin(q) * r, d); m.quad(v(R, u, 0.05), v(T, u, 0.05), v(T, w, 0.05), v(R, w, 0.05), t, [P.nx, 0, P.nz]); m.quad(v(T, u, 0), v(T, u, 0.05), v(T, w, 0.05), v(T, w, 0), t, [P.ux * Math.cos(u), Math.sin(u), P.uz * Math.cos(u)]); m.quad(v(R, u, 0.01), v(R, u, 0.05), v(R, w, 0.05), v(R, w, 0.01), t, [-P.ux * Math.cos(u), -Math.sin(u), -P.uz * Math.cos(u)]); } }
      const n = Math.max(2, Math.round((yr - g) / 0.48)); for (const l of [-1, 1]) for (let i = 0; i < n; i++) { const [a, b] = l < 0 ? [s - T, s - R] : [s + R, s + T]; P.caja(m, a, b, g - 0.3 * +(i === 0) + ((yr - g) * i) / n + 0.006, g + ((yr - g) * (i + 1)) / n - 0.006, 0, 0.05, matiz(c.f.da ?? SILLAR_CLARO, azar(i * 5 + l + P.x), 0.08).getStyle(), true); }
    });
    // Mortero detrás de las juntas de las dovelas y las jambas: antes se veía la pared.
    m.con(MAT.piedra, () => {
      const v = (r: number, q: number) => P.en(s + Math.cos(q) * r, yr + Math.sin(q) * r, 0.036), Z = 27;
      for (let i = 0; i < Z; i++) { const u = (Math.PI * i) / Z, w = (Math.PI * (i + 1)) / Z; m.quad(v(R, u), v(T, u), v(T, w), v(R, w), '#9d8f73', [P.nx, 0, P.nz]); }
      for (const [x0, x1] of [[s - T, s - R], [s + R, s + T]]) P.plano(m, x0, x1, g - 0.2, yr, 0.036, '#9d8f73');
    });
    // Fondo oscuro: entre tabla y tabla se veía la pared clara.
    P.arco(m, s, 2 * R, g + 0.03, yr + R, 0.012, oscuro);
    m.con(MAT.madera, () => {
      const n = 10; for (let i = 0; i < n; i++) { const a = -R + (2 * R * i) / n + 0.005, b = -R + (2 * R * (i + 1)) / n - 0.005, al_ = (x: number) => yr + Math.sqrt(Math.max(0, R * R - x * x)), t = matiz('#' + c.puerta.getHexString(), azar(i * 3 + P.z), 0.09).getStyle(), M = (a + b) / 2; m.quad(P.en(s + a, g + 0.03, 0.02), P.en(s + M, g + 0.03, 0.02), P.en(s + M, al_(M), 0.02), P.en(s + a, al_(a), 0.02), t, [P.nx, 0, P.nz]); m.quad(P.en(s + M, g + 0.03, 0.02), P.en(s + b, g + 0.03, 0.02), P.en(s + b, al_(b), 0.02), P.en(s + M, al_(M), 0.02), t, [P.nx, 0, P.nz]); }
    });
    P.plano(m, s - 0.012, s + 0.012, g + 0.05, yr + R - 0.02, 0.026, oscuro);
    return;
  }
  const k = c.rnd('ti' + s.toFixed(1)), w = exacto ? ancho : Math.min(ancho, k > 0.75 ? 1.3 : 1.0), h: Hueco = { a: s - w / 2, b: s + w / 2, y0: g + 0.12, y1: Math.min(g + alto, c.ale - 0.3) };
  if (FIJA(c.e.id)) { if (h.a < 0.1 || h.b > P.L - 0.1) return; } else {
    if (w > P.L - 0.2) return;
    const d = Math.max(0, 0.1 - h.a) - Math.max(0, h.b - P.L + 0.1); h.a += d; h.b += d; s += d;
    if (!escalinata) pisar(P, h, (v) => c.suelo(...(P.en(v, 0, 0.6).filter((_, i) => i !== 1) as [number, number])), c.ale - 0.12);
  }
  if (c.f.up) { h.y0 += c.f.up; h.y1 = Math.min(h.y1 + c.f.up, c.ale - 0.12); }
  c.cortes.push(h);
  const rc = c.f.sr ? '' : c.f.rc ? (c.f.rc === 'piedra' ? SILLAR_CLARO : c.f.rc) : c.piedra ? SILLAR_CLARO : '';
  if (rc && c.f.ap) dovelas(m, P, h, rc); else if (rc) recercado(m, P, h, 0.17, rc, true);
  const tp = c.f.pt ?? (c.f.e === 'mal' ? 1 : k < 0.45 ? 0 : k < 0.62 ? 1 : k < 0.85 ? 2 : c.f.h && !FIJA(c.e.id) ? 1 : 3);
  puertaR(c.mm, m, P, h, tp, c.puerta, rc ? new Color(rc) : c.pared.clone(), P.x + s * 3, c.f.kc, c.f.km);
  const xc = s + (c.rnd('ld') < 0.5 ? -1 : 1) * (w / 2 + 0.42);
  if (!c.f.sc) c.cont.push([xc, g + 1.35]);
}

/** Puerta en arco rebajado: siete dovelas que tapan las esquinas del hueco y jambas de sillares largos y cortos. */
function dovelas(m: Malla, P: Pared, h: Hueco, col: string) {
  const { a, b, y0, y1 } = h, W = b - a, N = 7, D = 0.05, R = 0.16, T = 0.42, tono = (i: number) => matiz(col, azar(i * 7 + P.x), 0.1).getStyle();
  const pt = (t: number, fuera: boolean, d: number): V3 => { const c = 1 - (2 * t - 1) ** 2; return fuera ? P.en(a - 0.3 + (W + 0.6) * t, y1 - R + T + c * 0.24, d) : P.en(a + W * t, y1 - R + c * R, d); };
  m.con(MAT.piedra, () => {
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) {
      const t = (i + 0.015 + (0.97 * j) / 3) / N, u = (i + 0.015 + (0.97 * (j + 1)) / 3) / N, c = tono(i);
      m.quad(pt(t, false, D), pt(u, false, D), pt(u, true, D), pt(t, true, D), c, [P.nx, 0, P.nz]);
      m.quad(pt(t, false, 0), pt(u, false, 0), pt(u, false, D), pt(t, false, D), c, [0, -1, 0]); m.quad(pt(t, true, D), pt(u, true, D), pt(u, true, 0), pt(t, true, 0), c, [0, 1, 0]);
    }
    const n = 5, y = (k: number) => y0 - 0.12 + ((y1 - R - y0 + 0.12) * k) / n;
    for (let k = 0; k < n; k++) { const w = k === n - 1 || k === 2 ? 0.72 : 0.34; P.caja(m, a - w, a, y(k) + 0.006, y(k + 1) - 0.006, 0, D, tono(k + 11)); P.caja(m, b, b + (k === n - 1 ? 0.8 : 0.36), y(k) + 0.006, y(k + 1) - 0.006, 0, D, tono(k + 23)); }
  });
}

function gradas(m: Malla, P: Pared, s: number, g: number) {
  for (let i = 0; i < 3; i++) {
    const R = 2.6 - i * 0.6, y = g + 0.17 * (i + 1), n = 10;
    for (let k = 0; k < n; k++) {
      const a = (Math.PI * k) / n, b = (Math.PI * (k + 1)) / n;
      const pa = P.en(s + Math.cos(a) * R, y, Math.sin(a) * R), pb = P.en(s + Math.cos(b) * R, y, Math.sin(b) * R);
      m.tri(P.en(s, y, 0), pa, pb, SILLAR_CLARO, [0, 1, 0]);
      m.quad([pa[0], y - 0.6, pa[2]], [pb[0], y - 0.6, pb[2]], pb, pa, LOSA, [Math.cos((a + b) / 2) * P.ux + Math.sin((a + b) / 2) * P.nx, 0, Math.cos((a + b) / 2) * P.uz + Math.sin((a + b) / 2) * P.nz]);
    }
  }
  for (const d of [-1, 1]) P.caja(m, s + d * 3.1 - 0.3, s + d * 3.1 + 0.3, g - 0.2, g + 1.1, 0.6, 1.2, SILLAR);
}

function porton(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Color, metal: boolean, x?: Ctx) {
  if (h < 1.5 || !x || w > P.L - 0.16) return;
  if (!FIJA(x.e.id)) s = Math.max(w / 2 + 0.08, Math.min(P.L - w / 2 - 0.08, s)); else if (s - w / 2 < 0.1 || s + w / 2 > P.L - 0.1) return;
  const q: Hueco = { a: s - w / 2, b: s + w / 2, y0: g + 0.06, y1: g + h };
  if (!FIJA(x.e.id)) pisar(P, q, (v) => x.suelo(...(P.en(v, 0, 0.6).filter((_, i) => i !== 1) as [number, number])), x.ale - 0.12);
  if (x.f.up) { q.y0 += x.f.up; q.y1 = Math.min(q.y1 + x.f.up, x.ale - 0.12); }
  x.cortes.push(q);
  if (x.f.ar && x.f.rc) { recercado(m, P, q, 0.14, x.f.rc, true); arcoRebajado(m, P, q, 0.14, x.f.rc); }
  portonR(x.mm, m, P, q, metal ? c : c.clone().lerp(new Color('#6b4a30'), 0.25), metal, x.pared.clone(), P.x + s);
}

function puertaEntornada(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Ctx) {
  if (s - w / 2 < 0.3 || s + w / 2 > P.L - 0.3 || h < 1.9) return;
  const s0 = s - w / 2, s1 = s + w / 2, G = 0.35, hoja = c.carp.clone().lerp(new Color('#5b3f2a'), 0.5);
  c.hueco = { s0, s1, y: g + h };
  for (const [a, b] of [[s0 - 0.22, s0], [s1, s1 + 0.22]]) P.caja(m, a, b, g - 0.05, g + h, -G, 0.05, SILLAR_CLARO);
  P.caja(m, s0 - 0.3, s1 + 0.3, g + h, g + h + 0.22, -G, 0.08, '#5e4330');
  P.caja(m, s0 - 0.1, s1 + 0.1, g - 0.05, g + 0.04, -G, 0.12, SILLAR_CLARO);
  P.caja(m, s1 - 0.05, s1, g + 0.04, g + h - 0.03, -G - w + 0.05, -G, hoja);
  for (const [y0, y1] of [[0.25, 0.95], [1.15, h - 0.25]]) P.caja(m, s1 - 0.07, s1 - 0.05, g + y0, g + y1, -G - w + 0.2, -G - 0.15, '#3e2a1c');
}

function porche(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Ctx) {
  if (s - w / 2 < 0.2 || s + w / 2 > P.L - 0.2 || h < 1.9) return;
  const s0 = s - w / 2, s1 = s + w / 2;
  c.hueco = { s0, s1, y: g + h };
  P.caja(m, s1, Math.min(P.L, s1 + 0.5), g - 0.2, g + h + 0.05, -0.02, 0.06, SILLAR_CLARO);
  P.caja(m, s0 - 0.1, s1 + 0.1, g + h, g + h + 0.22, -0.35, 0.05, '#6b4a32');
  P.caja(m, s0 + 0.05, s1 - 0.05, g - 0.2, g + 0.45, -1.45, -1.1, SILLAR_CLARO);
}

function puertaAbierta(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Ctx) {
  if (s - w / 2 < 0.4 || s + w / 2 > P.L - 0.4 || h < 1.9) return;
  const s0 = s - w / 2, s1 = s + w / 2, G = 0.35, col = c.carp.clone().lerp(new Color('#5b3f2a'), 0.3);
  c.hueco = { s0, s1, y: g + h };
  P.caja(m, s0 - 0.18, s0, g, g + h + 0.2, -G, 0.06, SILLAR_CLARO);
  P.caja(m, s1, s1 + 0.18, g, g + h + 0.2, -G, 0.06, SILLAR_CLARO);
  P.caja(m, s0 - 0.18, s1 + 0.18, g + h, g + h + 0.25, -G, 0.06, SILLAR_CLARO);
  P.caja(m, s0, s1, g + h - 0.02, g + h, -G, 0, SILLAR_CLARO, true);
  if (SIN_HOJAS.has(c.e.id)) return;
  P.caja(m, s0, s0 + 0.06, g, g + h - 0.05, -G - w / 2, -G, col);
  P.caja(m, s1 - 0.06, s1, g, g + h - 0.05, -G - w / 2, -G, col);
}

const SALA_ESTRECHA: Record<string, { margen: number; fondo?: number }> = {};

/** Porches con las paredes de dentro de piedra vista. */
const FONDO_PIEDRA = new Set<string>(['3428909VM9632N_part1']);
const SUELO_INTERIOR: Record<string, string> = {};
const PARED_INTERIOR: Record<string, string> = { '3428909VM9632N_part1': '#a08c74', '001903000VM96C_part1': '#59554d' };
const TECHO_ALTO = new Set<string>();
const TECHO_INTERIOR: Record<string, string> = { '3428909VM9632N_part1': '#7a5b45', '001903000VM96C_part1': '#3d3a35' };
const ZOCALO_INTERIOR: Record<string, [string, number]> = {};
const SIN_VIGAS = new Set<string>(['3428909VM9632N_part1', '001903000VM96C_part1']);
/** Porches abiertos, sin hojas de puerta (foto del Catastro). */
const SIN_HOJAS = new Set<string>(['3428909VM9632N_part1', '001903000VM96C_part1']);

const PUERTAS_ENTRE: { a: P2; b: P2; alto: number }[] = [];
function puertasEntre(suelo: (x: number, z: number) => number) {
  return PUERTAS_ENTRE.map(({ a, b, alto }) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 0.8, nz = (b[0] - a[0]) / L * 0.8;
    const p: P2[] = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
    return { p, y1: Math.max(...p.map(([x, z]) => suelo(x, z))) + 0.1 + alto, alto };
  });
}
const PASOS: { p: P2[]; y1: number; alto?: number }[] = [];
function cortePaso(p: P2, q: P2) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  for (const r of PASOS) {
    const t = recorteSegmento(p, q, r.p);
    if (t && (t[1] - t[0]) * L > 0.3) return { s0: t[0] * L, s1: t[1] * L, y: r.y1, alto: r.alto };
  }
  return null;
}

function recorteSegmento(p: P2, q: P2, r: P2[]): [number, number] | null {
  const cx = r.reduce((t, v) => t + v[0], 0) / r.length, cz = r.reduce((t, v) => t + v[1], 0) / r.length;
  let t0 = 0, t1 = 1;
  for (let k = 0; k < r.length; k++) {
    const a = r[k], b = r[(k + 1) % r.length];
    let nx = -(b[1] - a[1]), nz = b[0] - a[0];
    if ((cx - a[0]) * nx + (cz - a[1]) * nz < 0) { nx = -nx; nz = -nz; }
    const f0 = (p[0] - a[0]) * nx + (p[1] - a[1]) * nz, f1 = (q[0] - a[0]) * nx + (q[1] - a[1]) * nz;
    if (f0 < 0 && f1 < 0) return null;
    if (f0 < 0) t0 = Math.max(t0, f0 / (f0 - f1));
    else if (f1 < 0) t1 = Math.min(t1, f0 / (f0 - f1));
  }
  return t1 - t0 > 1e-3 ? [t0, t1] : null;
}

function pasosDeSalas(eds: Edificio[], suelo: (x: number, z: number) => number) {
  const r: { p: P2[]; y1: number }[] = [];
  for (const e of eds) {
    const sala = SALA_ESTRECHA[e.id], f = e.fachada;
    if (!sala?.fondo || !f?.frente || !f.h) continue;
    const ext = pares(e.p), [x0, z0, x1, z1] = f.frente;
    if (area(ext) < 0) ext.reverse();
    for (let a = 0; a < ext.length; a++) {
      const pa = ext[a], qa = ext[(a + 1) % ext.length];
      const cerca = (u: P2, x: number, z: number) => Math.hypot(u[0] - x, u[1] - z) < 0.3;
      if (!((cerca(pa, x0, z0) && cerca(qa, x1, z1)) || (cerca(pa, x1, z1) && cerca(qa, x0, z0)))) continue;
      const L = Math.hypot(qa[0] - pa[0], qa[1] - pa[1]), ux = (qa[0] - pa[0]) / L, uz = (qa[1] - pa[1]) / L;
      const fila = f.h.split('/')[0].trim().split(/\s+/), i = fila.indexOf('O');
      if (i < 0) break;
      const margen = Math.min(0.6, L * 0.12), hueco = (L - 2 * margen) / fila.length, sc = L - margen - (i + 0.5) * hueco, w = Math.min(2.4, hueco - 0.3);
      const A = sc - w / 2 - sala.margen, B = sc + w / 2 + sala.margen;
      const cx = ext.reduce((t, q) => t + q[0], 0) / ext.length, cz = ext.reduce((t, q) => t + q[1], 0) / ext.length;
      let nx = -uz, nz = ux;
      if ((cx - pa[0]) * nx + (cz - pa[1]) * nz < 0) { nx = -nx; nz = -nz; }
      const P0 = (sv: number, t: number): P2 => [pa[0] + ux * sv + nx * t, pa[1] + uz * sv + nz * t];
      const ins = [P0(A, 0.35), P0(B, 0.35), P0(B, sala.fondo), P0(A, sala.fondo)];
      const gp = suelo(...P0(sc, 0)), y0 = Math.max(gp, ...ins.map(([x, z]) => suelo(x, z))) + 0.06;
      const enc = [P0(A + 0.05, 0.6), P0(B - 0.05, 0.6), P0(B - 0.05, sala.fondo - 0.05), P0(A + 0.05, sala.fondo - 0.05)];
      r.push({ p: enc, y1: Math.max(y0 + 2.8, e.h1 + BAJA - 0.1) });
      break;
    }
  }
  return r;
}

function recortar(poli: P2[], f: (p: P2) => number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < poli.length; i++) {
    const a = poli[i], b = poli[(i + 1) % poli.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

function interior(m: Malla, ext: P2[], ab: { a: number; s0: number; s1: number; y: number; y0?: number }, e: Edificio, suelo: (x: number, z: number) => number, alturas?: { y0: number; y1: number }, d?: Datos, segs: Segmento[] = []) {
  const G = 0.35;
  let ins = ensanchar(ext, -G);
  const pa = ext[ab.a], qa = ext[(ab.a + 1) % ext.length], La = Math.hypot(qa[0] - pa[0], qa[1] - pa[1]);
  const sala = SALA_ESTRECHA[e.id];
  if (sala !== undefined) {
    const ux = (qa[0] - pa[0]) / La, uz = (qa[1] - pa[1]) / La, sP = (q: P2) => (q[0] - pa[0]) * ux + (q[1] - pa[1]) * uz;
    const a = ab.s0 - sala.margen, b = ab.s1 + sala.margen;
    if (sala.fondo) {
      const cx = ext.reduce((t, q) => t + q[0], 0) / ext.length, cz = ext.reduce((t, q) => t + q[1], 0) / ext.length;
      let nx = -uz, nz = ux;
      if ((cx - pa[0]) * nx + (cz - pa[1]) * nz < 0) { nx = -nx; nz = -nz; }
      const P0 = (s: number, t: number): P2 => [pa[0] + ux * s + nx * t, pa[1] + uz * s + nz * t];
      ins = [P0(a, G), P0(b, G), P0(b, sala.fondo), P0(a, sala.fondo)];
    } else ins = recortar(recortar(ins, (q) => sP(q) - a), (q) => b - sP(q));
    return salaEstrecha(m, ins, ab, pa, ux, uz, a, b, suelo, e, d, segs);
  }
  const gp = suelo(pa[0] + (qa[0] - pa[0]) * ((ab.s0 + ab.s1) / 2 / La), pa[1] + (qa[1] - pa[1]) * ((ab.s0 + ab.s1) / 2 / La));
  const y0 = alturas ? alturas.y0 + 0.02 : Math.max(gp, ...ins.map(([x, z]) => suelo(x, z))) + 0.04;
  const y1 = alturas ? alturas.y1 : TECHO_ALTO.has(e.id) ? e.h1 + alero(e) - 0.3 : Math.max(y0 + 2.8, e.h1 + BAJA - 0.1);
  {
    const P = (sv: number): P2 => [pa[0] + ((qa[0] - pa[0]) * sv) / La, pa[1] + ((qa[1] - pa[1]) * sv) / La];
    abrirSala(d, segs, ins, y0, { u: P(ab.s0), w: P(ab.s1), g: gp }, suelo);
  }
  const PARED = PARED_INTERIOR[e.id] ?? '#e8e1d2', SUELO = SUELO_INTERIOR[e.id] ?? '#9c8a74', TECHO = TECHO_INTERIOR[e.id] ?? (PARED_INTERIOR[e.id] ? '#8a6040' : '#d9d1c1'), VIGA = '#6b4a32', ZI = ZOCALO_INTERIOR[e.id];
  for (let a = 0; a < ins.length; a++) {
    const p = ins[a], q = ins[(a + 1) % ins.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, dentro_: V3 = [-uz, 0, ux];
    const tramo = (sa: number, sb: number, ya: number) => {
      if (FONDO_PIEDRA.has(e.id)) m.marco = { ox: p[0], oz: p[1], ux, uz, tipo: 2, L };
      m.quad([p[0] + ux * sb, ya, p[1] + uz * sb], [p[0] + ux * sa, ya, p[1] + uz * sa],
        [p[0] + ux * sa, y1, p[1] + uz * sa], [p[0] + ux * sb, y1, p[1] + uz * sb], PARED, dentro_);
      if (FONDO_PIEDRA.has(e.id)) m.marco = null;
      if (ZI && ya < y0) {
        const ox = -uz * 0.015, oz = ux * 0.015;
        m.quad([p[0] + ux * sb + ox, y0, p[1] + uz * sb + oz], [p[0] + ux * sa + ox, y0, p[1] + uz * sa + oz],
          [p[0] + ux * sa + ox, y0 + ZI[1], p[1] + uz * sa + oz], [p[0] + ux * sb + ox, y0 + ZI[1], p[1] + uz * sb + oz], ZI[0], dentro_);
      }
    };
    if (a === ab.a) {
      const f = L / La;
      tramo(0, ab.s0 * f, y0 - 0.1); tramo(ab.s1 * f, L, y0 - 0.1); tramo(ab.s0 * f, ab.s1 * f, ab.y);
      const at = (sv: number): V3 => [p[0] + ux * sv, 0, p[1] + uz * sv];
      for (const [r0, r1] of [[0, ab.s0 * f], [ab.s1 * f, L]]) if (r1 > r0) {
        const [e0, e1] = [at(r0), at(r1)];
        m.quad([e0[0], y0 - 0.1, e0[2]], [e1[0], y0 - 0.1, e1[2]], [e1[0], y0 + 0.12, e1[2]], [e0[0], y0 + 0.12, e0[2]], '#8a7d6c', dentro_);
      }
      const [u0, w0] = [at(ab.s0 * f), at(ab.s1 * f)], gu = gp - 0.15;
      m.quad([w0[0], gu, w0[2]], [u0[0], gu, u0[2]], [u0[0], y0, u0[2]], [w0[0], y0, w0[2]], '#b9ab92', [uz, 0, -ux]);
      continue;
    }
    const cp = cortePaso(p, q);
    if (cp) {
      tramo(0, cp.s0, y0 - 0.1); tramo(cp.s1, L, y0 - 0.1); tramo(cp.s0, cp.s1, cp.alto ? y0 + cp.alto : cp.y);
      for (const [r0, r1] of [[0, cp.s0], [cp.s1, L]]) if (r1 > r0) {
        const e0 = [p[0] + ux * r0, p[1] + uz * r0], e1 = [p[0] + ux * r1, p[1] + uz * r1];
        m.quad([e0[0], y0 - 0.1, e0[1]], [e1[0], y0 - 0.1, e1[1]], [e1[0], y0 + 0.12, e1[1]], [e0[0], y0 + 0.12, e0[1]], '#8a7d6c', dentro_);
      }
      continue;
    }
    tramo(0, L, y0 - 0.1);
    m.quad([p[0], y0 - 0.1, p[1]], [q[0], y0 - 0.1, q[1]], [q[0], y0 + 0.12, q[1]], [p[0], y0 + 0.12, p[1]], '#8a7d6c', dentro_);
  }
  const v = ins.map(([x, z]) => new Vector2(x, z));
  for (const [i, j, k] of ShapeUtils.triangulateShape(v, [])) {
    const A = ins[i], B = ins[j], C = ins[k];
    m.tri([A[0], y0, A[1]], [C[0], y0, C[1]], [B[0], y0, B[1]], SUELO, [0, 1, 0]);
    m.tri([A[0], y1, A[1]], [B[0], y1, B[1]], [C[0], y1, C[1]], TECHO, [0, -1, 0]);
    m.tri([A[0], y0, A[1]], [B[0], y0, B[1]], [C[0], y0, C[1]], SUELO, [0, 1, 0]);
    m.tri([A[0], y1, A[1]], [C[0], y1, C[1]], [B[0], y1, B[1]], TECHO, [0, -1, 0]);
  }
  if (SIN_VIGAS.has(e.id)) return;
  const [p0, p1] = [ext[ab.a], ext[(ab.a + 1) % ext.length]], ux = (p1[0] - p0[0]) / La, uz = (p1[1] - p0[1]) / La;
  const xs = ins.map(([x, z]) => (x - p0[0]) * ux + (z - p0[1]) * uz), ts = ins.map(([x, z]) => -((x - p0[0]) * uz - (z - p0[1]) * ux));
  const smin = Math.min(...xs), smax = Math.max(...xs), tmax = Math.max(...ts);
  for (let sv = smin + 1.2; sv < smax - 0.6; sv += 1.6) {
    const cx = p0[0] + ux * sv - uz * (tmax / 2), cz = p0[1] + uz * sv + ux * (tmax / 2);
    const vx = -uz, vz = ux, l = tmax, b = 0.09;
    for (const [nx, nz, d0] of [[ux, uz, b], [-ux, -uz, -b]] as const) {
      const ax = cx + ux * d0 - vx * l / 2, az = cz + uz * d0 - vz * l / 2, bx = cx + ux * d0 + vx * l / 2, bz = cz + uz * d0 + vz * l / 2;
      m.quad([ax, y1 - 0.2, az], [bx, y1 - 0.2, bz], [bx, y1, bz], [ax, y1, az], VIGA, [nx, 0, nz]);
    }
    m.quad([cx - ux * b - vx * l / 2, y1 - 0.2, cz - uz * b - vz * l / 2], [cx + ux * b - vx * l / 2, y1 - 0.2, cz + uz * b - vz * l / 2],
      [cx + ux * b + vx * l / 2, y1 - 0.2, cz + uz * b + vz * l / 2], [cx - ux * b + vx * l / 2, y1 - 0.2, cz - uz * b + vz * l / 2], VIGA, [0, -1, 0]);
  }
}

function salaEstrecha(m: Malla, ins: P2[], ab: { s0: number; s1: number; y: number }, pa: P2, ux: number, uz: number, a: number, b: number,
  suelo: (x: number, z: number) => number, e: Edificio, d?: Datos, segs: Segmento[] = []) {
  if (ins.length < 3) return;
  const gp = suelo(pa[0] + ux * (ab.s0 + ab.s1) / 2, pa[1] + uz * (ab.s0 + ab.s1) / 2);
  const y0 = Math.max(gp, ...ins.map(([x, z]) => suelo(x, z))) + 0.06, y1 = Math.max(y0 + 2.8, e.h1 + BAJA - 0.1);
  abrirSala(d, segs, ins, y0, { u: [pa[0] + ux * ab.s0, pa[1] + uz * ab.s0], w: [pa[0] + ux * ab.s1, pa[1] + uz * ab.s1], g: gp }, suelo);
  const sP = (q: P2) => (q[0] - pa[0]) * ux + (q[1] - pa[1]) * uz;
  const enPuerta = (q: P2, r: P2) => Math.abs(-((q[0] - pa[0]) * uz - (q[1] - pa[1]) * ux)) < 0.6 && Math.abs(-((r[0] - pa[0]) * uz - (r[1] - pa[1]) * ux)) < 0.6;
  const cx = ins.reduce((t, q) => t + q[0], 0) / ins.length, cz = ins.reduce((t, q) => t + q[1], 0) / ins.length;
  for (let i = 0; i < ins.length; i++) {
    const p = ins[i], q = ins[(i + 1) % ins.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const nx = cx - (p[0] + q[0]) / 2, nz = cz - (p[1] + q[1]) / 2, dn: V3 = [nx, 0, nz];
    const pared = (u: P2, w: P2, ya: number) => m.quad([u[0], ya, u[1]], [w[0], ya, w[1]], [w[0], y1, w[1]], [u[0], y1, u[1]], '#e8e1d2', dn);
    if (enPuerta(p, q)) {
      const at = (s: number): P2 => { const f = (s - sP(p)) / (sP(q) - sP(p)); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
      const lo = Math.min(sP(p), sP(q)), hi = Math.max(sP(p), sP(q));
      if (ab.s0 > lo) pared(at(lo), at(ab.s0), y0 - 0.1);
      if (ab.s1 < hi) pared(at(ab.s1), at(hi), y0 - 0.1);
      pared(at(ab.s0), at(ab.s1), ab.y);
      const [u0, w0] = [at(ab.s0), at(ab.s1)], gu = Math.min(gp, suelo(u0[0], u0[1]), suelo(w0[0], w0[1])) - 0.1;
      m.quad([u0[0], gu, u0[1]], [w0[0], gu, w0[1]], [w0[0], y0, w0[1]], [u0[0], y0, u0[1]], '#b9ab92', [-dn[0], 0, -dn[2]]);
      for (const [r0, r1] of [[lo, ab.s0], [ab.s1, hi]]) if (r1 > r0) {
        const [e0, e1] = [at(r0), at(r1)];
        m.quad([e0[0], y0 - 0.1, e0[1]], [e1[0], y0 - 0.1, e1[1]], [e1[0], y0 + 0.12, e1[1]], [e0[0], y0 + 0.12, e0[1]], '#8a7d6c', dn);
      }
      continue;
    } else pared(p, q, y0 - 0.1);
    m.quad([p[0], y0 - 0.1, p[1]], [q[0], y0 - 0.1, q[1]], [q[0], y0 + 0.12, q[1]], [p[0], y0 + 0.12, p[1]], '#8a7d6c', dn);
  }
  void a; void b;
  const v = ins.map(([x, z]) => new Vector2(x, z));
  const horario = ShapeUtils.isClockWise(v);
  for (const [i, j, k] of ShapeUtils.triangulateShape(v, [])) {
    const [A, B, C] = horario ? [ins[i], ins[k], ins[j]] : [ins[i], ins[j], ins[k]];
    m.tri([A[0], y0, A[1]], [C[0], y0, C[1]], [B[0], y0, B[1]], '#a39b8e', [0, 1, 0]);
    m.tri([A[0], y1, A[1]], [B[0], y1, B[1]], [C[0], y1, C[1]], '#d9d1c1', [0, -1, 0]);
  }
}

function balcon(m: Malla, P: Pared, s0: number, s1: number, y: number, mm: Malla = m) {
  balconR(m, mm, P, s0, s1, y, LOSA);
}

function mirador_(m: Malla, P: Pared, s: number, y: number, c: Ctx) {
  const w = 1.8, d = 0.6, h = 2.25;
  if (s - w / 2 < 0.2 || s + w / 2 > P.L - 0.2) return;
  P.caja(m, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.2, y, 0, d + 0.1, LOSA);
  P.caja(m, s - w / 2, s + w / 2, y, y + h, 0, d, c.f.mp ? SILLAR_CLARO : ENCALADO, false);
  for (let i = 0; i < 3; i++) {
    const a = s - w / 2 + 0.08 + (i * (w - 0.16)) / 3, b = a + (w - 0.16) / 3 - 0.06;
    if (c.f.mp) P.plano(m, a - 0.04, b + 0.04, y + 0.81, y + h - 0.08, d + 0.005, c.carp);
    P.plano(m, a, b, y + 0.85, y + h - 0.12, d + 0.01, CRISTAL);
  }
  P.caja(m, s - w / 2 - 0.08, s + w / 2 + 0.08, y + h, y + h + 0.14, 0, d + 0.1, c.carp);
}

function cornisa(m: Malla, P: Pared, ale: number, tipo: string, vuelo: number, pendiente: number, t: number) {
  if (tipo === 'teja') { aleroTeja(m, P, () => ale, 0.13, t); return; }
  const L = P.L;
  m.mat = tipo === 'madera' ? MAT.madera : MAT.enfoscado;
  if (tipo === 'madera') {
    const y = ale - pendiente * vuelo - 0.03;
    P.caja(m, 0, L, y - 0.035, y, 0, vuelo - 0.02, MADERA, true);
    for (let x = 0.3; x < L - 0.1; x += 0.55) P.caja(m, x - 0.055, x + 0.055, y - 0.2, y - 0.035, 0, vuelo - 0.08, MADERA, true);
  } else if (tipo === 'ladrillo') {
    const col = t < 0.45 ? ENCALADO : ['#b78a62', '#a9775a', '#c2a27c'][Math.floor(t * 97) % 3];
    for (let i = 0; i < 3; i++) P.caja(m, 0, L, ale - 0.42 + i * 0.13, ale - 0.3 + i * 0.13, 0, 0.06 * (i + 1), col, true);
    if (t > 0.5) for (let x = 0.12; x < L - 0.1; x += 0.24) P.caja(m, x - 0.06, x + 0.06, ale - 0.55, ale - 0.42, 0, 0.09, col, true);
  } else {
    P.caja(m, 0, L, ale - 0.32, ale - 0.04, 0, 0.26, ENCALADO, true);
  }
  m.mat = MAT.liso;
}

/** Máquina exterior de aire acondicionado sobre dos escuadras. */
function aire(m: Malla, P: Pared, y: number) {
  const s = Math.min(P.L - 0.6, P.L * 0.72);
  m.con(MAT.metal, () => {
    P.caja(m, s - 0.42, s + 0.42, y, y + 0.58, 0.08, 0.38, '#e6e5df');
    for (const o of [-0.3, 0.3]) P.caja(m, s + o - 0.02, s + o + 0.02, y - 0.05, y, 0, 0.4, '#8d8f90');
    for (let k = 0; k < 7; k++) P.caja(m, s - 0.3, s + 0.18, y + 0.08 + k * 0.065, y + 0.1 + k * 0.065, 0.38, 0.39, '#4b4d4f');
  });
}

/** Chimeneas de la foto aérea. 0: enlucida con sombrero de lamas; 1: ladrillo con sombrerete de chapa; 2: tubo de acero sobre peana; 3: tubo blanco corto. */
function chimeneaVista(m: Malla, x: number, z: number, y: number, tx: number, tz: number, tipo: number) {
  const c = (r: number, y0: number, y1: number, col: string) => {
    const e = (i: number, j: number, h: number): V3 => [x + (tx * i - tz * j) * r, y + h, z + (tz * i + tx * j) * r];
    for (const [a, b, i, j] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) m.quad(e(a, b, y0), e(i, j, y0), e(i, j, y1), e(a, b, y1), col, [tx * (a + i) - tz * (b + j), 0, tz * (a + i) + tx * (b + j)]);
    m.quad(e(-1, -1, y1), e(1, -1, y1), e(1, 1, y1), e(-1, 1, y1), col, [0, 1, 0]);
  };
  if (tipo === 0) m.con(MAT.hormigon, () => { c(0.27, -0.5, 1.0, '#a3957f'); for (let i = 0; i < 4; i++) { c(0.2, 1.0 + i * 0.14, 1.06 + i * 0.14, '#6d6457'); c(0.31, 1.06 + i * 0.14, 1.14 + i * 0.14, '#a3957f'); } });
  else if (tipo === 1) { m.con(MAT.hormigon, () => c(0.3, -0.5, 1.05, '#b5714f')); m.con(MAT.metal, () => { c(0.2, 1.05, 1.3, '#2e2f31'); c(0.4, 1.3, 1.36, '#2e2f31'); }); }
  else if (tipo === 2) { m.con(MAT.hormigon, () => c(0.24, -0.5, 0.35, '#b5714f')); m.con(MAT.metal, () => { c(0.12, 0.35, 1.25, '#9a9ea1'); c(0.22, 1.25, 1.33, '#b4b8ba'); }); }
  else if (tipo === 4) m.con(MAT.hormigon, () => { c(0.24, -0.5, 0.42, '#b9b2a4'); for (let i = 0; i < 5; i++) { c(0.17, 0.42 + i * 0.12, 0.48 + i * 0.12, '#3f3d39'); c(0.29, 0.48 + i * 0.12, 0.54 + i * 0.12, '#8d8b84'); } });
  else if (tipo === 5) { m.con(MAT.hormigon, () => c(0.27, -0.7, 0.95, '#8f3328')); m.con(MAT.metal, () => { c(0.17, 0.95, 1.1, '#232425'); c(0.38, 1.1, 1.17, '#232425'); }); } // roja con sombrerete negro
  else if (tipo === 6) { m.con(MAT.hormigon, () => c(0.3, -0.5, 1.75, '#a9654b')); m.con(MAT.metal, () => { c(0.12, 1.75, 2.55, '#8d959b'); c(0.26, 2.55, 2.64, '#2e2f31'); }); }
  else if (tipo === 7) { m.con(MAT.hormigon, () => c(0.3, -0.5, 1.45, '#a9654b')); m.con(MAT.metal, () => { c(0.2, 1.45, 1.62, '#2e2f31'); c(0.42, 1.62, 1.7, '#2e2f31'); }); }
  else if (tipo === 8) m.con(MAT.metal, () => { c(0.085, -0.3, 1.85, '#2b2928'); c(0.12, 1.85, 1.9, '#2b2928'); }) // tubo negro alto
  else if (tipo === 9) m.con(MAT.metal, () => { c(0.075, -0.3, 1.0, '#9da3a6'); c(0.05, 1.0, 1.08, '#5a5e60'); c(0.13, 1.08, 1.13, '#a9afb2'); }) // tubo de acero
  else if (tipo === 10) m.con(MAT.piedra, () => { c(0.27, -0.5, 0.75, '#a08f76'); for (let k = 0; k < 5; k++) c(0.24 - k * 0.045, 0.75 + k * 0.11, 0.86 + k * 0.11, '#8d7d67'); }) // remate apuntado de piedra
  else if (tipo === 11) { m.con(MAT.hormigon, () => c(0.38, -0.7, 1.25, '#8f3328')); m.con(MAT.metal, () => { c(0.24, 1.25, 1.42, '#232425'); c(0.5, 1.42, 1.49, '#232425'); }); } // la roja grande
  else if (tipo === 12) { // ancha, enlucida en ocre, con dos losas apoyadas en punta (foto de la Carretera de Neila 58)
    const lado = Math.abs(tz) > Math.abs(tx), ux = lado ? tx : -tz, uz = lado ? tz : tx, nx = -uz, nz = ux;
    const q = (u: number, v: number, h: number): V3 => [x + ux * u + nx * v, y + h + 0.75, z + uz * u + nz * v], U: V3 = [ux, 0, uz], N: V3 = [nx, 0, nz], no = (k: V3): V3 => [-k[0], -k[1], -k[2]];
    const bloque = (w: number, f: number, y0: number, y1: number, col: string) => { m.quad(q(-w, f, y0), q(w, f, y0), q(w, f, y1), q(-w, f, y1), col, N); m.quad(q(-w, -f, y0), q(w, -f, y0), q(w, -f, y1), q(-w, -f, y1), col, no(N)); m.quad(q(w, -f, y0), q(w, f, y0), q(w, f, y1), q(w, -f, y1), col, U); m.quad(q(-w, -f, y0), q(-w, f, y0), q(-w, f, y1), q(-w, -f, y1), col, no(U)); m.quad(q(-w, -f, y1), q(w, -f, y1), q(w, f, y1), q(-w, f, y1), col, [0, 1, 0]); };
    m.con(MAT.hormigon, () => { bloque(0.4, 0.27, -1.5, 1.3, '#a98a62'); bloque(0.43, 0.3, 1.3, 1.36, '#9c7d57'); bloque(0.27, 0.16, 1.355, 1.37, '#1f1b18');
      for (const g of [-1, 1]) { const A = [g * 0.33, 1.36], B = [g * 0.02, 1.98], C = [g * -0.05, 1.98], D = [g * 0.25, 1.36], P = (k: number[], v: number) => q(k[0], v, k[1]), col = '#8f5f44', f = 0.29;
        for (const v of [f, -f]) m.quad(P(A, v), P(B, v), P(C, v), P(D, v), col, v > 0 ? N : no(N));
        m.quad(P(A, -f), P(A, f), P(B, f), P(B, -f), col, [U[0] * g, 0.4, U[2] * g]); m.quad(P(D, -f), P(D, f), P(C, f), P(C, -f), '#6b4632', [-U[0] * g, -0.4, -U[2] * g]); m.quad(P(B, -f), P(B, f), P(C, f), P(C, -f), col, [0, 1, 0]); } });
  }
  else m.con(MAT.plastico, () => { c(0.07, -0.3, 0.45, '#e8e8e4'); c(0.12, 0.45, 0.52, '#e8e8e4'); });
}

/** Sitio para una chimenea o antena junto a la cumbre con toda la base (semilado `r`) sobre la planta: el de siempre si vale, y si no el más próximo a lo largo de la cumbre. */
function enTejado(planta: Edificio['p'], x: number, z: number, tx: number, tz: number, sep: number, r: number): P2 | null {
  const cabe = (a: number, b: number, r: number) => [[r, r], [-r, r], [r, -r], [-r, -r]].every(([i, j]) => dentro(a + i, b + j, planta));
  for (const q of [r, r * 0.6, 0.05]) {
    let mejor: P2 | null = null, dm = 1e9;
    for (let s = -14; s <= 14; s += 0.25) for (let w = -5; w <= 5; w += 0.25) { const d = Math.hypot(s, w > 0 ? w : w - 0.1) + Math.abs(w) * 0.5; if (d >= dm) continue; const a = x + tx * (sep + w) - tz * s, b = z + tz * (sep + w) + tx * s; if (cabe(a, b, q)) { dm = d; mejor = [a, b]; } }
    if (mejor) return mejor;
  }
  return null;
}

function chimenea(m: Malla, x: number, z: number, y: number, col: string) {
  const anillo = (r0: number, r1: number, y0: number, y1: number, n: number, a0: number, c: string) => {
    for (let k = 0; k < n; k++) {
      const a = a0 + (2 * Math.PI * k) / n, b = a0 + (2 * Math.PI * (k + 1)) / n, am = (a + b) / 2;
      m.quad([x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], [x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0],
        [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], c, [Math.cos(am), 0, Math.sin(am)]);
    }
  };
  anillo(0.55, 0.55, y - 0.6, y + 0.45, 4, Math.PI / 4, col);
  anillo(0.55, 0.38, y + 0.45, y + 0.55, 4, Math.PI / 4, col);
  anillo(0.36, 0.2, y + 0.55, y + 1.6, 8, 0, col);
  anillo(0.3, 0.3, y + 1.6, y + 1.72, 6, 0, '#6e6a64');
  for (let k = 0; k < 6; k++) {
    const a = (2 * Math.PI * k) / 6, b = (2 * Math.PI * (k + 1)) / 6;
    m.tri([x, y + 1.85, z], [x + Math.cos(a) * 0.3, y + 1.72, z + Math.sin(a) * 0.3], [x + Math.cos(b) * 0.3, y + 1.72, z + Math.sin(b) * 0.3], '#6e6a64', [0, 1, 0]);
  }
}

function ensanchar(r: [number, number][], d: number): [number, number][] { return ensancharPor(r, r.map(() => d)); }
/** Separa cada lado `ds[k]` metros hacia fuera y vuelve a cortar las esquinas. */
function ensancharPor(r: [number, number][], ds: number[]): [number, number][] {
  const n = r.length;
  return r.map((p, k) => {
    const n1 = normal(r[(k + n - 1) % n], p), n2 = normal(p, r[(k + 1) % n]), d1 = ds[(k + n - 1) % n], d2 = ds[k];
    const det = n1[0] * n2[1] - n1[1] * n2[0];
    if (Math.abs(det) < 0.25) { const d = Math.max(d1, d2), x = n1[0] + n2[0], z = n1[1] + n2[1], l = Math.hypot(x, z) || 1; return [p[0] + (x / l) * d, p[1] + (z / l) * d]; }
    let x = (d1 * n2[1] - d2 * n1[1]) / det, z = (d2 * n1[0] - d1 * n2[0]) / det;
    const l = Math.hypot(x, z), tope = 2 * Math.max(Math.abs(d1), Math.abs(d2));
    if (l > tope && l > 0) { x *= tope / l; z *= tope / l; }
    return [p[0] + x, p[1] + z];
  });
}
function normal(a: [number, number], b: [number, number]): [number, number] {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return [dz / l, -dx / l];
}

function pares(p: number[]): P2[] {
  const r: [number, number][] = [];
  for (let k = 0; k < p.length; k += 2) r.push([p[k], p[k + 1]]);
  return r;
}

function cortar(poli: Vector2[], f: (v: Vector2) => number): Vector2[] {
  const r: Vector2[] = [];
  for (let k = 0; k < poli.length; k++) {
    const a = poli[k], b = poli[(k + 1) % poli.length];
    const fa = f(a), fb = f(b);
    if (fa >= 0) r.push(a);
    if ((fa >= 0) !== (fb >= 0)) r.push(a.clone().lerp(b, fa / (fa - fb)));
  }
  return r;
}
