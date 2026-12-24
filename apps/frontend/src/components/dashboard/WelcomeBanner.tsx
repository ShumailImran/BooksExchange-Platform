import React from "react";
import Image from "next/image";
import { Coins, Sparkles } from "lucide-react";

interface WelcomeBannerProps {
  username: string;
  pointsBalance: number;
  memberSince: string;
  avatarUrl?: string;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function WelcomeBanner({ username, pointsBalance, memberSince, avatarUrl }: WelcomeBannerProps) {
  const formattedDate = new Date(memberSince).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative bg-paper-card border border-paper-line rounded-lg p-6 sm:p-8 shadow-sm overflow-hidden">
      {/* Decorative corner flourish */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-[0.04] pointer-events-none">
        <Sparkles className="w-full h-full text-ink" />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        {/* Left: Greeting */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-paper-dark border-2 border-paper-line flex items-center justify-center font-display font-bold text-xl text-ink overflow-hidden shrink-0">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt=""
                width={56}
                height={56}
                className="w-full h-full object-cover"
                unoptimized={avatarUrl.includes("ui-avatars.com") || avatarUrl.includes(".svg")}
              />
            ) : (
              username.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              {getGreeting()}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink leading-tight">
              {username}
            </h1>
            <p className="font-mono text-xs text-ink-muted mt-0.5">
              Member since {formattedDate}
            </p>
          </div>
        </div>

        {/* Right: Points Balance */}
        <div className="bg-paper border border-paper-line rounded-lg px-6 py-4 text-center min-w-[160px]">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-1">
            Points Balance
          </p>
          <div className="flex items-center justify-center gap-2">
            <Coins className="w-6 h-6 text-brass" />
            <span className="font-display font-bold text-3xl text-brass leading-none">
              {pointsBalance}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
