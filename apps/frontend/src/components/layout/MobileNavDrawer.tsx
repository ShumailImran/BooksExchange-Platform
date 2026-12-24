"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { Button } from "@/components/ui/Button";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Store,
  Users,
  ChevronRight,
  LayoutDashboard,
  ArrowLeftRight,
  User as UserIcon,
  ArrowRight,
  LogOut,
  Coins,
} from "lucide-react";

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  const pathname = usePathname();
  const { isAuthenticated, user, logout, isLoading } = useAuthStore();

  // Lock background scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Auto-close on route change
  const prevPathnameRef = useRef(pathname);
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  const navLinks = [
    { label: "Catalogue", href: "/books", icon: BookOpen },
    { label: "Exchange Stalls", href: "/stalls", icon: Store },
    { label: "Forum", href: "/forum", icon: Users },
  ];

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Scrim (Click to dismiss) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="md:hidden fixed inset-0 top-[76px] bg-ink/40 backdrop-blur-sm z-40"
            aria-hidden="true"
          />

          {/* Slide-down Overlay Panel */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden fixed inset-x-0 top-[76px] max-h-[calc(100dvh-76px)] overflow-y-auto bg-paper border-b border-paper-line shadow-2xl z-50 px-5 py-6 flex flex-col gap-5"
          >
            {isLoading ? (
              <div
                className="flex flex-col gap-3 animate-pulse"
                role="status"
                aria-label="Loading user account menu"
              >
                <div className="p-3 bg-paper-dark/30 border border-paper-line rounded-md h-14" />
                <div className="h-8 bg-paper-dark/20 rounded w-2/3" />
                <div className="h-8 bg-paper-dark/20 rounded w-1/2" />
                <span className="sr-only">Loading user menu...</span>
              </div>
            ) : isAuthenticated && user ? (
              <>
                {/* User Identity Card */}
                <div className="bg-paper-card border border-paper-line rounded-lg p-3.5 shadow-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.avatarUrl ? (
                      <Image
                        src={user.avatarUrl}
                        alt={user.username}
                        width={36}
                        height={36}
                        className="w-9 h-9 rounded-full object-cover border border-paper-line shrink-0"
                        unoptimized={
                          user.avatarUrl.includes("ui-avatars.com") ||
                          user.avatarUrl.includes(".svg")
                        }
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-oxblood text-paper font-mono text-xs font-bold flex items-center justify-center shrink-0 shadow-sm">
                        {user.username ? user.username.slice(0, 2).toUpperCase() : "BX"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-ink truncate leading-tight">
                        {user.username}
                      </p>
                      <p className="font-body text-[11px] text-ink-muted truncate leading-tight mt-0.5">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/wallet"
                    onClick={onClose}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-brass/10 border border-brass/30 text-brass font-bold font-mono text-xs hover:bg-brass/20 transition-colors shadow-sm"
                    title="View wallet & points"
                  >
                    <Coins className="w-3.5 h-3.5 text-brass" />
                    <span>{user.pointsBalance ?? 50} pts</span>
                  </Link>
                </div>

                {/* Primary Navigation Cards */}
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted px-1 font-semibold">
                    Explore
                  </p>
                  <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden divide-y divide-paper-line/50 shadow-sm">
                    {navLinks.map((link) => {
                      const active = isActiveLink(link.href);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className={`flex items-center justify-between px-4 py-3 transition-colors ${
                            active
                              ? "bg-oxblood/10 text-oxblood font-semibold"
                              : "text-ink hover:bg-paper-dark/30 hover:text-oxblood"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`w-4 h-4 ${
                                active ? "text-oxblood" : "text-ink-soft"
                              }`}
                            />
                            <span className="text-sm font-medium">{link.label}</span>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 ${
                              active ? "text-oxblood" : "text-ink-muted"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Reader Hub Cards */}
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted px-1 font-semibold">
                    Reader Hub
                  </p>
                  <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden divide-y divide-paper-line/50 shadow-sm">
                    <Link
                      href="/dashboard"
                      onClick={onClose}
                      className="flex items-center justify-between px-4 py-3 text-ink hover:bg-paper-dark/30 hover:text-oxblood transition-colors text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <LayoutDashboard className="w-4 h-4 text-ink-soft" />
                        <span className="font-medium">My Dashboard</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-muted" />
                    </Link>

                    <Link
                      href="/exchanges"
                      onClick={onClose}
                      className="flex items-center justify-between px-4 py-3 text-ink hover:bg-paper-dark/30 hover:text-oxblood transition-colors text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <ArrowLeftRight className="w-4 h-4 text-ink-soft" />
                        <span className="font-medium">My Exchanges</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-muted" />
                    </Link>

                    <Link
                      href="/listings"
                      onClick={onClose}
                      className="flex items-center justify-between px-4 py-3 text-ink hover:bg-paper-dark/30 hover:text-oxblood transition-colors text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-4 h-4 text-ink-soft" />
                        <span className="font-medium">My Listings</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-muted" />
                    </Link>

                    <Link
                      href="/profile"
                      onClick={onClose}
                      className="flex items-center justify-between px-4 py-3 text-ink hover:bg-paper-dark/30 hover:text-oxblood transition-colors text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <UserIcon className="w-4 h-4 text-ink-soft" />
                        <span className="font-medium">My Profile</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-muted" />
                    </Link>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-1 flex flex-col gap-2.5">
                  <Button
                    href="/books/new"
                    variant="primary"
                    size="md"
                    className="w-full justify-center shadow-sm"
                    onClick={onClose}
                  >
                    <span>List a Book</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  <button
                    type="button"
                    onClick={async () => {
                      onClose();
                      await logout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 text-xs font-mono uppercase tracking-wider text-oxblood hover:bg-oxblood/10 rounded transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Guest Navigation */}
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted px-1 font-semibold">
                    Explore
                  </p>
                  <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden divide-y divide-paper-line/50 shadow-sm">
                    {navLinks.map((link) => {
                      const active = isActiveLink(link.href);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className={`flex items-center justify-between px-4 py-3 transition-colors ${
                            active
                              ? "bg-oxblood/10 text-oxblood font-semibold"
                              : "text-ink hover:bg-paper-dark/30 hover:text-oxblood"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`w-4 h-4 ${
                                active ? "text-oxblood" : "text-ink-soft"
                              }`}
                            />
                            <span className="text-sm font-medium">{link.label}</span>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 ${
                              active ? "text-oxblood" : "text-ink-muted"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2.5">
                  <Button
                    href="/login"
                    variant="ghost"
                    size="md"
                    className="w-full justify-center"
                    onClick={onClose}
                  >
                    Sign In
                  </Button>
                  <Button
                    href="/login?redirect=/books/new"
                    variant="primary"
                    size="md"
                    className="w-full justify-center shadow-sm"
                    onClick={onClose}
                  >
                    <span>Join & List a Book</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
