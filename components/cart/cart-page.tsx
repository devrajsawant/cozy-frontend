"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { CART_SHIPPING_FEE, changeCartVariant, fetchCart, fetchWishlistProducts, removeCartItem, updateCartQuantity, type Cart, type CartItem } from "@/lib/cart";
import { formatPrice, getProductPlaceholder, type Product } from "@/lib/products";
import { useAuth } from "../auth-provider";
import RequireAuth from "../require-auth";
import Icon from "../icon";
import CheckoutDialog from "./checkout-dialog";

export default function CartPage() {
  const { session } = useAuth();
  return <RequireAuth>{session && <CartContent key={session.user.id} />}</RequireAuth>;
}

function CartContent() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [catalogError, setCatalogError] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [checkout, setCheckout] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const request = useRef<AbortController | null>(null);
  const productIds = JSON.stringify([...new Set(cart?.items.map(item => item.productVariant?.productId || item.productVariant?.product?.id).filter((id): id is string => !!id) ?? [])].sort());

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    fetchCart(controller.signal).then(result => { if (!controller.signal.aborted) setCart(result); })
      .catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Couldn’t load your cart."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const ids: string[] = JSON.parse(productIds);
    if (!ids.length) { setProducts([]); return; }
    const controller = new AbortController();
    setCatalogLoading(true); setCatalogError(false);
    fetchWishlistProducts(ids, controller.signal).then(result => { if (!controller.signal.aborted) setProducts(result); })
      .catch(() => { if (!controller.signal.aborted) setCatalogError(true); })
      .finally(() => { if (!controller.signal.aborted) setCatalogLoading(false); });
    return () => controller.abort();
  }, [productIds, catalogAttempt]);

  async function mutate(itemId: string, action: (signal: AbortSignal) => Promise<Cart>, message: string) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(itemId);
    try {
      const result = await action(controller.signal);
      if (!controller.signal.aborted) { setCart(result); toast.success(message); }
    } catch (error) {
      if (!controller.signal.aborted) {
        toast.error(error instanceof Error ? error.message : "Couldn’t update your cart.");
        // Reconcile even when a write succeeded but its response was interrupted.
        try {
          const result = await fetchCart(controller.signal);
          if (!controller.signal.aborted) setCart(result);
        } catch {
          if (!controller.signal.aborted) setError("Please reload your cart before continuing.");
        }
      }
    } finally {
      if (!controller.signal.aborted) { request.current = null; setBusy(null); }
    }
  }

  if (loading) return <p role="status" className="py-24 text-center">Gathering your little favorites…</p>;
  if (error || !cart) return <div role="alert" className="py-24 text-center"><p>{error || "Couldn’t load your cart."}</p><button onClick={() => setAttempt(value => value + 1)} className="mt-5 underline underline-offset-4">Try again</button></div>;
  if (!cart.items.length) return <div className="py-20 text-center"><Icon name="bag" className="mx-auto mb-7 h-12 w-12" /><h1 className="font-serif text-4xl text-[#44354B]">{orderNumber ? "Thank you for your order." : "A little room for something lovely."}</h1><p className="mt-5 text-sm">{orderNumber ? `Order ${orderNumber} has been placed. Payment is pending.` : "Your cart is empty. Find something that feels like you."}</p><Link href="/shop" className="mt-8 inline-block border-b border-[#88758E] pb-2 text-sm">Explore the collection</Link></div>;
  const hasUnavailable = cart.items.some(item => item.availability !== "available");
  const total = cart.subtotal + CART_SHIPPING_FEE;

  return <>
    <div className="mb-9 flex items-end justify-between gap-5">
      <div><p className="mb-3 text-xs tracking-[.16em]">A LITTLE CLOSER TO COZY</p><h1 className="font-serif text-4xl text-[#44354B] sm:text-5xl">Your cart <span className="ml-2 align-middle font-sans text-sm text-[#6E6175]">({cart.totalItems})</span></h1></div>
      <Link href="/shop" className="hidden border-b border-[#88758E] pb-1 text-sm sm:block">Continue shopping</Link>
    </div>
    <div className="cart-layout">
      <section aria-label="Cart products" aria-busy={!!busy} className="cart-products">
        {catalogError && <p role="alert" className="mb-4 text-sm">Couldn’t load alternate variants. <button onClick={() => setCatalogAttempt(value => value + 1)} className="underline">Try again</button></p>}
        <table className="cart-table">
          <caption className="sr-only">Your products, selected variants, quantities, and line totals</caption>
          <thead><tr><th scope="col" colSpan={2}>Product</th><th scope="col" className="text-right">Price</th><th scope="col"><span className="sr-only">Remove</span></th></tr></thead>
          <tbody>{cart.items.map(item => <CartRow key={item.id} item={item} product={products.find(product => product.id === (item.productVariant?.productId || item.productVariant?.product?.id))} disabled={!!busy} catalogLoading={catalogLoading}
            onQuantity={quantity => void mutate(item.id, signal => updateCartQuantity(item.id, quantity, signal), "Cart quantity updated.")}
            onVariant={variantId => void mutate(item.id, signal => changeCartVariant(item.id, variantId, signal), "Cart variant updated.")}
            onRemove={() => void mutate(item.id, signal => removeCartItem(item.id, signal), "Removed from your cart.")} />)}</tbody>
        </table>
      </section>
      <aside aria-labelledby="summary-heading" className="cart-summary">
        <h2 id="summary-heading" className="font-serif text-2xl text-[#44354B]">Order summary</h2>
        <dl className="mt-8 space-y-5 text-sm"><div className="flex justify-between gap-4"><dt>Subtotal</dt><dd className="font-mono">{formatPrice(cart.subtotal)}</dd></div><div className="flex justify-between gap-4"><dt>Shipping</dt><dd className="font-mono">{formatPrice(CART_SHIPPING_FEE)}</dd></div><div className="flex justify-between gap-4 border-t border-[#D0CADF] pt-6 text-base text-[#44354B]"><dt>Total amount</dt><dd aria-live="polite" className="font-mono">{formatPrice(total)}</dd></div></dl>
        {hasUnavailable && <p className="mt-5 text-xs leading-5">Unavailable items are excluded from the subtotal. Adjust their quantity or variant, or remove them to continue.</p>}
        <button type="button" disabled={!!busy || hasUnavailable} onClick={() => setCheckout(true)} className="mt-8 w-full bg-[#44354B] px-5 py-4 text-sm text-[#FCFAFC] hover:bg-[#6E6175] disabled:cursor-default disabled:opacity-50">{busy ? "Updating cart…" : "Checkout"}</button>
        <p className="mt-4 text-center text-xs leading-5">Choose your delivery address in the next step.</p>
      </aside>
    </div>
    {checkout && <CheckoutDialog total={total} onClose={() => setCheckout(false)} onPlaced={number => { setCheckout(false); setOrderNumber(number); setCart({ ...cart, items: [], subtotal: 0, totalItems: 0 }); }} />}
  </>;
}

function CartRow({ item, product, disabled, catalogLoading, onQuantity, onVariant, onRemove }: { item: CartItem; product?: Product; disabled: boolean; catalogLoading: boolean; onQuantity: (quantity: number) => void; onVariant: (id: string) => void; onRemove: () => void }) {
  const variant = item.productVariant;
  const name = variant?.product?.name || product?.name || "Unavailable product";
  const variants = product?.variants.filter(option => option.isActive) ?? [];
  const currentMissing = !variants.some(option => option.id === variant?.id);
  const images = product?.images as { url?: string; isPrimary?: boolean; variantId?: string | null }[] | undefined;
  const image = images?.find(image => image.variantId === variant?.id && image.url) || images?.find(image => image.isPrimary && image.url) || images?.find(image => image.url);
  const stock = variant?.quantity ?? 0;
  const productId = product?.id || variant?.productId || variant?.product?.id;
  return <tr className="cart-row">
    <td className="cart-image-cell"><div className="relative aspect-[3/4] w-20 overflow-hidden sm:w-24"><Image src={image?.url || (product ? getProductPlaceholder(product) : "/images/bottle-placeholder.svg")} alt={name} fill unoptimized sizes="96px" className="object-cover" />{productId && <Link href={`/products/${encodeURIComponent(productId)}`} aria-label={`View ${name}`} className="absolute inset-0" />}</div></td>
    <td className="cart-detail-cell"><h2 className="font-serif text-lg leading-snug text-[#44354B]">{productId ? <Link href={`/products/${encodeURIComponent(productId)}`}>{name}</Link> : name}</h2>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-0 text-xs">Variant<div className="relative mt-1"><select aria-label={`Variant for ${name}`} value={variant?.id || ""} disabled={disabled || catalogLoading || !variants.length} onChange={event => onVariant(event.target.value)} className="max-w-full appearance-none border border-[#CFC4D2] bg-transparent py-2.5 pr-8 pl-3 text-sm disabled:opacity-60">
          {currentMissing && <option value={variant?.id || ""}>{variant?.title || "Unavailable"}</option>}
          {variants.map(option => <option key={option.id} value={option.id} disabled={option.quantity < item.quantity}>{option.title}{option.quantity < item.quantity ? " (insufficient stock)" : ""}</option>)}
        </select><Icon name="chevron" className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 rotate-90" /></div></label>
        <div><span className="text-xs">Quantity</span><div className="mt-1 flex items-center border border-[#CFC4D2]"><button type="button" aria-label={`Decrease quantity of ${name}`} disabled={disabled || !variant?.isActive || item.quantity <= 1 || stock < 1} onClick={() => onQuantity(Math.min(item.quantity - 1, stock))} className="h-10 w-9 text-lg disabled:opacity-30">−</button><span className="min-w-6 text-center font-mono text-sm" aria-label={`Quantity: ${item.quantity}`}>{item.quantity}</span><button type="button" aria-label={`Increase quantity of ${name}`} disabled={disabled || !variant?.isActive || item.quantity >= stock} onClick={() => onQuantity(item.quantity + 1)} className="h-10 w-9 text-lg disabled:opacity-30">+</button></div></div>
      </div>
      {item.availability !== "available" && <p className="mt-3 text-xs leading-5 text-[#8B382E]">{item.message || "This item is unavailable."}</p>}
    </td>
    <td className="cart-price-cell"><p className="font-mono text-sm text-[#44354B]">{formatPrice(item.total)}</p><p className="mt-1 font-mono text-xs">{formatPrice(item.price)} each</p></td>
    <td className="cart-remove-cell"><button type="button" aria-label={`Remove ${name} from cart`} disabled={disabled} onClick={onRemove} className="flex h-10 w-10 items-center justify-center hover:text-[#44354B] disabled:opacity-40"><Icon name="close" className="h-4 w-4" /></button></td>
  </tr>;
}
