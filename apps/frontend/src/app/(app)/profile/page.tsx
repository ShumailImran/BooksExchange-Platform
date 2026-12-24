"use client";

import React, { useEffect } from "react";
import { useProfile } from "@/hooks";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/profile");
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
    <div className="bg-paper min-h-screen">
      <div className="wrap section-standard max-w-4xl space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="font-display text-3xl text-ink">My Profile</h1>
          </div>
          <Link href="/profile/settings" replace className="btn btn-primary">
            Edit Profile
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
          </div>
        ) : error ? (
          <div className="p-4 bg-status-pickup text-oxblood-base rounded-lg border border-oxblood-base font-body text-sm">
            <p>{error}</p>
          </div>
        ) : profile?.user ? (
          <div className="bg-paper-card border border-paper-line rounded-lg p-6 md:p-8 shadow-card space-y-8">
            <div className="flex items-center gap-6 pb-8 border-b border-paper-line">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-paper-dark border border-paper-line flex shrink-0 items-center justify-center relative">
                {profile.user.avatarUrl ? (
                  <Image
                    src={profile.user.avatarUrl}
                    alt="Avatar"
                    fill
                    sizes="96px"
                    className="object-cover"
                    unoptimized={profile.user.avatarUrl.includes("ui-avatars.com") || profile.user.avatarUrl.includes(".svg")}
                  />
                ) : (
                  <span className="font-display text-3xl text-ink-muted">
                    {profile.user.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">{profile.user.username}</h2>
                <p className="font-body text-ink-soft text-sm mt-1">{profile.user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="eyebrow mb-2">About Me</h3>
                <p className="font-body text-ink whitespace-pre-wrap">
                  {profile.user.bio || "No bio added yet."}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
