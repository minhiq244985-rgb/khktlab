"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, Line } from "@react-three/drei";
import * as THREE from "three";

interface SceneProps {
  mode: "equilibrium" | "titration";
  naohVol: number;
  eqTemp: number;
  eqPressure: number;
}

export function calcTitrationPH(naohVol: number) {
  const cAcid = 0.1;
  const vAcid = 20.0;
  const cBase = 0.1;
  const nH = cAcid * vAcid;
  const nOH = cBase * naohVol;
  const vTotal = vAcid + naohVol;

  if (Math.abs(nH - nOH) < 1e-4) return 7.0;
  if (nH > nOH) {
    const hConc = (nH - nOH) / vTotal;
    return -Math.log10(hConc);
  } else {
    const ohConc = (nOH - nH) / vTotal;
    return 14 + Math.log10(ohConc);
  }
}

function FallingDrop({ active }: { active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current || !active) return;
    const t = (clock.getElapsedTime() * 1.4) % 1;
    ref.current.position.y = 0.18 - t * 1.4;
  });
  if (!active) return null;
  return (
    <mesh ref={ref} position={[0, 0.18, 0]}>
      <sphereGeometry args={[0.055, 12, 12]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} />
    </mesh>
  );
}

function GasEquilibriumMolecules({ eqTemp, eqPressure }: { eqTemp: number; eqPressure: number }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  // Higher T shifts toward 2NO2 (brown); higher P shifts toward N2O4 (colorless dimer)
  const no2Fraction = Math.min(0.92, Math.max(0.12, 0.48 * (0.55 + eqTemp / 110) * (1.25 / eqPressure)));
  const totalParticles = 18;
  const no2Count = Math.round(totalParticles * no2Fraction);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = 0.7 + eqTemp / 55;
    for (let i = 0; i < totalParticles; i++) {
      const g = refs.current[i];
      if (!g) continue;
      const r = 0.45 + (i % 4) * 0.24;
      g.position.x = Math.sin(t * speed + i * 1.3) * r;
      g.position.y = Math.cos(t * speed * 0.9 + i * 1.7) * r;
      g.position.z = Math.sin(t * speed * 0.8 + i * 2.1) * r;
      g.rotation.y += 0.02 * speed;
    }
  });

  return (
    <group>
      {Array.from({ length: totalParticles }).map((_, i) => {
        const isNO2 = i < no2Count;
        return (
          <group
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
          >
            {isNO2 ? (
              /* NO2 monomer: N + 2 O (brown-red) */
              <group>
                <mesh>
                  <sphereGeometry args={[0.08, 12, 12]} />
                  <meshStandardMaterial color="#b45309" />
                </mesh>
                <mesh position={[0.09, 0.05, 0]}>
                  <sphereGeometry args={[0.065, 10, 10]} />
                  <meshStandardMaterial color="#ef4444" />
                </mesh>
                <mesh position={[-0.09, 0.05, 0]}>
                  <sphereGeometry args={[0.065, 10, 10]} />
                  <meshStandardMaterial color="#ef4444" />
                </mesh>
              </group>
            ) : (
              /* N2O4 dimer: colorless/pale silver */
              <group>
                <mesh position={[-0.08, 0, 0]}>
                  <sphereGeometry args={[0.085, 12, 12]} />
                  <meshStandardMaterial color="#cbd5e1" />
                </mesh>
                <mesh position={[0.08, 0, 0]}>
                  <sphereGeometry args={[0.085, 12, 12]} />
                  <meshStandardMaterial color="#cbd5e1" />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

export default function Scene({ mode, naohVol, eqTemp, eqPressure }: SceneProps) {
  const pH = useMemo(() => calcTitrationPH(naohVol), [naohVol]);

  const flaskColor = useMemo(() => {
    if (pH < 8.2) return "#bae6fd";
    if (pH < 9.5) return "#f9a8d4";
    return "#ec4899";
  }, [pH]);

  const brownRatio = useMemo(() => {
    const tempFactor = eqTemp / 100;
    const pressFactor = 1 / eqPressure;
    return Math.min(0.68, Math.max(0.1, 0.35 * (0.6 + tempFactor) * pressFactor));
  }, [eqTemp, eqPressure]);

  // 3D titration curve points
  const curvePts = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let v = 0; v <= 35; v += 0.5) {
      const yVal = calcTitrationPH(v);
      pts.push([1.45 + (v / 35) * 1.45, -1.6 + (yVal / 14) * 2.2, 0]);
    }
    return pts;
  }, []);

  const curPoint: [number, number, number] = [
    1.45 + (naohVol / 35) * 1.45,
    -1.6 + (pH / 14) * 2.2,
    0,
  ];

  const bulbScale = Math.max(0.75, Math.min(1.22, 1.15 - (eqPressure - 0.5) * 0.15));

  return (
    <div className="w-full h-full bg-[#060913]">
      <Canvas camera={{ position: [0.3, 0.9, 6.4], fov: 44 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 8, 5]} intensity={1.4} />

        {mode === "titration" ? (
          <group position={[-0.4, -0.2, 0]}>
            {/* Retort stand & base */}
            <mesh position={[-1.15, 0.2, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 4.4, 16]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
            </mesh>
            <mesh position={[0, -1.95, 0]}>
              <boxGeometry args={[3.4, 0.16, 2.0]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>

            {/* Burette + NaOH column */}
            <mesh position={[0, 1.35, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 2.3, 24]} />
              <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.32} />
            </mesh>
            <mesh position={[0, 1.35 - (naohVol / 40) * 0.85, 0]}>
              <cylinderGeometry args={[0.125, 0.125, Math.max(0.2, 2.1 * (1 - naohVol / 42)), 20]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.78} />
            </mesh>
            {/* Stopcock */}
            <mesh position={[0, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 0.38, 12]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
            <FallingDrop active={naohVol > 0 && naohVol < 35} />

            {/* Erlenmeyer Flask + liquid */}
            <mesh position={[0, -1.1, 0]}>
              <cylinderGeometry args={[0.35, 0.95, 1.5, 32]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.08} />
            </mesh>
            <mesh position={[0, -1.42, 0]}>
              <cylinderGeometry args={[0.62, 0.9, 0.78, 32]} />
              <meshStandardMaterial color={flaskColor} transparent opacity={0.85} />
            </mesh>

            {/* PhET-style Digital pH Meter Probe */}
            <Line points={[[0.45, -1.35, 0.15], [0.85, -0.35, 0.15], [1.1, -0.35, 0.15]]} color="#fbbf24" lineWidth={2.5} />
            <Html position={[0.92, -0.25, 0.15]} center>
              <div className="px-2.5 py-1 rounded-lg bg-slate-950/95 border border-amber-400/60 text-[11px] font-mono font-bold text-amber-300 whitespace-nowrap shadow">
                pH = {pH.toFixed(2)}
              </div>
            </Html>

            {/* Live Titration Curve (pH vs V_NaOH) */}
            <Line points={[[1.45, -1.6, 0], [1.45, 0.7, 0]]} color="#64748b" lineWidth={1.5} />
            <Line points={[[1.45, -1.6, 0], [3.0, -1.6, 0]]} color="#64748b" lineWidth={1.5} />
            <Line points={curvePts} color="#f472b6" lineWidth={3} />
            <mesh position={curPoint}>
              <sphereGeometry args={[0.07, 14, 14]} />
              <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.8} />
            </mesh>
            <Html position={[2.2, 0.85, 0]} center>
              <span className="text-[10px] font-bold text-pink-300 whitespace-nowrap">
                Đường chuẩn độ pH
              </span>
            </Html>

            <Html position={[0.4, 2.75, 0]} center>
              <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-pink-400/40 text-xs font-bold text-white whitespace-nowrap">
                V(NaOH) = {naohVol.toFixed(1)} mL • pH = <span className="text-pink-300">{pH.toFixed(2)}</span> •{" "}
                <span className="text-sky-300">
                  {pH < 7 ? "Dư H⁺ (Axit)" : pH === 7 ? "Điểm tương đương (NaCl + H₂O)" : "Dư OH⁻ (Hóa hồng)"}
                </span>
              </div>
            </Html>
          </group>
        ) : (
          <group>
            <group scale={[bulbScale, bulbScale, bulbScale]}>
              <mesh>
                <sphereGeometry args={[1.65, 36, 36]} />
                <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.18} roughness={0.08} />
              </mesh>
              <mesh>
                <sphereGeometry args={[1.58, 32, 32]} />
                <meshStandardMaterial color="#9a3412" transparent opacity={brownRatio} />
              </mesh>
              <GasEquilibriumMolecules eqTemp={eqTemp} eqPressure={eqPressure} />
            </group>

            <Html position={[0, 2.25, 0]} center>
              <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-amber-400/40 text-xs font-bold text-amber-200 whitespace-nowrap">
                2NO₂ (nâu đỏ) ⇌ N₂O₄ (không màu) | T = {eqTemp}°C | P = {eqPressure.toFixed(1)} atm
              </div>
            </Html>
            <Html position={[0, -2.05, 0]} center>
              <div className="px-3 py-1 rounded-full bg-slate-950/90 border border-white/15 text-[11px] text-slate-200 whitespace-nowrap">
                {eqTemp > 50
                  ? "Tăng T → Cân bằng chuyển dịch theo chiều thu nhiệt (tạo nhiều NO₂ nâu đỏ)"
                  : eqPressure > 1.8
                  ? "Tăng P → Cân bằng chuyển dịch về phía ít mol khí hơn (tạo N₂O₄ không màu)"
                  : "Hệ đang đạt trạng thái cân bằng động thuận ⇌ nghịch"}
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
