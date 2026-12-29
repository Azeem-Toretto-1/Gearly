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
  isHeroRevealed: boolean;
  isLightRaysReady: boolean;
  markNavbarComplete: () => void;
  markHeroRevealed: () => void;
  markLightRaysReady: () => void;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  isNavbarComplete: false,
  isHeroRevealed: false,
  isLightRaysReady: false,
  markNavbarComplete: () => {},
  markHeroRevealed: () => {},
  markLightRaysReady: () => {},
});

export function useIntroSequence() {
  return useContext(IntroSequenceContext);
}

/**
 * Coordinates the initial page-load sequence:
 * Stage 1: Navbar entrance & pill expansion runs first.
 * Stage 2: Centered Hero content reveals with elegant animations.
 * Stage 3: Showroom exterior 3D scene fades in beneath the hero.
 */
export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [isNavbarComplete, setIsNavbarComplete] = useState(false);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);
  const [isLightRaysReady, setIsLightRaysReady] = useState(false);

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
      isNavbarComplete,
      isHeroRevealed,
      isLightRaysReady,
      markNavbarComplete,
      markHeroRevealed,
      markLightRaysReady,
    }),
    [
      isNavbarComplete,
      isHeroRevealed,
      isLightRaysReady,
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
