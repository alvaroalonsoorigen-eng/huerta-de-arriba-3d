import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { type BufferGeometry, Color, type Group, InstancedMesh, Matrix4, type MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { azar, caja, dentro, type Datos } from '../datos';
import { TACTIL } from '../entrada';
import { hierba, materialFollaje, zarza } from './follaje';
import { arbustosRio } from './rio';
import VERDE from './verde.json';
import { MATAS_ERMITA } from './prado26';

const FUERA = new Set(['cultivo', 'plaza', 'deporte', 'piscina', 'cementerio', 'aparcamiento', 'agua']);

/** Matas junto al muro del cementerio, [x, z, talla]. */
export const MATAS_FIJAS: number[][] = [[-143.5, 262.8, 1.3], [-147, 263.2, 1.4], [-150.4, 262.6, 1.2], [-128, 258.6, 1.2], [-130.3, 283.8, 1.7], [-137, 289.8, 1.5], [-137.1, 282.9, 1.6], [-116.7, 283.4, 1.4], [-122.1, 296.2, 1.6], [-128.3, 296.6, 1.3], [-115.8, 286, 1.4], [-135.8, 286.3, 1.8], [-134.1, 290.5, 1.7], [-128.9, 290, 1.3], [-120.6, 288.1, 1.5], [-123.2, 288.5, 1.5], [-117.6, 292.3, 1.4], [-115.4, 292.8, 1.5], [-112.5, 283.3, 1.6], [-125.8, 282.1, 1.7], [-118.4, 290.4, 1.8], [-130.5, 292.3, 1.7], [-116.3, 296.1, 1.6], [-121.1, 282.4, 1.7], [-134.5, 283.3, 1.3], [-132.3, 287.6, 1.8], [-124.2, 295.2, 1.8], [-127.8, 287.1, 1.8], [-123.1, 285.6, 1.3], [-122.3, 292, 1.3], [-139, 283.8, 1.4], [-129.2, 281.9, 1.8], [-126.4, 289, 1.4], [-131.9, 294.3, 1.4], [-138.4, 296.2, 1.6], [-112.6, 294.9, 1.7], [-134.5, 293.5, 1.6], [-118, 286.6, 1.4], [-114.3, 280.9, 1.8], [-115.1, 274, 1.6], [-119.7, 272.3, 1.3], [-120.6, 274.3, 1.7], [-112.5, 276, 1.9], [-112.1, 280.6, 1.5], [-116.5, 280.1, 1.8], [-118.2, 277.9, 1.8], [-140.3, 261.3, 1.3], [-141.2, 260.3, 1.4], [-142.2, 261.4, 1.2], [-142.6, 256.6, 1.4], [-140.4, 257.4, 1.5], [-122.6, 267, 1.6], [-122, 270, 1.4], [-159.4, 270, 1.5], [-160, 277, 1.7],
  // Repaso del 26-12: seto de 3330803, patios de 3328517 y 3330808, obra de Mayor, zarzas de 3428907, arbolado bajo de 3431105 y coles de Huertas 56 (foto aérea del IGN y fotos del Catastro).
  [28.6, -90.4, 1.5], [30.2, -90.2, 1.4], [31.9, -90.4, 1.6], [33.6, -90.1, 1.4], [35.3, -90.3, 1.5], [37, -90.1, 1.4], [30.2, 38.2, 1.7], [9.9, -73, 1.3], [10, -76, 1.4], [10.1, -79.5, 1.3], [10.2, -83, 1.4], [69.7, 106.6, 1.4], [71.8, 105.2, 1.5], [73.8, 103.7, 1.4], [123.6, 134.2, 1.7], [126.2, 138.4, 1.7], [127.6, 137.2, 1.5], [124.6, 141.6, 1.6], [120.3, 138.9, 1.7], [122.4, 143.3, 1.5], [127.4, 140.4, 1.6], [120.4, 136.6, 1.4], [121.6, 141.2, 1.7], [123.4, 138.6, 1.6], [125, 136, 1.5], [121.8, 135.4, 1.5], [28.4, -87.2, 1.08], [29.4, -87.3, 1.05], [30.4, -87.2, 1.1], [31.4, -87.2, 1.06], [32.4, -87.1, 1.1], [33.4, -87.1, 1.05], [28.9, -86.4, 1.05], [29.9, -86.4, 1.08], [30.9, -86.4, 1.05], [31.9, -86.3, 1.08], [28.3, -84.3, 1.4], [84.9, -195.2, 2.1], [86.5, -193.2, 2.3], [88.1, -191.2, 2.1], [89.8, -189, 2],
  // Setos, zarzales y matojos de linde de scripts/verde.py.
  ...VERDE.matas, ...VERDE.hierbas, ...MATAS_ERMITA];

export function puestos(d: Datos): number[][] {
  const r = d.casco, oc = d.colorCasco;
  if (!oc) return [];
  const C = 2;
  const ocupa = new Set<number>();
  const marca = (x: number, z: number) => ocupa.add(Math.floor(x / C) * 100003 + Math.floor(z / C));
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5], L = Math.hypot(bx - ax, bz - az), w = c.ancho / 2 + 1;
    for (let s = 0; s <= L; s += 1) for (let o = -w; o <= w; o += 1) {
      const x = ax + ((bx - ax) * s) / (L || 1) - ((bz - az) / (L || 1)) * o, z = az + ((bz - az) * s) / (L || 1) + ((bx - ax) / (L || 1)) * o;
      marca(x, z);
    }
  }
  for (const e of d.edificios) {
    const b = caja(e.p);
    for (let x = b.x0 - 1; x <= b.x1 + 1; x += 1) for (let z = b.z0 - 1; z <= b.z1 + 1; z += 1) if (dentro(x, z, e.p) || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) marca(x, z);
  }
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) {
    const L = Math.hypot(t[k + 2] - t[k], t[k + 3] - t[k + 1]);
    for (let s = 0; s <= L; s += 1) marca(t[k] + ((t[k + 2] - t[k]) * s) / (L || 1), t[k + 1] + ((t[k + 3] - t[k + 1]) * s) / (L || 1));
  }
  const zonas = d.zonas.filter((z) => FUERA.has(z.tipo)).map((z) => ({ z, b: caja(z.p) }));
  const enZona = (x: number, z: number) => zonas.some(({ z: q, b }) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && dentro(x, z, q.p));
  // Entre caballones no crecen matojos: la tierra está trabajada.
  const labor = (d.parcelas?.suelos ?? []).filter((s) => s.t === 'huerto' || s.t === 'labrado').map((s) => s.p);
  const out: number[][] = [];
  const paso = 2.5, limpio: number[][] = [[-338, 140, -212, 226], [-161, 253, -126, 286], [-64, 66, -26, 99], [-215, -171, -196, -151], [-128.5, -167.5, -110.8, -151.4]];
  for (let z = r.z0 + 1; z < r.z0 + (r.nz - 2) * r.paso; z += paso) for (let x = r.x0 + 1; x < r.x0 + (r.nx - 2) * r.paso; x += paso) {
    if (limpio.some(([a, b, c, e]) => x > a && x < c && z > b && z < e)) continue;
    const jx = x + (azar(x * 7.1 + z) - 0.5) * paso, jz = z + (azar(x + z * 3.3) - 0.5) * paso;
    const i = Math.round((jx - r.x0) / r.paso), j = Math.round((jz - r.z0) / r.paso), k = (j * r.nx + i) * 3;
    const R = oc[k], G = oc[k + 1], B = oc[k + 2];
    const verde = G - (R + B) / 2;
    const p = verde > 6 ? 0.55 : verde > 1 ? 0.25 : 0.06;
    if (azar(jx * 13.7 + jz * 5.1) > p) continue;
    if (ocupa.has(Math.floor(jx / C) * 100003 + Math.floor(jz / C)) || enZona(jx, jz) || labor.some((q) => dentro(jx, jz, q))) continue;
    out.push([jx, jz, verde > 6 ? 1 : 0]);
  }
  out.push(...arbustosRio());
  return out;
}

/** Hasta CERCA van las matas completas; más allá, las de pocos planos. */
const TROZO_M = 20, LEJOS = TACTIL ? 45 : 85, CERCA = TACTIL ? 12 : 26;

export function Matas({ lista }: { lista: Float32Array }) {
  const geo = useMemo(() => [[hierba(true), hierba(false)], [zarza(true), zarza(false)]], []);
  const mat = materialFollaje();
  const grupo = useRef<Group>(null), t = useRef(1);
  const trozos = useMemo(() => {
    const r = new Map<string, number[]>();
    for (let k = 0; k < lista.length; k += 4) {
      const x = lista[k], z = lista[k + 2], c = Math.floor(x / TROZO_M) + ',' + Math.floor(z / TROZO_M) + ',' + (lista[k + 3] > 1 || (lista[k + 3] && azar(x * 5 + z) < 0.45) ? 1 : 0), l = r.get(c);
      if (l) l.push(k); else r.set(c, [k]);
    }
    return [...r].map(([c, l]) => { const [i, j, g] = c.split(',').map(Number); return { l, g, x: (i + 0.5) * TROZO_M, z: (j + 0.5) * TROZO_M, im: null as InstancedMesh | null }; });
  }, [lista]);
  useFrame(({ camera }, dt) => {
    if ((t.current += dt) < 0.25) return;
    t.current = 0;
    let nuevos = 0;
    for (const q of trozos) {
      const d = Math.hypot(q.x - camera.position.x, q.z - camera.position.z), si = d < LEJOS + TROZO_M * 0.71 && camera.position.y < 60;
      if (si && !q.im && nuevos < 12) { q.im = levanta(lista, q.l, geo[q.g][1], mat); grupo.current?.add(q.im); nuevos++; }
      if (q.im) { q.im.visible = si; q.im.geometry = geo[q.g][d < CERCA + TROZO_M * 0.71 ? 0 : 1]; }
    }
  });
  return <group ref={grupo} />;
}

const TONOS = ['#7d8a4a', '#6f7d44', '#8e8f5a', '#9a9468', '#6a7a3e'].map((h) => new Color(h));
function levanta(v: Float32Array, l: number[], geo: BufferGeometry, mat: MeshStandardMaterial) {
  const im = new InstancedMesh(geo, mat, l.length), mt = new Matrix4(), q = new Quaternion(), eje = new Vector3(0, 1, 0), c = new Color();
  l.forEach((k, i) => {
    const x = v[k], z = v[k + 2], t = azar(x * 17 + z * 3), r = v[k + 3] > 1 ? v[k + 3] - 0.6 : (v[k + 3] ? 0.45 : 0.3) + t * 0.45;
    q.setFromAxisAngle(eje, t * 6.28);
    im.setMatrixAt(i, mt.compose(new Vector3(x, v[k + 1] - 0.03 - r * (v[k + 3] > 1 ? 0.1 : 0.12), z), q, new Vector3(r, r * (0.55 + t * 0.3), r * (0.8 + t * 0.4))));
    im.setColorAt(i, c.copy(TONOS[Math.floor(azar(x + z * 11) * TONOS.length)]).multiplyScalar(0.9 + t * 0.2));
  });
  im.name = 'matas'; im.receiveShadow = true; im.computeBoundingSphere();
  return im;
}
