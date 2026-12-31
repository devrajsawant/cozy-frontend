"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addWishlistProductToCart, fetchWishlistProducts } from "@/lib/cart";
import { formatPrice, getProductPlaceholder, getProductPrice, type Product } from "@/lib/products";
import type { WishlistItem } from "@/lib/wishlist";
import { useAuth } from "./auth-provider";
import { useWishlist } from "./wishlist-provider";
import Icon from "./icon";

function WishlistRow({ item, product, loading }: { item: WishlistItem; product?: Product; loading: boolean }) {
  const wishlist = useWishlist();
  const [selected, setSelected] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [cartError, setCartError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const name = item.product?.name || product?.name || "Unavailable product";
  const variants = product?.variants.filter(variant => variant.isActive && variant.quantity > 0) ?? [];
  const variant = variants.length === 1 ? variants[0] : variants.find(variant => variant.id === selected);
  const pricing = product ? getProductPrice(product) : null;
  const unavailable = item.availability !== "available" || !product || !variants.length;
  const removing = wishlist.pendingIds.has(item.productId);
  const images = product?.images as { url?: string; isPrimary?: boolean; altText?: string }[] | undefined;
  const image = images?.find(image => image.isPrimary && image.url) ?? images?.find(image => image.url);
  const source = image?.url || (product ? getProductPlaceholder(product) : "/images/bottle-placeholder.svg");

  async function addToCart() {
    if (!variant || unavailable || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true); setNotice(""); setCartError("");
    try {
      await addWishlistProductToCart(variant.id, controller.signal);
      if (!controller.signal.aborted) setNotice("Added to your bag.");
    } catch (error) {
      if (!controller.signal.aborted) setCartError(error instanceof Error ? error.message : "Couldn’t add this product. Please try again.");
    } finally {
      if (!controller.signal.aborted) { request.current = null; setPending(false); }
    }
  }

  return <li className="relative flex gap-4 py-6 sm:gap-5">
    <div className="relative h-32 w-24 shrink-0 overflow-hidden bg-[#DED9E9] sm:h-36 sm:w-28">
      <Image src={source} alt={image?.altText || name} fill unoptimized sizes="112px" className="object-cover" />
    </div>
    <div className="min-w-0 flex-1 pr-8">
      <h3 className="font-serif text-lg leading-snug text-[#44354B]">{name}</h3>
      <p className="mt-1 font-mono text-sm text-[#6E6175]">{loading ? "Loading price…" : variant ? formatPrice(variant.price) : pricing ? `${pricing.hasPriceRange ? "From " : ""}${formatPrice(pricing.price)}` : "Price unavailable"}</p>
      {!unavailable && variants.length > 1 && <label className="mt-3 block text-xs text-[#6E6175]">Choose an option
        <select value={selected} onChange={event => { setSelected(event.target.value); setNotice(""); }} disabled={pending} className="mt-1 w-full border border-[#CFC4D2] bg-transparent p-2 text-sm">
          <option value="">Select an option</option>
          {variants.map(variant => <option key={variant.id} value={variant.id}>{variant.title} — {formatPrice(variant.price)}</option>)}
        </select>
      </label>}
      <button type="button" onClick={() => void addToCart()} disabled={loading || unavailable || !variant || pending || removing} className="mt-3 border-b border-[#88758E] pb-1 text-sm text-[#44354B] hover:text-[#88758E] disabled:cursor-default disabled:opacity-50">{pending ? "Adding…" : "Add to cart"}</button>
      {!loading && unavailable && <p className="mt-2 text-xs leading-5 text-[#6E6175]">{item.message || "This product is currently unavailable."}</p>}
      {notice && <p role="status" className="mt-2 text-xs">{notice}</p>}
      {(cartError || wishlist.errors[item.productId]) && <p role="alert" className="mt-2 text-xs leading-5 text-[#8B382E]">{cartError || wishlist.errors[item.productId]}</p>}
    </div>
    <button type="button" aria-label={`Remove ${name} from wishlist`} disabled={removing || pending} onClick={() => void wishlist.remove?.(item)} className="absolute top-4 right-0 flex h-10 w-10 items-center justify-center text-[#6E6175] hover:text-[#44354B] disabled:opacity-40"><Icon name="close" className="h-4 w-4" /></button>
  </li>;
}

export default function WishlistDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { session, initialized } = useAuth();
  const wishlist = useWishlist();
  const dialog = useRef<HTMLDialogElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productError, setProductError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const productIdsKey = JSON.stringify([...wishlist.productIds].sort());

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open) {
      element.showModal();
      const oldOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = oldOverflow; };
    }
    const timer = window.setTimeout(() => element.close(), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (open && session) void wishlist.reload?.();
  }, [open, session?.user.id, wishlist.reload]);

  useEffect(() => {
    if (!open || !session) return;
    const ids: string[] = JSON.parse(productIdsKey);
    if (!ids.length) return;
    const controller = new AbortController();
    setLoadingProducts(true); setProductError("");
    fetchWishlistProducts(ids, controller.signal).then(result => {
      if (!controller.signal.aborted) setProducts(result);
    }).catch(() => {
      if (!controller.signal.aborted) setProductError("Couldn’t load prices and options.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoadingProducts(false);
    });
    return () => controller.abort();
  }, [open, session?.user.id, productIdsKey, attempt]);

  return <dialog ref={dialog} id="wishlist-drawer" aria-labelledby="wishlist-title" className={`wishlist-drawer ${open ? "drawer-enter" : "drawer-exit"}`} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#D0CADF] px-6 py-6 sm:px-8">
        <div><p className="mb-2 text-xs tracking-[.15em] text-[#6E6175]">SAVED FOR A LITTLE LATER</p><h2 id="wishlist-title" className="font-serif text-3xl text-[#44354B]">Your wishlist{session && <span className="ml-3 font-sans text-sm text-[#6E6175]">({wishlist.productIds.size})</span>}</h2></div>
        <button type="button" autoFocus aria-label="Close wishlist" onClick={onClose} className="p-3"><Icon name="close" className="h-5 w-5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6 sm:px-8">
        {!initialized ? <p role="status" className="py-10">Restoring your session…</p>
          : !session ? <div className="py-14 text-center"><Icon name="heart" className="mx-auto mb-5 h-10 w-10" /><p className="font-serif text-2xl">Keep your favorites close.</p><p className="mt-3 text-sm">Log in to see your wishlist.</p><Link href="/login" onClick={onClose} className="mt-6 inline-block bg-[#44354B] px-7 py-3 text-sm text-white">Log in</Link></div>
          : <>
            {wishlist.loading && <p role="status" className="pt-5 text-sm">Updating your wishlist…</p>}
            {wishlist.loadError && <p role="alert" className="pt-5 text-sm">{wishlist.loadError} <button type="button" onClick={() => void wishlist.reload?.()} className="underline">Try again</button></p>}
            {productError && <p role="alert" className="pt-5 text-sm">{productError} <button type="button" onClick={() => setAttempt(value => value + 1)} className="underline">Try again</button></p>}
            {!wishlist.loading && !wishlist.loadError && !wishlist.items.length && <div className="py-14 text-center"><Icon name="heart" className="mx-auto mb-5 h-10 w-10" /><p className="font-serif text-2xl">A little room for favorites.</p><p className="mt-3 text-sm">Tap a heart on anything you love.</p><Link href="/shop" onClick={onClose} className="mt-6 inline-block border-b border-[#88758E] pb-1 text-sm">Explore the collection</Link></div>}
            <ul className="divide-y divide-[#D0CADF]">{wishlist.items.map(item => <WishlistRow key={item.id} item={item} product={products.find(product => product.id === item.productId)} loading={loadingProducts} />)}</ul>
          </>}
      </div>
    </div>
  </dialog>;
}
