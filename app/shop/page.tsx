import type { Metadata } from "next";
import { Suspense } from "react";
import ShopCatalog from "@/components/shop/shop-catalog";

export const metadata: Metadata = {
  title: "Shop everyday essentials — Cozy",
  description:
    "Explore perfumes, skincare, hair care, bath essentials, and scented candles from Cozy.",
};

export default function ShopPage() {
  return (
    <main id="main-content">
      <section className="border-b border-[#C9B8A7] bg-[#E9E0D5]">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex gap-3 text-xs text-[#6B594C]"
          >
            <a href="/" className="hover:underline">
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Shop</span>
          </nav>
          <p className="mb-4 text-xs tracking-[0.2em] text-[#6B594C]">
            THOUGHTFULLY CHOSEN. EVERYDAY LOVED.
          </p>
          <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
            Find your kind of cozy.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#6B594C]">
            From your morning ritual to your evening wind-down. Little
            essentials for feeling more at home in your everyday.
          </p>
        </div>
      </section>
      <Suspense
        fallback={
          <p
            role="status"
            className="mx-auto max-w-7xl px-6 py-16 text-sm text-[#6B594C] lg:px-12"
          >
            Loading the collection…
          </p>
        }
      >
        <ShopCatalog />
      </Suspense>
    </main>
  );
}
