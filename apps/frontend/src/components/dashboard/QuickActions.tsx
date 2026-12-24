import React from "react";
import Link from "next/link";
import { BookOpen, PlusCircle, ArrowLeftRight, MapPin } from "lucide-react";

const ACTIONS = [
  { label: "Browse Books", href: "/books", icon: BookOpen, description: "Explore the catalogue" },
  { label: "List a Book", href: "/books/new", icon: PlusCircle, description: "Add to the library" },
  { label: "My Exchanges", href: "/exchanges", icon: ArrowLeftRight, description: "Track your swaps" },
  { label: "Exchange Stalls", href: "/stalls", icon: MapPin, description: "Find nearby stalls" },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {ACTIONS.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className="group bg-paper-card border border-paper-line rounded-lg p-4 flex flex-col items-center text-center gap-2.5 hover:border-oxblood hover:shadow-card transition-all duration-200"
        >
          <div className="w-11 h-11 rounded-full bg-paper border border-paper-line flex items-center justify-center text-ink-soft group-hover:text-oxblood group-hover:border-oxblood/40 transition-colors">
            <action.icon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-body text-sm font-bold text-ink group-hover:text-oxblood transition-colors">
              {action.label}
            </p>
            <p className="font-mono text-[10px] text-ink-muted uppercase tracking-wider mt-0.5">
              {action.description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
