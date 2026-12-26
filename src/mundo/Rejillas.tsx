/** Dibuja todas las telas metálicas del pueblo con una sola llamada: rombos de alambre en una textura pequeña con transparencia; de lejos quedan en un velo. */
import { useMemo } from 'react';
import { BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, MeshLambertMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import type { Pano } from './rejilla';

const ROMBO = 0.06; // metros

function trama() {
  const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(255,255,255,0.004)'; g.fillRect(0, 0, N, N); g.strokeStyle = '#fff'; g.lineWidth = 3.4;
  for (const k of [-N, 0, N]) { g.beginPath(); g.moveTo(k - 8, -8); g.lineTo(k + N + 8, N + 8); g.stroke(); g.beginPath(); g.moveTo(k + N + 8, -8); g.lineTo(k - 8, N + 8); g.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

export function Rejillas({ lista }: { lista?: Pano[] }) {
  const q = useMemo(() => {
    if (!lista?.length) return null;
    const p: number[] = [], n: number[] = [], u: number[] = [], c: number[] = [], i: number[] = [], col = new Color();
    for (const [ax, ya, az, bx, yb, bz, h, tono] of lista) {
      const L = Math.hypot(bx - ax, bz - az), v = p.length / 3; col.set(tono).multiplyScalar(0.8);
      p.push(ax, ya, az, bx, yb, bz, bx, yb + h, bz, ax, ya + h, az); u.push(0, 0, L / ROMBO, 0, L / ROMBO, h / ROMBO, 0, h / ROMBO);
      for (let k = 0; k < 4; k++) { n.push(0, 1, 0); c.push(col.r, col.g, col.b); }
      i.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setIndex(i);
    return { g, m: new MeshLambertMaterial({ map: trama(), vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide }) };
  }, [lista]);
  return q && <mesh name="rejillas" geometry={q.g} material={q.m} />;
}
