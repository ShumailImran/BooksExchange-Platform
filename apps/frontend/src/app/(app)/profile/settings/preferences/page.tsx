"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { PreferencesSettingsCard } from "@/components/profile/PreferencesSettingsCard";
import { useProfile } from "@/hooks";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";

export default function PreferencesSettingsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/profile/settings/preferences");
    }
  }, [authLoading, isAuthenticated, router]);

  const {
    data: profile,
    isLoading: profileLoading,
    error: queryError,
  } = useProfile({
    enabled: isAuthenticated && !authLoading,
  });

  const isLoading = authLoading || profileLoading;
  const error = queryError instanceof Error ? queryError.message : null;

  return (
    <div className="wrap section-standard max-w-4xl space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-paper-line pb-6">
        <div>
          <span className="eyebrow mb-2">Account Management</span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink">Notification Preferences</h1>
          <p className="mt-2 font-body text-ink-soft">
            Control how and when you receive real-time alerts about trades, messages, and stalls.
          </p>
        </div>
        <Link
          href="/profile/settings"
          className="inline-flex items-center gap-2 self-start sm:self-auto text-sm font-mono uppercase tracking-wider text-ink-muted hover:text-ink transition-colors pb-1 border-b border-dashed border-paper-line hover:border-ink shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Settings
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20 bg-paper-card border border-paper-line rounded-lg shadow-card">
          <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
        </div>
      ) : error ? (
        <div className="p-4 bg-status-pickup text-oxblood-base rounded-lg border border-oxblood-base font-body text-sm">
          <p>{error}</p>
        </div>
      ) : (
        <PreferencesSettingsCard initialPreferences={profile?.user?.preferences} />
      )}
    </div>
  );
}
