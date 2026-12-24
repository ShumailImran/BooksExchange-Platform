"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/stores/authStore";
import { useProfile, useDashboardStats } from "@/hooks";
import { IDashboardStats, IBook } from "@/types";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { BookCard } from "@/components/books/BookCard";
import { ArrowRight, BookOpen, Layers } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuthStore();

  const {
    data: profile,
    isLoading: profileLoading,
    isError: isProfileError,
  } = useProfile({
    enabled: isAuthenticated && !authLoading,
  });

  const {
    data: stats,
    isLoading: statsLoading,
  } = useDashboardStats({
    enabled: isAuthenticated && !authLoading,
  });

  const isLoading = profileLoading || statsLoading;
  const error = isProfileError ? "Failed to load your profile data." : null;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  // Loading Skeleton State
  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-paper py-8 md:py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Welcome Banner Skeleton */}
          <div className="bg-paper-card border border-paper-line rounded-lg p-8 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-paper-dark/50" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-paper-dark/40 rounded w-32" />
                <div className="h-8 bg-paper-dark/60 rounded w-48" />
                <div className="h-3 bg-paper-dark/30 rounded w-36" />
              </div>
              <div className="w-40 h-20 bg-paper-dark/40 rounded-lg hidden sm:block" />
            </div>
          </div>

          {/* Quick Actions Skeleton */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-paper-card border border-paper-line rounded-lg p-6 animate-pulse">
                <div className="w-11 h-11 rounded-full bg-paper-dark/40 mx-auto mb-3" />
                <div className="h-4 bg-paper-dark/50 rounded w-2/3 mx-auto" />
              </div>
            ))}
          </div>

          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-paper-card border border-paper-line rounded-lg p-5 animate-pulse">
                <div className="flex justify-between items-center mb-4">
                  <div className="h-3 bg-paper-dark/40 rounded w-20" />
                  <div className="w-9 h-9 rounded-md bg-paper-dark/40" />
                </div>
                <div className="h-9 bg-paper-dark/60 rounded w-16" />
              </div>
            ))}
          </div>

          {/* Activity Skeleton */}
          <div className="bg-paper-card border border-paper-line rounded-lg animate-pulse">
            <div className="px-5 py-4 border-b border-paper-line">
              <div className="h-4 bg-paper-dark/40 rounded w-36" />
            </div>
            <div className="px-5 py-3 space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <div className="w-9 h-9 rounded-full bg-paper-dark/40 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-paper-dark/50 rounded w-32" />
                    <div className="h-2.5 bg-paper-dark/30 rounded w-20" />
                  </div>
                  <div className="h-4 bg-paper-dark/40 rounded w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error && !profile) {
    return (
      <div className="min-h-screen bg-paper py-16 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-oxblood flex items-center justify-center mx-auto mb-4 text-oxblood">
            <BookOpen className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-2xl text-ink mb-2">Unable to Load Dashboard</h2>
          <p className="font-body text-ink-soft text-sm mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const profileUser = profile?.user;
  const displayName = profileUser?.username || user?.username || "Reader";
  const pointsBalance = profileUser?.pointsBalance ?? user?.pointsBalance ?? 0;
  const memberSince = (profileUser as any)?.createdAt || new Date().toISOString();
  const avatarUrl = profileUser?.avatarUrl || user?.avatarUrl;

  return (
    <div className="min-h-screen bg-paper py-8 md:py-12">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        {/* Section A: Welcome Banner */}
        <WelcomeBanner
          username={displayName}
          pointsBalance={pointsBalance}
          memberSince={memberSince}
          avatarUrl={avatarUrl}
        />

        {/* Section B: Quick Actions */}
        <QuickActions />

        {/* Section C: Stats Grid */}
        {stats && <StatsGrid stats={stats} />}

        {/* Sections D & E: Two-Column Layout on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Section D: Recent Activity */}
          <div className="lg:col-span-5">
            <RecentActivity transactions={stats?.recentTransactions || []} />
          </div>

          {/* Section E: My Active Listings */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-moss flex items-center gap-2">
                <Layers className="w-4 h-4" />
                My Active Listings
              </h3>
              <Link
                href="/listings"
                className="font-mono text-[11px] uppercase tracking-wider text-ink-soft hover:text-oxblood transition-colors inline-flex items-center gap-1"
              >
                Manage Listings
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {(profile?.myListings?.filter(b => b.status === "Available") || []).length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {profile?.myListings
                  .filter(b => b.status === "Available")
                  .slice(0, 3)
                  .map((book) => (
                    <BookCard key={book._id} book={book} />
                  ))}
              </div>
            ) : (
              <div className="bg-paper-card border border-dashed border-paper-line rounded-lg p-8 text-center">
                <BookOpen className="w-10 h-10 text-ink-muted mx-auto mb-3" />
                <h4 className="font-display font-bold text-base text-ink mb-1">
                  No Active Listings
                </h4>
                <p className="font-body text-sm text-ink-soft mb-4">
                  You don't have any books listed for exchange right now.
                </p>
                <Link
                  href="/books/new"
                  className="btn btn-primary text-xs font-mono uppercase tracking-wider"
                >
                  List Your First Book
                </Link>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
