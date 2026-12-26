"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LOADER_MODELS } from "@/config/loader";

export interface LoaderAnimationState {
  keyboardActive: boolean;
  ps5Progress: number;
  xboxProgress: number;
}

const KEYBOARD_CLONE_COUNT = 3;

interface KeyboardMarqueeProps {
  animState: MutableRefObject<LoaderAnimationState>;
}

/**
 * Seamless infinite horizontal 3D keyboard marquee (Left -> Right)
 * using a single cached GLB with 3 cloned scene instances.
 */
function KeyboardMarquee({ animState }: KeyboardMarqueeProps) {
  const { scene } = useGLTF(LOADER_MODELS.keyboard);
  const { viewport } = useThree();
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const travelDistanceRef = useRef(0);

  // Clone once so all 3 instances share GPU geometries & materials
  const clones = useMemo(
    () => Array.from({ length: KEYBOARD_CLONE_COUNT }, () => scene.clone()),
    [scene]
  );

  const normalizedScale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const isMobile = viewport.width < 4.5;
    const isTablet = viewport.width >= 4.5 && viewport.width < 6.8;
    const responsiveFactor = isMobile ? 0.62 : isTablet ? 0.82 : 1;
    return (2.5 / maxDim) * responsiveFactor;
  }, [scene, viewport.width]);

  useFrame((state, delta) => {
    if (!animState.current.keyboardActive) {
      for (let i = 0; i < KEYBOARD_CLONE_COUNT; i++) {
        const g = groupRefs.current[i];
        if (g) g.visible = false;
      }
      return;
    }

    // Clamp delta to prevent large jumps on tab switch
    const safeDelta = Math.min(delta, 0.05);
    const spacing = Math.max(viewport.width * 0.65, 3.6);
    const totalWidth = spacing * KEYBOARD_CLONE_COUNT;
    const speed = viewport.width < 4.5 ? 2.6 : 3.4;

    travelDistanceRef.current += safeDelta * speed;
    const dist = travelDistanceRef.current;
    const halfSpan = totalWidth / 2;
    const visibleLimit = viewport.width / 2 + 2.2;
    const elapsed = state.clock.getElapsedTime();

    for (let i = 0; i < KEYBOARD_CLONE_COUNT; i++) {
      const group = groupRefs.current[i];
      if (!group) continue;

      const offsetDist = dist - i * spacing;
      if (offsetDist < 0) {
        group.visible = false;
        continue;
      }

      const wrapped = offsetDist % totalWidth;
      const x = -halfSpan + wrapped;
      const isVisible = Math.abs(x) <= visibleLimit;

      group.visible = isVisible;
      if (!isVisible) continue;

      group.scale.setScalar(normalizedScale);
      group.position.set(x, Math.sin(elapsed * 1.4 + i * 1.2) * 0.05, -0.75);
      group.rotation.set(0.32, 0.18 + Math.sin(elapsed * 0.7 + i) * 0.06, -0.06);
    }
  });

  return (
    <>
      {clones.map((clonedScene, index) => (
        <group
          key={index}
          ref={(el) => {
            groupRefs.current[index] = el;
          }}
          visible={false}
        >
          <Center>
            <primitive object={clonedScene} />
          </Center>
        </group>
      ))}
    </>
  );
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
 * Loads the Keyboard, PS5, and Xbox Controller GLB models and drives
 * their trajectories behind the GEARLY foreground branding.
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
      {/* Product 1: Gaming Keyboard — Infinite Seamless Left -> Right Marquee */}
      <KeyboardMarquee animState={animState} />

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

useGLTF.preload(LOADER_MODELS.keyboard);
useGLTF.preload(LOADER_MODELS.ps5);
useGLTF.preload(LOADER_MODELS.xboxController);
