"use client";

import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { Html, Line, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  SHOWROOM_COLORS,
  type ShowroomPlatformConfig,
} from "@/config/showroom";
import {
  collectMaterialRecords,
  scheduleModelWarmUp,
  stepDragRotation,
  type DragRotationState,
} from "@/lib/threeMaterials";
import type { ShowroomFeatureState } from "./ShowroomCameraRig";

export interface ProductPlatformProps {
  config: ShowroomPlatformConfig;
  dragRotationRef?: MutableRefObject<DragRotationState>;
  featureStateRef?: MutableRefObject<ShowroomFeatureState>;
  reducedMotion?: boolean;
}

const CULL_DISTANCE_Z = 38;

/**
 * Reusable showroom display plinth + normalized 3D product model station.
 * Applies smoked tempered-glass material fixes for the Gaming PC, activates
 * subtle upward cyan/lime light rays when active, and renders sequential
 * animated 3D feature connector lines and compact callout labels.
 */
export const ProductPlatform = memo(function ProductPlatform({
  config,
  dragRotationRef,
  featureStateRef,
  reducedMotion = false,
}: ProductPlatformProps) {
  const { scene } = useGLTF(config.modelPath);
  const { gl, camera } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const modelWrapRef = useRef<THREE.Group>(null);
  const rayMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const innerRayMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rayOpacityRef = useRef(0);
  const labelWrapRef = useRef<HTMLDivElement>(null);
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number>(-1);
  const [lineStep, setLineStep] = useState<number>(0);

  const { clonedScene, normalizedScale, centerOffset } = useMemo(() => {
    const clone = scene.clone(true);
    // Fix opaque glass panels on Gaming_PC_optimized.glb so internal hardware is visible
    collectMaterialRecords(clone, {
      fixTranslucentGlass: config.id === "pc",
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = config.modelScale / maxDim;

    return {
      clonedScene: clone,
      normalizedScale: scale,
      centerOffset: [
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [scene, config.modelScale, config.id]);

  useEffect(() => {
    return scheduleModelWarmUp(gl, scene);
  }, [gl, scene]);

  useFrame(({ clock }, delta) => {
    const root = rootGroupRef.current;
    const wrap = modelWrapRef.current;
    if (!root || !wrap) return;

    const isNearCamera =
      Math.abs(camera.position.z - config.position[2]) <= CULL_DISTANCE_Z;
    root.visible = isNearCamera;
    if (!isNearCamera) {
      if (activeFeatureIdx !== -1) setActiveFeatureIdx(-1);
      return;
    }

    if (!reducedMotion) {
      const t = clock.getElapsedTime();
      wrap.position.y =
        config.modelYOffset + Math.sin(t * 1.1 + config.position[2]) * 0.035;
    }

    if (dragRotationRef) {
      const { yaw, pitch } = stepDragRotation(dragRotationRef.current, delta);
      wrap.rotation.y = config.initialYaw + yaw;
      wrap.rotation.x = pitch;
    }

    let isStationActive = false;
    if (featureStateRef) {
      const st = featureStateRef.current;
      isStationActive = st.stationId === config.id;
      const nextIdx = isStationActive ? st.featureIndex : -1;
      if (nextIdx !== activeFeatureIdx) {
        setActiveFeatureIdx(nextIdx);
      }
      const nextStep =
        nextIdx >= 0 ? Math.round(st.lineProgress * 12) / 12 : 0;
      if (Math.abs(nextStep - lineStep) >= 0.08) {
        setLineStep(nextStep);
      }
      if (labelWrapRef.current) {
        const op = nextIdx >= 0 ? Math.min(1, st.lineProgress * 1.6) : 0;
        labelWrapRef.current.style.opacity = op.toFixed(2);
      }
    }

    // Smoothly fade in gentle upward podium light rays when camera reaches this podium
    const targetRayOp = isStationActive ? 1 : 0;
    const damp = 1 - Math.exp(-Math.min(delta, 0.05) * 6);
    rayOpacityRef.current += (targetRayOp - rayOpacityRef.current) * damp;
    if (rayMatRef.current) {
      rayMatRef.current.opacity = rayOpacityRef.current * 0.048;
    }
    if (innerRayMatRef.current) {
      innerRayMatRef.current.opacity = rayOpacityRef.current * 0.024;
    }
  });

  const activeFeature =
    activeFeatureIdx >= 0 ? config.features[activeFeatureIdx] : null;

  const linePoints = useMemo<[number, number, number][]>(() => {
    if (!activeFeature) return [];
    const t = reducedMotion ? 1 : Math.max(0.05, lineStep);
    const [ax, ay, az] = activeFeature.anchorOffset;
    const [lx, ly, lz] = activeFeature.labelOffset;
    const midX = (ax + lx) * 0.5;
    const midY = ly;
    const midZ = (az + lz) * 0.5;

    if (t <= 0.5) {
      const u = t / 0.5;
      return [
        [ax, ay, az],
        [
          THREE.MathUtils.lerp(ax, midX, u),
          THREE.MathUtils.lerp(ay, midY, u),
          THREE.MathUtils.lerp(az, midZ, u),
        ],
      ];
    }
    const u = (t - 0.5) / 0.5;
    return [
      [ax, ay, az],
      [midX, midY, midZ],
      [
        THREE.MathUtils.lerp(midX, lx, u),
        THREE.MathUtils.lerp(midY, ly, u),
        THREE.MathUtils.lerp(midZ, lz, u),
      ],
    ];
  }, [activeFeature, lineStep, reducedMotion]);

  return (
    <group
      ref={rootGroupRef}
      name={`platform-${config.id}`}
      position={config.position}
    >
      {/* Lower Charcoal Base Plinth */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[1.38, 1.48, 0.48, 48]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.charcoal}
          roughness={0.42}
          metalness={0.55}
        />
      </mesh>

      {/* Upper Surface Pedestal Tier */}
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[1.12, 1.18, 0.32, 48]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.surface}
          roughness={0.28}
          metalness={0.68}
        />
      </mesh>

      {/* Restrained Accent Rim Ring */}
      <mesh position={[0, 0.805, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.09, 64]} />
        <meshBasicMaterial color={config.accentColor} />
      </mesh>

      {/* Gentle Upward Podium Light Rays (activated when camera reaches podium) */}
      <mesh position={[0, 1.48, 0]}>
        <cylinderGeometry args={[0.92, 0.68, 1.35, 36, 1, true]} />
        <meshBasicMaterial
          ref={rayMatRef}
          color={SHOWROOM_COLORS.cyan}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, 1.33, 0]}>
        <cylinderGeometry args={[0.64, 0.48, 1.05, 28, 1, true]} />
        <meshBasicMaterial
          ref={innerRayMatRef}
          color={SHOWROOM_COLORS.lime}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Product Model */}
      <group
        ref={modelWrapRef}
        position={[0, config.modelYOffset, 0]}
        rotation={[0, config.initialYaw, 0]}
      >
        <group position={centerOffset} scale={normalizedScale}>
          <primitive object={clonedScene} />
        </group>
      </group>

      {/* Active 3D Feature Animated Connector Line & Compact Label */}
      {activeFeature && linePoints.length >= 2 && (
        <group>
          <mesh position={activeFeature.anchorOffset}>
            <sphereGeometry args={[0.028, 16, 16]} />
            <meshBasicMaterial color={config.accentColor} />
          </mesh>

          <Line
            points={linePoints}
            color={config.accentColor}
            lineWidth={1.5}
            transparent
            opacity={0.9}
          />

          <Html
            position={activeFeature.labelOffset}
            center
            distanceFactor={5.2}
            zIndexRange={[35, 0]}
          >
            <div
              ref={labelWrapRef}
              className="pointer-events-none w-[174px] rounded-xl border border-white/[0.14] bg-[#08090D]/90 px-3 py-2 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md transition-opacity duration-200"
            >
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: config.accentColor }}
                />
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#F5F5F5]">
                  {activeFeature.title}
                </span>
              </div>
              <p className="mt-1 font-sans text-[10px] leading-snug text-[#9297A3]">
                {activeFeature.description}
              </p>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
});
