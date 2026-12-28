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
      <div className="relative aspect-[3/4] bg-[#E9E0D5]">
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
        {product.isFeatured && (
          <span className="pointer-events-none absolute top-4 left-3 max-w-[70%] bg-[#514238] px-2 py-1.5 text-[9px] tracking-widest text-[#F8F5EF]">
            FEATURED
          </span>
        )}
        <button
          type="button"
          aria-label={`Add ${product.name} to wishlist`}
          className="absolute top-2 right-2 p-2 text-[#514238] hover:bg-[#F8F5EF] hover:text-[#514238] active:bg-[#BDAA96]"
        >
          <Icon name="heart" className="h-5 w-5" />
        </button>
      </div>
      <div className="pt-4">
        <a
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-10 text-sm font-medium hover:text-[#514238]"
        >
          {product.name}
        </a>
        <p className="mt-1.5 line-clamp-2 min-h-10 text-xs leading-5 text-[#6B594C]">
          {product.description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm">
            {pricing
              ? `${pricing.hasPriceRange ? "From " : ""}${formatPrice(pricing.price)}`
              : "Unavailable"}
          </span>
          <button
            type="button"
            aria-label={`Add ${product.name} to bag`}
            className="flex h-10 w-10 items-center justify-center border border-[#514238] bg-[#514238] text-[#F8F5EF] hover:bg-[#6B594C] active:bg-[#6B594C]"
          >
            <Icon name="plus" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
