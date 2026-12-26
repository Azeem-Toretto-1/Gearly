"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { HERO_PC_MODEL } from "@/config/hero";
import {
  applySceneOpacity,
  collectMaterialRecords,
  stepDragRotation,
  type DragRotationState,
  type MaterialOpacityRecord,
} from "@/lib/threeMaterials";

export interface PcStageState {
  /** Normalized screen center X in [0..1] */
  screenX: number;
  /** Normalized screen center Y in [0..1] */
  screenY: number;
  /** Target slot height in viewport height fraction */
  heightFraction: number;
  /** Extra yaw rotation in radians driven by scroll */
  scrollYaw: number;
  /** Crossfade opacity in [0..1] */
  opacity?: number;
  /** Visibility flag */
  visible: boolean;
}

export interface HeroPcModelProps {
  isFloatingActive: boolean;
  stageRef?: MutableRefObject<PcStageState>;
  dragRotationRef?: MutableRefObject<DragRotationState>;
}

const BASE_ROTATION_Y = -0.42;
const BASE_ROTATION_X = 0.06;

/**
 * Renders the supplied Gaming PC with runtime-fixed tempered glass materials,
 * stable normalized responsive scale, optional shared stage positioning/opacity,
 * and subtle post-reveal floating motion.
 */
export function HeroPcModel({
  isFloatingActive,
  stageRef,
  dragRotationRef,
}: HeroPcModelProps) {
  const { scene } = useGLTF(HERO_PC_MODEL.path);
  const { viewport } = useThree();
  const prefersReducedMotion = useReducedMotion();

  const groupRef = useRef<THREE.Group>(null);
  const floatClockRef = useRef(0);
  const lastOpacityRef = useRef(1);
  const materialRecordsRef = useRef<MaterialOpacityRecord[]>([]);

  useEffect(() => {
    materialRecordsRef.current = collectMaterialRecords(scene, {
      fixTranslucentGlass: true,
    });
  }, [scene]);

  // Compute unscaled bounding box once when the GLB scene loads
  const baseScale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return 1 / maxDim;
  }, [scene]);

  useFrame((_state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const safeDelta = Math.min(delta, 0.05);
    let floatY = 0;
    let floatRotY = 0;
    let floatRotX = 0;

    if (!prefersReducedMotion && isFloatingActive) {
      floatClockRef.current += safeDelta;
      const t = floatClockRef.current;
      floatY = Math.sin(t * 0.9) * 0.04;
      floatRotY = Math.sin(t * 0.45) * 0.07;
      floatRotX = Math.cos(t * 0.55) * 0.015;
    }

    if (stageRef) {
      const stage = stageRef.current;
      const opacity = stage.opacity ?? 1;
      const isVisible = stage.visible && opacity > 0.01;
      group.visible = isVisible;
      if (!isVisible) return;

      if (Math.abs(opacity - lastOpacityRef.current) > 0.005) {
        lastOpacityRef.current = opacity;
        applySceneOpacity(materialRecordsRef.current, opacity);
      }

      const worldX = (stage.screenX - 0.5) * viewport.width;
      const worldY = (0.5 - stage.screenY) * viewport.height;
      const targetWorldSpan = Math.min(
        stage.heightFraction * viewport.height * 0.88,
        viewport.width * 0.76
      );

      const drag = stepDragRotation(dragRotationRef?.current, safeDelta);
      group.scale.setScalar(baseScale * targetWorldSpan);
      group.position.set(worldX, worldY + floatY, 0);
      group.rotation.set(
        BASE_ROTATION_X + floatRotX + drag.pitch,
        BASE_ROTATION_Y + stage.scrollYaw + floatRotY + drag.yaw,
        0
      );
      return;
    }

    // Standalone fallback mode
    const responsiveFactor =
      viewport.width < 4.2 ? 0.8 : viewport.width < 6.4 ? 0.92 : 1;
    group.scale.setScalar(baseScale * 2.75 * responsiveFactor);
    group.position.y = floatY;
    group.rotation.y = BASE_ROTATION_Y + floatRotY;
    group.rotation.x = BASE_ROTATION_X + floatRotX;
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
