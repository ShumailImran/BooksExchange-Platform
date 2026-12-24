"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  createExchangePoint,
  fetchMyExchangePoints,
  withdrawMyExchangePoint,
} from "@/lib/api/exchangePoints";
import { LocationPicker, LocationData } from "./LocationPicker";
import { TimingPicker } from "./TimingPicker";
import { IStallTiming, IExchangePoint } from "@/types";
import {
  MapPin,
  Store,
  Clock,
  Mail,
  Phone,
  Globe,
  Instagram,
  Loader2,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";
import { toast } from "sonner";

export function NewStallForm() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoadingCheck, setIsLoadingCheck] = useState(true);
  const [existingPendingStall, setExistingPendingStall] = useState<IExchangePoint | null>(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);

  // Modular Location State (Auto-populated via map / address search / GPS)
  const [locationData, setLocationData] = useState<LocationData>({
    address: "",
    city: "",
    country: "",
    coordinates: [0, 0], // [lng, lat]
  });

  // Modular Timing State (Day radios + native From -> To HTML5 inputs)
  const [timingData, setTimingData] = useState<IStallTiming>({
    days: "everyday",
    from: "09:00",
    to: "18:00",
  });
  const [formattedHours, setFormattedHours] = useState<string>("Everyday: 9:00 AM – 6:00 PM");

  // Check if current user already has an active pending stall
  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/exchange-points/new");
      return;
    }

    let isMounted = true;
    async function checkPendingStall() {
      try {
        const res = await fetchMyExchangePoints();
        const pending = res.exchangePoints?.find((s) => s.status === "pending");
        if (isMounted && pending) {
          setExistingPendingStall(pending);
        }
      } catch (err) {
        console.warn("Could not check existing stalls:", err);
      } finally {
        if (isMounted) setIsLoadingCheck(false);
      }
    }

    checkPendingStall();
    return () => {
      isMounted = false;
    };
  }, [isLoading, isAuthenticated, router]);

  const handleWithdraw = async () => {
    if (!existingPendingStall) return;
    setIsWithdrawing(true);
    try {
      await withdrawMyExchangePoint(existingPendingStall._id);
      setExistingPendingStall(null);
      setShowWithdrawConfirm(false);
      toast.success("Stall registration withdrawn successfully.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err.message || "Failed to withdraw submission.");
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const website = formData.get("website") as string;
    const instagramHandle = formData.get("instagramHandle") as string;

    if (!name?.trim()) {
      setSubmitError("Stall name is required.");
      return;
    }

    if (!locationData.coordinates || (locationData.coordinates[0] === 0 && locationData.coordinates[1] === 0)) {
      setSubmitError("Please pinpoint your stall location on the map or search by address.");
      return;
    }

    if (!locationData.address?.trim()) {
      setSubmitError("Street address or location description is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      await createExchangePoint({
        name,
        description,
        address: locationData.address,
        city: locationData.city,
        country: locationData.country,
        coordinates: locationData.coordinates,
        timing: timingData,
        openingHours: formattedHours,
        contactDetails: {
          email,
          phone,
          website,
          instagramHandle,
        },
      });
      
      setSuccess(true);
      toast.success("Community stall registered successfully and submitted for review!");
    } catch (err: any) {
      if (err?.response?.status === 409 && err.response.data?.existingStall) {
        setExistingPendingStall(err.response.data.existingStall);
        setSubmitError(null);
      } else {
        setSubmitError(err?.message || "Failed to register stall. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || isLoadingCheck) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-paper py-12 px-4">
        <Loader2 className="w-8 h-8 animate-spin text-oxblood mb-3" />
        <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">Checking stall submission status...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  if (existingPendingStall) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-paper py-12 px-4">
        <div className="max-w-lg w-full bg-paper-card border border-paper-line rounded-lg p-6 sm:p-8 shadow-card space-y-6">
          
          <div className="flex items-start justify-between border-b border-paper-line pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brass/15 text-brass flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-brass/15 text-brass border border-brass/40">
                  Submission Under Review
                </span>
                <h2 className="font-display font-bold text-2xl text-ink mt-1">
                  {existingPendingStall.name}
                </h2>
              </div>
            </div>
          </div>

          <div className="bg-paper p-4 rounded border border-paper-line space-y-2 text-xs font-mono">
            {existingPendingStall.address && (
              <div className="flex items-center gap-2 text-ink-soft">
                <MapPin className="w-4 h-4 text-oxblood shrink-0" />
                <span>{existingPendingStall.address}, {existingPendingStall.city || ""}</span>
              </div>
            )}
            {existingPendingStall.openingHours && (
              <div className="flex items-center gap-2 text-ink-soft">
                <Clock className="w-4 h-4 text-moss shrink-0" />
                <span>{existingPendingStall.openingHours}</span>
              </div>
            )}
            <div className="text-ink-muted pt-1 border-t border-paper-line/60">
              Submitted on {new Date(existingPendingStall.createdAt).toLocaleDateString()}
            </div>
          </div>

          <div className="p-3.5 rounded bg-moss/10 border border-moss/20 text-xs font-body text-moss-dark leading-relaxed">
            <strong>Community Submission Policy:</strong> To keep physical pins accurate and protect our network from spam, each reader may have one stall submission in review at a time. Moderators typically verify addresses and hours within 24 hours.
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/stalls")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-paper-line bg-paper hover:bg-paper-dark text-ink font-mono text-xs uppercase tracking-wider font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Stalls Map
            </button>

            <button
              type="button"
              onClick={() => setShowWithdrawConfirm(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-oxblood/30 hover:border-oxblood bg-oxblood/5 hover:bg-oxblood/10 text-oxblood font-mono text-xs uppercase tracking-wider font-bold transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Withdraw Submission
            </button>
          </div>

          {/* Withdraw confirmation dialog */}
          {showWithdrawConfirm && (
            <div className="p-4 bg-oxblood/10 border border-oxblood/30 rounded text-center space-y-3">
              <p className="font-mono text-xs text-oxblood font-bold">
                Are you sure you want to withdraw this stall submission?
              </p>
              <p className="font-body text-xs text-ink-soft">
                This will cancel your pending review. You will be able to submit a new stall immediately.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowWithdrawConfirm(false)}
                  disabled={isWithdrawing}
                  className="px-3 py-1 font-mono text-xs text-ink-soft uppercase hover:text-ink"
                >
                  Keep Pending
                </button>
                <button
                  type="button"
                  disabled={isWithdrawing}
                  onClick={handleWithdraw}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-oxblood hover:bg-oxblood-dark text-paper font-mono text-xs uppercase font-bold rounded shadow-xs"
                >
                  {isWithdrawing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  Confirm Withdraw
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-paper py-12 px-4">
        <div className="max-w-md w-full bg-paper-card border border-paper-line rounded-lg p-8 text-center shadow-card">
          <div className="w-16 h-16 bg-moss/10 text-moss-dark rounded-full flex items-center justify-center mx-auto mb-6">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-2xl text-ink mb-3">Registration Submitted!</h2>
          <p className="font-body text-ink-soft mb-8 text-sm leading-relaxed">
            Your community stall has been registered and is awaiting admin approval. Once verified, it will go live on the public interactive map.
          </p>
          <button
            onClick={() => router.push("/stalls")}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shadow-sm"
          >
            Back to Stalls Map
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        
        {/* Page Header */}
        <div className="mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-oxblood font-bold flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Physical Exchange Network
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink leading-tight">
            Register a Community Stall
          </h1>
          <p className="mt-2 font-body text-ink-soft max-w-xl text-sm sm:text-base leading-relaxed">
            Create a physical drop-off point for book lovers in your neighborhood. Pick your exact location on the map, set your operating schedule, and submit for admin approval.
          </p>
        </div>

        {/* Quality & Verification Guidelines Banner */}
        <div className="mb-6 p-4 rounded-lg border border-moss/20 bg-moss/5 flex items-start gap-3 text-xs font-body text-ink-soft">
          <ShieldCheck className="w-5 h-5 text-moss shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-ink">Community Verification Process:</span> All submitted stalls undergo moderator review within 24 hours to verify accessibility before appearing on the public interactive map. Each member is limited to 1 pending stall at a time.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-paper-card border border-paper-line rounded-lg shadow-card overflow-hidden">
          <div className="p-6 sm:p-8 space-y-8">
            
            {/* 1. Basic Info */}
            <div className="space-y-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-oxblood border-b border-paper-line pb-2 flex items-center gap-2">
                <Store className="w-4 h-4" /> 1. Basic Details
              </h3>
              
              <div>
                <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1.5">
                  Stall / Archival Hub Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
                  placeholder="e.g. West Village Little Free Library #4"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1.5">
                  About this Stall / Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50 resize-none"
                  placeholder="Describe where the stall is stationed, book guidelines, or shelf conditions..."
                />
              </div>
            </div>

            {/* 2. Interactive Location Island (Street Search + GPS + Leaflet Map) */}
            <div className="space-y-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-oxblood border-b border-paper-line pb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> 2. Exact Street Location & Map Pin
              </h3>
              <p className="text-xs font-body text-ink-muted">
                Search your street, click "Use My Location", or click directly on the map to place the stall marker. Coordinates are auto-detected.
              </p>
              
              <LocationPicker
                initialData={locationData}
                onChange={setLocationData}
              />
            </div>

            {/* 3. Structured Operating Schedule Island (Day Radios + 2 Native Time Inputs) */}
            <div className="space-y-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-oxblood border-b border-paper-line pb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" /> 3. Operating Days & Hours
              </h3>
              <p className="text-xs font-body text-ink-muted">
                Choose active days with the options below and specify opening and closing times.
              </p>

              <TimingPicker
                initialTiming={timingData}
                onChange={(timing, formatted) => {
                  setTimingData(timing);
                  setFormattedHours(formatted);
                }}
              />
            </div>

            {/* 4. Contact & Social Info */}
            <div className="space-y-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-oxblood border-b border-paper-line pb-2 flex items-center gap-2">
                <Globe className="w-4 h-4" /> 4. Keeper Contact & Links (Optional)
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Mail className="w-3 h-3"/> Public Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="keeper@example.com"
                    className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Phone className="w-3 h-3"/> Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Globe className="w-3 h-3"/> Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    placeholder="https://communitystalls.org"
                    className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Instagram className="w-3 h-3"/> Instagram Handle
                  </label>
                  <input
                    type="text"
                    name="instagramHandle"
                    className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood/50"
                    placeholder="@bookstall"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Form Footer Actions */}
          <div className="bg-paper-dark/20 p-6 sm:px-8 border-t border-paper-line flex flex-col sm:flex-row items-center justify-between gap-4">
            {submitError ? (
              <p className="text-xs font-mono text-oxblood font-bold">{submitError}</p>
            ) : (
              <p className="text-xs font-mono text-ink-muted">All submissions undergo administrator verification before going live.</p>
            )}
            
            <div className="ml-auto flex items-center gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="text-xs font-mono uppercase tracking-wider text-ink-soft hover:text-ink font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shadow-sm disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin"/> Submitting...
                  </>
                ) : (
                  "Submit for Approval"
                )}
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}
