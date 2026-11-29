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

export function BarMagnet3D({position=[0,0,0],rotation=[0,0,0],length=2.6,showFieldLines=true}:{position?:[number,number,number];rotation?:[number,number,number];length?:number;showFieldLines?:boolean}){const half=length/2,loops=[0.75,1.45,2.25];return(<group position={position} rotation={rotation}><mesh position={[-half/2,0,0]}><boxGeometry args={[half,0.52,0.52]}/><meshStandardMaterial color='#dc2626'/></mesh><mesh position={[half/2,0,0]}><boxGeometry args={[half,0.52,0.52]}/><meshStandardMaterial color='#1d4ed8'/></mesh><Html position={[-half/2,0,0.32]} center><span className='text-white font-black text-sm select-none'>N</span></Html><Html position={[half/2,0,0.32]} center><span className='text-white font-black text-sm select-none'>S</span></Html>{showFieldLines&&[-1,1].map(s=>loops.map((ry,k)=>{const pts:[number,number,number][]=[];for(let m=0;m<=36;m++){const a=(m/36)*Math.PI;pts.push([-Math.cos(a)*(half+k*0.28),s*Math.sin(a)*ry,0]);}return(<group key={s+'_'+k}><Line points={pts} color='#38bdf8' lineWidth={2}/><Arrow3D start={[-0.12,s*ry,0]} end={[0.24,s*ry,0]} color='#38bdf8' headLength={0.16} headRadius={0.055}/></group>);}))}{showFieldLines&&(<group><Line points={[[-half-1.5,0,0],[-half,0,0]]} color='#38bdf8' lineWidth={2}/><Arrow3D start={[-half-0.3,0,0]} end={[-half-1.1,0,0]} color='#38bdf8' headLength={0.16} headRadius={0.055}/><Line points={[[half,0,0],[half+1.5,0,0]]} color='#38bdf8' lineWidth={2}/><Arrow3D start={[half+1.1,0,0]} end={[half+0.3,0,0]} color='#38bdf8' headLength={0.16} headRadius={0.055}/><Arrow3D start={[half*0.6,0,0.3]} end={[-half*0.6,0,0.3]} color='#facc15' headLength={0.16} headRadius={0.055} label='S → N'/></group>)}</group>);}
