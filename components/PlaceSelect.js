"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, MapPin, Navigation } from "lucide-react";
import { PLACES } from "@/lib/places";

export default function PlaceSelect({
  label,
  placeholder,
  value,
  onChange,
  disabledOption,
  icon = "pin",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);

  const Icon = icon === "start" ? Navigation : MapPin;

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="w-full h-14 px-4 rounded-2xl bg-surface border border-divider flex items-center justify-between gap-3 text-left transition-colors hover:border-lime/50 disabled:opacity-60"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-8 h-8 rounded-full bg-surface-elevated flex items-center justify-center shrink-0 text-lime">
            <Icon className="w-4 h-4" />
          </span>
          <span
            className={`truncate text-sm font-medium ${
              value ? "text-ink" : "text-grey-text"
            }`}
          >
            {value || placeholder || label}
          </span>
        </div>
        <ChevronDown className="w-4 h-4 text-grey-text shrink-0" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-surface border-t sm:border border-divider rounded-t-3xl sm:rounded-3xl p-5 pb-8 sm:pb-6 max-h-[80vh] flex flex-col animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-divider mx-auto mb-4 sm:hidden" />
            <h3 className="text-lg font-bold text-ink mb-3">{label}</h3>

            <div className="overflow-y-auto space-y-1 pr-1">
              {PLACES.map((place) => {
                const isSelected = value === place;
                const isDisabled = disabledOption === place;
                return (
                  <button
                    key={place}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      onChange(place);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3.5 rounded-2xl text-left transition-colors ${
                      isSelected
                        ? "bg-surface-elevated text-ink font-semibold"
                        : isDisabled
                        ? "opacity-40 cursor-not-allowed text-grey-text"
                        : "text-ink hover:bg-surface-elevated/70"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-lime shrink-0" />
                      <span className="text-sm">{place}</span>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-lime shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
