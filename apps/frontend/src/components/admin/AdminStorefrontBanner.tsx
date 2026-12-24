"use client";

import React from "react";
import Link from "next/link";
import { useAuthStore } from "@/lib/stores/authStore";
import { Shield, ArrowRight } from "lucide-react";

export function AdminStorefrontBanner() {
  const { user } = useAuthStore();

  if (user?.role !== "admin") return null;

  return (
    <div className="bg-ink text-paper py-1.5 px-4 text-xs font-mono flex items-center justify-between border-b border-paper/20 z-50">
      <div className="wrap flex items-center justify-between w-full">
        <span className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-oxblood" />
          <span className="text-[#B8C7B4]">
            Viewing Storefront as <strong className="text-paper">{user.username} (Admin)</strong>
          </span>
        </span>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-paper hover:text-brass font-bold transition-colors ml-4"
        >
          <span>Return to Admin Console</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
