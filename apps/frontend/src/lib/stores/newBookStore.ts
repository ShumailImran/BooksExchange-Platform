"use client";

import { create } from "zustand";
import { CreateBookPayload } from "../api/books";

export type BookConditionOption = "New" | "Like New" | "Good" | "Fair" | "Poor";

export interface NewBookFormData {
  // Step 1: Identity
  title: string;
  author: string;
  publishedYear: string;
  language: string;
  // Step 2: Details
  description: string;
  condition: BookConditionOption | "";
  city: string;
  country: string;
  genre: string[];
  tags: string[];
  // Step 3: Images (Cloudinary URLs after upload)
  images: string[];
}

interface NewBookState {
  step: number;                     // 1-4
  form: NewBookFormData;
  errors: Partial<Record<keyof NewBookFormData, string>>;
  isUploading: boolean;
  uploadProgress: number;           // 0-100
  isSubmitting: boolean;
  submitError: string | null;

  // Actions
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setField: <K extends keyof NewBookFormData>(key: K, value: NewBookFormData[K]) => void;
  setErrors: (errors: Partial<Record<keyof NewBookFormData, string>>) => void;
  clearError: (key: keyof NewBookFormData) => void;
  setIsUploading: (uploading: boolean) => void;
  setUploadProgress: (progress: number) => void;
  setIsSubmitting: (submitting: boolean) => void;
  setSubmitError: (error: string | null) => void;
  resetForm: () => void;
  getPayload: () => CreateBookPayload;
}

const INITIAL_FORM: NewBookFormData = {
  title: "",
  author: "",
  publishedYear: "",
  language: "English",
  description: "",
  condition: "",
  city: "",
  country: "",
  genre: [],
  tags: [],
  images: [],
};

export const useNewBookStore = create<NewBookState>((set, get) => ({
  step: 1,
  form: { ...INITIAL_FORM },
  errors: {},
  isUploading: false,
  uploadProgress: 0,
  isSubmitting: false,
  submitError: null,

  setStep: (step) => set({ step }),

  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, 4) })),

  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),

  setField: (key, value) =>
    set((s) => ({
      form: { ...s.form, [key]: value },
      errors: { ...s.errors, [key]: undefined },
    })),

  setErrors: (errors) => set({ errors }),

  clearError: (key) =>
    set((s) => ({ errors: { ...s.errors, [key]: undefined } })),

  setIsUploading: (isUploading) => set({ isUploading }),

  setUploadProgress: (uploadProgress) => set({ uploadProgress }),

  setIsSubmitting: (isSubmitting) => set({ isSubmitting }),

  setSubmitError: (submitError) => set({ submitError }),

  resetForm: () =>
    set({
      step: 1,
      form: { ...INITIAL_FORM },
      errors: {},
      isUploading: false,
      uploadProgress: 0,
      isSubmitting: false,
      submitError: null,
    }),

  getPayload: (): CreateBookPayload => {
    const { form } = get();
    return {
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      condition: form.condition as BookConditionOption,
      genre: form.genre,
      images: form.images,
      publishedYear: form.publishedYear ? parseInt(form.publishedYear, 10) : undefined,
      language: form.language || "English",
      location: {
        city: form.city.trim(),
        country: form.country.trim(),
      },
      tags: form.tags,
    };
  },
}));
