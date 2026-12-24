"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { NotificationDropdown } from "./NotificationDropdown";
import { UserMenuDropdown } from "./UserMenuDropdown";
import { MobileNavDrawer } from "./MobileNavDrawer";
import {
  Menu,
  X,
  ArrowRight,
  Heart,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";

function HeaderActionSkeleton() {
  return (
    <div
      className="flex items-center gap-3.5"
      role="status"
      aria-label="Loading account navigation"
    >
      {/* Wishlist icon skeleton */}
      <div className="w-9 h-9 rounded-full border border-paper-line bg-paper-dark/30 animate-pulse" />
      {/* Messages icon skeleton */}
      <div className="w-9 h-9 rounded-full border border-paper-line bg-paper-dark/30 animate-pulse" />
      {/* Notification icon skeleton */}
      <div className="w-9 h-9 rounded-full border border-paper-line bg-paper-dark/30 animate-pulse" />
      {/* User menu pill skeleton */}
      <div className="h-9 w-28 sm:w-32 rounded-full border border-paper-line bg-paper-dark/30 animate-pulse flex items-center gap-2 px-2">
        <div className="w-7 h-7 rounded-full bg-paper-line/50 shrink-0" />
        <div className="hidden sm:block h-3 w-14 bg-paper-line/50 rounded-sm" />
      </div>
      <span className="sr-only">Loading navigation...</span>
    </div>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

  const navLinks = [
    { label: "Catalogue", href: "/books" },
    { label: "Exchange Stalls", href: "/stalls" },
    { label: "Forum", href: "/forum" },
  ];

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 bg-paper border-b border-paper-line">
      <div className="wrap flex items-center justify-between h-[76px]">
        {/* Brand Logo */}
        <Link href="/" aria-label="BooksExchange Home" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-full border-[1.5px] border-ink flex items-center justify-center font-mono text-[11px] font-bold group-hover:border-oxblood group-hover:text-oxblood transition-colors">
            BE
          </div>
          <span className="hidden sm:inline font-display font-bold text-xl tracking-tight text-ink group-hover:text-oxblood transition-colors">
            Books<span className="italic font-normal">Exchange</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const active = isActiveLink(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-sm transition-colors py-1.5 ${active
                  ? "font-semibold text-oxblood"
                  : "font-medium text-ink-soft hover:text-oxblood"
                  }`}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-oxblood rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action Controls */}
        <div className="hidden md:flex items-center gap-3.5 h-full">
          {isLoading ? (
            <HeaderActionSkeleton />
          ) : isAuthenticated && user ? (
            <>
              {/* Dedicated Wishlist Heart Icon */}
              <Link
                href="/wishlist"
                className={`w-9 h-9 rounded-full border border-paper-line bg-paper hover:bg-paper-dark/60 flex items-center justify-center transition-colors ${pathname.startsWith("/wishlist")
                  ? "text-oxblood border-oxblood"
                  : "text-ink-soft hover:text-oxblood"
                  }`}
                title="My Wishlist"
                aria-label="My Wishlist"
              >
                <Heart className="w-4 h-4" />
              </Link>

              {/* Dedicated Messages / Chat Icon */}
              <Link
                href="/chat"
                className={`w-9 h-9 rounded-full border border-paper-line bg-paper hover:bg-paper-dark/60 flex items-center justify-center transition-colors ${pathname.startsWith("/chat")
                  ? "text-oxblood border-oxblood"
                  : "text-ink-soft hover:text-oxblood"
                  }`}
                title="Messages"
                aria-label="Messages"
              >
                <MessageSquare className="w-4 h-4" />
              </Link>

              {/* Interactive Notification Bell Dropdown */}
              <NotificationDropdown />

              {/* User Profile & Menu Dropdown */}
              <UserMenuDropdown />
            </>
          ) : (
            <>
              {/* Signed Out Guest Controls */}
              <Link
                href="/login"
                className="text-sm font-semibold text-ink-soft hover:text-ink px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Button href="/login?redirect=/books/new" variant="primary" size="sm">
                <span>List a Book</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger & Controls Button */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated && (
            <>
              <Link
                href="/wishlist"
                className="w-8 h-8 rounded-full border border-paper-line bg-paper text-ink-soft hover:text-oxblood flex items-center justify-center transition-colors"
                title="My Wishlist"
                aria-label="My Wishlist"
              >
                <Heart className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/chat"
                className="w-8 h-8 rounded-full border border-paper-line bg-paper text-ink-soft hover:text-oxblood flex items-center justify-center transition-colors"
                title="Messages"
                aria-label="Messages"
              >
                <MessageSquare className="w-3.5 h-3.5" />
              </Link>
              <NotificationDropdown />
            </>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-ink hover:text-oxblood transition-colors rounded-sm focus:outline-none"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu as Fixed Overlay */}
      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
}
