import { CameraControls, Environment, Html, RoundedBox, Sky } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useAtomValue } from 'jotai';
import { useEffect, useRef } from 'react';
import { activeZoneAtom, playerPosAtom, walkingAtom } from './simsAtoms';
import { PlayerAvatar } from './PlayerAvatar';

export const ZONE_CAMERA: Record<string, { pos: [number, number, number]; target: [number, number, number] }> = {
  HOME: { pos: [0, 4, 8], target: [0, 0, 0] },
  CAREER: { pos: [18, 5, 8], target: [14, 0, 0] },
  HOBBY: { pos: [-10, 5, 8], target: [-14, 0, 0] },
  COMMUNITY: { pos: [0, 5, -8], target: [0, 0, -16] },
  KIOSK: { pos: [8, 3, 6], target: [8, 0, 2] }
};

function CameraRig() {
  const controls = useRef<any>(null);
  const zone = useAtomValue(activeZoneAtom);
  const grid = useAtomValue(playerPosAtom);
  const walking = useAtomValue(walkingAtom);
  useEffect(() => {
    const preset = ZONE_CAMERA[zone];
    if (!controls.current || !preset) return;
    controls.current.setPosition(...preset.pos, true);
    controls.current.setTarget(...preset.target, true);
  }, [zone]);
  useFrame(() => {
    // follow-cam only while the avatar is walking; otherwise preset transitions finish untouched
    if (!controls.current || !walking) return;
    const x = grid[0], z = grid[1];
    controls.current.setTarget(x, 0, z, true);
    // keep gentle follow offset only when far from station focus
    const dist = Math.hypot(controls.current.getPosition().x - x, controls.current.getPosition().z - z);
    if (dist > 14) controls.current.setPosition(x + 4, 5, z + 4, true);
  });
  return (
    <CameraControls ref={controls} mouseButtons={{ left: 0, middle: 0, right: 0, wheel: 0 }} touches={{ one: 0, two: 0, three: 0 }} />
  );
}

function Ground({ onWalkTo }: { onWalkTo?: (g: [number, number]) => void }) {
  return (
    <>
      <mesh
        rotation-x={-Math.PI / 2}
        receiveShadow
        onPointerDown={(e) => {
          if (!onWalkTo) return;
          onWalkTo([Math.round(e.point.x), Math.round(e.point.z)]);
        }}
      >
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#3f7d4e" />
      </mesh>
      {/* paths */}
      {[[-7, 0], [7, 0], [0, -8], [4, 1]].map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.01, pz]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[3, 14]} />
          <meshStandardMaterial color="#c9b18c" />
        </mesh>
      ))}
    </>
  );
}

function Station({ position, color, label, onClick }: { position: [number, number, number]; color: string; label: string; onClick?: () => void }) {
  return (
    <group position={position}>
      <RoundedBox args={[1.4, 1.1, 1.4]} radius={0.08} position={[0, 0.55, 0]} castShadow onClick={onClick}>
        <meshStandardMaterial color={color} />
      </RoundedBox>
      <Html center distanceFactor={12} position={[0, 1.6, 0]}>
        <button className="px-2 py-1 rounded bg-slate-900/80 text-white text-[11px] font-mono border border-white/20 whitespace-nowrap" onClick={onClick}>{label}</button>
      </Html>
    </group>
  );
}

export function WorldStations({ onZoneClick }: { onZoneClick: (z: any) => void }) {
  const careerColors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#06b6d4'];
  const hobbies = ['Painting', 'Guitar', 'Garden', 'Chess', 'Kitchen', 'Writing'];
  return (
    <>
      <Station position={[0, 0, 0]} color="#a78bfa" label="🏠 Home" onClick={() => onZoneClick('HOME')} />
      {Array.from({ length: 5 }).map((_, i) => (
        <Station key={`car-${i}`} position={[14, 0, -4 + i * 2]} color={careerColors[i]} label={`💼 Job ${i + 1}`} onClick={() => onZoneClick('CAREER')} />
      ))}
      {hobbies.map((h, i) => (
        <Station key={`hob-${i}`} position={[-14, 0, -5 + i * 2]} color="#84cc16" label={`🎨 ${h}`} onClick={() => onZoneClick('HOBBY')} />
      ))}
      <Station position={[0, 0, -16]} color="#f97316" label="🏛 Community" onClick={() => onZoneClick('COMMUNITY')} />
      <Station position={[8, 0, 2]} color="#22d3ee" label="📰 News Kiosk" onClick={() => onZoneClick('KIOSK')} />
    </>
  );
}

export function SimsExperience({ onZoneClick, onWalkTo }: { onZoneClick: (zone: 'HOME' | 'CAREER' | 'HOBBY' | 'COMMUNITY' | 'KIOSK') => void; onWalkTo?: (g: [number, number]) => void }) {
  return (
    <Canvas shadows camera={{ position: [0, 4, 8], fov: 50 }} className="w-full h-full">
      <Sky sunPosition={[100, 20, 100]} />
      <Environment preset="city" />
      <ambientLight intensity={0.5} />
      {/* ortho shadow frustum covers the full 44x44 world */}
      <directionalLight
        position={[10, 12, 6]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />
      <Ground onWalkTo={onWalkTo} />
      <WorldStations onZoneClick={onZoneClick} />
      <PlayerAvatar />
      <CameraRig />
    </Canvas>
  );
}
