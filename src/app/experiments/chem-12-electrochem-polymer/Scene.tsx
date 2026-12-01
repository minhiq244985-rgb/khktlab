"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, Line } from "@react-three/drei";
import * as THREE from "three";

export const E0_TABLE: Record<string, number> = {
  Mg: -2.356,
  Zn: -0.763,
  Fe: -0.44,
  Cu: 0.34,
  Ag: 0.799,
};

interface SceneProps {
  mode: "galvanic" | "electrolysis";
  anodeMetal: "Zn" | "Fe" | "Mg";
  cathodeMetal: "Cu" | "Ag";
  currentA: number;
  timeMin: number;
}

function ElectronFlow() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    for (let i = 0; i < 4; i++) {
      const m = refs.current[i];
      if (!m) continue;
      const t = (clock.getElapsedTime() * 0.45 + i * 0.25) % 1;
      m.position.x = -1.5 + t * 3.0;
    }
  });
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[-1.5, 2.05, 0]}
        >
          <sphereGeometry args={[0.08, 14, 14]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.95} />
        </mesh>
      ))}
    </group>
  );
}

function SaltBridgeIons() {
  const kRef = useRef<THREE.Mesh>(null);
  const no3Ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = (clock.getElapsedTime() * 0.4) % 1;
    if (kRef.current) kRef.current.position.x = -0.8 + t * 1.6;
    if (no3Ref.current) no3Ref.current.position.x = 0.8 - t * 1.6;
  });
  return (
    <group position={[0, 0.95, 0]}>
      <mesh ref={kRef}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
      </mesh>
      <mesh ref={no3Ref}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#fb7185" emissive="#e11d48" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

function ElectrolysisParticles({ currentA }: { currentA: number }) {
  const cuRefs = useRef<(THREE.Mesh | null)[]>([]);
  const o2Refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const speed = 0.35 + currentA * 0.18;
    for (let i = 0; i < 4; i++) {
      const cu = cuRefs.current[i];
      if (cu) {
        const u = (clock.getElapsedTime() * speed + i * 0.25) % 1;
        cu.position.x = 0.3 - u * 1.15;
        cu.position.y = -0.7 + i * 0.32;
      }
      const o2 = o2Refs.current[i];
      if (o2) {
        const u = (clock.getElapsedTime() * speed * 1.2 + i * 0.25) % 1;
        o2.position.x = 0.95 + Math.sin(u * 8 + i) * 0.08;
        o2.position.y = -0.8 + u * 1.7;
      }
    }
  });
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              cuRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
          </mesh>
          <mesh
            ref={(el) => {
              o2Refs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.75} roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Scene({ mode, anodeMetal, cathodeMetal, currentA, timeMin }: SceneProps) {
  const ePin = E0_TABLE[cathodeMetal] - E0_TABLE[anodeMetal];
  const mCu = (64 * currentA * timeMin * 60) / (2 * 96500);

  return (
    <div className="w-full h-full bg-[#060913]">
      <Canvas camera={{ position: [0, 1.3, 6.6], fov: 44 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={1.4} />

        {mode === "galvanic" ? (
          <group position={[0, -0.35, 0]}>
            {/* Anode beaker */}
            <mesh position={[-1.5, -0.3, 0]}>
              <cylinderGeometry args={[0.9, 0.9, 2.1, 32]} />
              <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.22} roughness={0.08} />
            </mesh>
            <mesh position={[-1.5, -0.6, 0]}>
              <cylinderGeometry args={[0.85, 0.85, 1.4, 32]} />
              <meshStandardMaterial color="#93c5fd" transparent opacity={0.45} />
            </mesh>
            <mesh position={[-1.5, 0.25, 0]}>
              <boxGeometry args={[0.26, 2.2, 0.08]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
            </mesh>
            <Html position={[-1.5, -1.6, 0]} center>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-950/90 border border-sky-400/50 text-sky-300 whitespace-nowrap">
                Anode (−): {anodeMetal} → {anodeMetal}²⁺ + 2e⁻
              </span>
            </Html>

            {/* Cathode beaker */}
            <mesh position={[1.5, -0.3, 0]}>
              <cylinderGeometry args={[0.9, 0.9, 2.1, 32]} />
              <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.22} roughness={0.08} />
            </mesh>
            <mesh position={[1.5, -0.6, 0]}>
              <cylinderGeometry args={[0.85, 0.85, 1.4, 32]} />
              <meshStandardMaterial
                color={cathodeMetal === "Cu" ? "#38bdf8" : "#cbd5e1"}
                transparent
                opacity={0.52}
              />
            </mesh>
            <mesh position={[1.5, 0.25, 0]}>
              <boxGeometry args={[0.28, 2.2, 0.08]} />
              <meshStandardMaterial
                color={cathodeMetal === "Cu" ? "#ea580c" : "#e2e8f0"}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
            <Html position={[1.5, -1.6, 0]} center>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-orange-950/90 border border-orange-400/50 text-orange-300 whitespace-nowrap">
                Cathode (+): {cathodeMetal}ⁿ⁺ + ne⁻ → {cathodeMetal}
              </span>
            </Html>

            {/* Salt Bridge + Ion Migration */}
            <Line
              points={[
                [-1.0, -0.2, 0],
                [-1.0, 0.95, 0],
                [1.0, 0.95, 0],
                [1.0, -0.2, 0],
              ]}
              color="#f8fafc"
              lineWidth={10}
            />
            <SaltBridgeIons />
            <Html position={[0, 1.18, 0]} center>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900/90 text-slate-200 whitespace-nowrap">
                Cầu muối KNO₃ (K⁺ →, ← NO₃⁻)
              </span>
            </Html>

            {/* External Wire + Voltmeter */}
            <Line
              points={[
                [-1.5, 1.35, 0],
                [-1.5, 2.05, 0],
                [1.5, 2.05, 0],
                [1.5, 1.35, 0],
              ]}
              color="#fbbf24"
              lineWidth={2.5}
            />
            <ElectronFlow />
            <mesh position={[0, 2.05, 0]}>
              <boxGeometry args={[0.95, 0.48, 0.25]} />
              <meshStandardMaterial color="#0f172a" metalness={0.4} />
            </mesh>
            <Html position={[0, 2.05, 0.16]} center>
              <span className="text-xs font-mono font-bold text-amber-300 whitespace-nowrap">
                {ePin.toFixed(3)} V
              </span>
            </Html>

            <Html position={[0, 2.68, 0]} center>
              <div className="px-4 py-1.5 rounded-full bg-slate-950/90 border border-amber-400/50 text-xs font-bold text-amber-300 whitespace-nowrap">
                Pin Galvani {anodeMetal} – {cathodeMetal} • E°pin = {ePin.toFixed(3)} V (e⁻ chạy Anode → Cathode)
              </div>
            </Html>
          </group>
        ) : (
          <group position={[0, -0.3, 0]}>
            <mesh position={[0, -0.3, 0]}>
              <boxGeometry args={[3.4, 2.2, 1.8]} />
              <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.22} roughness={0.08} />
            </mesh>
            {/* Cathode (-) with Cu deposit */}
            <mesh position={[-0.95, 0.2, 0]}>
              <boxGeometry args={[0.24 + Math.min(0.28, mCu * 0.15), 2.3, 0.8]} />
              <meshStandardMaterial color="#ea580c" metalness={0.75} roughness={0.25} />
            </mesh>
            <Html position={[-0.95, 1.55, 0]} center>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-950/90 text-orange-300 whitespace-nowrap">
                Cathode (−): Cu²⁺ + 2e⁻ → Cu↓
              </span>
            </Html>
            {/* Anode (+) graphite with O2 bubbles */}
            <mesh position={[0.95, 0.2, 0]}>
              <boxGeometry args={[0.22, 2.3, 0.8]} />
              <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
            </mesh>
            <Html position={[0.95, 1.55, 0]} center>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950/90 text-sky-300 whitespace-nowrap">
                Anode (+): 2H₂O → O₂↑ + 4H⁺ + 4e⁻
              </span>
            </Html>
            <ElectrolysisParticles currentA={currentA} />
            <Html position={[0, 2.25, 0]} center>
              <div className="px-4 py-1.5 rounded-full bg-slate-950/90 border border-pink-400/50 text-xs font-bold text-pink-200 whitespace-nowrap">
                Điện phân CuSO₄ (I = {currentA.toFixed(1)} A, t = {timeMin} phút) • m(Cu) = {mCu.toFixed(3)} g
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
