"use client";

import { useState } from "react";
import Icon from "./icon";

export default function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="bg-[#EEEAF2] text-[#44354B] [&_:focus-visible]:outline-[#44354B]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-12 md:grid-cols-2 md:gap-16 lg:px-12 lg:py-14">
        <div className="flex items-start gap-5">
          <Icon
            name="mail"
            className="mt-2 hidden h-10 w-10 shrink-0 text-[#88758E] sm:block"
          />
          <div>
            <p className="mb-3 text-xs tracking-[0.2em] text-[#6E6175]">
              LET’S GET A LITTLE CLOSER
            </p>
            <h2 className="font-serif text-3xl text-[#44354B]">
              A little cozy in your inbox.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#6E6175]">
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
          <div className="flex border-b border-[#CFC4D2]">
            <input
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Your email address"
              className="min-w-0 flex-1 bg-transparent px-1 py-4 text-sm placeholder:text-[#6E6175]"
            />
            <button
              type="submit"
              className="my-1 bg-[#D0CADF] px-5 py-3 text-xs tracking-widest text-[#44354B] hover:bg-[#FCFAFC]"
            >
              SUBSCRIBE
            </button>
          </div>
          <p role="status" className="mt-3 text-xs leading-5 text-[#6E6175]">
            {submitted
              ? "Thanks for your interest! Newsletter signup is coming soon."
              : "Just the good things. Unsubscribe whenever you like."}
          </p>
        </form>
      </div>
    </section>
  );
}
