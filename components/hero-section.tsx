"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import Icon, { type IconName } from "./icon";

const benefits: { icon: IconName; title: string; detail: string }[] = [
  { icon: "leaf", title: "Thoughtfully chosen", detail: "Care in every little detail" },
  { icon: "sun", title: "Your everyday ritual", detail: "Small moments, just for you" },
  { icon: "gift", title: "A little joy, delivered", detail: "Discover your next favorite" },
];

export default function HeroSection() {
  const waves = useRef<HTMLDivElement>(null);
  function move(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    waves.current?.style.setProperty("--wave-x", `${((event.clientX - rect.left) / rect.width - 0.5) * 65}px`);
    waves.current?.style.setProperty("--wave-y", `${((event.clientY - rect.top) / rect.height - 0.5) * 45}px`);
  }
  function reset() {
    waves.current?.style.setProperty("--wave-x", "0px");
    waves.current?.style.setProperty("--wave-y", "0px");
  }

  return (
    <>
      <section aria-labelledby="hero-heading" className="ritual-hero" onPointerMove={move} onPointerLeave={reset}>
        <div ref={waves} className="hero-waves" aria-hidden="true">
          <svg viewBox="0 0 1600 1000" preserveAspectRatio="none" className="wave-layer wave-back"><path d="M-100 400C250 100 400 780 800 450S1300 100 1700 370V1100H-100Z" fill="#ded9e9" /></svg>
          <svg viewBox="0 0 1600 1000" preserveAspectRatio="none" className="wave-layer wave-front"><path d="M-100 680C350 260 450 950 950 610S1400 450 1700 650V1100H-100Z" fill="#d0cadf" fillOpacity=".6" /></svg>
        </div>
        <div className="hero-composition">
          <div className="hero-copy-left">
            <p className="hero-eyebrow">A LITTLE CARE. EVERY DAY.</p>
            <h1 id="hero-heading">Feel good.<br />Feel cozy.</h1>
            <a href="/shop" className="hero-shop-link">Explore the collection</a>
          </div>
          <div className="hero-product">
            <Image src="/images/hero-product.svg" alt="Illustration of a Cozy everyday care serum bottle" fill priority sizes="(max-width: 767px) 65vw, 34vw" className="object-contain" />
          </div>
          <div className="hero-copy-right">
            <p className="font-serif text-3xl leading-tight sm:text-4xl">Your pause.<br />Your little ritual.</p>
            <p className="mt-5 max-w-60 text-sm leading-7 text-[#6E6175]">Thoughtful essentials to slow down, settle in, and feel a little more you.</p>
          </div>
        </div>
      </section>
      <div className="benefits-wrap">
        <div className="benefits-bar">
          {benefits.map(({ icon, title, detail }) => <div key={title} className="benefit-item"><Icon name={icon} className="h-8 w-8 shrink-0" /><div><p className="text-sm">{title}</p><p className="mt-1 text-xs text-[#796E7D]">{detail}</p></div></div>)}
        </div>
      </div>
    </>
  );
}
