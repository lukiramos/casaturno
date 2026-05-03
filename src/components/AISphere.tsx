import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import { useStore } from '../store';

export function AISphere({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const pointsRef = useRef<THREE.Points>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const { isNearAI, isRecording } = useStore();
  
  const geometry = useMemo(() => {
    const numParticles = 2000;
    const positions = new Float32Array(numParticles * 3);
    const colors = new Float32Array(numParticles * 3);
    const color = new THREE.Color();
    
    for (let i = 0; i < numParticles; i++) {
      const phi = Math.acos(-1 + (2 * i) / numParticles);
      const theta = Math.sqrt(numParticles * Math.PI) * phi;
      const r = 0.8;
      
      positions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
      positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      positions[i * 3 + 2] = r * Math.cos(phi);
      
      const mix = Math.random();
      if (mix < 0.3) color.set('#ffffff'); // blanco
      else if (mix < 0.6) color.set('#a855f7'); // purpura
      else color.set('#3b82f6'); // azul
      
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
     const t = state.clock.getElapsedTime();
     if (pointsRef.current) {
        pointsRef.current.rotation.y += delta * (isRecording ? 1.5 : 0.5);
        pointsRef.current.rotation.x += delta * (isRecording ? 0.8 : 0.2);
     }
     if (meshRef.current) {
         // Float effect
         meshRef.current.position.y = Math.sin(t * 2) * 0.1;
         
         // Scale pulse when recording
         const targetScale = isRecording ? 1.1 + Math.sin(t * 10) * 0.05 : 1;
         meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
     }
  });

  return (
    <group position={position}>
       <points ref={pointsRef} geometry={geometry}>
         <pointsMaterial size={0.05} vertexColors transparent opacity={0.8} />
       </points>
       <mesh ref={meshRef}>
         <sphereGeometry args={[0.7, 32, 32]} />
         <meshStandardMaterial 
             color={isRecording ? "#ef4444" : "#8b5cf6"} 
             emissive={isRecording ? "#ef4444" : "#3b82f6"} 
             emissiveIntensity={isRecording ? 3 : 2} 
             transparent 
             opacity={0.4} 
             wireframe 
          />
       </mesh>
       <pointLight color={isRecording ? "#ef4444" : "#a855f7"} intensity={isRecording ? 3 : 2} distance={5} />
    </group>
  );
}
