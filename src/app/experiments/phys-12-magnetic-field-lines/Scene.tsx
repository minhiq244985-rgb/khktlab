'use client';import{Canvas}from'@react-three/fiber';import{OrbitControls}from'@react-three/drei';import*as THREE from'three';import{Arrow3D,BarMagnet3D}from'@/components/Physics3DHelpers';
function Sim({p1=2.6,p2=1}){return(<group><color attach='background' args={['#111c33']}/><ambientLight intensity={1.7}/><directionalLight position={[5,8,6]} intensity={1.8}/><OrbitControls/><BarMagnet3D length={p1} showFieldLines={!!p2}/></group>);}

export default function Scene(props:{p1?:number;p2?:number}){return(<Canvas camera={{position:[0,1.8,5.8],fov:50}}><Sim {...props}/></Canvas>);}
