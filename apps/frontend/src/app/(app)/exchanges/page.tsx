"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  useExchanges,
  useAcceptExchange,
  useDeclineExchange,
  useDropOffExchange,
  usePickupExchange,
  useStartConversation,
} from "@/hooks";
import { useAuthStore } from "@/lib/stores/authStore";
import { useRouter } from "next/navigation";
import { IExchange } from "@booksexchange/shared";
import { ArrowLeftRight, Check, X, MapPin, Loader2, ArrowRight, BookOpen, Clock, PackageCheck, MessageSquare } from "lucide-react";

export default function ExchangesDashboard() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authLoading = useAuthStore((s) => s.isLoading);
  const { mutateAsync: startOrJoinConversation } = useStartConversation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">("incoming");
  const [startingChatId, setStartingChatId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/exchanges");
    }
  }, [authLoading, isAuthenticated, router]);

  const { data: exchanges = [], isLoading } = useExchanges({
    enabled: isAuthenticated && !authLoading,
  });

  const acceptMutation = useAcceptExchange();
  const declineMutation = useDeclineExchange();
  const dropoffMutation = useDropOffExchange();
  const pickupMutation = usePickupExchange();

  const incomingRequests = exchanges.filter((ex) => {
    const sellerId = typeof ex.sellerId === "string" ? ex.sellerId : (ex.sellerId as any)?._id;
    return sellerId === user?._id;
  });

  const outgoingRequests = exchanges.filter((ex) => {
    const buyerId = typeof ex.buyerId === "string" ? ex.buyerId : (ex.buyerId as any)?._id;
    return buyerId === user?._id;
  });

  const displayedExchanges = activeTab === "incoming" ? incomingRequests : outgoingRequests;

  const getStatusBadge = (status: IExchange["status"]) => {
    const styles = {
      Pending: "bg-brass/10 text-brass border-brass/30",
      Accepted: "bg-moss/10 text-moss border-moss/30",
      Declined: "bg-oxblood/10 text-oxblood border-oxblood/30",
      Dropped_Off: "bg-ink/10 text-ink border-ink/30",
      Completed: "bg-moss/20 text-moss-dark border-moss",
      Cancelled: "bg-paper-dark text-ink-muted border-paper-line",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border ${styles[status]}`}>
        {status.replace("_", " ")}
      </span>
    );
  };

  const ActionButton = ({ onClick, label, icon: Icon, loading, variant = "primary" }: any) => (
    <button
      onClick={onClick}
      disabled={loading}
      className={`btn btn-${variant} text-xs font-mono uppercase tracking-wider py-2 flex items-center justify-center gap-2 flex-1`}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
      {label}
    </button>
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-paper py-16 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-oxblood animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-paper py-8 md:py-12">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="mb-8 border-b border-paper-line pb-6">
          <span className="font-mono text-xs tracking-widest uppercase text-moss font-bold inline-flex items-center gap-2 mb-2">
            <ArrowLeftRight className="w-4 h-4" />
            Exchange Desk
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink">Swap Dashboard</h1>
          <p className="font-body text-ink-soft mt-2">Manage your incoming book requests and outgoing point swaps.</p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-paper-line mb-8">
          <button
            onClick={() => setActiveTab("incoming")}
            className={`pb-4 px-2 font-mono text-sm uppercase tracking-wider font-bold transition-colors ${
              activeTab === "incoming" ? "text-oxblood border-b-2 border-oxblood" : "text-ink-muted hover:text-ink"
            }`}
          >
            Incoming Requests ({incomingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab("outgoing")}
            className={`pb-4 px-2 font-mono text-sm uppercase tracking-wider font-bold transition-colors ${
              activeTab === "outgoing" ? "text-oxblood border-b-2 border-oxblood" : "text-ink-muted hover:text-ink"
            }`}
          >
            My Requests ({outgoingRequests.length})
          </button>
        </div>

        {/* List */}
        {displayedExchanges.length === 0 ? (
          <div className="p-16 text-center bg-paper-card border border-dashed border-paper-line rounded-lg">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-ink-muted opacity-50" />
            <h3 className="font-display font-bold text-xl text-ink mb-2">No active exchanges</h3>
            <p className="font-body text-ink-soft text-sm">
              {activeTab === "incoming"
                ? "No one has requested your books yet."
                : "You haven't requested any books recently."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {displayedExchanges.map((ex: any) => {
              const otherUser = activeTab === "incoming" ? ex.buyerId : ex.sellerId;
              const isPending = ex.status === "Pending";
              const isAccepted = ex.status === "Accepted";
              const isDroppedOff = ex.status === "Dropped_Off";

              return (
                <div key={ex._id} className="bg-paper-card border border-paper-line rounded-lg p-5 sm:p-6 shadow-sm">
                  
                  {/* Top Bar */}
                  <div className="flex items-center justify-between border-b border-dashed border-paper-line pb-4 mb-4">
                    {getStatusBadge(ex.status)}
                    <span className="font-mono text-xs text-ink-muted flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(ex.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* Book Info */}
                    <div className="md:col-span-5 flex gap-4">
                      {ex.bookId?.images?.[0] ? (
                        <Image src={ex.bookId.images[0]} alt="" width={80} height={112} className="w-20 h-28 object-cover rounded border border-paper-line shrink-0" />
                      ) : (
                        <div className="w-20 h-28 bg-paper border border-paper-line rounded flex items-center justify-center shrink-0">
                          <BookOpen className="w-8 h-8 text-ink-muted" />
                        </div>
                      )}
                      <div>
                        <Link href={`/books/${ex.bookId?._id}`} className="font-display font-bold text-lg text-ink hover:text-oxblood transition-colors line-clamp-2">
                          {ex.bookId?.title || "Unknown Book"}
                        </Link>
                        <p className="font-display italic text-sm text-ink-soft mb-2">{ex.bookId?.author}</p>
                        <span className="font-mono text-xs font-bold text-brass bg-brass/10 px-2 py-1 rounded">
                          {ex.pointsHeld} Points
                        </span>
                      </div>
                    </div>

                    {/* User Info */}
                    <div className="md:col-span-4 flex flex-col justify-center border-l border-dashed border-paper-line pl-6">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        {activeTab === "incoming" ? "Requested By" : "Owner"}
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-paper-dark flex items-center justify-center overflow-hidden border border-paper-line">
                          {otherUser?.avatarUrl ? (
                            <Image
                              src={otherUser.avatarUrl}
                              alt=""
                              width={40}
                              height={40}
                              className="w-full h-full object-cover"
                              unoptimized={otherUser.avatarUrl.includes("ui-avatars.com") || otherUser.avatarUrl.includes(".svg")}
                            />
                          ) : (
                            <span className="font-display font-bold text-ink">{otherUser?.username?.[0]?.toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <p className="font-body font-bold text-sm text-ink">@{otherUser?.username}</p>
                          <p className="font-mono text-xs text-ink-soft flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {otherUser?.location?.cityName || "Global"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="md:col-span-3 flex flex-col justify-center gap-2">
                      {activeTab === "incoming" && (
                        <>
                          {isPending && (
                            <>
                              <ActionButton
                                onClick={() => acceptMutation.mutate(ex._id)}
                                label="Accept Swap"
                                icon={Check}
                                loading={acceptMutation.isPending}
                              />
                              <ActionButton
                                onClick={() => declineMutation.mutate(ex._id)}
                                label="Decline"
                                icon={X}
                                variant="ghost"
                                loading={declineMutation.isPending}
                              />
                            </>
                          )}
                          {isAccepted && (
                            <ActionButton
                              onClick={() => dropoffMutation.mutate(ex._id)}
                              label="Mark Dropped Off"
                              icon={PackageCheck}
                              loading={dropoffMutation.isPending}
                            />
                          )}
                        </>
                      )}

                      {activeTab === "outgoing" && (
                        <>
                          {isDroppedOff && (
                            <ActionButton
                              onClick={() => pickupMutation.mutate(ex._id)}
                              label="Confirm Pick Up"
                              icon={Check}
                              loading={pickupMutation.isPending}
                            />
                          )}
                          {!isDroppedOff && !isPending && ex.status !== "Completed" && ex.status !== "Declined" && (
                            <p className="font-mono text-xs text-center text-ink-muted px-2">
                              Waiting for seller to drop off book...
                            </p>
                          )}
                          {isPending && (
                            <p className="font-mono text-xs text-center text-ink-muted px-2">
                              Waiting for seller to accept request...
                            </p>
                          )}
                        </>
                      )}

                      {/* Message User Button */}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            setStartingChatId(ex._id as string);
                            const convo = await startOrJoinConversation({
                              recipientId: otherUser._id,
                              bookId: (ex.bookId as any)?._id,
                            });
                            router.push(`/chat/${convo._id}`);
                          } catch (error) {
                            console.error("Failed to start chat", error);
                          } finally {
                            setStartingChatId(null);
                          }
                        }}
                        disabled={startingChatId === ex._id}
                        className="btn btn-ghost text-xs font-mono uppercase tracking-wider py-2 flex items-center justify-center gap-2 w-full mt-2 border border-paper-line hover:border-ink/20 disabled:opacity-50"
                      >
                        {startingChatId === ex._id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <>
                            Message User
                            <MessageSquare className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
