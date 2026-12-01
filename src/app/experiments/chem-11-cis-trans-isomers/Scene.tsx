'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface CisTransProps {
  p1?: number; // 1: Single bond rotation C-C, 2: Cis-but-2-ene, 3: Trans-but-2-ene
  p2?: number; // Rotation angle (0..180 deg)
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

function MethylGroup({
  pos,
  bondFrom,
}: {
  pos: [number, number, number];
  bondFrom: [number, number, number];
}) {
  return (
    <group>
      <Bond start={bondFrom} end={pos} />
      <mesh position={pos}>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshStandardMaterial color='#10b981' roughness={0.28} />
      </mesh>
      <Html position={[pos[0], pos[1] + (pos[1] >= 0 ? 0.42 : -0.42), pos[2]]} center>
        <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 text-emerald-300 whitespace-nowrap'>
          −CH₃
        </span>
      </Html>
    </group>
  );
}

function HydrogenGroup({
  pos,
  bondFrom,
}: {
  pos: [number, number, number];
  bondFrom: [number, number, number];
}) {
  return (
    <group>
      <Bond start={bondFrom} end={pos} />
      <mesh position={pos}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshStandardMaterial color='#f8fafc' roughness={0.25} />
      </mesh>
      <Html position={[pos[0], pos[1] + (pos[1] >= 0 ? 0.34 : -0.34), pos[2]]} center>
        <span className='text-[10px] font-bold px-1 rounded bg-slate-950/85 text-slate-200 pointer-events-none'>
          H
        </span>
      </Html>
    </group>
  );
}

function Sim({ p1 = 2, p2 = 0, paused = false }: CisTransProps) {
  const rightHalf = useRef<THREE.Group>(null);
  const rad = (p2 * Math.PI) / 180;

  useFrame(({ clock }) => {
    if (!rightHalf.current) return;
    if (p1 === 1) {
      // Single C-C sigma bond rotates freely!
      const autoRot = paused ? 0 : Math.sin(clock.getElapsedTime() * 0.8) * 0.3;
      rightHalf.current.rotation.x = rad + autoRot;
    } else {
      // Double bond C=C locks rotation (slight jitter if user drags angle > 0)
      rightHalf.current.rotation.x =
        p2 > 0 && !paused ? Math.sin(clock.getElapsedTime() * 14) * 0.04 : 0;
    }
  });

  const hudText =
    p1 === 1
      ? `Liên kết đơn C–C (liên kết σ): Xoay tự do (${p2}°) → Không có đồng phân hình học`
      : p1 === 2
      ? 'cis-but-2-ene (C=C khóa xoay): Hai nhóm −CH₃ nằm CÙNG PHÍA'
      : 'trans-but-2-ene (C=C khóa xoay): Hai nhóm −CH₃ nằm KHÁC PHÍA';

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {hudText}
        </div>
      </Html>

      {p1 !== 1 && p2 > 0 && (
        <Html position={[0, -1.65, 0]} center>
          <div className='px-3 py-1 rounded-full bg-rose-950/90 border border-rose-400/50 text-[11px] font-bold text-rose-200 whitespace-nowrap'>
            🔒 Liên kết π khóa cứng trục C=C — không thể xoay tự do!
          </div>
        </Html>
      )}

      {/* Central C1 - C2 bond */}
      {p1 === 1 ? (
        <Bond start={[-0.75, 0, 0]} end={[0.75, 0, 0]} />
      ) : (
        <group>
          {/* Sigma bond */}
          <Bond start={[-0.72, 0, 0]} end={[0.72, 0, 0]} />
          {/* Pi bond electron clouds above and below */}
          <mesh position={[0, 0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.16, 1.15, 8, 16]} />
            <meshPhysicalMaterial color='#ec4899' transparent opacity={0.42} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.16, 1.15, 8, 16]} />
            <meshPhysicalMaterial color='#a855f7' transparent opacity={0.42} roughness={0.2} />
          </mesh>
          <Html position={[0, 0.62, 0]} center>
            <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-pink-950/90 border border-pink-400/50 text-pink-200 whitespace-nowrap'>
              Liên kết đôi (1σ + 1π)
            </span>
          </Html>
        </group>
      )}

      {/* Left Carbon & Substituents (C1 at x = -0.75) */}
      <group>
        <mesh position={[-0.75, 0, 0]}>
          <sphereGeometry args={[0.36, 28, 28]} />
          <meshStandardMaterial color='#475569' roughness={0.25} />
        </mesh>
        <Html position={[-0.75, 0, 0.42]} center>
          <span className='text-[10px] font-black text-white pointer-events-none'>C</span>
        </Html>
        <MethylGroup pos={[-1.55, 0.95, 0]} bondFrom={[-0.75, 0, 0]} />
        <HydrogenGroup pos={[-1.55, -0.95, 0]} bondFrom={[-0.75, 0, 0]} />
      </group>

      {/* Right Carbon & Substituents (C2 at x = +0.75, rotates around x-axis) */}
      <group ref={rightHalf}>
        <mesh position={[0.75, 0, 0]}>
          <sphereGeometry args={[0.36, 28, 28]} />
          <meshStandardMaterial color='#475569' roughness={0.25} />
        </mesh>
        <Html position={[0.75, 0, 0.42]} center>
          <span className='text-[10px] font-black text-white pointer-events-none'>C</span>
        </Html>
        {p1 === 3 ? (
          <>
            <HydrogenGroup pos={[1.55, 0.95, 0]} bondFrom={[0.75, 0, 0]} />
            <MethylGroup pos={[1.55, -0.95, 0]} bondFrom={[0.75, 0, 0]} />
          </>
        ) : (
          <>
            <MethylGroup pos={[1.55, 0.95, 0]} bondFrom={[0.75, 0, 0]} />
            <HydrogenGroup pos={[1.55, -0.95, 0]} bondFrom={[0.75, 0, 0]} />
          </>
        )}
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: CisTransProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.8, 5.6], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
