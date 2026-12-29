"use client";

import {
  memo,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  SHOWROOM_ASSETS,
  SHOWROOM_COLORS,
  SHOWROOM_LAYOUT,
} from "@/config/showroom";
import { scheduleModelWarmUp } from "@/lib/threeMaterials";

export interface ShowroomEntranceProps {
  /** Normalized opening amount [0 = closed, 1 = fully open] */
  openProgressRef?: MutableRefObject<number>;
  initialOpen?: number;
}

const HINGE_X = 0.843;
const MAX_SWING_RAD = Math.PI * 0.46;

/**
 * Glass showroom entrance threshold at z = 0.
 * Wraps the optimized Double_glass_door_with_pull_handles.glb into:
 * - Static outer doorway frame (mesh index 4)
 * - Left door leaf + handle pivot group at x = -0.843 (meshes 2 & 3)
 * - Right door leaf + handle pivot group at x = +0.843 (meshes 0 & 1)
 * Replaces expensive transmission passes with lightweight reflective glass.
 */
export const ShowroomEntrance = memo(function ShowroomEntrance({
  openProgressRef,
  initialOpen = 0,
}: ShowroomEntranceProps) {
  const { scene } = useGLTF(SHOWROOM_ASSETS.entranceDoor);
  const { gl } = useThree();

  const leftHingeRef = useRef<THREE.Group>(null);
  const rightHingeRef = useRef<THREE.Group>(null);
  const currentAngleRef = useRef(initialOpen * MAX_SWING_RAD);

  const { leftLeafMeshes, rightLeafMeshes, outerFrameMesh } = useMemo(() => {
    const cloned = scene.clone(true);
    const orderedMeshes: THREE.Mesh[] = [];

    cloned.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      // Optimize glass material to avoid per-frame transmission render passes
      const mat = obj.material;
      if (mat instanceof THREE.MeshPhysicalMaterial && mat.transmission > 0) {
        const fastGlass = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#9ec7d8"),
          roughness: 0.08,
          metalness: 0.12,
          transparent: true,
          opacity: 0.28,
          reflectivity: 0.9,
          envMapIntensity: 1.4,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        obj.material = fastGlass;
      }
      orderedMeshes.push(obj);
    });

    // Verified mesh order from GLB audit:
    // 0: right glass, 1: right frame+handle, 2: left glass, 3: left frame+handle, 4: outer frame
    const rightLeaf = orderedMeshes.slice(0, 2);
    const leftLeaf = orderedMeshes.slice(2, 4);
    const frame = orderedMeshes[4] ?? null;

    return {
      leftLeafMeshes: leftLeaf,
      rightLeafMeshes: rightLeaf,
      outerFrameMesh: frame,
    };
  }, [scene]);

  useEffect(() => {
    return scheduleModelWarmUp(gl, scene);
  }, [gl, scene]);

  useFrame((_, delta) => {
    const targetOpen = openProgressRef
      ? THREE.MathUtils.clamp(openProgressRef.current, 0, 1)
      : initialOpen;
    const targetAngle = targetOpen * MAX_SWING_RAD;
    const damp = 1 - Math.exp(-Math.min(delta, 0.05) * 6);
    currentAngleRef.current += (targetAngle - currentAngleRef.current) * damp;

    if (leftHingeRef.current) {
      leftHingeRef.current.rotation.y = -currentAngleRef.current;
    }
    if (rightHingeRef.current) {
      rightHingeRef.current.rotation.y = currentAngleRef.current;
    }
  });

  const wallH = SHOWROOM_LAYOUT.corridorHeight;
  const sideSpan = (SHOWROOM_LAYOUT.corridorWidth - 2.6) / 2;
  const doorScale = 1.35;

  return (
    <group
      name="showroom-entrance"
      position={[0, 0, SHOWROOM_LAYOUT.entranceZ]}
    >
      {/* Procedural minimalist glass facade framing the double doors */}
      <mesh position={[-(1.3 + sideSpan / 2), wallH / 2, 0]}>
        <boxGeometry args={[sideSpan, wallH, 0.14]} />
        <meshPhysicalMaterial
          color="#0e141c"
          roughness={0.12}
          metalness={0.25}
          transparent
          opacity={0.42}
        />
      </mesh>
      <mesh position={[1.3 + sideSpan / 2, wallH / 2, 0]}>
        <boxGeometry args={[sideSpan, wallH, 0.14]} />
        <meshPhysicalMaterial
          color="#0e141c"
          roughness={0.12}
          metalness={0.25}
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Dark anodized header transom above the doorway */}
      <mesh position={[0, wallH - (wallH - 2.75) / 2, 0]}>
        <boxGeometry args={[2.65, wallH - 2.75, 0.18]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.surface}
          roughness={0.45}
          metalness={0.65}
        />
      </mesh>

      {/* Subtle white threshold floor strip */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 0.05]} />
        <meshBasicMaterial color={SHOWROOM_COLORS.white} />
      </mesh>

      {/* Double glass door assembly scaled cleanly to showroom proportions */}
      <group position={[0, 1.35, 0]} scale={doorScale}>
        {/* Static outer doorway frame */}
        {outerFrameMesh && <primitive object={outerFrameMesh} />}

        {/* Left Door Leaf + Handle Hinge Pivot */}
        <group ref={leftHingeRef} position={[-HINGE_X, 0, 0]}>
          <group position={[HINGE_X, 0, 0]}>
            {leftLeafMeshes.map((mesh, idx) => (
              <primitive key={`left-leaf-${idx}`} object={mesh} />
            ))}
          </group>
        </group>

        {/* Right Door Leaf + Handle Hinge Pivot */}
        <group ref={rightHingeRef} position={[HINGE_X, 0, 0]}>
          <group position={[-HINGE_X, 0, 0]}>
            {rightLeafMeshes.map((mesh, idx) => (
              <primitive key={`right-leaf-${idx}`} object={mesh} />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
});
