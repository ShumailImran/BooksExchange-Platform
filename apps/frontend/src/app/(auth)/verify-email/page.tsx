"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { verifyEmail } from "@/lib/api/auth";
import Link from "next/link";
import { XCircle, Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();

  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const fetchCurrentUser = useAuthStore((state) => state.hydrate);

  const hasAttempted = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage("No verification token provided.");
      return;
    }
    
    if (hasAttempted.current) return;
    hasAttempted.current = true;

    const verify = async () => {
      try {
        const { token: accessToken, user } = await verifyEmail(token);
        // Auto-login the user after verification using the strict flow bypass
        useAuthStore.setState({ user, token: accessToken, isAuthenticated: true });
        const redirect = searchParams.get("redirect");
        if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
          router.push(redirect);
        } else {
          router.push("/books");
        }
      } catch (err: any) {
        setStatus("error");
        setErrorMessage(err?.response?.data?.message || err.message || "Failed to verify email");
      }
    };

    verify();
  }, [token, fetchCurrentUser]);

  return (
    <div className="w-full max-w-md p-8 bg-paper border border-paper-line rounded-lg shadow-sm">
      <div className="text-center">
        {status === "loading" && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-ink animate-spin mb-4" />
            <h2 className="text-xl font-bold font-mono uppercase tracking-wider text-ink mb-2">Verifying Email</h2>
            <p className="text-ink-muted">Please wait while we verify your account...</p>
          </div>
        )}



        {status === "error" && (
          <div className="flex flex-col items-center">
            <XCircle className="w-12 h-12 text-oxblood mb-4" />
            <h2 className="text-xl font-bold font-mono uppercase tracking-wider text-ink mb-2">Verification Failed</h2>
            <p className="text-ink-muted mb-6">{errorMessage}</p>
            <Link
              href="/login"
              className="inline-block w-full py-3 border border-paper-line bg-paper hover:bg-paper-dark text-ink font-mono uppercase font-bold text-sm tracking-wider rounded transition-colors text-center"
            >
              Go to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="w-full max-w-md p-8 bg-paper border border-paper-line rounded-lg shadow-sm text-center">
        <Loader2 className="w-12 h-12 text-ink animate-spin mx-auto mb-4" />
        <h2 className="text-xl font-bold font-mono uppercase tracking-wider text-ink mb-2">Loading</h2>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
