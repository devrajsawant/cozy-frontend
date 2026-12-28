import Icon from "./icon";

export default function Footer() {
  return (
    <footer className="border-t border-[#7D6A5B] bg-[#514238] text-[#F8F5EF] [&_:focus-visible]:outline-[#E9E0D5]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr] lg:px-12">
        <div>
          <a
            href="/"
            aria-label="Cozy home"
            className="font-serif text-5xl tracking-[-0.07em]"
          >
            cozy<span className="text-[#C9B8A7]">.</span>
          </a>
          <p className="mt-5 max-w-60 text-sm leading-6 text-[#E9E0D5]">
            A little care, every day.
            <br />
            Essentials for feeling good in your skin.
          </p>
          <p className="mt-5 text-xs tracking-wide text-[#C9B8A7]">
            Made for your everyday.
          </p>
        </div>
        <nav aria-label="Footer shop">
          <h2 className="mb-5 text-xs tracking-[0.16em]">EXPLORE</h2>
          <div className="flex flex-col gap-3 text-sm text-[#E9E0D5]">
            <a href="/shop" className="hover:text-white">
              All products
            </a>
            <a href="/#best-sellers" className="hover:text-white">
              Best sellers
            </a>
            <a href="/shop?sort=newest" className="hover:text-white">
              New arrivals
            </a>
            <a
              href="/shop?category=Sets%20%26%20kits"
              className="hover:text-white"
            >
              Sets & kits
            </a>
          </div>
        </nav>
        <div>
          <h2 className="mb-5 text-xs tracking-[0.16em]">OUR PHILOSOPHY</h2>
          <p className="max-w-48 text-sm leading-6 text-[#E9E0D5]">
            Less rush. More ritual.
            <br />
            Small moments of care that make the everyday feel a little softer.
          </p>
        </div>
        <div className="space-y-6 border-[#7D6A5B] lg:border-l lg:pl-8">
          <div className="flex gap-4">
            <Icon name="truck" className="shrink-0 text-[#C9B8A7]" />
            <div>
              <p className="text-xs tracking-wider">A LITTLE SOMETHING EXTRA</p>
              <p className="mt-1.5 text-xs text-[#E9E0D5]">
                Free shipping on orders ₹75+
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <Icon name="leaf" className="shrink-0 text-[#C9B8A7]" />
            <div>
              <p className="text-xs tracking-wider">THOUGHTFUL BY NATURE</p>
              <p className="mt-1.5 text-xs text-[#E9E0D5]">
                Care in the little details.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 border-t border-[#7D6A5B] px-6 py-5 text-xs text-[#D9CCBD] lg:px-12">
        <span>© 2026 Cozy. All rights reserved.</span>
        <span>A slower kind of self-care.</span>
      </div>
    </footer>
  );
}
