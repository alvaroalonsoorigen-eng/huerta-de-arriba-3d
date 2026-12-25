/** Repaso del 26 de diciembre: lo visto en la foto del Catastro (2015) y en la foto aérea del IGN que no son casas ni cierres.
 *  Obra parada de 3330507, material apilado de 3230203, cipreses de La Calleja 13, losa de 3330901. Medidas estimadas sobre las fotos. */
import { azar, dentro } from '../datos';
import type { Segmento } from './edificios';
import { MAT, matiz, type Malla } from './malla';
import { arbusto, losa, prisma, type Suelo } from './piezas';

export function mallaRepaso(m: Malla, segs: Segmento[], suelo: Suelo) {
  const choca = (x: number, z: number, r: number) => segs.push([x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]);
  // Obra parada: pilares de hormigón con las esperas al aire. El de la esquina, más grueso, sale del muro.
  for (const [x, z, g, h] of [[56.45, -143.75, 0.4, 2.7], [54.75, -146.1, 0.24, 2.3], [53.1, -148.4, 0.24, 2.3], [58.05, -148.6, 0.24, 2.5], [57.95, -151.8, 0.24, 2.5]]) {
    const y = suelo(x, z), u: [number, number] = x < 57 ? [0.59, 0.81] : [1, 0];
    m.con(MAT.hormigon, () => prisma(m, x, z, u[0], u[1], g, g, y - 0.4, y + h, '#a29f97')); choca(x, z, g / 2);
    m.con(MAT.metal, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) prisma(m, x + a * g * 0.32, z + b * g * 0.32, 1, 0, 0.014, 0.014, y + h, y + h + 0.45 + 0.25 * azar(x + a * 3 + b), '#6b4a3a'); });
  }
  // Suelo de tierra de la obra, por encima del hormigón de la calle que hoy lo tapa.
  { const p = [56.5, -143.9, 52.8, -148.9, 58, -153, 58.3, -144.8], h = 0.4; m.con(MAT.tierra, () => { for (let x = 52.6; x < 60; x += h) for (let z = -154.4; z < -143.6; z += h) if (dentro(x + h / 2, z + h / 2, p)) { const y = (a: number, b: number) => suelo(a, b) + 0.19; m.quad([x, y(x, z), z], [x + h, y(x + h, z), z], [x + h, y(x + h, z + h), z + h], [x, y(x, z + h), z + h], matiz('#84745f', azar(x * 9 + z), 0.03), [0, 1, 0]); } }); }
  // Teja y piedra apiladas en 3230203, en montones bajos como los de la foto aérea.
  for (const [x, z, a, b, h, c] of [[-119.2, -144.2, 1.7, 2.6, 0.7, 0], [-117.6, -144.6, 1.5, 1.6, 0.9, 1], [-116.1, -142.6, 1.3, 2.2, 0.8, 0], [-119.4, -141.4, 1.2, 1.8, 0.5, 1]]) {
    const nx = Math.round(a / 0.42), nz = Math.round(b / 0.3), y = suelo(x, z);
    m.con(c ? MAT.piedra : MAT.barro, () => {
      for (let k = 0; k * 0.22 < h; k++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const r = azar(i * 7.3 + j * 3.1 + k * 11 + x), e = k * 0.12, px = x - a / 2 + e + ((i + 0.5) * (a - 2 * e)) / nx, pz = z - b / 2 + e + ((j + 0.5) * (b - 2 * e)) / nz, t = (r - 0.5) * 0.3;
        if (k && r < 0.22) continue;
        prisma(m, px, pz, Math.cos(t), Math.sin(t), 0.4, 0.27, (k ? y + k * 0.22 - 0.03 : Math.min(y, suelo(px, pz)) - 0.12), y + (k + 1) * 0.22 - 0.02 * r, matiz(c ? '#a58a68' : '#a5694a', r, 0.2));
      }
    }); choca(x, z, Math.min(a, b) / 2);
  }
  // Losa clara de 3330901.
  m.con(MAT.hormigon, () => losa(m, suelo, 2.9, -109.15, 0.976, -0.216, 4.6, 0.9, 0.07, () => '#b9b4a8', 0.8));
  // Cipreses recortados de La Calleja 13: uno de dos bolas y otro alto y cerrado.
  const HOJA = ['#22301f', '#2f4229', '#394d2f', '#2a3a25'];
  m.con(MAT.hoja, () => {
    for (const [x, z, bolas] of [[-109.7, -145.05, [[0.5, 0.52], [1.25, 0.56], [2.25, 0.5], [2.75, 0.4]]], [-111.4, -145.05, [[0.5, 0.52], [1.2, 0.56], [1.95, 0.54], [2.7, 0.48], [3.35, 0.34]]]] as [number, number, number[][]][]) {
      const y = suelo(x, z); for (const [h, r] of bolas) arbusto(m, x, y + h, z, r, HOJA, 0.55); choca(x, z, 0.35);
    }
  });
}
