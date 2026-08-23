import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useAtom } from 'jotai';
import { useRef } from 'react';
import * as THREE from 'three';
import { playerPosAtom, walkingAtom } from './simsAtoms';

const SPEED = 3.2;

export function PlayerAvatar() {
  const [target] = useAtom(playerPosAtom);
  const [, setWalking] = useAtom(walkingAtom);
  const group = useRef<THREE.Group>(null);
  const pos = useRef(new THREE.Vector3(target[0], 0, target[1]));
  const clock = useRef(0);
  const walkingRef = useRef(false);

  useFrame((_, delta) => {
    if (!group.current) return;
    clock.current += delta;
    const t = new THREE.Vector3(target[0], 0, target[1]);
    const dist = pos.current.distanceTo(t);
    if (dist > 0.05) {
      if (!walkingRef.current) { walkingRef.current = true; setWalking(true); }
      const step = Math.min(SPEED * delta, dist);
      pos.current.lerp(t, step / dist);
      group.current.position.set(pos.current.x, Math.abs(Math.sin(clock.current * 10)) * 0.06, pos.current.z);
      const dir = Math.atan2(t.x - pos.current.x, t.z - pos.current.z);
      group.current.rotation.y = dir;
    } else {
      if (walkingRef.current) { walkingRef.current = false; setWalking(false); }
      group.current.position.set(pos.current.x, Math.sin(clock.current * 2) * 0.01, pos.current.z);
    }
  });

  return (
    <group ref={group} position={[target[0], 0, target[1]]}>
      {/* body */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.55, 4, 12]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#fcd9b8" />
      </mesh>
      <Html center distanceFactor={10} position={[0, 1.6, 0]}>
        <div className="px-2 py-0.5 rounded bg-slate-900/70 text-white text-[10px] font-mono">You</div>
      </Html>
    </group>
  );
}
