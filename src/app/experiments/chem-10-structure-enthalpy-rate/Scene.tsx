"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, Line } from "@react-three/drei";
import * as THREE from "three";

interface SceneProps {
  mode: "orbital" | "enthalpy" | "rate";
  orbitalType: "1s" | "2px" | "2py" | "2pz";
  reactionType: "exo" | "endo";
  tempC: number;
  concM: number;
  hasCatalyst: boolean;
}

function OrbitalCloud({ orbitalType }: { orbitalType: "1s" | "2px" | "2py" | "2pz" }) {
  const ptsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 1400;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 0.22 + Math.pow(Math.random(), 0.75) * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      let x = r * Math.sin(phi) * Math.cos(theta);
      let y = r * Math.sin(phi) * Math.sin(theta);
      let z = r * Math.cos(phi);

      const sign = i % 2 === 0 ? 1 : -1;
      if (orbitalType === "2px") x = sign * (0.28 + Math.abs(x) * 1.2);
      if (orbitalType === "2py") y = sign * (0.28 + Math.abs(y) * 1.2);
      if (orbitalType === "2pz") z = sign * (0.28 + Math.abs(z) * 1.2);

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      if (orbitalType === "1s") {
        col[i * 3] = 0.22;
        col[i * 3 + 1] = 0.74;
        col[i * 3 + 2] = 0.97;
      } else if (sign > 0) {
        col[i * 3] = 0.96;
        col[i * 3 + 1] = 0.45;
        col[i * 3 + 2] = 0.71;
      } else {
        col[i * 3] = 0.38;
        col[i * 3 + 1] = 0.65;
        col[i * 3 + 2] = 0.98;
      }
    }
    return { positions: pos, colors: col };
  }, [orbitalType]);

  useFrame((_, delta) => {
    if (ptsRef.current) {
      ptsRef.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <group>
      <Line points={[[-2.4, 0, 0], [2.4, 0, 0]]} color="#64748b" lineWidth={1.5} />
      <Line points={[[0, -2.4, 0], [0, 2.4, 0]]} color="#64748b" lineWidth={1.5} />
      <Line points={[[0, 0, -2.4], [0, 0, 2.4]]} color="#64748b" lineWidth={1.5} />
      <Html position={[2.55, 0, 0]} center>
        <span className="text-[10px] font-bold text-slate-400">x</span>
      </Html>
      <Html position={[0, 2.55, 0]} center>
        <span className="text-[10px] font-bold text-slate-400">y</span>
      </Html>
      <Html position={[0, 0, 2.55]} center>
        <span className="text-[10px] font-bold text-slate-400">z</span>
      </Html>
      <mesh>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.8} />
      </mesh>
      <points ref={ptsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06} vertexColors transparent opacity={0.88} />
      </points>
      <Html position={[0, 2.25, 0]} center>
        <div className="px-3.5 py-1 rounded-full bg-slate-900/95 border border-pink-400/50 text-xs font-bold text-pink-300 whitespace-nowrap shadow">
          Đám mây xác suất Obitan {orbitalType} —{" "}
          {orbitalType === "1s" ? "Hình cầu đối xứng" : "Hình số 8 nổi (2 thùy ngược dấu ψ)"}
        </div>
      </Html>
    </group>
  );
}

function EnthalpyDiagram({ reactionType, hasCatalyst }: { reactionType: "exo" | "endo"; hasCatalyst: boolean }) {
  const ballRef = useRef<THREE.Mesh>(null);
  const startY = reactionType === "exo" ? 0.75 : -0.75;
  const endY = reactionType === "exo" ? -0.9 : 0.9;

  const buildCurve = (cat: boolean) => {
    const peakY = (cat ? 1.25 : 2.1) + Math.max(startY, endY) * 0.3;
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      const x = -2.5 + t * 5.0;
      const base = startY * (1 - t) + endY * t;
      const bump = Math.sin(Math.PI * t) * (peakY - (startY + endY) / 2);
      pts.push([x, base + bump, 0]);
    }
    return pts;
  };

  const curveNoCat = useMemo(() => buildCurve(false), [reactionType]);
  const curveActive = useMemo(() => buildCurve(hasCatalyst), [reactionType, hasCatalyst]);

  useFrame(({ clock }) => {
    if (!ballRef.current) return;
    const u = (clock.getElapsedTime() * 0.25) % 1;
    const idx = Math.min(curveActive.length - 1, Math.floor(u * (curveActive.length - 1)));
    const pt = curveActive[idx];
    ballRef.current.position.set(pt[0], pt[1], 0);
  });

  const peakActiveY = curveActive[25][1];

  return (
    <group>
      <Line points={[[-2.8, -1.8, 0], [-2.8, 2.5, 0]]} color="#94a3b8" lineWidth={2} />
      <Line points={[[-2.8, -1.8, 0], [2.8, -1.8, 0]]} color="#94a3b8" lineWidth={2} />
      <Html position={[-2.9, 2.6, 0]} center>
        <span className="text-[10px] font-bold text-slate-300 whitespace-nowrap">Năng lượng (H)</span>
      </Html>
      <Html position={[2.75, -2.02, 0]} center>
        <span className="text-[10px] font-bold text-slate-300 whitespace-nowrap">Tiến trình PƯ</span>
      </Html>

      {hasCatalyst && (
        <Line points={curveNoCat} color="#64748b" lineWidth={2} dashed dashSize={0.14} gapSize={0.09} />
      )}
      <Line points={curveActive} color={reactionType === "exo" ? "#f43f5e" : "#38bdf8"} lineWidth={4} />
      <Line points={[[-2.5, startY, 0], [1.6, startY, 0]]} color="#fbbf24" lineWidth={1.5} dashed dashSize={0.14} gapSize={0.09} />
      <Line points={[[0.2, endY, 0], [2.5, endY, 0]]} color="#34d399" lineWidth={1.5} dashed dashSize={0.14} gapSize={0.09} />

      {/* Ea & Delta H vertical markers */}
      <Line points={[[0, startY, 0], [0, peakActiveY, 0]]} color="#f59e0b" lineWidth={2} />
      <Html position={[0.52, (startY + peakActiveY) / 2, 0]} center>
        <span className="px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/50 text-[10px] font-bold text-amber-300 whitespace-nowrap">
          Eₐ {hasCatalyst ? "(đã giảm)" : ""}
        </span>
      </Html>

      <Line points={[[1.45, startY, 0], [1.45, endY, 0]]} color="#a855f7" lineWidth={2.5} />
      <Html position={[2.05, (startY + endY) / 2, 0]} center>
        <span className="px-1.5 py-0.5 rounded bg-purple-950/90 border border-purple-400/50 text-[10px] font-bold text-purple-200 whitespace-nowrap">
          ΔrH {reactionType === "exo" ? "< 0" : "> 0"}
        </span>
      </Html>

      {/* Rolling reaction coordinate particle */}
      <mesh ref={ballRef}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.8} />
      </mesh>

      <Html position={[-1.95, startY + 0.28, 0]} center>
        <div className="px-2 py-0.5 rounded bg-slate-900/90 text-amber-300 text-[11px] font-semibold whitespace-nowrap">
          Chất đầu (H₁)
        </div>
      </Html>
      <Html position={[1.95, endY + 0.28, 0]} center>
        <div className="px-2 py-0.5 rounded bg-slate-900/90 text-emerald-300 text-[11px] font-semibold whitespace-nowrap">
          Sản phẩm (H₂)
        </div>
      </Html>
      <Html position={[0, 2.45, 0]} center>
        <div className="px-3.5 py-1 rounded-full bg-slate-900/95 border border-white/15 text-xs font-bold text-white whitespace-nowrap">
          {reactionType === "exo"
            ? "Phản ứng TỎA NHIỆT: ΔrH°₂₉₈ < 0 (Giải phóng nhiệt)"
            : "Phản ứng THU NHIỆT: ΔrH°₂₉₈ > 0 (Hấp thụ nhiệt)"}
          {hasCatalyst ? " • Có xúc tác (hạ Eₐ)" : ""}
        </div>
      </Html>
    </group>
  );
}

function ReactionRateVessel({ tempC, concM, hasCatalyst }: { tempC: number; concM: number; hasCatalyst: boolean }) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const count = Math.min(48, Math.max(12, Math.round(concM * 18)));
  const productRatio = Math.min(0.85, (tempC / 90) * (concM / 2.5) * (hasCatalyst ? 1.5 : 0.7));

  const seeds = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        vx: (((i * 19) % 10) - 5) * 0.35,
        vy: (((i * 23) % 10) - 5) * 0.35,
        vz: (((i * 29) % 10) - 5) * 0.35,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speedFactor = (0.5 + tempC / 30) * (hasCatalyst ? 1.45 : 1.0);
    for (let i = 0; i < count; i++) {
      const m = meshRefs.current[i];
      if (!m) continue;
      const s = seeds[i];
      m.position.x = Math.sin(t * speedFactor * Math.abs(s.vx + 0.4) + i) * 1.25;
      m.position.y = Math.cos(t * speedFactor * Math.abs(s.vy + 0.4) + i * 1.3) * 1.15;
      m.position.z = Math.sin(t * speedFactor * Math.abs(s.vz + 0.4) + i * 0.7) * 1.25;
    }
  });

  return (
    <group>
      {/* Glass vessel */}
      <mesh>
        <boxGeometry args={[3.0, 2.9, 3.0]} />
        <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.14} roughness={0.08} metalness={0.05} />
      </mesh>
      {/* Catalyst solid bed when enabled */}
      {hasCatalyst && (
        <mesh position={[0, -1.32, 0]}>
          <boxGeometry args={[2.8, 0.18, 2.8]} />
          <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={0.4} metalness={0.6} />
        </mesh>
      )}
      {/* Thermometer on side */}
      <group position={[1.85, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.09, 2.4, 16]} />
          <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.3} />
        </mesh>
        <mesh position={[0, -1.2 + (tempC / 80) * 1.1, 0]}>
          <cylinderGeometry args={[0.055, 0.055, (tempC / 80) * 2.2, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.6} />
        </mesh>
        <Html position={[0, 1.4, 0]} center>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-950/90 text-rose-300">
            {tempC}°C
          </span>
        </Html>
      </group>

      {Array.from({ length: count }).map((_, i) => {
        const isProduct = i / count < productRatio;
        return (
          <mesh
            key={i}
            ref={(el) => {
              meshRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[isProduct ? 0.13 : 0.1, 16, 16]} />
            <meshStandardMaterial
              color={isProduct ? "#34d399" : i % 2 === 0 ? "#f472b6" : "#38bdf8"}
              emissive={isProduct ? "#10b981" : hasCatalyst ? "#a855f7" : "#000000"}
              emissiveIntensity={isProduct ? 0.4 : hasCatalyst ? 0.25 : 0}
            />
          </mesh>
        );
      })}
      <Html position={[0, 1.95, 0]} center>
        <div className="px-3.5 py-1 rounded-full bg-slate-900/95 border border-emerald-400/40 text-xs font-bold text-white whitespace-nowrap shadow">
          T = {tempC}°C | C = {concM.toFixed(1)}M | Xúc tác: {hasCatalyst ? "Có (Eₐ↓)" : "Không"} • Va chạm hiệu quả:{" "}
          <span className="text-emerald-300">{Math.round(productRatio * 100)}%</span>
        </div>
      </Html>
    </group>
  );
}

export default function Scene(props: SceneProps) {
  return (
    <div className="w-full h-full bg-[#060913]">
      <Canvas camera={{ position: [0, 0.8, 5.8], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={1.3} />
        {props.mode === "orbital" && <OrbitalCloud orbitalType={props.orbitalType} />}
        {props.mode === "enthalpy" && (
          <EnthalpyDiagram reactionType={props.reactionType} hasCatalyst={props.hasCatalyst} />
        )}
        {props.mode === "rate" && (
          <ReactionRateVessel tempC={props.tempC} concM={props.concM} hasCatalyst={props.hasCatalyst} />
        )}
        <OrbitControls enableDamping />
        <Environment files="/hdri/dikhololo_night_1k.hdr" />
      </Canvas>
    </div>
  );
}
