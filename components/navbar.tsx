"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "./auth-provider";
import Icon from "./icon";
import AccountMenu from "./account-menu";
import WishlistDrawer from "./wishlist-drawer";

export default function Navbar() {
  const { session, initialized } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const links = [{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { href: "/#best-sellers", label: "Best sellers" }];

  return (
    <header className={`cozy-nav ${home ? "cozy-nav-home" : "cozy-nav-inner"} ${!home || scrolled || menuOpen ? "cozy-nav-solid" : ""}`}>
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-14">
        <Link href="/" aria-label="Cozy home" onClick={() => setMenuOpen(false)} className="cozy-wordmark">cozy.</Link>
        <nav aria-label="Main navigation" className="nav-type hidden items-center gap-10 md:flex">
          {links.map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className="hover:opacity-60">{link.label}</Link>)}
        </nav>
        <div className="flex min-w-0 items-center gap-1 sm:gap-6">
          {initialized && (session
            ? <AccountMenu key={`${pathname}:${session.user.id}`} onNavigate={() => setMenuOpen(false)} />
            : <Link href="/login" onClick={() => setMenuOpen(false)} className="nav-type hidden py-3 sm:block">Log in</Link>)}
          <button type="button" aria-label="Wishlist" aria-haspopup="dialog" aria-expanded={wishlistOpen} aria-controls="wishlist-drawer" onClick={() => { setMenuOpen(false); setWishlistOpen(true); }} className="p-2"><Icon name="heart" className="h-5 w-5" /></button>
          <Link href="/cart" aria-label="Shopping bag" onClick={() => setMenuOpen(false)} className="p-2"><Icon name="bag" className="h-5 w-5" /></Link>
          <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} className="p-2 md:hidden"><Icon name={menuOpen ? "close" : "menu"} /></button>
        </div>
      </div>
      {menuOpen && <nav id="mobile-menu" aria-label="Mobile navigation" className="nav-type flex flex-col gap-6 border-t border-black/10 bg-white px-6 py-7 md:hidden">
        {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</Link>)}
        {initialized && !session && <Link href="/login" onClick={() => setMenuOpen(false)} className="sm:hidden">Log in</Link>}
      </nav>}
      <WishlistDrawer key={`${pathname}:${session?.user.id ?? "guest"}`} open={wishlistOpen} onClose={() => setWishlistOpen(false)} />
    </header>
  );
}
