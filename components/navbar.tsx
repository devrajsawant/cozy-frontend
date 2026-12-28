"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth-provider";
import { useState } from "react";
import Icon from "./icon";

export default function Navbar() {
  const { session, signOut } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-[#F8F5EF]">
      <div className="flex min-h-9 items-center justify-center gap-2 bg-[#514238] text-[#F8F5EF] px-4 py-2 text-center text-[11px] tracking-[0.13em] sm:text-xs">
        <Icon name="truck" className="h-4 w-4 shrink-0" />
        FREE SHIPPING ON ORDERS ₹75+
      </div>
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6 lg:px-12">
        <a
          href="/"
          aria-label="Cozy home"
          className="font-serif text-5xl tracking-[-0.07em]"
        >
          cozy<span className="text-[#514238]">.</span>
        </a>
        <div className="flex items-center gap-5 sm:gap-8">
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 text-sm md:flex"
          >
            <a
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={
                pathname === "/"
                  ? "underline decoration-[#514238] underline-offset-8"
                  : "hover:underline"
              }
            >
              Home
            </a>
            <a
              href="/shop"
              aria-current={pathname === "/shop" ? "page" : undefined}
              className={
                pathname === "/shop"
                  ? "underline decoration-[#514238] underline-offset-8"
                  : "hover:underline"
              }
            >
              Shop
            </a>
            <a href="/#best-sellers" className="hover:text-[#514238]">
              Best sellers
            </a>
          </nav>
          <div className="flex items-center gap-2 border-l border-[#B5A18D] pl-3 sm:gap-4 sm:pl-7">
            <button
              type="button"
              aria-label="Wishlist"
              className="p-2 hover:bg-[#D9CCBD] active:bg-[#BDAA96]"
            >
              <Icon name="heart" className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Shopping bag"
              className="p-2 hover:bg-[#D9CCBD] active:bg-[#BDAA96]"
            >
              <Icon name="bag" className="h-5 w-5" />
            </button>
            {session ? (
              <button
                type="button"
                onClick={signOut}
                className="hidden border border-[#514238] bg-[#514238] px-6 py-2.5 text-xs text-[#F8F5EF] hover:bg-[#6B594C] sm:block"
              >
                Log out
              </button>
            ) : (
              <Link
                href="/login"
                className="hidden border border-[#514238] bg-[#514238] px-6 py-2.5 text-xs text-[#F8F5EF] hover:bg-[#6B594C] sm:block"
              >
                Log in
              </Link>
            )}
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 md:hidden"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </div>
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="flex flex-col gap-5 border-t border-[#B5A18D] px-6 py-6 text-sm md:hidden"
        >
          <a href="/" onClick={() => setMenuOpen(false)}>
            Home
          </a>
          <a href="/shop" onClick={() => setMenuOpen(false)}>
            Shop
          </a>
          <a href="/#best-sellers" onClick={() => setMenuOpen(false)}>
            Best sellers
          </a>
          {session ? (
            <button
              type="button"
              onClick={() => {
                signOut();
                setMenuOpen(false);
              }}
              className="text-left sm:hidden"
            >
              Log out
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="sm:hidden"
            >
              Log in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
