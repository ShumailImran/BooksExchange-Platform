import React, { useEffect } from "react";
import { X, AlertTriangle, Info } from "lucide-react";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  type?: "confirm" | "alert"; // "alert" hides the cancel button
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = false,
  type = "confirm"
}: ConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-paper border border-paper-line rounded-2xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-paper-line bg-paper-card">
          <h2 id="confirm-modal-title" className="font-display text-xl font-bold text-ink flex items-center gap-2">
            {isDestructive ? (
              <AlertTriangle className="w-5 h-5 text-oxblood" />
            ) : (
              <Info className="w-5 h-5 text-moss" />
            )}
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-ink-soft hover:text-oxblood transition-colors rounded-full p-1.5 hover:bg-oxblood/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 font-body text-ink-soft">
          {message}
        </div>

        {/* Actions */}
        <div className="p-5 pt-0 flex items-center justify-end gap-3">
          {type === "confirm" && (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg font-body font-medium text-ink-soft hover:text-ink hover:bg-paper-dark transition-colors"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-5 py-2 rounded-lg font-body font-medium transition-colors ${
              isDestructive
                ? "bg-oxblood text-paper hover:bg-oxblood-hover shadow-sm"
                : "bg-brass text-paper hover:bg-brass-dark shadow-sm"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
