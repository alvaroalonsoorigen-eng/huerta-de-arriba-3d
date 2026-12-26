// El monte de alrededor no viaja: se levanta al abrir la página con la misma función que lo cocinaba, a partir de las alturas que ya trae el archivo de inicio.
import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Sphere, Vector3 } from 'three';
import type { Datos } from '../datos';
import type { Pieza } from './cocido';
import { mallaEntorno } from './terreno';

/** Lado de cada pieza: lo que queda a la espalda no se dibuja. */
const LADO = 1600;
export function monte(d: Datos): Pieza[] {
  const g = mallaEntorno(d).geometria(true), p = g.attributes.position.array as Float32Array, n = g.attributes.normal.array as Int8Array, c = g.attributes.color.array as Uint8Array, a = g.attributes.aspecto.array, G = new Map<string, number[]>();
  for (let t = 0; t < p.length / 9; t++) {
    const o = t * 9, k = Math.floor((p[o] + p[o + 3] + p[o + 6]) / 3 / LADO) + ',' + Math.floor((p[o + 2] + p[o + 5] + p[o + 8]) / 3 / LADO), l = G.get(k);
    if (l) l.push(t); else G.set(k, [t]);
  }
  return [...G].map(([k, l]) => {
    const [i, j] = k.split(',').map(Number), O = [(i + 0.5) * LADO, 0, (j + 0.5) * LADO], nv = l.length * 3, P = new Float32Array(nv * 4), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    l.forEach((t, u) => { for (let q = 0; q < 3; q++) {
      const v = t * 3 + q, w = (u * 3 + q) * 4;
      for (let e = 0; e < 3; e++) { const x = p[v * 3 + e] - O[e]; P[w + e] = x; if (x < lo[e]) lo[e] = x; if (x > hi[e]) hi[e] = x; N[w + e] = n[v * 4 + e]; C[w + e] = c[v * 4 + e]; }
      P[w + 3] = Math.round(a[v * 4 + 2]); N[w + 3] = Math.round(a[v * 4 + 1]); C[w + 3] = 255;
    } });
    const s = new BufferGeometry(), pb = new InterleavedBuffer(P, 4), nb = new InterleavedBuffer(N, 4), r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, cb = new BufferAttribute(C, 4, true);
    s.setAttribute('position', new InterleavedBufferAttribute(pb, 3, 0)); s.setAttribute('tipo', new InterleavedBufferAttribute(pb, 1, 3));
    s.setAttribute('normal', new InterleavedBufferAttribute(nb, 3, 0, true)); s.setAttribute('giro', new InterleavedBufferAttribute(nb, 1, 3)); s.setAttribute('color', cb);
    // Como el resto de piezas: una vez en la tarjeta gráfica, la copia en memoria sobra.
    const suelta = function (this: { array: unknown }) { this.array = null; } as unknown as () => void; pb.onUpload(suelta); nb.onUpload(suelta); cb.onUpload(suelta);
    s.boundingSphere = new Sphere(new Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), r);
    return { capa: 'lejos', g: s, o: O, esc: 1, r, grande: nv, medio: nv, total: nv };
  });
}
