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
      className="mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-20"
    >
      <div className="mb-9 flex items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs tracking-[0.2em] text-[#514238]">
            MAKE ROOM FOR YOUR RITUAL
          </p>
          <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">
            Little essentials. Lasting comfort.
          </h2>
        </div>
        <a
          href="/shop"
          className="hidden shrink-0 border-b border-[#B5A18D] pb-1 text-xs sm:block"
        >
          Explore all products
        </a>
      </div>
      {loading ? (
        <p role="status" className="py-12 text-sm text-[#6B594C]">
          Loading products…
        </p>
      ) : error ? (
        <p role="alert" className="py-12 text-sm text-[#6B594C]">
          We couldn’t load products. Please refresh to try again.
        </p>
      ) : products.length === 0 ? (
        <p className="py-12 text-sm text-[#6B594C]">
          No products available yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      <div className="mt-12 text-center">
        <a
          href="/shop"
          className="inline-block border border-[#514238] bg-[#514238] text-[#F8F5EF] px-10 py-3.5 text-xs tracking-widest hover:bg-[#6B594C]"
        >
          SHOP ALL ESSENTIALS
        </a>
      </div>
    </section>
  );
}
