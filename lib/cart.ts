import { apiFetch } from "./auth";
import type { Product, ProductVariant, ProductsResponse } from "./products";

export async function addProductToCart(productVariantId: string, quantity = 1, signal?: AbortSignal) {
  if (!productVariantId.trim()) throw new Error("Please choose a product option.");
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error("Quantity must be a positive whole number.");
  const response = await apiFetch("public/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productVariantId, quantity }),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(typeof result?.message === "string" ? result.message : "Couldn’t add this product to your bag. Please try again.");
  }
  return result.data;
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

export type CartItem = {
  id: string;
  quantity: number;
  price: number;
  total: number;
  availability: string;
  message: string | null;
  productVariant: (ProductVariant & { productId: string; product: Partial<Product> | null }) | null;
};
export type Cart = { cartId: string; items: CartItem[]; subtotal: number; totalItems: number };

// The current order service sets shippingFee to zero.
export const CART_SHIPPING_FEE = 0;

async function cartRequest(path: string, options: RequestInit): Promise<Cart> {
  const response = await apiFetch(path, options);
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) throw new Error(result?.message || "Couldn’t update your cart. Please try again.");
  const data = result.data;
  if (!data || !Array.isArray(data.items) || !Number.isFinite(Number(data.subtotal)) || !Number.isFinite(Number(data.totalItems))) {
    throw new Error("The cart response was incomplete. Please reload your cart.");
  }
  return {
    ...data,
    subtotal: Number(data.subtotal),
    totalItems: Number(data.totalItems),
    items: data.items.map((item: CartItem) => ({ ...item, price: Number(item.price), total: Number(item.total) })),
  };
}

export function fetchCart(signal?: AbortSignal) {
  return cartRequest("public/cart", { method: "GET", signal });
}

export function updateCartQuantity(itemId: string, quantity: number, signal?: AbortSignal) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error("Quantity must be a positive whole number.");
  return cartRequest(`public/cart/items/${encodeURIComponent(itemId)}`, {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity }), signal,
  });
}

export function removeCartItem(itemId: string, signal?: AbortSignal) {
  return cartRequest(`public/cart/items/${encodeURIComponent(itemId)}`, { method: "DELETE", signal });
}

export async function changeCartVariant(itemId: string, productVariantId: string, signal?: AbortSignal): Promise<Cart> {
  // The backend has no atomic variant-swap endpoint. Add first to preserve the
  // original if stock validation fails, then remove the original cart line.
  const before = await fetchCart(signal);
  const original = before.items.find(item => item.id === itemId);
  if (!original?.productVariant) throw new Error("This cart item is unavailable. Please reload your cart.");
  if (original.productVariant.id === productVariantId) return before;
  const previousTarget = before.items.find(item => item.productVariant?.id === productVariantId);
  await addProductToCart(productVariantId, original.quantity, signal);
  try {
    return await removeCartItem(itemId, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    const current = await fetchCart(signal);
    const currentOriginal = current.items.find(item => item.id === itemId);
    if (!currentOriginal) return current; // DELETE succeeded but its response was lost.
    const target = current.items.find(item => item.productVariant?.id === productVariantId);
    const expectedQuantity = (previousTarget?.quantity ?? 0) + original.quantity;
    // Compensate only when neither line was changed by another client.
    if (target?.quantity === expectedQuantity && currentOriginal.quantity === original.quantity) {
      if (previousTarget) await updateCartQuantity(target.id, previousTarget.quantity, signal);
      else await removeCartItem(target.id, signal);
      throw new Error("Couldn’t change the variant. Your original selection was kept. Please try again.");
    }
    throw new Error("Your cart changed while updating this variant. Please review the refreshed cart.");
  }
}
