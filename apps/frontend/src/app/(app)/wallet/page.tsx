"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { useDashboardStats, useWalletTransactions } from "@/hooks";
import { IDashboardStats, IPointTransaction } from "@/types";
import { Loader2, Coins, CreditCard } from "lucide-react";

import { WalletHeader } from "@/components/wallet/WalletHeader";
import { WalletStats } from "@/components/wallet/WalletStats";
import { TransactionHistory } from "@/components/wallet/TransactionHistory";
import { TopUpModal } from "@/components/wallet/TopUpModal";

function WalletContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentStatus = searchParams.get("payment");
  const paymentPoints = searchParams.get("points");
  const sessionId = searchParams.get("session_id");

  const { isAuthenticated, isLoading: authLoading, user, updatePoints } = useAuthStore();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useDashboardStats({
    enabled: isAuthenticated && !authLoading,
  });

  const {
    data: txData,
    isLoading: txLoading,
    isError: txError,
    refetch: refetchTransactions,
  } = useWalletTransactions();

  const transactions = txData?.transactions ?? [];
  const isLoading = (statsLoading || txLoading) && !stats;
  const error = statsError || txError ? "Failed to load wallet data." : null;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  const refreshWallet = useCallback(async () => {
    const [freshStats, freshTxs] = await Promise.all([
      refetchStats(),
      refetchTransactions(),
    ]);

    const currentUser = useAuthStore.getState().user;
    if (currentUser && freshStats.data) {
      const { fetchCurrentUser } = await import("@/lib/api/auth");
      const { user: freshUser } = await fetchCurrentUser();
      if (freshUser?.pointsBalance !== undefined) {
        updatePoints(freshUser.pointsBalance);
      }
    }
    return { transactions: freshTxs.data?.transactions ?? [] };
  }, [refetchStats, refetchTransactions, updatePoints]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (paymentStatus === "success" && sessionId && transactions.length > 0) {
      const isConfirmed = transactions.some(
        (tx) => tx.reason === "points_purchased" && tx.stripeSessionId === sessionId
      );
      if (isConfirmed) {
        setPaymentConfirmed(true);
        setIsProcessingPayment(false);
      } else {
        setIsProcessingPayment(true);
      }
    }
  }, [paymentStatus, sessionId, transactions]);

  // Reactive Payment Confirmation: Bounded Backoff Polling
  // Stops immediately upon credit confirmation via session ID match.
  useEffect(() => {
    if (paymentStatus !== "success" || paymentConfirmed) return;

    let isMounted = true;

    // Bounded backoff polling ticks (1s, 2s, 3s, 5s, 5s)
    const delays = [1000, 2000, 3000, 5000, 5000];
    let attempt = 0;

    const poll = async () => {
      if (!isMounted || attempt >= delays.length) {
        if (isMounted) setIsProcessingPayment(false);
        return;
      }

      const delay = delays[attempt++];
      await new Promise((resolve) => setTimeout(resolve, delay));
      if (!isMounted) return;

      try {
        const { transactions: freshTxs } = await refreshWallet();
        if (!isMounted) return;

        // Match by exact session ID; never auto-confirm without one
        const isThisPaymentConfirmed = sessionId
          ? freshTxs.some(
              (tx) => tx.reason === "points_purchased" && tx.stripeSessionId === sessionId
            )
          : false;

        if (isThisPaymentConfirmed) {
          setPaymentConfirmed(true);
          setIsProcessingPayment(false);
          return; // Stop polling immediately upon confirmation!
        }
      } catch {
        // Continue to next tick
      }

      poll();
    };

    poll();

    return () => {
      isMounted = false;
    };
  }, [paymentStatus, paymentConfirmed, sessionId, refreshWallet]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-paper py-16 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-paper py-16 flex items-center justify-center">
        <div className="text-center text-oxblood">
          <p>{error || "Unable to load wallet"}</p>
          <button onClick={() => window.location.reload()} className="mt-4 btn btn-primary text-sm">Retry</button>
        </div>
      </div>
    );
  }

  const currentBalance = user?.pointsBalance || 0;

  return (
    <div className="min-h-screen bg-paper py-8 md:py-12 relative">
      <div className="wrap max-w-[1180px] space-y-8">

        {/* Payment Status Alerts */}
        {paymentStatus === "success" && (
          isProcessingPayment ? (
            <div className="bg-brass/10 border border-brass/30 text-brass-dark px-4 py-3 rounded-md flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-brass shrink-0" />
              <p className="font-body text-sm font-medium">
                Confirming points credit with Stripe... Your balance will update automatically once verified.
              </p>
            </div>
          ) : paymentConfirmed ? (
            <div className="bg-moss/10 border border-moss/20 text-moss px-4 py-3 rounded-md flex items-center gap-2">
              <Coins className="w-5 h-5 shrink-0" />
              <p className="font-body text-sm font-medium">
                Payment confirmed! {paymentPoints ? `${paymentPoints} points` : "Your points"} have been credited to your wallet.
              </p>
            </div>
          ) : (
            <div className="bg-moss/10 border border-moss/20 text-moss px-4 py-3 rounded-md flex items-center gap-2">
              <Coins className="w-5 h-5 shrink-0" />
              <p className="font-body text-sm font-medium">
                Payment received by Stripe. If your points balance hasn&apos;t refreshed yet, it is being processed in the background.
              </p>
            </div>
          )
        )}

        {paymentStatus === "cancelled" && (
          <div className="bg-oxblood/10 border border-oxblood/20 text-oxblood px-4 py-3 rounded-md flex items-center gap-2">
            <CreditCard className="w-5 h-5 shrink-0" />
            <p className="font-body text-sm font-medium">Payment cancelled. Your account has not been charged.</p>
          </div>
        )}

        {/* Header Section */}
        <WalletHeader onTopUpClick={() => setIsModalOpen(true)} />

        {/* Stats Grid */}
        <WalletStats currentBalance={currentBalance} stats={stats} />

        {/* Transaction History */}
        <TransactionHistory transactions={transactions} />

      </div>

      {/* Popups */}
      <TopUpModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

export default function WalletPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-paper py-16 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
      </div>
    }>
      <WalletContent />
    </Suspense>
  );
}


