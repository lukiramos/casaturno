import { RigidBody } from "@react-three/rapier";

export function House() {
  return (
    <group>
      {/* Suelo (Césped) */}
      <RigidBody type="fixed">
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <boxGeometry args={[100, 1, 100]} />
          <meshStandardMaterial color="#4ade80" /> {/* Tailwind green-400 */}
        </mesh>
      </RigidBody>

      {/* Camino de entrada */}
      <mesh position={[0, 0.05, 15]} receiveShadow>
        <boxGeometry args={[4, 0.1, 10]} />
        <meshStandardMaterial color="#a8a29e" /> {/* stone-400 */}
      </mesh>

      {/* Base de la Casa */}
      <RigidBody type="fixed">
        <mesh position={[0, 0.15, 0]} receiveShadow>
          <boxGeometry args={[20, 0.3, 20]} />
          <meshStandardMaterial color="#78716c" /> {/* stone-500 */}
        </mesh>
      </RigidBody>

      <group position={[0, 2.3, 0]}>
        {/* Pared Trasera */}
        <RigidBody type="fixed">
            <mesh position={[0, 0, -9.5]} castShadow receiveShadow>
                <boxGeometry args={[19, 4, 1]} />
                <meshStandardMaterial color="#fef08a" /> {/* yellow-200 */}
            </mesh>
        </RigidBody>
        {/* Pared Frontal (con hueco para cruzar) */}
        <RigidBody type="fixed">
            <mesh position={[-6, 0, 9.5]} castShadow receiveShadow>
                <boxGeometry args={[7, 4, 1]} />
                <meshStandardMaterial color="#fef08a" />
            </mesh>
            <mesh position={[6, 0, 9.5]} castShadow receiveShadow>
                <boxGeometry args={[7, 4, 1]} />
                <meshStandardMaterial color="#fef08a" />
            </mesh>
            {/* Dintel de la puerta */}
            <mesh position={[0, 1.5, 9.5]} castShadow receiveShadow>
                <boxGeometry args={[5, 1, 1]} />
                <meshStandardMaterial color="#fef08a" />
            </mesh>
        </RigidBody>
        {/* Pared Izquierda */}
        <RigidBody type="fixed">
            <mesh position={[-9.5, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[1, 4, 20]} />
                <meshStandardMaterial color="#fef08a" />
            </mesh>
        </RigidBody>
        {/* Pared Derecha */}
        <RigidBody type="fixed">
            <mesh position={[9.5, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[1, 4, 20]} />
                <meshStandardMaterial color="#fef08a" />
            </mesh>
        </RigidBody>
      </group>

      {/* Techo */}
      <RigidBody type="fixed">
        <mesh position={[0, 6.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[14.2, 4, 4]} />
          <meshStandardMaterial color="#ef4444" /> {/* red-500 */}
        </mesh>
      </RigidBody>

      {/* Pared interior dividiendo cuartos */}
      <RigidBody type="fixed">
        <mesh position={[-4, 2.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[10, 4, 1]} />
          <meshStandardMaterial color="#e2e8f0" /> {/* slate-200 */}
        </mesh>
      </RigidBody>

      {/* Muebles en el interior (Mesa) */}
      <group position={[3, 1.3, -5]}>
        <RigidBody type="fixed">
            <mesh castShadow receiveShadow>
              <boxGeometry args={[4, 0.2, 3]} />
              <meshStandardMaterial color="#a78bfa" />
            </mesh>
            {/* Patas de la mesa */}
            <mesh position={[-1.8, -0.6, -1.3]} castShadow receiveShadow><boxGeometry args={[0.2, 1.2, 0.2]}/><meshStandardMaterial color="#475569"/></mesh>
            <mesh position={[1.8, -0.6, -1.3]} castShadow receiveShadow><boxGeometry args={[0.2, 1.2, 0.2]}/><meshStandardMaterial color="#475569"/></mesh>
            <mesh position={[-1.8, -0.6, 1.3]} castShadow receiveShadow><boxGeometry args={[0.2, 1.2, 0.2]}/><meshStandardMaterial color="#475569"/></mesh>
            <mesh position={[1.8, -0.6, 1.3]} castShadow receiveShadow><boxGeometry args={[0.2, 1.2, 0.2]}/><meshStandardMaterial color="#475569"/></mesh>
        </RigidBody>
      </group>

    </group>
  );
}
