"use client";

import { useEffect, useRef, useState } from "react";
import { getFeaturedProducts, type ProductListProps } from "@/lib/products";
import Icon from "./icon";
import ProductCard from "./product-card";

export default function BestSellers({ products, loading, error }: ProductListProps) {
  const carousel = useRef<HTMLDivElement>(null);
  const interacting = useRef(false);
  const [paused, setPaused] = useState(false);
  const featured = getFeaturedProducts(products);

  useEffect(() => {
    if (paused || loading || error || !products.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      const element = carousel.current;
      if (!element || reducedMotion.matches || interacting.current || document.hidden || element.contains(document.activeElement)) return;
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      const max = element.scrollWidth - element.clientWidth;
      if (max <= 1) return;
      const step = (element.firstElementChild as HTMLElement).offsetWidth + parseFloat(getComputedStyle(element).columnGap);
      element.scrollTo({ left: element.scrollLeft >= max - 2 ? 0 : Math.min(element.scrollLeft + step, max), behavior: "smooth" });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [paused, loading, error, products.length]);

  function scroll(direction: number) {
    setPaused(true);
    const element = carousel.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <section id="best-sellers" aria-labelledby="best-sellers-heading" aria-busy={loading} className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16 sm:px-10 lg:px-16 lg:py-20">
      <div className="mb-9 flex items-end justify-between gap-5 sm:mb-10">
        <div>
          <h2 id="best-sellers-heading" className="font-serif text-3xl text-[#44354B] sm:text-4xl">Best sellers</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#6E6175]">The little favorites you come back to, day after day.</p>
        </div>
        <div className="flex shrink-0 gap-2 sm:gap-3">
          <button type="button" aria-label="Previous products" disabled={loading || error || !featured.length} onClick={() => scroll(-1)} className="flex h-11 w-11 items-center justify-center border border-[#CFC4D2] text-[#44354B] hover:bg-[#EEEAF2] disabled:cursor-default disabled:opacity-40"><Icon name="chevron" className="h-4 w-4 rotate-180" /></button>
          <button type="button" aria-label="Next products" disabled={loading || error || !featured.length} onClick={() => scroll(1)} className="flex h-11 w-11 items-center justify-center border border-[#CFC4D2] text-[#44354B] hover:bg-[#EEEAF2] disabled:cursor-default disabled:opacity-40"><Icon name="chevron" className="h-4 w-4" /></button>
        </div>
      </div>
      {loading ? <p role="status" className="py-12 text-center text-sm">Loading products…</p>
        : error ? <p role="alert" className="py-12 text-center text-sm">We couldn’t load products. Please refresh to try again.</p>
        : !featured.length ? <p className="py-12 text-center text-sm">No products available yet.</p>
        : <>
          <div ref={carousel} role="region" aria-roledescription="carousel" aria-label="Best sellers" tabIndex={0}
            onPointerEnter={() => { interacting.current = true; }}
            onPointerLeave={() => { interacting.current = false; }}
            onTouchStart={() => setPaused(true)}
            onKeyDown={(event) => { if (event.target !== event.currentTarget) return; if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); scroll(event.key === "ArrowRight" ? 1 : -1); } }}
            className="product-swiper grid snap-x snap-mandatory auto-cols-[72%] grid-flow-col gap-6 overflow-x-auto overscroll-x-contain sm:auto-cols-[calc((100%_-_24px)/2)] lg:auto-cols-[calc((100%_-_72px)/4)]">
            {featured.map((product) => <div key={product.id} className="snap-start"><ProductCard product={product} /></div>)}
          </div>
        </>}
    </section>
  );
}
