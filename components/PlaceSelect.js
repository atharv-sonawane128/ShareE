"use client";

import { ChevronDown, MapPin } from "lucide-react";
import { PLACES } from "@/lib/places";

export default function PlaceSelect({
  id,
  label,
  value,
  onChange,
  variant = "from",
  placeholder = "Select location",
}) {
  return (
    <div className="flex items-center gap-3.5 px-4 py-3.5">
      {variant === "from" ? (
        <span
          className="w-4 h-4 rounded-full border-[3.5px] border-green-dot bg-surface shrink-0"
          aria-hidden="true"
        />
      ) : (
        <MapPin
          className="w-4 h-4 text-amber shrink-0"
          strokeWidth={2.5}
          aria-hidden="true"
        />
      )}

      <div className="flex-1 min-w-0">
        <label
          htmlFor={id}
          className="block text-[11px] font-medium uppercase tracking-wider text-grey-text mb-0.5"
        >
          {label}
        </label>
        <div className="relative flex items-center">
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`w-full appearance-none bg-transparent pr-6 text-sm sm:text-base font-semibold focus:outline-none cursor-pointer ${
              value ? "text-ink" : "text-grey-text font-medium"
            }`}
          >
            <option value="">{placeholder}</option>
            {PLACES.map((place) => (
              <option key={place} value={place} className="text-ink">
                {place}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-grey-text pointer-events-none absolute right-0"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
