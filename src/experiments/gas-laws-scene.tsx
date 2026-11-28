"use client";
import{useRef,useMemo,useState,useEffect}from"react";
import{useFrame}from"@react-three/fiber";
import*as THREE from"three";
import{Html}from"@react-three/drei";
import{calculateGasPressure,calculateGasAverageKE,calculateGasRMS}from"@/utils/physics";
export interface GasData{pressure:number;avgSpeed:number;avgKE:number;rmsSpeed:number;pvValue:number;nrtValue:number;}
export function GasLawsSceneComponent({onDataChange,temperature=300,volume=5,numParticles=100}:{onDataChange?:(d:GasData)=>void;temperature?:number;volume?:number;numParticles?:number}){
const ref=useRef<THREE.InstancedMesh>(null),pis=useRef<THREE.Group>(null),fc=useRef(0);
const pts=useMemo(()=>Array.from({length:200},()=>({x:(Math.random()-.5)*3.4,y:Math.random(),z:(Math.random()-.5)*3.4,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,vz:(Math.random()-.5)*3})),[]);
const dum=useMemo(()=>new THREE.Object3D(),[]);
const R=2.4,H=9.5,gH=(volume/10)*H,pY=-H/2+gH,sf=Math.sqrt(temperature/300);
useFrame((_,d)=>{
if(!ref.current)return;
const dt=Math.min(d,.025)*sf*2.4,bot=-H/2+.22,top=pY-.25,cols=new Float32Array(numParticles*3);
for(let i=0;i<numParticles;i++){
const p=pts[i];p.x+=p.vx*dt;p.y+=p.vy*dt*.18;p.z+=p.vz*dt;
if(p.x*p.x+p.z*p.z>(R-.28)*(R-.28)){p.vx=-p.vx;p.vz=-p.vz;p.x*=.93;p.z*=.93;}
if(p.y<.04){p.y=.04;p.vy=Math.abs(p.vy);}if(p.y>.96){p.y=.96;p.vy=-Math.abs(p.vy);}
dum.position.set(p.x,bot+p.y*Math.max(.3,top-bot),p.z);dum.scale.setScalar(.16);dum.updateMatrix();ref.current.setMatrixAt(i,dum.matrix);
const t=Math.min(1,sf/1.5);cols[i*3]=.2+t*.8;cols[i*3+1]=.75-t*.35;cols[i*3+2]=1-t*.7;
}
for(let i=numParticles;i<200;i++){dum.position.set(0,-99,0);dum.scale.setScalar(0);dum.updateMatrix();ref.current.setMatrixAt(i,dum.matrix);}
ref.current.instanceMatrix.needsUpdate=true;
const ca=ref.current.geometry.attributes.color as THREE.BufferAttribute;if(ca){ca.array=cols;ca.needsUpdate=true;}
if(pis.current)pis.current.position.y=pY;
if(++fc.current%8===0){
const m=numParticles/1000,pr=calculateGasPressure(m,8.314,temperature,volume);
onDataChange?.({pressure:pr,avgSpeed:2.5*sf,avgKE:calculateGasAverageKE(temperature),rmsSpeed:calculateGasRMS(temperature,.029),pvValue:pr*volume,nrtValue:m*8.314*temperature});
}});
return(<group position={[1.2,-.4,0]}>
<ambientLight intensity={1.8}/><directionalLight position={[10,16,12]} intensity={2.1}/><pointLight position={[-8,6,8]} intensity={1.4} color="#e0f2fe"/>
<mesh position={[0,-H/2-.22,0]}><cylinderGeometry args={[R+.45,R+.6,.44,40]}/><meshStandardMaterial color="#334155" metalness={.6} roughness={.3}/></mesh>
<mesh><cylinderGeometry args={[R,R,H,48,1,true]}/><meshPhysicalMaterial color="#e0f2fe" transmission={.86} transparent opacity={.38} roughness={.05} ior={1.45} side={THREE.DoubleSide}/></mesh>
{[2,4,6,8,10].map(v=>(<group key={v} position={[R+.05,-H/2+(v/10)*H,0]}><mesh><boxGeometry args={[.35,.05,.08]}/><meshBasicMaterial color="#f8fafc"/></mesh><Html position={[.95,0,0]} center><span className="text-xs font-mono font-bold text-sky-200 whitespace-nowrap">{v} L</span></Html></group>))}
<instancedMesh ref={ref} args={[undefined,undefined,200]}><sphereGeometry args={[1,14,14]}/><meshStandardMaterial vertexColors emissive="#38bdf8" emissiveIntensity={.45}/></instancedMesh>
<group ref={pis} position={[0,pY,0]}>
<mesh><cylinderGeometry args={[R-.06,R-.06,.45,40]}/><meshStandardMaterial color="#f59e0b" metalness={.5} roughness={.25}/></mesh>
<mesh position={[0,2.8,0]}><cylinderGeometry args={[.22,.22,5.4,20]}/><meshStandardMaterial color="#cbd5e1" metalness={.8}/></mesh>
<mesh position={[0,5.5,0]}><cylinderGeometry args={[1.4,1.4,.28,32]}/><meshStandardMaterial color="#64748b" metalness={.7}/></mesh>
</group>
</group>);}
export default GasLawsSceneComponent;
