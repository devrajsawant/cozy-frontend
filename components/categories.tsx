"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Icon, { type IconName } from "./icon";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  children: Category[];
};

type CategoriesResponse = {
  success: boolean;
  message: string;
  data: Category[];
};

const categoryIcons: Record<string, IconName> = {
  perfumes: "serum",
  "hair-care": "bottle",
  "skin-care": "jar",
  bathing: "bath",
  "scented-candles": "candle",
};

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCategories() {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
        if (!baseUrl) throw new Error("API base URL is missing");

        const response = await fetch(
          `${baseUrl.replace(/\/$/, "")}/public/categories/v1`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Failed to fetch categories");

        const result: CategoriesResponse = await response.json();
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("Invalid categories response");
        }

        if (!controller.signal.aborted) {
          setCategories(
            [...result.data].sort((a, b) => a.sortOrder - b.sortOrder),
          );
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchCategories();
    return () => controller.abort();
  }, []);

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
