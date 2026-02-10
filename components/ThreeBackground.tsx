import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const ParticleField = () => {
  const ref = useRef<THREE.Points>(null);
  
  const sphere = useMemo(() => {
    const arr = new Float32Array(4500); // Increased density for a more professional feel
    for (let i = 0; i < 4500; i++) {
      arr[i] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  useFrame((_state, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta / 25;
      ref.current.rotation.y -= delta / 30;
    }
  });

  return (
    <Points 
      ref={ref} 
      positions={sphere} 
      stride={3} 
      frustumCulled={false} 
      rotation={[0, 0, Math.PI / 4]}
    >
      <PointMaterial
        transparent
        color="#0ea5e9"
        size={0.015}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
};

const ThreeBackground = () => {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none bg-slate-950">
      <Canvas 
        camera={{ position: [0, 0, 1], fov: 75 }}
        gl={{ antialias: true, alpha: true }}
        // Fix: Use onCreated instead of <color> and <fog> tags to avoid JSX intrinsic element errors with lowercase tags
        onCreated={({ scene }) => {
          scene.background = new THREE.Color('#020617');
          scene.fog = new THREE.Fog('#020617', 1, 15);
        }}
      >
        <ParticleField />
      </Canvas>
    </div>
  );
};

export default ThreeBackground;