"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useProfile } from "@/hooks";
import { SettingsForm } from "@/components/profile/SettingsForm";
import { Loader2, ArrowLeft, ArrowRight, ShieldCheck, Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";

export default function AccountSettingsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/profile/settings");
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
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink">Account Settings</h1>
          <p className="mt-2 font-body text-ink-soft">
            Update your public profile details, security credentials, and alert preferences.
          </p>
        </div>
        <Link
          href="/profile"
          className="inline-flex items-center gap-2 self-start sm:self-auto text-sm font-mono uppercase tracking-wider text-ink-muted hover:text-ink transition-colors pb-1 border-b border-dashed border-paper-line hover:border-ink shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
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
        <div className="space-y-8">
          {/* Section 1: Profile Editing Form */}
          <SettingsForm initialData={profile?.user} />

          {/* Section 2: Security & Preferences Navigation Container */}
          <div className="pt-4 border-t border-paper-line">
            <div className="mb-4">
              <h2 className="font-display text-xl font-bold text-ink">Security & Preferences</h2>
              <p className="font-body text-ink-soft text-sm mt-0.5">
                Manage your login credentials and notification rules in their dedicated sections.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                href="/profile/settings/security"
                className="group block p-6 bg-paper-card border border-paper-line rounded-lg shadow-card hover:border-ink/40 hover:bg-paper-dark/40 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 bg-paper-dark border border-paper-line rounded text-oxblood group-hover:bg-paper-card transition-colors">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs uppercase tracking-wider text-ink-muted group-hover:text-oxblood flex items-center gap-1 transition-colors">
                    Manage <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
                <h3 className="font-display font-bold text-ink text-lg group-hover:text-oxblood transition-colors">
                  Security Settings
                </h3>
                <p className="text-sm font-body text-ink-soft mt-1 leading-relaxed">
                  Change your password and manage your account security credentials.
                </p>
              </Link>

              <Link
                href="/profile/settings/preferences"
                className="group block p-6 bg-paper-card border border-paper-line rounded-lg shadow-card hover:border-ink/40 hover:bg-paper-dark/40 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 bg-paper-dark border border-paper-line rounded text-moss group-hover:bg-paper-card transition-colors">
                    <Bell className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs uppercase tracking-wider text-ink-muted group-hover:text-oxblood flex items-center gap-1 transition-colors">
                    Manage <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
                <h3 className="font-display font-bold text-ink text-lg group-hover:text-oxblood transition-colors">
                  Notification Preferences
                </h3>
                <p className="text-sm font-body text-ink-soft mt-1 leading-relaxed">
                  Control your alerts for book exchange requests and direct messages.
                </p>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
