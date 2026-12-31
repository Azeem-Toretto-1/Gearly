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
  isIntroComplete: boolean;
  isPreloaderComplete: boolean;
  isNavbarComplete: boolean;
  isHeroRevealed: boolean;
  isLightRaysReady: boolean;
  markIntroComplete: () => void;
  markPreloaderComplete: () => void;
  markNavbarComplete: () => void;
  markHeroRevealed: () => void;
  markLightRaysReady: () => void;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  isIntroComplete: false,
  isPreloaderComplete: false,
  isNavbarComplete: false,
  isHeroRevealed: false,
  isLightRaysReady: false,
  markIntroComplete: () => {},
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
 * Stage -1: Full-screen cinematic intro video plays and lifts upward like a curtain.
 * Stage 0: Full-screen GEARLY cinematic preloader tracks critical assets.
 * Stage 1: Navbar entrance & pill expansion runs once preloader fades out.
 * Stage 2: Rainbow LightRays & centered Hero content reveal.
 * Stage 3: Showroom exterior 3D scene fades in beneath the hero.
 */
export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [isIntroComplete, setIsIntroComplete] = useState(false);
  const [isPreloaderComplete, setIsPreloaderComplete] = useState(false);
  const [isNavbarComplete, setIsNavbarComplete] = useState(false);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);
  const [isLightRaysReady, setIsLightRaysReady] = useState(false);

  const markIntroComplete = useCallback(() => {
    setIsIntroComplete(true);
  }, []);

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
      isIntroComplete,
      isPreloaderComplete,
      isNavbarComplete,
      isHeroRevealed,
      isLightRaysReady,
      markIntroComplete,
      markPreloaderComplete,
      markNavbarComplete,
      markHeroRevealed,
      markLightRaysReady,
    }),
    [
      isIntroComplete,
      isPreloaderComplete,
      isNavbarComplete,
      isHeroRevealed,
      isLightRaysReady,
      markIntroComplete,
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
