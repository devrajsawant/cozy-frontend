import type { ProductListProps } from "@/lib/products";
import ProductCard from "./product-card";

export default function ProductGrid({
  products,
  loading,
  error,
}: ProductListProps) {
  return (
    <section
      id="collection"
      aria-busy={loading}
      className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-16 lg:py-20"
    >
      <div className="mb-9 flex items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs tracking-[0.2em] text-[#6E6175]">
            MAKE ROOM FOR YOUR RITUAL
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl">
            Little essentials. Lasting comfort.
          </h2>
        </div>
        <a
          href="/shop"
          className="hidden shrink-0 border-b border-[#CFC4D2] pb-1 text-xs sm:block"
        >
          Explore all products
        </a>
      </div>
      {loading ? (
        <p role="status" className="py-12 text-sm text-[#6E6175]">
          Loading products…
        </p>
      ) : error ? (
        <p role="alert" className="py-12 text-sm text-[#6E6175]">
          We couldn’t load products. Please refresh to try again.
        </p>
      ) : products.length === 0 ? (
        <p className="py-12 text-sm text-[#6E6175]">
          No products available yet.
        </p>
      ) : (
        <div className="grid grid-cols-[72%] justify-center gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-12">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      <div className="mt-12 text-center">
        <a
          href="/shop"
          className="inline-block border border-[#44354B] bg-[#44354B] text-[#FCFAFC] px-10 py-3.5 text-xs tracking-widest hover:bg-[#6E6175]"
        >
          SHOP ALL ESSENTIALS
        </a>
      </div>
    </section>
  );
}
