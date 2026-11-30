'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Arrow3D } from '@/components/Physics3DHelpers';

function Sim({ p1 = 15, p2 = 1 }: { p1?: number; p2?: number }) {
  const g1 = useRef<THREE.Group>(null);
  const g2 = useRef<THREE.Group>(null);
  const sp = useRef<any>(null);
  const [hud, setHud] = useState({ f: 0, dx: 0, v1: 0, v2: 0 });

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const s = Math.sin(t * 2.4);
    const f = +(p1 * s).toFixed(1);
    const dx = +(s * 0.65).toFixed(2);
    const lx = -1.35 - dx;
    const rx = 1.35 + dx / p2;

    if (g1.current) g1.current.position.x = lx;
    if (g2.current) g2.current.position.x = rx;

    if (sp.current) {
      const pts: number[] = [];
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        const ang = u * Math.PI * 16;
        pts.push(
          lx + 0.65 + (rx - lx - 1.3) * u,
          Math.sin(ang) * 0.12,
          Math.cos(ang) * 0.12
        );
      }
      sp.current.geometry.setPositions(pts);
    }

    setHud({
      f,
      dx: +(dx * 10).toFixed(1),
      v1: +(-Math.cos(t * 2.4) * 1.5).toFixed(2),
      v2: +((Math.cos(t * 2.4) * 1.5) / p2).toFixed(2),
    });
  });

  const stText =
    hud.dx >= 0
      ? 'Lò xo CĂNG → Lực kéo vào trong'
      : 'Lò xo NÉN → Lực đẩy ra ngoài';
  const fLen = hud.f * 0.075;
  const showArrows = Math.abs(fLen) >= 0.03;

  return (
    <group>
      <color attach='background' args={['#111c33']} />
      <ambientLight intensity={1.8} />
      <directionalLight position={[5, 8, 6]} intensity={1.8} />
      <OrbitControls />
      <Grid
        position={[0, -0.45, 0]}
        infiniteGrid
        cellColor='#334155'
        sectionColor='#64748b'
      />
      <Line
        ref={sp}
        points={[
          [-0.7, 0, 0],
          [0.7, 0, 0],
        ]}
        color='#facc15'
        lineWidth={3}
      />

      <Html position={[0, 1.22, 0]} center>
        <div className='px-3 py-1.5 rounded-lg bg-slate-900/90 border border-amber-500/40 text-xs text-white whitespace-nowrap shadow-lg text-center'>
          <div>
            F_AB = <span className='text-rose-400 font-mono'>{-hud.f} N</span> |
            F_BA = <span className='text-sky-400 font-mono'>{hud.f} N</span> |
            Δl = <span className='text-amber-300 font-mono'>{hud.dx} cm</span> |
            v₁={hud.v1} m/s, v₂={hud.v2} m/s
          </div>
          <div className='text-[11px] font-bold text-emerald-300 mt-0.5'>
            {stText}
          </div>
        </div>
      </Html>

      {/* Xe A */}
      <group ref={g1} position={[-1.35, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.3, 0.52, 0.52]} />
          <meshStandardMaterial color='#2563eb' transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.65, 0, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color='#facc15' />
        </mesh>
        <Line
          points={[
            [0.65, 0, 0],
            [0.65, 0.38, 0],
          ]}
          color='#facc15'
          lineWidth={1.5}
          dashed
          dashSize={0.05}
          gapSize={0.04}
        />
        <Html position={[0, 0.72, 0]} center>
          <span className='text-xs font-bold text-sky-300 bg-black/80 px-2 py-0.5 rounded whitespace-nowrap'>
            Xe A (m₁)
          </span>
        </Html>
        <Arrow3D
          start={[0.65, 0.38, 0]}
          end={[0.65 + fLen, 0.38, 0]}
          color='#38bdf8'
        />
        {showArrows && (
          <Html position={[0.65 + fLen, 0.5, 0]} center>
            <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-950/90 border border-sky-400/40 text-sky-300 whitespace-nowrap pointer-events-none select-none'>
              F_BA
            </span>
          </Html>
        )}
      </group>

      {/* Xe B */}
      <group ref={g2} position={[1.35, 0, 0]}>
        <mesh scale={[1, 1 + (p2 - 1) * 0.18, 1]}>
          <boxGeometry args={[1.3, 0.52, 0.52]} />
          <meshStandardMaterial color='#dc2626' transparent opacity={0.55} />
        </mesh>
        <mesh position={[-0.65, 0, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color='#facc15' />
        </mesh>
        <Line
          points={[
            [-0.65, 0, 0],
            [-0.65, 0.38, 0],
          ]}
          color='#facc15'
          lineWidth={1.5}
          dashed
          dashSize={0.05}
          gapSize={0.04}
        />
        <Html position={[0, 0.72, 0]} center>
          <span className='text-xs font-bold text-rose-300 bg-black/80 px-2 py-0.5 rounded whitespace-nowrap'>
            Xe B (m₂ = {p2}m₁)
          </span>
        </Html>
        <Arrow3D
          start={[-0.65, 0.38, 0]}
          end={[-0.65 - fLen, 0.38, 0]}
          color='#fb7185'
        />
        {showArrows && (
          <Html position={[-0.65 - fLen, 0.5, 0]} center>
            <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-950/90 border border-rose-400/40 text-rose-300 whitespace-nowrap pointer-events-none select-none'>
              F_AB
            </span>
          </Html>
        )}
      </group>
    </group>
  );
}

export default function Scene(p: { p1?: number; p2?: number }) {
  return (
    <Canvas camera={{ position: [0, 1.7, 5.8], fov: 48 }}>
      <Sim {...p} />
    </Canvas>
  );
}
