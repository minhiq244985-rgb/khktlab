'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface CarbProps {
  p1?: number; // 1: Mạch hở Glucose, 2: Vòng Pyranose alpha/beta-Glucose, 3: Xoắn Amylose + I2
  p2?: number; // Rotation speed
  paused?: boolean;
}

function Bond({
  start,
  end,
  doubleBond = false,
}: {
  start: [number, number, number];
  end: [number, number, number];
  doubleBond?: boolean;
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
  if (!doubleBond) {
    return (
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[0.048, 0.048, len, 12]} />
        <meshStandardMaterial color='#cbd5e1' />
      </mesh>
    );
  }
  return (
    <group position={mid} quaternion={quat}>
      <mesh position={[0, 0, 0.06]}>
        <cylinderGeometry args={[0.035, 0.035, len, 10]} />
        <meshStandardMaterial color='#cbd5e1' />
      </mesh>
      <mesh position={[0, 0, -0.06]}>
        <cylinderGeometry args={[0.035, 0.035, len, 10]} />
        <meshStandardMaterial color='#cbd5e1' />
      </mesh>
    </group>
  );
}

function OpenChainGlucose() {
  const carbons: [number, number, number][] = Array.from({ length: 6 }, (_, i) => [
    (i % 2 === 0 ? -0.22 : 0.22),
    1.5 - i * 0.6,
    0,
  ]);
  return (
    <group>
      {carbons.map((c, i) => (
        <group key={i}>
          {i < 5 && <Bond start={c} end={carbons[i + 1]} />}
          <mesh position={c}>
            <sphereGeometry args={[0.24, 22, 22]} />
            <meshStandardMaterial color='#475569' />
          </mesh>
          <Html position={[c[0], c[1], 0.28]} center>
            <span className='text-[9px] font-bold text-white pointer-events-none'>C{i + 1}</span>
          </Html>
          {i === 0 ? (
            <>
              {/* Aldehyde -CHO */}
              <Bond start={c} end={[0.68, c[1] + 0.35, 0]} doubleBond />
              <mesh position={[0.68, c[1] + 0.35, 0]}>
                <sphereGeometry args={[0.22, 20, 20]} />
                <meshStandardMaterial color='#ef4444' />
              </mesh>
              <Bond start={c} end={[-0.78, c[1] + 0.25, 0]} />
              <mesh position={[-0.78, c[1] + 0.25, 0]}>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshStandardMaterial color='#f8fafc' />
              </mesh>
            </>
          ) : (
            <>
              {/* -OH group on alternating sides */}
              <Bond start={c} end={[i % 2 === 0 ? -0.82 : 0.82, c[1], 0.2]} />
              <mesh position={[i % 2 === 0 ? -0.82 : 0.82, c[1], 0.2]}>
                <sphereGeometry args={[0.2, 18, 18]} />
                <meshStandardMaterial color='#ef4444' />
              </mesh>
              <mesh position={[i % 2 === 0 ? -1.12 : 1.12, c[1] + 0.1, 0.25]}>
                <sphereGeometry args={[0.13, 14, 14]} />
                <meshStandardMaterial color='#f8fafc' />
              </mesh>
            </>
          )}
        </group>
      ))}
      <Html position={[1.45, 1.55, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 border border-rose-400/50 text-rose-200 whitespace-nowrap'>
          Nhóm –CHO (Aldehyde)
        </span>
      </Html>
    </group>
  );
}

function CyclicGlucose() {
  // 6-membered pyranose ring (C1, C2, C3, C4, C5, O)
  const ring: { pos: [number, number, number]; isO?: boolean; label: string }[] = [
    { pos: [1.1, 0.1, 0], label: 'C1' },
    { pos: [0.55, -0.78, 0.25], label: 'C2' },
    { pos: [-0.55, -0.78, -0.15], label: 'C3' },
    { pos: [-1.1, 0.1, 0.2], label: 'C4' },
    { pos: [-0.55, 0.88, -0.15], label: 'C5' },
    { pos: [0.55, 0.88, 0.2], isO: true, label: 'O' },
  ];
  return (
    <group scale={[1.15, 1.15, 1.15]}>
      {ring.map((node, i) => {
        const next = ring[(i + 1) % ring.length];
        return (
          <group key={i}>
            <Bond start={node.pos} end={next.pos} />
            <mesh position={node.pos}>
              <sphereGeometry args={[node.isO ? 0.26 : 0.24, 24, 24]} />
              <meshStandardMaterial color={node.isO ? '#ef4444' : '#475569'} />
            </mesh>
            <Html position={[node.pos[0], node.pos[1], node.pos[2] + 0.3]} center>
              <span className='text-[9px] font-bold text-white pointer-events-none'>
                {node.label}
              </span>
            </Html>
          </group>
        );
      })}
      {/* -OH at C1 (alpha down vs beta up highlighted) */}
      <Bond start={[1.1, 0.1, 0]} end={[1.45, -0.55, 0.25]} />
      <mesh position={[1.45, -0.55, 0.25]}>
        <sphereGeometry args={[0.2, 18, 18]} />
        <meshStandardMaterial color='#ef4444' />
      </mesh>
      <Html position={[1.75, -0.78, 0.25]} center>
        <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-300 whitespace-nowrap'>
          –OH hemiacetal (C1)
        </span>
      </Html>
      {/* -CH2OH at C5 */}
      <Bond start={[-0.55, 0.88, -0.15]} end={[-0.75, 1.58, -0.15]} />
      <mesh position={[-0.75, 1.58, -0.15]}>
        <sphereGeometry args={[0.22, 18, 18]} />
        <meshStandardMaterial color='#475569' />
      </mesh>
      <Html position={[-0.75, 1.92, -0.15]} center>
        <span className='text-[10px] font-bold text-slate-200'>–CH₂OH (C6)</span>
      </Html>
    </group>
  );
}

function AmyloseHelix() {
  const units = 18;
  return (
    <group>
      {Array.from({ length: units }).map((_, i) => {
        const angle = i * 0.72;
        const y = (i - units / 2) * 0.2;
        const x = Math.cos(angle) * 0.95;
        const z = Math.sin(angle) * 0.95;
        return (
          <group key={i} position={[x, y, z]} rotation={[0, -angle, 0]}>
            <mesh>
              <cylinderGeometry args={[0.28, 0.28, 0.12, 6]} />
              <meshStandardMaterial color='#38bdf8' roughness={0.3} />
            </mesh>
            <mesh position={[0.22, 0, 0]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial color='#ef4444' />
            </mesh>
          </group>
        );
      })}
      {/* Iodine I2 complex trapped inside amylose helix */}
      {[-0.75, -0.25, 0.25, 0.75].map((y, idx) => (
        <group key={idx} position={[0, y, 0]}>
          <mesh position={[-0.12, 0, 0]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color='#7e22ce' emissive='#6b21a8' emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0.12, 0, 0]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color='#7e22ce' emissive='#6b21a8' emissiveIntensity={0.7} />
          </mesh>
        </group>
      ))}
      <Html position={[1.55, 0.3, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-purple-950/90 border border-purple-400/50 text-purple-200 whitespace-nowrap'>
          Phân tử I₂ bị bẫy trong xoắn Amylose (Xanh tím)
        </span>
      </Html>
    </group>
  );
}

function Sim({ p1 = 3, p2 = 1, paused = false }: CarbProps) {
  const grp = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!paused && grp.current) grp.current.rotation.y += d * 0.45 * p2;
  });

  const title =
    p1 === 1
      ? 'Glucose dạng mạch hở (CH₂OH–[CHOH]₄–CHO)'
      : p1 === 2
      ? 'Glucose dạng mạch vòng 6 cạnh (α/β-Glucose Pyranose)'
      : 'Chuỗi xoắn Amylose (Tinh bột) hấp phụ phân tử I₂ tạo phức xanh tím';

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.1, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {title}
        </div>
      </Html>

      <group ref={grp}>
        {p1 === 1 ? <OpenChainGlucose /> : p1 === 2 ? <CyclicGlucose /> : <AmyloseHelix />}
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: CarbProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.9, 5.6], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
