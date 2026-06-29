"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { StylizedKart } from "@/components/three/StylizedKart";
import { RacingEnvironment } from "@/components/three/RacingEnvironment";

export function HeroKartScene() {
  const [hovered, setHovered] = useState(false);

  return (
    <div 
      className="w-full h-full cursor-grab active:cursor-grabbing"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Canvas
        frameloop="always"
        dpr={[1, 1.5]}
        camera={{ position: [5, 2.5, 4], fov: 42 }} // 3/4 front view
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.55} color="#f8fffb" />
        <directionalLight position={[0, 8, 0]} intensity={1.45} color="#ffffff" />
        <directionalLight position={[6, 3, -6]} intensity={3} color="#4ade80" />
        <directionalLight position={[-4, 2, 6]} intensity={0.9} color="#e2e8f0" />
        <pointLight position={[0, -0.2, 0]} intensity={1.8} color="#4ade80" distance={5} />

        <group position={[0, -0.6, 0]}>
          <StylizedKart />
          <RacingEnvironment opacity={0.6} />
        </group>

        <OrbitControls
          enableZoom={true}
          minDistance={3}
          maxDistance={8}
          enablePan={false}
          enableDamping={true}
          dampingFactor={0.05}
          autoRotate={!hovered}
          autoRotateSpeed={1.5}
          minPolarAngle={Math.PI / 3.5}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
    </div>
  );
}
