"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchProductDetail, fetchRelatedProducts, productImages, type ProductDetail } from "@/lib/product-detail";
import { formatPrice, getProductPlaceholder, type Product } from "@/lib/products";
import { useAuth } from "./auth-provider";
import { useWishlist } from "./wishlist-provider";
import AddToCartButton from "./add-to-cart-button";
import ProductCard from "./product-card";
import Icon from "./icon";

export function ProductLoading() {
  return <div role="status" className="mx-auto grid max-w-6xl gap-10 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:px-16">
    <div className="aspect-[4/5] animate-pulse rounded-t-[40%] bg-[#DED9E9] motion-reduce:animate-none" />
    <div className="self-center py-12"><p className="text-sm">Finding your next little ritual…</p><div className="mt-8 h-16 w-3/4 bg-[#DED9E9]" /></div>
  </div>;
}

export default function ProductDetails({ productId }: { productId: string }) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetchProductDetail(productId, controller.signal).then(value => {
      if (!controller.signal.aborted) setProduct(value);
    }).catch(error => {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Unable to load product.");
    });
    return () => controller.abort();
  }, [productId, attempt]);
  if (error) return <div className="mx-auto max-w-xl px-6 py-24 text-center"><h1 className="font-serif text-4xl">A little pause.</h1><p role="alert" className="mt-5 text-sm">{error}</p><div className="mt-8 flex justify-center gap-8"><button onClick={() => { setError(""); setAttempt(value => value + 1); }} className="border-b border-current pb-1">Try again</button><Link href="/shop" className="border-b border-current pb-1">Explore the collection</Link></div></div>;
  if (!product) return <ProductLoading />;
  return <ProductContent product={product} />;
}

function ProductContent({ product }: { product: ProductDetail }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const { session, initialized } = useAuth();
  const wishlist = useWishlist();
  const router = useRouter();
  const images = productImages(product);
  const image = images[selectedImage];
  const source = image && !failedImages.includes(image.url) ? image.url : getProductPlaceholder(product);
  const variant = product.variants[0];
  const saved = wishlist.productIds.has(product.id);
  const categoryHref = `/shop?category=${encodeURIComponent(product.category.slug)}`;
  return <>
    <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-16">
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-3 text-xs text-[#6E6175]"><Link href="/shop">Collection</Link><span aria-hidden="true">/</span><Link href={categoryHref}>{product.category.name}</Link><span aria-hidden="true">/</span><span aria-current="page" className="max-w-60 truncate" title={product.name}>{product.name}</span></nav>
      <div className="grid items-start gap-10 pb-16 md:grid-cols-2 lg:gap-16 lg:pb-24">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[42%] bg-[#DED9E9]">
            <Image key={source} src={source} alt={image?.altText || product.name} fill unoptimized sizes="(max-width: 768px) 90vw, 45vw" className="object-contain p-5 sm:p-8" onError={() => { if (image && source === image.url) setFailedImages(value => [...value, image.url]); }} />
          </div>
          {images.length > 1 && <div className="mt-4 flex gap-3 overflow-x-auto pb-2" aria-label="Product images">{images.map((image, index) => <button key={`${image.url}-${index}`} onClick={() => setSelectedImage(index)} aria-label={`View image ${index + 1} of ${product.name}`} aria-pressed={selectedImage === index} className={`relative h-20 w-16 shrink-0 border ${selectedImage === index ? "border-[#44354B]" : "border-[#D0CADF]"}`}><Image src={failedImages.includes(image.url) ? getProductPlaceholder(product) : image.url} alt="" fill unoptimized sizes="64px" className="object-cover" /></button>)}</div>}
          {!images.length && <p className="mt-3 text-center text-xs text-[#6E6175]">Product image coming soon</p>}
        </div>
        <div className="md:pt-7 lg:pt-12">
          <Link href={categoryHref} className="text-xs uppercase tracking-[.22em] text-[#88758E]">{product.category.name}</Link>
          <h1 className="mt-4 font-serif text-4xl leading-[1.12] sm:text-5xl">{product.name}</h1>
          <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#6E6175]">{product.description}</p>
          <div className="mt-7 flex items-baseline gap-3 font-mono"><span className="text-2xl">{variant ? formatPrice(variant.price) : "Unavailable"}</span>{variant?.compareAtPrice && variant.compareAtPrice > variant.price ? <del className="text-sm text-[#88758E]">{formatPrice(variant.compareAtPrice)}</del> : null}</div>
          {variant && <p className="mt-2 text-xs text-[#6E6175]">{variant.title} · {variant.isActive && variant.quantity > 0 ? "In stock" : "Out of stock"}</p>}
          <div className="mt-8 flex items-stretch gap-3">
            <AddToCartButton product={product} expanded />
            <button type="button" aria-label={saved ? "Saved to wishlist" : "Add to wishlist"} aria-pressed={saved} disabled={!initialized || wishlist.loading || wishlist.pendingIds.has(product.id)} onClick={() => { if (!session) router.push("/login"); else if (!saved) void wishlist.add?.(product.id); }} className="flex w-14 shrink-0 items-center justify-center border border-[#CFC4D2] transition-colors hover:bg-[#DED9E9] disabled:opacity-40"><Icon name="heart" fill={saved ? "currentColor" : "none"} className="h-5 w-5" /></button>
          </div>
          {product.variants.length > 1 && <p className="mt-3 text-xs leading-5 text-[#6E6175]">Adds one {variant.title}. You can change the variant and quantity in your cart.</p>}
          <div className="mt-10 border-t border-[#D0CADF]">
            {[{ title: "Ingredients", content: product.ingredients }, { title: "How to use", content: product.howToUse }].filter(item => item.content).map(item => <details key={item.title} open className="border-b border-[#D0CADF] py-5"><summary className="cursor-pointer font-serif text-xl">{item.title}</summary><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#6E6175]">{item.content}</p></details>)}
          </div>
        </div>
      </div>
    </div>
    <RelatedProducts product={product} />
  </>;
}

function RelatedProducts({ product }: { product: Product }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetchRelatedProducts(product, controller.signal).then(items => { if (!controller.signal.aborted) setProducts(items); }).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [product, attempt]);
  return <section aria-labelledby="related-title" aria-busy={loading} className="mx-auto max-w-6xl border-t border-[#D0CADF] px-6 py-16 sm:px-10 lg:px-16 lg:py-20">
    <p className="mb-3 text-xs uppercase tracking-[.2em] text-[#88758E]">A little more to love</p><h2 id="related-title" className="font-serif text-3xl sm:text-4xl">You may also like</h2><p className="mt-3 mb-9 text-sm text-[#6E6175]">More from our {product.category.name.toLowerCase()} collection.</p>
    {loading ? <p role="status" className="py-10 text-sm">Finding a few favorites…</p> : error ? <div role="alert" className="py-10 text-sm">We couldn’t load recommendations. <button className="underline" onClick={() => { setError(false); setLoading(true); setAttempt(value => value + 1); }}>Try again</button></div> : products.length ? <div className="grid grid-cols-[72%] justify-center gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-12">{products.map(item => <ProductCard key={item.id} product={item} />)}</div> : <p className="py-8 text-sm text-[#6E6175]">More little comforts are on their way. <Link href="/shop" className="underline">Explore all products</Link></p>}
  </section>;
}
