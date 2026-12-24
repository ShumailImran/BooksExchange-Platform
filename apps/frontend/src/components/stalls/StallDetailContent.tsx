"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchExchangePointById } from "@/lib/api/exchangePoints";
import { useAuthStore } from "@/lib/stores/authStore";
import { OwnerStallControls } from "./OwnerStallControls";
import {
  Store,
  MapPin,
  Clock,
  Mail,
  Phone,
  Globe,
  Instagram,
  ShieldCheck,
  ChevronLeft,
  Loader2,
  AlertCircle,
  ExternalLink,
  Pencil,
  Navigation,
  AlertTriangle,
} from "lucide-react";

interface StallDetailContentProps {
  pointId: string;
}

export function StallDetailContent({ pointId }: StallDetailContentProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["stallDetail", pointId],
    queryFn: () => fetchExchangePointById(pointId),
  });

  const stall = data?.exchangePoint;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-paper p-8">
        <Loader2 className="w-8 h-8 animate-spin text-oxblood mb-3" />
        <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
          Loading stall passport details...
        </p>
      </div>
    );
  }

  if (isError || !stall) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-paper p-8 text-center">
        <AlertCircle className="w-12 h-12 text-oxblood mb-4 opacity-60" />
        <h2 className="font-display font-bold text-2xl text-ink mb-2">Stall Not Found</h2>
        <p className="font-body text-sm text-ink-soft max-w-sm mb-6">
          This community exchange stall could not be found or may have been removed.
        </p>
        <Link
          href="/stalls"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-ink text-paper font-mono text-xs uppercase tracking-wider font-bold hover:bg-oxblood transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Return to Stalls Map
        </Link>
      </div>
    );
  }

  const coords = stall.location?.coordinates || [0, 0]; // [lng, lat]
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords[1]},${coords[0]}`;

  const isOwner =
    user &&
    ((typeof stall.creatorId === "object" && stall.creatorId !== null
      ? (stall.creatorId as any)._id === user._id
      : stall.creatorId === user._id) ||
      user.role === "admin");

  return (
    <div className="min-h-screen bg-paper py-10 sm:py-14 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/stalls"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-soft hover:text-oxblood transition-colors font-bold"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Stalls Map
          </Link>

          {user?.role === "admin" && (
            <Link
              href="/admin/exchange-points"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-oxblood hover:underline font-bold"
            >
              <Pencil className="w-3.5 h-3.5" /> Manage in Admin Desk
            </Link>
          )}
        </div>

        {/* Temporary Closure Public Alert Banner */}
        {stall.isTemporarilyClosed && (
          <div className="bg-oxblood/10 border-2 border-oxblood/40 rounded-lg p-4 flex items-start gap-3 text-oxblood shadow-xs">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                Stall Currently Temporarily Closed
              </h4>
              <p className="font-body text-sm text-ink-soft mt-0.5">
                {stall.closureNotice || "This stall is temporarily closed by the keeper. Please check back soon."}
              </p>
            </div>
          </div>
        )}

        {/* Owner Controls Island (Rendered if logged in user is owner or admin) */}
        {isOwner && (
          <OwnerStallControls
            stall={stall}
            onStallUpdated={(updatedStall) => {
              queryClient.setQueryData(["stallDetail", pointId], { exchangePoint: updatedStall });
            }}
          />
        )}

        {/* Main Stall Passport Card */}
        <div className="bg-paper-card border-2 border-paper-line rounded-lg shadow-tactile overflow-hidden">
          
          {/* Header Strip */}
          <div className="p-6 sm:p-8 bg-paper border-b border-paper-line">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-oxblood">
                  Community Stall Passport
                </span>
                {stall.isVerified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-moss/10 text-moss-dark border border-moss/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Partner
                  </span>
                )}
              </div>

              <span className="font-mono text-xs text-ink-muted">
                Status: <strong className="uppercase text-ink">{stall.status}</strong>
              </span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink leading-tight">
              {stall.name}
            </h1>

            <div className="flex items-center gap-2 text-sm font-mono text-ink-soft mt-2">
              <MapPin className="w-4 h-4 text-oxblood shrink-0" />
              <span>
                {stall.address ? `${stall.address}, ` : ""}
                {stall.city}{stall.country ? `, ${stall.country}` : ""}
              </span>
            </div>
          </div>

          {/* Body Information */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Description */}
            {stall.description && (
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  About this Stall
                </h3>
                <p className="font-body text-base text-ink leading-relaxed whitespace-pre-line">
                  {stall.description}
                </p>
              </div>
            )}

            {/* Operational Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-dashed border-paper-line">
              
              {/* Hours */}
              <div className="bg-paper p-4 rounded border border-paper-line space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted flex items-center gap-1.5 font-bold">
                  <Clock className="w-3.5 h-3.5 text-oxblood" /> Operating Hours
                </span>
                <p className="font-body text-sm font-semibold text-ink">
                  {stall.openingHours || "Hours not specified"}
                </p>
              </div>

              {/* Coordinates & Navigation */}
              <div className="bg-paper p-4 rounded border border-paper-line space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted flex items-center gap-1.5 font-bold">
                  <Navigation className="w-3.5 h-3.5 text-oxblood" /> GPS Coordinates
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-ink">
                    {coords[1]?.toFixed(4)}° N, {coords[0]?.toFixed(4)}° E
                  </span>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] text-oxblood hover:underline inline-flex items-center gap-1 font-bold"
                  >
                    Open Map <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

            </div>

            {/* Contact Methods */}
            {stall.contactDetails && Object.values(stall.contactDetails).some(Boolean) && (
              <div className="pt-4 border-t border-dashed border-paper-line space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Contact & Organizer
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  {stall.contactDetails.email && (
                    <a
                      href={`mailto:${stall.contactDetails.email}`}
                      className="flex items-center gap-2 p-2.5 rounded bg-paper border border-paper-line text-ink hover:text-oxblood"
                    >
                      <Mail className="w-4 h-4 text-ink-muted" />
                      <span>{stall.contactDetails.email}</span>
                    </a>
                  )}
                  {stall.contactDetails.phone && (
                    <a
                      href={`tel:${stall.contactDetails.phone}`}
                      className="flex items-center gap-2 p-2.5 rounded bg-paper border border-paper-line text-ink hover:text-oxblood"
                    >
                      <Phone className="w-4 h-4 text-ink-muted" />
                      <span>{stall.contactDetails.phone}</span>
                    </a>
                  )}
                  {stall.contactDetails.website && (
                    <a
                      href={stall.contactDetails.website}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 p-2.5 rounded bg-paper border border-paper-line text-ink hover:text-oxblood"
                    >
                      <Globe className="w-4 h-4 text-ink-muted" />
                      <span>Visit Website</span>
                    </a>
                  )}
                  {stall.contactDetails.instagramHandle && (
                    <div className="flex items-center gap-2 p-2.5 rounded bg-paper border border-paper-line text-ink">
                      <Instagram className="w-4 h-4 text-ink-muted" />
                      <span>{stall.contactDetails.instagramHandle}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Footer Action Bar */}
          <div className="p-4 sm:px-8 bg-paper-dark/20 border-t border-paper-line flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-mono text-xs text-ink-muted">
              Physical drop-off point for books in exchange swaps.
            </span>
            <Link
              href="/stalls"
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-oxblood text-paper font-mono text-xs uppercase tracking-wider font-bold hover:bg-oxblood-hover transition-colors shadow-xs"
            >
              Explore Nearby Stalls on Map
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
