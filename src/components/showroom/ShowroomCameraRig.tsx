"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  SHOWROOM_LAYOUT,
  SHOWROOM_PLATFORMS,
  type ShowroomPlatformConfig,
  type ShowroomPlatformId,
} from "@/config/showroom";

export interface ShowroomFeatureState {
  stationId: ShowroomPlatformId | null;
  featureIndex: number; // -1 when traveling, 0 | 1 | 2 when showcasing a feature
  lineProgress: number; // 0..1 connector line reveal
}

export interface ShowroomCameraRigProps {
  /** Raw scroll-driven progress [0..1] */
  progressRef?: MutableRefObject<number>;
  /** Shared ref updated per frame for 3D callout lines without React re-renders */
  featureStateRef?: MutableRefObject<ShowroomFeatureState>;
  /** Reduced-motion flag */
  reducedMotion?: boolean;
}

const ENTRANCE_END = 0.16;
const STATIONS_END = 0.91;
const STATION_SPAN = (STATIONS_END - ENTRANCE_END) / SHOWROOM_PLATFORMS.length;

function smooth01(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function getOrbitPosition(
  platform: ShowroomPlatformConfig,
  angle: number,
  radiusScale: number,
  out: THREE.Vector3
) {
  const [px, , pz] = platform.position;
  const r = platform.orbitRadius * radiusScale;
  // Camera always stays on the front (+Z) / corridor side of the plinth
  const x = px * 0.45 + Math.sin(angle) * r * 0.72;
  const z = pz + Math.cos(angle) * r;
  out.set(x, platform.orbitHeight + (radiusScale > 1 ? 0.16 : 0), z);
}

/**
 * Scroll-driven cinematic camera rig:
 * 1. Exterior hero plaza -> entrance glass doors -> interior reception
 * 2. Approaches each product from the front (never overshooting), slows down,
 *    orbits across its 3 feature angles, then resumes forward to the next station.
 * 3. Finishes facing the GEARLY wordmark wall.
 */
export function ShowroomCameraRig({
  progressRef,
  featureStateRef,
  reducedMotion = false,
}: ShowroomCameraRigProps) {
  const { camera, size } = useThree();
  const smoothedProgressRef = useRef(0);

  const posA = useMemo(() => new THREE.Vector3(), []);
  const posB = useMemo(() => new THREE.Vector3(), []);
  const lookA = useMemo(() => new THREE.Vector3(), []);
  const lookB = useMemo(() => new THREE.Vector3(), []);
  const finalPos = useMemo(() => new THREE.Vector3(), []);
  const finalLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const target = progressRef
      ? THREE.MathUtils.clamp(progressRef.current, 0, 1)
      : 0;

    if (reducedMotion) {
      smoothedProgressRef.current = target;
    } else {
      const damp = 1 - Math.exp(-Math.min(delta, 0.05) * 7.5);
      smoothedProgressRef.current +=
        (target - smoothedProgressRef.current) * damp;
    }

    const s = smoothedProgressRef.current;
    const aspect = size.width / Math.max(1, size.height);
    const radiusScale =
      size.width < 768
        ? THREE.MathUtils.clamp(1.08 / Math.max(aspect, 0.56), 1.25, 1.65)
        : size.width < 1024
          ? 1.18
          : 1;

    let activeStation: ShowroomPlatformId | null = null;
    let featureIdx = -1;
    let lineProgress = 0;

    if (s <= ENTRANCE_END) {
      // Exterior hero plaza (z=9.2) -> door threshold (z=3.6) -> interior reception (z=-6.5)
      const u = smooth01(s / ENTRANCE_END);
      finalPos.set(
        0,
        THREE.MathUtils.lerp(1.86, 1.82, u),
        THREE.MathUtils.lerp(9.2, -6.5, u)
      );
      finalLook.set(
        0,
        THREE.MathUtils.lerp(1.62, 1.72, u),
        THREE.MathUtils.lerp(0, -18, u)
      );
    } else if (s < STATIONS_END) {
      const idx = Math.min(
        SHOWROOM_PLATFORMS.length - 1,
        Math.floor((s - ENTRANCE_END) / STATION_SPAN)
      );
      const local = (s - (ENTRANCE_END + idx * STATION_SPAN)) / STATION_SPAN;
      const platform = SHOWROOM_PLATFORMS[idx];
      const [px, , pz] = platform.position;

      const prevZ =
        idx === 0 ? -6.5 : SHOWROOM_PLATFORMS[idx - 1].position[2] - 1.5;
      const nextZ = pz - 1.5;

      if (local < 0.28) {
        // Approach from corridor front into viewing orbit (never past pz)
        const u = smooth01(local / 0.28);
        posA.set(0, 1.82, prevZ);
        getOrbitPosition(
          platform,
          platform.features[0].orbitAngle,
          radiusScale,
          posB
        );
        finalPos.copy(posA).lerp(posB, u);

        lookA.set(px * 0.25, 1.65, pz - 4);
        lookB.set(px, 1.28, pz);
        finalLook.copy(lookA).lerp(lookB, u);
      } else if (local <= 0.84) {
        // Controlled orbit across the 3 sequential product features
        const orbitT = (local - 0.28) / 0.56;
        const scaled = orbitT * 3;
        featureIdx = Math.min(2, Math.floor(scaled));
        const withinFeature = scaled - featureIdx;
        lineProgress = THREE.MathUtils.clamp(withinFeature * 2.4, 0, 1);
        activeStation = platform.id;

        const a0 = platform.features[0].orbitAngle;
        const a1 = platform.features[1].orbitAngle;
        const a2 = platform.features[2].orbitAngle;

        let angle = a0;
        if (orbitT < 0.5) {
          angle = THREE.MathUtils.lerp(a0, a1, smooth01(orbitT / 0.5));
        } else {
          angle = THREE.MathUtils.lerp(a1, a2, smooth01((orbitT - 0.5) / 0.5));
        }

        getOrbitPosition(platform, angle, radiusScale, finalPos);
        finalLook.set(px, 1.28, pz);
      } else {
        // Resume forward into the main corridor toward the next station
        const u = smooth01((local - 0.84) / 0.16);
        getOrbitPosition(
          platform,
          platform.features[2].orbitAngle,
          radiusScale,
          posA
        );
        posB.set(0, 1.82, nextZ);
        finalPos.copy(posA).lerp(posB, u);

        lookA.set(px, 1.28, pz);
        lookB.set(0, 1.75, nextZ - 12);
        finalLook.copy(lookA).lerp(lookB, u);
      }
    } else {
      // Final glide to monolithic GEARLY wordmark wall
      const u = smooth01((s - STATIONS_END) / (1 - STATIONS_END));
      const lastZ =
        SHOWROOM_PLATFORMS[SHOWROOM_PLATFORMS.length - 1].position[2] - 1.5;
      finalPos.set(
        0,
        THREE.MathUtils.lerp(1.82, 2.25, u),
        THREE.MathUtils.lerp(lastZ, SHOWROOM_LAYOUT.wordmarkWallZ + 9.5, u)
      );
      finalLook.set(
        0,
        THREE.MathUtils.lerp(1.75, 2.55, u),
        SHOWROOM_LAYOUT.wordmarkWallZ
      );
    }

    if (featureStateRef) {
      featureStateRef.current.stationId = activeStation;
      featureStateRef.current.featureIndex = featureIdx;
      featureStateRef.current.lineProgress = lineProgress;
    }

    camera.position.copy(finalPos);
    camera.lookAt(finalLook);
  });

  return null;
}
