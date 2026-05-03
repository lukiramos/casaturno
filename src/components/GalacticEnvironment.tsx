import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

export function GalacticEnvironment() {
  const ringsRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (ringsRef.current) {
        ringsRef.current.rotation.z += delta * 0.05;
    }
  });

  return (
    <>
      <color attach="background" args={['#0a0f1d']} />
      
      {/* Estrellas de fondo */}
      <Stars radius={100} depth={50} count={7000} factor={4} saturation={1} fade speed={2} />

      {/* Saturno */}
      <group position={[-60, 40, -100]} rotation={[0.4, 0.2, 0.1]}>
        {/* Cuerpo del planeta */}
        <mesh>
          <sphereGeometry args={[15, 64, 64]} />
          <meshStandardMaterial color="#fcd34d" emissive="#92400e" emissiveIntensity={0.2} roughness={0.8} />
        </mesh>
        
        {/* Anillo Principal */}
        <mesh ref={ringsRef} rotation={[Math.PI / 2 + 0.2, 0, 0]}>
          <ringGeometry args={[18, 28, 64]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
        
        {/* Anillo Exterior */}
        <mesh rotation={[Math.PI / 2 + 0.2, 0, 0]}>
          <ringGeometry args={[29, 33, 64]} />
          <meshBasicMaterial color="#b45309" transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Luna */}
      <group position={[80, 50, -60]}>
        <mesh>
          <sphereGeometry args={[12, 64, 64]} />
          <meshStandardMaterial 
            color="#cbd5e1" 
            roughness={0.9} 
            bumpScale={0.02}
            emissive="#f1f5f9"
            emissiveIntensity={0.1}
          />
        </mesh>
      </group>
      
      {/* Luces ajustadas para un ambiente galáctico */}
      <ambientLight intensity={0.4} color="#64748b" /> {/* Luz fría y tenue */}
      
      {/* Luz principal viniendo aproximadamente de la Luna/Saturno */}
      <directionalLight 
        castShadow 
        position={[80, 80, -60]}  
        intensity={1.0} 
        color="#e2e8f0" 
        shadow-mapSize={[1024, 1024]} 
      />
      
      {/* Luz de relleno secundaria */}
      <directionalLight position={[-60, 40, -100]} intensity={0.4} color="#fef08a" />
    </>
  );
}
