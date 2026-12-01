'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html, Line } from '@react-three/drei';
import * as THREE from 'three';

interface NitrogenProps {
  p1?: number; // 1: NH3, 2: NH3 + H+, 3: NH4+
  p2?: number; // rotation speed
  paused?: boolean;
}

function Bond({
  start,
  end,
  color = '#cbd5e1',
}: {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
}) {
  const s = new THREE.Vector3(...start);
  const e = new THREE.Vector3(...end);
  const dir = new THREE.Vector3().subVectors(e, s);
  const len = dir.length();
  const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.06, 0.06, len, 16]} />
      <meshStandardMaterial color={color} roughness={0.3} />
    </mesh>
  );
}

function Sim({ p1 = 1, p2 = 1, paused = false }: NitrogenProps) {
  const grp = useRef<THREE.Group>(null);
  const hPlusRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, d) => {
    if (paused) return;
    if (grp.current) {
      grp.current.rotation.y += d * 0.45 * p2;
    }
    if (hPlusRef.current && p1 === 2) {
      const t = clock.getElapsedTime();
      hPlusRef.current.position.y = 1.85 + Math.sin(t * 2.5) * 0.25;
    }
  });

  // Base 3 H atoms flatten slightly as NH3 becomes tetrahedral NH4+
  const baseY = p1 === 3 ? -0.45 : -0.52;
  const baseR = p1 === 3 ? 1.27 : 1.2;
  const hPositions: [number, number, number][] = [
    [baseR, baseY, 0],
    [-baseR * 0.5, baseY, baseR * 0.866],
    [-baseR * 0.5, baseY, -baseR * 0.866],
  ];

  const stateTitle =
    p1 === 1
      ? 'Phân tử NH₃: Chóp tam giác (góc 107°) • N còn 1 cặp e⁻ tự do'
      : p1 === 2
      ? 'Hình thành liên kết cho – nhận: Cặp e⁻ của N tấn công proton H⁺'
      : 'Ion Ammonium NH₄⁺: Tứ diện đều (góc 109,5°) • 4 liên kết N–H tương đương';

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -1.9, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {stateTitle}
        </div>
      </Html>

      <group ref={grp}>
        {/* Central Nitrogen */}
        <mesh>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshStandardMaterial color='#2563eb' roughness={0.25} />
        </mesh>
        <Html position={[0, 0, 0.48]} center>
          <span className='text-xs font-black text-white pointer-events-none'>N</span>
        </Html>

        {/* 3 base Hydrogens */}
        {hPositions.map((pos, idx) => (
          <group key={idx}>
            <Bond start={[0, 0, 0]} end={pos} />
            <mesh position={pos}>
              <sphereGeometry args={[0.25, 24, 24]} />
              <meshStandardMaterial color='#f8fafc' roughness={0.25} />
            </mesh>
            <Html position={[pos[0], pos[1] - 0.36, pos[2]]} center>
              <span className='text-[10px] font-bold text-slate-200 bg-slate-950/80 px-1 rounded pointer-events-none'>
                H
              </span>
            </Html>
          </group>
        ))}

        {/* Lone pair on N in state 1 & 2 */}
        {p1 !== 3 && (
          <group position={[0, 0.72, 0]}>
            <mesh scale={[0.55, 0.95, 0.55]}>
              <sphereGeometry args={[0.45, 24, 24]} />
              <meshPhysicalMaterial
                color='#facc15'
                transparent
                opacity={0.35}
                roughness={0.15}
              />
            </mesh>
            <mesh position={[-0.1, 0.08, 0]}>
              <sphereGeometry args={[0.07, 14, 14]} />
              <meshStandardMaterial color='#fde047' emissive='#eab308' emissiveIntensity={0.9} />
            </mesh>
            <mesh position={[0.1, 0.08, 0]}>
              <sphereGeometry args={[0.07, 14, 14]} />
              <meshStandardMaterial color='#fde047' emissive='#eab308' emissiveIntensity={0.9} />
            </mesh>
            <Html position={[0.75, 0.15, 0]} center>
              <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-300 whitespace-nowrap'>
                Cặp e⁻ tự do (chưa liên kết)
              </span>
            </Html>
          </group>
        )}

        {/* Approaching H+ in state 2 */}
        {p1 === 2 && (
          <group ref={hPlusRef} position={[0, 1.85, 0]}>
            <mesh>
              <sphereGeometry args={[0.24, 24, 24]} />
              <meshStandardMaterial color='#fb7185' emissive='#e11d48' emissiveIntensity={0.5} />
            </mesh>
            <Line
              points={[
                [0, -0.75, 0],
                [0, -0.25, 0],
              ]}
              color='#facc15'
              lineWidth={2}
              dashed
              dashSize={0.1}
              gapSize={0.07}
            />
            <Html position={[0.45, 0, 0]} center>
              <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-950/90 border border-rose-400/50 text-rose-200 whitespace-nowrap'>
                Proton H⁺ (AO trống)
              </span>
            </Html>
          </group>
        )}

        {/* 4th H bonded via coordinate covalent bond in state 3 */}
        {p1 === 3 && (
          <group>
            <Bond start={[0, 0, 0]} end={[0, 1.35, 0]} color='#facc15' />
            <mesh position={[0, 1.35, 0]}>
              <sphereGeometry args={[0.25, 24, 24]} />
              <meshStandardMaterial color='#f8fafc' roughness={0.25} />
            </mesh>
            <Html position={[0.85, 0.72, 0]} center>
              <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-300 whitespace-nowrap'>
                Liên kết cho – nhận (N → H⁺)
              </span>
            </Html>
            <Html position={[0, 1.75, 0]} center>
              <span className='text-[10px] font-bold text-white bg-slate-950/80 px-1.5 py-0.5 rounded'>
                H (+)
              </span>
            </Html>
          </group>
        )}
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: NitrogenProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.9, 5.4], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
