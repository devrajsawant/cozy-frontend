"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { CustomerSession } from "@/lib/auth";

const storageKey = "cozy.customer-session";

const AuthContext = createContext<{
  session: CustomerSession | null;
  signIn: (session: CustomerSession) => void;
  signOut: () => void;
} | null>(null);

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<CustomerSession | null>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (!stored) return;
      const saved = JSON.parse(stored);
      if (
        typeof saved?.token === "string" &&
        typeof saved?.user?.id === "string"
      ) {
        setSession(saved);
      }
    } catch {
      // Continue with an in-memory session if browser storage is unavailable.
    }
  }, []);

  function signIn(nextSession: CustomerSession) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(nextSession));
    } catch {
      // Sign in still works for this visit when storage is blocked.
    }
    setSession(nextSession);
  }

  function signOut() {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Always clear the in-memory session.
    }
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ session, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
