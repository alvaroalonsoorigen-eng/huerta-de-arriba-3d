/** Orilla de la hierba: donde un prado toca asfalto, hormigón o camino, el borde deja de ser una línea recta. Una franja baja de la misma hierba
 *  invade el firme entre 2 y 28 cm, en ondas suaves y con briznas sueltas. Va horneada con el resto: no añade llamadas de dibujo. */
import { ACERAS, laminaPrevia } from './calles';
import { caja, dentro, azar, type Datos } from '../datos';
import { HUECOS } from './edificios';
import { MAT, matiz, type Malla, type V3 } from './malla';

type P2 = [number, number];
/** Zonas que no se tocan, [x0, z0, x1, z1]: Sebastianas, iglesia y su plaza, La Fuente, huerto de la calle Mayor y entrada del pueblo. */
const VEDADO = [[-50, 32, -18, 68], [-50, -32, 9, 45], [-62, -110, -34, -86], [46, 62, 66, 81], [180, 194, 230, 256]];
const PASO = 0.24, DENTRO = 0.5, TONO = { prado: '#4d5638', seco: '#706c4c' } as const;
const aRecta = (x: number, z: number, a: number, b: number, c: number, e: number) => { const ux = c - a, uz = e - b, t = Math.max(0, Math.min(1, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(a + ux * t - x, b + uz * t - z); };

export function orilla(d: Datos, m: Malla, suelo: (x: number, z: number) => number) {
  const brizna = (x: number, y: number, z: number, h: number, c: string) => m.con(MAT.hoja, () => { for (let k = 0; k < 4; k++) { const a = azar(x * 9 + k) * 6.283, l = 0.03 + 0.07 * azar(z * 5 + k), e = h * (0.6 + 0.6 * azar(k + x + z)), w = 0.012; m.tri([x - Math.sin(a) * w, y - 0.02, z + Math.cos(a) * w], [x + Math.sin(a) * w, y - 0.02, z - Math.cos(a) * w], [x + Math.cos(a) * l, y + e, z + Math.sin(a) * l], matiz(c, azar(k * 3 + x), 0.18), [Math.cos(a), 0.9, Math.sin(a)]); } });
  const L = laminaPrevia(d), san = d.calles.find((c) => c.id === 309075196), casas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const muros: number[][] = []; for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) muros.push([t[k], t[k + 1], t[k + 2], t[k + 3]]);
  /** ¿Se puede poner hierba aquí? Lejos de puertas, peldaños, aceras, paredes y zonas vedadas. */
  const libre = (x: number, z: number) => !VEDADO.some(([a, b, c, e]) => x > a && x < c && z > b && z < e)
    && !(san && san.p.some((_, k) => k % 3 === 0 && k + 5 < san.p.length && aRecta(x, z, san.p[k], san.p[k + 2], san.p[k + 3], san.p[k + 5]) < san.ancho / 2 + 2))
    && !HUECOS.some((h) => (h.puerta || h.peldano) && Math.hypot(h.x + h.nx * 0.7 - x, h.z + h.nz * 0.7 - z) < h.w / 2 + 1.3)
    && !ACERAS.some((a) => { const b = caja(a.q); return x > b.x0 - 0.5 && x < b.x1 + 0.5 && z > b.z0 - 0.5 && z < b.z1 + 0.5 && [0, 0.45].some((r) => [0, 1, 2, 3].some((g) => dentro(x + r * Math.cos(g * 1.571), z + r * Math.sin(g * 1.571), a.q))); })
    && !casas.some(({ p, b }) => x > b.x0 - 0.6 && x < b.x1 + 0.6 && z > b.z0 - 0.6 && z < b.z1 + 0.6 && (dentro(x, z, p) || p.some((_, k) => k % 2 === 0 && aRecta(x, z, p[k], p[k + 1], p[(k + 2) % p.length], p[(k + 3) % p.length]) < 0.5)))
    && !muros.some(([a, b, c, e]) => aRecta(x, z, a, b, c, e) < 0.6);
  const ancho = (x: number, z: number) => Math.max(0.02, Math.min(0.28, 0.13 + 0.08 * Math.sin(x * 1.7 + z * 2.1) + 0.06 * Math.sin(x * 4.3 - z * 3.7 + 1)));
  for (const s of d.parcelas?.suelos ?? []) {
    if (s.t !== 'prado' && s.t !== 'seco') continue;
    const r = s.p, n = r.length / 2; let area = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n; area += r[k * 2] * r[j * 2 + 1] - r[j * 2] * r[k * 2 + 1]; }
    const g = area > 0 ? 1 : -1, q: { p: P2; n: P2 }[] = [];
    for (let k = 0; k < n; k++) { const j = (k + 1) % n, ax = r[k * 2], az = r[k * 2 + 1], ux = r[j * 2] - ax, uz = r[j * 2 + 1] - az, l = Math.hypot(ux, uz) || 1, c = Math.max(1, Math.round(l / PASO)); for (let i = 0; i < c; i++) q.push({ p: [ax + (ux * i) / c, az + (uz * i) / c], n: [(uz / l) * g, (-ux / l) * g] }); }
    /** Tres filas por punto: bajo el prado, sobre el canto y encima del firme. */
    const cantos = q.map(({ p: [x, z] }, k): { nx: number; nz: number; o: number } | null => {
      let nx = 0, nz = 0; for (let e = -3; e <= 3; e++) { const v = q[(k + e + q.length) % q.length].n; nx += v[0]; nz += v[1]; } const l = Math.hypot(nx, nz); if (l < 2) return null; nx /= l; nz /= l;
      if (!libre(x, z)) return null;
      // Dónde se ve el canto: en el contorno si el manto va por encima del firme; si no, donde empieza el firme, que puede haberse comido parte del prado.
      const clase = (o: number) => L.clase(x + nx * o, z + nz * o); let o = 0;
      if (!(s.sobre && clase(-0.3) >= 0 && clase(0.3) >= 0 && s.sobre > L.alto(x, z))) { const ini = [-0.65, -1.3, -2, -3, -4].find((v) => clase(v) < 0); if (ini === undefined) return null; o = ini; while (o < 0.8 && clase(o) < 0) o += 0.05; if (o >= 0.8 || !libre(x + nx * o, z + nz * o)) return null; }
      return { nx, nz, o };
    });
    const N = q.length, sigue = (k: number, e: number) => { const a = cantos[(k + N) % N], b = cantos[(k + e + N) % N]; return !!a && !!b && Math.abs(a.o - b.o) < 0.2; };
    const filas = q.map(({ p: [x, z] }, k): V3[] | null => {
      const c = cantos[k]; if (!c) return null;
      // El canto se promedia con sus vecinos (sin dientes) y la franja nace y muere a ras en los extremos de cada tramo.
      let i = 0, j = 0; while (i < 5 && sigue(k - i, -1)) i++; while (j < 5 && sigue(k + j, 1)) j++;
      let o = 0; for (let e = -Math.min(i, 2); e <= Math.min(j, 2); e++) o += cantos[(k + e + N) % N]!.o; o /= Math.min(i, 2) + Math.min(j, 2) + 1;
      const { nx, nz } = c, w = Math.max(0.01, ancho(x, z) * Math.min(1, Math.min(i, j) / 5)), en = (a: number, h: number): V3 => [x + nx * a, suelo(x + nx * a, z + nz * a) + h, z + nz * a], fx = x + nx * (o + w), fz = z + nz * (o + w), cl = L.clase(fx, fz); if (cl < 0 || !libre(fx, fz)) return null;
      // El firme baja al prado con un arcén de tierra, más largo en cuesta (lamina.ts): la franja lo cubre entero.
      const cae = Math.min(0.8, Math.max(0, (en(o + 0.6, 0)[1] - en(o - 1.2, 0)[1]) / 1.8));
      return [en(Math.min(o - DENTRO - cae * 0.6, -0.55), (s.sobre ?? 0.047) - 0.02), en(o, L.alto(x + nx * (o + 0.05), z + nz * (o + 0.05)) + 0.022), en(o + w, L.alto(fx, fz, cl) + 0.006)];
    });
    // El contorno puede venir en los dos sentidos: la cara siempre mira al cielo.
    filas.forEach((a, k) => {
      const b = filas[(k + 1) % filas.length]; if (!a || !b || !sigue(k, 1)) return;
      const c = matiz(TONO[s.t as 'prado'], azar(k * 3 + r[0]), 0.06); m.con(MAT.hierba, () => { for (const e of [0, 1]) { const [A, B, C, D] = [a[e], b[e], b[e + 1], a[e + 1]], sube = (C[2] - A[2]) * (B[0] - A[0]) - (C[0] - A[0]) * (B[2] - A[2]) < 0; if (sube) m.quad(A, B, C, D, c, [0, 1, 0]); else m.quad(D, C, B, A, c, [0, 1, 0]); } });
      for (let e = 0; e < 2; e++) { const t = azar(k * 7 + e * 3 + r[1]); if (t > 0.45) continue; const u = 0.3 + 0.65 * azar(k * 5 + e), P = a[1], Q = a[2]; brizna(P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u, P[2] + (Q[2] - P[2]) * u, 0.05 + 0.16 * t, s.t === 'seco' ? '#83804f' : ['#5b6a3c', '#6d7a48', '#7b7c4c'][k % 3]); }
    });
  }
}
