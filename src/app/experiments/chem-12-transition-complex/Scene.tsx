'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface ComplexProps {
  p1?: number; // 1: Bát diện [Cu(H2O)6]2+, 2: Tứ diện [Zn(OH)4]2-, 3: Vuông phẳng [Pt(NH3)2Cl2]
  p2?: number; // rotation speed
  paused?: boolean;
}

function CoordBond({ end }: { end: [number, number, number] }) {
  const s = new THREE.Vector3(0, 0, 0);
  const e = new THREE.Vector3(...end);
  const dir = new THREE.Vector3().subVectors(e, s);
  const len = dir.length();
  const mid = dir.clone().multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.045, 0.045, len, 12]} />
      <meshStandardMaterial color='#facc15' roughness={0.3} />
    </mesh>
  );
}

function Sim({ p1 = 1, p2 = 1.5, paused = false }: ComplexProps) {
  const grp = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!paused && grp.current) grp.current.rotation.y += d * 0.45 * p2;
  });

  const configs = {
    1: {
      name: '[Cu(H₂O)₆]²⁺ — Phức chất Bát diện (Octahedral)',
      detail: 'Số phối trí = 6 • Góc liên kết 90° • Màu xanh lam đặc trưng',
      metalCol: '#0ea5e9',
      metalLbl: 'Cu²⁺',
      polyScale: 1.55,
      ligands: [
        { pos: [1.55, 0, 0] as [number, number, number], col: '#ef4444', lbl: 'H₂O' },
        { pos: [-1.55, 0, 0] as [number, number, number], col: '#ef4444', lbl: 'H₂O' },
        { pos: [0, 1.55, 0] as [number, number, number], col: '#ef4444', lbl: 'H₂O' },
        { pos: [0, -1.55, 0] as [number, number, number], col: '#ef4444', lbl: 'H₂O' },
        { pos: [0, 0, 1.55] as [number, number, number], col: '#ef4444', lbl: 'H₂O' },
        { pos: [0, 0, -1.55] as [number, number, number], col: '#ef4444', lbl: 'H₂O' },
      ],
    },
    2: {
      name: '[Zn(OH)₄]²⁻ — Phức chất Tứ diện (Tetrahedral)',
      detail: 'Số phối trí = 4 • Góc liên kết 109,5° • Không màu',
      metalCol: '#94a3b8',
      metalLbl: 'Zn²⁺',
      polyScale: 1.5,
      ligands: [
        { pos: [0, 1.5, 0] as [number, number, number], col: '#ef4444', lbl: 'OH⁻' },
        { pos: [1.41, -0.5, 0] as [number, number, number], col: '#ef4444', lbl: 'OH⁻' },
        { pos: [-0.71, -0.5, 1.22] as [number, number, number], col: '#ef4444', lbl: 'OH⁻' },
        { pos: [-0.71, -0.5, -1.22] as [number, number, number], col: '#ef4444', lbl: 'OH⁻' },
      ],
    },
    3: {
      name: '[Pt(NH₃)₂Cl₂] — Phức chất Vuông phẳng (Square Planar)',
      detail: 'Số phối trí = 4 • Góc liên kết 90° • Cisplatin trị ung thư',
      metalCol: '#cbd5e1',
      metalLbl: 'Pt²⁺',
      polyScale: 1.5,
      ligands: [
        { pos: [1.45, 0, 0] as [number, number, number], col: '#2563eb', lbl: 'NH₃' },
        { pos: [0, 0, 1.45] as [number, number, number], col: '#2563eb', lbl: 'NH₃' },
        { pos: [-1.45, 0, 0] as [number, number, number], col: '#22c55e', lbl: 'Cl⁻' },
        { pos: [0, 0, -1.45] as [number, number, number], col: '#22c55e', lbl: 'Cl⁻' },
      ],
    },
  };

  const cfg = configs[(p1 as 1 | 2 | 3) || 1] || configs[1];

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs text-white whitespace-nowrap shadow-lg text-center'>
          <div className='font-bold text-pink-300'>{cfg.name}</div>
          <div className='text-[11px] text-sky-300'>{cfg.detail}</div>
        </div>
      </Html>

      <group ref={grp}>
        {/* Translucent coordination polyhedron */}
        {p1 === 1 && (
          <mesh>
            <octahedronGeometry args={[1.55, 0]} />
            <meshPhysicalMaterial color='#38bdf8' transparent opacity={0.18} roughness={0.1} />
          </mesh>
        )}
        {p1 === 2 && (
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <tetrahedronGeometry args={[1.55, 0]} />
            <meshPhysicalMaterial color='#94a3b8' transparent opacity={0.18} roughness={0.1} />
          </mesh>
        )}
        {p1 === 3 && (
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <planeGeometry args={[2.1, 2.1]} />
            <meshPhysicalMaterial
              color='#a855f7'
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Central metal ion */}
        <mesh>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshStandardMaterial color={cfg.metalCol} metalness={0.65} roughness={0.2} />
        </mesh>
        <Html position={[0, 0, 0.48]} center>
          <span className='text-[11px] font-black text-white bg-slate-950/75 px-1.5 py-0.5 rounded pointer-events-none'>
            {cfg.metalLbl}
          </span>
        </Html>

        {/* Ligands */}
        {cfg.ligands.map((lg, i) => (
          <group key={i}>
            <CoordBond end={lg.pos} />
            <mesh position={lg.pos}>
              <sphereGeometry args={[0.28, 24, 24]} />
              <meshStandardMaterial color={lg.col} roughness={0.28} />
            </mesh>
            <Html position={[lg.pos[0], lg.pos[1] + 0.38, lg.pos[2]]} center>
              <span className='text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-950/85 text-white whitespace-nowrap'>
                {lg.lbl}
              </span>
            </Html>
          </group>
        ))}
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: ComplexProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 1.2, 5.6], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
