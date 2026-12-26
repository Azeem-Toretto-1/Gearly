"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import {
  applySceneOpacity,
  collectMaterialRecords,
  scheduleModelWarmUp,
  stepDragRotation,
  type DragRotationState,
  type MaterialOpacityRecord,
} from "@/lib/threeMaterials";
import type { PcStageState } from "./HeroPcModel";

export const XBOX_CONTROLLER_MODEL_PATH =
  "/models/controllers/Xbox_Series_X_20th_Anniversary_Controller-2ea09d23-textures/Xbox_Series_X_20th_Anniversary_Controller.glb";

export interface XboxControllerShowcaseModelProps {
  isFloatingActive: boolean;
  stageRef: MutableRefObject<PcStageState>;
  dragRotationRef?: MutableRefObject<DragRotationState>;
}

const BASE_ROTATION_X = 0.28;
const BASE_ROTATION_Y = -0.45;

/**
 * Renders the supplied Xbox Series X 20th Anniversary Controller GLB inside
 * the shared R3F stage with smooth scroll-driven handoff opacity and floating.
 */
export function XboxControllerShowcaseModel({
  isFloatingActive,
  stageRef,
  dragRotationRef,
}: XboxControllerShowcaseModelProps) {
  const { scene } = useGLTF(XBOX_CONTROLLER_MODEL_PATH);
  const { viewport, gl } = useThree();
  const prefersReducedMotion = useReducedMotion();

  const groupRef = useRef<THREE.Group>(null);
  const floatClockRef = useRef(0);
  const lastOpacityRef = useRef(-1);
  const materialRecordsRef = useRef<MaterialOpacityRecord[]>([]);

  useEffect(() => {
    materialRecordsRef.current = collectMaterialRecords(scene);
    return scheduleModelWarmUp(gl, scene);
  }, [gl, scene]);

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

    const stage = stageRef.current;
    const opacity = stage.opacity ?? 0;
    const isVisible = stage.visible && opacity > 0.01;
    group.visible = isVisible;
    if (!isVisible) return;

    if (Math.abs(opacity - lastOpacityRef.current) > 0.005) {
      lastOpacityRef.current = opacity;
      applySceneOpacity(materialRecordsRef.current, opacity);
    }

    const safeDelta = Math.min(delta, 0.05);
    let floatY = 0;
    let floatRotY = 0;

    if (!prefersReducedMotion && isFloatingActive) {
      floatClockRef.current += safeDelta;
      const t = floatClockRef.current;
      floatY = Math.sin(t * 0.95) * 0.04;
      floatRotY = Math.sin(t * 0.45) * 0.065;
    }

    const worldX = (stage.screenX - 0.5) * viewport.width;
    const worldY = (0.5 - stage.screenY) * viewport.height;
    const targetWorldSpan = Math.min(
      stage.heightFraction * viewport.height * 0.88,
      viewport.width * 0.74
    );

    const drag = stepDragRotation(dragRotationRef?.current, safeDelta);
    group.scale.setScalar(baseScale * targetWorldSpan);
    group.position.set(worldX, worldY + floatY, 0);
    group.rotation.set(
      BASE_ROTATION_X + drag.pitch,
      BASE_ROTATION_Y + stage.scrollYaw + floatRotY + drag.yaw,
      0
    );
  });

  return (
    <group
      ref={groupRef}
      rotation={[BASE_ROTATION_X, BASE_ROTATION_Y, 0]}
      visible={false}
    >
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
}
