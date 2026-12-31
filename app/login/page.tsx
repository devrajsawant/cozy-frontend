import type { Metadata } from "next";
import AuthPanel from "@/components/auth-panel";

export const metadata: Metadata = {
  title: "Login or register — Cozy",
  description: "Sign in to Cozy or create your account.",
};

export default function LoginPage() {
  return (
    <main
      id="main-content"
      className="bg-[#EEEAF2] px-4 py-10 sm:px-8 lg:py-16"
    >
      <div className="mx-auto mb-8 max-w-6xl text-center">
        <p className="text-xs tracking-[0.22em] text-[#6E6175]">
          YOUR LITTLE CORNER OF COZY
        </p>
      </div>
      <AuthPanel />
    </main>
  );
}
