"use client";

import { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useCategories from "@/hooks/use-categories";
import useProducts from "@/hooks/use-products";
import {
  getShopPage,
  getShopProducts,
  sortOptions,
  type ShopSort,
} from "@/lib/shop";
import Icon from "../icon";
import ProductCard from "../product-card";
import CategorySidebar from "./category-sidebar";
import Pagination from "./pagination";

export default function ShopCatalog() {
  const { products, loading, error } = useProducts();
  const categoryState = useCategories();
  const router = useRouter();
  const searchParams = useSearchParams();
  const results = useRef<HTMLDivElement>(null);
  const category = searchParams.get("category") ?? "";
  const requestedSort = searchParams.get("sort") ?? "featured";
  const sort: ShopSort =
    sortOptions.find((option) => option.value === requestedSort)?.value ??
    "featured";
  const filteredProducts = getShopProducts(products, category, sort);
  const pagination = getShopPage(
    filteredProducts,
    Number(searchParams.get("page") ?? 1),
  );
  const categoryName =
    categoryState.categories.find((item) => item.slug === category)?.name ??
    products.find((product) => product.category.slug === category)?.category
      .name;

  function updateQuery(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    const query = params.toString();
    router.push(query ? `/shop?${query}` : "/shop", { scroll: false });
  }

  function changePage(page: number) {
    updateQuery("page", String(page));
    results.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 lg:px-12 lg:py-14">
      <CategorySidebar
        categories={categoryState.categories}
        products={products}
        selected={category}
        loading={categoryState.loading}
        error={categoryState.error}
        productsReady={!loading && !error}
        onSelect={(slug) => updateQuery("category", slug)}
      />
      <section
        aria-label="Shop products"
        aria-busy={loading}
        className="min-w-0"
      >
        <div
          ref={results}
          className="mb-8 flex scroll-mt-6 flex-col justify-between gap-5 border-b border-[#C9B8A7] pb-6 sm:flex-row sm:items-center"
        >
          <div>
            <h2 className="font-serif text-2xl">
              {category
                ? (categoryName ?? "Selected category")
                : "All essentials"}
            </h2>
            {!loading && !error && (
              <p role="status" className="mt-2 text-xs text-[#6B594C]">
                {filteredProducts.length
                  ? `Showing ${pagination.start}–${pagination.end} of ${filteredProducts.length} products`
                  : "0 products"}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <label
              htmlFor="shop-sort"
              className="shrink-0 text-xs text-[#6B594C]"
            >
              Sort by
            </label>
            <div className="relative flex-1 sm:flex-none">
              <select
                id="shop-sort"
                value={sort}
                onChange={(event) => updateQuery("sort", event.target.value)}
                className="w-full appearance-none border border-[#C9B8A7] bg-[#F8F5EF] py-3 pr-10 pl-4 text-sm sm:w-48"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <Icon
                name="chevron"
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 rotate-90"
              />
            </div>
          </div>
        </div>
        {loading ? (
          <div role="status">
            <p className="mb-5 text-sm text-[#6B594C]">
              Finding your everyday favorites…
            </p>
            <div
              aria-hidden="true"
              className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:gap-6"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="aspect-[3/4] animate-pulse bg-[#E9E0D5] motion-reduce:animate-none"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <div role="alert" className="bg-[#E9E0D5] px-6 py-14 text-center">
            <h3 className="font-serif text-2xl">A little pause.</h3>
            <p className="mt-3 text-sm leading-6 text-[#6B594C]">
              We couldn’t load the collection. Please try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 border border-[#514238] px-6 py-3 text-xs hover:bg-[#C9B8A7]"
            >
              TRY AGAIN
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-[#E9E0D5] px-6 py-14 text-center">
            <h3 className="font-serif text-2xl">Nothing here just yet.</h3>
            <p className="mt-3 text-sm leading-6 text-[#6B594C]">
              {category
                ? "Try another category or explore all our essentials."
                : "New favorites are on their way. Check back soon."}
            </p>
            {category && (
              <button
                type="button"
                onClick={() => updateQuery("category", "")}
                className="mt-6 border border-[#514238] px-6 py-3 text-xs hover:bg-[#C9B8A7]"
              >
                VIEW ALL ESSENTIALS
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
              {pagination.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onChange={changePage}
            />
          </>
        )}
      </section>
    </div>
  );
}
