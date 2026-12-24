"use client";

import React, { useState } from "react";
import { useUpdateSecurity } from "@/hooks";
import { changePasswordSchema } from "@/lib/validators/auth";
import { ShieldCheck, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export function SecuritySettingsCard() {
  const { mutateAsync: updateSecurityMutation, isPending } = useUpdateSecurity();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const validate = () => {
    const parseResult = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!parseResult.success) {
      const errors: Record<string, string> = {};
      for (const issue of parseResult.error.issues) {
        const field = issue.path[0] as string;
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      return false;
    }

    setFieldErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) {
      return;
    }

    try {
      const res = await updateSecurityMutation({ currentPassword, newPassword });
      toast.success(res?.message || "Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFieldErrors({});
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message || err.message || "Failed to update password.";
      setGeneralError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleClear = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFieldErrors({});
    setGeneralError(null);
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div
      id="security"
      className="bg-paper-card border border-paper-line rounded-lg p-6 sm:p-8 shadow-card space-y-6 scroll-mt-8"
    >
      <div className="border-b border-paper-line pb-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-oxblood" />
          Security & Password
        </h2>
        <p className="font-body text-ink-soft text-sm mt-1">
          Must be at least 8 characters with at least one uppercase letter and one number.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {generalError && (
          <div className="flex items-center gap-3 p-4 bg-status-pickup text-oxblood-base border border-oxblood/30 rounded-md">
            <AlertCircle className="w-5 h-5 shrink-0 text-oxblood" />
            <p className="text-sm font-body font-medium">{generalError}</p>
          </div>
        )}

        <div className="space-y-5">
          {/* Current Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="currentPassword"
              className="block text-sm font-medium font-body text-ink-base"
            >
              Current Password
            </label>
            <div className="relative">
              <input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  clearFieldError("currentPassword");
                }}
                className={`form-input pr-10 ${fieldErrors.currentPassword ? "form-input-error" : ""}`}
                placeholder="Enter your existing password"
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                tabIndex={-1}
                aria-label={showCurrentPassword ? "Hide password" : "Show password"}
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.currentPassword && (
              <p className="text-xs font-body text-oxblood mt-1">{fieldErrors.currentPassword}</p>
            )}
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="newPassword"
              className="block text-sm font-medium font-body text-ink-base"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  clearFieldError("newPassword");
                }}
                className={`form-input pr-10 ${fieldErrors.newPassword ? "form-input-error" : ""}`}
                placeholder="Min. 8 characters, 1 uppercase, 1 number"
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                tabIndex={-1}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.newPassword && (
              <p className="text-xs font-body text-oxblood mt-1">{fieldErrors.newPassword}</p>
            )}
          </div>

          {/* Confirm New Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium font-body text-ink-base"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError("confirmPassword");
                }}
                className={`form-input pr-10 ${fieldErrors.confirmPassword ? "form-input-error" : ""}`}
                placeholder="Re-enter your new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                tabIndex={-1}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-xs font-body text-oxblood mt-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-paper-line flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClear}
            disabled={isPending || (!currentPassword && !newPassword && !confirmPassword)}
            className="btn btn-ghost disabled:opacity-50"
          >
            Clear
          </button>
          <button type="submit" disabled={isPending} className="btn btn-primary">
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Updating Password...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
