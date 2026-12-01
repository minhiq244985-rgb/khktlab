'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html, Line } from '@react-three/drei';
import * as THREE from 'three';

interface OperonProps {
  p1?: number; // 0: Không có Lactose, 1: Có Lactose
  p2?: number; // Tốc độ mô phỏng (0.5..3)
  paused?: boolean;
}

function Sim({ p1 = 1, p2 = 1.5, paused = false }: OperonProps) {
  const rnaPolRef = useRef<THREE.Group>(null);
  const mrnaRef = useRef<THREE.Mesh>(null);
  const hasLactose = p1 >= 1;

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime() * p2;
    if (rnaPolRef.current) {
      if (hasLactose) {
        const u = (t * 0.25) % 1;
        rnaPolRef.current.position.x = THREE.MathUtils.lerp(-1.85, 2.2, u);
        if (mrnaRef.current) {
          mrnaRef.current.scale.x = Math.max(0.05, u * 3.1);
          mrnaRef.current.position.x = -0.95 + (u * 3.1) / 2;
        }
      } else {
        rnaPolRef.current.position.x = -1.85 + Math.sin(t * 4) * 0.06;
      }
    }
  });

  const segments = [
    { name: 'P (Khởi động)', x: -1.85, w: 0.72, color: '#38bdf8' },
    { name: 'O (Vận hành)', x: -1.02, w: 0.72, color: '#f59e0b' },
    { name: 'lacZ', x: -0.08, w: 0.95, color: '#10b981' },
    { name: 'lacY', x: 0.98, w: 0.95, color: '#34d399' },
    { name: 'lacA', x: 2.04, w: 0.95, color: '#6ee7b7' },
  ];

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {hasLactose
            ? 'CÓ Lactose: Allolactose bất hoạt Protein ức chế → RNA Polymerase phiên mã Z, Y, A'
            : 'KHÔNG Lactose: Protein ức chế bám chặt vùng O → Chặn đứng RNA Polymerase'}
        </div>
      </Html>

      {/* DNA Operon Lac Strand */}
      <group position={[0, -0.2, 0]}>
        <Line points={[[-2.6, 0, 0], [2.8, 0, 0]]} color='#94a3b8' lineWidth={4} />
        {segments.map((seg) => (
          <group key={seg.name} position={[seg.x, 0, 0]}>
            <mesh>
              <boxGeometry args={[seg.w, 0.36, 0.36]} />
              <meshStandardMaterial color={seg.color} roughness={0.3} />
            </mesh>
            <Html position={[0, -0.45, 0]} center>
              <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-950/85 text-white whitespace-nowrap'>
                {seg.name}
              </span>
            </Html>
          </group>
        ))}

        {/* Repressor Protein (Active on O when no lactose; Detached + Allolactose when lactose present) */}
        <group position={hasLactose ? [-1.02, 1.35, 0.4] : [-1.02, 0.42, 0]}>
          <mesh>
            <dodecahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color='#f43f5e' roughness={0.3} />
          </mesh>
          {hasLactose && (
            <mesh position={[0.32, 0.1, 0.15]}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshStandardMaterial color='#facc15' emissive='#eab308' emissiveIntensity={0.6} />
            </mesh>
          )}
          <Html position={[0, 0.52, 0]} center>
            <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 border border-rose-400/50 text-rose-200 whitespace-nowrap'>
              {hasLactose ? 'Protein ức chế + Allolactose (Bất hoạt)' : 'Protein ức chế (Bám vùng O)'}
            </span>
          </Html>
        </group>

        {/* RNA Polymerase */}
        <group ref={rnaPolRef} position={[-1.85, 0.46, 0]}>
          <mesh scale={[1.15, 0.9, 0.9]}>
            <sphereGeometry args={[0.42, 24, 24]} />
            <meshPhysicalMaterial color='#a855f7' transparent opacity={0.85} roughness={0.2} />
          </mesh>
          <Html position={[0, 0.56, 0]} center>
            <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-950/90 border border-purple-400/50 text-purple-200 whitespace-nowrap'>
              RNA Polymerase
            </span>
          </Html>
        </group>

        {/* Growing mRNA strand when Lactose is present */}
        {hasLactose && (
          <group position={[0, -0.95, 0]}>
            <mesh ref={mrnaRef}>
              <boxGeometry args={[1, 0.12, 0.12]} />
              <meshStandardMaterial color='#22c55e' emissive='#16a34a' emissiveIntensity={0.5} />
            </mesh>
            <Html position={[0.5, -0.32, 0]} center>
              <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 text-emerald-300 whitespace-nowrap'>
                mRNA → Tổng hợp Enzyme phân giải Lactose (β-gal, Permease)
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

export default function Scene(props: OperonProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.9, 6.0], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
