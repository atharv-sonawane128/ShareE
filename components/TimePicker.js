"use client";

import { Clock } from "lucide-react";
import { minutesTo12Hour, timeStringToMinutes } from "@/lib/time";

export default function TimePicker({ id, label, value, onChange }) {
  const mins = timeStringToMinutes(value);
  const formatted12 = mins !== null ? minutesTo12Hour(mins) : "";

  return (
    <div className="flex-1 min-w-0 px-4 py-3">
      <label
        htmlFor={id}
        className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-grey-text mb-1"
      >
        <span>{label}</span>
        {formatted12 && (
          <span className="normal-case tracking-normal font-semibold text-navy/70">
            {formatted12}
          </span>
        )}
      </label>
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-grey-text shrink-0" aria-hidden="true" />
        <input
          id={id}
          type="time"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-sm sm:text-base font-semibold text-ink focus:outline-none"
        />
      </div>
    </div>
  );
}
