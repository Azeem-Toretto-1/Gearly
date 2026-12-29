"use client";

import {
  Component,
  Suspense,
  memo,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import {
  SHOWROOM_COLORS,
  SHOWROOM_PLATFORMS,
  type ShowroomPlatformId,
} from "@/config/showroom";
import type { DragRotationState } from "@/lib/threeMaterials";
import { ProductPlatform } from "./ProductPlatform";
import { ShowroomArchitecture } from "./ShowroomArchitecture";
import {
  ShowroomCameraRig,
  type ShowroomFeatureState,
} from "./ShowroomCameraRig";
import { ShowroomEntrance } from "./ShowroomEntrance";

class ShowroomErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface ShowroomCanvasProps {
  active?: boolean;
  revealed?: boolean;
  /** Optional dim scrim opacity [0..1] over the 3D scene during Hero/Welcome transition */
  backdropDimOpacity?: number;
  cameraProgressRef?: MutableRefObject<number>;
  doorOpenProgressRef?: MutableRefObject<number>;
  featureStateRef?: MutableRefObject<ShowroomFeatureState>;
  mountedStations?: Record<ShowroomPlatformId, boolean>;
  dragRefs?: Partial<Record<ShowroomPlatformId, MutableRefObject<DragRotationState>>>;
  reducedMotion?: boolean;
}

/**
 * Single persistent React Three Fiber Canvas for the GEARLY continuous
 * 3D luxury showroom. Fades in beneath the centered Hero once Hero reveals.
 */
export const ShowroomCanvas = memo(function ShowroomCanvas({
  active = true,
  revealed = true,
  backdropDimOpacity = 0,
  cameraProgressRef,
  doorOpenProgressRef,
  featureStateRef,
  mountedStations,
  dragRefs,
  reducedMotion = false,
}: ShowroomCanvasProps) {
  return (
    <ShowroomErrorBoundary>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 select-none transition-opacity duration-700 ease-out motion-reduce:transition-none ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      >
        <Canvas
          frameloop={active ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.86, 9.2], fov: 42, near: 0.1, far: 160 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
        >
          <color attach="background" args={[SHOWROOM_COLORS.obsidian]} />
          <fog attach="fog" args={[SHOWROOM_COLORS.obsidian, 28, 108]} />

          <ambientLight intensity={0.44} />
          <directionalLight
            position={[4, 7, 6]}
            intensity={1.9}
            color={SHOWROOM_COLORS.coolWhite}
          />
          <directionalLight
            position={[-5, 4, -8]}
            intensity={1.15}
            color={SHOWROOM_COLORS.white}
          />

          <Environment resolution={64} frames={1} environmentIntensity={0.55}>
            <Lightformer
              form="rect"
              intensity={2.0}
              color={SHOWROOM_COLORS.coolWhite}
              scale={[10, 4, 1]}
              position={[0, 5, 4]}
              rotation={[Math.PI / 3, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color={SHOWROOM_COLORS.white}
              scale={[8, 2, 1]}
              position={[-6, 3, -10]}
              rotation={[0, Math.PI / 3, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.85}
              color={SHOWROOM_COLORS.white}
              scale={[6, 2, 1]}
              position={[6, 2, -16]}
              rotation={[0, -Math.PI / 3, 0]}
            />
          </Environment>

          <ShowroomCameraRig
            progressRef={cameraProgressRef}
            featureStateRef={featureStateRef}
            reducedMotion={reducedMotion}
          />
          <ShowroomArchitecture reducedMotion={reducedMotion} />

          <ShowroomErrorBoundary>
            <Suspense fallback={null}>
              <ShowroomEntrance openProgressRef={doorOpenProgressRef} />
            </Suspense>
          </ShowroomErrorBoundary>

          {SHOWROOM_PLATFORMS.map((platform) => {
            const isMounted = mountedStations
              ? mountedStations[platform.id]
              : true;
            if (!isMounted) return null;
            return (
              <ShowroomErrorBoundary key={platform.id}>
                <Suspense fallback={null}>
                  <ProductPlatform
                    config={platform}
                    dragRotationRef={dragRefs?.[platform.id]}
                    featureStateRef={featureStateRef}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </ShowroomErrorBoundary>
            );
          })}
        </Canvas>
        {/* Smooth atmospheric scrim for gradual Hero -> Welcome -> Showroom reveal */}
        <div
          aria-hidden="true"
          style={{ opacity: backdropDimOpacity }}
          className="pointer-events-none absolute inset-0 bg-[#08090D] transition-opacity duration-500 ease-out motion-reduce:transition-none"
        />
      </div>
    </ShowroomErrorBoundary>
  );
});
