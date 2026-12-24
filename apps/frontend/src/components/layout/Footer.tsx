import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-paper-dark border-t border-paper-line">
      {/* Main Footer Links */}
      <div className="wrap py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 lg:gap-14">
          {/* Brand Info */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full border-[1.5px] border-ink flex items-center justify-center font-mono text-[10px] font-bold">
                BE
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-ink">
                Books<span className="italic font-normal">Exchange</span>
              </span>
            </div>
            <p className="text-sm text-ink-soft max-w-sm leading-relaxed">
              An archival, point-based community for physical book lovers. Track the
              lineage of every volume through living book passports and swap freely.
            </p>
          </div>

          {/* Navigation Columns */}
          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink mb-4">
              Explore
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/books" className="hover:text-oxblood transition-colors">
                  Browse Catalogue
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-oxblood transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/stalls" className="hover:text-oxblood transition-colors">
                  Community Stalls
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-oxblood transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink mb-4">
              Community
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/forum" className="hover:text-oxblood transition-colors">
                  Readers Forum
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-oxblood transition-colors">
                  Wishlist Board
                </Link>
              </li>
              <li>
                <Link href="/exchange-points/new" className="hover:text-oxblood transition-colors">
                  Host an Exchange Stall
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink mb-4">
              Account
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/login" className="hover:text-oxblood transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-oxblood transition-colors">
                  Register
                </Link>
              </li>
              <li>
                <Link href="/books/new" className="hover:text-oxblood transition-colors">
                  List a Book
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-paper-line flex flex-col sm:flex-row items-center justify-between text-xs text-ink-muted font-mono gap-4">
          <p suppressHydrationWarning>© {new Date().getFullYear()} BooksExchange Archive. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Built by</span>
            <a
              href="https://shumaildev.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink font-bold hover:text-oxblood transition-colors"
            >
              Shumail Imran ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
