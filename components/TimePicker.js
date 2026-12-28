"use client";

import { useRef } from "react";

const DAYS = ["Today", "Tomorrow"];
const HOURS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const MINUTES = [
  "00",
  "05",
  "10",
  "15",
  "20",
  "25",
  "30",
  "35",
  "40",
  "45",
  "50",
  "55",
];
const PERIODS = ["AM", "PM"];

function WheelColumn({ items, value, onChange, widthClass = "flex-1" }) {
  const listRef = useRef(null);

  return (
    <div
      ref={listRef}
      className={`${widthClass} h-36 overflow-y-auto no-scrollbar snap-y snap-mandatory py-12 flex flex-col items-center`}
    >
      {items.map((item) => {
        const active = item === value;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`snap-center shrink-0 h-11 w-full flex items-center justify-center text-base transition-all ${
              active
                ? "text-ink font-bold text-lg"
                : "text-grey-text/60 font-medium hover:text-grey-text"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

export default function TimePicker({
  day,
  onDayChange,
  hour,
  onHourChange,
  minute,
  onMinuteChange,
  period,
  onPeriodChange,
}) {
  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl bg-surface border border-divider px-3 py-1 overflow-hidden">
        {/* Center selection highlight bar */}
        <div className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 h-11 rounded-xl border border-lime/60 bg-surface-elevated/40" />

        <div className="relative z-10 flex items-center justify-between gap-1">
          <WheelColumn
            items={DAYS}
            value={day}
            onChange={onDayChange}
            widthClass="w-28"
          />
          <WheelColumn
            items={HOURS}
            value={hour}
            onChange={onHourChange}
            widthClass="w-12"
          />
          <span className="text-ink font-bold text-lg pb-0.5">:</span>
          <WheelColumn
            items={MINUTES}
            value={minute}
            onChange={onMinuteChange}
            widthClass="w-12"
          />
          <WheelColumn
            items={PERIODS}
            value={period}
            onChange={onPeriodChange}
            widthClass="w-14"
          />
        </div>
      </div>

      <p className="text-center text-sm font-semibold text-ink">
        {day} · {hour}:{minute} {period}
      </p>
    </div>
  );
}
