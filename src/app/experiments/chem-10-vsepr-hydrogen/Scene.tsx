'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html, Line } from '@react-three/drei';
import * as THREE from 'three';

interface VseprProps {
  p1?: number; // 1: CH4, 2: NH3, 3: H2O, 4: CO2
  p2?: number; // 60..150 scale %
  paused?: boolean;
}

const CPK = {
  C: '#475569',
  N: '#2563eb',
  O: '#ef4444',
  H: '#f8fafc',
};

function BondCylinder({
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
        <cylinderGeometry args={[0.065, 0.065, len, 16]} />
        <meshStandardMaterial color='#cbd5e1' metalness={0.25} roughness={0.35} />
      </mesh>
    );
  }
  return (
    <group position={mid} quaternion={quat}>
      <mesh position={[0, 0, 0.075]}>
        <cylinderGeometry args={[0.048, 0.048, len, 14]} />
        <meshStandardMaterial color='#cbd5e1' metalness={0.25} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, -0.075]}>
        <cylinderGeometry args={[0.048, 0.048, len, 14]} />
        <meshStandardMaterial color='#cbd5e1' metalness={0.25} roughness={0.35} />
      </mesh>
    </group>
  );
}

function LonePairLobe({ direction }: { direction: [number, number, number] }) {
  const dir = new THREE.Vector3(...direction).normalize();
  const pos = dir.clone().multiplyScalar(0.72);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  return (
    <group position={pos} quaternion={quat}>
      <mesh scale={[0.55, 0.95, 0.55]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshPhysicalMaterial
          color='#facc15'
          transparent
          opacity={0.32}
          roughness={0.15}
          transmission={0.35}
        />
      </mesh>
      <mesh position={[-0.1, 0.08, 0]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial color='#fde047' emissive='#eab308' emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.1, 0.08, 0]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial color='#fde047' emissive='#eab308' emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function AngleArc({
  v1,
  v2,
  label,
}: {
  v1: [number, number, number];
  v2: [number, number, number];
  label: string;
}) {
  const a = new THREE.Vector3(...v1).normalize();
  const b = new THREE.Vector3(...v2).normalize();
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const p = new THREE.Vector3().lerpVectors(a, b, i / 16).normalize().multiplyScalar(0.68);
    pts.push([p.x, p.y, p.z]);
  }
  const mid = new THREE.Vector3().addVectors(a, b).normalize().multiplyScalar(0.9);
  return (
    <group>
      <Line points={pts} color='#38bdf8' lineWidth={2} />
      <Html position={[mid.x, mid.y, mid.z]} center>
        <span className='px-1.5 py-0.5 rounded bg-slate-950/90 border border-sky-400/50 text-[10px] font-bold text-sky-300 whitespace-nowrap'>
          {label}
        </span>
      </Html>
    </group>
  );
}

function Sim({ p1 = 3, p2 = 100, paused = false }: VseprProps) {
  const grp = useRef<THREE.Group>(null);
  const scale = p2 / 100;

  useFrame((_, d) => {
    if (!paused && grp.current) {
      grp.current.rotation.y += d * 0.45;
    }
  });

  const configs = {
    1: {
      name: 'CH₄ (Metan)',
      shape: 'Tứ diện đều (AX₄)',
      angle: '109,5°',
      polarity: 'Không phân cực',
      centerColor: CPK.C,
      centerLabel: 'C',
      centerR: 0.42,
      doubleBond: false,
      atoms: [
        { pos: [0, 1.35, 0] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
        { pos: [1.27, -0.45, 0] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
        { pos: [-0.64, -0.45, 1.1] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
        { pos: [-0.64, -0.45, -1.1] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
      ],
      lonePairs: [] as [number, number, number][],
      arc: [[0, 1.35, 0], [1.27, -0.45, 0]] as [[number, number, number], [number, number, number]],
    },
    2: {
      name: 'NH₃ (Amoniac)',
      shape: 'Chóp tam giác (AX₃E₁)',
      angle: '107°',
      polarity: 'Phân cực (có 1 cặp e⁻ tự do)',
      centerColor: CPK.N,
      centerLabel: 'N',
      centerR: 0.4,
      doubleBond: false,
      atoms: [
        { pos: [1.18, -0.48, 0] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
        { pos: [-0.59, -0.48, 1.02] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
        { pos: [-0.59, -0.48, -1.02] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
      ],
      lonePairs: [[0, 1, 0]] as [number, number, number][],
      arc: [[1.18, -0.48, 0], [-0.59, -0.48, 1.02]] as [[number, number, number], [number, number, number]],
    },
    3: {
      name: 'H₂O (Nước & LK Hydrogen)',
      shape: 'Chữ V / Gấp khúc (AX₂E₂)',
      angle: '104,5°',
      polarity: 'Phân cực mạnh (có 2 cặp e⁻ tự do)',
      centerColor: CPK.O,
      centerLabel: 'O',
      centerR: 0.4,
      doubleBond: false,
      atoms: [
        { pos: [1.03, -0.78, 0] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
        { pos: [-1.03, -0.78, 0] as [number, number, number], col: CPK.H, lbl: 'H', r: 0.25 },
      ],
      lonePairs: [
        [0, 0.8, 0.65],
        [0, 0.8, -0.65],
      ] as [number, number, number][],
      arc: [[1.03, -0.78, 0], [-1.03, -0.78, 0]] as [[number, number, number], [number, number, number]],
    },
    4: {
      name: 'CO₂ (Carbon dioxide)',
      shape: 'Thẳng hàng (AX₂)',
      angle: '180°',
      polarity: 'Không phân cực (triệt tiêu lưỡng cực)',
      centerColor: CPK.C,
      centerLabel: 'C',
      centerR: 0.4,
      doubleBond: true,
      atoms: [
        { pos: [-1.5, 0, 0] as [number, number, number], col: CPK.O, lbl: 'O', r: 0.34 },
        { pos: [1.5, 0, 0] as [number, number, number], col: CPK.O, lbl: 'O', r: 0.34 },
      ],
      lonePairs: [] as [number, number, number][],
      arc: [[-1.5, 0, 0], [0, 1, 0]] as [[number, number, number], [number, number, number]],
    },
  };

  const cfg = configs[(p1 as 1 | 2 | 3 | 4) || 3] || configs[3];

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.3, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs text-white whitespace-nowrap shadow-lg flex items-center gap-3'>
          <span className='font-bold text-pink-300'>{cfg.name}</span>
          <span>• {cfg.shape}</span>
          <span>
            • Góc: <b className='text-sky-300 font-mono'>{cfg.angle}</b>
          </span>
          <span className='text-amber-300'>• {cfg.polarity}</span>
        </div>
      </Html>

      <group ref={grp} scale={[scale, scale, scale]}>
        {/* Central atom */}
        <mesh>
          <sphereGeometry args={[cfg.centerR, 32, 32]} />
          <meshStandardMaterial color={cfg.centerColor} roughness={0.25} metalness={0.15} />
        </mesh>
        <Html position={[0, 0, cfg.centerR + 0.08]} center>
          <span className='text-[11px] font-black text-white drop-shadow pointer-events-none'>
            {cfg.centerLabel}
          </span>
        </Html>

        {/* Bonds & Outer atoms */}
        {cfg.atoms.map((a, idx) => (
          <group key={idx}>
            <BondCylinder start={[0, 0, 0]} end={a.pos} doubleBond={cfg.doubleBond} />
            <mesh position={a.pos}>
              <sphereGeometry args={[a.r, 24, 24]} />
              <meshStandardMaterial color={a.col} roughness={0.25} />
            </mesh>
            <Html position={[a.pos[0], a.pos[1] + a.r + 0.16, a.pos[2]]} center>
              <span className='text-[10px] font-bold px-1 rounded bg-slate-950/80 text-white pointer-events-none'>
                {a.lbl}
              </span>
            </Html>
          </group>
        ))}

        {/* Lone pairs */}
        {cfg.lonePairs.map((lp, idx) => (
          <LonePairLobe key={idx} direction={lp} />
        ))}

        {/* Bond angle arc */}
        {p1 !== 4 ? (
          <AngleArc v1={cfg.arc[0]} v2={cfg.arc[1]} label={cfg.angle} />
        ) : (
          <Html position={[0, 0.72, 0]} center>
            <span className='px-1.5 py-0.5 rounded bg-slate-950/90 border border-sky-400/50 text-[10px] font-bold text-sky-300 whitespace-nowrap'>
              180° (Thẳng hàng)
            </span>
          </Html>
        )}

        {/* Hydrogen bond network when H2O is selected */}
        {p1 === 3 && (
          <group>
            {[
              { pos: [2.2, -1.65, 0] as [number, number, number], from: [1.03, -0.78, 0] as [number, number, number] },
              { pos: [-2.2, -1.65, 0] as [number, number, number], from: [-1.03, -0.78, 0] as [number, number, number] },
            ].map((nb, i) => (
              <group key={i}>
                <Line
                  points={[nb.from, nb.pos]}
                  color='#facc15'
                  lineWidth={2}
                  dashed
                  dashSize={0.12}
                  gapSize={0.08}
                />
                <mesh position={nb.pos}>
                  <sphereGeometry args={[0.3, 20, 20]} />
                  <meshStandardMaterial color={CPK.O} transparent opacity={0.85} />
                </mesh>
                <mesh position={[nb.pos[0] + (i === 0 ? 0.52 : -0.52), nb.pos[1] - 0.36, 0]}>
                  <sphereGeometry args={[0.18, 16, 16]} />
                  <meshStandardMaterial color={CPK.H} transparent opacity={0.85} />
                </mesh>
                <Html
                  position={[
                    (nb.from[0] + nb.pos[0]) / 2,
                    (nb.from[1] + nb.pos[1]) / 2 + 0.2,
                    0,
                  ]}
                  center
                >
                  <span className='text-[9px] font-bold px-1 rounded bg-amber-950/90 border border-amber-400/40 text-amber-300 whitespace-nowrap'>
                    LK Hydrogen (O···H)
                  </span>
                </Html>
              </group>
            ))}
          </group>
        )}
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: VseprProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 1.0, 5.6], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
