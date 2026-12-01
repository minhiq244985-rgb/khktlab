'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

interface MicelleProps {
  p1?: number; // Nồng độ xà phòng (%) 10..100
  p2?: number; // Nhiệt độ nước (°C) 20..80
  paused?: boolean;
}

function Surfactant({
  dir,
  embeddedRatio,
  tempFactor,
  idx,
  paused,
}: {
  dir: THREE.Vector3;
  embeddedRatio: number;
  tempFactor: number;
  idx: number;
  paused: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
    [dir]
  );

  useFrame(({ clock }) => {
    if (!ref.current || paused) return;
    const t = clock.getElapsedTime() * tempFactor;
    const wobble = Math.sin(t * 2.5 + idx) * 0.06;
    const dist = THREE.MathUtils.lerp(2.2, 0.92, embeddedRatio) + wobble;
    ref.current.position.copy(dir).multiplyScalar(dist);
  });

  return (
    <group ref={ref} quaternion={quat}>
      {/* Hydrophobic hydrocarbon tail (points inward to oil) */}
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.56, 10]} />
        <meshStandardMaterial color='#fbbf24' roughness={0.35} />
      </mesh>
      {/* Hydrophilic carboxylate head -COO- (points outward to water) */}
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color='#38bdf8' emissive='#0284c7' emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}

function Sim({ p1 = 80, p2 = 40, paused = false }: MicelleProps) {
  const micelleRef = useRef<THREE.Group>(null);
  const count = Math.max(4, Math.round((p1 / 100) * 26));
  const embeddedRatio = Math.min(1, p1 / 75);
  const tempFactor = 0.6 + (p2 - 20) / 40;

  const directions = useMemo(() => {
    const dirs: THREE.Vector3[] = [];
    const total = 26;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      dirs.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize());
    }
    return dirs;
  }, []);

  useFrame(({ clock }, d) => {
    if (!micelleRef.current || paused) return;
    micelleRef.current.rotation.y += d * 0.35 * tempFactor;
    // Lift oil droplet off the fabric surface as micelle forms
    const liftY = THREE.MathUtils.lerp(-0.95, 0.25, embeddedRatio);
    micelleRef.current.position.y = liftY + Math.sin(clock.getElapsedTime() * 1.8) * 0.06;
  });

  const statusText =
    p1 < 40
      ? 'Nồng độ thấp: Vết dầu vẫn bám chặt trên bề mặt vải'
      : p1 < 75
      ? 'Đang tạo hạt Micelle: Đuôi kị nước cắm vào dầu, đầu ưa nước hướng ra nước'
      : 'Micelle hoàn chỉnh: Vết dầu được nhũ tương hóa và cuốn trôi khỏi vải!';

  return (
    <group>
      <color attach='background' args={['#081020']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <Grid position={[0, -2.0, 0]} infiniteGrid cellColor='#1e293b' sectionColor='#334155' />

      <Html position={[0, 2.35, 0]} center>
        <div className='px-4 py-1.5 rounded-xl bg-slate-950/90 border border-pink-400/50 text-xs font-bold text-white whitespace-nowrap shadow-lg'>
          {statusText} • {p2}°C
        </div>
      </Html>

      {/* Water beaker */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[2.3, 2.3, 3.0, 36]} />
        <meshPhysicalMaterial color='#bae6fd' transparent opacity={0.14} roughness={0.1} />
      </mesh>
      {/* Fabric surface */}
      <mesh position={[0, -1.45, 0]}>
        <boxGeometry args={[3.4, 0.22, 2.6]} />
        <meshStandardMaterial color='#475569' roughness={0.85} />
      </mesh>
      <Html position={[0, -1.72, 1.2]} center>
        <span className='text-[10px] font-semibold text-slate-300 bg-slate-950/80 px-2 py-0.5 rounded'>
          Bề mặt sợi vải
        </span>
      </Html>

      {/* Oil droplet + Surfactant Micelle */}
      <group ref={micelleRef} position={[0, 0.2, 0]}>
        <mesh>
          <sphereGeometry args={[0.62, 28, 28]} />
          <meshStandardMaterial color='#ca8a04' roughness={0.25} />
        </mesh>
        {directions.slice(0, count).map((dir, i) => (
          <Surfactant
            key={i}
            dir={dir}
            embeddedRatio={embeddedRatio}
            tempFactor={tempFactor}
            idx={i}
            paused={paused}
          />
        ))}
        <Html position={[1.45, 0.45, 0]} center>
          <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950/90 border border-sky-400/50 text-sky-300 whitespace-nowrap'>
            Đầu ưa nước (−COO⁻)
          </span>
        </Html>
        <Html position={[1.35, -0.35, 0]} center>
          <span className='text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-amber-300 whitespace-nowrap'>
            Đuôi kị nước (gốc R−)
          </span>
        </Html>
      </group>

      <OrbitControls enableDamping />
      <Environment files='/hdri/dikhololo_night_1k.hdr' />
    </group>
  );
}

export default function Scene(props: MicelleProps) {
  return (
    <div className='w-full h-full bg-[#081020]'>
      <Canvas camera={{ position: [0, 1.0, 5.8], fov: 45 }} dpr={[1, 2]}>
        <Sim {...props} />
      </Canvas>
    </div>
  );
}
