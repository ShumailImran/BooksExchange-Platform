"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  User as UserIcon,
  LayoutDashboard,
  ArrowLeftRight,
  LogOut,
  ChevronDown,
  Coins,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function UserMenuDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  if (!user) return null;

  const initials = user.username
    ? user.username.slice(0, 2).toUpperCase()
    : "BX";

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
  };

  return (
    <div className="relative h-full flex items-center" ref={menuRef}>
      {/* User Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-full border border-paper-line bg-paper hover:bg-paper-dark/60 text-ink transition-colors focus:outline-none"
        aria-label="User account menu"
      >
        {/* Avatar / Initials */}
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt={user.username}
            width={28}
            height={28}
            className="w-7 h-7 rounded-full object-cover border border-paper-line"
            unoptimized={user.avatarUrl.includes("ui-avatars.com") || user.avatarUrl.includes(".svg")}
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-oxblood text-paper font-mono text-[11px] font-bold flex items-center justify-center">
            {initials}
          </div>
        )}

        {/* Username & Caret */}
        <span className="hidden sm:inline-block font-body text-xs font-semibold text-ink max-w-[100px] truncate">
          {user.username}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* User Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="origin-top absolute right-0 top-full -mt-[1px] w-64 bg-paper-card border border-paper-line rounded-lg shadow-tactile z-50 overflow-hidden"
          >
            {/* User Identity Header */}
            <div className="p-3.5 border-b border-paper-line bg-paper">
              <div className="flex items-center justify-between gap-2">
                {/* Left: Avatar + Name / Email */}
                <div className="flex items-center gap-2.5 min-w-0">
                  {user.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      alt={user.username}
                      width={32}
                      height={32}
                      className="w-8 h-8 rounded-full object-cover border border-paper-line shrink-0"
                      unoptimized={user.avatarUrl.includes("ui-avatars.com") || user.avatarUrl.includes(".svg")}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-oxblood text-paper font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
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

                {/* Right: Points Badge (Opposite Side) */}
                <Link
                  href="/wallet"
                  onClick={() => setIsOpen(false)}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-brass/10 border border-brass/30 text-brass font-bold font-mono text-[11px] hover:bg-brass/20 transition-colors"
                  title="View wallet & points"
                >
                  <Coins className="w-3 h-3 text-brass" />
                  <span>{user.pointsBalance ?? 50} pts</span>
                </Link>
              </div>
            </div>

            {/* Menu Links */}
            <div className="py-2 text-sm font-body">
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-ink-soft hover:text-oxblood hover:bg-paper-dark/30 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>My Dashboard</span>
              </Link>

              <Link
                href="/exchanges"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-ink-soft hover:text-oxblood hover:bg-paper-dark/30 transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>My Exchanges</span>
              </Link>

              <Link
                href="/listings"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-ink-soft hover:text-oxblood hover:bg-paper-dark/30 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>My Listings</span>
              </Link>

              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-ink-soft hover:text-oxblood hover:bg-paper-dark/30 transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                <span>My Profile</span>
              </Link>

              {user.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-oxblood font-semibold hover:bg-oxblood/10 transition-colors border-t border-paper-line mt-1"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Console</span>
                </Link>
              )}
            </div>

            {/* Sign Out Action */}
            <div className="p-2 border-t border-paper-line bg-paper">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-mono uppercase tracking-wider text-oxblood hover:bg-oxblood/10 rounded transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
