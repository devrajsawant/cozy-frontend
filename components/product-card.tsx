"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";
import { useWishlist } from "./wishlist-provider";
import {
  formatPrice,
  getProductPrice,
  getProductPlaceholder,
  type Product,
} from "@/lib/products";
import Icon from "./icon";
import AddToCartButton from "./add-to-cart-button";

export default function ProductCard({ product }: { product: Product }) {
  const pricing = getProductPrice(product);
  const router = useRouter();
  const { session, initialized } = useAuth();
  const wishlist = useWishlist();
  const saved = wishlist.productIds.has(product.id);
  const pending = wishlist.pendingIds.has(product.id);

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] bg-[#EEEAF2]">
        <Link
          href={`/products/${encodeURIComponent(product.id)}`}
          aria-label={`View ${product.name}`}
          className="relative block h-full overflow-hidden"
        >
          <Image
            src={getProductPlaceholder(product)}
            alt={`${product.name} — placeholder image`}
            fill
            sizes="(max-width: 640px) 75vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        </Link>
        <button
          type="button"
          aria-label={saved ? `${product.name} is in your wishlist` : pending ? `Saving ${product.name} to wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={saved}
          aria-busy={pending}
          disabled={!initialized || wishlist.loading || pending}
          onClick={() => {
            if (!session) { router.push("/login"); return; }
            if (!saved) void wishlist.add?.(product.id);
          }}
          className="absolute top-2 right-2 p-2 text-[#44354B] hover:opacity-60 disabled:cursor-wait disabled:opacity-50"
        >
          <Icon name="heart" fill={saved ? "currentColor" : "none"} className="h-5 w-5" />
        </button>
      </div>
      <div className="flex items-end justify-between gap-3 pt-3">
        <div className="min-w-0 flex-1">
          <Link
            href={`/products/${encodeURIComponent(product.id)}`}
            title={product.name}
            className="product-name block truncate text-base leading-snug text-[#44354B] hover:text-[#88758E]"
          >
            {product.name}
          </Link>
          <p className="mt-1 font-mono text-sm leading-5 text-[#6E6175]">
            {pricing
              ? `${pricing.hasPriceRange ? "From " : ""}${formatPrice(pricing.price)}`
              : "Unavailable"}
          </p>
        </div>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
