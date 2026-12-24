/** Suelo de la plaza San Vitores: hormigón rojizo con juntas grandes, visto en Street View (marzo de 2025). */
import { ShapeUtils, Vector2 } from 'three';
import { azar, type Datos } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';
import { mallaCobertizos, mallaTerraza } from './terrazas';
import { mallaPorches } from './terrazas2';
import { faldonCerrado } from './bordes';

type P2 = [number, number];
export function mallaPropia(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  detalles(suelo, m, segs, d); mallaTerraza(m, segs); mallaCobertizos(m, segs, suelo);
  mallaPorches(m, segs, suelo);
  const z = d.zonas.find((q) => q.nombre === 'Plaza San Vitores'); if (!z) return;
  const r: P2[] = []; for (let k = 0; k < z.p.length; k += 2) r.push([z.p[k], z.p[k + 1]]);
  faldonCerrado(m, r, suelo, 0.165, '#8f6152', MAT.hormigon);
  // Celdas de 3 m giradas con la fachada de la iglesia y recortadas por el contorno de la plaza.
  const u: P2 = [0.935, -0.355], w: P2 = [0.355, 0.935], C = 3, J = 0.02;
  const a = r.map(([x, y]): P2 => [x * u[0] + y * u[1], x * w[0] + y * w[1]]);
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => {
    const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]);
    q.forEach((p, k) => { const n = q[(k + 1) % q.length], fp = f(p), fn = f(n); if (fp >= 0) o.push(p); if (fp * fn < 0) { const t = fp / (fp - fn); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } });
    return o;
  };
  const y = (s: number, t: number): V3 => { const x = s * u[0] + t * w[0], zz = s * u[1] + t * w[1]; return [x, suelo(x, zz) + 0.165, zz]; };
  const s0 = Math.min(...a.map((p) => p[0])), s1 = Math.max(...a.map((p) => p[0])), t0 = Math.min(...a.map((p) => p[1])), t1 = Math.max(...a.map((p) => p[1]));
  m.con(MAT.hormigon, () => {
    for (let i = Math.floor(s0 / C); i * C < s1; i++) for (let j = Math.floor(t0 / C); j * C < t1; j++) for (const [A, B, c] of [[J, C - J, ''], [0, J, '#54403a']] as [number, number, string][]) for (const eje of c ? [0, 1] : [0]) {
      const lim = eje ? [0, C, A, B] : c ? [A, B, 0, C] : [A, B, A, B];
      let q = corta(corta(a, 0, i * C + lim[0], true), 0, i * C + lim[1], false); if (q.length < 3) continue;
      q = corta(corta(q, 1, j * C + lim[2], true), 1, j * C + lim[3], false); if (q.length < 3) continue;
      const col = c || matiz('#9a6858', azar(i * 31 + j), 0.05);
      for (const [e, f, g] of ShapeUtils.triangulateShape(q.map((p) => new Vector2(...p)), [])) m.tri(y(...q[e]), y(...q[f]), y(...q[g]), col, [0, 1, 0]);
    }
  });
}
