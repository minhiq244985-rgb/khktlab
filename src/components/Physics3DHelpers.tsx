"use client";
import React, { useMemo } from "react";
import * as THREE from "three";
import { Line, Html } from "@react-three/drei";

export function Arrow3D({ start, end, color = "#facc15", radius = 0.032, headLength = 0.22, headRadius = 0.085, label }: { start: [number, number, number]; end: [number, number, number]; color?: string; radius?: number; headLength?: number; headRadius?: number; label?: string }) {
  const d = useMemo(() => {
    const s = new THREE.Vector3(...start), e = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(e, s), len = dir.length();
    if (len < 0.03) return null;
    const n = dir.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    const hl = Math.min(headLength, len * 0.45), sl = Math.max(0.01, len - hl);
    return { quat, sl, hl, sp: s.clone().addScaledVector(n, sl / 2), hp: s.clone().addScaledVector(n, sl + hl / 2), tip: e };
  }, [start[0], start[1], start[2], end[0], end[1], end[2], headLength]);
  if (!d) return null;
  return (
    <group>
      <mesh position={d.sp} quaternion={d.quat}><cylinderGeometry args={[radius, radius, d.sl, 12]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} /></mesh>
      <mesh position={d.hp} quaternion={d.quat}><coneGeometry args={[headRadius, d.hl, 16]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} /></mesh>
      {label && <Html position={[d.tip.x, d.tip.y + 0.18, d.tip.z]} center distanceFactor={9}><span style={{ color }} className="px-1.5 py-0.5 rounded bg-slate-950/90 border border-white/15 text-xs font-bold pointer-events-none select-none whitespace-nowrap">{label}</span></Html>}
    </group>
  );
}

export function BarMagnet3D({ position = [0, 0, 0], rotation = [0, 0, 0], length = 2.6, showFieldLines = true }: { position?: [number, number, number]; rotation?: [number, number, number]; length?: number; showFieldLines?: boolean }) {
  const loops = useMemo(() => {
    const out: { pts: [number, number, number][]; mid: [number, number, number]; inMid: [number, number, number] }[] = [];
    const phis = [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3];
    const rMaxes = [1.1, 1.75, 2.5];
    const half = length / 2;
    for (const phi of phis) {
      for (let ri = 0; ri < rMaxes.length; ri++) {
        const rMax = rMaxes[ri];
        const pts: [number, number, number][] = [];
        const steps = 44;
        for (let i = 0; i <= steps; i++) {
          const th = 0.18 + (i / steps) * (Math.PI - 0.36);
          const rad = rMax * Math.pow(Math.sin(th), 2);
          const x = half * Math.cos(th) + rMax * 0.55 * Math.pow(Math.sin(th), 2) * Math.cos(th);
          pts.push([x, rad * Math.cos(phi), rad * Math.sin(phi)]);
        }
        const rIn = (ri + 1) * 0.06;
        const yIn = rIn * Math.cos(phi), zIn = rIn * Math.sin(phi);
        pts.push([-half, yIn, zIn], [half, yIn, zIn], pts[0]);
        const mid = pts[Math.floor(steps / 2)];
        out.push({ pts, mid, inMid: [0, yIn, zIn] });
      }
    }
    return out;
  }, [length]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[-length / 4, 0, 0]} castShadow><boxGeometry args={[length / 2, 0.56, 0.56]} /><meshStandardMaterial color="#2563eb" roughness={0.35} /></mesh>
      <mesh position={[length / 4, 0, 0]} castShadow><boxGeometry args={[length / 2, 0.56, 0.56]} /><meshStandardMaterial color="#dc2626" roughness={0.35} /></mesh>
      <Html position={[-length / 4, 0, 0.32]} center distanceFactor={9}><span className="font-extrabold text-white text-sm pointer-events-none select-none">S</span></Html>
      <Html position={[length / 4, 0, 0.32]} center distanceFactor={9}><span className="font-extrabold text-white text-sm pointer-events-none select-none">N</span></Html>
      {showFieldLines && loops.map((lp, idx) => (
        <group key={idx}>
          <Line points={lp.pts} color="#38bdf8" lineWidth={1.6} transparent opacity={0.78} />
          <mesh position={lp.mid} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.055, 0.16, 10]} /><meshBasicMaterial color="#facc15" /></mesh>
          <mesh position={lp.inMid} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.04, 0.12, 8]} /><meshBasicMaterial color="#34d399" /></mesh>
        </group>
      ))}
    </group>
  );
}
