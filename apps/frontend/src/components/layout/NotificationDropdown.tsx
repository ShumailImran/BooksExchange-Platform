"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useNotificationStore, INotification } from "@/lib/stores/notificationStore";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  Bell,
  Check,
  CheckCheck,
  ArrowRight,
  ArrowLeftRight,
  Coins,
  Info,
  MessageSquare,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
      return <ArrowLeftRight className="w-3.5 h-3.5 text-oxblood" />;
    case "points":
      return <Coins className="w-3.5 h-3.5 text-brass" />;
    case "forum":
      return <MessageSquare className="w-3.5 h-3.5 text-ink" />;
    default:
      return <Info className="w-3.5 h-3.5 text-moss" />;
  }
}

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const loadNotifications = useNotificationStore((s) => s.loadNotifications);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authLoading = useAuthStore((s) => s.isLoading);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (authLoading || !isAuthenticated || !token) return;
    loadNotifications();
  }, [authLoading, isAuthenticated, token, loadNotifications]);

  // Close dropdown on outside click or touch
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  const recentNotifications = notifications.slice(0, 3);

  return (
    <div className="relative h-full flex items-center" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 rounded-full border border-paper-line bg-paper hover:bg-paper-dark/60 text-ink-soft hover:text-ink flex items-center justify-center transition-colors focus:outline-none"
        aria-label="View notifications"
        title="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-oxblood text-paper font-mono text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-paper animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile Backdrop Scrim to dismiss cleanly */}
            <div
              className="sm:hidden fixed inset-0 top-[76px] bg-ink/20 backdrop-blur-[2px] z-40"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="origin-top fixed left-3 right-3 top-[76px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:-mt-[1px] sm:w-[380px] bg-paper-card border border-paper-line rounded-lg shadow-tactile z-50 overflow-hidden"
            >
            {/* Header */}
            <div className="p-3.5 sm:p-4 border-b border-paper-line bg-paper flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm text-ink">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="font-mono text-[10px] font-bold bg-oxblood/10 text-oxblood border border-oxblood/30 px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllAsRead()}
                  className="font-mono text-[10.5px] uppercase tracking-wider text-ink-soft hover:text-oxblood flex items-center gap-1 transition-colors"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Notification Items List */}
            <div className="divide-y divide-dashed divide-paper-line max-h-[320px] overflow-y-auto">
              {recentNotifications.length === 0 ? (
                <div className="p-6 text-center text-ink-muted">
                  <Bell className="w-6 h-6 mx-auto mb-2 opacity-50" />
                  <p className="font-mono text-xs uppercase tracking-wider">
                    No new notifications
                  </p>
                </div>
              ) : (
                recentNotifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 sm:p-4 flex items-start gap-3 transition-colors ${
                      item.read ? "bg-transparent opacity-80" : "bg-paper-dark/30"
                    }`}
                  >
                    {/* Type Icon Badge */}
                    <div className="w-7 h-7 rounded-full border border-paper-line bg-paper flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      {getNotificationIcon(item.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className="font-display font-semibold text-xs text-ink truncate">
                          {item.title}
                        </h4>
                        <span className="font-mono text-[9.5px] text-ink-muted shrink-0">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="font-body text-xs text-ink-soft line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>

                      {/* Action Links */}
                      <div className="flex items-center justify-between mt-2 pt-1">
                        {item.link ? (
                          <Link
                            href={item.link}
                            onClick={() => {
                              markAsRead(item.id);
                              setIsOpen(false);
                            }}
                            className="font-mono text-[10px] uppercase font-bold text-oxblood hover:underline inline-flex items-center gap-1"
                          >
                            <span>View</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </Link>
                        ) : (
                          <span />
                        )}

                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(item.id)}
                            className="font-mono text-[10px] text-moss hover:text-ink font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded border border-moss/30 bg-moss/5 transition-colors"
                            title="Mark as read"
                          >
                            <Check className="w-2.5 h-2.5" />
                            <span>Mark read</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer / Show All CTA */}
            <div className="p-2.5 sm:p-3 border-t border-paper-line bg-paper text-center">
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="font-mono text-xs uppercase font-bold text-ink hover:text-oxblood py-1.5 inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Show all notifications</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </div>
  );
}
