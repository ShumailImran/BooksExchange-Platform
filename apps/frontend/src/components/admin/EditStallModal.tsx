"use client";

import React, { useState, useEffect } from "react";
import { IExchangePoint, IStallTiming } from "@/types";
import { updateExchangePointAdmin, UpdateExchangePointAdminData } from "@/lib/api/exchangePoints";
import { LocationPicker, LocationData } from "../stalls/LocationPicker";
import { TimingPicker } from "../stalls/TimingPicker";
import { toast } from "sonner";
import {
  X,
  Store,
  MapPin,
  Clock,
  Mail,
  Phone,
  Globe,
  Instagram,
  ShieldCheck,
  Power,
  Loader2,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";

interface EditStallModalProps {
  stall: IExchangePoint;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updatedStall: IExchangePoint) => void;
}

export function EditStallModal({ stall, isOpen, onClose, onUpdated }: EditStallModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initial values from stall
  const coords = stall.location?.coordinates || [0, 0]; // [lng, lat]
  const [name, setName] = useState(stall.name || "");
  const [description, setDescription] = useState(stall.description || "");
  
  // Location Island State
  const [locationData, setLocationData] = useState<LocationData>({
    address: stall.address || "",
    city: stall.city || "",
    country: stall.country || "",
    coordinates: [coords[0], coords[1]],
  });

  // Timing Island State
  const [timingData, setTimingData] = useState<IStallTiming>(
    stall.timing || {
      days: "everyday",
      from: "09:00",
      to: "18:00",
    }
  );
  const [formattedHours, setFormattedHours] = useState<string>(stall.openingHours || "");

  // Emergency Closure State
  const [isTemporarilyClosed, setIsTemporarilyClosed] = useState<boolean>(Boolean(stall.isTemporarilyClosed));
  const [closureNotice, setClosureNotice] = useState<string>(stall.closureNotice || "");
  
  // Contact
  const [email, setEmail] = useState(stall.contactDetails?.email || "");
  const [phone, setPhone] = useState(stall.contactDetails?.phone || "");
  const [website, setWebsite] = useState(stall.contactDetails?.website || "");
  const [instagramHandle, setInstagramHandle] = useState(stall.contactDetails?.instagramHandle || "");

  // Administrative State
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">(stall.status || "pending");
  const [isVerified, setIsVerified] = useState<boolean>(Boolean(stall.isVerified));
  const [isActive, setIsActive] = useState<boolean>(stall.isActive !== false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    if (!name.trim()) {
      setErrorMsg("Stall name is required.");
      setIsSubmitting(false);
      return;
    }

    const payload: UpdateExchangePointAdminData = {
      name: name.trim(),
      description: description.trim(),
      address: locationData.address.trim(),
      city: locationData.city.trim(),
      country: locationData.country.trim(),
      coordinates: locationData.coordinates,
      timing: timingData,
      openingHours: formattedHours.trim(),
      isTemporarilyClosed,
      closureNotice: isTemporarilyClosed ? closureNotice.trim() : "",
      contactDetails: {
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        website: website.trim() || undefined,
        instagramHandle: instagramHandle.trim() || undefined,
      },
      status,
      isVerified,
      isActive,
    };

    try {
      const res = await updateExchangePointAdmin(stall._id, payload);
      toast.success("Stall updated successfully!");
      onUpdated(res.exchangePoint);
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Failed to update stall.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-stall-title"
        className="bg-paper-card border-2 border-paper-line rounded-lg w-full max-w-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 my-8"
      >
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 sm:px-6 bg-paper border-b border-paper-line">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-oxblood font-bold block">
              Admin Inspection & Modification
            </span>
            <h3 id="edit-stall-title" className="font-display font-bold text-xl text-ink">
              Edit Stall: {stall.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded text-ink-muted hover:text-ink hover:bg-paper-dark transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-6">
            {errorMsg && (
              <div className="p-3 bg-oxblood/10 border border-oxblood/30 rounded flex items-center gap-2 text-xs font-mono text-oxblood">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Admin Controls Strip */}
            <div className="bg-paper/80 p-4 rounded border border-paper-line space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-oxblood flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Authority & Moderation
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-ink-soft mb-1">
                    Approval Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-paper border border-paper-line rounded px-2.5 py-1.5 text-xs font-mono text-ink focus:outline-none focus:border-oxblood"
                  >
                    <option value="pending">Pending Approval</option>
                    <option value="approved">Approved & Listed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="isVerified"
                    checked={isVerified}
                    onChange={(e) => setIsVerified(e.target.checked)}
                    className="h-4 w-4 rounded border-paper-line text-moss focus:ring-moss"
                  />
                  <label htmlFor="isVerified" className="text-xs font-mono font-bold text-ink cursor-pointer">
                    Verified Trust Seal
                  </label>
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-paper-line text-oxblood focus:ring-oxblood"
                  />
                  <label htmlFor="isActive" className="text-xs font-mono font-bold text-ink cursor-pointer flex items-center gap-1">
                    <Power className={`w-3.5 h-3.5 ${isActive ? "text-moss" : "text-ink-muted"}`} />
                    Active on Map
                  </label>
                </div>
              </div>
            </div>

            {/* Basic Info */}
            <div className="space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink border-b border-paper-line pb-1 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-ink-muted" /> Stall Identity
              </h4>
              
              <div>
                <label className="block text-xs font-bold text-ink-soft mb-1">Stall Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-soft mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-body text-ink focus:outline-none focus:border-oxblood resize-none"
                />
              </div>
            </div>

            {/* Geospatial Location Island */}
            <div className="space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink border-b border-paper-line pb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-ink-muted" /> Location & Map Pin
              </h4>

              <LocationPicker
                initialData={locationData}
                onChange={setLocationData}
              />
            </div>

            {/* Operating Schedule Island */}
            <div className="space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink border-b border-paper-line pb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-ink-muted" /> Operating Schedule
              </h4>

              <TimingPicker
                initialTiming={timingData}
                onChange={(timing, formatted) => {
                  setTimingData(timing);
                  setFormattedHours(formatted);
                }}
              />
            </div>

            {/* Temporary Closure Admin Override */}
            <div className="p-3.5 bg-paper rounded border border-paper-line space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-oxblood" /> Temporary Closure Status
                </span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTemporarilyClosed}
                    onChange={(e) => setIsTemporarilyClosed(e.target.checked)}
                    className="accent-oxblood w-4 h-4"
                  />
                  <span className="text-xs font-mono font-bold text-oxblood">Mark Temporarily Closed</span>
                </label>
              </div>
              {isTemporarilyClosed && (
                <input
                  type="text"
                  value={closureNotice}
                  onChange={(e) => setClosureNotice(e.target.value)}
                  placeholder="Closure notice message for visitors..."
                  className="w-full bg-paper-card border border-paper-line rounded px-3 py-1.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood"
                />
              )}
            </div>

            {/* Contact Info */}
            <div className="space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-ink border-b border-paper-line pb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-ink-muted" /> Contact Details
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-ink-muted" /> Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-paper border border-paper-line rounded px-3 py-1.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-ink-muted" /> Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-paper border border-paper-line rounded px-3 py-1.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1 flex items-center gap-1">
                    <Globe className="w-3 h-3 text-ink-muted" /> Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full bg-paper border border-paper-line rounded px-3 py-1.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1 flex items-center gap-1">
                    <Instagram className="w-3 h-3 text-ink-muted" /> Instagram
                  </label>
                  <input
                    type="text"
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    className="w-full bg-paper border border-paper-line rounded px-3 py-1.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:px-6 bg-paper border-t border-paper-line flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-ink-soft hover:text-ink font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shadow-xs disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving Changes...
                </>
              ) : (
                "Save Stall Changes"
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
