"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { ShieldAlert, Loader2 } from "lucide-react";
import Link from "next/link";

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== "admin")) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-paper p-8">
        <Loader2 className="w-8 h-8 animate-spin text-oxblood mb-4" />
        <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
          Verifying administrative credentials...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-paper p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-oxblood/10 text-oxblood flex items-center justify-center mx-auto mb-4 border border-oxblood/30">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="font-display font-bold text-2xl text-ink mb-2">Administrative Clearance Required</h2>
        <p className="font-body text-sm text-ink-soft max-w-md mb-6">
          This portal is reserved for BooksExchange platform moderators and administrators.
        </p>
        <Link
          href="/"
          className="inline-flex items-center px-5 py-2 rounded bg-ink text-paper font-mono text-xs uppercase tracking-wider font-bold hover:bg-oxblood transition-colors"
        >
          Return to Library
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
