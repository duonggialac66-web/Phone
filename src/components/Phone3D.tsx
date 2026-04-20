"use client";

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

import { useGLTF, Center } from "@react-three/drei";

function PhoneModel() {
  const groupRef = useRef<THREE.Group>(null);
  
  // Load the 3D model from the public directory
  const { scene } = useGLTF("/models/iphone_17_pro.glb");

  useFrame((state) => {
    if (groupRef.current) {
      // Rotation
      groupRef.current.rotation.y += 0.003;
      
      // Floating effect
      const t = state.clock.getElapsedTime();
      groupRef.current.position.y = Math.sin(t * 0.5) * 0.15;
      groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.05;
      groupRef.current.rotation.x = Math.cos(t * 0.3) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive 
          object={scene} 
          scale={0.9} 
          rotation={[0, -Math.PI / 8, 0]}
        />
      </Center>
    </group>
  );
}

// Ensure the GLTF is preloaded so it mounts instantly
useGLTF.preload("/models/iphone_17_pro.glb");

export default function Phone3D() {
  if (!isWebGLSupported()) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-40 h-72 bg-gradient-to-b from-card to-muted rounded-[2rem] mx-auto border border-border/50 shadow-2xl flex flex-col items-center justify-center relative">
            <div className="absolute top-4 w-12 h-1.5 bg-muted-foreground/20 rounded-full" />
            <div className="w-28 h-52 bg-primary/5 rounded-2xl border border-primary/20 mx-auto flex items-center justify-center">
              <div className="text-primary text-4xl">📱</div>
            </div>
            <div className="absolute bottom-4 w-8 h-1.5 bg-muted-foreground/20 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 40 }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.3} />
      <pointLight position={[4, 6, 4]} intensity={2} color="#60a5fa" />
      <pointLight position={[-4, -2, 2]} intensity={1.5} color="#a78bfa" />
      <pointLight position={[0, -4, 4]} intensity={0.8} color="#1d4ed8" />
      <spotLight
        position={[0, 8, 4]}
        angle={0.4}
        penumbra={1}
        intensity={3}
        color="#ffffff"
      />
      <Suspense fallback={null}>
        <PhoneModel />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(2 * Math.PI) / 3}
        />
      </Suspense>
    </Canvas>
  );
}
