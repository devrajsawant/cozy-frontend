"use client";

import BestSellers from "@/components/best-sellers";
import Categories from "@/components/categories";
import HeroSection from "@/components/hero-section";
import Newsletter from "@/components/newsletter";
import ProductGrid from "@/components/product-grid";

import useProducts from "@/hooks/use-products";

export default function Home() {
  const { products, loading, error } = useProducts();

  return (
    <main id="main-content" className="bg-[#EEEAF2]">
      <HeroSection />
      <Categories />
      <BestSellers products={products} loading={loading} error={error} />
      <Newsletter />
      <ProductGrid products={products} loading={loading} error={error} />
    </main>
  );
}
