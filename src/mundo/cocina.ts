// Construye el pueblo entero fuera del navegador (scripts/cocer.mjs) y lo guarda en trozos compactos.
import type { BufferGeometry } from 'three';
import { alturaSuelo, azar, dentro, registrarSuelo, suelosExtra, type Datos } from '../datos';
import { SOLERAS } from './vertice';
import { sueloCalleja2 } from './calleja2';
import { mallaCalles } from './calles';
import { HUECOS, mallaEdificios } from './edificios';
import { mallaMobiliario } from './mobiliario';
import { mallaOrilla, mallaRio, suelosPropios } from './rio';
import { mallaCampo, sueloCampo } from './campo';
import { mallaTapias } from './tapias';
import { mallaParcelas } from './parcelas';
import { mallaCasco, mallaEntorno } from './terreno';
import { mallaUrbano } from './urbano';
import { MATAS_FIJAS, puestos } from './Matas';
import { MAT, type Malla } from './malla';
import { empaqueta, type Saco } from './envase';
import { PUEBLO } from '../pueblo';
import { LUGARES } from '../entrada';

/** Lado de los trozos: los grandes van siempre cargados; los finos (ventanas, rejas...) solo cerca. */
export const LADO = 96, FINO = 32;


export function cocer(d: Datos, aviso: (t: string) => void) {
  suelosPropios(d); sueloCampo(d); sueloCalleja2(d);
  const suelo = (x: number, z: number) => alturaSuelo(d, x, z);
  mallaUrbano(d, suelo); // primera pasada: deja apuntadas las aceras para que los umbrales queden por encima
  const ed = mallaEdificios(d.edificios, suelo, d), tap = mallaTapias(d, suelo), urb = mallaUrbano(d, suelo), mob = mallaMobiliario(d, suelo), par = mallaParcelas(d, suelo);
  const troncos = (d.arboles ?? []).flatMap(([x, z]) => { const r = 0.25; return [x - r, z - r, x + r, z - r, x + r, z - r, x + r, z + r, x + r, z + r, x - r, z + r, x - r, z + r, x - r, z - r]; });
  const segs = new Float32Array([...[...ed.segmentos, ...tap.segmentos, ...urb.segmentos, ...mob.segmentos, ...par.segmentos].flat(), ...troncos]);
  const sacos = new Map<string, Saco>(), finos = new Map<string, Saco>();
  const echa = (g: BufferGeometry, capa: string, modo: 'todo' | 'fino' | 'reparte', lado = LADO) => {
    const p = g.attributes.position.array as Float32Array, n = g.attributes.normal.array as Int8Array, c = g.attributes.color.array as Uint8Array, a = g.attributes.aspecto.array as Float32Array;
    for (let t = 0; t < p.length / 9; t++) {
      const o = t * 9, cx = (p[o] + p[o + 3] + p[o + 6]) / 3, cz = (p[o + 2] + p[o + 5] + p[o + 8]) / 3;
      const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2];
      const s2 = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2, l = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz));
      if (s2 < 1e-7) continue;
      const fino = modo === 'fino' || (modo === 'reparte' && (s2 < 0.03 || s2 / l < 0.02)), L = fino ? FINO : lado, i = Math.floor(cx / L), j = Math.floor(cz / L);
      const M = fino ? finos : sacos, k = (fino ? '' : capa + ',') + i + ',' + j;
      let s = M.get(k);
      if (!s) M.set(k, s = { capa: fino ? 'fino' : capa, i, j, p: [], n: [], c: [], t: [], g: [], m: [], muro: false });
      for (let q = 0; q < 3; q++) {
        const v = t * 3 + q, tp = Math.round(a[v * 4 + 2]);
        s.p.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); s.n.push(n[v * 4], n[v * 4 + 1], n[v * 4 + 2]); s.c.push(c[v * 4], c[v * 4 + 1], c[v * 4 + 2]);
        s.t.push(tp);
        if (tp > 0) { s.muro = true; const w = a[v * 4 + 3]; s.m.push(Math.round(a[v * 4] * 400), Math.round(a[v * 4 + 1] * 400), w < -900 ? -32768 : Math.round(w * 400)); s.g.push(0); }
        else { s.m.push(0, 0, 0); s.g.push(Math.round(a[v * 4 + 1])); }
      }
    }
  };
  const g = (m: Malla, suave = false) => m.geometria(suave);
  echa(g(mallaCasco(d), true), 'suelo', 'todo', 160); echa(g(mallaEntorno(d), true), 'lejos', 'todo', 1600); echa(g(mallaRio(d)), 'rio', 'todo', 400); echa(g(mallaOrilla(d), true), 'orilla', 'todo', 160); echa(g(mallaCampo(), true), 'suelo', 'todo', 160);
  // Celdas de 25 cm con suelo duro (asfalto, hormigón, losa...): ahí no nace ninguna mata.
  const DURO = new Set<number>([MAT.asfalto, MAT.hormigon, MAT.adoquin, MAT.baldosa, MAT.losa]), duras = new Set<number>(), Q = 0.25, celda = (x: number, z: number) => Math.floor(x / Q) * 100003 + Math.floor(z / Q);
  const anota = (q: BufferGeometry) => {
    const p = q.attributes.position.array, n = q.attributes.normal.array, a = q.attributes.aspecto.array;
    for (let t = 0; t < p.length / 9; t++) {
      if (!DURO.has(Math.round(a[t * 12 + 2])) || Math.abs(n[t * 12 + 1]) < 90) continue;
      const [ax, az, bx, bz, cx, cz] = [0, 2, 3, 5, 6, 8].map((k) => p[t * 9 + k]), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-6) continue;
      for (let i = Math.floor(Math.min(ax, bx, cx) / Q); i * Q <= Math.max(ax, bx, cx); i++) for (let j = Math.floor(Math.min(az, bz, cz) / Q); j * Q <= Math.max(az, bz, cz); j++) {
        const x = (i + 0.5) * Q, z = (j + 0.5) * Q, u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D;
        if (u > -0.05 && v > -0.05 && u + v < 1.05) duras.add(celda(x, z));
      }
    }
    return q;
  };
  echa(anota(g(mallaCalles(d))), 'calle', 'reparte'); echa(g(ed.malla), 'muros', 'todo'); echa(g(ed.ermita), 'muros', 'reparte'); echa(g(tap.malla), 'muros', 'reparte');
  echa(anota(g(urb.malla)), 'urbano', 'reparte'); echa(g(mob.malla), 'urbano', 'reparte');
  echa(anota(g(par.manto)), 'calle', 'todo'); echa(g(par.piezas), 'muros', 'reparte');
  ed.detalles.forEach((q) => echa(g(q.malla), 'fino', 'fino'));
  // Los suelos especiales (plaza, aceras, vasos) se guardan como una rejilla de alturas de 12 cm.
  for (const { p, y } of [...SOLERAS].reverse()) { const xs = p.filter((_, k) => k % 2 === 0), zs = p.filter((_, k) => k % 2 === 1); registrarSuelo(d, { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), dentro: (x, z) => dentro(x, z, p), y: () => y }, true); }
  const suelos = suelosExtra(d).map((s) => {
    const paso = s.paso ?? 0.125, nx = Math.ceil((s.x1 - s.x0) / paso) + 1, nz = Math.ceil((s.z1 - s.z0) / paso) + 1, v = new Int16Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = s.x0 + i * paso, z = s.z0 + j * paso; v[j * nx + i] = s.dentro(x, z) ? Math.round(s.y(x, z) * 200) : -32768; }
    return { x0: s.x0, z0: s.z0, paso, nx, nz, v };
  });
  const matas = new Float32Array([...MATAS_FIJAS, ...puestos(d).filter(([x, z, v]) => { if (azar(x * 3 + z) >= 0.75) return false; if (HUECOS.some((h) => h.puerta && Math.hypot(h.x + h.nx * 1.4 - x, h.z + h.nz * 1.4 - z) < 2)) return false; const r = v > 1 ? 1 : 0.5; for (let a = 0; a < 8; a++) if (duras.has(celda(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r))) return false; return !duras.has(celda(x, z)); })].flatMap(([x, z, v]) => [x, suelo(x, z), z, v]));
  /** Lo guarda todo: `web` son los datos que necesita la página y `escribe` guarda un archivo y devuelve su nombre. */
  const cierra = (web: Record<string, unknown>, escribe: (nombre: string, datos: Uint8Array) => string) => empaqueta({ d, suelo, sacos: sacos.values(), finos, suelos, segs, cables: urb.cables, matas, lado: LADO, inicio: PUEBLO.inicio ?? LUGARES[0], aviso }, web, escribe, LUGARES);
  return { cierra };
}
