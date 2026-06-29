"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

const ringIndexes = Array.from({ length: 5 }, (_, index) => index);
const particles = Array.from({ length: 30 }, (_, index) => {
  const seededValue = (offset: number) => {
    const value = Math.sin((index + 1) * (offset + 9.173)) * 24871.316;
    return value - Math.floor(value);
  };

  return {
    position: [
      (seededValue(1) - 0.5) * 6,
      (seededValue(2) - 0.5) * 6,
      (seededValue(3) - 0.5) * 6,
    ] as [number, number, number],
    opacity: 0.3 + seededValue(4) * 0.5,
  };
});

function AbstractTrack() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (groupRef.current) {
      // Gentle floating animation based on mouse and time
      const mouseX = (state.pointer.x * Math.PI) / 8;
      const mouseY = (state.pointer.y * Math.PI) / 10;
      
      const targetRotationY = time * 0.15 + mouseX;
      const targetRotationX = Math.sin(time * 0.3) * 0.1 + mouseY;

      groupRef.current.rotation.y += (targetRotationY - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (targetRotationX - groupRef.current.rotation.x) * 0.05;
    }

    // Animate individual rings for a "speed" or "tunnel" effect
    ringRefs.current.forEach((ring, index) => {
      if (ring) {
        ring.rotation.z = time * (0.2 + index * 0.05);
        const scalePhase = Math.sin(time * 1.5 + index) * 0.05 + 1;
        ring.scale.set(scalePhase, scalePhase, scalePhase);
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} rotation={[0.4, 0, 0]}>
      <mesh>
        <sphereGeometry args={[0.8, 64, 64]} />
        <meshStandardMaterial 
          color="#000000" 
          emissive="#10b981" 
          emissiveIntensity={0.2} 
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {ringIndexes.map((i) => (
        <mesh 
          key={i} 
          ref={(el) => { if (el) ringRefs.current[i] = el; }}
          rotation={[Math.PI / 2 + (i * 0.1), i * 0.2, 0]}
        >
          <torusGeometry args={[1.8 + i * 0.4, 0.01 + (i * 0.005), 16, 100]} />
          <meshStandardMaterial 
            color="#4ade80" 
            emissive="#4ade80" 
            emissiveIntensity={1.5 - i * 0.2}
            transparent
            opacity={0.6 - i * 0.1}
          />
        </mesh>
      ))}

      <group>
        {particles.map((particle, i) => (
          <mesh 
            key={`particle-${i}`} 
            position={particle.position}
          >
            <boxGeometry args={[0.02, 0.02, 0.3]} />
            <meshBasicMaterial color="#10b981" transparent opacity={particle.opacity} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function HeroAbstractTrack() {
  return (
    <Canvas
      frameloop="always"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#ffffff" />
      <pointLight position={[0, 0, 0]} intensity={4} color="#4ade80" distance={6} />
      
      <AbstractTrack />
    </Canvas>
  );
}
