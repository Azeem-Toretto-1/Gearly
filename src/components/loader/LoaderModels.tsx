"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LOADER_MODELS } from "@/config/loader";

export interface LoaderAnimationState {
  ps5Progress: number;
  keyboardProgress: number;
  xboxProgress: number;
}

interface NormalizedModelProps {
  url: string;
  targetSpan: number;
  baseRotation: [number, number, number];
  onUpdate: (group: THREE.Group, viewportWidth: number) => void;
}

function NormalizedPassModel({
  url,
  targetSpan,
  baseRotation,
  onUpdate,
}: NormalizedModelProps) {
  const { scene } = useGLTF(url);
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const normalizedScale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const isMobile = viewport.width < 4.5;
    const isTablet = viewport.width >= 4.5 && viewport.width < 6.8;
    const responsiveFactor = isMobile ? 0.65 : isTablet ? 0.85 : 1;
    return (targetSpan / maxDim) * responsiveFactor;
  }, [scene, targetSpan, viewport.width]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    group.scale.setScalar(normalizedScale);
    onUpdate(group, viewport.width);
  });

  return (
    <group ref={groupRef} rotation={baseRotation} visible={false}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
}

export interface LoaderModelsProps {
  animState: MutableRefObject<LoaderAnimationState>;
  onReady: () => void;
}

/**
 * Loads the PS5, Gaming Keyboard, and Xbox Controller GLB models and drives
 * their sequential Left -> Right passes behind the GEARLY foreground branding.
 */
export function LoaderModels({ animState, onReady }: LoaderModelsProps) {
  const hasNotifiedRef = useRef(false);

  useEffect(() => {
    if (!hasNotifiedRef.current) {
      hasNotifiedRef.current = true;
      onReady();
    }
  }, [onReady]);

  return (
    <>
      {/* 1. PlayStation 5 — Left -> Right */}
      <NormalizedPassModel
        url={LOADER_MODELS.ps5}
        targetSpan={2.5}
        baseRotation={[0.1, -0.45, 0.05]}
        onUpdate={(group, vw) => {
          const p = animState.current.ps5Progress;
          const active = p > 0.001 && p < 0.999;
          group.visible = active;
          if (!active) return;

          const margin = vw * 0.68 + 2.2;
          group.position.set(THREE.MathUtils.lerp(-margin, margin, p), 0, -0.6);
          group.rotation.y = -0.45 + p * 0.55;
        }}
      />

      {/* 2. Gaming Keyboard — Left -> Right */}
      <NormalizedPassModel
        url={LOADER_MODELS.keyboard}
        targetSpan={2.5}
        baseRotation={[0.32, 0.18, -0.05]}
        onUpdate={(group, vw) => {
          const p = animState.current.keyboardProgress;
          const active = p > 0.001 && p < 0.999;
          group.visible = active;
          if (!active) return;

          const margin = vw * 0.68 + 2.2;
          group.position.set(THREE.MathUtils.lerp(-margin, margin, p), 0, -0.6);
          group.rotation.y = 0.18 + p * 0.4;
        }}
      />

      {/* 3. Xbox Controller — Left -> Right */}
      <NormalizedPassModel
        url={LOADER_MODELS.xboxController}
        targetSpan={2.2}
        baseRotation={[0.22, -0.35, 0]}
        onUpdate={(group, vw) => {
          const p = animState.current.xboxProgress;
          const active = p > 0.001 && p < 0.999;
          group.visible = active;
          if (!active) return;

          const margin = vw * 0.68 + 2.2;
          group.position.set(THREE.MathUtils.lerp(-margin, margin, p), 0, -0.5);
          group.rotation.y = -0.35 + p * 0.55;
        }}
      />
    </>
  );
}

useGLTF.preload(LOADER_MODELS.ps5);
useGLTF.preload(LOADER_MODELS.keyboard);
useGLTF.preload(LOADER_MODELS.xboxController);
