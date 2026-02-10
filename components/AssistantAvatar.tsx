import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

// Fix: Define intrinsic elements as capitalized constants to avoid JSX property errors in this environment
const Group = 'group' as any;
const Mesh = 'mesh' as any;
const SphereGeometry = 'sphereGeometry' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const ConeGeometry = 'coneGeometry' as any;
const CylinderGeometry = 'cylinderGeometry' as any;
const BoxGeometry = 'boxGeometry' as any;
const AmbientLight = 'ambientLight' as any;
const DirectionalLight = 'directionalLight' as any;
const PointLight = 'pointLight' as any;
const SpotLight = 'spotLight' as any;

interface AssistantAvatarProps {
  isSpeaking: boolean;
  isListening: boolean;
  isSyncing?: boolean;
}

const CharacterModel = ({ isSpeaking, isListening, isSyncing }: AssistantAvatarProps) => {
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    // Slow down movements if syncing
    const timeMult = isSyncing ? 0.2 : 1.0;

    if (headRef.current) {
      if (isSpeaking && !isSyncing) {
        const nod = Math.sin(time * 15) * 0.05 + Math.sin(time * 6) * 0.02;
        const sideTilt = Math.cos(time * 3) * 0.03;
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, nod, 0.1);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, sideTilt, 0.1);
      } else if (isListening && !isSyncing) {
        const listeningTilt = Math.sin(time * 0.8) * 0.04;
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0.08, 0.05);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, listeningTilt, 0.05);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0.1, 0.05);
      } else {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, Math.sin(time * 0.5 * timeMult) * 0.02, 0.05);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, Math.cos(time * 0.4 * timeMult) * 0.04, 0.05);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, 0, 0.05);
      }
    }

    if (bodyRef.current) {
      const sway = (isSpeaking && !isSyncing) ? Math.sin(time * 2) * 0.02 : 0;
      bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, sway, 0.05);
      const breathe = 1 + Math.sin(time * 2.0 * timeMult) * 0.015;
      bodyRef.current.scale.y = THREE.MathUtils.lerp(bodyRef.current.scale.y, breathe, 0.1);
    }

    const blinkCycle = time % 6.0;
    const isBlinking = (blinkCycle > 5.8 && blinkCycle < 5.95) || (blinkCycle > 5.6 && blinkCycle < 5.65);
    if (leftEyeRef.current && rightEyeRef.current) {
      const targetScaleY = isBlinking ? 0.05 : 1;
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, targetScaleY, 0.5);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, targetScaleY, 0.5);
    }

    if (mouthRef.current) {
      const mouthOpen = (isSpeaking && !isSyncing) ? 0.6 + Math.sin(time * 30) * 0.9 : 0.05;
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, Math.max(0.05, mouthOpen), 0.4);
    }
  });

  const spikes = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      return {
        position: [Math.sin(angle) * 0.85, 0.45, Math.cos(angle) * 0.85] as [number, number, number],
        rotation: [angle * 0.4, 0, -angle] as [number, number, number],
        scale: 0.7 + Math.random() * 0.5
      };
    });
  }, []);

  return (
    <Group position={[0, -0.9, 0]}>
      <Float speed={isSyncing ? 0.5 : 1.5} rotationIntensity={0.05} floatIntensity={0.2}>
        <Group ref={headRef} position={[0, 1.6, 0]}>
          <Mesh>
            <SphereGeometry args={[0.9, 32, 32]} />
            <MeshStandardMaterial color={isSyncing ? "#d1b9b1" : "#FFD6C9"} roughness={0.4} />
          </Mesh>
          <Mesh scale={[1.02, 1.12, 1.07]}>
            <SphereGeometry args={[0.9, 32, 32]} />
            <MeshStandardMaterial color={isSyncing ? "#3ca8b8" : "#4FD1E3"} roughness={0.6} />
          </Mesh>
          {spikes.map((spike, i) => (
            <Group key={i} position={spike.position} rotation={spike.rotation}>
              <Mesh>
                <ConeGeometry args={[0.2, 0.8 * spike.scale, 4]} />
                <MeshStandardMaterial color={isSyncing ? "#3ca8b8" : "#4FD1E3"} roughness={0.6} />
              </Mesh>
            </Group>
          ))}
          <Mesh ref={leftEyeRef} position={[-0.38, 0.05, 0.78]}>
            <SphereGeometry args={[0.18, 16, 16]} />
            <MeshStandardMaterial color="#3BC7E6" />
            <Mesh position={[0, 0, 0.12]} scale={[0.4, 0.4, 0.1]}>
               <SphereGeometry args={[1, 16, 16]} />
               <MeshStandardMaterial color="#0F2430" />
            </Mesh>
          </Mesh>
          <Mesh ref={rightEyeRef} position={[0.38, 0.05, 0.78]}>
            <SphereGeometry args={[0.18, 16, 16]} />
            <MeshStandardMaterial color="#3BC7E6" />
            <Mesh position={[0, 0, 0.12]} scale={[0.4, 0.4, 0.1]}>
               <SphereGeometry args={[1, 16, 16]} />
               <MeshStandardMaterial color="#0F2430" />
            </Mesh>
          </Mesh>
          <Mesh ref={mouthRef} position={[0, -0.4, 0.88]}>
            <BoxGeometry args={[0.16, 0.08, 0.04]} />
            <MeshStandardMaterial color="#E38A8A" />
          </Mesh>
        </Group>
        <Group ref={bodyRef}>
          <Mesh position={[0, 0.2, 0]}>
            <CylinderGeometry args={[0.55, 0.75, 1.2, 16]} />
            <MeshStandardMaterial color={isSyncing ? "#d4b33d" : "#FFD84D"} />
          </Mesh>
          <Mesh position={[0, -0.5, 0]}>
            <BoxGeometry args={[0.95, 0.45, 0.65]} />
            <MeshStandardMaterial color={isSyncing ? "#3c7d8f" : "#4FA3B8"} />
          </Mesh>
        </Group>
      </Float>
    </Group>
  );
};

const FallbackAvatar = ({ isSpeaking, isListening }: AssistantAvatarProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 scale-75 md:scale-100">
      <div className={`w-40 h-40 bg-cyan-500/20 rounded-full flex items-center justify-center border-4 border-cyan-400/50 relative ${isSpeaking ? 'animate-bounce' : isListening ? 'animate-pulse' : ''}`}>
        <div className="w-32 h-32 bg-cyan-400 rounded-full flex flex-col items-center justify-center overflow-hidden">
           <div className="flex gap-4 mb-2">
             <div className="w-4 h-4 bg-slate-900 rounded-full"></div>
             <div className="w-4 h-4 bg-slate-900 rounded-full"></div>
           </div>
           <div className={`w-8 bg-slate-900 rounded-full transition-all duration-100 ${isSpeaking ? 'h-6' : 'h-1'}`}></div>
        </div>
        {isListening && <div className="absolute -inset-4 border-2 border-dashed border-cyan-400 rounded-full animate-spin"></div>}
      </div>
      <div className="text-cyan-400 text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">Neural Interface (Safe Mode)</div>
    </div>
  );
};

const AssistantAvatar: React.FC<AssistantAvatarProps> = (props) => {
  const [webglError, setWebglError] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  useEffect(() => {
    const handleContextLost = () => {
      console.warn("WebGL Context Lost. Retrying...");
      setCanvasKey(k => k + 1);
    };
    window.addEventListener('webglcontextlost', handleContextLost);
    return () => window.removeEventListener('webglcontextlost', handleContextLost);
  }, []);

  return (
    <div className={`relative w-full h-[450px] md:h-[550px] mx-auto overflow-hidden bg-slate-950/20 rounded-[4rem] border transition-all duration-700 ${props.isSyncing ? 'border-cyan-500/30' : 'border-white/5'}`}>
      <div className={`absolute inset-0 bg-cyan-400/5 rounded-full blur-[140px] transition-all duration-1000 ${props.isSpeaking ? 'scale-150 opacity-100' : 'opacity-30'}`}></div>
      
      {!webglError ? (
        <Canvas 
          key={canvasKey}
          camera={{ position: [0, 1.2, 6], fov: 32 }}
          gl={{ antialias: true, alpha: true }}
          className="relative z-10"
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () => setCanvasKey(k => k + 1));
          }}
          onError={() => setWebglError(true)}
        >
          {/* Fix: Use proper prop assignment for fov and use capitalized light components */}
          <PerspectiveCamera makeDefault position={[0, 1.2, 6]} fov={32} />
          <AmbientLight intensity={props.isSyncing ? 0.8 : 1.5} />
          <DirectionalLight position={[5, 10, 5]} intensity={props.isSyncing ? 1.0 : 2} color="#ffffff" />
          <PointLight position={[-5, 5, 8]} intensity={props.isSyncing ? 0.7 : 1.5} color="#4FD1E3" />
          <SpotLight position={[0, 5, 15]} intensity={props.isSyncing ? 1.0 : 2} angle={0.5} />
          <CharacterModel {...props} />
        </Canvas>
      ) : (
        <FallbackAvatar {...props} />
      )}
      
      {props.isListening && !props.isSyncing && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex items-end gap-2 h-8">
          {[...Array(5)].map((_, i) => (
            <div 
              key={i} 
              className="w-1.5 bg-cyan-400/60 rounded-full animate-[bounce_0.8s_infinite]" 
              style={{ height: `${50 + Math.random() * 50}%`, animationDelay: `${i * 0.12}s` }}
            ></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssistantAvatar;
