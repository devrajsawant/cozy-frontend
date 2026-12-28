import Icon, { type IconName } from "./icon";

const categories: { name: string; icon: IconName }[] = [
  { name: "Cleansers", icon: "bottle" },
  { name: "Serums", icon: "serum" },
  { name: "Moisturizers", icon: "jar" },
  { name: "Sun care", icon: "sun" },
  { name: "Masks", icon: "mask" },
  { name: "Body care", icon: "leaf" },
  { name: "Sets & kits", icon: "gift" },
];

export default function Categories() {
  return (
    <section
      aria-label="Shop by category"
      className="mx-auto max-w-7xl px-6 lg:px-12"
    >
      <div className="flex gap-6 overflow-x-auto border-b border-[#B5A18D] py-9 sm:justify-between">
        {categories.map((category) => (
          <a
            key={category.name}
            href={`/shop?category=${encodeURIComponent(category.name)}`}
            className="group flex min-w-24 flex-col items-center gap-3 text-[#514238]"
          >
            <Icon
              name={category.icon}
              className="h-8 w-8 transition-transform group-hover:-translate-y-1 motion-reduce:transform-none"
            />
            <span className="whitespace-nowrap text-xs tracking-wider uppercase">
              {category.name}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
