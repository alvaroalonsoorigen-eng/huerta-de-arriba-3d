import type { Lugar } from './entrada';

type Acera = { ancho: number; alto: number; color: string; mat: 'hormigon' | 'adoquin' | 'baldosa'; firme: number };
type Firme = { color: string; mat: 'asfalto' | 'hormigon' | 'adoquin' | 'tierra'; sobre: number };
/** Todo lo que cambia de un pueblo a otro. El resto del motor es común. */
export const PUEBLO: {
  nombre: string; clave: string; sub: string; escudo: string; creditoEscudo: string; saltos: string;
  inicio: { x: number; z: number; yaw: number; pitch: number } | null; lugares: Lugar[];
  /** Calles o puntos que se cargan en 2K al acercarse. */
  fino: { calles: RegExp; puntos: [number, number][] };
  firmes: [RegExp, Firme][]; aceras: [RegExp, Acera][];
  /** Página «Qué ver en…» del propio paseo. */
  guia?: string;
} = {
  guia: './que-ver-en-huerta-de-arriba/',
  nombre: 'Huerta de Arriba', clave: 'huerta-de-arriba', sub: 'Sierra de la Demanda, Burgos', escudo: 'Escudo de Huerta de Arriba',
  creditoEscudo: 'Escudo: Asqueladd, Wikimedia Commons (CC BY-SA 3.0).',
  saltos: 'la plaza San Vitores, la iglesia, el Ayuntamiento y otras calles',
  inicio: { x: -13, z: -5, yaw: -28, pitch: 12 },
  lugares: [
    { nombre: 'Ayuntamiento', que: 'Calle Real', x: -2.4, z: -13.6, yaw: -15, pitch: 14 },
    { nombre: 'Iglesia de San Martín Obispo', que: 'Plaza San Vitores', x: -20.5, z: 22, yaw: 22, pitch: 10 },
    { nombre: 'Campo de fútbol', que: 'Césped natural', x: -309, z: 156, yaw: -125, pitch: 2 },
    { nombre: 'Casa de la calle Sebastianas', que: 'La casa blanca de la buhardilla', x: -32, z: 72.6, yaw: 11, pitch: 14 },
    { nombre: 'Puente Jarrín', que: 'Cruce y río Tejero', x: -44.6, z: 88.6, yaw: -145, pitch: -6 },
    { nombre: 'Ermita de Santa María', que: 'Portada románica', x: -109.5, z: -286, yaw: 16, pitch: 4 },
    { nombre: 'Plaza La Fuente', que: 'La fuente de tres caños', x: -51.6, z: -95.4, yaw: -56, pitch: -1 },
    { nombre: 'Cementerio', que: 'Final del camino', x: -131.5, z: 262, yaw: 125, pitch: 2 },
    { nombre: 'Calle Real', que: 'Hacia la parte baja', x: 17, z: -12, yaw: -148, pitch: 5 },
    { nombre: 'Calle Mayor', que: 'Casas de piedra', x: 9, z: 41.5, yaw: -145, pitch: 5 },
    { nombre: 'Ermita San Vitores', que: 'Junto a la carretera', x: -207, z: -163, yaw: -144, pitch: 6 },
  ],
  fino: { calles: /^Calle Real$/, puntos: [[-25, 12], [-2, -20], [-40, 85], [-34, 58], [-38, -30], [-110, -300], [-104, -262], [-100, -218], [-46, -100], [-300, 165], [-240, 160], [-140, 268]] },
  firmes: [
    [/^Calle Real$/, { color: '#6b6966', mat: 'asfalto', sobre: 0.15 }],
    [/^Calle Mayor$/, { color: '#737270', mat: 'asfalto', sobre: 0.14 }],
    [/Sebastianas|Calle Carretera|Canales|Jarrín/, { color: '#7a797b', mat: 'asfalto', sobre: 0.15 }],
    [/Plaza San Vitores/, { color: '#a58a7d', mat: 'hormigon', sobre: 0.13 }],
  ],
  aceras: [],
};
