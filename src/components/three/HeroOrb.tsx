"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, MeshDistortMaterial, Trail } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef } from "react";

function EngineCore() {
  const groupRef = useRef<THREE.Group | null>(null);
  const ringsRef = useRef<THREE.Group | null>(null);

  const coreMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#050505"), // Deep black
        roughness: 0.2,
        metalness: 0.9,
      }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.2;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.1;
    }
    if (ringsRef.current) {
      // Create a complex gyroscopic rotation for the rings
      ringsRef.current.children.forEach((ring, i) => {
        const speed = i % 2 === 0 ? 0.5 : -0.5;
        ring.rotation.x += speed * 0.02;
        ring.rotation.y += speed * 0.03;
        ring.rotation.z += speed * 0.01;
      });
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2.5} rotationIntensity={0.5} floatIntensity={1.2}>
        {/* Inner pulsating dark energy core */}
        <mesh scale={1.2}>
          <sphereGeometry args={[1, 64, 64]} />
          <MeshDistortMaterial
            color="#050505"
            emissive="#4a0000"
            emissiveIntensity={1.5}
            distort={0.4}
            speed={4}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        {/* Outer Wireframe Hull */}
        <mesh scale={1.35}>
          <icosahedronGeometry args={[1, 2]} />
          <meshBasicMaterial color="#e60000" wireframe transparent opacity={0.15} />
        </mesh>

        {/* Gyroscopic Speed Rings */}
        <group ref={ringsRef}>
          {[1.6, 1.9, 2.2].map((radius, i) => (
            <mesh key={i} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
              <torusGeometry args={[radius, 0.015, 16, 100]} />
              <meshBasicMaterial 
                color={i === 1 ? "#ffffff" : "#e60000"} 
                transparent 
                opacity={i === 1 ? 0.8 : 0.4} 
              />
            </mesh>
          ))}
        </group>

        {/* High-speed particles / sparks */}
        <Sparkles
          count={150}
          scale={5}
          size={2}
          speed={0.4}
          opacity={0.8}
          color="#e60000"
        />
        <Sparkles
          count={50}
          scale={3}
          size={3}
          speed={0.8}
          opacity={1}
          color="#ffffff"
        />
      </Float>
    </group>
  );
}

export function HeroOrb3D() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[rgba(255,255,255,0.02)] shadow-[0_30px_90px_rgba(230,0,0,0.15)] sm:h-[420px]">
      <div className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(60%_50%_at_55%_35%,rgba(230,0,0,0.15),transparent_62%),radial-gradient(55%_40%_at_25%_80%,rgba(140,0,0,0.12),transparent_60%)]" />
      <Canvas
        frameloop="always"
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 5], fov: 45 }}
      >
        <ambientLight intensity={0.2} />
        <directionalLight position={[5, 5, 5]} intensity={2.0} color="#ffffff" />
        <pointLight position={[-3, -2, 2]} intensity={5.0} color="#e60000" distance={10} />
        <pointLight position={[3, 2, 2]} intensity={3.0} color="#ff3333" distance={10} />
        <EngineCore />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[rgba(2,2,2,1)] to-transparent" />
    </div>
  );
}

