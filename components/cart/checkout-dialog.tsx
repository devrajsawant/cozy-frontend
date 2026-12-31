"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { fetchDeliveryAddresses, placeCartOrder, saveDeliveryAddress, type DeliveryAddress } from "@/lib/checkout";
import { formatPrice } from "@/lib/products";
import Icon from "../icon";

const fields = [
  { name: "fullName", label: "Full name", autocomplete: "name" },
  { name: "phone", label: "Phone", autocomplete: "tel", type: "tel" },
  { name: "addressLine1", label: "Street address", autocomplete: "address-line1" },
  { name: "addressLine2", label: "Apartment, suite, etc. (optional)", autocomplete: "address-line2", optional: true },
  { name: "city", label: "City", autocomplete: "address-level2" },
  { name: "state", label: "State", autocomplete: "address-level1" },
  { name: "pincode", label: "PIN code", autocomplete: "postal-code", pattern: "[0-9]{6}" },
];

export default function CheckoutDialog({ total, onClose, onPlaced }: { total: number; onClose: () => void; onPlaced: (number: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState(false);
  const locked = useRef(false);
  const saveRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = previous; saveRequest.current?.abort(); };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    fetchDeliveryAddresses(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setAddresses(result); setSelected((result.find(address => address.isDefault) || result[0])?.id || ""); setAdding(result.length === 0);
    }).catch(error => { if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Couldn’t load addresses."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map(field => [field.name, String(data.get(field.name) || "").trim()]));
    if (fields.some(field => !field.optional && !values[field.name])) { toast.error("Please complete the required address fields."); return; }
    locked.current = true; setPending(true);
    const controller = new AbortController(); saveRequest.current = controller;
    try {
      const address = await saveDeliveryAddress({ ...values, addressType: "home" } as Omit<DeliveryAddress, "id">, controller.signal);
      if (!controller.signal.aborted) { setAddresses(current => [...current, address]); setSelected(address.id); setAdding(false); toast.success("Delivery address saved."); }
    } catch (error) {
      if (!controller.signal.aborted) toast.error(error instanceof Error ? error.message : "Couldn’t save this address.");
    } finally { if (!controller.signal.aborted) { locked.current = false; setPending(false); saveRequest.current = null; } }
  }
  async function placeOrder() {
    if (!selected || locked.current) return;
    locked.current = true; setPending(true);
    try {
      const order = await placeCartOrder(selected);
      toast.success("Your order has been placed."); onPlaced(order.orderNumber);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn’t confirm your order. Please check your orders before trying again."); }
    finally { locked.current = false; setPending(false); }
  }

  return <dialog ref={dialog} aria-labelledby="checkout-heading" onCancel={event => { event.preventDefault(); if (!locked.current) onClose(); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto border border-[#D0CADF] bg-[#EEEAF2] p-6 text-[#44354B] shadow-xl backdrop:bg-[#44354B]/40 sm:p-8">
    <div className="mb-7 flex items-center justify-between gap-4"><h2 id="checkout-heading" className="font-serif text-3xl">Make it yours.</h2><button type="button" aria-label="Close checkout" disabled={pending} onClick={onClose} className="p-2 disabled:opacity-40"><Icon name="close" /></button></div>
    {loading ? <p role="status">Loading delivery addresses…</p> : error ? <p role="alert">{error} <button onClick={() => setAttempt(value => value + 1)} className="underline">Try again</button></p> : adding ? <form onSubmit={saveAddress} className="grid gap-4 sm:grid-cols-2">
      {fields.map(field => <label key={field.name} className={`block text-sm ${field.name.startsWith("address") ? "sm:col-span-2" : ""}`}>{field.label}<input name={field.name} type={field.type || "text"} autoComplete={field.autocomplete} required={!field.optional} pattern={field.pattern} disabled={pending} className="mt-1.5 w-full border border-[#CFC4D2] bg-transparent p-3 text-base" /></label>)}
      <button type="submit" disabled={pending} className="mt-2 bg-[#44354B] px-5 py-3 text-sm text-[#FCFAFC] disabled:opacity-50 sm:col-span-2">{pending ? "Saving…" : "Save delivery address"}</button>
      {!!addresses.length && <button type="button" disabled={pending} onClick={() => setAdding(false)} className="text-sm underline sm:col-span-2">Use a saved address</button>}
    </form> : <>
      <fieldset disabled={pending} className="space-y-3"><legend className="mb-4 text-sm">Delivery address</legend>{addresses.map(address => <label key={address.id} className={`flex cursor-pointer items-start gap-3 border p-4 ${selected === address.id ? "border-[#88758E]" : "border-[#D0CADF]"}`}><input type="radio" name="delivery-address" value={address.id} checked={selected === address.id} onChange={() => setSelected(address.id)} className="mt-1 accent-[#44354B]" /><span className="text-sm leading-6"><span className="block font-medium">{address.fullName}</span>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ""}<br />{address.city}, {address.state} {address.pincode}<br />{address.phone}</span></label>)}</fieldset>
      <button type="button" disabled={pending} onClick={() => setAdding(true)} className="mt-4 text-sm underline underline-offset-4">Add a new address</button>
      <div className="mt-7 flex justify-between border-t border-[#D0CADF] pt-5"><span>Total, including shipping</span><span className="font-mono">{formatPrice(total)}</span></div>
      <p className="mt-3 text-xs leading-5">Your order will be created with payment pending.</p>
      <button type="button" disabled={pending || !selected} onClick={() => void placeOrder()} className="mt-5 w-full bg-[#44354B] px-5 py-4 text-sm text-[#FCFAFC] disabled:opacity-50">{pending ? "Placing order…" : "Place order"}</button>
    </>}
  </dialog>;
}
