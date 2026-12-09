"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  Bell,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  Route,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { useActiveRequest } from "@/hooks/useActiveRequest";
import { cancelTripRequest, submitTripRequest } from "@/lib/matching";
import { processMatchPayment } from "@/lib/payment";
import { PLACES } from "@/lib/places";
import {
  formatDateDisplay,
  formatTimeRange,
  getTodayDateString,
  timeStringToMinutes,
} from "@/lib/time";
import Logo from "@/components/Logo";
import PlaceSelect from "@/components/PlaceSelect";
import TimePicker from "@/components/TimePicker";
import StatusPanel from "@/components/StatusPanel";
import ConfirmDialog from "@/components/ConfirmDialog";
import { HomeCardSkeleton } from "@/components/Skeleton";

export default function HomePage() {
  const { user, profile } = useAuth();
  const {
    activeRequest,
    activeMatch,
    initializing,
    listenToRequest,
    buddyCancelledOpen,
    dismissBuddyCancelled,
  } = useActiveRequest(user?.uid);

  const today = getTodayDateString();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState(today);
  const [earliestTime, setEarliestTime] = useState("09:00");
  const [latestTime, setLatestTime] = useState("09:30");

  const [submitting, setSubmitting] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const rawName =
    profile?.name || user?.displayName || user?.email?.split("@")[0] || "Buddy";
  const firstName = rawName.trim().split(/\s+/)[0];

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleQuickPlace = (place) => {
    if (activeRequest) return;
    if (!from || from === place) {
      setFrom(place);
      if (to === place) setTo("");
    } else {
      setTo(place);
    }
  };

  const handleBellClick = () => {
    if (!activeRequest) {
      toast("No active ride notifications right now.");
      return;
    }
    if (activeRequest.status === "waiting") {
      toast("Still searching for a buddy on your route...");
    } else if (activeRequest.status === "matched") {
      toast.success("Your buddy match is ready! Tap Pay to confirm.");
    }
  };

  const handleFindBuddy = async (e) => {
    e.preventDefault();
    if (!user?.uid) return;

    if (!from) {
      toast.error("Please choose your pickup location.");
      return;
    }
    if (!to) {
      toast.error("Please choose your destination.");
      return;
    }
    if (from === to) {
      toast.error("Pickup and destination cannot be the same.");
      return;
    }
    if (!date) {
      toast.error("Please select a travel date.");
      return;
    }
    if (date < getTodayDateString()) {
      toast.error("Travel date cannot be in the past.");
      return;
    }

    const startMin = timeStringToMinutes(earliestTime);
    const endMin = timeStringToMinutes(latestTime);

    if (startMin === null || endMin === null) {
      toast.error("Please select both earliest and latest times.");
      return;
    }
    if (endMin < startMin) {
      toast.error("Latest time must not be before earliest time.");
      return;
    }

    setSubmitting(true);
    try {
      await submitTripRequest(
        {
          uid: user.uid,
          from,
          to,
          date,
          startMin,
          endMin,
        },
        (newRequestId) => {
          listenToRequest(newRequestId);
        }
      );
    } catch (err) {
      console.error("Failed to submit trip request:", err);
      toast.error("Could not post your trip request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!activeRequest?.id || !user?.uid) return;

    setCancelling(true);
    try {
      await cancelTripRequest({
        requestId: activeRequest.id,
        uid: user.uid,
      });
      setConfirmCancelOpen(false);
      toast.success("Ride request cancelled.");
    } catch (err) {
      console.error("Failed to cancel request:", err);
      toast.error("Could not cancel right now. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayToConfirm = async () => {
    if (!activeRequest?.matchId || !user?.uid) return;
    setPaying(true);
    try {
      await processMatchPayment({
        matchId: activeRequest.matchId,
        uid: user.uid,
      });
      toast.success(
        "Payment confirmed (demo)! Razorpay checkout will plug in here."
      );
    } catch (err) {
      console.error("Payment failed:", err);
      toast.error("Payment could not be processed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const cancelDialogMessage =
    activeRequest?.status === "matched"
      ? "This will cancel the ride for you and your buddy. Are you sure?"
      : "Stop looking for a buddy?";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 mb-6 lg:mb-7">
        <div className="md:hidden">
          <Logo />
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-divider bg-surface px-3 py-1 text-xs font-semibold text-navy shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber" aria-hidden="true" />
            Smart Ride Sharing
          </span>
          <span className="text-sm text-grey-text">
            Welcome back,{" "}
            <span className="font-semibold text-navy">{firstName}</span>
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/rides/"
            className="hidden sm:inline-flex items-center gap-1.5 h-11 px-4 rounded-2xl bg-surface border border-divider text-xs font-semibold text-navy hover:border-navy/35 transition-colors shadow-xs"
          >
            <Route className="w-3.5 h-3.5 text-amber" aria-hidden="true" />
            <span>My Rides</span>
          </Link>

          <button
            type="button"
            onClick={handleBellClick}
            aria-label="Notifications"
            className="relative w-11 h-11 rounded-2xl bg-surface border border-divider flex items-center justify-center text-navy hover:border-navy/35 transition-colors shadow-xs"
          >
            <Bell className="w-5 h-5" />
            {activeRequest && (
              <span
                className={`absolute top-2.5 right-2.5 w-2 h-2 rounded-full ${
                  activeRequest.status === "matched"
                    ? "bg-green-dot"
                    : "bg-amber"
                }`}
              />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Desktop Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main Forest Green Booking / Status Card */}
        <section className="relative overflow-hidden lg:col-span-7 bg-gradient-to-br from-[#123B2D] to-[#0D2B21] rounded-3xl p-5 sm:p-7 lg:p-8 text-surface shadow-[0_24px_60px_-15px_rgba(18,59,45,0.3)] border border-[#123B2D]">
          {/* Subtle ambient highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-amber/[0.1] blur-3xl"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/10 border border-surface/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sage">
                Plan your trip
              </span>
              {!activeRequest && from && to && (
                <span className="text-xs font-medium text-sage/90 truncate max-w-[240px]">
                  {from} → {to}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-surface mb-1.5">
              Where are you going?
            </h1>
            <p className="text-xs sm:text-sm text-sage/80 mb-5 sm:mb-6">
              Hi {firstName}, pick your stops and departure window to match with
              a rider going your way.
            </p>

            {initializing ? (
              <HomeCardSkeleton />
            ) : activeRequest ? (
              <StatusPanel
                request={activeRequest}
                match={activeMatch}
                uid={user?.uid}
                onCancelClick={() => setConfirmCancelOpen(true)}
                onPayClick={handlePayToConfirm}
                cancelling={cancelling}
                paying={paying}
              />
            ) : (
              <form onSubmit={handleFindBuddy} className="space-y-4" noValidate>
                {/* Route Card: stacked on mobile, side-by-side on md+ */}
                <div className="bg-surface rounded-2xl text-ink relative overflow-visible shadow-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-divider">
                    <PlaceSelect
                      id="from-place"
                      label="From"
                      value={from}
                      onChange={setFrom}
                      variant="from"
                      placeholder="Choose pickup point"
                    />

                    <PlaceSelect
                      id="to-place"
                      label="To"
                      value={to}
                      onChange={setTo}
                      variant="to"
                      placeholder="Choose destination"
                    />
                  </div>

                  {/* Swap button: right-aligned on divider for mobile, centered on md+ */}
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Swap pickup and destination"
                    title="Swap"
                    className="absolute right-4 top-1/2 -translate-y-1/2 md:right-auto md:left-1/2 md:-translate-x-1/2 w-8 h-8 rounded-full bg-page-bg border border-divider flex items-center justify-center text-navy hover:bg-amber hover:border-amber hover:text-surface hover:scale-105 transition-all shadow-xs z-10"
                  >
                    <ArrowUpDown className="w-4 h-4 md:rotate-90" />
                  </button>
                </div>

                {/* Date & Time Card: stacked on mobile, 3-col on md+ */}
                <div className="bg-surface rounded-2xl text-ink grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-divider overflow-hidden shadow-sm">
                  <div className="px-4 py-3">
                    <label
                      htmlFor="trip-date"
                      className="block text-[11px] font-medium uppercase tracking-wider text-grey-text mb-1"
                    >
                      Date
                    </label>
                    <div className="flex items-center gap-2.5">
                      <Calendar
                        className="w-4 h-4 text-grey-text shrink-0"
                        aria-hidden="true"
                      />
                      <input
                        id="trip-date"
                        type="date"
                        min={today}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-transparent text-sm sm:text-base font-semibold text-ink focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <TimePicker
                    id="earliest-time"
                    label="Earliest time"
                    value={earliestTime}
                    onChange={setEarliestTime}
                  />
                  <TimePicker
                    id="latest-time"
                    label="Latest time"
                    value={latestTime}
                    onChange={setLatestTime}
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1">
                  <p className="text-xs text-sage/85">
                    A wider time window increases your chance of an instant match.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="group w-full h-14 rounded-2xl bg-amber text-surface font-bold text-base flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(229,104,53,0.5)] hover:brightness-95 active:scale-[0.99] transition-all disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Posting request...</span>
                    </>
                  ) : (
                    <>
                      <span>Find a buddy</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* PC Companion Sidebar */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Quick Stops / Live Summary */}
          <div className="bg-surface rounded-3xl border border-divider p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-navy">
                {activeRequest ? "Current Trip Status" : "Quick Stops"}
              </h2>
              <Link
                href="/rides/"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-amber transition-colors"
              >
                <span>My Rides</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeRequest ? (
              <div className="rounded-2xl bg-page-bg border border-divider p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-grey-text">
                    Status
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      activeRequest.status === "matched"
                        ? "bg-green-dot/10 text-green-dot"
                        : "bg-amber/20 text-navy"
                    }`}
                  >
                    {activeRequest.status === "matched"
                      ? "Matched"
                      : "Searching"}
                  </span>
                </div>
                <p className="font-semibold text-navy">
                  {activeRequest.from} → {activeRequest.to}
                </p>
                <p className="text-xs text-grey-text">
                  {formatDateDisplay(activeRequest.date)} ·{" "}
                  {formatTimeRange(
                    activeRequest.status === "matched" &&
                      typeof activeMatch?.matchStart === "number"
                      ? activeMatch.matchStart
                      : activeRequest.startMin,
                    activeRequest.status === "matched" &&
                      typeof activeMatch?.matchEnd === "number"
                      ? activeMatch.matchEnd
                      : activeRequest.endMin
                  )}
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs text-grey-text mb-3.5">
                  Tap a stop to set your pickup first, then your destination.
                </p>
                <div className="flex flex-wrap gap-2">
                  {PLACES.map((place) => {
                    const isFrom = from === place;
                    const isTo = to === place;
                    return (
                      <button
                        key={place}
                        type="button"
                        onClick={() => handleQuickPlace(place)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          isFrom
                            ? "bg-green-dot/10 border-green-dot/40 text-green-dot"
                            : isTo
                            ? "bg-amber/15 border-amber text-navy"
                            : "bg-page-bg border-divider text-ink hover:border-navy/40"
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{place}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* How ShareE Works Timeline */}
          <div className="bg-surface rounded-3xl border border-divider p-6 shadow-sm">
            <h2 className="text-base font-bold text-navy mb-4">
              How ShareE Works
            </h2>
            <div className="relative space-y-4">
              <div
                aria-hidden="true"
                className="absolute left-[17px] top-5 bottom-5 w-px bg-divider"
              />

              <div className="relative flex items-start gap-3.5">
                <div className="relative z-10 w-9 h-9 rounded-xl bg-page-bg border border-divider flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-green-dot" />
                </div>
                <div className="pt-0.5">
                  <p className="text-sm font-semibold text-ink">
                    1. Post route &amp; time window
                  </p>
                  <p className="text-xs text-grey-text mt-0.5">
                    Pick your route, date, and earliest–latest departure times.
                  </p>
                </div>
              </div>

              <div className="relative flex items-start gap-3.5">
                <div className="relative z-10 w-9 h-9 rounded-xl bg-page-bg border border-divider flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-amber" />
                </div>
                <div className="pt-0.5">
                  <p className="text-sm font-semibold text-ink">
                    2. Instant overlap matching
                  </p>
                  <p className="text-xs text-grey-text mt-0.5">
                    We pair you with another rider whose time window overlaps
                    yours.
                  </p>
                </div>
              </div>

              <div className="relative flex items-start gap-3.5">
                <div className="relative z-10 w-9 h-9 rounded-xl bg-page-bg border border-divider flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-navy" />
                </div>
                <div className="pt-0.5">
                  <p className="text-sm font-semibold text-ink">
                    3. Confirm &amp; split the fare
                  </p>
                  <p className="text-xs text-grey-text mt-0.5">
                    Confirm your match, meet up, and split the ride fare.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Privacy / Trust Note */}
          <div className="flex items-center gap-3 rounded-2xl bg-sage/45 border border-divider px-4 py-3.5">
            <ShieldCheck className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />
            <p className="text-xs font-medium text-navy/85">
              Contact details stay private until both riders confirm the match.
            </p>
          </div>
        </aside>
      </div>

      {/* Cancel confirmation dialog */}
      <ConfirmDialog
        open={confirmCancelOpen}
        title={
          activeRequest?.status === "matched"
            ? "Cancel matched ride?"
            : "Cancel search?"
        }
        message={cancelDialogMessage}
        confirmLabel={
          activeRequest?.status === "matched" ? "Yes, cancel ride" : "Stop"
        }
        cancelLabel="Go back"
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmCancelOpen(false)}
        loading={cancelling}
      />

      {/* Buddy cancelled modal */}
      <ConfirmDialog
        open={buddyCancelledOpen}
        title="Ride Cancelled"
        message="Your buddy cancelled the ride. You can search again for a new buddy."
        confirmLabel="Search again"
        onConfirm={dismissBuddyCancelled}
        singleButton
      />
    </div>
  );
}
