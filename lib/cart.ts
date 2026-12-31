import { apiFetch } from "./auth";
import type { Product, ProductsResponse } from "./products";

export async function addWishlistProductToCart(productVariantId: string, signal?: AbortSignal) {
  const response = await apiFetch("public/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productVariantId, quantity: 1 }),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(typeof result?.message === "string" ? result.message : "Couldn’t add this product to your bag. Please try again.");
  }
}

// Wishlist responses omit prices/variants. Resolve against the paginated catalog.
export async function fetchWishlistProducts(productIds: readonly string[], signal: AbortSignal) {
  const missing = new Set(productIds);
  const found: Product[] = [];
  for (let page = 1; missing.size; page++) {
    const response = await apiFetch(`public/products/v1?limit=50&page=${page}`, { authenticated: false, signal });
    if (!response.ok) throw new Error("Couldn’t load product prices. Please try again.");
    const result: ProductsResponse = await response.json();
    if (!result.success || !Array.isArray(result.data)) throw new Error("Couldn’t load product prices. Please try again.");
    for (const product of result.data) {
      if (missing.delete(product.id)) found.push(product);
    }
    if (!result.data.length || !result.pagination || page >= result.pagination.totalPages) break;
  }
  return found;
}
