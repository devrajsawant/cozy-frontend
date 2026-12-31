import type { Metadata } from "next";
import CartPage from "@/components/cart/cart-page";

export const metadata: Metadata = { title: "Your cart — Cozy", description: "Review your Cozy essentials and make them yours." };

export default function Page() {
  return <main id="main-content" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-10 lg:px-14"><CartPage /></main>;
}
