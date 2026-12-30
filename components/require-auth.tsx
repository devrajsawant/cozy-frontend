"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";

// Wrap protected page content/layouts in this guard. Existing routes are public.
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, initialized } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initialized && !session) router.replace("/login");
  }, [initialized, session, router]);

  if (!initialized) return <p role="status">Restoring your session…</p>;
  if (!session) return null;
  return children;
}
