"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles, Trail, BakeShadows, MeshReflectorMaterial, Float, Environment } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef, useState, useEffect } from "react";

function DriftTrack({ onUpdateTelemetry }: { onUpdateTelemetry: (speed: number, gforce: number, gear: number) => void }) {
  const carRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const speedLinesRef = useRef<THREE.Group>(null);

  // Complex drift circuit curve with high-speed straights and tight hairpins
  const curve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-4, 0, -2),
      new THREE.Vector3(0, 0, -4),
      new THREE.Vector3(4, 0, -1),
      new THREE.Vector3(2.5, 0, 3),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-2.5, 0, 4),
      new THREE.Vector3(-4.5, 0, 0),
    ];
    return new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5);
  }, []);

  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 150, 0.08, 8, true), [curve]);
  const innerTubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 150, 0.03, 4, true), [curve]);

  const speedMultiplier = 0.15;

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const t = (time * speedMultiplier) % 1; 
    
    // Position and Tangent
    const pos = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    
    // Calculate curvature for dynamic drifting and telemetry
    const t2 = ((time + 0.01) * speedMultiplier) % 1;
    const pos2 = curve.getPointAt(t2);
    const tangent2 = curve.getTangentAt(t2);
    const angleChange = tangent.angleTo(tangent2); // Higher when turning
    
    // Dynamic Drift Angle: Oversteer significantly on corners
    const driftAngle = Math.min(Math.max(angleChange * -120, -Math.PI / 3), Math.PI / 3);

    // Telemetry updates
    const speed = 110 + (1 - angleChange * 50) * 80; // Speed drops in corners
    const gforce = 1.0 + (angleChange * 150); // G-force spikes in corners
    const gear = speed > 160 ? 4 : speed > 120 ? 3 : 2;
    
    // Update React state every 5 frames to avoid react render lag
    if (Math.floor(time * 60) % 5 === 0) {
      onUpdateTelemetry(speed, gforce, gear);
    }

    if (carRef.current) {
      carRef.current.position.copy(pos);
      // Look ahead
      const target = pos.clone().add(tangent);
      carRef.current.lookAt(target);
      // Apply drift yaw and slight roll
      carRef.current.rotation.y += driftAngle;
      carRef.current.rotation.z = driftAngle * 0.5; // body roll
    }

    if (smokeRef.current) {
      // Smoke trails from the rear tires
      const backOffset = tangent.clone().multiplyScalar(-0.3);
      smokeRef.current.position.copy(pos).add(backOffset);
    }

    if (speedLinesRef.current) {
      // Rotate speed lines around the center to create warp effect
      speedLinesRef.current.rotation.y = time * 0.5;
    }
  });

  // Checkpoints
  const checkpoints = [0.15, 0.45, 0.75, 0.95];

  return (
    <group>
      {/* Reflective Dark Metallic Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={512}
          mixBlur={1}
          mixStrength={80}
          roughness={0.15}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#050505"
          metalness={0.8}
          mirror={1}
        />
      </mesh>

      {/* Grid overlay */}
      <gridHelper args={[30, 60, '#1a1a1a', '#080808']} position={[0, -0.04, 0]} />

      {/* Outer Track Bounds */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#000" roughness={0.8} metalness={0.2} transparent opacity={0.6} />
      </mesh>
      
      {/* Glowing Racing Line */}
      <mesh geometry={innerTubeGeo}>
        <meshBasicMaterial color="#e10600" transparent opacity={0.4} />
      </mesh>

      {/* Glowing Checkpoints / Apex Indicators */}
      {checkpoints.map((u, i) => {
        const pt = curve.getPointAt(u);
        return (
          <Checkpoint key={i} position={[pt.x, 0.02, pt.z]} />
        )
      })}

      {/* Cinematic Speed Streaks */}
      <group ref={speedLinesRef}>
        {[...Array(15)].map((_, i) => (
          <mesh 
            key={i} 
            position={[
              (Math.random() - 0.5) * 15, 
              Math.random() * 2, 
              (Math.random() - 0.5) * 15
            ]}
          >
            <boxGeometry args={[0.02, 0.02, Math.random() * 3 + 1]} />
            <meshBasicMaterial color="#e10600" transparent opacity={0.3} />
          </mesh>
        ))}
      </group>

      {/* The Drifting Car/Energy Streak */}
      <group ref={carRef}>
        {/* Main Light Streak */}
        <Trail
          width={1.8}
          color="#ff2a1f"
          length={30}
          decay={1}
          local={false}
          stride={0}
          interval={1}
        >
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.25, 0.05, 0.5]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </Trail>

        {/* Fake Skid Marks (Dark Trail) */}
        <Trail
          width={1.2}
          color="#000000"
          length={40}
          decay={0.5}
          local={false}
          stride={0}
          interval={2}
        >
          <mesh position={[0, -0.04, -0.1]}>
            <planeGeometry args={[0.2, 0.2]} />
            <meshBasicMaterial color="#000" transparent opacity={0.5} />
          </mesh>
        </Trail>
        
        {/* Taillights & Ground Illumination */}
        <pointLight position={[0, 0.1, -0.2]} intensity={3} distance={4} color="#ff0000" />
        <pointLight position={[0, -0.05, 0]} intensity={1.5} distance={2} color="#ffffff" />
      </group>

      {/* Tire Smoke / Exhaust Particles */}
      <group ref={smokeRef}>
        <Sparkles
          count={80}
          scale={1.2}
          size={5}
          speed={0.2}
          opacity={0.3}
          color="#555555"
          noise={0.8}
        />
        <Sparkles
          count={30}
          scale={0.6}
          size={3}
          speed={1.5}
          opacity={0.8}
          color="#ffaa00"
          noise={0.3}
        />
      </group>
    </group>
  );
}

// Checkpoint Component with pulsing animation
function Checkpoint({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * 4) * 0.2 + 1;
      meshRef.current.scale.set(pulse, pulse, pulse);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (meshRef.current.material as any).opacity = 0.4 + Math.sin(state.clock.elapsedTime * 8) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3, 0.4, 32]} />
      <meshBasicMaterial color="#e10600" transparent side={THREE.DoubleSide} />
    </mesh>
  );
}

function CinematicCamera() {
  const { camera } = useThree();
  useFrame((state) => {
    // Dynamic orbiting camera that swoops and tracks
    const t = state.clock.elapsedTime;
    camera.position.x = Math.sin(t * 0.2) * 6;
    camera.position.y = 2.5 + Math.sin(t * 0.1) * 1.5;
    camera.position.z = Math.cos(t * 0.2) * 6;
    camera.lookAt(0, 0, 0);
    // Slight Dutch angle for speed sensation
    camera.rotation.z = Math.sin(t * 0.4) * 0.05;
  });
  return null;
}

// Rotating Spotlight for Track Environment
function CinematicLighting() {
  const lightRef = useRef<THREE.SpotLight>(null);
  
  useFrame((state) => {
    if (lightRef.current) {
      const t = state.clock.elapsedTime;
      lightRef.current.position.x = Math.sin(t * 0.5) * 8;
      lightRef.current.position.z = Math.cos(t * 0.5) * 8;
      lightRef.current.target.position.set(0,0,0);
      lightRef.current.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <spotLight 
        ref={lightRef}
        position={[0, 8, 0]} 
        angle={0.6}
        penumbra={0.8}
        intensity={4.0} 
        color="#e10600" 
        castShadow 
        shadow-mapSize={[512, 512]} 
      />
      <pointLight position={[-3, 2, 2]} intensity={2.0} color="#ffffff" distance={10} />
      <pointLight position={[3, 1, -2]} intensity={1.5} color="#ff2a1f" distance={15} />
    </>
  );
}

export function HeroOrb3D() {
  const [telemetry, setTelemetry] = useState({ speed: 142, gforce: 1.8, gear: 3 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleUpdateTelemetry = (speed: number, gforce: number, gear: number) => {
    setTelemetry({
      speed: Math.floor(speed),
      gforce: Number(gforce.toFixed(2)),
      gear,
    });
  };

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#050505] shadow-[0_30px_90px_rgba(225,6,0,0.15)] sm:h-[480px]">
      {/* Background Depth & Volumetric Illusion */}
      <div className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(60%_50%_at_55%_35%,rgba(225,6,0,0.18),transparent_62%),radial-gradient(55%_40%_at_25%_80%,rgba(122,5,5,0.15),transparent_60%)]" />
      
      {mounted && (
        <Canvas
          frameloop="always"
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          camera={{ fov: 50 }}
          shadows
        >
          <color attach="background" args={["#030305"]} />
          <fog attach="fog" args={["#030305", 3, 15]} />
          <BakeShadows />
          
          <CinematicLighting />
          <DriftTrack onUpdateTelemetry={handleUpdateTelemetry} />
          <CinematicCamera />
        </Canvas>
      )}
      
      {/* Vignette Overlay for Depth */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(3,3,5,0.95)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[rgba(3,3,5,1)] to-transparent" />
      
      {/* Racing HUD / Telemetry UI */}
      {mounted && (
        <>
          <div className="pointer-events-none absolute top-6 left-6 flex items-center gap-3">
            <div className="flex h-3 w-3 items-center justify-center rounded-full bg-[#e10600]/20">
              <div className="h-1.5 w-1.5 rounded-full bg-[#e10600] animate-pulse shadow-[0_0_8px_#e10600]" />
            </div>
            <span className="font-mono text-[11px] font-bold text-white/60 tracking-[0.2em]">LIVE TELEMETRY</span>
          </div>

          <div className="pointer-events-none absolute top-6 right-6 flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="font-mono text-[9px] text-white/40 tracking-widest">CURRENT GEAR</span>
              <span className="font-mono text-2xl font-bold text-[#e10600]">{telemetry.gear}</span>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-6 left-6 flex flex-col gap-1">
            <span className="font-mono text-[10px] text-white/40 tracking-widest">APEX VELOCITY</span>
            <span className="font-mono text-3xl font-bold text-white tracking-tighter">
              {telemetry.speed}
              <span className="ml-1 text-sm text-[#e10600] tracking-normal">KM/H</span>
            </span>
            <div className="mt-1 h-1 w-24 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#e10600] transition-all duration-75"
                style={{ width: `${(telemetry.speed / 200) * 100}%` }}
              />
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-6 right-6 flex flex-col gap-1 items-end">
            <span className="font-mono text-[10px] text-white/40 tracking-widest">LATERAL G-FORCE</span>
            <span className="font-mono text-3xl font-bold text-white tracking-tighter">
              {telemetry.gforce.toFixed(2)}
              <span className="ml-1 text-sm text-[#e10600] tracking-normal">G</span>
            </span>
            <div className="mt-1 h-1 w-24 bg-white/10 rounded-full overflow-hidden flex justify-end">
              <div 
                className="h-full bg-white transition-all duration-75"
                style={{ width: `${(telemetry.gforce / 3) * 100}%` }}
              />
            </div>
          </div>
          
          {/* Animated sound-reactive/engine pulse lines */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end gap-[2px] opacity-30 h-12 w-64 mask-image:linear-gradient(to_right,transparent,black,transparent)">
            {[...Array(32)].map((_, i) => (
              <div 
                key={i} 
                className="w-1.5 bg-[#e10600] rounded-t-sm origin-bottom"
                style={{
                  height: `${20 + Math.random() * 80}%`,
                  transition: 'height 0.1s ease',
                  animation: `pulse ${0.5 + Math.random()}s infinite alternate`
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
