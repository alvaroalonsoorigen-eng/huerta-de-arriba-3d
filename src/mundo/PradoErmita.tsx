import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CESPED_ERMITA } from './prado26';
import { deHuerta, Matas, type Suelo } from './verde/Matas';

/** Césped del prado de la ermita. Se siembra al acercarse, a menos de 130 m: así no pesa en la descarga ni en la entrada. */
export function PradoErmita({ suelo }: { suelo: Suelo }) {
  const [cerca, pon] = useState(false), t = useRef(0);
  useFrame(({ camera }, dt) => { if (cerca || (t.current += dt) < 0.5) return; t.current = 0; if (Math.hypot(camera.position.x + 112, camera.position.z + 296) < 130) pon(true); });
  return cerca ? <Siembra suelo={suelo} /> : null;
}
function Siembra({ suelo }: { suelo: Suelo }) {
  const lista = useMemo(() => { const p = CESPED_ERMITA(), v = new Float32Array(p.length * 4); p.forEach(([x, z, k], i) => v.set([x, suelo(x, z), z, k], i * 4)); return v; }, [suelo]);
  return <Matas lista={lista} traduce={deHuerta} suelo={suelo} />;
}
