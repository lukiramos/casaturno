import { useRef, useState, useEffect } from "react";
import { RigidBody, RapierRigidBody, CuboidCollider } from "@react-three/rapier";
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Pig({ position = [5, 5, 5] }: { position?: [number, number, number] }) {
  const pigRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const [name, setName] = useState("Marranito");
  const [oinkText, setOinkText] = useState("");

  const targetRef = useRef(new THREE.Vector3(position[0], 0, position[2]));
  const timerRef = useRef(0);

  useFrame((state, delta) => {
    if (!pigRef.current || !visualRef.current) return;
    
    timerRef.current -= delta;
    if (timerRef.current <= 0) {
      targetRef.current.set(
        (Math.random() - 0.5) * 30,
        0,
        (Math.random() - 0.5) * 30
      );
      timerRef.current = 2 + Math.random() * 4;
    }

    const pos = pigRef.current.translation();
    const currentPos = new THREE.Vector3(pos.x, 0, pos.z);
    const dir = new THREE.Vector3().subVectors(targetRef.current, currentPos);
    
    if (dir.length() > 0.5) {
      dir.normalize().multiplyScalar(2); 
      const currentVel = pigRef.current.linvel();
      pigRef.current.setLinvel({ x: dir.x, y: currentVel.y, z: dir.z }, true);
      
      const angle = Math.atan2(dir.x, dir.z);
      visualRef.current.rotation.y = angle;
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation(); // Evitar que el clic se propague al suelo

    // Pequeño salto feliz
    if (pigRef.current) {
      pigRef.current.applyImpulse({ x: 0, y: 10, z: 0 }, true);
    }
    
    setOinkText("¡Oing, oing!");
    try {
      const utterance = new SpeechSynthesisUtterance("Oing, oing");
      utterance.lang = 'es-ES';
      utterance.pitch = 2;
      window.speechSynthesis.speak(utterance);
    } catch(err) {}
    
    setTimeout(() => setOinkText(""), 3000);

    // Pedir el nombre un instante después para que el salto se ejecute
    setTimeout(() => {
      const newName = window.prompt("¿Cómo quieres llamar a tu marranito?", name);
      if (newName) {
        setName(newName);
      }
    }, 50);
  };

  return (
    <RigidBody ref={pigRef} position={position} colliders={false} mass={2} restitution={0.2} friction={1}>
      <CuboidCollider args={[0.5, 0.4, 0.75]} position={[0, 0.5, 0]} />
      <group onClick={handleClick} onPointerEnter={() => document.body.style.cursor='pointer'} onPointerLeave={() => document.body.style.cursor='auto'}>
        
        {/* Nombre flotante */}
        <Billboard position={[0, 2, 0]}>
          <Text fontSize={0.4} color="white" outlineWidth={0.05} outlineColor="#db2777">
            {name}
          </Text>
        </Billboard>

        {oinkText && (
          <Billboard position={[0, 2.7, 0]}>
            <Text fontSize={0.3} color="white" outlineWidth={0.05} outlineColor="black">
              {oinkText}
            </Text>
          </Billboard>
        )}

        <group ref={visualRef}>
          {/* Cuerpo */}
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[1, 0.8, 1.5]} />
          <meshStandardMaterial color="#fbcfe8" /> {/* pink-200 */}
        </mesh>
        
        {/* Cabeza */}
        <mesh position={[0, 0.7, 0.8]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.7, 0.7]} />
          <meshStandardMaterial color="#f9a8d4" /> {/* pink-300 */}
        </mesh>
        
        {/* Hocico */}
        <mesh position={[0, 0.6, 1.2]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 0.3, 0.2]} />
          <meshStandardMaterial color="#f472b6" /> {/* pink-400 */}
        </mesh>

        {/* Ojos */}
        <mesh position={[-0.2, 0.85, 1.16]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.2, 0.85, 1.16]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial color="#000000" />
        </mesh>

        {/* Orejas */}
        <mesh position={[-0.3, 1.1, 0.8]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.3, 0.1]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
        <mesh position={[0.3, 1.1, 0.8]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.3, 0.1]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>

        {/* Patas */}
        <mesh position={[-0.3, 0.2, 0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.4, 0.2]} />
          <meshStandardMaterial color="#f9a8d4" />
        </mesh>
        <mesh position={[0.3, 0.2, 0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.4, 0.2]} />
          <meshStandardMaterial color="#f9a8d4" />
        </mesh>
        <mesh position={[-0.3, 0.2, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.4, 0.2]} />
          <meshStandardMaterial color="#f9a8d4" />
        </mesh>
        <mesh position={[0.3, 0.2, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.4, 0.2]} />
          <meshStandardMaterial color="#f9a8d4" />
        </mesh>

        {/* Cola */}
        <mesh position={[0, 0.6, -0.8]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 0.1, 0.2]} />
          <meshStandardMaterial color="#f472b6" />
          </mesh>
        </group>
      </group>
    </RigidBody>
  );
}
