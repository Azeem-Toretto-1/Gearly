"use client";

import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { Html, useGLTF } from "@react-three/drei";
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

const PODIUM_RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vLocalPos;
  void main() {
    vLocalPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PODIUM_RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vLocalPos;

  vec3 gearlyRainbow(float t) {
    float p = fract(t);
    vec3 c0 = vec3(1.00, 0.30, 0.35); // Red     #ff4d5a
    vec3 c1 = vec3(1.00, 0.58, 0.18); // Orange  #ff942e
    vec3 c2 = vec3(1.00, 0.85, 0.24); // Yellow  #ffd93d
    vec3 c3 = vec3(0.22, 0.88, 0.48); // Green   #38e07b
    vec3 c4 = vec3(0.23, 0.51, 0.96); // Blue    #3b82f6
    vec3 c5 = vec3(0.39, 0.40, 0.95); // Indigo  #6366f1
    vec3 c6 = vec3(0.66, 0.33, 0.97); // Violet  #a855f7

    float s = p * 7.0;
    if (s < 1.0) return mix(c0, c1, s);
    if (s < 2.0) return mix(c1, c2, s - 1.0);
    if (s < 3.0) return mix(c2, c3, s - 2.0);
    if (s < 4.0) return mix(c3, c4, s - 3.0);
    if (s < 5.0) return mix(c4, c5, s - 4.0);
    if (s < 6.0) return mix(c5, c6, s - 5.0);
    return mix(c6, c0, s - 6.0);
  }

  void main() {
    float angle = atan(vLocalPos.y, vLocalPos.x) / 6.28318530718 + 0.5;
    vec3 col = gearlyRainbow(angle - uTime * 0.14 + uPhase);
    // Keep intensity balanced and subtle for the dark luxury showroom
    gl_FragColor = vec4(col * 0.88, 0.92);
  }
`;

/**
 * Clean showroom display plinth + normalized 3D product model station
 * with a lightweight animated rainbow perimeter ring.
 */
export const ProductPlatform = memo(function ProductPlatform({
  config,
  dragRotationRef,
  featureStateRef,
  reducedMotion = false,
}: ProductPlatformProps) {
  const { scene } = useGLTF(config.modelPath);
  const { gl, camera, size: viewportSize } = useThree();
  const isCompact = viewportSize.width < 768;
  const isTablet = viewportSize.width >= 768 && viewportSize.width < 1024;
  const rootGroupRef = useRef<THREE.Group>(null);
  const modelWrapRef = useRef<THREE.Group>(null);
  const labelWrapRef = useRef<HTMLDivElement>(null);
  const activeFeatureIdxRef = useRef<number>(-1);
  const lineGeometryRef = useRef<THREE.BufferGeometry | null>(null);
  const lineMaterialRef = useRef<THREE.LineBasicMaterial | null>(null);
  const linePositionsRef = useRef<Float32Array>(new Float32Array(9)); // 3 vertices * xyz
  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number>(-1);

  const connectorLineObj = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(9), 3)
    );
    geom.setDrawRange(0, 0);
    const mat = new THREE.LineBasicMaterial({
      color: config.accentColor,
      transparent: true,
      opacity: 0.9,
    });
    return { geom, mat, obj: new THREE.Line(geom, mat) };
  }, [config.accentColor]);

  useEffect(() => {
    lineGeometryRef.current = connectorLineObj.geom;
    lineMaterialRef.current = connectorLineObj.mat;
    const posAttr = connectorLineObj.geom.getAttribute(
      "position"
    ) as THREE.BufferAttribute;
    linePositionsRef.current = posAttr.array as Float32Array;
    return () => {
      connectorLineObj.geom.dispose();
      connectorLineObj.mat.dispose();
    };
  }, [connectorLineObj]);

  const ringMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: (config.position[2] * 0.05) % 1 },
        },
        vertexShader: PODIUM_RING_VERTEX_SHADER,
        fragmentShader: PODIUM_RING_FRAGMENT_SHADER,
        transparent: true,
        toneMapped: false,
      }),
    [config.position]
  );

  useEffect(() => {
    return () => {
      ringMaterial.dispose();
    };
  }, [ringMaterial]);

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
      if (activeFeatureIdxRef.current !== -1) {
        activeFeatureIdxRef.current = -1;
        setActiveFeatureIdx(-1);
      }
      return;
    }

    if (!reducedMotion) {
      const t = clock.getElapsedTime();
      ringMaterial.uniforms.uTime.value = t;
      wrap.position.y =
        config.modelYOffset + Math.sin(t * 1.1 + config.position[2]) * 0.035;
    }

    if (dragRotationRef) {
      const { yaw, pitch } = stepDragRotation(dragRotationRef.current, delta);
      wrap.rotation.y = config.initialYaw + yaw;
      wrap.rotation.x = pitch;
    }

    if (featureStateRef) {
      const st = featureStateRef.current;
      const nextIdx = st.stationId === config.id ? st.featureIndex : -1;
      if (nextIdx !== activeFeatureIdxRef.current) {
        activeFeatureIdxRef.current = nextIdx;
        setActiveFeatureIdx(nextIdx);
      }

      // Imperatively update 3D connector line vertices & label opacity
      // with ZERO React re-renders per frame.
      const geom = lineGeometryRef.current;
      if (nextIdx >= 0 && geom) {
        const feat = config.features[nextIdx];
        const [lxRaw, lyRaw, lzRaw] = feat.labelOffset;
        const lx = isCompact
          ? lxRaw * 0.34
          : isTablet
            ? lxRaw * 0.65
            : lxRaw;
        const ly = isCompact
          ? lyRaw + 0.18
          : isTablet
            ? lyRaw + 0.08
            : lyRaw;
        const lz = isCompact
          ? lzRaw * 0.85
          : isTablet
            ? lzRaw * 0.92
            : lzRaw;
        const [ax, ay, az] = feat.anchorOffset;
        const midX = (ax + lx) * 0.5;
        const midY = ly;
        const midZ = (az + lz) * 0.5;
        const prog = reducedMotion ? 1 : Math.max(0.05, st.lineProgress);
        const arr = linePositionsRef.current;

        arr[0] = ax;
        arr[1] = ay;
        arr[2] = az;

        if (prog <= 0.5) {
          const u = prog / 0.5;
          arr[3] = THREE.MathUtils.lerp(ax, midX, u);
          arr[4] = THREE.MathUtils.lerp(ay, midY, u);
          arr[5] = THREE.MathUtils.lerp(az, midZ, u);
          geom.setDrawRange(0, 2);
        } else {
          const u = (prog - 0.5) / 0.5;
          arr[3] = midX;
          arr[4] = midY;
          arr[5] = midZ;
          arr[6] = THREE.MathUtils.lerp(midX, lx, u);
          arr[7] = THREE.MathUtils.lerp(midY, ly, u);
          arr[8] = THREE.MathUtils.lerp(midZ, lz, u);
          geom.setDrawRange(0, 3);
        }
        (geom.getAttribute("position") as THREE.BufferAttribute).needsUpdate =
          true;
      } else if (geom) {
        geom.setDrawRange(0, 0);
      }

      if (labelWrapRef.current) {
        const op = nextIdx >= 0 ? Math.min(1, st.lineProgress * 1.6) : 0;
        labelWrapRef.current.style.opacity = op.toFixed(2);
      }
    }
  });

  const activeFeature =
    activeFeatureIdx >= 0 ? config.features[activeFeatureIdx] : null;

  const responsiveLabelOffset = useMemo<[number, number, number] | null>(() => {
    if (!activeFeature) return null;
    const [lx, ly, lz] = activeFeature.labelOffset;
    if (isCompact) {
      return [lx * 0.34, ly + 0.18, lz * 0.85];
    }
    if (isTablet) {
      return [lx * 0.65, ly + 0.08, lz * 0.92];
    }
    return [lx, ly, lz];
  }, [activeFeature, isCompact, isTablet]);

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

      {/* Subtle Animated Rainbow Perimeter Ring */}
      <mesh
        position={[0, 0.805, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={ringMaterial}
      >
        <ringGeometry args={[1.05, 1.09, 64]} />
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

      {/* Active 3D Feature Animated Connector Line & Swiss-Minimal Label */}
      {activeFeature && responsiveLabelOffset && (
        <group>
          <mesh position={activeFeature.anchorOffset}>
            <sphereGeometry args={[0.026, 16, 16]} />
            <meshBasicMaterial color={config.accentColor} />
          </mesh>

          <primitive object={connectorLineObj.obj} />

          <Html
            position={responsiveLabelOffset}
            center
            distanceFactor={isCompact ? 3.8 : isTablet ? 4.5 : 5.2}
            zIndexRange={[35, 0]}
          >
            <div
              ref={labelWrapRef}
              className="pointer-events-none w-[150px] rounded-xl border border-white/[0.16] bg-[#08090D]/92 px-2.5 py-2 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.92)] backdrop-blur-md transition-opacity duration-200 sm:w-[172px] sm:px-3 sm:py-2.5 lg:w-[184px] lg:px-3.5"
            >
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: config.accentColor }}
                />
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.11em] text-[#F5F5F5] sm:text-[10px] sm:tracking-[0.12em]">
                  {activeFeature.title}
                </span>
              </div>
              <p className="mt-1 font-sans text-[10px] leading-snug text-[#B8BDC9] sm:text-[11px]">
                {activeFeature.description}
              </p>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
});
