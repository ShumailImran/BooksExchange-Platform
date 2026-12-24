"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUpdateProfile } from "@/hooks";
import { AuthUser } from "@/lib/api/auth";
import { uploadAvatarImage, UpdateProfilePayload } from "@/lib/api/users";
import { Loader2, Camera, X, User } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface SettingsFormProps {
  initialData?: AuthUser & { bio?: string };
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB

export function SettingsForm({ initialData }: SettingsFormProps) {
  const router = useRouter();
  const { mutateAsync: updateProfile, isPending } = useUpdateProfile();

  const [username, setUsername] = useState(initialData?.username || "");
  const [bio, setBio] = useState(initialData?.bio || "");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>(initialData?.avatarUrl || "");
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Initialize form state once when initialData becomes available, avoiding overwriting in-progress edits
  const hasInitializedRef = useRef(false);
  useEffect(() => {
    if (initialData && !hasInitializedRef.current) {
      setUsername(initialData.username || "");
      setBio(initialData.bio || "");
      setAvatarPreview(initialData.avatarUrl || "");
      hasInitializedRef.current = true;
    }
  }, [initialData]);

  // Clean up object URL on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Instant client-side validation
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error("Invalid file type. Only JPEG, PNG, and WebP images are allowed.");
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error("File size exceeds 1MB limit. Please choose a smaller image.");
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      if (avatarPreview && avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
      setAvatarRemoved(false);
    }
  };

  const handleRemoveAvatar = () => {
    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(null);
    setAvatarPreview("");
    setAvatarRemoved(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: UpdateProfilePayload = { username, bio };

    try {
      if (avatarFile) {
        setIsUploading(true);
        const uploadedUrl = await uploadAvatarImage(avatarFile);
        payload.avatarUrl = uploadedUrl;
      } else if (avatarRemoved) {
        payload.avatarUrl = null;
      }

      await updateProfile(payload);
      toast.success("Profile updated successfully!");
      router.replace("/profile");
      router.refresh();
    } catch (err: any) {
      const msg = err.message || "Failed to update profile";
      toast.error(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const isLoading = isPending || isUploading;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-paper-card border border-paper-line rounded-lg p-6 md:p-8 shadow-card">
      <div className="border-b border-paper-line pb-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
          <User className="w-5 h-5 text-oxblood" />
          Public Profile Details
        </h2>
        <p className="font-body text-ink-soft text-sm mt-1">
          Update your public reader identity, bio, and avatar displayed across exchanges and stalls.
        </p>
      </div>

      {/* Avatar Section */}
      <div className="space-y-4">
        <label className="block text-sm font-medium font-body text-ink-base">
          Profile Picture
        </label>
        <div className="flex items-center gap-6">
          <div className="relative shrink-0">
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`relative w-24 h-24 rounded-full overflow-hidden flex flex-col items-center justify-center group shadow-sm cursor-pointer transition-all ${avatarPreview
                ? "bg-paper-dark border-2 border-paper-line hover:border-paper-line/80"
                : "bg-paper-dark/40 border-2 border-dashed border-paper-line hover:border-ink/40 hover:bg-paper-dark/70"
                }`}
              title={avatarPreview ? "Click to change photo" : "Click to upload photo"}
            >
              {avatarPreview ? (
                <>
                  <Image
                    src={avatarPreview}
                    alt="Avatar Preview"
                    fill
                    sizes="96px"
                    className="object-cover"
                    unoptimized={avatarPreview.startsWith("blob:")}
                  />
                  <div className="absolute inset-0 bg-ink/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-paper bg-ink/80 px-2 py-0.5 rounded shadow-sm">
                      Change
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center p-2 text-center select-none">
                  <Camera className="w-6 h-6 text-ink-muted group-hover:text-ink transition-colors" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink-muted group-hover:text-ink mt-1 transition-colors">
                    Upload
                  </span>
                </div>
              )}
            </div>

            {/* High-contrast, permanently visible oxblood cross badge */}
            {avatarPreview && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveAvatar();
                }}
                className="absolute -top-1.5 -right-1.5 w-8 h-8 z-20 bg-oxblood text-white rounded-full border-2 border-paper-card shadow-md hover:bg-oxblood-dark hover:scale-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                title="Remove photo"
                aria-label="Remove profile photo"
              >
                <X className="w-4 h-4 stroke-[3]" />
              </button>
            )}
          </div>

          <div className="space-y-1">
            {/* <p className="text-xs font-body text-ink-muted leading-relaxed max-w-[240px]">
              Click circle to {avatarPreview ? "change your" : "upload an"} avatar. Supported formats: JPEG, PNG, or WebP up to 1MB.
            </p> */}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              ref={fileInputRef}
              onChange={handleAvatarChange}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Username Field */}
        <div className="space-y-2">
          <label htmlFor="username" className="block text-sm font-medium font-body text-ink-base">
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="form-input"
            required
            minLength={3}
            maxLength={30}
          />
        </div>
      </div>

      {/* Bio Field */}
      <div className="space-y-2">
        <label htmlFor="bio" className="block text-sm font-medium font-body text-ink-base">
          About Me (Bio)
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell others a bit about yourself..."
          className="form-textarea"
          maxLength={500}
        />
      </div>

      {/* Submit Button */}
      <div className="pt-4 border-t border-paper-line flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.replace("/profile")}
          disabled={isLoading}
          className="btn btn-ghost"
        >
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn btn-primary">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          Save Profile
        </button>
      </div>
    </form>
  );
}
