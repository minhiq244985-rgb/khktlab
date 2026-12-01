'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface MutationProps {
  p1?: number; // 1: Mất đoạn, 2: Lặp đoạn, 3: Đảo đoạn, 4: Lệch bội (2n+1 / 2n-1)
  p2?: number; // Tốc độ tái hiện
  paused?: boolean;
}

const BANDS = [
  { id: 'A', color: '#38bdf8' },
  { id: 'B', color: '#f43f5e' },
  { id: 'C', color: '#facc15' },
  { id: 'D', color: '#10b981' },
  { id: 'E', color: '#a855f7' },
  { id: 'F', color: '#fb923c' },
];

function Chromosome({
  bands,
  position,
  label,
}: {
  bands: { id: string; color: string }[];
  position: [number, number, number];
  label: string;
}) {
  return (
    <group position={position}>
      {bands.map((b, i) => {
        const x = (i - (bands.length - 1) / 2) * 0.56;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh>
              <capsuleGeometry args={[0.16, 0.24, 8, 16]} />
              <meshStandardMaterial color={b.color} roughness={0.3} />
            </mesh>
            <Html position={[0, 0, 0.22]} center>
              <span className='text-[10px] font-black text-white bg-slate-950/75 px-1 rounded pointer-events-none'>
                {b.id}
              </span>
            </Html>
          </group>
        );
      })}
      <Html position={[0, -0.58, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950/90 border border-white/15 text-slate-200 whitespace-nowrap'>
          {label}
        </span>
      </Html>
    </group>
  );
}

function Sim({ p1 = 3, p2 = 1.5, paused = false }: MutationProps) {
  const mutRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (paused || !mutRef.current) return;
    mutRef.current.position.y = -0.75 + Math.sin(clock.getElapsedTime() * 1.5 * p2) * 0.06;
  });

  const mutBands =
    p1 === 1
      ? [BANDS[0], BANDS[2], BANDS[3], BANDS[4], BANDS[5]] // Mất đoạn B
      : p1 === 2
      ? [BANDS[0], BANDS[1], BANDS[2], BANDS[1], BANDS[2], BANDS[3], BANDS[4], BANDS[5]] // Lặp đoạn B-C
      : [BANDS[0], BANDS[3], BANDS[2], BANDS[1], BANDS[4], BANDS[5]]; // Đảo đoạn B-C-D -> D-C-B

  const titles: Record<number, string> = {
    1: 'Đột biến MẤT ĐOẠN (Mất đoạn B) → Giảm số lượng gen, thường gây hại / mất sức sống',
    2: 'Đột biến LẶP ĐOẠN (Lặp đoạn B–C) → Tăng cường hoặc giảm biểu hiện tính trạng',
    3: 'Đột biến ĐẢO ĐOẠN (B–C–D → D–C–B) → Thay đổi trật tự phân bố gen trên NST',
    4: 'Đột biến SỐ LƯỢNG NST (Không phân li → Thể ba 2n+1 & Thể một 2n−1)',
  };

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {titles[p1] || titles[3]}
        </div>
      </Html>

      {p1 !== 4 ? (
        <group>
          <Chromosome
            bands={BANDS}
            position={[0, 0.78, 0]}
            label='NST Bình thường: A – B – C – D – E – F'
          />
          <group ref={mutRef} position={[0, -0.75, 0]}>
            <Chromosome
              bands={mutBands}
              position={[0, 0, 0]}
              label={
                p1 === 1
                  ? 'NST Đột biến mất đoạn B: A – C – D – E – F'
                  : p1 === 2
                  ? 'NST Đột biến lặp đoạn BC: A – B – C – B – C – D – E – F'
                  : 'NST Đột biến đảo đoạn BCD: A – D – C – B – E – F'
              }
            />
          </group>
        </group>
      ) : (
        <group>
          {/* Normal 2n pair on top */}
          <group position={[0, 0.9, 0]}>
            <Chromosome bands={BANDS.slice(0, 4)} position={[-1.3, 0, 0]} label='NST 1' />
            <Chromosome bands={BANDS.slice(0, 4)} position={[1.3, 0, 0]} label='NST 2 (Cặp 2n bình thường)' />
          </group>
          {/* Nondisjunction 2n+1 vs 2n-1 */}
          <group ref={mutRef} position={[0, -0.75, 0]}>
            <group position={[-1.5, 0, 0]}>
              <Chromosome bands={BANDS.slice(0, 4)} position={[0, 0.35, 0]} label='' />
              <Chromosome bands={BANDS.slice(0, 4)} position={[0, 0, 0]} label='' />
              <Chromosome bands={BANDS.slice(0, 4)} position={[0, -0.35, 0]} label='Thể ba nhiễm (2n + 1)' />
            </group>
            <group position={[1.5, 0, 0]}>
              <Chromosome bands={BANDS.slice(0, 4)} position={[0, 0, 0]} label='Thể một nhiễm (2n − 1)' />
            </group>
          </group>
        </group>
      )}

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: MutationProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.6, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
