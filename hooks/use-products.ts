"use client";

import { useEffect, useState } from "react";
import type { Product, ProductsResponse } from "@/lib/products";

export default function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
        if (!baseUrl) throw new Error("API base URL is missing");

        const response = await fetch(
          `${baseUrl.replace(/\/$/, "")}/public/products/v1`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Failed to fetch products");

        const result: ProductsResponse = await response.json();
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("Invalid products response");
        }

        if (!controller.signal.aborted) {
          setProducts(
            result.data.filter((product) => product.status === "published"),
          );
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, []);

  return { products, loading, error };
}
