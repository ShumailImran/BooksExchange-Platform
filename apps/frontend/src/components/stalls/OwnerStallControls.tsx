"use client";

import React, { useState } from "react";
import { IExchangePoint, IStallTiming } from "@/types";
import { updateMyExchangePoint } from "@/lib/api/exchangePoints";
import { TimingPicker } from "./TimingPicker";
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Settings2,
  X,
} from "lucide-react";

interface OwnerStallControlsProps {
  stall: IExchangePoint;
  onStallUpdated: (updatedStall: IExchangePoint) => void;
}

export function OwnerStallControls({ stall, onStallUpdated }: OwnerStallControlsProps) {
  const [isTemporarilyClosed, setIsTemporarilyClosed] = useState<boolean>(
    Boolean(stall.isTemporarilyClosed)
  );
  const [closureNotice, setClosureNotice] = useState<string>(stall.closureNotice || "");
  
  const [isEditingHours, setIsEditingHours] = useState(false);
  const [currentTiming, setCurrentTiming] = useState<IStallTiming | undefined>(stall.timing);
  const [currentFormattedHours, setCurrentFormattedHours] = useState<string>(
    stall.openingHours || ""
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Toggle open / temporarily closed
  const handleToggleEmergencyStatus = async (closed: boolean) => {
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await updateMyExchangePoint(stall._id, {
        isTemporarilyClosed: closed,
        closureNotice: closed ? (closureNotice || "Temporarily closed due to unforeseen circumstances.") : "",
      });
      setIsTemporarilyClosed(closed);
      onStallUpdated(res.exchangePoint);
      setSuccessMsg(closed ? "Stall marked as Temporarily Closed." : "Stall reopened successfully!");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update stall status.");
    } finally {
      setIsSaving(false);
    }
  };

  // Save closure notice text update
  const handleSaveNotice = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const res = await updateMyExchangePoint(stall._id, {
        isTemporarilyClosed: true,
        closureNotice,
      });
      onStallUpdated(res.exchangePoint);
      setSuccessMsg("Closure notice updated!");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to save notice.");
    } finally {
      setIsSaving(false);
    }
  };

  // Save new operating hours
  const handleSaveHours = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const res = await updateMyExchangePoint(stall._id, {
        timing: currentTiming,
        openingHours: currentFormattedHours,
      });
      onStallUpdated(res.exchangePoint);
      setIsEditingHours(false);
      setSuccessMsg("Stall operating hours updated successfully!");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to save operating hours.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-paper-card border-2 border-oxblood/30 rounded-lg p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-paper-line">
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-oxblood" />
          <h3 className="font-display font-bold text-base text-ink">
            Owner Stall Controls
          </h3>
          <span className="text-[11px] font-mono bg-oxblood/10 text-oxblood px-2 py-0.5 rounded font-bold uppercase">
            Keeper Actions
          </span>
        </div>

        {isSaving && (
          <span className="text-xs font-mono text-ink-muted flex items-center gap-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-oxblood" /> Saving changes...
          </span>
        )}
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="p-2.5 bg-oxblood/10 border border-oxblood/30 rounded text-xs font-mono text-oxblood flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-2.5 bg-moss/10 border border-moss/30 rounded text-xs font-mono text-moss-dark flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Emergency Status Switch */}
      <div className="p-3.5 bg-paper rounded border border-paper-line space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink block">
              Operating Availability
            </span>
            <span className="text-xs font-body text-ink-soft">
              {isTemporarilyClosed
                ? "Your stall is currently marked as Temporarily Closed."
                : "Your stall is marked as Open & Active for visitors."}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleToggleEmergencyStatus(false)}
              className={`px-3 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                !isTemporarilyClosed
                  ? "bg-moss text-paper shadow-xs"
                  : "bg-paper-dark/50 text-ink-muted hover:text-ink"
              }`}
            >
              🟢 Open
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleToggleEmergencyStatus(true)}
              className={`px-3 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                isTemporarilyClosed
                  ? "bg-oxblood text-paper shadow-xs"
                  : "bg-paper-dark/50 text-ink-muted hover:text-ink"
              }`}
            >
              🔴 Closed
            </button>
          </div>
        </div>

        {/* Temporary Closure Notice Form */}
        {isTemporarilyClosed && (
          <div className="pt-2 border-t border-dashed border-paper-line space-y-2">
            <label className="block text-[11px] font-mono font-bold text-oxblood uppercase flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> Temporary Closure Reason (Visible to Public)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={closureNotice}
                onChange={(e) => setClosureNotice(e.target.value)}
                placeholder="e.g. Under shelf maintenance today, reopening tomorrow at 10 AM"
                className="flex-1 bg-paper-card border border-paper-line rounded px-3 py-1.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood/50"
              />
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveNotice}
                className="px-3 py-1.5 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase font-bold transition-colors shrink-0 disabled:opacity-50"
              >
                Save Notice
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Operating Timings Adjustment */}
      <div className="p-3.5 bg-paper rounded border border-paper-line">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink block flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-oxblood" /> Operating Schedule
            </span>
            <span className="text-xs font-mono text-ink-soft">
              Current: {stall.openingHours || "Not specified"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingHours(!isEditingHours)}
            className="px-3 py-1.5 rounded border border-paper-line hover:border-ink/40 text-xs font-mono uppercase font-bold text-ink transition-colors flex items-center gap-1"
          >
            {isEditingHours ? <><X className="w-3 h-3"/> Close</> : "Change Timings"}
          </button>
        </div>

        {isEditingHours && (
          <div className="mt-3 pt-3 border-t border-paper-line space-y-3">
            <TimingPicker
              initialTiming={stall.timing}
              initialRawHours={stall.openingHours}
              onChange={(timing, formatted) => {
                setCurrentTiming(timing);
                setCurrentFormattedHours(formatted);
              }}
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditingHours(false)}
                className="px-3 py-1.5 text-xs font-mono text-ink-soft hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveHours}
                className="px-4 py-1.5 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase font-bold transition-colors shadow-xs disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save New Hours"}
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
