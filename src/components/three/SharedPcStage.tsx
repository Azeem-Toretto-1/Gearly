"use client";

import {
  Component,
  memo,
  Suspense,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { Environment, Lightformer } from "@react-three/drei";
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
  isStageActive?: boolean;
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
  mountedModels?: {
    ps5: boolean;
    keyboard: boolean;
    mouse: boolean;
    xbox: boolean;
    controller: boolean;
  };
}

/**
 * Single persistent fixed React Three Fiber stage with an instant procedural
 * Lightformer studio environment (zero external HDRI fetch) and automatic
 * frameloop pause when scrolled past the 3D showcase into the footer.
 */
export const SharedPcStage = memo(function SharedPcStage({
  isFloatingActive,
  isStageActive = true,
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
  mountedModels,
}: SharedPcStageProps) {
  return (
    <SharedStageErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 select-none"
      >
        <Canvas
          frameloop={isStageActive ? "always" : "never"}
          dpr={[1, 1.5]}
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
            intensity={2.4}
            color="#f5f5f5"
          />

          {/* Subtle Electric Lime rim highlight */}
          <directionalLight
            position={[-4.5, 3.5, -3.5]}
            intensity={1.85}
            color="#c6ff3d"
          />

          {/* Cool slate fill light + subtle interior highlight */}
          <pointLight position={[3, -2, -2.5]} intensity={1.15} color="#9297a3" />
          <pointLight
            position={[0, 0.15, 0.25]}
            intensity={2.2}
            distance={3}
            color="#c6ff3d"
          />

          {/* Procedural studio Lightformer environment (zero external network fetch) */}
          <Environment resolution={64} frames={1} environmentIntensity={0.5}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#f5f5f5"
              scale={[8, 4, 1]}
              position={[0, 5, 3]}
              rotation={[Math.PI / 3, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#c6ff3d"
              scale={[6, 3, 1]}
              position={[-5, 2, -3]}
              rotation={[0, Math.PI / 3, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.9}
              color="#8da2d4"
              scale={[6, 4, 1]}
              position={[5, -1, 2]}
              rotation={[0, -Math.PI / 2.5, 0]}
            />
          </Environment>

          <SharedStageErrorBoundary>
            <Suspense fallback={null}>
              <HeroPcModel
                isFloatingActive={isFloatingActive}
                stageRef={stageRef}
                dragRotationRef={pcDragRef}
              />
            </Suspense>
          </SharedStageErrorBoundary>

          {ps5StageRef && mountedModels?.ps5 && (
            <SharedStageErrorBoundary>
              <Suspense fallback={null}>
                <Ps5ShowcaseModel
                  isFloatingActive={isFloatingActive}
                  stageRef={ps5StageRef}
                  dragRotationRef={ps5DragRef}
                />
              </Suspense>
            </SharedStageErrorBoundary>
          )}
          {keyboardStageRef && mountedModels?.keyboard && (
            <SharedStageErrorBoundary>
              <Suspense fallback={null}>
                <KeyboardShowcaseModel
                  isFloatingActive={isFloatingActive}
                  stageRef={keyboardStageRef}
                  dragRotationRef={keyboardDragRef}
                />
              </Suspense>
            </SharedStageErrorBoundary>
          )}
          {mouseStageRef && mountedModels?.mouse && (
            <SharedStageErrorBoundary>
              <Suspense fallback={null}>
                <MouseShowcaseModel
                  isFloatingActive={isFloatingActive}
                  stageRef={mouseStageRef}
                  dragRotationRef={mouseDragRef}
                />
              </Suspense>
            </SharedStageErrorBoundary>
          )}
          {xboxStageRef && mountedModels?.xbox && (
            <SharedStageErrorBoundary>
              <Suspense fallback={null}>
                <XboxShowcaseModel
                  isFloatingActive={isFloatingActive}
                  stageRef={xboxStageRef}
                  dragRotationRef={xboxDragRef}
                />
              </Suspense>
            </SharedStageErrorBoundary>
          )}
          {controllerStageRef && mountedModels?.controller && (
            <SharedStageErrorBoundary>
              <Suspense fallback={null}>
                <XboxControllerShowcaseModel
                  isFloatingActive={isFloatingActive}
                  stageRef={controllerStageRef}
                  dragRotationRef={controllerDragRef}
                />
              </Suspense>
            </SharedStageErrorBoundary>
          )}
        </Canvas>
      </div>
    </SharedStageErrorBoundary>
  );
});
