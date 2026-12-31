import { apiFetch } from "./auth";
import type { Product } from "./products";

export type WishlistItem = {
  id: string;
  productId: string;
  availability: string;
  message?: string | null;
  product: Partial<Product> | null;
};

type WishlistState = {
  items: readonly WishlistItem[];
  productIds: ReadonlySet<string>;
  pendingIds: ReadonlySet<string>;
  errors: Readonly<Record<string, string>>;
  loading: boolean;
  loadError: string;
};

async function readResponse(response: Response) {
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(typeof result?.message === "string" ? result.message : "Couldn’t update your wishlist. Please try again.");
  }
  return result;
}

// One store per signed-in customer, shared by every copy of a product card.
export function createWishlistStore(notify: (type: "success" | "error", message: string) => void = () => {}) {
  let state: WishlistState = { items: [], productIds: new Set(), pendingIds: new Set(), errors: {}, loading: true, loadError: "" };
  let revision = 0;
  const changes = new Map<string, { revision: number; saved: boolean }>();
  const listeners = new Set<() => void>();
  const requests = new Set<AbortController>();
  let loadRequest: AbortController | null = null;
  function publish(update: Partial<WishlistState>) {
    state = { ...state, ...update };
    listeners.forEach(listener => listener());
  }

  async function load() {
    const startedRevision = revision;
    loadRequest?.abort();
    const controller = new AbortController();
    loadRequest = controller;
    requests.add(controller);
    publish({ loading: true, loadError: "" });
    try {
      const result = await readResponse(await apiFetch("public/wishlist", { method: "GET", signal: controller.signal }));
      const items: unknown = result.data?.items;
      if (!Array.isArray(items) || !items.every(item => typeof item?.productId === "string")) {
        throw new Error("Couldn’t load your wishlist. Please try again.");
      }
      if (!controller.signal.aborted) {
        const productIds = new Set<string>(items.map(item => item.productId));
        const byProduct = new Map<string, WishlistItem>((items as WishlistItem[]).map(item => [item.productId, item]));
        // Apply only mutations completed since this GET started, including removals.
        changes.forEach((change, productId) => {
          if (change.revision <= startedRevision) return;
          if (change.saved) {
            productIds.add(productId);
            const current = state.items.find(item => item.productId === productId);
            if (current) byProduct.set(productId, current);
          } else {
            productIds.delete(productId);
            byProduct.delete(productId);
          }
        });
        publish({ items: [...byProduct.values()], productIds, loading: false });
      }
    } catch {
      if (!controller.signal.aborted) publish({ loading: false, loadError: "Couldn’t load your wishlist. Please try again." });
    } finally {
      requests.delete(controller);
    }
  }

  async function add(productId: string) {
    if (state.productIds.has(productId) || state.pendingIds.has(productId)) return;
    const controller = new AbortController();
    requests.add(controller);
    const errors = { ...state.errors };
    delete errors[productId];
    publish({ pendingIds: new Set([...state.pendingIds, productId]), errors });
    try {
      const result = await readResponse(await apiFetch("public/wishlist/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
        signal: controller.signal,
      }));
      if (!controller.signal.aborted) {
        changes.set(productId, { revision: ++revision, saved: true });
        const item = Array.isArray(result.data?.items)
          ? result.data.items.find((item: WishlistItem) => item.productId === productId)
          : undefined;
        publish({ productIds: new Set([...state.productIds, productId]), items: item ? [item, ...state.items.filter(existing => existing.productId !== productId)] : state.items });
        notify("success", "Added to your wishlist.");
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = error instanceof Error ? error.message : "Couldn’t save this product. Please try again.";
        publish({ errors: { ...state.errors, [productId]: message } });
        notify("error", message);
      }
    } finally {
      requests.delete(controller);
      if (!controller.signal.aborted) {
        const pendingIds = new Set(state.pendingIds);
        pendingIds.delete(productId);
        publish({ pendingIds });
      }
    }
  }

  async function remove(item: WishlistItem) {
    const productId = item.productId;
    if (state.pendingIds.has(productId)) return;
    const controller = new AbortController();
    requests.add(controller);
    const errors = { ...state.errors };
    delete errors[productId];
    publish({ pendingIds: new Set([...state.pendingIds, productId]), errors });
    try {
      await readResponse(await apiFetch(`public/wishlist/items/${encodeURIComponent(item.id)}`, { method: "DELETE", signal: controller.signal }));
      if (!controller.signal.aborted) {
        changes.set(productId, { revision: ++revision, saved: false });
        const productIds = new Set(state.productIds);
        productIds.delete(productId);
        publish({ productIds, items: state.items.filter(existing => existing.productId !== productId) });
        notify("success", "Removed from your wishlist.");
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = error instanceof Error ? error.message : "Couldn’t remove this product. Please try again.";
        publish({ errors: { ...state.errors, [productId]: message } });
        notify("error", message);
      }
    } finally {
      requests.delete(controller);
      if (!controller.signal.aborted) {
        const pendingIds = new Set(state.pendingIds);
        pendingIds.delete(productId);
        publish({ pendingIds });
      }
    }
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    load,
    add,
    remove,
    cancel() { requests.forEach(controller => controller.abort()); requests.clear(); },
  };
}
