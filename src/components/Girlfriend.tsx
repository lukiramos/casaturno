import { useRef, useState, useEffect } from "react";
import { RigidBody, RapierRigidBody, CapsuleCollider } from "@react-three/rapier";
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Girlfriend({ position = [0, 5, 5] }: { position?: [number, number, number] }) {
  const [message, setMessage] = useState("¡Hola mi amor!");
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  
  const targetRef = useRef(new THREE.Vector3(position[0], 0, position[2]));
  const timerRef = useRef(0);

  useFrame((state, delta) => {
    if (!bodyRef.current || !visualRef.current) return;
    
    // Sometimes say random things
    if (Math.random() < 0.002 && message === "") {
      const msgs = ["Investigando por aquí...", "Qué linda finca 🏠", "¡Mira eso!", "Trabajando un poquito...", "Paseando 😊", "❤️"];
      setMessage(msgs[Math.floor(Math.random() * msgs.length)]);
      setTimeout(() => setMessage(""), 5000);
    }

    timerRef.current -= delta;
    if (timerRef.current <= 0) {
      targetRef.current.set(
        (Math.random() - 0.5) * 30,
        0,
        (Math.random() - 0.5) * 30
      );
      timerRef.current = 3 + Math.random() * 5;
    }

    const pos = bodyRef.current.translation();
    const currentPos = new THREE.Vector3(pos.x, 0, pos.z);
    const dir = new THREE.Vector3().subVectors(targetRef.current, currentPos);
    
    if (dir.length() > 0.5) {
      dir.normalize().multiplyScalar(1.5); 
      const currentVel = bodyRef.current.linvel();
      bodyRef.current.setLinvel({ x: dir.x, y: currentVel.y, z: dir.z }, true);
      
      const angle = Math.atan2(dir.x, dir.z);
      visualRef.current.rotation.y = angle;
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    
    // Pequeño saltito de felicidad
    if (bodyRef.current) {
      const currentVel = bodyRef.current.linvel();
      bodyRef.current.setLinvel({ x: currentVel.x, y: 5, z: currentVel.z }, true);
    }

    const messages = [
      "¡Te extrañé!",
      "Qué linda casa 🏠",
      "Ese marranito es muy tierno 🐷",
      "¡Te amo! ❤️",
      "Vamos a explorar juntos"
    ];
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];
    setMessage(randomMsg);
    setTimeout(() => setMessage(""), 5000);
  };

  return (
    <RigidBody ref={bodyRef} position={position} colliders={false} mass={50} lockRotations>
      <CapsuleCollider args={[0.7, 0.25]} position={[0, 0.95, 0]} />
      <group onClick={handleClick} onPointerEnter={() => document.body.style.cursor='pointer'} onPointerLeave={() => document.body.style.cursor='auto'}>
        {/* Texto Flotante (Nombre) */}
        <Billboard position={[0, 2.3, 0]}>
          <Text fontSize={0.3} color="#fbcfe8" outlineWidth={0.03} outlineColor="#831843">
            Mi Charo ❤️
          </Text>
        </Billboard>

        {/* Diálogo */}
        {message && (
          <Billboard position={[0, 2.8, 0]}>
            <Text fontSize={0.2} color="white" outlineWidth={0.02} outlineColor="black">
              {message}
            </Text>
          </Billboard>
        )}

        <group ref={visualRef}>
          {/* Cabeza */}
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#fcd5ce" /> {/* Piel */}
        </mesh>
        
        {/* Cabello */}
        <mesh position={[0, 1.55, -0.05]} castShadow receiveShadow>
          <sphereGeometry args={[0.27, 16, 16]} />
          <meshStandardMaterial color="#4a3000" /> {/* Castaño oscuro */}
        </mesh>
        {/* Cola de caballo */}
        <mesh position={[0, 1.3, -0.25]} castShadow receiveShadow rotation={[-0.3, 0, 0]}>
          <coneGeometry args={[0.15, 0.5, 16]} />
          <meshStandardMaterial color="#4a3000" /> 
        </mesh>

        {/* Ojos */}
        <mesh position={[-0.08, 1.55, 0.22]} castShadow receiveShadow>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.08, 1.55, 0.22]} castShadow receiveShadow>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
        
        {/* Sonrisa */}
        <mesh position={[0, 1.45, 0.24]} castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.05, 0.015, 16, 16, Math.PI]} />
          <meshStandardMaterial color="#e11d48" />
        </mesh>
        
        {/* Cuerpo/Vestido */}
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.4, 1.1, 16]} />
          <meshStandardMaterial color="#ec4899" /> {/* Vestido rosa pink-500 */}
        </mesh>

        {/* Piernas */}
        <mesh position={[-0.15, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.7]} />
          <meshStandardMaterial color="#fcd5ce" />
        </mesh>
        <mesh position={[0.15, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.7]} />
          <meshStandardMaterial color="#fcd5ce" />
        </mesh>

        {/* Brazos */}
        <mesh position={[-0.25, 1.0, 0]} castShadow receiveShadow rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.05, 0.05, 0.6]} />
          <meshStandardMaterial color="#fcd5ce" />
        </mesh>
        <mesh position={[0.25, 1.0, 0]} castShadow receiveShadow rotation={[0, 0, -0.3]}>
          <cylinderGeometry args={[0.05, 0.05, 0.6]} />
          <meshStandardMaterial color="#fcd5ce" />
          </mesh>
        </group>

      </group>
    </RigidBody>
  );
}
