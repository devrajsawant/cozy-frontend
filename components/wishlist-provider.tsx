"use client";

import toast from "react-hot-toast";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { createWishlistStore, type WishlistItem } from "@/lib/wishlist";
import { useAuth } from "./auth-provider";

type WishlistStore = ReturnType<typeof createWishlistStore>;
const WishlistContext = createContext<WishlistStore | null>(null);

function CustomerWishlist({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => createWishlistStore((type, message) => { toast[type](message); }));
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => {
    void store.load();
    return () => store.cancel();
  }, [store]);

  useEffect(() => {
    if (state.loadError) toast.error(state.loadError, { id: "wishlist-load-error" });
    else toast.dismiss("wishlist-load-error");
    return () => toast.dismiss("wishlist-load-error");
  }, [state.loadError]);

  return <WishlistContext.Provider value={store}>{children}</WishlistContext.Provider>;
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
