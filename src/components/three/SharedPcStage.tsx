"use client";

import { Component, Suspense, type MutableRefObject, type ReactNode } from "react";
import { Environment } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { DragRotationState } from "@/lib/threeMaterials";
import { HeroPcModel, type PcStageState } from "./HeroPcModel";
import { KeyboardShowcaseModel } from "./KeyboardShowcaseModel";
import { MouseShowcaseModel } from "./MouseShowcaseModel";
import { Ps5ShowcaseModel } from "./Ps5ShowcaseModel";
import { XboxControllerShowcaseModel } from "./XboxControllerShowcaseModel";
import { XboxShowcaseModel } from "./XboxShowcaseModel";

interface ErrorBoundaryState {
  hasError: boolean;
}

class SharedStageErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface SharedPcStageProps {
  isFloatingActive: boolean;
  stageRef: MutableRefObject<PcStageState>;
  ps5StageRef?: MutableRefObject<PcStageState>;
  keyboardStageRef?: MutableRefObject<PcStageState>;
  mouseStageRef?: MutableRefObject<PcStageState>;
  xboxStageRef?: MutableRefObject<PcStageState>;
  controllerStageRef?: MutableRefObject<PcStageState>;
  pcDragRef?: MutableRefObject<DragRotationState>;
  ps5DragRef?: MutableRefObject<DragRotationState>;
  keyboardDragRef?: MutableRefObject<DragRotationState>;
  mouseDragRef?: MutableRefObject<DragRotationState>;
  xboxDragRef?: MutableRefObject<DragRotationState>;
  controllerDragRef?: MutableRefObject<DragRotationState>;
}

/**
 * Single persistent fixed React Three Fiber stage that carries all 3D hardware
 * seamlessly across Hero -> PC -> PS5 -> Keyboard -> Mouse -> Xbox -> Controller.
 */
export function SharedPcStage({
  isFloatingActive,
  stageRef,
  ps5StageRef,
  keyboardStageRef,
  mouseStageRef,
  xboxStageRef,
  controllerStageRef,
  pcDragRef,
  ps5DragRef,
  keyboardDragRef,
  mouseDragRef,
  xboxDragRef,
  controllerDragRef,
}: SharedPcStageProps) {
  return (
    <SharedStageErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 select-none"
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.15, 5.2], fov: 36 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.48} />

          {/* Studio key light */}
          <directionalLight
            position={[4.5, 6, 5]}
            intensity={2.45}
            color="#f5f5f5"
          />

          {/* Subtle Electric Lime rim highlight */}
          <spotLight
            position={[-4.5, 3.5, -3.5]}
            intensity={3.2}
            color="#c6ff3d"
            angle={0.55}
            penumbra={1}
          />

          {/* Cool slate fill light + subtle interior highlight */}
          <pointLight position={[3, -2, -2.5]} intensity={1.15} color="#9297a3" />
          <pointLight
            position={[0, 0.15, 0.25]}
            intensity={2.2}
            distance={3}
            color="#c6ff3d"
          />

          <Suspense fallback={null}>
            <Environment preset="city" environmentIntensity={0.45} />
            <HeroPcModel
              isFloatingActive={isFloatingActive}
              stageRef={stageRef}
              dragRotationRef={pcDragRef}
            />
            {ps5StageRef && (
              <Ps5ShowcaseModel
                isFloatingActive={isFloatingActive}
                stageRef={ps5StageRef}
                dragRotationRef={ps5DragRef}
              />
            )}
            {keyboardStageRef && (
              <KeyboardShowcaseModel
                isFloatingActive={isFloatingActive}
                stageRef={keyboardStageRef}
                dragRotationRef={keyboardDragRef}
              />
            )}
            {mouseStageRef && (
              <MouseShowcaseModel
                isFloatingActive={isFloatingActive}
                stageRef={mouseStageRef}
                dragRotationRef={mouseDragRef}
              />
            )}
            {xboxStageRef && (
              <XboxShowcaseModel
                isFloatingActive={isFloatingActive}
                stageRef={xboxStageRef}
                dragRotationRef={xboxDragRef}
              />
            )}
            {controllerStageRef && (
              <XboxControllerShowcaseModel
                isFloatingActive={isFloatingActive}
                stageRef={controllerStageRef}
                dragRotationRef={controllerDragRef}
              />
            )}
          </Suspense>
        </Canvas>
      </div>
    </SharedStageErrorBoundary>
  );
}
