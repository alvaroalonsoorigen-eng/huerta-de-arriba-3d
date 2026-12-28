/** Césped fino junto a Carretera 17: jardín de la casa, prado del parque y orilla de enfrente. Se siembra al acercarse (PradoErmita.tsx), como el de la ermita. */
import { manchas } from './verde/cesped';
type P2 = [number, number];
const az = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return s - Math.floor(s); };
const dentro = (x: number, z: number, r: P2[]) => { let s = false; r.forEach(([a, b], i) => { const [c, e] = r[(i + r.length - 1) % r.length]; if (b > z !== e > z && x < ((c - a) * (z - b)) / (e - b) + a) s = !s; }); return s; };
/** [contorno, separación entre matas]. */
const ZONAS: [P2[], number][] = [
  [[[-63.7, 46.9], [-60.9, 45.3], [-58.8, 48.7], [-52.8, 45.7], [-51.2, 48.8], [-46.3, 57.7], [-51.4, 60], [-61.2, 49.5]], 0.27],
  [[[-60.3, 24.4], [-50, 23.8], [-46, 30.6], [-64.6, 40.2], [-67.6, 36.4], [-56.1, 30.5]], 0.42],
  [[[-71.6, 45], [-67.6, 48.6], [-58.9, 60.3], [-52.6, 68], [-57, 70.4], [-62, 72.5], [-72, 69], [-76, 60], [-73, 52]], 0.42]];
const MURO: P2[] = [[-70.7, 49.3], [-68.6, 51.4], [-66.8, 53.3], [-65.3, 55]];
const cerca = (x: number, z: number) => MURO.some((a, k) => { const b = MURO[k + 1]; if (!b) return false; const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t) < 0.3; });
export const CESPED_58 = () => { const o: number[][] = []; for (const [r, S] of ZONAS) { const X = r.map((p) => p[0]), Z = r.map((p) => p[1]);
  for (let z = Math.min(...Z); z < Math.max(...Z); z += S) for (let x = Math.min(...X); x < Math.max(...X); x += S) { const a = x + (az(x, z) - 0.5) * S * 1.5, b = z + (az(z, x) - 0.5) * S * 1.5; if (!dentro(a, b, r) || cerca(a, b)) continue;
    const q = manchas(a * 2.3, b * 2.3 + 60, 3); if (q < 0.12 || az(a, b) > 0.7 + 0.7 * q) continue; o.push([a, b, 0.7 + (manchas(a + 40, b, 7) < 0.22 ? 0.1 : 0) + (az(a * 3, b) < 0.1 ? 0.05 : 0)]); } } return o; };
