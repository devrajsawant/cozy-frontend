import type { Metadata } from "next";
import AuthProvider from "@/components/auth-provider";
import WishlistProvider from "@/components/wishlist-provider";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import AppToaster from "@/components/app-toaster";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cozy — A little care, every day",
  description:
    "Discover everyday skincare essentials and find your cozy ritual.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth motion-reduce:scroll-auto">
      <body className="bg-[#EEEAF2] font-sans text-[#6E6175] antialiased selection:bg-[#D0CADF] selection:text-[#44354B] [&_button]:cursor-pointer [&_a]:transition-colors [&_button]:transition-colors [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[#44354B]">
        <a
          href="#main-content"
          className="sr-only z-50 bg-[#EEEAF2] p-4 focus:not-sr-only focus:fixed"
        >
          Skip to content
        </a>
        <AuthProvider>
          <WishlistProvider>
            <Navbar />
            {children}
            <Footer />
          </WishlistProvider>
        </AuthProvider>
        <AppToaster />
      </body>
    </html>
  );
}
