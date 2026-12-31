"use client";

import { useState } from "react";
import type { Category } from "@/lib/categories";
import type { Product } from "@/lib/products";
import Icon from "../icon";

type Props = {
  categories: Category[];
  products: Product[];
  selected: string;
  loading: boolean;
  error: boolean;
  productsReady: boolean;
  onSelect: (slug: string) => void;
};

export default function CategorySidebar({
  categories,
  products,
  selected,
  loading,
  error,
  productsReady,
  onSelect,
}: Props) {
  const [open, setOpen] = useState(false);

  const options = [
    { id: "all", name: "All essentials", slug: "" },
    ...categories,
  ];

  return (
    <aside
      aria-label="Filter products"
      className="self-start border border-[#D0CADF] bg-[#EEEAF2]/50 lg:sticky lg:top-6 lg:border-0 lg:bg-transparent"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="shop-categories"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-sm lg:hidden"
      >
        Categories
        <Icon
          name="chevron"
          className={`h-4 w-4 ${open ? "-rotate-90" : "rotate-90"}`}
        />
      </button>
      <div
        id="shop-categories"
        className={`${open ? "block" : "hidden"} px-5 pb-5 lg:block lg:p-0`}
      >
        <h2 className="mb-6 hidden text-xs tracking-[0.16em] lg:block">
          SHOP BY CATEGORY
        </h2>
        <div className="space-y-1" role="group" aria-label="Categories">
          {options.map((category) => {
            const active = selected === category.slug;
            const count = category.slug
              ? products.filter(
                  (product) => product.category.slug === category.slug,
                ).length
              : products.length;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelect(category.slug);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 px-3 py-3.5 text-left text-sm ${active ? "bg-[#44354B] text-[#FCFAFC]" : "text-[#6E6175] hover:bg-[#EEEAF2]"}`}
              >
                <span>{category.name}</span>
                {productsReady && <span className="text-xs">{count}</span>}
              </button>
            );
          })}
        </div>
        {loading && (
          <p role="status" className="mt-4 text-xs leading-6 text-[#6E6175]">
            Loading categories…
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 text-xs leading-6 text-[#6E6175]">
            Categories couldn’t load. You can still browse all products.
          </p>
        )}
        {selected && (
          <button
            type="button"
            onClick={() => onSelect("")}
            className="mt-5 text-xs underline underline-offset-4"
          >
            Clear category
          </button>
        )}
        <div className="mt-10 hidden border-t border-[#D0CADF] pt-7 lg:block">
          <Icon name="leaf" className="mb-4 h-7 w-7 text-[#88758E]" />
          <p className="font-serif text-2xl">
            Less rush.
            <br />
            More ritual.
          </p>
          <p className="mt-3 text-xs leading-6 text-[#6E6175]">
            A little care makes all the difference.
          </p>
        </div>
      </div>
    </aside>
  );
}
