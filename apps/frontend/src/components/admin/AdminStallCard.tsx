"use client";

import React, { useState, useRef, useEffect } from "react";
import { IExchangePoint } from "@/types";
import {
  MapPin,
  Clock,
  Mail,
  Phone,
  Globe,
  Instagram,
  ShieldCheck,
  Check,
  X,
  Pencil,
  Trash2,
  Power,
  Loader2,
  ExternalLink,
  MoreVertical,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

interface AdminStallCardProps {
  stall: IExchangePoint;
  onStatusChange: (id: string, status: "approved" | "rejected", rejectionReason?: string) => Promise<void>;
  onToggleActive: (stall: IExchangePoint) => Promise<void>;
  onEdit: (stall: IExchangePoint) => void;
  onDelete: (id: string) => Promise<void>;
  isProcessing: boolean;
}

const REJECT_REASONS = [
  "Duplicate location",
  "Inaccessible or private property",
  "Invalid address / coordinates",
  "Incomplete hours or contact details",
  "Commercial advertising / spam",
  "Other",
];

export function AdminStallCard({
  stall,
  onStatusChange,
  onToggleActive,
  onEdit,
  onDelete,
  isProcessing,
}: AdminStallCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedReasonTag, setSelectedReasonTag] = useState<string>(REJECT_REASONS[0]);
  const [customReasonText, setCustomReasonText] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const coords = stall.location?.coordinates || [0, 0]; // [lng, lat]
  const creatorUsername =
    typeof stall.creatorId === "object" && stall.creatorId !== null
      ? (stall.creatorId as any).username
      : "Community Member";
  const creatorEmail =
    typeof stall.creatorId === "object" && stall.creatorId !== null
      ? (stall.creatorId as any).email
      : null;

  const statusBadge = {
    pending: {
      label: "Pending Review",
      className: "bg-brass/15 text-brass border-brass/40",
    },
    approved: {
      label: "Approved & Live",
      className: "bg-moss/15 text-moss-dark border-moss/40",
    },
    rejected: {
      label: "Rejected",
      className: "bg-oxblood/15 text-oxblood border-oxblood/40",
    },
  }[stall.status || "pending"];

  return (
    <div className="bg-paper-card border border-paper-line rounded-lg p-5 sm:p-6 shadow-sm hover:shadow transition-shadow">
      
      {/* Top Banner: Badges & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-paper-line/70">
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider border ${statusBadge.className}`}
          >
            {statusBadge.label}
          </span>

          {stall.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-moss/10 text-moss-dark border border-moss/30">
              <ShieldCheck className="w-3 h-3" />
              Verified
            </span>
          )}

          {stall.status === "approved" && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider border ${
                stall.isActive
                  ? "bg-paper-dark text-ink border-paper-line"
                  : "bg-ink/5 text-ink-muted border-ink/20 line-through"
              }`}
            >
              <Power className={`w-3 h-3 ${stall.isActive ? "text-moss" : "text-ink-muted"}`} />
              {stall.isActive ? "Map Active" : "Suspended"}
            </span>
          )}

          {stall.isTemporarilyClosed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-oxblood/10 text-oxblood border border-oxblood/30">
              <AlertCircle className="w-3 h-3" />
              Temporarily Closed
            </span>
          )}
        </div>

        <div className="font-mono text-xs text-ink-muted flex items-center gap-2">
          <span>Submitted {new Date(stall.createdAt).toLocaleDateString()}</span>
          <Link
            href={`/exchange-points/${stall._id}`}
            className="text-ink-soft hover:text-oxblood inline-flex items-center gap-0.5 transition-colors"
            title="View Public Stall Record"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Stall Details */}
        <div className="lg:col-span-8 space-y-3">
          <div>
            <h3 className="font-display font-bold text-xl text-ink leading-tight">
              {stall.name}
            </h3>
            
            <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs font-mono text-ink-soft mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-oxblood" />
                {stall.address ? `${stall.address}, ` : ""}
                {stall.city || ""}{stall.country ? `, ${stall.country}` : ""}
              </span>
              <span className="text-ink-muted">
                [{coords[1]?.toFixed(4)}, {coords[0]?.toFixed(4)}]
              </span>
            </div>

            {/* Proximity / Potential Duplicate Alert */}
            {stall.potentialDuplicate && (
              <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1.5 rounded border border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-mono text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Proximity Warning:</strong> ~{stall.potentialDuplicate.distanceMeters}m away from &quot;{stall.potentialDuplicate.stallName}&quot;
                </span>
              </div>
            )}

            {/* Rejection Note for Rejected Stalls */}
            {stall.status === "rejected" && stall.rejectionReason && (
              <div className="mt-2.5 p-2.5 rounded bg-oxblood/10 border border-oxblood/25 text-oxblood text-xs font-mono">
                <strong className="uppercase tracking-wider">Rejection Reason:</strong> {stall.rejectionReason}
              </div>
            )}
          </div>

          {stall.description && (
            <p className="font-body text-sm text-ink-soft leading-relaxed line-clamp-2">
              "{stall.description}"
            </p>
          )}

          {/* Operational Hours & Contact Row */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-ink-muted pt-1">
            {stall.openingHours && (
              <span className="flex items-center gap-1.5 bg-paper px-2.5 py-1 rounded border border-paper-line">
                <Clock className="w-3.5 h-3.5 text-ink-soft" />
                {stall.openingHours}
              </span>
            )}
            {stall.contactDetails?.email && (
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" />
                {stall.contactDetails.email}
              </span>
            )}
            {stall.contactDetails?.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {stall.contactDetails.phone}
              </span>
            )}
            {stall.contactDetails?.website && (
              <a
                href={stall.contactDetails.website}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 hover:text-oxblood"
              >
                <Globe className="w-3 h-3" /> Web
              </a>
            )}
            {stall.contactDetails?.instagramHandle && (
              <span className="flex items-center gap-1">
                <Instagram className="w-3 h-3" />
                {stall.contactDetails.instagramHandle}
              </span>
            )}
          </div>

          {/* Submitter Attribution */}
          <div className="pt-2 text-xs font-mono text-ink-muted border-t border-paper-line/50">
            Submitted by: <strong className="text-ink">@{creatorUsername}</strong>
            {creatorEmail && <span> ({creatorEmail})</span>}
          </div>
        </div>

        {/* Action Controls: Contextual & Uncluttered */}
        <div className="lg:col-span-4 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-paper-line lg:pl-6 pt-4 lg:pt-0">
          
          {/* CASE 1: PENDING SUBMISSION -> Only 2 Clear Actions (Approve vs Reject) */}
          {stall.status === "pending" && (
            <div className="space-y-2.5">
              <button
                onClick={() => onStatusChange(stall._id, "approved")}
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-moss hover:bg-moss-dark text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shadow-xs disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Approve & Verify
              </button>

              <button
                onClick={() => setShowRejectModal(true)}
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-oxblood/40 text-oxblood hover:bg-oxblood/5 font-mono text-xs uppercase tracking-wider font-bold transition-colors disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                Reject Stall
              </button>

              {/* Secondary Options as a subtle discreet link */}
              <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-ink-muted">
                <button
                  type="button"
                  onClick={() => onEdit(stall)}
                  className="hover:text-ink flex items-center gap-1 transition-colors"
                >
                  <Pencil className="w-3 h-3" /> Edit details
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(stall._id)}
                  className="hover:text-oxblood flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          )}

          {/* CASE 2: APPROVED STALL -> Management Actions (Edit / Suspend / More) */}
          {stall.status === "approved" && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEdit(stall)}
                  disabled={isProcessing}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-paper-line hover:border-ink/40 bg-paper hover:bg-paper-dark/30 text-ink font-mono text-xs uppercase tracking-wider font-bold transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>

                <button
                  onClick={() => onToggleActive(stall)}
                  disabled={isProcessing}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border font-mono text-xs uppercase tracking-wider font-bold transition-colors ${
                    stall.isActive
                      ? "border-paper-line text-ink-soft hover:text-ink hover:bg-paper-dark/30"
                      : "border-moss/40 text-moss-dark bg-moss/10"
                  }`}
                  title={stall.isActive ? "Suspend stall from public map" : "Activate stall on map"}
                >
                  <Power className={`w-3.5 h-3.5 ${stall.isActive ? "text-moss" : "text-ink-muted"}`} />
                  {stall.isActive ? "Suspend" : "Activate"}
                </button>

                {/* 3-Dot Overflow Menu */}
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-2 rounded border border-paper-line hover:border-ink/40 text-ink-muted hover:text-ink transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {showMenu && (
                    <div className="absolute right-0 top-full mt-1 w-44 bg-paper-card border border-paper-line rounded-md shadow-md z-30 py-1 font-mono text-xs">
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setShowRejectModal(true);
                        }}
                        className="w-full text-left px-3 py-2 text-ink-soft hover:text-oxblood hover:bg-paper-dark/30 flex items-center gap-2"
                      >
                        <X className="w-3.5 h-3.5" /> Mark Rejected
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          setShowDeleteConfirm(true);
                        }}
                        className="w-full text-left px-3 py-2 text-oxblood hover:bg-oxblood/10 flex items-center gap-2 border-t border-paper-line"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete Stall
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CASE 3: REJECTED STALL -> Re-evaluate or Delete */}
          {stall.status === "rejected" && (
            <div className="space-y-2">
              <button
                onClick={() => onStatusChange(stall._id, "approved")}
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-paper hover:bg-paper-dark border border-paper-line text-ink font-mono text-xs uppercase tracking-wider font-bold transition-colors"
              >
                <Check className="w-3.5 h-3.5 text-moss" />
                Re-approve Stall
              </button>

              <button
                onClick={() => onDelete(stall._id)}
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-mono text-ink-muted hover:text-oxblood transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Permanently Delete
              </button>
            </div>
          )}

          {/* Confirmation guard if delete was chosen from menu */}
          {showDeleteConfirm && (
            <div className="mt-2 p-2 bg-oxblood/10 border border-oxblood/30 rounded text-center space-y-1.5">
              <p className="font-mono text-[11px] text-oxblood font-bold">Permanently delete stall?</p>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-2 py-0.5 font-mono text-[10px] text-ink-soft uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    onDelete(stall._id);
                  }}
                  className="px-2 py-0.5 bg-oxblood text-paper font-mono text-[10px] uppercase font-bold rounded"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Reject Modal with presets and note */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs">
          <div className="bg-paper-card border border-paper-line rounded-lg shadow-tactile max-w-lg w-full p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display font-bold text-xl text-ink">Reject Stall Submission</h3>
                <p className="font-body text-xs text-ink-soft mt-1">
                  Notify @{creatorUsername} with a constructive reason so they understand why &quot;{stall.name}&quot; wasn&apos;t approved.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedReasonTag(REJECT_REASONS[0]);
                  setCustomReasonText("");
                }}
                className="p-1 rounded text-ink-muted hover:text-ink hover:bg-paper-dark/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Reason Chips */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-2 font-bold">
                Select Reason Category
              </label>
              <div className="flex flex-wrap gap-2">
                {REJECT_REASONS.map((reason) => {
                  const isSelected = selectedReasonTag === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setSelectedReasonTag(reason)}
                      className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                        isSelected
                          ? "bg-oxblood text-paper font-bold shadow-2xs"
                          : "bg-paper border border-paper-line text-ink hover:border-oxblood/40"
                      }`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Additional Note */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5 font-bold">
                Additional Explanation (Optional)
              </label>
              <textarea
                value={customReasonText}
                onChange={(e) => setCustomReasonText(e.target.value)}
                rows={3}
                placeholder="E.g. Found existing stall 30m away at the library corner, or this address appears to be private residence..."
                className="w-full p-2.5 rounded border border-paper-line bg-paper text-ink font-body text-sm placeholder:text-ink-muted focus:outline-none focus:border-oxblood resize-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-paper-line">
              <button
                type="button"
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedReasonTag(REJECT_REASONS[0]);
                  setCustomReasonText("");
                }}
                disabled={isProcessing}
                className="px-4 py-2 rounded border border-paper-line bg-paper hover:bg-paper-dark text-ink font-mono text-xs uppercase tracking-wider font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={async () => {
                  const finalReason =
                    selectedReasonTag === "Other"
                      ? customReasonText.trim() || "Does not meet community stall guidelines"
                      : customReasonText.trim()
                      ? `${selectedReasonTag}: ${customReasonText.trim()}`
                      : selectedReasonTag;
                  await onStatusChange(stall._id, "rejected", finalReason);
                  setShowRejectModal(false);
                  setSelectedReasonTag(REJECT_REASONS[0]);
                  setCustomReasonText("");
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-oxblood hover:bg-oxblood-dark text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shadow-xs disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
