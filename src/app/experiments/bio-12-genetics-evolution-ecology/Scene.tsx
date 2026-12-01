"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, Line } from "@react-three/drei";
import * as THREE from "three";

interface SceneProps {
  mode: "operon" | "ecology";
  hasLactose: boolean;
  producerEnergy: number;
}

function OperonModel({ hasLactose }: { hasLactose: boolean }) {
  const rnaPolRef = useRef<THREE.Mesh>(null);
  const mrnaRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!rnaPolRef.current) return;
    const t = clock.getElapsedTime();
    if (hasLactose) {
      const u = (t * 0.25) % 1;
      rnaPolRef.current.position.x = THREE.MathUtils.lerp(-2.2, 2.0, u);
      if (mrnaRef.current) {
        mrnaRef.current.scale.x = Math.max(0.05, u * 3.0);
        mrnaRef.current.position.x = -0.8 + (u * 3.0) / 2;
      }
    } else {
      rnaPolRef.current.position.x = -2.2 + Math.sin(t * 4) * 0.05;
    }
  });

  return (
    <group>
      {[
        { name: "P", x: -2.2, color: "#38bdf8", w: 0.7 },
        { name: "O", x: -1.35, color: "#f59e0b", w: 0.7 },
        { name: "lacZ", x: -0.35, color: "#10b981", w: 1.0 },
        { name: "lacY", x: 0.8, color: "#34d399", w: 1.0 },
        { name: "lacA", x: 1.95, color: "#6ee7b7", w: 1.0 },
      ].map((seg) => (
        <group key={seg.name} position={[seg.x, 0, 0]}>
          <mesh>
            <boxGeometry args={[seg.w, 0.36, 0.36]} />
            <meshStandardMaterial color={seg.color} />
          </mesh>
          <Html position={[0, -0.45, 0]} center>
            <span className="text-[11px] font-bold text-white">{seg.name}</span>
          </Html>
        </group>
      ))}

      {/* Repressor + Allolactose */}
      <group position={hasLactose ? [-1.35, 1.25, 0.45] : [-1.35, 0.42, 0]}>
        <mesh>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshStandardMaterial color="#f43f5e" />
        </mesh>
        {hasLactose && (
          <mesh position={[0.28, 0.08, 0.15]}>
            <sphereGeometry args={[0.14, 14, 14]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.6} />
          </mesh>
        )}
      </group>

      {/* RNA Polymerase */}
      <mesh ref={rnaPolRef} position={[-2.2, 0.5, 0]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshPhysicalMaterial color="#a855f7" transparent opacity={0.88} />
      </mesh>

      {hasLactose && (
        <mesh ref={mrnaRef} position={[0, -0.9, 0]}>
          <boxGeometry args={[1, 0.12, 0.12]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.5} />
        </mesh>
      )}

      <Html position={[0, 2.15, 0]} center>
        <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-emerald-400/40 text-xs font-bold text-white whitespace-nowrap">
          {hasLactose
            ? "CÓ Lactose: Allolactose bất hoạt Protein ức chế → RNA Polymerase phiên mã Z, Y, A"
            : "KHÔNG Lactose: Protein ức chế bám vùng O → Ngăn cản phiên mã"}
        </div>
      </Html>
    </group>
  );
}

export default function Scene({ mode, hasLactose, producerEnergy }: SceneProps) {
  return (
    <div className="w-full h-full bg-[#060913]">
      <Canvas camera={{ position: [0, 1.1, 6.4], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={1.3} />

        {mode === "operon" ? (
          <OperonModel hasLactose={hasLactose} />
        ) : (
          <group position={[0, -1.2, 0]}>
            {[
              { level: "Bậc 1: Sinh vật sản xuất", energy: producerEnergy, w: 3.6, y: 0, color: "#10b981" },
              { level: "Bậc 2: Tiêu thụ bậc 1", energy: producerEnergy * 0.1, w: 2.5, y: 0.72, color: "#38bdf8" },
              { level: "Bậc 3: Tiêu thụ bậc 2", energy: producerEnergy * 0.01, w: 1.6, y: 1.44, color: "#a855f7" },
              { level: "Bậc 4: Tiêu thụ bậc 3", energy: producerEnergy * 0.001, w: 0.9, y: 2.16, color: "#f59e0b" },
            ].map((tier, idx) => (
              <group key={tier.level} position={[0, tier.y, 0]}>
                <mesh>
                  <boxGeometry args={[tier.w, 0.58, 1.4]} />
                  <meshStandardMaterial color={tier.color} />
                </mesh>
                {idx < 3 && (
                  <Line
                    points={[[tier.w * 0.45, 0.25, 0], [tier.w * 0.65, 0.55, 0]]}
                    color="#fb7185"
                    lineWidth={2}
                    dashed
                    dashSize={0.08}
                    gapSize={0.05}
                  />
                )}
                <Html position={[0, 0, 0.85]} center>
                  <div className="px-2 py-0.5 rounded bg-slate-950/85 text-[11px] font-semibold text-white whitespace-nowrap">
                    {tier.level}: {tier.energy.toLocaleString("vi-VN")} kcal
                  </div>
                </Html>
              </group>
            ))}
            <Html position={[0, 3.25, 0]} center>
              <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-sky-400/40 text-xs font-bold text-sky-200 whitespace-nowrap">
                Tháp năng lượng sinh thái • Hiệu suất 10% (90% thất thoát qua hô hấp & nhiệt)
              </div>
            </Html>
          </group>
        )}

        <OrbitControls enableDamping />
        <Environment files="/hdri/dikhololo_night_1k.hdr" />
      </Canvas>
    </div>
  );
}
