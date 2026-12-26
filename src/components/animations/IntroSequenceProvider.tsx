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
  markNavbarComplete: () => void;
}

const IntroSequenceContext = createContext<IntroSequenceContextValue>({
  isNavbarComplete: false,
  markNavbarComplete: () => {},
});

export function useIntroSequence() {
  return useContext(IntroSequenceContext);
}

/**
 * Coordinates the initial page-load sequence:
 * Phase 1: Navbar entrance & pill expansion runs uncontested.
 * Phase 2: Once Navbar completes, Hero content, LightRays, and 3D Gaming PC initialize.
 */
export function IntroSequenceProvider({ children }: { children: ReactNode }) {
  const [isNavbarComplete, setIsNavbarComplete] = useState(false);

  const markNavbarComplete = useCallback(() => {
    setIsNavbarComplete(true);
  }, []);

  const value = useMemo(
    () => ({ isNavbarComplete, markNavbarComplete }),
    [isNavbarComplete, markNavbarComplete]
  );

  return (
    <IntroSequenceContext.Provider value={value}>
      {children}
    </IntroSequenceContext.Provider>
  );
}
