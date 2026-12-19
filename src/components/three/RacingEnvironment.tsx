"use client";

import { useRef, useSyncExternalStore } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function getActiveTheme(): "red" | "green" {
  if (typeof document === "undefined") return "red";
  return document.documentElement.dataset.theme === "green" ? "green" : "red";
}

function subscribeTheme(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("driftx-theme-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("driftx-theme-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

const ringIndexes = Array.from({ length: 6 }, (_, index) => index);
const speedTrails = Array.from({ length: 30 }, (_, index) => {
  const seededValue = (offset: number) => {
    const value = Math.sin((index + 1) * (offset + 12.9898)) * 43758.5453;
    return value - Math.floor(value);
  };

  return {
    position: [
      (seededValue(1) - 0.5) * 6,
      (seededValue(2) - 0.5) * 4 + 1,
      (seededValue(3) - 0.5) * 8 - 2,
    ] as [number, number, number],
    length: seededValue(4) * 1.5 + 0.5,
    opacity: 0.1 + seededValue(5) * 0.15,
  };
});

export function RacingEnvironment({ opacity = 1 }: { opacity?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<THREE.Mesh[]>([]);
  const theme = useSyncExternalStore(subscribeTheme, getActiveTheme, () => "red");
  const isGreen = theme === "green";

  const primaryLine = isGreen ? "#4ade80" : "#dc2626";
  const secondaryLine = isGreen ? "#10b981" : "#991b1b";
  const floorGlow = isGreen ? "#064e3b" : "#450a0a";

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    ringRefs.current.forEach((ring, index) => {
      if (ring) {
        ring.rotation.z = time * (0.3 + index * 0.1);
        ring.scale.setScalar(1 + Math.sin(time * 2 + index) * 0.02);
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.5, -3]}>
      {ringIndexes.map((i) => (
        <mesh 
          key={`ring-${i}`} 
          ref={(el) => { if (el) ringRefs.current[i] = el; }}
          rotation={[Math.PI / 2 + (i * 0.05), i * 0.1, 0]}
          position={[0, 0, -i * 1.5]}
        >
          <torusGeometry args={[1.8 + i * 0.4, 0.015 + (i * 0.003), 16, 64]} />
          <meshStandardMaterial 
            color={i % 2 === 0 ? primaryLine : secondaryLine} 
            emissive={i % 2 === 0 ? primaryLine : secondaryLine} 
            emissiveIntensity={1.0 - i * 0.15}
            transparent
            opacity={(0.4 - i * 0.06) * opacity}
          />
        </mesh>
      ))}

      <group>
        {speedTrails.map((trail, i) => (
          <mesh 
            key={`trail-${i}`} 
            position={trail.position}
          >
            <boxGeometry args={[0.015, 0.015, trail.length]} />
            <meshBasicMaterial 
              color={primaryLine} 
              transparent 
              opacity={trail.opacity * opacity} 
            />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[15, 15]} />
        <meshBasicMaterial 
          color={floorGlow} 
          transparent 
          opacity={0.05 * opacity} 
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
