"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface IntroSequenceContextValue {
  isNavbarComplete: boolean;
  isLightRaysReady: boolean;
  markNavbarComplete: () => void;
  markLightRaysReady: () => void;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  isNavbarComplete: false,
  isLightRaysReady: false,
  markNavbarComplete: () => {},
  markLightRaysReady: () => {},
});

export function useIntroSequence() {
  return useContext(IntroSequenceContext);
}

/**
 * Coordinates the initial page-load sequence:
 * Stage 1: Navbar entrance & pill expansion runs uncontested.
 * Stage 2: Once Navbar completes, LightRays background initializes & renders.
 * Stage 3: Once LightRays is ready, Hero content reveals and 3D Gaming PC initializes.
 */
export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [isNavbarComplete, setIsNavbarComplete] = useState(false);
  const [isLightRaysReady, setIsLightRaysReady] = useState(false);

  const markNavbarComplete = useCallback(() => {
    setIsNavbarComplete(true);
  }, []);

  const markLightRaysReady = useCallback(() => {
    setIsLightRaysReady(true);
  }, []);

  const value = useMemo(
    () => ({
      isNavbarComplete,
      isLightRaysReady,
      markNavbarComplete,
      markLightRaysReady,
    }),
    [isNavbarComplete, isLightRaysReady, markNavbarComplete, markLightRaysReady]
  );

  return (
    <IntroSequenceContext.Provider value={value}>
      {children}
    </IntroSequenceContext.Provider>
  );
}
