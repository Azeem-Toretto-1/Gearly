"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LOADER_MODELS } from "@/config/loader";

export interface LoaderAnimationState {
  pcProgress: number;
  ps5Progress: number;
  xboxProgress: number;
}

interface NormalizedModelProps {
  url: string;
  targetSpan: number;
  baseRotation: [number, number, number];
  onUpdate: (
    group: THREE.Group,
    viewportWidth: number,
    viewportHeight: number
  ) => void;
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
    const responsiveFactor = viewport.width < 4.5 ? 0.68 : 1;
    return (targetSpan / maxDim) * responsiveFactor;
  }, [scene, targetSpan, viewport.width]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    group.scale.setScalar(normalizedScale);
    onUpdate(group, viewport.width, viewport.height);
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
 * Loads all three flagship GLB models and drives their sequential
 * pass-through trajectories behind the GEARLY foreground branding.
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
      {/* Product 1: Gaming PC — Left to Right */}
      <NormalizedPassModel
        url={LOADER_MODELS.gamingPc}
        targetSpan={2.6}
        baseRotation={[0.12, 0.45, 0]}
        onUpdate={(group, vw) => {
          const p = animState.current.pcProgress;
          const active = p > 0.001 && p < 0.999;
          group.visible = active;
          if (!active) return;

          const margin = vw * 0.75 + 2.2;
          group.position.set(THREE.MathUtils.lerp(-margin, margin, p), -0.05, -0.5);
          group.rotation.y = 0.45 + p * 0.55;
        }}
      />

      {/* Product 2: PlayStation 5 — Right to Left */}
      <NormalizedPassModel
        url={LOADER_MODELS.ps5}
        targetSpan={2.5}
        baseRotation={[0.1, -0.5, 0.06]}
        onUpdate={(group, vw) => {
          const p = animState.current.ps5Progress;
          const active = p > 0.001 && p < 0.999;
          group.visible = active;
          if (!active) return;

          const margin = vw * 0.75 + 2.0;
          group.position.set(THREE.MathUtils.lerp(margin, -margin, p), 0, -0.5);
          group.rotation.y = -0.5 - p * 0.6;
        }}
      />

      {/* Product 3: Xbox Controller — Top to Bottom */}
      <NormalizedPassModel
        url={LOADER_MODELS.xboxController}
        targetSpan={2.1}
        baseRotation={[0.25, -0.3, 0]}
        onUpdate={(group, _vw, vh) => {
          const p = animState.current.xboxProgress;
          const active = p > 0.001 && p < 0.999;
          group.visible = active;
          if (!active) return;

          const margin = vh * 0.75 + 2.0;
          group.position.set(0, THREE.MathUtils.lerp(margin, -margin, p), -0.4);
          group.rotation.x = 0.25 + p * 0.65;
          group.rotation.y = -0.3 + p * 0.45;
        }}
      />
    </>
  );
}

useGLTF.preload(LOADER_MODELS.gamingPc);
useGLTF.preload(LOADER_MODELS.ps5);
useGLTF.preload(LOADER_MODELS.xboxController);
