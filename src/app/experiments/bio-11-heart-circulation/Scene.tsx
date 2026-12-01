'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface HeartProps {
  p1?: number; // Nhịp tim (nhịp/phút) 50..160
  p2?: number; // Thể tích tâm thu (mL) 50..110
  paused?: boolean;
}

function Sim({ p1 = 75, p2 = 70, paused = false }: HeartProps) {
  const heartRef = useRef<THREE.Group>(null);
  const redRefs = useRef<(THREE.Mesh | null)[]>([]);
  const blueRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [phaseLabel, setPhaseLabel] = useState('Co tâm thất (Đẩy máu ra động mạch)');

  const cardiacOutput = ((p1 * p2) / 1000).toFixed(2);

  useFrame(({ clock }) => {
    if (paused) return;
    const freq = p1 / 60; // beats per second
    const t = clock.getElapsedTime();
    const cyc = (t * freq) % 1;

    // 3-phase cardiac cycle: 0..0.15 atrial systole, 0.15..0.5 ventricular systole, 0.5..1.0 diastole
    if (cyc < 0.15) setPhaseLabel('Pha 1: Co tâm nhĩ (0,1s)');
    else if (cyc < 0.5) setPhaseLabel('Pha 2: Co tâm thất (0,3s)');
    else setPhaseLabel('Pha 3: Giãn chung (0,4s)');

    if (heartRef.current) {
      const pulse = cyc >= 0.15 && cyc < 0.5 ? Math.sin(((cyc - 0.15) / 0.35) * Math.PI) * 0.16 : 0;
      const s = 1 - pulse * 0.5 + (cyc >= 0.5 ? 0.04 : 0);
      heartRef.current.scale.set(s, s * (1 + pulse * 0.3), s);
    }

    // Animated blood cells in left (oxygenated red) and right (deoxygenated blue) loops
    for (let i = 0; i < 6; i++) {
      const u = (t * freq * 0.7 + i / 6) % 1;
      const ang = u * Math.PI * 2;
      const rMesh = redRefs.current[i];
      if (rMesh) {
        rMesh.position.set(0.75 + Math.cos(ang) * 0.85, Math.sin(ang) * 1.1, 0.35);
      }
      const bMesh = blueRefs.current[i];
      if (bMesh) {
        bMesh.position.set(-0.75 - Math.cos(ang) * 0.85, Math.sin(ang) * 1.1, 0.35);
      }
    }
  });

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.1, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-rose-400/50 text-xs text-white whitespace-nowrap shadow-lg flex items-center gap-3'>
          <span className='font-bold text-rose-300'>{phaseLabel}</span>
          <span>
            Nhịp tim: <b className='text-amber-300'>{p1}</b> l/p
          </span>
          <span>
            Q = <b className='text-emerald-300'>{cardiacOutput} L/phút</b>
          </span>
        </div>
      </Html>

      {/* Cutaway 4-Chamber Heart */}
      <group ref={heartRef}>
        {/* Right Atrium & Right Ventricle (Deoxygenated Blue - viewer's left) */}
        <mesh position={[-0.52, 0.55, 0]}>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshPhysicalMaterial color='#2563eb' transparent opacity={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[-0.45, -0.35, 0]} scale={[0.9, 1.25, 0.85]}>
          <sphereGeometry args={[0.68, 24, 24]} />
          <meshPhysicalMaterial color='#1d4ed8' transparent opacity={0.58} roughness={0.3} />
        </mesh>

        {/* Left Atrium & Left Ventricle (Oxygenated Red - viewer's right) */}
        <mesh position={[0.52, 0.55, 0]}>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshPhysicalMaterial color='#ef4444' transparent opacity={0.58} roughness={0.3} />
        </mesh>
        <mesh position={[0.45, -0.38, 0]} scale={[0.95, 1.32, 0.9]}>
          <sphereGeometry args={[0.72, 24, 24]} />
          <meshPhysicalMaterial color='#dc2626' transparent opacity={0.62} roughness={0.3} />
        </mesh>

        {/* Interventricular Septum */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.16, 1.55, 0.7]} />
          <meshStandardMaterial color='#9f1239' />
        </mesh>

        {/* Aorta & Pulmonary Artery */}
        <mesh position={[0.25, 1.15, 0]} rotation={[0, 0, -0.25]}>
          <cylinderGeometry args={[0.2, 0.24, 0.9, 18]} />
          <meshStandardMaterial color='#ef4444' />
        </mesh>
        <mesh position={[-0.25, 1.15, 0]} rotation={[0, 0, 0.25]}>
          <cylinderGeometry args={[0.18, 0.22, 0.9, 18]} />
          <meshStandardMaterial color='#3b82f6' />
        </mesh>

        {/* Heart Valve Rings */}
        <mesh position={[-0.48, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.045, 10, 20]} />
          <meshStandardMaterial color='#fde047' />
        </mesh>
        <mesh position={[0.48, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.045, 10, 20]} />
          <meshStandardMaterial color='#fde047' />
        </mesh>
      </group>

      {/* Flowing Blood Cells */}
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              redRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color='#fb7185' emissive='#e11d48' emissiveIntensity={0.65} />
          </mesh>
          <mesh
            ref={(el) => {
              blueRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color='#60a5fa' emissive='#2563eb' emissiveIntensity={0.65} />
          </mesh>
        </group>
      ))}

      <Html position={[-1.75, 0.65, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-blue-950/90 border border-blue-400/50 text-blue-200 whitespace-nowrap'>
          Nửa tim phải (Máu giàu CO₂ → Phổi)
        </span>
      </Html>
      <Html position={[1.75, 0.65, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 border border-rose-400/50 text-rose-200 whitespace-nowrap'>
          Nửa tim trái (Máu giàu O₂ → Cơ thể)
        </span>
      </Html>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: HeartProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.6, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
