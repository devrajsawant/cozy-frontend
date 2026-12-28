"use client";

import { useEffect, useState } from "react";
import type { Category, CategoriesResponse } from "@/lib/categories";

export default function useCategories() {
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

  return { categories, loading, error };
}
