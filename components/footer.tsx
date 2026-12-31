import Icon from "./icon";

export default function Footer() {
  return (
    <footer className="border-t border-[#CFC4D2] bg-[#EEEAF2] text-[#44354B] [&_:focus-visible]:outline-[#44354B]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr] lg:px-12">
        <div>
          <a
            href="/"
            aria-label="Cozy home"
            className="font-serif text-5xl tracking-wide"
          >
            cozy<span className="text-[#88758E]">.</span>
          </a>
          <p className="mt-5 max-w-60 text-sm leading-6 text-[#6E6175]">
            A little care, every day.
            <br />
            Essentials for feeling good in your skin.
          </p>
          <p className="mt-5 text-xs tracking-wide text-[#88758E]">
            Made for your everyday.
          </p>
        </div>
        <nav aria-label="Footer shop">
          <h2 className="mb-5 text-xs tracking-[0.16em] text-[#44354B]">EXPLORE</h2>
          <div className="flex flex-col gap-3 text-sm text-[#6E6175]">
            <a href="/shop" className="hover:text-[#88758E]">
              All products
            </a>
            <a href="/#best-sellers" className="hover:text-[#88758E]">
              Best sellers
            </a>
            <a href="/shop?sort=newest" className="hover:text-[#88758E]">
              New arrivals
            </a>
            <a
              href="/shop?category=Sets%20%26%20kits"
              className="hover:text-[#88758E]"
            >
              Sets & kits
            </a>
          </div>
        </nav>
        <div>
          <h2 className="mb-5 text-xs tracking-[0.16em] text-[#44354B]">OUR PHILOSOPHY</h2>
          <p className="max-w-48 text-sm leading-6 text-[#6E6175]">
            Less rush. More ritual.
            <br />
            Small moments of care that make the everyday feel a little softer.
          </p>
        </div>
        <div className="space-y-6 border-[#CFC4D2] lg:border-l lg:pl-8">
          <div className="flex gap-4">
            <Icon name="truck" className="shrink-0 text-[#88758E]" />
            <div>
              <p className="text-xs tracking-wider">A LITTLE SOMETHING EXTRA</p>
              <p className="mt-1.5 text-xs text-[#6E6175]">
                Free shipping on orders ₹75+
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <Icon name="leaf" className="shrink-0 text-[#88758E]" />
            <div>
              <p className="text-xs tracking-wider">THOUGHTFUL BY NATURE</p>
              <p className="mt-1.5 text-xs text-[#6E6175]">
                Care in the little details.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 border-t border-[#CFC4D2] px-6 py-5 text-xs text-[#6E6175] lg:px-12">
        <span>© 2026 Cozy. All rights reserved.</span>
        <span>A slower kind of self-care.</span>
      </div>
    </footer>
  );
}
