"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { createWishlistStore, type WishlistItem } from "@/lib/wishlist";
import { useAuth } from "./auth-provider";

type WishlistStore = ReturnType<typeof createWishlistStore>;
const WishlistContext = createContext<WishlistStore | null>(null);

function CustomerWishlist({ children }: { children: React.ReactNode }) {
  const [store] = useState(createWishlistStore);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => {
    void store.load();
    return () => store.cancel();
  }, [store]);

  return <WishlistContext.Provider value={store}>
    {children}
    {state.loadError && <div role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center gap-4 border border-[#D0CADF] bg-[#EEEAF2] p-4 text-sm text-[#44354B] shadow-lg">
      <p>{state.loadError}</p>
      <button type="button" onClick={() => void store.load()} className="shrink-0 underline underline-offset-4">Try again</button>
    </div>}
  </WishlistContext.Provider>;
}

export default function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  // Remount on account changes so another customer's wishlist is never displayed.
  return session ? <CustomerWishlist key={session.user.id}>{children}</CustomerWishlist> : children;
}

const emptyState = { items: [] as readonly WishlistItem[], productIds: new Set<string>(), pendingIds: new Set<string>(), errors: {} as Record<string, string>, loading: false, loadError: "" };
const emptySnapshot = () => emptyState;
const emptySubscribe = () => () => {};

export function useWishlist() {
  const store = useContext(WishlistContext);
  const state = useSyncExternalStore(store?.subscribe ?? emptySubscribe, store?.getSnapshot ?? emptySnapshot, store?.getSnapshot ?? emptySnapshot);
  return { ...state, add: store?.add, remove: store?.remove, reload: store?.load };
}
