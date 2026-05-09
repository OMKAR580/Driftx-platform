"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Trail, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef } from "react";

function CircuitEngine() {
  const groupRef = useRef<THREE.Group | null>(null);
  const racerRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.1 + 0.3;
      groupRef.current.rotation.y = t * 0.15;
    }
    
    // Animate the racer along the ring
    if (racerRef.current) {
      const angle = t * 2.5; // speed
      const radius = 2;
      racerRef.current.position.x = Math.cos(angle) * radius;
      racerRef.current.position.z = Math.sin(angle) * radius;
      // Tilt racer slightly based on position
      racerRef.current.rotation.z = Math.sin(angle) * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        {/* Main Track Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2, 0.05, 16, 100]} />
          <meshStandardMaterial color="#0d0d0f" roughness={0.1} metalness={0.8} />
        </mesh>
        
        {/* Outer Glow Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.1, 0.01, 16, 100]} />
          <meshBasicMaterial color="#e10600" transparent opacity={0.3} />
        </mesh>
        
        {/* Inner Grid Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.9, 0.01, 16, 100]} />
          <meshBasicMaterial color="#7a0505" transparent opacity={0.5} wireframe />
        </mesh>

        {/* Central Hub / Core */}
        <mesh scale={0.6}>
          <octahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#050505" roughness={0.3} metalness={0.9} wireframe />
        </mesh>
        <mesh scale={0.5}>
          <sphereGeometry args={[1, 32, 32]} />
          <MeshDistortMaterial
            color="#050505"
            emissive="#7a0505"
            emissiveIntensity={1.2}
            distort={0.3}
            speed={3}
          />
        </mesh>

        {/* Racer Element moving around the track */}
        <Trail
          width={2.5}
          color="#e10600"
          length={12}
          decay={1.5}
          local={false}
          stride={0}
          interval={1}
        >
          <mesh ref={racerRef}>
            <boxGeometry args={[0.15, 0.05, 0.3]} />
            <meshBasicMaterial color="#f5f5f5" />
          </mesh>
        </Trail>

        {/* Tire Smoke / Dust Particles */}
        <Sparkles
          count={80}
          scale={5}
          size={2}
          speed={0.5}
          opacity={0.6}
          color="#7a0505"
        />
        <Sparkles
          count={40}
          scale={4}
          size={1.5}
          speed={0.8}
          opacity={0.8}
          color="#f5f5f5"
        />
      </Float>
    </group>
  );
}

export function HeroOrb3D() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[rgba(255,255,255,0.02)] shadow-[0_30px_90px_rgba(225,6,0,0.12)] sm:h-[420px]">
      <div className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(60%_50%_at_55%_35%,rgba(225,6,0,0.12),transparent_62%),radial-gradient(55%_40%_at_25%_80%,rgba(122,5,5,0.10),transparent_60%)]" />
      <Canvas
        frameloop="always"
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 2, 5], fov: 50 }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-3, -2, 2]} intensity={4.0} color="#e10600" distance={10} />
        <pointLight position={[3, 2, 2]} intensity={2.0} color="#ff2a1f" distance={10} />
        <CircuitEngine />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[rgba(5,5,5,1)] to-transparent" />
    </div>
  );
}

