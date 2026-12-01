"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html, Line } from "@react-three/drei";
import * as THREE from "three";

interface SceneProps {
  mode: "transport" | "mitosis";
  tonicity: "isotonic" | "hypotonic" | "hypertonic";
  phase: "prophase" | "metaphase" | "anaphase" | "telophase";
}

function OsmosisCell({ tonicity }: { tonicity: "isotonic" | "hypotonic" | "hypertonic" }) {
  const cellRef = useRef<THREE.Mesh>(null);
  const waterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const targetScale = tonicity === "isotonic" ? 1.0 : tonicity === "hypotonic" ? 1.38 : 0.68;

  useFrame(({ clock }, delta) => {
    if (cellRef.current) {
      const s = THREE.MathUtils.lerp(cellRef.current.scale.x, targetScale, delta * 3);
      cellRef.current.scale.set(s, s, s);
    }
    const t = clock.getElapsedTime();
    for (let i = 0; i < 12; i++) {
      const m = waterRefs.current[i];
      if (!m) continue;
      const u = (t * 0.45 + i * 0.083) % 1;
      const ang = (i / 12) * Math.PI * 2;
      // Hypotonic: net flow inward; Hypertonic: net flow outward; Isotonic: balanced oscillation
      const r =
        tonicity === "hypotonic"
          ? THREE.MathUtils.lerp(2.4, 0.75, u)
          : tonicity === "hypertonic"
          ? THREE.MathUtils.lerp(0.65, 2.45, u)
          : 1.35 + Math.sin(t * 2.5 + i) * 0.35;
      m.position.set(Math.cos(ang) * r, Math.sin(i * 1.4) * 0.55, Math.sin(ang) * r);
    }
  });

  return (
    <group>
      {/* Cell membrane */}
      <mesh ref={cellRef}>
        <sphereGeometry args={[1.35, 36, 36]} />
        <meshPhysicalMaterial
          color={tonicity === "hypertonic" ? "#f43f5e" : "#10b981"}
          roughness={0.3}
          transparent
          opacity={0.48}
        />
      </mesh>
      {/* Nucleus */}
      <mesh>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial color="#a855f7" />
      </mesh>
      {/* Aquaporin / Membrane Protein Channels */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(ang) * 1.35 * targetScale, 0, Math.sin(ang) * 1.35 * targetScale]}
          rotation={[0, -ang, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.14, 0.14, 0.24, 16, 1, true]} />
          <meshStandardMaterial color="#facc15" side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* Moving H2O molecules */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            waterRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.085, 14, 14]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.5} />
        </mesh>
      ))}

      <Html position={[0, 2.25, 0]} center>
        <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-emerald-400/40 text-xs font-bold text-emerald-200 whitespace-nowrap">
          {tonicity === "isotonic" && "Môi trường ĐẲNG TRƯƠNG: Nước ra = Nước vào (Kênh Aquaporin cân bằng)"}
          {tonicity === "hypotonic" && "Môi trường NHƯỢC TRƯƠNG: Nước đi vào qua kênh màng → Tế bào trương phồng"}
          {tonicity === "hypertonic" && "Môi trường ƯU TRƯƠNG: Nước thoát ra ngoài → Tế bào co nguyên sinh"}
        </div>
      </Html>
    </group>
  );
}

function MitosisStage({ phase }: { phase: "prophase" | "metaphase" | "anaphase" | "telophase" }) {
  const sep = phase === "anaphase" ? 0.95 : phase === "telophase" ? 1.45 : 0.08;
  const labels: Record<typeof phase, string> = {
    prophase: "Kỳ đầu: NST kép co xoắn, màng nhân tiêu biến, thoi phân bào hình thành",
    metaphase: "Kỳ giữa: NST kép co xoắn cực đại xếp 1 hàng trên mặt phẳng xích đạo",
    anaphase: "Kỳ sau: Nhiễm sắc tử chị em tách nhau về 2 cực nhờ sợi thoi vô sắc",
    telophase: "Kỳ cuối: NST dãn xoắn, tái lập 2 màng nhân mới",
  };

  return (
    <group>
      {/* Cell outline */}
      <mesh scale={[phase === "telophase" ? 1.6 : 1.3, 1.0, 1.0]}>
        <sphereGeometry args={[1.65, 32, 32]} />
        <meshPhysicalMaterial color="#34d399" transparent opacity={0.18} />
      </mesh>
      {/* Centrosomes at left/right poles */}
      {[-1.85, 1.85].map((px, k) => (
        <mesh key={k} position={[px, 0, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.6} />
        </mesh>
      ))}
      {/* Nuclear envelopes in prophase/telophase */}
      {phase === "prophase" && (
        <mesh>
          <sphereGeometry args={[1.05, 24, 24]} />
          <meshPhysicalMaterial color="#a855f7" transparent opacity={0.16} wireframe />
        </mesh>
      )}
      {phase === "telophase" &&
        [-1.45, 1.45].map((nx, idx) => (
          <mesh key={idx} position={[nx, 0, 0]}>
            <sphereGeometry args={[0.88, 24, 24]} />
            <meshPhysicalMaterial color="#a855f7" transparent opacity={0.22} />
          </mesh>
        ))}

      {/* Chromosomes + Spindle fibers */}
      {[-0.75, -0.25, 0.25, 0.75].map((y, idx) => (
        <group key={idx} position={[0, y, 0]}>
          <Line points={[[-1.85, -y, 0], [-sep, 0, 0]]} color="#fbbf24" lineWidth={1.2} />
          <Line points={[[1.85, -y, 0], [sep, 0, 0]]} color="#fbbf24" lineWidth={1.2} />
          <mesh position={[-sep, 0, 0]} rotation={[0, 0, phase === "metaphase" ? 0 : 0.3]}>
            <capsuleGeometry args={[0.07, 0.34, 8, 12]} />
            <meshStandardMaterial color="#f472b6" />
          </mesh>
          <mesh position={[sep, 0, 0]} rotation={[0, 0, phase === "metaphase" ? 0 : -0.3]}>
            <capsuleGeometry args={[0.07, 0.34, 8, 12]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}

      <Html position={[0, 2.25, 0]} center>
        <div className="px-3.5 py-1.5 rounded-full bg-slate-950/90 border border-purple-400/40 text-xs font-bold text-purple-200 whitespace-nowrap">
          {labels[phase]}
        </div>
      </Html>
    </group>
  );
}

export default function Scene({ mode, tonicity, phase }: SceneProps) {
  return (
    <div className="w-full h-full bg-[#060913]">
      <Canvas camera={{ position: [0, 0.6, 5.8], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={1.3} />
        {mode === "transport" ? <OsmosisCell tonicity={tonicity} /> : <MitosisStage phase={phase} />}
        <OrbitControls enableDamping />
        <Environment files="/hdri/dikhololo_night_1k.hdr" />
      </Canvas>
    </div>
  );
}
