import React from "react";
import { Wallet, Plus } from "lucide-react";

interface WalletHeaderProps {
  onTopUpClick: () => void;
}

export function WalletHeader({ onTopUpClick }: WalletHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-paper-line pb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-moss/10 flex items-center justify-center text-moss">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display font-bold text-2xl text-ink">My Wallet</h1>
          <p className="font-body text-ink-soft text-sm hidden sm:block">Manage your points, view earnings, and top up.</p>
        </div>
      </div>
      <button 
        onClick={onTopUpClick}
        className="btn bg-oxblood text-paper hover:bg-oxblood-dark active:scale-95 shadow-sm hover:shadow flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-wider rounded-md transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Top Up
      </button>
    </div>
  );
}
