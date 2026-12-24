"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useNotificationStore, INotification } from "@/lib/stores/notificationStore";
import { useAuthStore } from "@/lib/stores/authStore";
import { useRouter } from "next/navigation";
import { Bell, Check, CheckCheck, ArrowRight, ArrowLeftRight, Coins, Info, MessageSquare } from "lucide-react";

function formatRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString();
  } catch {
    return "Recently";
  }
}

function getNotificationIcon(type?: INotification["type"]) {
  switch (type) {
    case "exchange":
      return <ArrowLeftRight className="w-4 h-4 text-oxblood" />;
    case "points":
      return <Coins className="w-4 h-4 text-brass" />;
    case "forum":
      return <MessageSquare className="w-4 h-4 text-ink" />;
    default:
      return <Info className="w-4 h-4 text-moss" />;
  }
}

export default function NotificationsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { notifications, unreadCount, loadNotifications, markAsRead, markAllAsRead, isLoading } = useNotificationStore();

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/notifications");
      return;
    }
    loadNotifications();
  }, [authLoading, isAuthenticated, router, loadNotifications]);

  if (authLoading || (!user && isAuthenticated)) {
    return (
      <div className="min-h-screen bg-paper py-10 md:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-paper-card border border-paper-line rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-paper py-10 md:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-paper-line">
          <div>
            <span className="font-mono text-xs tracking-widest uppercase text-moss font-bold inline-flex items-center gap-2 mb-2">
              <Bell className="w-4 h-4" />
              Your Alerts
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink">Notifications</h1>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={() => markAllAsRead()}
              className="btn btn-ghost text-xs font-mono uppercase tracking-wider py-2 flex items-center gap-1.5"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all as read
            </button>
          )}
        </div>

        {/* List */}
        {isLoading && notifications.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-paper-card border border-paper-line rounded-lg animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center bg-paper-card border border-dashed border-paper-line rounded-lg">
            <Bell className="w-10 h-10 mx-auto mb-4 text-ink-muted opacity-50" />
            <h3 className="font-display font-bold text-xl text-ink mb-2">No notifications yet</h3>
            <p className="font-body text-ink-soft text-sm">When you request books or earn points, you'll see alerts here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`relative p-5 sm:p-6 rounded-lg border flex flex-col sm:flex-row gap-4 sm:gap-5 transition-all ${
                  item.read
                    ? "bg-paper border-paper-line opacity-80"
                    : "bg-paper-card border-oxblood/30 shadow-tactile"
                }`}
              >
                {!item.read && (
                  <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-24px] right-[-24px] w-12 h-12 bg-oxblood/10 rounded-full blur-xl" />
                  </div>
                )}

                {/* Icon */}
                <div className="w-10 h-10 rounded-full border border-paper-line bg-paper flex items-center justify-center shrink-0 shadow-sm">
                  {getNotificationIcon(item.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 mb-2">
                    <h3 className={`font-display text-lg truncate ${item.read ? "font-medium text-ink-soft" : "font-bold text-ink"}`}>
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-ink-muted shrink-0">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                  <p className={`font-body text-sm leading-relaxed mb-4 ${item.read ? "text-ink-muted" : "text-ink-soft"}`}>
                    {item.message}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-4">
                    {item.link && (
                      <Link
                        href={item.link}
                        onClick={() => markAsRead(item.id)}
                        className="font-mono text-xs uppercase font-bold text-oxblood hover:underline inline-flex items-center gap-1.5"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}

                    {!item.read && (
                      <button
                        onClick={() => markAsRead(item.id)}
                        className="font-mono text-xs text-moss hover:text-ink font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded border border-moss/30 bg-moss/5 transition-colors ml-auto"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark read</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
