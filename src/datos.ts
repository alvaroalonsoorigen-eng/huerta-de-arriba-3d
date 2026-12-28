import { baja } from './baja';

export type Edificio = {
  id: string; p: number[]; huecos?: number[][]; plantas: number | null; sotanos?: number;
  h0: number; h1: number; color: string | null; uso?: string; estado?: string; ano?: number;
  fuente?: string; especial?: string; at?: number; eje?: [number, number]; fachada?: Fachada;
};
export type Fachada = {
  /** cu: cubierta de placa ondulada gris o de pizarra en vez de teja. */
  cu?: 'placa' | 'pizarra';
  /** 1: revoco sucio y entero, con muy poca piedra a la vista. */ rv?: number;
  /** ps: cuánto baja la persiana en todas las ventanas de ese lado (0 a 1), leído en la foto. sc: 1 si el contador va colocado a mano. */
  ps?: number; sc?: number;
  /** ca: tejado a cuatro aguas; 1 sobre la propia planta o el rectángulo común de una casa partida. av: 1 si las ventanas acaban en arco. */
  ca?: 1 | number[]; av?: number;
  m: string; c: string; k: string; b?: number; arco?: number; z?: number; e?: string; frente?: number[]; h?: string;
  /** 1: puertas sin recercado; las piedras del hueco las pone la casa. */ sr?: number; zc?: string; pb?: number; pj?: number; rc?: string; q?: number; al?: string; bc?: number; mi?: number; ch?: number;
  rj?: number; po?: string; pu?: string; te?: number; mp?: number;
  /** ej: 1 si la nave respeta el caballete de «eje». */
  gw?: number; gh?: number; ej?: number;
  /** m: 'q' es bloque claro a rompejuntas. kd: color de la puerta si no es el de las ventanas. */
  kd?: string;
  /** kg: color del portón si no es el de las ventanas. qc: color de las cadenas de esquina. sp: 1 si la foto enseña las ventanas sin persiana. */
  kg?: string; qc?: string; sp?: number;
  /** pl: 1 si la cubierta es plana. un: tejado de una sola agua; 1 o -1, el lado del caballete donde queda la cumbre. ya: altura sobre la rasante a la que empieza el color de arriba (c2, m2). */
  pl?: number; un?: number; ya?: number;
  /** c2, m2: color y aparejo de la planta alta. pt: tipo de puerta (0 a 3). pv: 1 si la carpintería es metálica. */
  /** up: metros que suben los umbrales; ar: recercados en arco; km: color del cerco de la puerta. */ up?: number; ar?: number; km?: string;
  c2?: string; m2?: string; pt?: number; pv?: number; zh?: number; /** 1: el zócalo solo va en las paredes leídas en foto. */ zf?: number; /** zn: cota absoluta del borde alto del zócalo, cuando va a nivel. */ zn?: number; kp?: string;
  /** at: altura del alero sobre la rasante; vu: vuelo; pd: pendiente del tejado. */
  cb?: number; no?: number; gi?: number; at?: number; vu?: number; pd?: number;
 /** tj: color exacto de la teja. cf: cuánto más caen los testeros de un tejado a cuatro aguas. lu: lucernarios [x, z, ancho, largo]. cm: chimeneas vistas en foto [x, z, tipo]. pa2: paño de otra teja (color y contorno). */ tj?: string; /** na: 1 si el número va sobre la clave del arco. da: color de las dovelas. q: 2 si las esquinas de sillar solo van en los extremos libres. */ na?: number; da?: string; /** cp: lados de «ca» que son piñón. */ cp?: number[]; /** Tejado que deja de subir: [lado de `ca`, metros desde ese alero hasta la cumbre, caída por metro detrás]. */ tp?: [number, number, number]; cf?: number; lu?: number[][]; cm?: number[][]; /** ap: 1 si la puerta va en arco rebajado con dovelas y jambas de sillar trabadas. */ ap?: number; pa2?: { c: string; p: number[] };
 ac?: number; fj?: string; sol?: number[][]; kc?: string; /** f: ficha propia de ese lado (color, zócalo, carpintería, número) cuando la casa tiene otra fachada distinta. */ otras?: { frente: number[]; h: string; c?: string; m?: string; f?: Partial<Fachada> }[];
};
export type Calle = { id: number; tipo: string; nombre?: string; ancho: number; firme?: string; p: number[] };
export type Zona = { id?: number; tipo: string; nombre?: string; p: number[]; huecos?: number[][] };
export type Poi = { nombre: string; tipo: string; x: number; y: number; z: number };
type MetaRejilla = { x0: number; z0: number; paso: number; nx: number; nz: number; offset: number };
export type Rejilla = MetaRejilla & { v: Int16Array };
type Json = {
  origen: { lat: number; lon: number; alt: number };
  terreno: { casco: MetaRejilla; entorno: MetaRejilla; colorCasco?: number };
  edificios: Edificio[]; calles: Calle[]; cauces: Calle[]; zonas: Zona[]; pois: Poi[];
  arboles?: number[][];
  tapias?: number[][];
  tapiaTipos?: TipoTapia[];
  parcelas?: import('./mundo/parcelas').Parcelas;
  sinContencion?: number[][];
  /** 1 si los muros son solo los vistos en Street View: sin contenciones automáticas. */
  soloVistos?: number;
  marquesinas?: number[][];
  /** Paños de tela metálica, apuntados al cocinar. */
  rejillas?: import('./mundo/rejilla').Pano[];
  mobiliario?: { t: string; x: number; z: number; r?: number }[];
  attribution: { texto: string; fuentes: { nombre: string; licencia: string; url: string }[] };
};
export type TipoTapia = {
  tipo?: 'piedra' | 'encalada' | 'sillar' | 'tapial' | 'poyete' | 'verja' | 'barandilla' | 'jardin' | 'malla' | 'terraza';
  alto?: number; color?: string; cr?: string; teja?: boolean; opaca?: boolean; murete?: number;
  /** Zócalo de hormigón y huecos [desde, hasta, abajo, arriba] en metros desde el primer vértice y el suelo; el primero lleva tablas cruzadas. */
  zoc?: number; huecos?: [number, number, number, number][];
  porton?: 'no' | 'madera' | 'verde' | 'gris' | 'arco'; porton_en?: [number, number]; porton_w?: number; porton_h?: number;
 reja_color?: string; reja_h?: number; /** Color de la malla o tela puesta por detrás de los barrotes. */ tela?: string; /** 1: en vez de tablas, dos barras finas. */ tubos?: number; /** Malla con brezo sobre el muro: metros del final que quedan sin brezo. */ brezo?: number;
  /** Aparejo (el mismo número que en las fachadas) y remate, cuando se han visto en la calle. */
  marco?: number; remate?: 'teja' | 'losa' | 'piedras' | 'musgo' | 'nada'; /** Malla de sombreo floja, atada a los postes. */ floja?: boolean;
};
export type Datos = Json & { casco: Rejilla; entorno: Rejilla; colorCasco?: Uint8Array };

export async function cargarDatos(): Promise<Datos> {
  const base = import.meta.env.BASE_URL;
  // En el archivo único los datos van dentro de la propia página (scripts/archivo-unico.mjs).
  const dentroPagina = (id: string) => document.getElementById(id)?.textContent;
  const texto = dentroPagina('datos-pueblo'), b64 = dentroPagina('datos-terreno');
  const [json, bin] = texto && b64 ? [JSON.parse(texto) as Json, Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer] : await Promise.all([
    baja(`${base}${import.meta.env.SSR ? 'data/pueblo.json' : 'cocido/pueblo.json' + import.meta.env.MARCA}`).then((b) => JSON.parse(new TextDecoder().decode(b)) as Json),
    baja(`${base}data/terreno.bin${import.meta.env.SSR ? '' : import.meta.env.MARCA}`),
  ]);
  const rejilla = (m: MetaRejilla): Rejilla => ({ ...m, v: new Int16Array(bin, m.offset, m.nx * m.nz) });
  const c = json.terreno.casco, oc = json.terreno.colorCasco;
  return {
    ...json, casco: rejilla(c), entorno: rejilla(json.terreno.entorno),
    colorCasco: oc !== undefined ? new Uint8Array(bin, oc, c.nx * c.nz * 3) : undefined,
  };
}

export const cota = (r: Rejilla, i: number, j: number) => r.v[j * r.nx + i] / 10;

export function alturaRejilla(r: Rejilla, x: number, z: number, salto = 1): number | null {
  const paso = r.paso * salto;
  const u = (x - r.x0) / paso, w = (z - r.z0) / paso;
  const ni = Math.floor((r.nx - 1) / salto), nj = Math.floor((r.nz - 1) / salto);
  if (u < 0 || w < 0 || u > ni || w > nj) return null;
  const i = Math.min(Math.floor(u), ni - 1), j = Math.min(Math.floor(w), nj - 1);
  const fx = u - i, fz = w - j;
  const a = cota(r, i * salto, j * salto), b = cota(r, (i + 1) * salto, j * salto);
  const c = cota(r, i * salto, (j + 1) * salto), d = cota(r, (i + 1) * salto, (j + 1) * salto);
  return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}

export const SALTO_ENTORNO = 2;

export function alturaTerreno(d: Datos, x: number, z: number): number {
  const y = alturaRejilla(d.casco, x, z); if (y !== null) return y;
  const g = alturaRejilla(d.entorno, x, z, SALTO_ENTORNO) ?? 0, c = d.casco;
  const bx = Math.max(c.x0, Math.min(c.x0 + (c.nx - 1) * c.paso, x)), bz = Math.max(c.z0, Math.min(c.z0 + (c.nz - 1) * c.paso, z)), l = Math.hypot(x - bx, z - bz) / ANCHO_BORDE;
  if (l >= 1) return g;
  return g + (alturaRejilla(c, bx, bz)! - (alturaRejilla(d.entorno, bx, bz, SALTO_ENTORNO) ?? 0)) * (1 - l * l * (3 - 2 * l));
}
/** Franja alrededor del terreno fino en la que el lejano se acerca a su cota: las dos medidas no coinciden y quedaba una zanja. */
export const ANCHO_BORDE = 45;

export type SueloExtra = { x0: number; z0: number; x1: number; z1: number; dentro: (x: number, z: number) => boolean; y: (x: number, z: number) => number; paso?: number };
const EXTRA = new WeakMap<Datos, SueloExtra[]>();
export function registrarSuelo(d: Datos, s: SueloExtra, primero = false) {
  const l = EXTRA.get(d) ?? [];
  if (primero) l.unshift(s); else l.push(s);
  EXTRA.set(d, l);
}

export const suelosExtra = (d: Datos) => EXTRA.get(d) ?? [];

export function alturaSuelo(d: Datos, x: number, z: number): number {
  for (const s of EXTRA.get(d) ?? []) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && s.dentro(x, z)) return s.y(x, z);
  return alturaTerreno(d, x, z);
}

export function pares(p: number[]): [number, number][] {
  const r: [number, number][] = [];
  for (let k = 0; k < p.length; k += 2) r.push([p[k], p[k + 1]]);
  return r;
}

export function dentro(x: number, z: number, p: number[]): boolean {
  let s = false;
  for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
    const xa = p[a], za = p[a + 1], xb = p[b], zb = p[b + 1];
    if ((za > z) !== (zb > z) && x < ((xb - xa) * (z - za)) / (zb - za) + xa) s = !s;
  }
  return s;
}

export function caja(p: number[]) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let k = 0; k < p.length; k += 2) {
    x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]);
  }
  return { x0, x1, z0, z1 };
}

export function azar(semilla: string | number): number {
  let h = 2166136261;
  const s = String(semilla);
  for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
