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
 * Renders the supplied Custom Gaming PC with normalized responsive scale
 * and an understated floating animation after ScrollReveal completes.
 */
export function HeroPcModel({ isFloatingActive }: HeroPcModelProps) {
  const { scene } = useGLTF(HERO_PC_MODEL.path);
  const { viewport } = useThree();
  const prefersReducedMotion = useReducedMotion();

  const groupRef = useRef<THREE.Group>(null);
  const floatClockRef = useRef(0);

  const normalizedScale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const isMobile = viewport.width < 4.2;
    const isTablet = viewport.width >= 4.2 && viewport.width < 6.4;
    const responsiveFactor = isMobile ? 0.8 : isTablet ? 0.92 : 1;
    return (2.75 / maxDim) * responsiveFactor;
  }, [scene, viewport.width]);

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
