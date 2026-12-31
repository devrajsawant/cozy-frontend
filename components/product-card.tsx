import Image from "next/image";
import {
  formatPrice,
  getProductPrice,
  getProductPlaceholder,
  type Product,
} from "@/lib/products";
import Icon from "./icon";

export default function ProductCard({ product }: { product: Product }) {
  const pricing = getProductPrice(product);

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] bg-[#EEEAF2]">
        <a
          href={`/products/${product.slug}`}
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
        </a>
        <button
          type="button"
          aria-label={`Add ${product.name} to wishlist`}
          className="absolute top-2 right-2 p-2 text-[#44354B] hover:opacity-60"
        >
          <Icon name="heart" className="h-5 w-5" />
        </button>
      </div>
      <div className="flex items-end justify-between gap-3 pt-3">
        <div className="min-w-0 flex-1">
          <a
            href={`/products/${product.slug}`}
            title={product.name}
            className="product-name block truncate text-base leading-snug text-[#44354B] hover:text-[#88758E]"
          >
            {product.name}
          </a>
          <p className="mt-1 font-mono text-sm leading-5 text-[#6E6175]">
            {pricing
              ? `${pricing.hasPriceRange ? "From " : ""}${formatPrice(pricing.price)}`
              : "Unavailable"}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Add ${product.name} to bag`}
          className="flex h-11 w-11 shrink-0 items-center justify-center text-[#44354B] hover:opacity-60"
        >
          <Icon name="plus" className="h-6 w-6" />
        </button>
      </div>
    </article>
  );
}
