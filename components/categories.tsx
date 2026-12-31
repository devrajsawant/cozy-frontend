"use client";

import Image from "next/image";
import useCategories from "@/hooks/use-categories";

export default function Categories() {
  const { categories, loading, error } = useCategories();
  return (
    <section aria-label="Shop by category" aria-busy={loading} className="mx-auto max-w-7xl px-6 pt-12 pb-6 sm:pt-20 lg:px-12">
      {loading ? <p role="status" className="py-10 text-center text-sm">Loading categories…</p>
        : error ? <p role="alert" className="py-10 text-center text-sm">We couldn’t load categories. Please refresh to try again.</p>
        : categories.length === 0 ? <p className="py-10 text-center text-sm">No categories available yet.</p>
        : <nav aria-label="Categories" className="category-circles">
          {categories.map((category) => <a key={category.id} href={`/shop?category=${encodeURIComponent(category.slug)}`} className="group flex flex-col items-center gap-5 text-center">
            <div className="relative aspect-square w-full overflow-hidden rounded-full bg-[#F0EBF3]">
              <Image src={category.imageUrl || "/images/hero-placeholder.svg"} alt="" fill sizes="(max-width: 639px) 100px, 160px" unoptimized className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
            </div>
            <span className="text-sm text-[#44354B]">{category.name}</span>
          </a>)}
        </nav>}
    </section>
  );
}
