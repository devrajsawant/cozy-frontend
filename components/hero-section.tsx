import Image from "next/image";
import Icon from "./icon";

export default function HeroSection() {
  return (
    <section className="bg-[#C9B8A7]">
      <div className="mx-auto grid max-w-7xl md:min-h-[550px] md:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:py-20">
          <p className="mb-6 text-xs tracking-[0.22em] text-[#514238]">
            A LITTLE CARE. A LOT OF COMFORT.
          </p>
          <h1 className="max-w-lg font-serif text-5xl leading-[1.06] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
            Good for your skin.
            <br />
            Good for your soul.
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-[#6B594C] sm:text-base">
            Thoughtful essentials for your everyday rituals. Slow down, settle
            in, and feel a little more you.
          </p>
          <a
            href="/shop"
            className="mt-8 w-fit bg-[#514238] px-9 py-4 text-xs tracking-widest text-white hover:bg-[#6B594C]"
          >
            FIND YOUR EVERYDAY
          </a>
          <div className="mt-10 flex items-center gap-3 text-xs text-[#514238]">
            <Icon name="leaf" className="h-5 w-5" />
            Simple rituals. Thoughtfully made.
          </div>
        </div>
        <div className="relative min-h-80 overflow-hidden bg-[#C9B8A7] md:min-h-full">
          <Image
            src="/images/hero-placeholder.svg"
            alt="Placeholder for the Cozy skincare collection"
            fill
            priority
            className="object-cover"
          />
          <span className="absolute bottom-6 left-6 border border-[#B5A18D] px-3 py-2 text-[10px] tracking-[0.18em] text-[#514238]">
            YOUR DAILY DOSE OF COZY
          </span>
        </div>
      </div>
    </section>
  );
}
