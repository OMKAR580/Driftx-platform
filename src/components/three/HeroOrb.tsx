"use client";

import { Canvas } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo, useRef } from "react";

function Orb() {
  const groupRef = useRef<THREE.Group | null>(null);
  const coreMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#111a34"),
        roughness: 0.24,
        metalness: 0.62,
        emissive: new THREE.Color("#0b1a2a"),
        emissiveIntensity: 0.85,
      }),
    [],
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.y = t * 0.28;
    g.rotation.x = Math.sin(t * 0.55) * 0.12;
    g.position.y = Math.sin(t * 0.8) * 0.12;
  });

  return (
    <group ref={groupRef}>
      <mesh material={coreMaterial}>
        <icosahedronGeometry args={[1.35, 7]} />
      </mesh>
      <mesh scale={1.02}>
        <icosahedronGeometry args={[1.35, 2]} />
        <meshBasicMaterial color="#41e6ff" wireframe transparent opacity={0.18} />
      </mesh>
      <mesh scale={1.62}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#41e6ff" transparent opacity={0.08} />
      </mesh>
    </group>
  );
}

export function HeroOrb3D() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[rgba(255,255,255,0.03)] shadow-[0_30px_90px_rgba(0,0,0,0.55)] sm:h-[420px]">
      <div className="pointer-events-none absolute inset-0 opacity-90 [background:radial-gradient(60%_50%_at_55%_35%,rgba(65,230,255,0.18),transparent_62%),radial-gradient(55%_40%_at_25%_80%,rgba(255,59,107,0.10),transparent_60%)]" />
      <Canvas
        frameloop="always"
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 4.2], fov: 45 }}
      >
        <ambientLight intensity={0.58} />
        <directionalLight position={[3, 2, 4]} intensity={1.5} />
        <pointLight position={[-2.5, -1.2, 2]} intensity={2.1} color="#41e6ff" />
        <pointLight position={[2.2, 1.1, 2]} intensity={1.35} color="#ff3b6b" />
        <Orb />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[rgba(5,6,10,0.75)] to-transparent" />
    </div>
  );
}

