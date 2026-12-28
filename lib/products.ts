export type Product = {
  slug: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  label?: string;
};

export const products: Product[] = [
  {
    slug: "gentle-cream-cleanser",
    name: "Gentle Cream Cleanser",
    description: "A fresh start for your skin.",
    price: 24,
    image: "/images/bottle-placeholder.svg",
    category: "Cleansers",
    label: "EVERYDAY FAVORITE",
  },
  {
    slug: "daily-glow-serum",
    name: "Daily Glow Serum",
    description: "A little drop of radiance.",
    price: 38,
    image: "/images/serum-placeholder.svg",
    category: "Serums",
  },
  {
    slug: "cloud-soft-moisturizer",
    name: "Cloud Soft Moisturizer",
    description: "Comfort in a cream.",
    price: 32,
    image: "/images/jar-placeholder.svg",
    category: "Moisturizers",
    label: "MUCH LOVED",
  },
  {
    slug: "everyday-sun-cream",
    name: "Everyday Sun Cream",
    description: "Your morning ritual, complete.",
    price: 28,
    image: "/images/tube-placeholder.svg",
    category: "Sun care",
  },
  {
    slug: "balancing-milk-toner",
    name: "Balancing Milk Toner",
    description: "A moment of balance.",
    price: 26,
    image: "/images/bottle-placeholder.svg",
    category: "Cleansers",
  },
  {
    slug: "overnight-reset-serum",
    name: "Overnight Reset Serum",
    description: "For your evening wind-down.",
    price: 42,
    image: "/images/serum-placeholder.svg",
    category: "Serums",
    label: "NEW TO COZY",
  },
  {
    slug: "slow-sunday-mask",
    name: "Slow Sunday Mask",
    description: "Make a little time for you.",
    price: 30,
    image: "/images/jar-placeholder.svg",
    category: "Masks",
  },
  {
    slug: "soft-touch-hand-cream",
    name: "Soft Touch Hand Cream",
    description: "Care to take everywhere.",
    price: 18,
    image: "/images/tube-placeholder.svg",
    category: "Body care",
  },
];

export function formatPrice(price: number) {
  return `$${price.toFixed(2)}`;
}
