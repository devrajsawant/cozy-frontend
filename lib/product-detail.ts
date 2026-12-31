import { apiFetch } from "./auth";
import type { Product, ProductsResponse } from "./products";

export type ProductDetail = Product & { ingredients: string | null; howToUse: string | null };

export async function fetchProductDetail(id: string, signal?: AbortSignal): Promise<ProductDetail> {
  const response = await apiFetch(`public/products/v1/${encodeURIComponent(id)}`, { authenticated: false, signal });
  if (response.status === 404) throw new Error("This product is no longer available.");
  if (!response.ok) throw new Error("We couldn’t load this product. Please try again.");
  const result = await response.json();
  if (!result.success || result.data?.id !== id || !result.data.category || !Array.isArray(result.data.variants) || !Array.isArray(result.data.images)) {
    throw new Error("We couldn’t load this product. Please try again.");
  }
  if (result.data.status !== "published") throw new Error("This product is no longer available.");
  return result.data;
}

export async function fetchRelatedProducts(product: Product, signal?: AbortSignal): Promise<Product[]> {
  const products = new Map<string, Product>();
  let page = 1;
  let totalPages = 1;
  do {
    const query = new URLSearchParams({ category: product.category.slug, limit: "9", page: String(page) });
    const response = await apiFetch(`public/products/v1?${query}`, { authenticated: false, signal });
    if (!response.ok) throw new Error("We couldn’t load recommendations.");
    const result: ProductsResponse = await response.json();
    if (!result.success || !Array.isArray(result.data)) throw new Error("We couldn’t load recommendations.");
    for (const item of result.data) {
      if (item.id !== product.id && item.status === "published" && item.category?.id === product.category.id) products.set(item.id, item);
    }
    totalPages = result.pagination?.totalPages || 1;
    if (!result.data.length) break;
    page += 1;
  } while (products.size < 8 && page <= totalPages);
  return [...products.values()].slice(0, 8);
}

export function productImages(product: Product): { url: string; altText?: string; isPrimary?: boolean; sortOrder?: number }[] {
  return product.images.filter((image): image is { url: string; altText?: string; isPrimary?: boolean; sortOrder?: number } => {
    if (!image || typeof image !== "object" || !("url" in image) || typeof image.url !== "string") return false;
    return /^https?:\/\//i.test(image.url) || (image.url.startsWith("/") && !image.url.startsWith("//"));
  }).sort((a, b) => Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}
