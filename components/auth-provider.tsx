"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import {
  getAuthSnapshot,
  getServerAuthSnapshot,
  initializeAuthentication,
  signIn,
  signOut,
  subscribeAuth,
  type CustomerSession,
} from "@/lib/auth";

const AuthContext = createContext<{
  session: CustomerSession | null;
  initialized: boolean;
  signIn: (session: CustomerSession) => void;
  signOut: () => Promise<void>;
} | null>(null);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getServerAuthSnapshot);

  useEffect(() => {
    // Shared initialization also deduplicates React Strict Mode's effect replay.
    void initializeAuthentication();
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
