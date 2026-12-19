"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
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

export function StylizedKart() {
  const kartRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Mesh[]>([]);
  const theme = useSyncExternalStore(subscribeTheme, getActiveTheme, () => "red");
  const isGreen = theme === "green";

  const bodyColor = isGreen ? "#081510" : "#08080a";
  const accentColor = isGreen ? "#10b981" : "#991b1b";
  const neonColor = isGreen ? "#4ade80" : "#dc2626";
  const hubAccentColor = isGreen ? "#4ade80" : "#d4af37";

  // Subtle floating animation and wheel rotation
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (kartRef.current) {
      kartRef.current.position.y = Math.sin(time * 1.5) * 0.01;
    }
    wheelsRef.current.forEach((wheel) => {
      if (wheel) {
        wheel.rotation.x = time * 3.5; // Simulate moving forward
      }
    });
  });

  // Materials
  const {
    bodyMaterial,
    accentMaterial,
    neonMaterial,
    hubAccentMaterial,
    tireMaterial,
    rimBaseMaterial,
    hubCapMaterial,
    glowUnderMaterial,
  } = useMemo(() => {
    return {
      bodyMaterial: new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.36,
        metalness: 0.55,
      }),
      accentMaterial: new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.2,
        metalness: 0.7,
      }),
      neonMaterial: new THREE.MeshStandardMaterial({
        color: neonColor,
        emissive: neonColor,
        emissiveIntensity: 1.6,
      }),
      hubAccentMaterial: new THREE.MeshStandardMaterial({
        color: hubAccentColor,
        emissive: hubAccentColor,
        emissiveIntensity: 0.9,
      }),
      tireMaterial: new THREE.MeshStandardMaterial({
        color: "#070708",
        roughness: 0.85,
        metalness: 0.2,
      }),
      rimBaseMaterial: new THREE.MeshStandardMaterial({
        color: "#dbeafe",
        roughness: 0.22,
        metalness: 0.72,
      }),
      hubCapMaterial: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.18,
        metalness: 0.7,
      }),
      glowUnderMaterial: new THREE.MeshStandardMaterial({
        color: neonColor,
        emissive: neonColor,
        emissiveIntensity: 1.1,
        transparent: true,
        opacity: 0.35,
      }),
    };
  }, [bodyColor, accentColor, neonColor, hubAccentColor]);

  const createWheel = (position: [number, number, number], index: number, isRear: boolean) => {
    const radius = isRear ? 0.36 : 0.3;
    const width = isRear ? 0.32 : 0.24;
    const rimRadius = radius * 0.65;
    const dir = position[0] > 0 ? 1 : -1;

    return (
      <group position={position} key={`wheel-${index}`}>
        {/* Tire */}
        <mesh ref={(el) => { if (el) wheelsRef.current[index] = el; }} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[radius, radius, width, 48]} />
          <primitive attach="material" object={tireMaterial} />
        </mesh>
        
        {/* Rim Assembly */}
        <group rotation={[0, 0, Math.PI / 2]} position={[dir * (width / 2 - 0.05), 0, 0]}>
          {/* Rim Base */}
          <mesh>
            <cylinderGeometry args={[rimRadius, rimRadius, 0.06, 24]} />
            <primitive attach="material" object={rimBaseMaterial} />
          </mesh>
          {/* Neon Rim Ring */}
          <mesh position={[dir * 0.03, 0, 0]}>
            <torusGeometry args={[rimRadius - 0.04, 0.015, 16, 48]} />
            <primitive attach="material" object={neonMaterial} />
          </mesh>
          {/* Inner spokes / Hub */}
          <mesh position={[dir * 0.01, 0, 0]}>
            <cylinderGeometry args={[rimRadius * 0.5, rimRadius * 0.5, 0.04, 16]} />
            <primitive attach="material" object={bodyMaterial} />
          </mesh>
          {/* Hub Cap */}
          <mesh position={[dir * 0.04, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
            <primitive attach="material" object={hubCapMaterial} />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group ref={kartRef} scale={1.3}>
      {/* Underglow Light Source */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.7, 0.02, 1.6]} />
        <primitive attach="material" object={glowUnderMaterial} />
      </mesh>

      {/* Main Floor / Chassis Base */}
      <group position={[0, 0.16, 0.1]}>
        <mesh>
          <boxGeometry args={[0.8, 0.04, 1.8]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Outer chassis rails */}
        <mesh position={[0.42, 0.02, 0]} rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.8]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh position={[-0.42, 0.02, 0]} rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.8]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
      </group>

      {/* Front Axle Area */}
      <group position={[0, 0.25, 1.0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.4]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Axle supports */}
        <mesh position={[0.4, 0, -0.1]} rotation={[-0.5, 0, 0]}>
          <boxGeometry args={[0.08, 0.06, 0.25]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh position={[-0.4, 0, -0.1]} rotation={[-0.5, 0, 0]}>
          <boxGeometry args={[0.08, 0.06, 0.25]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
      </group>
      
      {/* Rear Axle Area */}
      <group position={[0, 0.3, -0.85]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 1.6]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
      </group>

      {/* Engine Block behind seat */}
      <group position={[0, 0.3, -0.6]}>
        {/* Main engine block */}
        <mesh>
          <boxGeometry args={[0.55, 0.3, 0.4]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Engine top detail */}
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.45, 0.06, 0.3]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Engine accent */}
        <mesh position={[0, 0.18, -0.1]}>
          <boxGeometry args={[0.46, 0.07, 0.1]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        {/* Exhaust pipes */}
        <mesh position={[0.2, 0.15, -0.25]} rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.1]} />
          <primitive attach="material" object={rimBaseMaterial} />
        </mesh>
        <mesh position={[-0.2, 0.15, -0.25]} rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.1]} />
          <primitive attach="material" object={rimBaseMaterial} />
        </mesh>
      </group>

      {/* Structured Bucket Seat */}
      <group position={[0, 0.35, -0.15]}>
        {/* Seat Base (curved look using multiple pieces) */}
        <mesh position={[0, -0.15, 0.1]}>
          <boxGeometry args={[0.45, 0.08, 0.45]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Seat Back */}
        <mesh rotation={[-0.25, 0, 0]} position={[0, 0.1, -0.12]}>
          <boxGeometry args={[0.48, 0.55, 0.08]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Side Bolsters */}
        <mesh rotation={[-0.25, 0, 0]} position={[0.22, 0.1, -0.05]}>
          <boxGeometry args={[0.06, 0.5, 0.2]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh rotation={[-0.25, 0, 0]} position={[-0.22, 0.1, -0.05]}>
          <boxGeometry args={[0.06, 0.5, 0.2]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Seat Accent Line */}
        <mesh rotation={[-0.25, 0, 0]} position={[0, 0.38, -0.07]}>
          <boxGeometry args={[0.3, 0.02, 0.05]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
      </group>

      {/* Aerodynamic Side Pods */}
      <group position={[0.6, 0.25, 0.15]}>
        <mesh>
          <boxGeometry args={[0.35, 0.18, 1.0]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Air intake cutout illusion */}
        <mesh position={[0, 0, 0.48]}>
          <boxGeometry args={[0.25, 0.12, 0.05]} />
          <primitive attach="material" object={tireMaterial} />
        </mesh>
        {/* Emerald accent panel on top */}
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.25, 0.02, 0.9]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        {/* Neon edge strip */}
        <mesh position={[0.18, 0.05, 0]}>
          <boxGeometry args={[0.02, 0.02, 0.95]} />
          <primitive attach="material" object={neonMaterial} />
        </mesh>
      </group>

      <group position={[-0.6, 0.25, 0.15]}>
        <mesh>
          <boxGeometry args={[0.35, 0.18, 1.0]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh position={[0, 0, 0.48]}>
          <boxGeometry args={[0.25, 0.12, 0.05]} />
          <primitive attach="material" object={tireMaterial} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.25, 0.02, 0.9]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        <mesh position={[-0.18, 0.05, 0]}>
          <boxGeometry args={[0.02, 0.02, 0.95]} />
          <primitive attach="material" object={neonMaterial} />
        </mesh>
      </group>

      {/* Authentic Go-Kart Nassau Panel (Front Fairing) */}
      <group position={[0, 0.25, 0.85]}>
        {/* Main sloped smooth fairing */}
        <mesh rotation={[-0.45, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.32, 0.65, 32]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Accent strip on nose */}
        <mesh rotation={[-0.45, 0, 0]} position={[0, 0.05, 0.05]}>
          <cylinderGeometry args={[0.19, 0.33, 0.5, 32]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
      </group>

      {/* Front Wing (F1 Style) attached to nose */}
      <group position={[0, 0.12, 1.3]}>
        {/* Main Wing Plate */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.4, 0.03, 0.25]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Secondary Upper Flaps */}
        <mesh position={[0.4, 0.05, -0.05]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.15]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh position={[-0.4, 0.05, -0.05]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.15]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Side Endplates */}
        <mesh position={[0.7, 0.05, 0]}>
          <boxGeometry args={[0.03, 0.15, 0.3]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        <mesh position={[-0.7, 0.05, 0]}>
          <boxGeometry args={[0.03, 0.15, 0.3]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        {/* Front Wing Neon Lip */}
        <mesh position={[0, 0.02, 0.12]}>
          <boxGeometry args={[1.35, 0.015, 0.04]} />
          <primitive attach="material" object={neonMaterial} />
        </mesh>
      </group>

      {/* Steering Wheel Column & Wheel */}
      <group position={[0, 0.45, 0.45]} rotation={[0.65, 0, 0]}>
        {/* Column */}
        <mesh>
          <cylinderGeometry args={[0.03, 0.04, 0.45]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Dashboard/Display unit */}
        <mesh position={[0, 0.18, -0.06]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.2, 0.12, 0.03]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh position={[0, 0.18, -0.05]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.15, 0.08, 0.01]} />
          <primitive attach="material" object={tireMaterial} /> {/* Fake screen */}
        </mesh>
        {/* Wheel handles */}
        <mesh position={[0, 0.3, 0]}>
          <torusGeometry args={[0.16, 0.03, 16, 48]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Center hub */}
        <mesh position={[0, 0.3, 0.01]} rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03]} />
          <primitive attach="material" object={hubAccentMaterial} />
        </mesh>
      </group>

      {/* Rear Spoiler Assembly */}
      <group position={[0, 0.7, -1.0]}>
        {/* Main Wing Plate */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.4, 0.04, 0.35]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Secondary Wing Plane */}
        <mesh position={[0, 0.06, -0.08]}>
          <boxGeometry args={[1.35, 0.02, 0.2]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        {/* Emissive Strip */}
        <mesh position={[0, 0.07, 0.05]}>
          <boxGeometry args={[1.35, 0.01, 0.05]} />
          <primitive attach="material" object={neonMaterial} />
        </mesh>
        {/* Large Side Plates */}
        <mesh position={[0.7, -0.05, 0]}>
          <boxGeometry args={[0.04, 0.3, 0.4]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        <mesh position={[-0.7, -0.05, 0]}>
          <boxGeometry args={[0.04, 0.3, 0.4]} />
          <primitive attach="material" object={accentMaterial} />
        </mesh>
        {/* Wing Supports */}
        <mesh position={[0.35, -0.2, 0]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.05, 0.4, 0.2]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
        <mesh position={[-0.35, -0.2, 0]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.05, 0.4, 0.2]} />
          <primitive attach="material" object={bodyMaterial} />
        </mesh>
      </group>

      {/* Wheels */}
      {/* Front Left (Smaller) */}
      {createWheel([0.75, 0.3, 1.0], 0, false)}
      {/* Front Right (Smaller) */}
      {createWheel([-0.75, 0.3, 1.0], 1, false)}
      {/* Rear Left (Larger, Thicker) */}
      {createWheel([0.8, 0.36, -0.85], 2, true)}
      {/* Rear Right (Larger, Thicker) */}
      {createWheel([-0.8, 0.36, -0.85], 3, true)}
    </group>
  );
}
