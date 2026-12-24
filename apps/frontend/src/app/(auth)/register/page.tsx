"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { RegisterSuccessCard } from "@/components/auth/RegisterSuccessCard";

function RegisterContent() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  if (registeredEmail) {
    return (
      <RegisterSuccessCard email={registeredEmail} redirect={redirect} />
    );
  }

  return (
    <RegisterForm
      onSuccess={(email) => setRegisteredEmail(email)}
      redirect={redirect}
    />
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-oxblood" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
