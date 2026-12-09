"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { Calendar, Clock, MapPin, Navigation } from "lucide-react";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { formatDateDisplay, formatTimeRange } from "@/lib/time";
import { RideListSkeleton } from "@/components/Skeleton";

const STATUS_STYLES = {
  waiting: {
    label: "Waiting",
    className: "bg-amber/15 text-navy border border-amber/40",
  },
  matched: {
    label: "Matched",
    className: "bg-green-dot/10 text-green-dot border border-green-dot/30",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-page-bg text-grey-text border border-divider",
  },
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "waiting", label: "Waiting" },
  { key: "matched", label: "Matched" },
  { key: "cancelled", label: "Cancelled" },
];

function RidesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const matchParam = searchParams.get("match");

  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [highlightedMatch, setHighlightedMatch] = useState(null);

  useEffect(() => {
    if (!db || !user?.uid) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "requests"),
      where("uid", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        list.sort((a, b) => {
          const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return bTime - aTime;
        });

        setRides(list);
        setLoading(false);
      },
      (err) => {
        console.error("Failed to load rides:", err);
        toast.error("Could not load your ride history.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  useEffect(() => {
    let active = true;
    async function loadMatch() {
      if (!db || !matchParam || !user?.uid) {
        setHighlightedMatch(null);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "matches", matchParam));
        if (active && snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.users) && data.users.includes(user.uid)) {
            setHighlightedMatch({ id: snap.id, ...data });
          }
        }
      } catch (err) {
        console.error("Failed to fetch match details:", err);
      }
    }
    loadMatch();
    return () => {
      active = false;
    };
  }, [matchParam, user?.uid]);

  const filteredRides =
    statusFilter === "all"
      ? rides
      : rides.filter((ride) => ride.status === statusFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">My Rides</h1>
          <p className="text-sm text-grey-text mt-0.5">
            {rides.length} {rides.length === 1 ? "trip" : "trips"} posted
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => {
            const active = statusFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-navy text-surface border-navy"
                    : "bg-surface text-grey-text border-divider hover:text-navy"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {highlightedMatch && (
        <div className="mb-6 bg-navy text-surface rounded-3xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber mb-1">
              Match Overview
            </p>
            <p className="font-bold text-base sm:text-lg">
              {highlightedMatch.from} → {highlightedMatch.to}
            </p>
            <p className="text-xs sm:text-sm text-sage/85 mt-0.5">
              {formatDateDisplay(highlightedMatch.date)} ·{" "}
              {formatTimeRange(
                highlightedMatch.matchStart,
                highlightedMatch.matchEnd
              )}
            </p>
          </div>

          <Link
            href="/rides/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-surface/25 text-xs font-semibold text-surface hover:bg-surface/10 transition self-start sm:self-center"
          >
            Clear selection
          </Link>
        </div>
      )}

      {loading ? (
        <RideListSkeleton />
      ) : filteredRides.length === 0 ? (
        <div className="bg-surface rounded-3xl p-8 sm:p-10 border border-divider text-center max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-page-bg flex items-center justify-center mx-auto mb-4 text-navy">
            <Navigation className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-navy mb-1.5">
            {rides.length === 0 ? "No rides yet" : `No ${statusFilter} rides`}
          </h2>
          <p className="text-sm text-grey-text mb-6">
            {rides.length === 0
              ? "Post your first trip request and find a buddy to split the fare."
              : "Try switching the filter above or post a new ride request."}
          </p>
          <Link
            href="/home/"
            className="w-full sm:w-auto sm:px-8 h-14 rounded-2xl bg-amber text-surface font-bold text-base inline-flex items-center justify-center hover:brightness-95 transition"
          >
            Find a buddy
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRides.map((ride) => {
            const chip = STATUS_STYLES[ride.status] || STATUS_STYLES.waiting;
            const isHighlighted =
              matchParam && ride.matchId && ride.matchId === matchParam;

            return (
              <article
                key={ride.id}
                className={`bg-surface rounded-2xl p-4 sm:p-5 border transition flex flex-col justify-between ${
                  isHighlighted
                    ? "border-amber ring-2 ring-amber/30"
                    : "border-divider"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex flex-col items-center pt-1 shrink-0">
                      <span className="w-3 h-3 rounded-full border-[2.5px] border-green-dot bg-surface" />
                      <span className="w-0.5 h-4 bg-divider my-0.5" />
                      <MapPin
                        className="w-3.5 h-3.5 text-amber"
                        strokeWidth={2.5}
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-sm font-bold text-ink truncate">
                        {ride.from}
                      </p>
                      <p className="text-sm font-bold text-ink truncate">
                        {ride.to}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${chip.className}`}
                  >
                    {chip.label}
                  </span>
                </div>

                <div className="h-px bg-divider mb-3" />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-grey-text font-medium">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-navy/60" />
                      {formatDateDisplay(ride.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-navy/60" />
                      {formatTimeRange(ride.startMin, ride.endMin)}
                    </span>
                  </div>

                  {ride.status === "matched" && ride.matchId && (
                    <Link
                      href={`/rides/?match=${encodeURIComponent(ride.matchId)}`}
                      className="text-navy font-semibold hover:text-amber transition-colors"
                    >
                      View match
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RidesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy mb-5">
            My Rides
          </h1>
          <RideListSkeleton />
        </div>
      }
    >
      <RidesContent />
    </Suspense>
  );
}
