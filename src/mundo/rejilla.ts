/** Telas metálicas: al cocinar se apuntan sus paños (extremos, base y alto) y la web los dibuja todos juntos, en una sola malla con una textura transparente. */
export type Pano = [ax: number, ya: number, az: number, bx: number, yb: number, bz: number, alto: number, color: string];
const PANOS = new Map<string, Pano[]>();
/** Vacía los de un origen: la cocina puede levantar las tapias más de una vez. */
export const limpiaPanos = (de: string) => { PANOS.set(de, []); };
export const pano = (de: string, p: Pano) => { (PANOS.get(de) ?? PANOS.set(de, []).get(de)!).push(p); };
export const panos = () => [...PANOS.values()].flat().map((p) => p.map((v) => (typeof v === 'number' ? +v.toFixed(3) : v)) as Pano);
