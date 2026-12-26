"use client";

import {
  Component,
  Suspense,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { Environment } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { LoaderModels, type LoaderAnimationState } from "./LoaderModels";

interface SceneErrorBoundaryProps {
  onErrorFallback: () => void;
  children: ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onErrorFallback();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface LoaderCanvasProps {
  animState: MutableRefObject<LoaderAnimationState>;
  onReady: () => void;
}

/**
 * Full-screen Three.js background layer (z-10) for 3D product pass-throughs.
 */
export function LoaderCanvas({ animState, onReady }: LoaderCanvasProps) {
  return (
    <SceneErrorBoundary onErrorFallback={onReady}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 5.2], fov: 38 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[4, 6, 5]}
            intensity={2.4}
            color="#f5f5f5"
          />
          <spotLight
            position={[-4, 3, -2]}
            intensity={3.5}
            color="#c6ff3d"
            angle={0.55}
            penumbra={1}
          />
          <pointLight position={[3, -2, 2]} intensity={1.2} color="#9297a3" />

          <Suspense fallback={null}>
            <Environment preset="city" environmentIntensity={0.7} />
            <LoaderModels animState={animState} onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
