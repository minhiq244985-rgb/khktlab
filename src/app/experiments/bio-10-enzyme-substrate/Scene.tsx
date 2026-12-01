'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface EnzymeProps {
  p1?: number; // Nồng độ cơ chất [S] (%) 10..100
  p2?: number; // Nồng độ chất ức chế cạnh tranh [I] (%) 0..80
  paused?: boolean;
}

function Sim({ p1 = 60, p2 = 20, paused = false }: EnzymeProps) {
  const subRefs = useRef<(THREE.Group | null)[]>([]);
  const inhRefs = useRef<(THREE.Mesh | null)[]>([]);

  const subCount = Math.max(2, Math.round((p1 / 100) * 10));
  const inhCount = Math.round((p2 / 80) * 6);
  const blockFactor = p2 / (p2 + 35);
  const rate = Math.max(0, Math.round((p1 / (p1 + 30 * (1 + p2 / 25))) * 100));

  const seeds = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        ang: (i / 12) * Math.PI * 2,
        speed: 0.6 + (i % 4) * 0.25,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();

    // Substrates move toward active site at (0, 0.55, 0) and release products
    for (let i = 0; i < subCount; i++) {
      const g = subRefs.current[i];
      if (!g) continue;
      const cycle = (t * 0.5 * seeds[i].speed + i * 0.35) % 2;
      if (i === 0 && blockFactor < 0.55) {
        // Active catalysis cycle in active site
        if (cycle < 1) {
          g.position.set(THREE.MathUtils.lerp(-2.2, 0, cycle), THREE.MathUtils.lerp(1.4, 0.55, cycle), 0);
          g.scale.set(1, 1, 1);
        } else {
          const u = cycle - 1;
          g.position.set(THREE.MathUtils.lerp(0, 2.3, u), THREE.MathUtils.lerp(0.55, 1.45, u), 0);
          g.scale.set(1 + u * 0.25, 1 - u * 0.2, 1);
        }
      } else {
        const r = 1.6 + (i % 3) * 0.45;
        g.position.set(
          Math.cos(t * seeds[i].speed + seeds[i].ang) * r,
          0.35 + Math.sin(t * 1.4 + i) * 0.85,
          Math.sin(t * seeds[i].speed + seeds[i].ang) * r
        );
      }
    }

    // Competitive inhibitors compete for active site (0, 0.55, 0)
    for (let j = 0; j < inhCount; j++) {
      const m = inhRefs.current[j];
      if (!m) continue;
      if (j === 0 && blockFactor >= 0.45) {
        m.position.set(0, 0.55 + Math.sin(t * 5) * 0.04, 0);
      } else {
        m.position.set(
          Math.sin(t * 0.9 + j * 1.8) * 1.9,
          -0.2 + Math.cos(t * 1.1 + j) * 0.85,
          Math.cos(t * 0.9 + j * 1.8) * 1.5
        );
      }
    }
  });

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-xs text-white whitespace-nowrap shadow-lg flex items-center gap-3'>
          <span className='font-bold text-emerald-300'>Enzyme – Cơ chất (Khớp cảm ứng)</span>
          <span>
            [S] = <b className='text-sky-300'>{p1}%</b>
          </span>
          <span>
            Ức chế [I] = <b className='text-rose-300'>{p2}%</b>
          </span>
          <span>
            Tốc độ phản ứng: <b className='text-amber-300'>{rate}%</b>
          </span>
        </div>
      </Html>

      {/* Enzyme macromolecule with sculpted V-shaped Active Site */}
      <group position={[0, -0.5, 0]}>
        <mesh position={[-0.62, 0, 0]}>
          <sphereGeometry args={[0.92, 28, 28]} />
          <meshPhysicalMaterial color='#6366f1' roughness={0.3} transparent opacity={0.88} />
        </mesh>
        <mesh position={[0.62, 0, 0]}>
          <sphereGeometry args={[0.92, 28, 28]} />
          <meshPhysicalMaterial color='#6366f1' roughness={0.3} transparent opacity={0.88} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <sphereGeometry args={[0.85, 24, 24]} />
          <meshPhysicalMaterial color='#4f46e5' roughness={0.3} transparent opacity={0.92} />
        </mesh>
        {/* Active site highlight ring */}
        <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.055, 12, 28]} />
          <meshStandardMaterial color='#facc15' emissive='#eab308' emissiveIntensity={0.6} />
        </mesh>
        <Html position={[0, -1.3, 0.9]} center>
          <span className='text-[11px] font-bold px-2.5 py-0.5 rounded bg-indigo-950/90 border border-indigo-400/50 text-indigo-200 whitespace-nowrap'>
            Enzyme & Trung tâm hoạt động
          </span>
        </Html>
      </group>

      {/* Substrate molecules (green) */}
      {Array.from({ length: subCount }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            subRefs.current[i] = el;
          }}
        >
          <mesh position={[-0.14, 0, 0]}>
            <sphereGeometry args={[0.2, 18, 18]} />
            <meshStandardMaterial color='#10b981' emissive='#059669' emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0.14, 0, 0]}>
            <sphereGeometry args={[0.2, 18, 18]} />
            <meshStandardMaterial color='#34d399' emissive='#059669' emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Competitive inhibitor molecules (rose octahedra) */}
      {Array.from({ length: inhCount }).map((_, j) => (
        <mesh
          key={j}
          ref={(el) => {
            inhRefs.current[j] = el;
          }}
        >
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color='#f43f5e' emissive='#e11d48' emissiveIntensity={0.45} />
        </mesh>
      ))}

      <Html position={[-2.1, -1.65, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300'>
          ● Cơ chất [S] → Sản phẩm
        </span>
      </Html>
      <Html position={[2.1, -1.65, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 text-rose-300'>
          ◆ Chất ức chế cạnh tranh [I]
        </span>
      </Html>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: EnzymeProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.9, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
