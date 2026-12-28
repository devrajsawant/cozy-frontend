"use client";

import Image from "next/image";
import useCategories from "@/hooks/use-categories";
import Icon, { type IconName } from "./icon";

const categoryIcons: Record<string, IconName> = {
  perfumes: "serum",
  "hair-care": "bottle",
  "skin-care": "jar",
  bathing: "bath",
  "scented-candles": "candle",
};

export default function Categories() {
  const { categories, loading, error } = useCategories();

  return (
    <section
      aria-label="Shop by category"
      aria-busy={loading}
      className="mx-auto max-w-7xl px-6 lg:px-12"
    >
      <div className="flex min-h-32 items-center gap-6 overflow-x-auto border-b border-[#B5A18D] py-9 sm:justify-between">
        {loading ? (
          <p role="status" className="text-sm text-[#6B594C]">
            Loading categories…
          </p>
        ) : error ? (
          <p role="alert" className="text-sm text-[#6B594C]">
            We couldn’t load categories. Please refresh to try again.
          </p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-[#6B594C]">No categories available yet.</p>
        ) : (
          categories.map((category) => (
            <a
              key={category.id}
              href={`/shop?category=${encodeURIComponent(category.slug)}`}
              className="group flex min-w-24 flex-col items-center gap-3 text-[#514238]"
            >
              {category.imageUrl ? (
                <Image
                  src={category.imageUrl}
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="h-8 w-8 object-contain transition-transform group-hover:-translate-y-1 motion-reduce:transform-none"
                />
              ) : (
                <Icon
                  name={categoryIcons[category.slug] ?? "leaf"}
                  className="h-8 w-8 transition-transform group-hover:-translate-y-1 motion-reduce:transform-none"
                />
              )}
              <span className="whitespace-nowrap text-xs tracking-wider uppercase">
                {category.name}
              </span>
            </a>
          ))
        )}
      </div>
    </section>
  );
}
