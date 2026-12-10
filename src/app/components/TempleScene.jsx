"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useRef } from "react";

function RotatingTemple() {
  const templeRef = useRef();

  const texture = useTexture("/images/temple.png");

  useFrame((state, delta) => {
    if (templeRef.current) {
      templeRef.current.rotation.z += delta * 0.5;
    }
  });

  return (
    <mesh ref={templeRef}>
      <planeGeometry args={[4, 4]} />
      <meshBasicMaterial
        map={texture}
        transparent={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function TempleScene() {
  return (
    <div className="w-full h-[550px]">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#111111"]} />

        <RotatingTemple />
      </Canvas>
    </div>
  );
}