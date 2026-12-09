"use client";

import { Calendar, CheckCircle2, Clock, CreditCard, MapPin } from "lucide-react";
import { formatDateDisplay, formatTimeRange } from "@/lib/time";

export default function StatusPanel({
  request,
  match,
  uid,
  onCancelClick,
  onPayClick,
  cancelling = false,
  paying = false,
}) {
  if (!request) return null;

  const isMatched = request.status === "matched";
  const displayStart =
    isMatched && typeof match?.matchStart === "number"
      ? match.matchStart
      : request.startMin;
  const displayEnd =
    isMatched && typeof match?.matchEnd === "number"
      ? match.matchEnd
      : request.endMin;

  const hasPaid = Boolean(uid && match?.paid?.[uid]);

  return (
    <div className="bg-surface border border-divider rounded-2xl p-5 sm:p-6 text-ink shadow-sm">
      {!isMatched ? (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-amber/15 flex items-center justify-center shrink-0">
              <div className="w-5 h-5 rounded-full border-[3px] border-amber/30 border-t-amber animate-spin" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-navy">
                Looking for a buddy...
              </h2>
              <p className="text-xs text-grey-text">
                We&apos;ll notify you the moment someone matches your route.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-divider bg-page-bg/60 p-4 space-y-3 mb-5">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center pt-1">
                <span className="w-3.5 h-3.5 rounded-full border-[3px] border-green-dot bg-surface" />
                <span className="w-0.5 h-5 bg-divider my-0.5" />
                <MapPin className="w-3.5 h-3.5 text-amber" strokeWidth={2.5} />
              </div>
              <div className="space-y-2.5 text-sm font-semibold text-ink">
                <p>{request.from}</p>
                <p>{request.to}</p>
              </div>
            </div>

            <div className="h-px bg-divider" />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-grey-text font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-navy/70" />
                {formatDateDisplay(request.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-navy/70" />
                {formatTimeRange(request.startMin, request.endMin)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancelClick}
            disabled={cancelling}
            className="w-full h-12 rounded-2xl border-[1.5px] border-navy bg-transparent text-navy font-semibold text-sm hover:bg-navy/5 transition-colors disabled:opacity-60"
          >
            {cancelling ? "Cancelling..." : "Cancel request"}
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-dot/10 text-green-dot text-xs font-semibold mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Match Confirmed
            </span>
            <h2 className="text-xl font-bold text-navy">Buddy found! 🎉</h2>
          </div>

          <div className="rounded-2xl border border-divider bg-page-bg/60 p-4 space-y-3 mb-4">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center pt-1">
                <span className="w-3.5 h-3.5 rounded-full border-[3px] border-green-dot bg-surface" />
                <span className="w-0.5 h-5 bg-divider my-0.5" />
                <MapPin className="w-3.5 h-3.5 text-amber" strokeWidth={2.5} />
              </div>
              <div className="space-y-2.5 text-sm font-semibold text-ink">
                <p>{request.from}</p>
                <p>{request.to}</p>
              </div>
            </div>

            <div className="h-px bg-divider" />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-grey-text font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-navy/70" />
                {formatDateDisplay(request.date)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-navy font-semibold">
                <Clock className="w-4 h-4 text-amber" />
                {formatTimeRange(displayStart, displayEnd)}
              </span>
            </div>
          </div>

          <p className="text-sm text-grey-text mb-4 leading-relaxed">
            {hasPaid
              ? "Your confirmation fee is recorded! Waiting for your buddy's confirmation to unlock details."
              : "Next step: pay a small fee to confirm and unlock your buddy's details."}
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onPayClick}
              disabled={paying || hasPaid}
              className="w-full h-14 rounded-2xl bg-amber text-surface font-bold text-base flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.99] transition disabled:opacity-70"
            >
              <CreditCard className="w-5 h-5" />
              {paying
                ? "Processing..."
                : hasPaid
                ? "Paid — Awaiting Buddy ✓"
                : "Pay to confirm"}
            </button>

            <button
              type="button"
              onClick={onCancelClick}
              disabled={cancelling}
              className="w-full h-12 rounded-2xl border-[1.5px] border-navy bg-transparent text-navy font-semibold text-sm hover:bg-navy/5 transition-colors disabled:opacity-60"
            >
              {cancelling ? "Cancelling..." : "Cancel ride"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
