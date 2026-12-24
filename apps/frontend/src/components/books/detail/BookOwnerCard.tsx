import React from "react";
import Image from "next/image";
import { MapPin, Pencil, Trash2 } from "lucide-react";

interface BookOwnerCardProps {
  ownerName: string;
  ownerAvatar?: string | null;
  ownerLocation: string;
  isOwner: boolean;
  isAvailable: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function BookOwnerCard({
  ownerName,
  ownerAvatar,
  ownerLocation,
  isOwner,
  isAvailable,
  onEdit,
  onDelete,
}: BookOwnerCardProps) {
  return (
    <div className="space-y-3">
      {/* Current Holder Profile Badge */}
      <div className="flex items-center justify-between gap-4 p-3.5 bg-paper rounded-md border border-paper-line">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center font-display font-bold text-ink overflow-hidden shrink-0">
            {ownerAvatar ? (
              <Image
                src={ownerAvatar}
                alt={ownerName}
                width={40}
                height={40}
                className="w-full h-full object-cover"
                unoptimized={ownerAvatar.includes("ui-avatars.com") || ownerAvatar.includes(".svg")}
              />
            ) : (
              ownerName.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <span className="font-mono text-[11px] text-ink-muted uppercase tracking-wider block">
              Current Book Holder
            </span>
            <span className="font-body font-bold text-sm text-ink">{ownerName}</span>
          </div>
        </div>

        <div className="text-right">
          <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-soft">
            <MapPin className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            {ownerLocation}
          </span>
        </div>
      </div>

      {/* Owner Management Controls */}
      {isOwner && isAvailable && (
        <div className="space-y-2 pt-1" role="group" aria-label="Book listing owner actions">
          <button
            onClick={onEdit}
            className="w-full btn btn-primary text-sm font-semibold py-3 flex items-center justify-center gap-2 shadow-sm"
            aria-label="Edit this book listing"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
            Edit Book Listing
          </button>
          <button
            onClick={onDelete}
            className="w-full py-2.5 px-4 rounded border border-oxblood/40 text-oxblood hover:bg-oxblood/10 font-mono text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-2"
            aria-label="Delete and remove this book listing from catalogue"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            Delete & Remove from Catalogue
          </button>
        </div>
      )}
    </div>
  );
}
