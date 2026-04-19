"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";

function Orb() {
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#0b0f1e"),
      roughness: 0.18,
      metalness: 0.25,
      transmission: 0.55,
      thickness: 0.7,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      emissive: new THREE.Color("#00141a"),
      emissiveIntensity: 0.55,
    });
    return m;
  }, []);

  return (
    <Float
      speed={1.8}
      rotationIntensity={0.45}
      floatIntensity={0.8}
      floatingRange={[-0.35, 0.35]}
    >
      <mesh material={material}>
        <icosahedronGeometry args={[1.35, 7]} />
      </mesh>
      <mesh scale={1.62}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial
          color="#41e6ff"
          transparent
          opacity={0.07}
        />
      </mesh>
    </Float>
  );
}

export function HeroOrb3D() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[rgba(255,255,255,0.03)] shadow-[0_30px_90px_rgba(0,0,0,0.55)] sm:h-[420px]">
      <div className="pointer-events-none absolute inset-0 opacity-90 [background:radial-gradient(60%_50%_at_55%_35%,rgba(65,230,255,0.18),transparent_62%),radial-gradient(55%_40%_at_25%_80%,rgba(255,59,107,0.10),transparent_60%)]" />
      <Canvas
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 4.2], fov: 45 }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 2, 4]} intensity={1.2} />
        <pointLight position={[-2.5, -1.2, 2]} intensity={1.4} color="#41e6ff" />
        <pointLight position={[2.2, 1.1, 2]} intensity={0.9} color="#ff3b6b" />
        <Environment preset="city" />
        <Orb />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[rgba(5,6,10,0.75)] to-transparent" />
    </div>
  );
}

