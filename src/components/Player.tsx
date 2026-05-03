import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { RigidBody, CapsuleCollider, useRapier } from '@react-three/rapier';
import { useStore } from '../store';

const SPEED = 6;
const JUMP_SPEED = 6;
const direction = new THREE.Vector3();
const frontVector = new THREE.Vector3();
const sideVector = new THREE.Vector3();

export function Player() {
  const ref = useRef<any>(null);
  const [, get] = useKeyboardControls();
  const { rapier, world } = useRapier();

  useFrame((state) => {
    if (!ref.current) return;

    // Obtener inputs del usuario
    const { forward, backward, left, right, jump } = get();
    const velocity = ref.current.linvel();
    
    // Sincronizar posición de la cámara con el cuerpo físico (ojos a nivel 0.8 del centro del personaje)
    const pos = ref.current.translation();
    
    if (pos.y < -15) {
      ref.current.setTranslation({ x: 0, y: 5, z: 12 }, true);
      ref.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    state.camera.position.set(pos.x, pos.y + 0.8, pos.z);

    // Calcular vector de movimiento
    frontVector.set(0, 0, (backward ? 1 : 0) - (forward ? 1 : 0));
    sideVector.set((left ? 1 : 0) - (right ? 1 : 0), 0, 0);
    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(SPEED)
      .applyEuler(state.camera.rotation);

    // Aplicar movimiento X y Z. Preservar la Y para la gravedad.
    ref.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z }, true);

    const distToAI = Math.hypot(pos.x - 3, pos.z - (-5));
    useStore.getState().setIsNearAI(distToAI < 4);

    // LÃ³gica simple de salto usando Raycast
    const rayOrigin = pos;
    const rayDir = { x: 0, y: -1, z: 0 };
    // Lanzar un rayo hacia abajo para saber si estamos tocando el suelo
    const ray = world.castRay(new rapier.Ray(rayOrigin, rayDir), 10, true);
    
    const grounded = ray && ray.collider && Math.abs((ray as any).toi) <= 1.1; // Distancia aproximada a la base del Character
    if (jump && grounded) {
      ref.current.setLinvel({ x: velocity.x, y: JUMP_SPEED, z: velocity.z }, true);
    }
  });

  return (
    <RigidBody 
      ref={ref} 
      colliders={false} 
      mass={1} 
      type="dynamic" 
      position={[0, 5, 12]} 
      enabledRotations={[false, false, false]}
    >
      <CapsuleCollider args={[0.5, 0.5]} />
    </RigidBody>
  );
}
