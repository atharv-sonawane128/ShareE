"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  Users,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { listenUserLobbies } from "@/lib/lobby";

export default function HistoryPage() {
  const { user } = useAuth();
  const [lobbies, setLobbies] = useState([]);

  useEffect(() => {
    if (!user?.uid) return;
    return listenUserLobbies(user.uid, (all) => {
      const now = Date.now();
      const past = all.filter((l) => {
        const endsMs = l.endsAt?.toMillis?.() ?? Infinity;
        return l.status === "closed" || endsMs <= now;
      });
      setLobbies(past);
    });
  }, [user?.uid]);

  return (
    <div className="max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-12 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Lobby History</h1>
        <p className="text-xs text-grey-text mt-0.5">
          Your previous cab-share lobbies and completed groups
        </p>
      </div>

      {lobbies.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-divider p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-ink">No past lobbies yet</p>
          <p className="text-xs text-grey-text">
            Completed or expired lobbies will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lobbies.map((lobby) => {
            const membersCount = Array.isArray(lobby.members)
              ? lobby.members.length
              : 0;
            const isCompleted = membersCount > 1;
            const timeLabel = lobby.departAt?.toDate?.()?.toLocaleString([], {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            });
            const paid =
              user?.uid &&
              Array.isArray(lobby.paidUids) &&
              lobby.paidUids.includes(user.uid);

            return (
              <div
                key={lobby.id}
                className="rounded-3xl bg-surface border border-divider p-4 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${isCompleted
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-surface-elevated text-grey-text"
                      }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    {isCompleted ? "Completed" : "Expired"}
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {paid ? "₹10" : "₹0"}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2.5 text-ink font-semibold">
                    <Navigation className="w-4 h-4 text-lime shrink-0" />
                    <span>{lobby.from}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-ink font-semibold">
                    <MapPin className="w-4 h-4 text-lime shrink-0" />
                    <span>{lobby.to}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-divider text-xs text-grey-text">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {timeLabel || "Past ride"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {membersCount} of {lobby.capacity || 3} people
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

