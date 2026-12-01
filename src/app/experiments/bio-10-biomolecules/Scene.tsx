'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html, Line } from '@react-three/drei';
import * as THREE from 'three';

interface BiomolProps {
  p1?: number; // 1..4 Bậc cấu trúc (1: Chuỗi xoắn DNA & Bậc 1, 2: Bậc 2 alpha-helix, 3: Bậc 3, 4: Bậc 4 Hemoglobin)
  p2?: number; // Tốc độ xoay
  paused?: boolean;
}

function DNAAndPrimary() {
  return (
    <group>
      {/* Left: DNA Double Helix A-T, G-C */}
      <group position={[-1.4, 0, 0]}>
        {Array.from({ length: 14 }).map((_, i) => {
          const y = (i - 6.5) * 0.25;
          const ang = i * 0.55;
          const x1 = Math.cos(ang) * 0.62;
          const z1 = Math.sin(ang) * 0.62;
          const isAT = i % 2 === 0;
          return (
            <group key={i} position={[0, y, 0]}>
              <mesh position={[x1, 0, z1]}>
                <sphereGeometry args={[0.11, 14, 14]} />
                <meshStandardMaterial color='#38bdf8' />
              </mesh>
              <mesh position={[-x1, 0, -z1]}>
                <sphereGeometry args={[0.11, 14, 14]} />
                <meshStandardMaterial color='#38bdf8' />
              </mesh>
              <Line points={[[-x1, 0, -z1], [0, 0, 0]]} color={isAT ? '#f43f5e' : '#10b981'} lineWidth={4} />
              <Line points={[[0, 0, 0], [x1, 0, z1]]} color={isAT ? '#facc15' : '#a855f7'} lineWidth={4} />
            </group>
          );
        })}
        <Html position={[0, -2.0, 0]} center>
          <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950/90 border border-sky-400/50 text-sky-300 whitespace-nowrap'>
            Chuỗi xoắn kép DNA (A=T, G≡C)
          </span>
        </Html>
      </group>

      {/* Right: Protein Primary Structure (Polypeptide chain) */}
      <group position={[1.4, 0, 0]}>
        {Array.from({ length: 9 }).map((_, i) => {
          const y = (i - 4) * 0.36;
          const x = Math.sin(i * 0.9) * 0.28;
          const colors = ['#f472b6', '#34d399', '#fbbf24', '#38bdf8', '#a855f7'];
          return (
            <group key={i}>
              <mesh position={[x, y, 0]}>
                <sphereGeometry args={[0.16, 18, 18]} />
                <meshStandardMaterial color={colors[i % colors.length]} />
              </mesh>
              {i < 8 && (
                <Line
                  points={[
                    [x, y, 0],
                    [Math.sin((i + 1) * 0.9) * 0.28, (i + 1 - 4) * 0.36, 0],
                  ]}
                  color='#cbd5e1'
                  lineWidth={3}
                />
              )}
            </group>
          );
        })}
        <Html position={[0, -2.0, 0]} center>
          <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 text-emerald-300 whitespace-nowrap'>
            Protein bậc 1 (Liên kết peptide)
          </span>
        </Html>
      </group>
    </group>
  );
}

function SecondaryAlphaHelix() {
  return (
    <group>
      {Array.from({ length: 22 }).map((_, i) => {
        const y = (i - 10.5) * 0.16;
        const ang = i * 0.85;
        const x = Math.cos(ang) * 0.72;
        const z = Math.sin(ang) * 0.72;
        return (
          <group key={i}>
            <mesh position={[x, y, z]}>
              <sphereGeometry args={[0.14, 16, 16]} />
              <meshStandardMaterial color={i % 3 === 0 ? '#f472b6' : '#38bdf8'} />
            </mesh>
            {i >= 4 && (
              <Line
                points={[
                  [x, y, z],
                  [Math.cos((i - 4) * 0.85) * 0.72, (i - 4 - 10.5) * 0.16, Math.sin((i - 4) * 0.85) * 0.72],
                ]}
                color='#facc15'
                lineWidth={1.5}
                dashed
                dashSize={0.07}
                gapSize={0.05}
              />
            )}
          </group>
        );
      })}
      <Html position={[1.45, 0.2, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-300 whitespace-nowrap'>
          Liên kết Hydrogen giữ xoắn α
        </span>
      </Html>
    </group>
  );
}

function TertiaryGlobular() {
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 4;
    pts.push([Math.sin(t * 1.5) * 1.15, Math.cos(t) * 1.0, Math.sin(t * 2.2) * 0.9]);
  }
  return (
    <group>
      {pts.map((p, i) => (
        <group key={i}>
          <mesh position={p}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color={i % 4 === 0 ? '#10b981' : '#38bdf8'} />
          </mesh>
          {i < pts.length - 1 && <Line points={[p, pts[i + 1]]} color='#94a3b8' lineWidth={3} />}
        </group>
      ))}
      {/* Disulfide bridge -S-S- */}
      <Line points={[pts[8], pts[28]]} color='#facc15' lineWidth={4} />
      <Html position={[0, -1.65, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-300 whitespace-nowrap'>
          Cầu nối Disulfide (–S–S–) & Tương tác kị nước
        </span>
      </Html>
    </group>
  );
}

function QuaternaryHemoglobin() {
  const subunits = [
    { pos: [-0.72, 0.62, 0.35] as [number, number, number], col: '#38bdf8', name: 'Chuỗi α₁' },
    { pos: [0.72, 0.62, -0.35] as [number, number, number], col: '#0ea5e9', name: 'Chuỗi α₂' },
    { pos: [-0.72, -0.62, -0.35] as [number, number, number], col: '#f472b6', name: 'Chuỗi β₁' },
    { pos: [0.72, -0.62, 0.35] as [number, number, number], col: '#ec4899', name: 'Chuỗi β₂' },
  ];
  return (
    <group>
      {subunits.map((s, i) => (
        <group key={i} position={s.pos}>
          <mesh scale={[1.15, 0.9, 0.95]}>
            <dodecahedronGeometry args={[0.72, 1]} />
            <meshPhysicalMaterial color={s.col} transparent opacity={0.78} roughness={0.3} />
          </mesh>
          {/* Heme Fe2+ core */}
          <mesh>
            <sphereGeometry args={[0.2, 18, 18]} />
            <meshStandardMaterial color='#ef4444' emissive='#dc2626' emissiveIntensity={0.6} />
          </mesh>
          <Html position={[0, 0.78, 0]} center>
            <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-950/90 text-white whitespace-nowrap'>
              {s.name} (Hem Fe²⁺)
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}

function Sim({ p1 = 2, p2 = 1.5, paused = false }: BiomolProps) {
  const grp = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!paused && grp.current) grp.current.rotation.y += d * 0.4 * p2;
  });

  const titles: Record<number, string> = {
    1: 'Bậc 1: Chuỗi xoắn kép DNA (A–T, G–C) & Trình tự Acid amin Polypeptide',
    2: 'Bậc 2: Cuộn xoắn α-Helix ổn định nhờ liên kết Hydrogen',
    3: 'Bậc 3: Cấu trúc không gian 3 chiều đặc trưng (Quyết định chức năng Protein)',
    4: 'Bậc 4: Phức hợp nhiều chuỗi Polypeptide (Hemoglobin gồm 2α + 2β)',
  };

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.5} />
      <Grid position={[0, -2.2, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {titles[p1] || titles[2]}
        </div>
      </Html>

      <group ref={grp}>
        {p1 === 1 && <DNAAndPrimary />}
        {p1 === 2 && <SecondaryAlphaHelix />}
        {p1 === 3 && <TertiaryGlobular />}
        {p1 === 4 && <QuaternaryHemoglobin />}
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: BiomolProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.8, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
