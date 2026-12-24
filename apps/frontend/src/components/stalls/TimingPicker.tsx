"use client";

import React, { useState, useEffect } from "react";
import { IStallTiming } from "@/types";
import { Clock, Calendar, Check } from "lucide-react";

interface TimingPickerProps {
  initialTiming?: IStallTiming;
  initialRawHours?: string;
  onChange: (timing: IStallTiming, formattedString: string) => void;
}

const ALL_DAYS = [
  { key: "Mon", label: "Monday" },
  { key: "Tue", label: "Tuesday" },
  { key: "Wed", label: "Wednesday" },
  { key: "Thu", label: "Thursday" },
  { key: "Fri", label: "Friday" },
  { key: "Sat", label: "Saturday" },
  { key: "Sun", label: "Sunday" },
];

function format12h(time24: string): string {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  const h = parseInt(hStr, 10);
  if (isNaN(h)) return time24;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${mStr || "00"} ${ampm}`;
}

export function TimingPicker({ initialTiming, onChange }: TimingPickerProps) {
  const [dayOption, setDayOption] = useState<"everyday" | "weekdays" | "weekends" | "custom">(
    initialTiming?.days || "everyday"
  );
  const [customDays, setCustomDays] = useState<string[]>(
    initialTiming?.customDays || ["Mon", "Wed", "Fri"]
  );
  const [fromTime, setFromTime] = useState<string>(initialTiming?.from || "09:00");
  const [toTime, setToTime] = useState<string>(initialTiming?.to || "18:00");

  const buildSummaryString = (
    days: "everyday" | "weekdays" | "weekends" | "custom",
    selectedCustomDays: string[],
    from: string,
    to: string
  ): string => {
    let dayLabel = "Everyday";
    if (days === "weekdays") dayLabel = "Mon – Fri";
    else if (days === "weekends") dayLabel = "Sat – Sun";
    else if (days === "custom") {
      dayLabel = selectedCustomDays.length > 0 ? selectedCustomDays.join(", ") : "Selected Days";
    }

    const fromFormatted = format12h(from);
    const toFormatted = format12h(to);
    return `${dayLabel}: ${fromFormatted} – ${toFormatted}`;
  };

  useEffect(() => {
    const formatted = buildSummaryString(dayOption, customDays, fromTime, toTime);
    onChange(
      {
        days: dayOption,
        customDays: dayOption === "custom" ? customDays : undefined,
        from: fromTime,
        to: toTime,
      },
      formatted
    );
  }, [dayOption, customDays, fromTime, toTime]);

  const toggleCustomDay = (dayKey: string) => {
    setCustomDays((prev) =>
      prev.includes(dayKey) ? prev.filter((d) => d !== dayKey) : [...prev, dayKey]
    );
  };

  const summary = buildSummaryString(dayOption, customDays, fromTime, toTime);

  return (
    <div className="space-y-4 bg-paper/60 p-4 rounded-md border border-paper-line">
      
      {/* Day Selection (Radio Buttons) */}
      <div>
        <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-oxblood" /> Operating Days
        </label>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: "everyday", title: "Everyday", subtitle: "Mon – Sun" },
            { id: "weekdays", title: "Weekdays", subtitle: "Mon – Fri" },
            { id: "weekends", title: "Weekends", subtitle: "Sat – Sun" },
            { id: "custom", title: "Custom", subtitle: "Pick days" },
          ].map((option) => {
            const isSelected = dayOption === option.id;
            return (
              <label
                key={option.id}
                className={`cursor-pointer relative flex flex-col p-3 rounded border text-left transition-all ${
                  isSelected
                    ? "bg-paper-card border-oxblood shadow-xs ring-1 ring-oxblood/30"
                    : "bg-paper/40 border-paper-line hover:border-ink/30"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold ${isSelected ? "text-oxblood" : "text-ink"}`}>
                    {option.title}
                  </span>
                  <input
                    type="radio"
                    name="operatingDays"
                    value={option.id}
                    checked={isSelected}
                    onChange={() => setDayOption(option.id as any)}
                    className="accent-oxblood w-3.5 h-3.5"
                  />
                </div>
                <span className="text-[11px] font-mono text-ink-muted">{option.subtitle}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Custom Days Checkbox Pills (shown only if 'custom' is selected) */}
      {dayOption === "custom" && (
        <div className="p-3 bg-paper-card rounded border border-paper-line space-y-2">
          <p className="text-[11px] font-mono text-ink-soft">Select active stall days:</p>
          <div className="flex flex-wrap gap-1.5">
            {ALL_DAYS.map((day) => {
              const active = customDays.includes(day.key);
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => toggleCustomDay(day.key)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors flex items-center gap-1 ${
                    active
                      ? "bg-oxblood text-paper border border-oxblood"
                      : "bg-paper text-ink-soft border border-paper-line hover:border-ink/40"
                  }`}
                >
                  {active && <Check className="w-3 h-3" />}
                  {day.key}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Time Range: 2 Native Entries (From -> To) */}
      <div>
        <label className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-oxblood" /> Operating Hours
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-[11px] font-mono text-ink-soft mb-1">Opens at (From):</span>
            <input
              type="time"
              value={fromTime}
              required
              onChange={(e) => setFromTime(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:border-oxblood/50"
            />
          </div>

          <div>
            <span className="block text-[11px] font-mono text-ink-soft mb-1">Closes at (To):</span>
            <input
              type="time"
              value={toTime}
              required
              onChange={(e) => setToTime(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:border-oxblood/50"
            />
          </div>
        </div>
      </div>

      {/* Live Preview Badge */}
      <div className="pt-2 border-t border-dashed border-paper-line flex items-center justify-between">
        <span className="text-[11px] font-mono text-ink-muted">Preview:</span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-paper-card border border-paper-line text-xs font-mono font-bold text-ink shadow-xs">
          <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
          {summary}
        </span>
      </div>

    </div>
  );
}
