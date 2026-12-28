import type { Metadata } from "next";
import AuthProvider from "@/components/auth-provider";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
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
      <body className="bg-[#F8F5EF] font-sans text-[#514238] antialiased selection:bg-[#C9B8A7] selection:text-[#514238] [&_button]:cursor-pointer [&_a]:transition-colors [&_button]:transition-colors [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[#514238]">
        <a
          href="#main-content"
          className="sr-only z-50 bg-[#F8F5EF] p-4 focus:not-sr-only focus:fixed"
        >
          Skip to content
        </a>
        <AuthProvider>
          <Navbar />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
