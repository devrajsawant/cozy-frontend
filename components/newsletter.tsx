"use client";

import { useState } from "react";
import Icon from "./icon";

export default function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="bg-[#514238] text-[#F8F5EF] [&_:focus-visible]:outline-[#E9E0D5]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-12 md:grid-cols-2 md:gap-16 lg:px-12 lg:py-14">
        <div className="flex items-start gap-5">
          <Icon
            name="mail"
            className="mt-2 hidden h-10 w-10 shrink-0 text-[#C9B8A7] sm:block"
          />
          <div>
            <p className="mb-3 text-xs tracking-[0.2em] text-[#E9E0D5]">
              LET’S GET A LITTLE CLOSER
            </p>
            <h2 className="font-serif text-3xl tracking-tight">
              A little cozy in your inbox.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#E9E0D5]">
              New favorites, simple rituals, and little things to look forward
              to.
            </p>
          </div>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <div className="flex border-b border-[#B5A18D]">
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Your email address"
              className="min-w-0 flex-1 bg-transparent px-1 py-4 text-sm placeholder:text-[#E9E0D5]"
            />
            <button
              type="submit"
              className="my-1 bg-[#C9B8A7] px-5 py-3 text-xs tracking-widest text-[#514238] hover:bg-[#F8F5EF]"
            >
              SUBSCRIBE
            </button>
          </div>
          <p role="status" className="mt-3 text-xs leading-5 text-[#E9E0D5]">
            {submitted
              ? "Thanks for your interest! Newsletter signup is coming soon."
              : "Just the good things. Unsubscribe whenever you like."}
          </p>
        </form>
      </div>
    </section>
  );
}
