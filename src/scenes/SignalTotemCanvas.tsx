"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const BAR_COUNT = 52;

function AcousticWaveMonolith({
  paused,
  pointerRef,
  scrollRef,
}: {
  paused: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const barsRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const particleSeeds = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        x: ((i * 37) % 100) / 25 - 2,
        y: ((i * 53) % 100) / 35 - 1.4,
        z: ((i * 19) % 100) / 40 - 1.2,
        speed: 0.35 + (i % 5) * 0.12,
        phase: i * 0.7,
      })),
    []
  );

  useEffect(() => {
    const mesh = barsRef.current;
    if (!mesh) return;
    for (let i = 0; i < BAR_COUNT; i++) {
      const ratio = i / (BAR_COUNT - 1);
      // Warm orange center peak transitioning into obsidian charcoal outer bars
      const centerWeight = Math.exp(-Math.pow((ratio - 0.5) * 2.8, 2));
      color.set("#2A2826").lerp(new THREE.Color("#F47735"), centerWeight * 0.95);
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [color]);

  useFrame((state, rawDelta) => {
    if (paused) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const scrollProgress = scrollRef.current;

    if (groupRef.current) {
      const targetRotY = -0.35 + pointerRef.current.x * 0.35 + scrollProgress * 1.15;
      const targetRotX = 0.14 - pointerRef.current.y * 0.22;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 4.5)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 4.5)
      );
    }

    const mesh = barsRef.current;
    if (mesh) {
      for (let i = 0; i < BAR_COUNT; i++) {
        const norm = (i / (BAR_COUNT - 1)) * 2 - 1; // -1..1
        const envelope = Math.exp(-norm * norm * 1.6);
        const waveA = Math.sin(i * 0.32 - t * 2.4);
        const waveB = Math.cos(i * 0.18 + t * 1.5);
        const pointerBoost =
          Math.exp(-Math.pow((norm - pointerRef.current.x) * 3.2, 2)) * 0.55;

        const height =
          (0.32 + envelope * 1.65 + pointerBoost) *
          (0.68 + 0.32 * (waveA * 0.65 + waveB * 0.35));

        const x = norm * 2.35;
        const z = Math.sin(norm * Math.PI * 1.2 + t * 0.55) * 0.48;
        const y = Math.sin(norm * Math.PI + t * 0.8) * 0.08;

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, norm * 0.35, 0);
        dummy.scale.set(1, Math.max(0.15, height), 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    const pMesh = particlesRef.current;
    if (pMesh) {
      for (let i = 0; i < particleSeeds.length; i++) {
        const s = particleSeeds[i];
        dummy.position.set(
          s.x + Math.sin(t * s.speed + s.phase) * 0.15,
          s.y + Math.cos(t * s.speed * 0.8 + s.phase) * 0.18,
          s.z
        );
        dummy.rotation.set(0, 0, 0);
        const sScale = 0.7 + 0.4 * Math.sin(t * 1.8 + s.phase);
        dummy.scale.setScalar(sScale);
        dummy.updateMatrix();
        pMesh.setMatrixAt(i, dummy.matrix);
      }
      pMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={barsRef} args={[undefined, undefined, BAR_COUNT]}>
        <boxGeometry args={[0.048, 1, 0.12]} />
        <meshStandardMaterial
          roughness={0.22}
          metalness={0.78}
        />
      </instancedMesh>

      <instancedMesh
        ref={particlesRef}
        args={[undefined, undefined, particleSeeds.length]}
      >
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial color="#FF9B62" transparent opacity={0.7} />
      </instancedMesh>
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
        camera={{ position: [0, 0.15, 4.4], fov: 40 }}
        frameloop={paused ? "never" : "always"}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 5, 4]} intensity={2.2} color="#FF9B62" />
        <directionalLight position={[-4, 2, -2]} intensity={1.1} color="#F5F0E8" />
        <pointLight position={[0, 0, 2.5]} intensity={1.4} color="#F47735" />
        <AcousticWaveMonolith
          paused={paused}
          pointerRef={pointerRef}
          scrollRef={scrollRef}
        />
      </Canvas>
    </div>
  );
}
