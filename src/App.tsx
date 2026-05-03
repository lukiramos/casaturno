import { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, PointerLockControls, KeyboardControls } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { Player } from './components/Player';
import { House } from './components/House';
import { Pig } from './components/Pig';
import { Girlfriend } from './components/Girlfriend';
import { AISphere } from './components/AISphere';
import { AIPanel } from './components/AIPanel';
import { GalacticEnvironment } from './components/GalacticEnvironment';

// Mapeo de teclas para los comandos
const keyMap = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
  { name: 'jump', keys: ['Space'] },
];

export default function App() {
  const [isLocked, setIsLocked] = useState(false);
  const controlsRef = useRef<any>(null);

  const startPlaying = () => {
    if (controlsRef.current) {
      controlsRef.current.lock();
    }
  };

  return (
    <>
      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
        {/* Punto de mira (Crosshair) */}
        <div className="w-1.5 h-1.5 bg-white rounded-full mix-blend-difference" />
      </div>

      {!isLocked && (
        <div 
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 text-white cursor-pointer transition-opacity" 
          onClick={startPlaying}
        >
          <h1 className="text-5xl font-bold mb-4 tracking-tighter">Casa 3D</h1>
          <p className="text-xl font-medium mb-6">Haz clic en la pantalla para jugar</p>
          <div className="flex gap-4 mb-8">
            <div className="flex flex-col items-center bg-white/10 px-4 py-2 rounded-lg">
              <span className="text-2xl font-bold">W A S D</span>
              <span className="text-sm font-medium text-gray-300">Moverse</span>
            </div>
            <div className="flex flex-col items-center bg-white/10 px-4 py-2 rounded-lg">
              <span className="text-2xl font-bold">ESPACIO</span>
              <span className="text-sm font-medium text-gray-300">Saltar</span>
            </div>
          </div>
          <p className="text-sm text-gray-400">Presiona ESC para liberar el ratón y ver este menú</p>
        </div>
      )}

      <AIPanel />

      <KeyboardControls map={keyMap}>
        <Canvas shadows camera={{ fov: 75, position: [0, 2, 15] }}>
          {/* Entorno galáctico y luces */}
          <GalacticEnvironment />

          {/* Físicas del mundo */}
          <Physics gravity={[0, -20, 0]}>
            <Player />
            <House />
            <Pig position={[3, 5, 2]} />
            <Girlfriend position={[0, 5, 5]} />
          </Physics>

          <AISphere position={[3, 2.5, -5]} />

          {/* Control para vista en primera persona */}
          <PointerLockControls 
            ref={controlsRef}
            onLock={() => setIsLocked(true)} 
            onUnlock={() => setIsLocked(false)} 
          />
        </Canvas>
      </KeyboardControls>
    </>
  );
}
