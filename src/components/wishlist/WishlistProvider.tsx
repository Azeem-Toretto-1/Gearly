"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "gearly:wishlist:v1";
const WISHLIST_EVENT = "gearly:wishlist-change";
const EMPTY_IDS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_IDS;

interface WishlistContextValue {
  wishlistIds: string[];
  count: number;
  isHydrated: boolean;
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (id: string) => void;
  removeFromWishlist: (id: string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue>({
  wishlistIds: EMPTY_IDS,
  count: 0,
  isHydrated: false,
  isWishlisted: () => false,
  toggleWishlist: () => {},
  removeFromWishlist: () => {},
  clearWishlist: () => {},
});

export function useWishlist() {
  return useContext(WishlistContext);
}

function getWishlistSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_IDS;
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_IDS;
    return cachedParsed;
  } catch {
    return EMPTY_IDS;
  }
}

function getServerWishlistSnapshot(): string[] {
  return EMPTY_IDS;
}

function subscribeWishlist(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(WISHLIST_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(WISHLIST_EVENT, listener);
  };
}

function writeStoredWishlist(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(ids);
    cachedRaw = serialized;
    cachedParsed = ids;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  } catch {
    // Ignore storage quota or private-mode write errors
  }
}

const subscribeHydration = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

/**
 * Centralized frontend-only wishlist state persisted in localStorage
 * and synchronized across routes and browser tabs via useSyncExternalStore.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const wishlistIds = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getServerWishlistSnapshot
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getClientHydrated,
    getServerHydrated
  );

  const toggleWishlist = useCallback((id: string) => {
    const prev = getWishlistSnapshot();
    const next = prev.includes(id)
      ? prev.filter((item) => item !== id)
      : [...prev, id];
    writeStoredWishlist(next);
  }, []);

  const removeFromWishlist = useCallback((id: string) => {
    const prev = getWishlistSnapshot();
    if (!prev.includes(id)) return;
    writeStoredWishlist(prev.filter((item) => item !== id));
  }, []);

  const clearWishlist = useCallback(() => {
    writeStoredWishlist(EMPTY_IDS);
  }, []);

  const idSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const isWishlisted = useCallback((id: string) => idSet.has(id), [idSet]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlistIds,
      count: wishlistIds.length,
      isHydrated,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [
      wishlistIds,
      isHydrated,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
