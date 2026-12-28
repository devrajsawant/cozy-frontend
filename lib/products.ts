export type ProductVariant = {
  id: string;
  title: string;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  isActive: boolean;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  isFeatured: boolean;
  createdAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  variants: ProductVariant[];
  // The API sample contains empty arrays; keep placeholders until the image schema is supplied.
  images: unknown[];
};

export type ProductsResponse = {
  success: boolean;
  message: string;
  data: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type ProductListProps = {
  products: Product[];
  loading: boolean;
  error: boolean;
};

export function getProductPrice(product: Product) {
  const prices = product.variants
    .filter((variant) => variant.isActive)
    .map((variant) => variant.price);

  if (prices.length === 0) return null;

  const price = Math.min(...prices);
  return { price, hasPriceRange: prices.some((value) => value !== price) };
}

export function getFeaturedProducts(products: Product[]) {
  return [
    ...products.filter((product) => product.isFeatured),
    ...products.filter((product) => !product.isFeatured),
  ].slice(0, 8);
}

export function getProductPlaceholder(product: Product) {
  switch (product.category.slug) {
    case "perfumes":
      return "/images/serum-placeholder.svg";
    case "skin-care":
    case "scented-candles":
      return "/images/jar-placeholder.svg";
    default:
      return "/images/bottle-placeholder.svg";
  }
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(price);
}
