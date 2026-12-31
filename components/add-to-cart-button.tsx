"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { addProductToCart } from "@/lib/cart";
import { type Product } from "@/lib/products";
import { useAuth } from "./auth-provider";
import Icon from "./icon";

export default function AddToCartButton({ product, expanded = false }: { product: Product; expanded?: boolean }) {
  const { session, initialized } = useAuth();
  const router = useRouter();
  const request = useRef<AbortController | null>(null);
  const [pending, setPending] = useState(false);
  const variant = product.variants[0];
  const unavailable = product.status !== "published" || !variant?.isActive || variant.quantity < 1;

  useEffect(() => () => request.current?.abort(), []);
  async function add() {
    if (request.current || unavailable || !variant) return;
    if (!session) { router.push("/login"); return; }
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    try {
      await addProductToCart(variant.id, 1, controller.signal);
      if (!controller.signal.aborted) {
        toast.success("Added to your cart.");
      }
    } catch (error) {
      if (!controller.signal.aborted) toast.error(error instanceof Error ? error.message : "Couldn’t add this product. Please try again.");
    } finally {
      if (!controller.signal.aborted) { request.current = null; setPending(false); }
    }
  }

  return <div className={expanded ? "min-w-0 flex-1" : "relative shrink-0"}>
    <button type="button" aria-label={unavailable ? `${product.name} is out of stock` : `Add ${product.name} to cart`} aria-busy={pending} disabled={!initialized || unavailable || pending} onClick={() => void add()} className={expanded ? "flex min-h-14 w-full items-center justify-center gap-3 bg-[#44354B] px-5 py-4 text-sm text-[#FCFAFC] transition-colors hover:bg-[#6E6175] disabled:cursor-default disabled:opacity-40" : "flex h-11 w-11 items-center justify-center text-[#44354B] hover:opacity-60 disabled:cursor-default disabled:opacity-40"}>
      {expanded && (pending ? "Adding…" : unavailable ? "Out of stock" : "Add to cart")}
      <Icon name="plus" className={`h-6 w-6 ${pending ? "animate-pulse motion-reduce:animate-none" : ""}`} />
    </button>
  </div>;
}
