"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, Line } from "@react-three/drei";
import * as THREE from "three";

interface SceneProps {
  lightLux: number;
  co2Ppm: number;
  heartRate: number;
}

function MetabolismModel({ lightLux, co2Ppm, heartRate }: SceneProps) {
  const o2Ref = useRef<THREE.Group>(null);
  const co2Ref = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Mesh>(null);
  const photoRate = Math.min(100, Math.round((lightLux / 100) * (co2Ppm / 600) * 100));

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (o2Ref.current) {
      o2Ref.current.position.y = ((t * (0.35 + photoRate / 70)) % 2.0) - 0.4;
    }
    if (co2Ref.current) {
      co2Ref.current.position.x = -2.0 + ((t * 0.55) % 1.3);
    }
    if (heartRef.current) {
      const s = 1 + Math.pow(Math.sin(t * (heartRate / 60) * Math.PI), 6) * 0.22;
      heartRef.current.scale.set(s, s * 1.15, s);
    }
  });

  return (
    <group>
      {/* Chloroplast outer double membrane cutaway */}
      <group position={[-0.65, -0.1, 0]}>
        <mesh scale={[1.65, 0.85, 1.05]}>
          <sphereGeometry args={[1.25, 32, 32]} />
          <meshPhysicalMaterial color="#10b981" transparent opacity={0.32} roughness={0.2} />
        </mesh>

        {/* Thylakoid Grana stacks */}
        {[-0.85, 0, 0.85].map((x, colIdx) => (
          <group key={colIdx} position={[x, -0.15, 0]}>
            {[0, 0.22, 0.44].map((y, rowIdx) => (
              <mesh key={rowIdx} position={[0, y, 0]}>
                <cylinderGeometry args={[0.34, 0.34, 0.13, 24]} />
                <meshStandardMaterial color="#059669" />
              </mesh>
            ))}
          </group>
        ))}

        {/* Photon light rays */}
        {[-0.6, 0, 0.6].map((x, i) => (
          <Line
            key={i}
            points={[
              [x - 0.35, 1.65, 0],
              [x, 0.35, 0],
            ]}
            color="#facc15"
            lineWidth={1 + (lightLux / 100) * 2.5}
            dashed
            dashSize={0.14}
            gapSize={0.08}
          />
        ))}

        {/* CO2 intake molecules */}
        <group ref={co2Ref}>
          {[-0.2, 0.25].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0.45]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>

        {/* Rising O2 bubbles */}
        <group ref={o2Ref}>
          {[-0.65, 0.1, 0.75].map((x, idx) => (
            <mesh key={idx} position={[x, 0.6 + idx * 0.2, 0.25]}>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.65} />
            </mesh>
          ))}
        </group>

        <Html position={[0, -1.45, 0]} center>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 text-emerald-200 whitespace-nowrap">
            Lục lạp: Pha sáng (H₂O → O₂↑) & Chu trình Calvin ({co2Ppm} ppm CO₂)
          </span>
        </Html>
      </group>

      {/* Beating Heart indicator on right */}
      <group position={[2.25, 0, 0]}>
        <mesh ref={heartRef}>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshStandardMaterial color="#e11d48" emissive="#be123c" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>
        <Html position={[0, -1.05, 0]} center>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 border border-rose-400/50 text-rose-200 whitespace-nowrap">
            Tim tuần hoàn: {heartRate} l/p
          </span>
        </Html>
      </group>

      <Html position={[0, 2.2, 0]} center>
        <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-emerald-400/40 text-xs font-bold text-emerald-200 whitespace-nowrap">
          Cường độ quang hợp: {photoRate}% • Lưu lượng tim: {((heartRate * 70) / 1000).toFixed(2)} L/phút
        </div>
      </Html>
    </group>
  );
}

export default function Scene(props: SceneProps) {
  return (
    <div className="w-full h-full bg-[#060913]">
      <Canvas camera={{ position: [0.2, 1.0, 6.2], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.4 + props.lightLux / 120} />
        <directionalLight position={[4, 7, 5]} intensity={0.6 + props.lightLux / 60} color="#fef08a" />
        <MetabolismModel {...props} />
        <OrbitControls enableDamping />
        <Environment files="/hdri/dikhololo_night_1k.hdr" />
      </Canvas>
    </div>
  );
}
