"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function StudioMicrophoneAssembly({
  paused,
  pointerRef,
  scrollRef,
}: {
  paused: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const coreGlowRef = useRef<THREE.Mesh>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    if (paused) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const scrollProgress = scrollRef.current;

    if (rigRef.current) {
      // Smooth studio orbit + cursor lean + scroll elevation
      const baseAngle = -0.35 + Math.sin(t * 0.45) * 0.14;
      const targetRotY = baseAngle + pointerRef.current.x * 0.42 + scrollProgress * 1.4;
      const targetRotX = 0.12 - pointerRef.current.y * 0.24 - scrollProgress * 0.25;
      const targetY = Math.sin(t * 1.1) * 0.08;

      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 4.5)
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 4.5)
      );
      rigRef.current.position.y = THREE.MathUtils.lerp(
        rigRef.current.position.y,
        targetY,
        Math.min(1, delta * 4)
      );
    }

    if (coreGlowRef.current) {
      const pulse = 0.92 + Math.sin(t * 2.2) * 0.08;
      coreGlowRef.current.scale.set(pulse, pulse, pulse);
    }

    if (shockRingRef.current) {
      shockRingRef.current.rotation.z = Math.sin(t * 0.7) * 0.06;
    }
  });

  return (
    <group ref={rigRef} position={[0, -0.1, 0]} rotation={[0.12, -0.35, -0.06]}>
      {/* Outer Protective Wireframe Capsule Grille */}
      <mesh position={[0, 0.92, 0]}>
        <capsuleGeometry args={[0.52, 0.56, 12, 24]} />
        <meshStandardMaterial
          color="#D8D2C7"
          roughness={0.28}
          metalness={0.92}
          wireframe
        />
      </mesh>

      {/* Inner Dark Acoustic Mesh Shell */}
      <mesh position={[0, 0.92, 0]}>
        <capsuleGeometry args={[0.47, 0.5, 16, 28]} />
        <meshStandardMaterial
          color="#161616"
          roughness={0.65}
          metalness={0.45}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Glowing Studio Voice-Coil Capsule Core */}
      <mesh ref={coreGlowRef} position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.42, 24]} />
        <meshStandardMaterial
          color="#F47735"
          emissive="#F47735"
          emissiveIntensity={1.65}
          roughness={0.2}
          metalness={0.5}
        />
      </mesh>

      {/* Machined Anodized Orange Accent Collar */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.55, 0.51, 0.12, 48]} />
        <meshStandardMaterial
          color="#F47735"
          emissive="#F47735"
          emissiveIntensity={0.28}
          roughness={0.22}
          metalness={0.85}
        />
      </mesh>

      {/* Main Obsidian Cylindrical Mic Body */}
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[0.5, 0.44, 1.3, 48]} />
        <meshStandardMaterial
          color="#1A1A1A"
          roughness={0.24}
          metalness={0.88}
        />
      </mesh>

      {/* Recessed Gain Dial / Indicator Notch on Mic Face */}
      <mesh position={[0, -0.18, 0.49]}>
        <boxGeometry args={[0.14, 0.28, 0.04]} />
        <meshStandardMaterial
          color="#F47735"
          emissive="#F47735"
          emissiveIntensity={0.9}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>

      {/* Bottom XLR Base Tail */}
      <mesh position={[0, -1.12, 0]}>
        <cylinderGeometry args={[0.36, 0.26, 0.22, 36]} />
        <meshStandardMaterial
          color="#2C2C2C"
          roughness={0.25}
          metalness={0.92}
        />
      </mesh>

      {/* Studio Shock-Mount Suspension Cradle */}
      <group ref={shockRingRef} position={[0, -0.45, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.78, 0.032, 16, 64]} />
          <meshStandardMaterial
            color="#2A2A2A"
            roughness={0.28}
            metalness={0.88}
          />
        </mesh>

        {/* Four Tension Struts */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.62, 0, Math.sin(angle) * 0.62]}
            rotation={[0, -angle, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.015, 0.015, 0.34, 10]} />
            <meshStandardMaterial
              color="#F47735"
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
        ))}

        {/* U-Shaped Studio Yoke Mount */}
        <mesh position={[-0.84, -0.32, 0]}>
          <boxGeometry args={[0.08, 0.72, 0.14]} />
          <meshStandardMaterial color="#252525" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh position={[0.84, -0.32, 0]}>
          <boxGeometry args={[0.08, 0.72, 0.14]} />
          <meshStandardMaterial color="#252525" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh position={[0, -0.72, 0]}>
          <boxGeometry args={[1.76, 0.09, 0.16]} />
          <meshStandardMaterial color="#252525" roughness={0.3} metalness={0.85} />
        </mesh>

        {/* Left & Right Orange Knurled Thumbscrews */}
        <mesh position={[-0.93, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.1, 20]} />
          <meshStandardMaterial
            color="#F47735"
            roughness={0.25}
            metalness={0.82}
          />
        </mesh>
        <mesh position={[0.93, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.1, 20]} />
          <meshStandardMaterial
            color="#F47735"
            roughness={0.25}
            metalness={0.82}
          />
        </mesh>

        {/* Vertical Studio Stand Column */}
        <mesh position={[0, -1.25, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 1.0, 24]} />
          <meshStandardMaterial color="#181818" roughness={0.35} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

export function SignalTotemCanvas({ paused = false }: { paused?: boolean }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  useEffect(() => {
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (!canHover) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const handleScroll = () => {
      const total =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      scrollRef.current = total > 0 ? window.scrollY / total : 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="relative w-full h-full" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.2, 4.9], fov: 38 }}
        frameloop={paused ? "never" : "always"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 6, 4]} intensity={2.6} color="#FF9B62" />
        <directionalLight position={[-5, 3, -3]} intensity={1.6} color="#F5F0E8" />
        <pointLight position={[0, 1.2, 2.6]} intensity={2.1} color="#F47735" />
        <pointLight position={[0, -2, -2]} intensity={0.9} color="#F5F0E8" />
        <StudioMicrophoneAssembly
          paused={paused}
          pointerRef={pointerRef}
          scrollRef={scrollRef}
        />
      </Canvas>
    </div>
  );
}
