"use client";

import { Component, Suspense, type ReactNode } from "react";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { HeroPcModel } from "./HeroPcModel";

interface ErrorBoundaryState {
  hasError: boolean;
}

class PcSceneErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111319]/60 p-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9297A3]">
            3D hardware preview unavailable
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export interface HeroPcCanvasProps {
  isFloatingActive: boolean;
}

/**
 * Studio-lit React Three Fiber stage for the Custom Gaming PC.
 */
export function HeroPcCanvas({ isFloatingActive }: HeroPcCanvasProps) {
  return (
    <PcSceneErrorBoundary>
      <div
        className="relative h-full w-full touch-pan-y select-none"
        aria-label="Interactive 3D Custom Gaming PC"
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0.25, 0.2, 4.45], fov: 36 }}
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
          <pointLight position={[0, 0.15, 0.25]} intensity={2.2} distance={3} color="#c6ff3d" />

          <Suspense fallback={null}>
            <Environment preset="city" environmentIntensity={0.45} />
            <HeroPcModel isFloatingActive={isFloatingActive} />
            <ContactShadows
              position={[0, -1.35, 0]}
              opacity={0.48}
              scale={6.5}
              blur={2.4}
              far={3.5}
              color="#000000"
            />
          </Suspense>

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.05}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 1.85}
          />
        </Canvas>
      </div>
    </PcSceneErrorBoundary>
  );
}
