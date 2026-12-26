"use client";

import { useMemo, useRef } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { HERO_PC_MODEL } from "@/config/hero";

export interface HeroPcModelProps {
  isFloatingActive: boolean;
}

const BASE_ROTATION_Y = -0.42;
const BASE_ROTATION_X = 0.06;

/**
 * Renders the supplied Gaming PC with runtime-fixed tempered glass materials,
 * stable normalized responsive scale, and subtle post-reveal floating motion.
 */
export function HeroPcModel({ isFloatingActive }: HeroPcModelProps) {
  const { scene } = useGLTF(HERO_PC_MODEL.path);
  const { viewport } = useThree();
  const prefersReducedMotion = useReducedMotion();

  const groupRef = useRef<THREE.Group>(null);
  const floatClockRef = useRef(0);

  // Fix opaque/chrome-exported glass materials so internal PC components are visible
  useMemo(() => {
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];

      mats.forEach((mat) => {
        if (
          mat instanceof THREE.MeshStandardMaterial &&
          mat.name.toLowerCase().includes("translucent_glass")
        ) {
          mat.transparent = true;
          mat.opacity = 0.18;
          mat.metalness = 0.08;
          mat.roughness = 0.06;
          mat.depthWrite = false;
          mat.color.set("#11161f");
          mat.envMapIntensity = 0.75;
          mat.needsUpdate = true;
        }
      });
    });
  }, [scene]);

  // Compute unscaled bounding box once when the GLB scene loads
  const baseScale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return 2.75 / maxDim;
  }, [scene]);

  const responsiveFactor =
    viewport.width < 4.2 ? 0.8 : viewport.width < 6.4 ? 0.92 : 1;
  const normalizedScale = baseScale * responsiveFactor;

  useFrame((_state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    group.scale.setScalar(normalizedScale);

    if (prefersReducedMotion || !isFloatingActive) return;

    const safeDelta = Math.min(delta, 0.05);
    floatClockRef.current += safeDelta;
    const t = floatClockRef.current;

    // Subtle, slow vertical suspension and gentle left-right breathing
    group.position.y = Math.sin(t * 0.9) * 0.045;
    group.rotation.y = BASE_ROTATION_Y + Math.sin(t * 0.45) * 0.075;
    group.rotation.x = BASE_ROTATION_X + Math.cos(t * 0.55) * 0.015;
  });

  return (
    <group ref={groupRef} rotation={[BASE_ROTATION_X, BASE_ROTATION_Y, 0]}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
}

useGLTF.preload(HERO_PC_MODEL.path);
