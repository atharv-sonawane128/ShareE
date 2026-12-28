"use client";

import { useState } from "react";
import { LogOut, Users, Zap } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { findOrCreateLobby } from "@/lib/lobby";
import PlaceSelect from "@/components/PlaceSelect";
import TimePicker from "@/components/TimePicker";
import GroupFlow from "@/components/GroupFlow";
import { HomeCardSkeleton } from "@/components/Skeleton";

const GROUP_OPTIONS = [
  { count: 2, label: "Cab + 2" },
  { count: 3, label: "Cab + 3" },
  { count: 4, label: "Cab + 4" },
];

export default function HomePage() {
  const { user, profile, logout, loading } = useAuth();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [day, setDay] = useState("Today");
  const [hour, setHour] = useState("7");
  const [minute, setMinute] = useState("00");
  const [period, setPeriod] = useState("AM");
  const [groupSize, setGroupSize] = useState(4);

  const [searching, setSearching] = useState(false);
  const [activeLobbyId, setActiveLobbyId] = useState(null);

  const rawName =
    profile?.name || user?.displayName || user?.email?.split("@")[0] || "Rishita";
  const firstName = rawName.trim().split(/\s+/)[0];

  const buildDepartDate = () => {
    const d = new Date();
    if (day === "Tomorrow") {
      d.setDate(d.getDate() + 1);
    }
    let h = parseInt(hour, 10) % 12;
    if (period === "PM") h += 12;
    d.setHours(h, parseInt(minute, 10), 0, 0);
    return d;
  };

  const handleFindBuddy = async (e) => {
    e.preventDefault();
    if (!user?.uid) {
      toast.error("Please sign in first.");
      return;
    }
    if (!from) {
      toast.error("Please choose your start point.");
      return;
    }
    if (!to) {
      toast.error("Please choose your destination.");
      return;
    }
    if (from === to) {
      toast.error("Start point and destination cannot be the same.");
      return;
    }

    const departAt = buildDepartDate();
    if (departAt.getTime() <= Date.now()) {
      toast.error("Departure time must be in the future.");
      return;
    }

    setSearching(true);
    try {
      const { lobbyId } = await findOrCreateLobby({
        uid: user.uid,
        name: firstName,
        from,
        to,
        departAt,
        maxPeople: groupSize,
      });
      setActiveLobbyId(lobbyId);
    } catch (err) {
      toast.error(err?.message || "Could not find or create lobby.");
    } finally {
      setSearching(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <HomeCardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-28 md:pb-12">
      {activeLobbyId ? (
        <div className="max-w-xl mx-auto">
          <GroupFlow
            lobbyId={activeLobbyId}
            onLeave={() => {
              setActiveLobbyId(null);
              toast("Left the group.");
            }}
          />
        </div>
      ) : (
        <form onSubmit={handleFindBuddy} className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-grey-text font-medium">
                Hey {firstName} 👋
              </p>
              <h1 className="text-3xl md:text-4xl font-extrabold text-ink leading-tight mt-0.5">
                Who&apos;s your{" "}
                <br className="md:hidden" />
                buddy today?
              </h1>
            </div>
            <button
              type="button"
              onClick={() => logout?.()}
              aria-label="Sign out"
              className="w-10 h-10 rounded-xl bg-surface border border-divider flex items-center justify-center text-grey-text hover:text-ink hover:bg-surface-elevated transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Left Column: Route + Time */}
            <div className="space-y-6">
              {/* Route Selectors */}
              <div className="space-y-2.5">
                <PlaceSelect
                  label="Start point"
                  placeholder="Start point"
                  value={from}
                  onChange={setFrom}
                  disabledOption={to}
                  icon="start"
                />
                <PlaceSelect
                  label="Destination"
                  placeholder="Destination"
                  value={to}
                  onChange={setTo}
                  disabledOption={from}
                  icon="pin"
                />
              </div>

              {/* Departure Time */}
              <div className="space-y-2.5">
                <div>
                  <h2 className="text-base font-bold text-ink">
                    When are you leaving?
                  </h2>
                  <p className="text-xs text-grey-text">
                    We&apos;ll match you with buddies leaving within 1 hour
                  </p>
                </div>
                <TimePicker
                  day={day}
                  onDayChange={setDay}
                  hour={hour}
                  onHourChange={setHour}
                  minute={minute}
                  onMinuteChange={setMinute}
                  period={period}
                  onPeriodChange={setPeriod}
                />
              </div>
            </div>

            {/* Right Column: Group Size + CTA */}
            <div className="space-y-6 md:rounded-3xl md:bg-surface/60 md:border md:border-divider md:p-6">
              {/* Group Size */}
              <div className="space-y-2.5">
                <div>
                  <h2 className="text-base font-bold text-ink">
                    How many people?
                  </h2>
                  <p className="text-xs text-grey-text">
                    The biggest group you&apos;re happy with. More people =
                    cheaper cab share.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {GROUP_OPTIONS.map(({ count, label }) => {
                    const active = groupSize === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setGroupSize(count)}
                        className={`rounded-2xl py-3 px-2 border flex flex-col items-center justify-center gap-0.5 transition-all ${
                          active
                            ? "bg-lime text-[#0E1017] border-lime font-bold shadow-sm"
                            : "bg-surface text-ink border-divider hover:bg-surface-elevated"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-base font-bold">
                          <Users className="w-4 h-4" />
                          <span>{count}</span>
                        </div>
                        <span
                          className={`text-[11px] ${
                            active ? "text-[#0E1017]/80" : "text-grey-text"
                          }`}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CTA */}
              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={searching}
                  className="w-full h-14 rounded-full bg-lime text-[#0E1017] font-bold text-base flex items-center justify-center gap-2 hover:bg-lime-hover transition-colors disabled:opacity-70"
                >
                  <span>
                    {searching ? "Finding your buddy..." : "Find my buddy"}
                  </span>
                  <Zap className="w-4 h-4 fill-current" />
                </button>
                <p className="text-center text-xs text-grey-text">
                  Free to search · ₹10 only when a group forms
                </p>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
