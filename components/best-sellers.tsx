"use client";

import { useRef } from "react";
import { products } from "@/lib/products";
import Icon from "./icon";
import ProductCard from "./product-card";

export default function BestSellers() {
  const carousel = useRef<HTMLDivElement>(null);

  function scroll(direction: number) {
    const element = carousel.current;
    if (!element) return;

    element.scrollBy({
      left: direction * element.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section
      id="best-sellers"
      className="mx-auto max-w-7xl scroll-mt-6 px-6 py-14 lg:px-12 lg:py-20"
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs tracking-[0.2em] text-[#514238]">
            TRIED, LOVED, REPEATED
          </p>
          <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">
            Your everyday favorites
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="/shop?sort=best-sellers"
            className="mr-4 hidden border-b border-[#B5A18D] pb-1 text-xs sm:block"
          >
            Shop best sellers
          </a>
          <button
            type="button"
            aria-label="Previous products"
            onClick={() => scroll(-1)}
            className="border border-[#B5A18D] p-2.5 hover:bg-[#D9CCBD]"
          >
            <Icon name="chevron" className="h-4 w-4 rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Next products"
            onClick={() => scroll(1)}
            className="border border-[#B5A18D] p-2.5 hover:bg-[#D9CCBD]"
          >
            <Icon name="chevron" className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={carousel}
        aria-label="Best sellers carousel"
        tabIndex={0}
        className="grid snap-x snap-mandatory auto-cols-[76%] grid-flow-col gap-5 overflow-x-auto overscroll-x-contain pb-4 sm:auto-cols-[calc((100%_-_40px)/3)] lg:auto-cols-[calc((100%_-_72px)/4)] lg:gap-6"
      >
        {products.slice(0, 8).map((product) => (
          <div key={product.slug} className="snap-start">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
