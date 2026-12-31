import { Suspense } from "react";
import ProductDetails, { ProductLoading } from "@/components/product-details";

export const metadata = { title: "Discover your next ritual | Cozy" };

async function ProductRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetails key={id} productId={id} />;
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <main id="main-content" className="bg-[#EEEAF2] pt-28 text-[#44354B] sm:pt-36">
    <Suspense fallback={<ProductLoading />}><ProductRoute params={params} /></Suspense>
  </main>;
}
