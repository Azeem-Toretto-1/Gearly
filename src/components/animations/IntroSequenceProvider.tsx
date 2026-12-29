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
  isPreloaderComplete: boolean;
  isNavbarComplete: boolean;
  isHeroRevealed: boolean;
  isLightRaysReady: boolean;
  markPreloaderComplete: () => void;
  markNavbarComplete: () => void;
  markHeroRevealed: () => void;
  markLightRaysReady: () => void;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  isPreloaderComplete: false,
  isNavbarComplete: false,
  isHeroRevealed: false,
  isLightRaysReady: false,
  markPreloaderComplete: () => {},
  markNavbarComplete: () => {},
  markHeroRevealed: () => {},
  markLightRaysReady: () => {},
});

export function useIntroSequence() {
  return useContext(IntroSequenceContext);
}

/**
 * Coordinates the initial page-load sequence:
 * Stage 0: Full-screen GEARLY cinematic preloader tracks critical assets.
 * Stage 1: Navbar entrance & pill expansion runs once preloader fades out.
 * Stage 2: Rainbow LightRays & centered Hero content reveal.
 * Stage 3: Showroom exterior 3D scene fades in beneath the hero.
 */
export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [isPreloaderComplete, setIsPreloaderComplete] = useState(false);
  const [isNavbarComplete, setIsNavbarComplete] = useState(false);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);
  const [isLightRaysReady, setIsLightRaysReady] = useState(false);

  const markPreloaderComplete = useCallback(() => {
    setIsPreloaderComplete(true);
  }, []);

  const markNavbarComplete = useCallback(() => {
    setIsNavbarComplete(true);
  }, []);

  const markHeroRevealed = useCallback(() => {
    setIsHeroRevealed(true);
  }, []);

  const markLightRaysReady = useCallback(() => {
    setIsLightRaysReady(true);
  }, []);

  const value = useMemo(
    () => ({
      isPreloaderComplete,
      isNavbarComplete,
      isHeroRevealed,
      isLightRaysReady,
      markPreloaderComplete,
      markNavbarComplete,
      markHeroRevealed,
      markLightRaysReady,
    }),
    [
      isPreloaderComplete,
      isNavbarComplete,
      isHeroRevealed,
      isLightRaysReady,
      markPreloaderComplete,
      markNavbarComplete,
      markHeroRevealed,
      markLightRaysReady,
    ]
  );

  return (
    <IntroSequenceContext.Provider value={value}>
      {children}
    </IntroSequenceContext.Provider>
  );
}
