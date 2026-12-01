'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface AlkeneProps {
  p1?: number; // 1: Cộng Br2, 2: Trùng hợp PE
  p2?: number; // 0..100 progress %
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
      <cylinderGeometry args={[0.055, 0.055, len, 14]} />
      <meshStandardMaterial color={color} roughness={0.3} />
    </mesh>
  );
}

function BromineAddition({ progress }: { progress: number }) {
  const t = progress / 100; // 0 -> 1
  const piOpacity = Math.max(0, 0.45 * (1 - t * 1.4));
  const brApproachY = THREE.MathUtils.lerp(1.55, 0.85, Math.min(1, t * 1.3));
  const brSpreadX = THREE.MathUtils.lerp(0.38, 0.78, Math.max(0, (t - 0.35) / 0.65));
  const hBendY = THREE.MathUtils.lerp(0, -0.45, t);
  const solutionColor = new THREE.Color('#c2410c').lerp(new THREE.Color('#e0f2fe'), t);

  return (
    <group>
      {/* Translucent reaction beaker showing Br2 water decolorization */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[2.3, 2.3, 2.7, 36]} />
        <meshPhysicalMaterial color='#e2e8f0' transparent opacity={0.14} roughness={0.1} />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[2.22, 2.22, 1.9, 32]} />
        <meshStandardMaterial color={solutionColor} transparent opacity={0.28} />
      </mesh>

      {/* Ethylene -> 1,2-dibromoethane */}
      <group position={[0, -0.15, 0]}>
        <Bond start={[-0.7, 0, 0]} end={[0.7, 0, 0]} />
        {piOpacity > 0.02 && (
          <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.14, 1.1, 8, 16]} />
            <meshPhysicalMaterial color='#ec4899' transparent opacity={piOpacity} />
          </mesh>
        )}

        {/* Two Carbons */}
        {[-0.7, 0.7].map((cx, i) => (
          <group key={i}>
            <mesh position={[cx, 0, 0]}>
              <sphereGeometry args={[0.32, 24, 24]} />
              <meshStandardMaterial color='#475569' roughness={0.28} />
            </mesh>
            {/* Two Hydrogens per C */}
            {[-0.65, 0.65].map((hz, j) => {
              const hx = cx + (cx < 0 ? -0.58 : 0.58);
              return (
                <group key={j}>
                  <Bond start={[cx, 0, 0]} end={[hx, hBendY, hz]} />
                  <mesh position={[hx, hBendY, hz]}>
                    <sphereGeometry args={[0.18, 16, 16]} />
                    <meshStandardMaterial color='#f8fafc' />
                  </mesh>
                </group>
              );
            })}
          </group>
        ))}

        {/* Br2 molecule -> attaching to C1 & C2 */}
        {t < 0.45 && (
          <Bond start={[-brSpreadX, brApproachY, 0]} end={[brSpreadX, brApproachY, 0]} color='#b45309' />
        )}
        {t >= 0.45 && (
          <>
            <Bond start={[-0.7, 0, 0]} end={[-brSpreadX, brApproachY, 0]} color='#d97706' />
            <Bond start={[0.7, 0, 0]} end={[brSpreadX, brApproachY, 0]} color='#d97706' />
          </>
        )}
        {[-brSpreadX, brSpreadX].map((bx, i) => (
          <group key={i} position={[bx, brApproachY, 0]}>
            <mesh>
              <sphereGeometry args={[0.34, 24, 24]} />
              <meshStandardMaterial color='#b45309' roughness={0.25} />
            </mesh>
            <Html position={[0, 0.44, 0]} center>
              <span className='text-[10px] font-bold px-1 rounded bg-amber-950/90 text-amber-300'>
                Br
              </span>
            </Html>
          </group>
        ))}
      </group>

      <Html position={[0, 2.3, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {t < 0.45
            ? `C₂H₄ + Br₂ (nâu đỏ) → Đang tấn công liên kết π (${progress}%)`
            : t < 0.9
            ? `Đứt liên kết π → Cộng hợp 2 nguyên tử Br (${progress}%)`
            : 'Sản phẩm: 1,2-dibromoethane (CH₂Br–CH₂Br) — Dung dịch Br₂ mất màu hoàn toàn!'}
        </div>
      </Html>
    </group>
  );
}

function PolymerChain({ progress }: { progress: number }) {
  const t = progress / 100;
  const units = 4;
  return (
    <group>
      {Array.from({ length: units }).map((_, i) => {
        const baseX = (i - 1.5) * 1.45;
        const targetX = (i - 1.5) * 1.1;
        const cx = THREE.MathUtils.lerp(baseX, targetX, t);
        const yOff = i % 2 === 0 ? 0.18 : -0.18;
        const c1: [number, number, number] = [cx - 0.3, yOff, 0];
        const c2: [number, number, number] = [cx + 0.3, -yOff, 0];
        return (
          <group key={i}>
            <Bond start={c1} end={c2} />
            {t < 0.5 && (
              <mesh position={[cx, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.08, 0.45, 6, 12]} />
                <meshPhysicalMaterial color='#ec4899' transparent opacity={0.5 * (1 - t * 2)} />
              </mesh>
            )}
            {t >= 0.5 && i < units - 1 && (
              <Bond
                start={c2}
                end={[THREE.MathUtils.lerp((i - 0.5) * 1.45, (i - 0.5) * 1.1, t) - 0.3, -yOff, 0]}
                color='#38bdf8'
              />
            )}
            {[c1, c2].map((cPos, k) => (
              <group key={k}>
                <mesh position={cPos}>
                  <sphereGeometry args={[0.24, 20, 20]} />
                  <meshStandardMaterial color='#475569' />
                </mesh>
                {[-0.4, 0.4].map((hz, m) => (
                  <mesh key={m} position={[cPos[0], cPos[1] + (k === 0 ? 0.4 : -0.4), hz * 0.7]}>
                    <sphereGeometry args={[0.13, 14, 14]} />
                    <meshStandardMaterial color='#f8fafc' />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        );
      })}
      <Html position={[0, 2.3, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-sky-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {t < 0.5
            ? `Các monomer C₂H₄ tự do trước trùng hợp (${progress}%)`
            : `Phản ứng trùng hợp: n CH₂=CH₂ → (–CH₂–CH₂–)ₙ Polyethylene (PE) (${progress}%)`}
        </div>
      </Html>
    </group>
  );
}

function Sim({ p1 = 1, p2 = 50, paused = false }: AlkeneProps) {
  const grp = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!paused && grp.current) grp.current.rotation.y += d * 0.25;
  });

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />
      <group ref={grp}>
        {p1 === 1 ? <BromineAddition progress={p2} /> : <PolymerChain progress={p2} />}
      </group>
      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: AlkeneProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 1.0, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
