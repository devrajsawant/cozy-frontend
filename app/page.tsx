import BestSellers from "@/components/best-sellers";
import Categories from "@/components/categories";
import HeroSection from "@/components/hero-section";
import Newsletter from "@/components/newsletter";
import ProductGrid from "@/components/product-grid";

export default function Home() {
  return (
    <main id="main-content">
      <HeroSection />
      <Categories />
      <BestSellers />
      <Newsletter />
      <ProductGrid />
    </main>
  );
}
