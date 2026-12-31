import { apiFetch } from "./auth";

export type DeliveryAddress = {
  id: string; fullName: string; phone: string; addressLine1: string;
  addressLine2?: string; city: string; state: string; pincode: string;
  addressType: "home" | "work" | "other"; isDefault?: boolean;
};

async function request(path: string, options: RequestInit) {
  const response = await apiFetch(path, options);
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) throw new Error(result?.message || "Couldn’t complete this request. Please try again.");
  return result.data;
}

export async function fetchDeliveryAddresses(signal?: AbortSignal): Promise<DeliveryAddress[]> {
  const data = await request("public/address", { method: "GET", signal });
  if (!Array.isArray(data)) throw new Error("Couldn’t load delivery addresses.");
  return data;
}
export async function saveDeliveryAddress(address: Omit<DeliveryAddress, "id">, signal?: AbortSignal): Promise<DeliveryAddress> {
  return request("public/address", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(address), signal });
}
export async function placeCartOrder(addressId: string): Promise<{ orderNumber: string }> {
  if (!addressId) throw new Error("Please choose a delivery address.");
  return request("public/orders/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addressId }) });
}
