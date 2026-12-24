"use client";

import React, { useState, useEffect } from "react";
import { useUpdatePreferences } from "@/hooks";
import { Bell, ArrowLeftRight, MessageSquare, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface PreferencesSettingsCardProps {
  initialPreferences?: {
    notifyOnExchange?: boolean;
    notifyOnMessage?: boolean;
  };
}

export function PreferencesSettingsCard({ initialPreferences }: PreferencesSettingsCardProps) {
  const { mutateAsync: updatePrefsMutation, isPending } = useUpdatePreferences();

  const savedExchange = initialPreferences?.notifyOnExchange ?? true;
  const savedMessage = initialPreferences?.notifyOnMessage ?? true;

  const [notifyOnExchange, setNotifyOnExchange] = useState(savedExchange);
  const [notifyOnMessage, setNotifyOnMessage] = useState(savedMessage);
  const [error, setError] = useState<string | null>(null);

  // Sync state whenever initialPreferences changes from cache
  useEffect(() => {
    if (initialPreferences) {
      setNotifyOnExchange(initialPreferences.notifyOnExchange ?? true);
      setNotifyOnMessage(initialPreferences.notifyOnMessage ?? true);
    }
  }, [initialPreferences?.notifyOnExchange, initialPreferences?.notifyOnMessage]);

  const hasChanged =
    notifyOnExchange !== savedExchange || notifyOnMessage !== savedMessage;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanged) {
      return;
    }

    setError(null);

    try {
      await updatePrefsMutation({ notifyOnExchange, notifyOnMessage });
      toast.success("Notification preferences saved successfully!");
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message || err.message || "Failed to update preferences.";
      setError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleReset = () => {
    setNotifyOnExchange(savedExchange);
    setNotifyOnMessage(savedMessage);
    setError(null);
  };

  return (
    <div
      id="preferences"
      className="bg-paper-card border border-paper-line rounded-lg p-6 md:p-8 shadow-card space-y-6 scroll-mt-8"
    >
      <div className="border-b border-paper-line pb-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
          <Bell className="w-5 h-5 text-oxblood" />
          Notification Preferences
        </h2>
        <p className="font-body text-ink-soft text-sm mt-1">
          Control how and when you receive real-time alerts about book swaps, messages, and stalls.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-4 bg-status-pickup text-oxblood-base border border-oxblood/30 rounded-md">
            <AlertCircle className="w-5 h-5 shrink-0 text-oxblood" />
            <p className="text-sm font-body font-medium">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {/* Exchange Requests */}
          <div className="flex items-center justify-between p-4 sm:p-5 border border-paper-line rounded-lg bg-paper/40 hover:bg-paper/70 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-paper-dark border border-paper-line rounded text-ink shrink-0 mt-0.5">
                <ArrowLeftRight className="w-5 h-5 text-oxblood" />
              </div>
              <div>
                <h3 className="font-display font-bold text-ink text-base">
                  Exchange Requests & Status Updates
                </h3>
                <p className="text-sm font-body text-ink-soft mt-0.5">
                  Receive notifications when someone requests your books, accepts a swap, or updates an exchange step.
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer ml-4 shrink-0 select-none">
              <input
                type="checkbox"
                className="sr-only peer outline-none focus:outline-none"
                checked={notifyOnExchange}
                onChange={(e) => setNotifyOnExchange(e.target.checked)}
              />
              <div className="w-11 h-6 bg-paper-dark border border-paper-line rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-paper-card after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper-card after:border-paper-line after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-moss peer-checked:border-moss peer-focus-visible:ring-2 peer-focus-visible:ring-moss peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper-card"></div>
            </label>
          </div>

          {/* Direct Messages */}
          <div className="flex items-center justify-between p-4 sm:p-5 border border-paper-line rounded-lg bg-paper/40 hover:bg-paper/70 transition-colors">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-paper-dark border border-paper-line rounded text-ink shrink-0 mt-0.5">
                <MessageSquare className="w-5 h-5 text-moss" />
              </div>
              <div>
                <h3 className="font-display font-bold text-ink text-base">
                  Direct Reader Messages
                </h3>
                <p className="text-sm font-body text-ink-soft mt-0.5">
                  Receive alerts when other community members send you direct messages regarding books or stalls.
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer ml-4 shrink-0 select-none">
              <input
                type="checkbox"
                className="sr-only peer outline-none focus:outline-none"
                checked={notifyOnMessage}
                onChange={(e) => setNotifyOnMessage(e.target.checked)}
              />
              <div className="w-11 h-6 bg-paper-dark border border-paper-line rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-paper-card after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper-card after:border-paper-line after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-moss peer-checked:border-moss peer-focus-visible:ring-2 peer-focus-visible:ring-moss peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper-card"></div>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-paper-line flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={isPending || !hasChanged}
            className="btn btn-ghost disabled:opacity-50"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={isPending || !hasChanged}
            className="btn btn-primary disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Saving Preferences...
              </>
            ) : (
              "Save Preferences"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
