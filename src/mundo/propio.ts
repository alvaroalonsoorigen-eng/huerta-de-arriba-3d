/** Lo hecho a mano fuera de los edificios. El suelo de la plaza San Vitores está en mon/plaza.ts. */
import type { Datos } from '../datos';
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';
import { mallaCobertizos, mallaTerraza } from './terrazas';
import { mallaPorches } from './terrazas2';
import { mallaRepaso } from './repaso26';
import { mallaMuro41 } from './muro41';
import { huerto35 } from './diez';
import { calleja2 } from './calleja2';
import { plaza } from './mon/plaza';
import { plazaExtra } from './plazacasas';

export function mallaPropia(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  detalles(suelo, m, segs, d); mallaTerraza(m, segs); mallaCobertizos(m, segs, suelo);
  mallaPorches(m, segs, suelo); mallaRepaso(m, segs, suelo); mallaMuro41(m, segs, suelo);
  huerto35(m, suelo); plaza(d, m, segs); plazaExtra(d, m, segs); calleja2(m, segs, suelo);
}
