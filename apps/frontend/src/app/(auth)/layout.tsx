import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In — BooksExchange",
  description: "Log in or create your BooksExchange account to start swapping books.",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-paper relative">
      {/* Auth Header — Minimal brand bar */}
      <header className="h-[76px] flex items-center px-8 border-b border-paper-line bg-paper z-sticky">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-full border-[1.5px] border-ink flex items-center justify-center font-mono text-[11px] font-bold group-hover:border-oxblood group-hover:text-oxblood transition-colors">
            BE
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-ink group-hover:text-oxblood transition-colors">
            Books<span className="italic font-normal">Exchange</span>
          </span>
        </Link>
      </header>

      {/* Main content — centered vertically */}
      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[440px]">
          {children}
        </div>
      </main>

      {/* Subtle footer */}
      <footer className="py-6 text-center text-body-sm text-ink-muted">
        <p>© {new Date().getFullYear()} BooksExchange. All rights reserved.</p>
      </footer>
    </div>
  );
}
