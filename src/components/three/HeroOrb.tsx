"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { BakeShadows, MeshReflectorMaterial, Sparkles, Trail } from "@react-three/drei";
import { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const accentColor = "#14b8a6";
const goldColor = "#f4b942";
const trackBackground = "#030305";
const checkpoints = [0.15, 0.45, 0.75, 0.95] as const;

function seededUnit(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

const speedLinesData = Array.from({ length: 15 }, (_, index) => ({
  position: [
    (seededUnit(index, 1) - 0.5) * 15,
    seededUnit(index, 2) * 2,
    (seededUnit(index, 3) - 0.5) * 15,
  ] as [number, number, number],
  length: seededUnit(index, 4) * 3 + 1,
}));

const equalizerBars = Array.from({ length: 32 }, (_, index) => ({
  height: 20 + seededUnit(index, 5) * 80,
  duration: 0.5 + seededUnit(index, 6),
}));

function FallbackKart() {
  return (
    <>
      <Trail width={1.8} color={goldColor} length={30} decay={1} local={false} stride={0} interval={1}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.25, 0.05, 0.5]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </Trail>
      <Trail width={1.2} color="#000000" length={40} decay={0.5} local={false} stride={0} interval={2}>
        <mesh position={[0, -0.04, -0.1]}>
          <planeGeometry args={[0.2, 0.2]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.5} />
        </mesh>
      </Trail>
      <pointLight position={[0, 0.1, -0.2]} intensity={3} distance={4} color={accentColor} />
      <pointLight position={[0, -0.05, 0]} intensity={1.5} distance={2} color="#ffffff" />
    </>
  );
}

function KartTrack({ onUpdateTelemetry }: { onUpdateTelemetry: (speed: number, gforce: number, gear: number) => void }) {
  const kartRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const speedLinesRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const points = [
      new THREE.Vector3(-4, 0, -2),
      new THREE.Vector3(0, 0, -4),
      new THREE.Vector3(4, 0, -1),
      new THREE.Vector3(2.5, 0, 3),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(-2.5, 0, 4),
      new THREE.Vector3(-4.5, 0, 0),
    ];
    return new THREE.CatmullRomCurve3(points, true, "centripetal", 0.5);
  }, []);

  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 150, 0.08, 8, true), [curve]);
  const innerTubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 150, 0.03, 4, true), [curve]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const progress = (time * 0.15) % 1;
    const position = curve.getPointAt(progress);
    const tangent = curve.getTangentAt(progress);
    const nextTangent = curve.getTangentAt(((time + 0.01) * 0.15) % 1);
    const angleChange = tangent.angleTo(nextTangent);
    const driftAngle = Math.min(Math.max(angleChange * -120, -Math.PI / 3), Math.PI / 3);
    const speed = 110 + (1 - angleChange * 50) * 80;
    const gforce = 1 + angleChange * 150;
    const gear = speed > 160 ? 4 : speed > 120 ? 3 : 2;

    if (Math.floor(time * 60) % 5 === 0) {
      onUpdateTelemetry(speed, gforce, gear);
    }

    if (kartRef.current) {
      const target = position.clone().add(tangent);
      kartRef.current.position.copy(position);
      kartRef.current.lookAt(target);
      kartRef.current.rotation.y += driftAngle;
      kartRef.current.rotation.z = driftAngle * 0.5;
    }

    if (smokeRef.current) {
      const backOffset = tangent.clone().multiplyScalar(-0.3);
      smokeRef.current.position.copy(position).add(backOffset);
    }

    if (speedLinesRef.current) {
      speedLinesRef.current.rotation.y = time * 0.5;
    }
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <MeshReflectorMaterial
          resolution={128}
          mixBlur={0}
          mixStrength={10}
          roughness={0.8}
          depthScale={0}
          color="#050505"
          metalness={0.5}
          mirror={0.5}
        />
      </mesh>

      <gridHelper args={[30, 60, "#1a1a1a", "#080808"]} position={[0, -0.04, 0]} />

      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#000000" roughness={0.8} metalness={0.2} transparent opacity={0.6} />
      </mesh>

      <mesh geometry={innerTubeGeo}>
        <meshBasicMaterial color={accentColor} transparent opacity={0.4} />
      </mesh>

      {checkpoints.map((checkpoint) => {
        const point = curve.getPointAt(checkpoint);
        return <Checkpoint key={checkpoint} position={[point.x, 0.02, point.z]} />;
      })}

      <group ref={speedLinesRef}>
        {speedLinesData.map((data, index) => (
          <mesh key={index} position={data.position}>
            <boxGeometry args={[0.02, 0.02, data.length]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.3} />
          </mesh>
        ))}
      </group>

      <group ref={kartRef}>
        <FallbackKart />
      </group>

      <group ref={smokeRef}>
        <Sparkles count={80} scale={1.5} size={8} speed={0.4} opacity={0.4} color="#666666" noise={1.2} />
        <Sparkles count={30} scale={0.8} size={4} speed={1.8} opacity={0.9} color={goldColor} noise={0.5} />
      </group>
    </group>
  );
}

function Checkpoint({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;

    const pulse = Math.sin(state.clock.elapsedTime * 4) * 0.2 + 1;
    const material = meshRef.current.material;
    meshRef.current.scale.set(pulse, pulse, pulse);

    if (!Array.isArray(material)) {
      material.opacity = 0.4 + Math.sin(state.clock.elapsedTime * 8) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3, 0.4, 32]} />
      <meshBasicMaterial color={accentColor} transparent side={THREE.DoubleSide} />
    </mesh>
  );
}

function CinematicCamera() {
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const camera = state.camera;

    camera.position.set(
      Math.sin(time * 0.2) * 6,
      2.5 + Math.sin(time * 0.1) * 1.5,
      Math.cos(time * 0.2) * 6,
    );
    camera.lookAt(0, 0, 0);
    camera.rotation.z = Math.sin(time * 0.4) * 0.05;
  });

  return null;
}

function CinematicLighting() {
  const lightRef = useRef<THREE.SpotLight>(null);

  useFrame((state) => {
    if (!lightRef.current) return;

    const time = state.clock.elapsedTime;
    lightRef.current.position.x = Math.sin(time * 0.5) * 8;
    lightRef.current.position.z = Math.cos(time * 0.5) * 8;
    lightRef.current.target.position.set(0, 0, 0);
    lightRef.current.target.updateMatrixWorld();
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <spotLight
        ref={lightRef}
        position={[0, 8, 0]}
        angle={0.6}
        penumbra={0.8}
        intensity={4}
        color={accentColor}
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <pointLight position={[-3, 2, 2]} intensity={2} color="#ffffff" distance={10} />
      <pointLight position={[3, 1, -2]} intensity={1.5} color={goldColor} distance={15} />
    </>
  );
}

export function HeroOrb3D() {
  const [telemetry, setTelemetry] = useState({ speed: 142, gforce: 1.8, gear: 3 });

  const handleUpdateTelemetry = useCallback((speed: number, gforce: number, gear: number) => {
    setTelemetry((prev) => {
      const newSpeed = Math.floor(speed);
      if (prev.speed === newSpeed && prev.gear === gear) return prev;
      return {
        speed: newSpeed,
        gforce: Number(gforce.toFixed(2)),
        gear,
      };
    });
  }, []);

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#050505] shadow-[0_30px_90px_rgba(var(--accent-rgb),0.15)] sm:h-[480px]">
      <div className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(60%_50%_at_55%_35%,rgba(var(--accent-rgb),0.18),transparent_62%),radial-gradient(55%_40%_at_25%_80%,rgba(var(--accent-deep-rgb),0.15),transparent_60%)]" />

      <Canvas
        frameloop="always"
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        camera={{ fov: 50 }}
        shadows
      >
        <color attach="background" args={[trackBackground]} />
        <fog attach="fog" args={[trackBackground, 3, 15]} />
        <BakeShadows />
        <CinematicLighting />
        <KartTrack onUpdateTelemetry={handleUpdateTelemetry} />
        <CinematicCamera />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(3,3,5,0.95)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[rgba(3,3,5,1)] to-transparent" />

      <div className="pointer-events-none absolute top-6 left-6 flex items-center gap-3">
        <div className="flex h-3 w-3 items-center justify-center rounded-full bg-[var(--accent)]/20">
          <div className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse shadow-[0_0_8px_var(--accent)]" />
        </div>
        <span className="font-mono text-[11px] font-bold text-white/60 tracking-[0.2em]">LIVE TELEMETRY</span>
      </div>

      <div className="pointer-events-none absolute top-6 right-6 flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="font-mono text-[9px] text-white/40 tracking-widest">CURRENT GEAR</span>
          <span className="font-mono text-2xl font-bold text-[var(--accent)]">{telemetry.gear}</span>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-6 flex flex-col gap-1">
        <span className="font-mono text-[10px] text-white/40 tracking-widest">APEX VELOCITY</span>
        <span className="font-mono text-3xl font-bold text-white tracking-normal">
          {telemetry.speed}
          <span className="ml-1 text-sm text-[var(--accent)] tracking-normal">KM/H</span>
        </span>
        <div className="mt-1 h-1 w-24 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-75"
            style={{ width: `${Math.min((telemetry.speed / 200) * 100, 100)}%` }}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 right-6 flex flex-col gap-1 items-end">
        <span className="font-mono text-[10px] text-white/40 tracking-widest">LATERAL G-FORCE</span>
        <span className="font-mono text-3xl font-bold text-white tracking-normal">
          {telemetry.gforce.toFixed(2)}
          <span className="ml-1 text-sm text-[var(--accent)] tracking-normal">G</span>
        </span>
        <div className="mt-1 h-1 w-24 bg-white/10 rounded-full overflow-hidden flex justify-end">
          <div
            className="h-full bg-white transition-all duration-75"
            style={{ width: `${Math.min((telemetry.gforce / 3) * 100, 100)}%` }}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 flex h-12 w-64 items-end gap-[2px] opacity-30 [mask-image:linear-gradient(to_right,transparent,black,transparent)]">
        {equalizerBars.map((bar, index) => (
          <div
            key={index}
            className="w-1.5 bg-[var(--accent)] rounded-t-sm origin-bottom"
            style={{
              height: `${bar.height}%`,
              transition: "height 0.1s ease",
              animation: `pulse ${bar.duration}s infinite alternate`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
