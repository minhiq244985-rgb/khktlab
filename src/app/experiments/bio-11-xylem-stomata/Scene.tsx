'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface XylemProps {
  p1?: number; // Cường độ ánh sáng (%) 0..100
  p2?: number; // Độ ẩm đất (%) 10..100
  paused?: boolean;
}

function Sim({ p1 = 70, p2 = 80, paused = false }: XylemProps) {
  const waterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const vaporRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Stomatal aperture opens with light & sufficient soil moisture
  const aperture = Math.max(0.05, Math.min(1, (p1 / 100) * (p2 / 85)));
  const flowRate = Math.round(aperture * 100);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    const speed = 0.25 + aperture * 1.1;

    // Water + mineral ions rising inside xylem vessel
    for (let i = 0; i < 10; i++) {
      const m = waterRefs.current[i];
      if (!m) continue;
      const u = (t * speed + i * 0.1) % 1;
      m.position.y = -1.65 + u * 2.55;
      m.position.x = Math.sin(u * 10 + i) * 0.22;
      m.position.z = Math.cos(u * 10 + i) * 0.22;
    }

    // Transpiration vapor escaping through stomata
    for (let j = 0; j < 6; j++) {
      const v = vaporRefs.current[j];
      if (!v) continue;
      const u = (t * speed * 1.1 + j * 0.16) % 1;
      v.position.y = 1.2 + u * 1.15;
      v.position.x = Math.sin(u * 6 + j) * (0.15 + u * 0.45);
      v.scale.setScalar(aperture > 0.12 ? 0.8 + u * 0.5 : 0.01);
    }
  });

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.45 + (p1 / 100) * 0.65} />
      <directionalLight position={[5, 8, 6]} intensity={0.7 + (p1 / 100) * 1.1} color='#fef08a' />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/50 text-xs text-white whitespace-nowrap shadow-lg flex items-center gap-3'>
          <span className='font-bold text-emerald-300'>Mạch gỗ Xylem & Khí khổng</span>
          <span>
            Ánh sáng: <b className='text-amber-300'>{p1}%</b>
          </span>
          <span>
            Độ ẩm đất: <b className='text-sky-300'>{p2}%</b>
          </span>
          <span>
            Độ mở khí khổng & Dòng hút: <b className='text-emerald-300'>{flowRate}%</b>
          </span>
        </div>
      </Html>

      {/* Soil layer at bottom */}
      <mesh position={[0, -1.75, 0]}>
        <cylinderGeometry args={[1.65, 1.75, 0.48, 32]} />
        <meshStandardMaterial color={p2 > 45 ? '#3b2f2f' : '#785a3c'} roughness={0.9} />
      </mesh>
      <Html position={[1.45, -1.75, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950/85 text-sky-300 whitespace-nowrap'>
          Rễ hút nước & ion khoáng ({p2}% ẩm)
        </span>
      </Html>

      {/* Cutaway Xylem Vessel with spiral lignin rings */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 2.5, 28, 1, true]} />
        <meshPhysicalMaterial
          color='#d97706'
          transparent
          opacity={0.28}
          roughness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[-1.2, -0.75, -0.3, 0.15, 0.6].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.57, 0.04, 10, 28]} />
          <meshStandardMaterial color='#b45309' />
        </mesh>
      ))}
      <Html position={[-1.4, -0.35, 0]} center>
        <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-200 whitespace-nowrap'>
          Ống mạch gỗ Xylem (lực liên kết & bám dính)
        </span>
      </Html>

      {/* Rising water (blue) and mineral ions (amber) */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            waterRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[i % 3 === 0 ? 0.095 : 0.12, 14, 14]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? '#facc15' : '#38bdf8'}
            emissive={i % 3 === 0 ? '#ca8a04' : '#0284c7'}
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}

      {/* Leaf Surface + Two Guard Cells forming Stomata */}
      <group position={[0, 1.05, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 1.8, 32]} />
          <meshStandardMaterial color='#15803d' side={THREE.DoubleSide} transparent opacity={0.65} />
        </mesh>
        {/* Left & Right Kidney Guard Cells */}
        <mesh position={[-0.22 - aperture * 0.28, 0.08, 0]} scale={[0.48, 0.4, 1.15]}>
          <sphereGeometry args={[0.55, 22, 22]} />
          <meshStandardMaterial color='#22c55e' roughness={0.3} />
        </mesh>
        <mesh position={[0.22 + aperture * 0.28, 0.08, 0]} scale={[0.48, 0.4, 1.15]}>
          <sphereGeometry args={[0.55, 22, 22]} />
          <meshStandardMaterial color='#22c55e' roughness={0.3} />
        </mesh>
        <Html position={[1.45, 0.15, 0]} center>
          <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 text-emerald-200 whitespace-nowrap'>
            {aperture > 0.25 ? 'Khí khổng MỞ → Thoát hơi nước tạo lực hút' : 'Khí khổng ĐÓNG → Hạn chế mất nước'}
          </span>
        </Html>
      </group>

      {/* Water vapor bubbles escaping above stomata */}
      {Array.from({ length: 6 }).map((_, j) => (
        <mesh
          key={j}
          ref={(el) => {
            vaporRefs.current[j] = el;
          }}
        >
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshPhysicalMaterial color='#bae6fd' transparent opacity={0.55} />
        </mesh>
      ))}

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: XylemProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 0.9, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
