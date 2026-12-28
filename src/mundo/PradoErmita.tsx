import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CESPED_ERMITA } from './prado26';
import { CESPED_58 } from './cesped58';
import { deHuerta, Matas, type Suelo } from './verde/Matas';

/** Césped del prado de la ermita. Se siembra al acercarse, a menos de 130 m: así no pesa en la descarga ni en la entrada. */
const PRADOS = [{ x: -112, z: -296, r: 130, matas: CESPED_ERMITA }, { x: -61, z: 48, r: 75, matas: CESPED_58 }];
export function PradoErmita({ suelo }: { suelo: Suelo }) { return <>{PRADOS.map((p, k) => <Prado key={k} {...p} suelo={suelo} />)}</>; }
function Prado({ x, z, r, matas, suelo }: (typeof PRADOS)[number] & { suelo: Suelo }) {
  const [cerca, pon] = useState(false), t = useRef(0);
  useFrame(({ camera }, dt) => { if (cerca || (t.current += dt) < 0.5) return; t.current = 0; if (Math.hypot(camera.position.x - x, camera.position.z - z) < r) pon(true); });
  return cerca ? <Siembra matas={matas} suelo={suelo} /> : null;
}
function Siembra({ matas, suelo }: { matas: () => number[][]; suelo: Suelo }) {
  const lista = useMemo(() => { const p = matas(), v = new Float32Array(p.length * 4); p.forEach(([x, z, k], i) => v.set([x, suelo(x, z), z, k], i * 4)); return v; }, [matas, suelo]);
  return <Matas lista={lista} traduce={deHuerta} suelo={suelo} />;
}
