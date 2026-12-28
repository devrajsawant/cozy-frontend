import { getProductPrice, type Product } from "./products";

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest arrivals" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
] as const;

export type ShopSort = (typeof sortOptions)[number]["value"];
export const productsPerPage = 9;

export function getShopProducts(
  products: Product[],
  category: string,
  sort: ShopSort,
) {
  const filtered = category
    ? products.filter((product) => product.category.slug === category)
    : [...products];

  return filtered.sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name, "en-IN");
    if (sort === "newest") {
      return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
    }
    if (sort === "price-asc" || sort === "price-desc") {
      const aPrice = getProductPrice(a)?.price;
      const bPrice = getProductPrice(b)?.price;
      if (aPrice === undefined) return bPrice === undefined ? 0 : 1;
      if (bPrice === undefined) return -1;
      return sort === "price-asc" ? aPrice - bPrice : bPrice - aPrice;
    }
    return Number(b.isFeatured) - Number(a.isFeatured);
  });
}

export function getShopPage(products: Product[], requestedPage: number) {
  const totalPages = Math.max(1, Math.ceil(products.length / productsPerPage));
  const page = Math.min(
    totalPages,
    Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : 1),
  );
  const offset = (page - 1) * productsPerPage;

  return {
    page,
    totalPages,
    products: products.slice(offset, offset + productsPerPage),
    start: products.length === 0 ? 0 : offset + 1,
    end: Math.min(offset + productsPerPage, products.length),
  };
}
